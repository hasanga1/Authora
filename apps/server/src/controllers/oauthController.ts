import { type Request, type Response } from "express";
import { prisma } from "../config/db";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { generateCodeChallenge } from "../utils/pkce";

const JWT_SECRET = process.env.JWT_SECRET as string;

// --- 1. GET /oauth/authorize (Render Login/Signup Page) ---
export const authorize = async (req: Request, res: Response) => {
  const { client_id, redirect_uri, response_type, code_challenge, state } =
    req.query;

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

  // RENDER HTML WITH TABS
  res.send(`
    <html>
      <head>
        <title>Login to ${app.name}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f4f6f8; margin: 0; }
          .card { background: white; border: 1px solid #ddd; padding: 40px; border-radius: 8px; width: 320px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
          h2 { text-align: center; margin-top: 0; color: #333; }
          input { width: 100%; padding: 10px; margin-top: 5px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
          label { font-size: 0.85rem; font-weight: 600; color: #555; margin-top: 15px; display: block; }
          button { width: 100%; padding: 10px; margin-top: 20px; background: #222; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; }
          button:hover { background: #000; }
          .tabs { display: flex; margin-bottom: 20px; border-bottom: 1px solid #eee; }
          .tab { flex: 1; text-align: center; padding: 10px; cursor: pointer; color: #666; font-size: 0.9rem; }
          .tab.active { border-bottom: 2px solid #222; color: #222; font-weight: bold; }
          .hidden { display: none; }
          .social { margin-bottom: 20px; }
          .social-btn { background: white; color: #444; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; gap: 10px; }
          .divider { text-align: center; margin-bottom: 15px; color: #888; font-size: 0.8rem; }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>${app.name}</h2>
          
          <div class="tabs">
            <div class="tab active" onclick="switchTab('login')">Sign In</div>
            <div class="tab" onclick="switchTab('signup')">Sign Up</div>
          </div>

          <div id="login-form">
            ${
              showGoogle
                ? `
              <div class="social">
                <button class="social-btn">
                  <img src="https://authjs.dev/img/providers/google.svg" width="18" />
                  Sign in with Google
                </button>
              </div>
              <div class="divider">— OR —</div>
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
              
              <label>Email</label>
              <input type="email" name="email" required />
              
              <label>Password</label>
              <input type="password" name="password" required />
              
              <button type="submit">Sign In</button>
            </form>
          </div>

          <div id="signup-form" class="hidden">
            <form action="/signup" method="POST">
              <input type="hidden" name="client_id" value="${client_id}" />
              <input type="hidden" name="redirect_uri" value="${redirect_uri}" />
              <input type="hidden" name="code_challenge" value="${
                code_challenge || ""
              }" />
              <input type="hidden" name="state" value="${state || ""}" />
              
              <label>Email</label>
              <input type="email" name="email" required />
              
              <div style="display: flex; gap: 10px;">
                <div style="flex: 1;">
                  <label>First Name</label>
                  <input type="text" name="firstName" required />
                </div>
                <div style="flex: 1;">
                  <label>Last Name</label>
                  <input type="text" name="lastName" required />
                </div>
              </div>

              <label>Password</label>
              <input type="password" name="password" required />
              
              <button type="submit" style="background: #007bff;">Create Account</button>
            </form>
          </div>

        </div>

        <script>
          function switchTab(tab) {
            document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
            document.querySelectorAll('.tab')[tab === 'login' ? 0 : 1].classList.add('active');
            
            if (tab === 'login') {
              document.getElementById('login-form').classList.remove('hidden');
              document.getElementById('signup-form').classList.add('hidden');
            } else {
              document.getElementById('login-form').classList.add('hidden');
              document.getElementById('signup-form').classList.remove('hidden');
            }
          }
        </script>
      </body>
    </html>
  `);
};

// --- 2. POST /login (Existing) ---
export const login = async (req: Request, res: Response) => {
  const { email, password, client_id, redirect_uri, code_challenge, state } = req.body;

  // 1. Find the App first (to get its internal ID)
  const app = await prisma.application.findUnique({
    where: { clientId: client_id }
  });

  if (!app) return res.send("<h3>Invalid Client ID</h3>");

  // 2. Find User SCOPED to this App
  const user = await prisma.user.findUnique({
    where: {
      email_applicationId: { // This uses the composite unique key
        email: email,
        applicationId: app.id
      }
    }
  });

  // 3. Verify Credentials
  if (!user || user.passwordHash !== password) {
    return res.send(`<h3>Invalid credentials for ${app.name}</h3>`);
  }

  // 4. Generate Code (Standard Flow)
  const authCode = crypto.randomBytes(32).toString("hex");

  await prisma.authCode.create({
    data: {
      code: authCode,
      clientId: client_id,
      userId: user.id,
      redirectUri: redirect_uri,
      codeChallenge: code_challenge,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const redirectUrl = new URL(redirect_uri);
  redirectUrl.searchParams.append("code", authCode);
  if (state) redirectUrl.searchParams.append("state", state);

  res.redirect(redirectUrl.toString());
};

// --- 3. POST /signup (NEW: Handle User Registration) ---
export const signup = async (req: Request, res: Response) => {
  const { email, password, firstName, lastName, client_id, redirect_uri, code_challenge, state } = req.body;

  try {
    // 1. Find App
    const app = await prisma.application.findUnique({ where: { clientId: client_id } });
    if (!app) return res.status(400).send("Invalid Client ID");

    // 2. Check for Existing User IN THIS APP ONLY
    const existing = await prisma.user.findUnique({
      where: {
        email_applicationId: {
          email: email,
          applicationId: app.id
        }
      }
    });

    if (existing) {
       return res.send(`<h3>Email already registered in this application.</h3>`);
    }

    // 3. Create User LINKED to this App
    const newUser = await prisma.user.create({
      data: {
        email,
        passwordHash: password,
        firstName,
        lastName,
        roles: "customer",
        applicationId: app.id // <--- CRITICAL LINK
      }
    });

    // 4. Auto-Login
    const authCode = crypto.randomBytes(32).toString("hex");

    await prisma.authCode.create({
      data: {
        code: authCode,
        clientId: client_id,
        userId: newUser.id,
        redirectUri: redirect_uri,
        codeChallenge: code_challenge,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    const redirectUrl = new URL(redirect_uri);
    redirectUrl.searchParams.append("code", authCode);
    if (state) redirectUrl.searchParams.append("state", state);

    res.redirect(redirectUrl.toString());

  } catch (error) {
    console.error(error);
    res.status(500).send("Registration failed");
  }
};

// --- 4. POST /oauth/token (Existing) ---
export const token = async (req: Request, res: Response) => {
  // ... (Keep your existing token logic from the previous step exactly as is)
  // I am omitting it here to save space, but DO NOT DELETE IT from your file.
  // Paste the 'token' function from the previous complete code block here.
  const { grant_type, code, redirect_uri, client_id, code_verifier } = req.body;

  if (grant_type !== "authorization_code")
    return res.status(400).json({ error: "unsupported_grant_type" });

  const authCode = await prisma.authCode.findUnique({ where: { code: code } });

  if (!authCode) return res.status(400).json({ error: "invalid_grant" });
  if (authCode.used)
    return res.status(400).json({ error: "code_already_used" });
  if (new Date() > authCode.expiresAt)
    return res.status(400).json({ error: "code_expired" });
  if (authCode.redirectUri !== redirect_uri)
    return res.status(400).json({ error: "redirect_uri_mismatch" });

  const calculatedChallenge = generateCodeChallenge(code_verifier);
  if (
    authCode.codeChallenge &&
    authCode.codeChallenge !== calculatedChallenge
  ) {
    return res
      .status(400)
      .json({
        error: "invalid_grant",
        error_description: "PKCE verification failed",
      });
  }

  const user = await prisma.user.findUnique({ where: { id: authCode.userId } });
  const appConfig = await prisma.application.findUnique({
    where: { clientId: authCode.clientId },
  });

  if (!user || !appConfig)
    return res.status(400).json({ error: "User or App not found" });

  await prisma.authCode.update({ where: { code: code }, data: { used: true } });

  const allowedScopes = appConfig.allowedScopes
    ? appConfig.allowedScopes.split(",")
    : ["openid"];

  const idTokenPayload: any = {
    sub: user.id,
    aud: authCode.clientId,
    iss: "http://localhost:4000",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  };

  if (allowedScopes.includes("email")) {
    idTokenPayload.email = user.email;
    idTokenPayload.email_verified = true;
  }
  if (allowedScopes.includes("profile")) {
    idTokenPayload.name = `${user.firstName || ""} ${
      user.lastName || ""
    }`.trim();
  }
  if (allowedScopes.includes("phone")) idTokenPayload.phone_number = user.phone;
  if (allowedScopes.includes("address"))
    idTokenPayload.address = { formatted: user.address };
  if (allowedScopes.includes("roles"))
    idTokenPayload.roles = user.roles ? user.roles.split(",") : [];

  const idToken = jwt.sign(idTokenPayload, JWT_SECRET);
  const accessToken = jwt.sign(
    {
      sub: user.id,
      client_id: authCode.clientId,
      scope: appConfig.allowedScopes,
    },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({
    access_token: accessToken,
    id_token: idToken,
    token_type: "Bearer",
    expires_in: 3600,
    scope: appConfig.allowedScopes,
  });
};
