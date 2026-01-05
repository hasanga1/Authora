import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import crypto from "crypto"; // Native Node module for generating codes
import jwt from "jsonwebtoken";

const app = express();
const prisma = new PrismaClient();
const PORT = 4000;

const authenticateJWT = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const token = authHeader.split(" ")[1]; // "Bearer <token>"

    jwt.verify(token, "YOUR_SUPER_SECRET_KEY", (err: any, user: any) => {
      if (err) {
        return res.sendStatus(403); // Forbidden
      }
      req.user = user; // Attach user info to request
      next();
    });
  } else {
    res.sendStatus(401); // Unauthorized
  }
};

// Enable form parsing (for the login form submission)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

// --- 1. THE AUTHORIZE ENDPOINT (GET) ---
// Renders the login page
app.get("/oauth/authorize", async (req, res) => {
  const { client_id, redirect_uri, response_type, code_challenge, state } =
    req.query;

  // Validation
  const app = await prisma.application.findUnique({
    where: { clientId: client_id as string },
    include: { allowedRedirectUris: true },
  });

  if (!app) return res.status(400).send("Invalid Client ID");

  const isValidRedirect = app.allowedRedirectUris.some(
    (uri) => uri.url === redirect_uri
  );
  if (!isValidRedirect) return res.status(400).send("Redirect URI not allowed");

  const config = app.config ? JSON.parse(app.config) : {};
  const showGoogle = config.social?.includes("google");

  // RENDER LOGIN PAGE
  // Important: We pass the query params as "hidden" inputs so we don't lose them!
  res.send(`
    <html>
      <body style="font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f4f6f8;">
        <div style="background: white; border: 1px solid #ddd; padding: 40px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); width: 320px;">
          
          <h2 style="text-align: center; margin-bottom: 20px;">${app.name}</h2>
          
          ${
            showGoogle
              ? `
            <button style="width: 100%; padding: 10px; margin-bottom: 15px; background: white; color: #444; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px;">
              <img src="https://authjs.dev/img/providers/google.svg" width="18" />
              Sign in with Google
            </button>
            <div style="text-align: center; margin-bottom: 15px; color: #888;">— OR —</div>
          `
              : ""
          }

          <form action="/login" method="POST">
            <input type="hidden" name="client_id" value="${client_id}" />
            <input type="hidden" name="redirect_uri" value="${redirect_uri}" />
            <input type="hidden" name="code_challenge" value="${
              code_challenge || ""
            }" />
            <input type="hidden" name="state" value="${state || ""}" />
            
            <div style="margin-bottom: 15px;">
              <label style="font-size: 0.9rem; font-weight: bold; color: #333;">Email</label><br/>
              <input type="email" name="email" required style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; margin-top: 5px;" />
            </div>
            <div style="margin-bottom: 20px;">
              <label style="font-size: 0.9rem; font-weight: bold; color: #333;">Password</label><br/>
              <input type="password" name="password" required style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; margin-top: 5px;" />
            </div>
            <button type="submit" style="width: 100%; padding: 10px; background: #222; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">
              Sign In
            </button>
          </form>
        </div>
      </body>
    </html>
  `);
});

// --- 2. THE LOGIN PROCESSOR (POST) ---
// Handles the form submission
app.post("/login", async (req, res) => {
  const { email, password, client_id, redirect_uri, code_challenge, state } =
    req.body;

  // 1. Authenticate User
  const user = await prisma.user.findUnique({ where: { email } });

  // NOTE: In production, verify hash! (e.g. bcrypt.compare)
  if (!user || user.passwordHash !== password) {
    return res.send(
      `<h3>Invalid credentials. <a href="javascript:history.back()">Try again</a></h3>`
    );
  }

  // 2. Generate Authorization Code
  const authCode = crypto.randomBytes(32).toString("hex"); // 64 char random string

  // 3. Save Code to DB
  await prisma.authCode.create({
    data: {
      code: authCode,
      clientId: client_id,
      userId: user.id,
      redirectUri: redirect_uri,
      codeChallenge: code_challenge, // We store this to verify later!
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // Expires in 10 mins
    },
  });

  // 4. Redirect User back to App
  const redirectUrl = new URL(redirect_uri);
  redirectUrl.searchParams.append("code", authCode);
  if (state) redirectUrl.searchParams.append("state", state);

  res.redirect(redirectUrl.toString());
});

// --- 3. THE TOKEN ENDPOINT (UPDATED) ---
app.post("/oauth/token", async (req: any, res: any) => {
  const { grant_type, code, redirect_uri, client_id, code_verifier } = req.body;

  // 1. Basic Validation
  if (grant_type !== "authorization_code") {
    return res.status(400).json({ error: "unsupported_grant_type" });
  }

  // 2. Find the Authorization Code in DB
  const authCode = await prisma.authCode.findUnique({
    where: { code: code },
  });

  // 3. Security Checks (Expiration, Replay, Mismatch)
  if (!authCode) return res.status(400).json({ error: "invalid_grant" });
  if (authCode.used)
    return res.status(400).json({ error: "code_already_used" });
  if (new Date() > authCode.expiresAt)
    return res.status(400).json({ error: "code_expired" });
  if (authCode.redirectUri !== redirect_uri)
    return res.status(400).json({ error: "redirect_uri_mismatch" });

  // 4. PKCE Verification
  // We re-hash the incoming 'code_verifier' and check if it matches the 'codeChallenge' we stored during login.
  const calculatedChallenge = generateCodeChallenge(code_verifier);

  if (
    authCode.codeChallenge &&
    authCode.codeChallenge !== calculatedChallenge
  ) {
    console.error(
      "PKCE Failed. Expected:",
      authCode.codeChallenge,
      "Got:",
      calculatedChallenge
    );
    return res
      .status(400)
      .json({
        error: "invalid_grant",
        error_description: "PKCE verification failed",
      });
  }

  // 5. Fetch User and Application Details
  const user = await prisma.user.findUnique({ where: { id: authCode.userId } });
  const appConfig = await prisma.application.findUnique({
    where: { clientId: authCode.clientId },
  });

  if (!user || !appConfig)
    return res.status(400).json({ error: "User or App not found" });

  // 6. Mark Code as Used (Prevent Replay Attacks)
  await prisma.authCode.update({
    where: { code: code },
    data: { used: true },
  });

  // 7. Determine Allowed Scopes
  // We look at what the App is configured to allow in the Database
  const allowedScopes = appConfig.allowedScopes
    ? appConfig.allowedScopes.split(",")
    : ["openid"];

  // 8. Build the ID Token (The User Profile)
  const idTokenPayload: any = {
    sub: user.id,
    aud: authCode.clientId,
    iss: "http://localhost:4000",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  };

  // --- DYNAMIC ATTRIBUTE MAPPING ---
  // Only add data if the scope is present in the App's configuration
  if (allowedScopes.includes("email")) {
    idTokenPayload.email = user.email;
    idTokenPayload.email_verified = true; // Hardcoded true for MVP
  }

  if (allowedScopes.includes("profile")) {
    idTokenPayload.name = `${user.firstName || ""} ${
      user.lastName || ""
    }`.trim();
    idTokenPayload.given_name = user.firstName;
    idTokenPayload.family_name = user.lastName;
  }

  if (allowedScopes.includes("phone")) {
    idTokenPayload.phone_number = user.phone;
    idTokenPayload.phone_number_verified = false;
  }

  if (allowedScopes.includes("address")) {
    idTokenPayload.address = {
      formatted: user.address,
    };
  }

  if (allowedScopes.includes("roles")) {
    // defined in schema as string "admin,user" -> convert to array
    idTokenPayload.roles = user.roles ? user.roles.split(",") : [];
  }

  // 9. Sign the Tokens
  // In production, use process.env.JWT_SECRET
  const secretKey = "YOUR_SUPER_SECRET_KEY";

  const idToken = jwt.sign(idTokenPayload, secretKey);

  const accessToken = jwt.sign(
    {
      sub: user.id,
      client_id: authCode.clientId,
      scope: appConfig.allowedScopes,
    },
    secretKey,
    { expiresIn: "1h" }
  );

  // 10. Return the Response
  res.json({
    access_token: accessToken,
    id_token: idToken, // The rich profile token
    token_type: "Bearer",
    expires_in: 3600,
    scope: appConfig.allowedScopes,
  });
});

function generateCodeChallenge(verifier: string) {
  const hash = crypto.createHash("sha256").update(verifier).digest("base64");
  // Convert Base64 to Base64URL (Replace + with -, / with _, trim =)
  return hash.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

app.post("/api/apps/register", async (req, res) => {
  const { name, redirectUris, origin } = req.body;

  try {
    const newApp = await prisma.application.create({
      data: {
        name,
        allowedOrigins: origin,
        // We automatically generate a clientId (UUID)
        allowedRedirectUris: {
          create: redirectUris.map((uri: string) => ({ url: uri })),
        },
      },
      include: {
        allowedRedirectUris: true,
      },
    });

    res.json({
      success: true,
      message: "App created successfully",
      data: {
        client_id: newApp.clientId, // Provide this to the user!
        redirect_uris: newApp.allowedRedirectUris.map((r) => r.url),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create application" });
  }
});

// GET all apps (Protected Route)
app.get("/api/apps", authenticateJWT, async (req: any, res: any) => {
  // In a real app, we would filter by `req.user.sub` (the logged-in user's ID)
  // to only show apps they own. For now, we return all apps.

  const apps = await prisma.application.findMany({
    include: { allowedRedirectUris: true },
  });
  res.json(apps);
});

// UPDATE App Configuration
app.put("/api/apps/:clientId", authenticateJWT, async (req: any, res: any) => {
  const { clientId } = req.params;
  const { config, allowedScopes } = req.body; // Capture allowedScopes

  try {
    const updatedApp = await prisma.application.update({
      where: { clientId },
      data: {
        config: JSON.stringify(config),
        allowedScopes: allowedScopes, // Save to DB
      },
    });
    res.json(updatedApp);
  } catch (error) {
    res.status(500).json({ error: "Failed to update app" });
  }
});

app.get('/api/users', authenticateJWT, async (req: any, res: any) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        roles: true,
        createdAt: true
      }
      // Note: We deliberately exclude passwordHash!
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

app.put('/api/users/:id/role', authenticateJWT, async (req: any, res: any) => {
  const { id } = req.params;
  const { role } = req.body; // e.g. "admin" or "customer"

  try {
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { roles: role } // Updating the simple string field
    });
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: "Failed to update role" });
  }
});

app.listen(PORT, () => {
  console.log(`Auth Server running at http://localhost:${PORT}`);
});
