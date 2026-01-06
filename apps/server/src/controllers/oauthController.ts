import { type Request, type Response } from "express";
import { prisma } from "../config/db";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { generateCodeChallenge } from "../utils/pkce";

const JWT_SECRET = process.env.JWT_SECRET as string;

// 1. GET /oauth/authorize (Render Login Page)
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

  // RENDER HTML (Same as before)
  res.send(`
    <html>
      <body style="font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f4f6f8;">
        <div style="background: white; border: 1px solid #ddd; padding: 40px; border-radius: 8px; width: 320px;">
          <h2 style="text-align: center;">${app.name}</h2>
          ${
            showGoogle
              ? `<button style="width: 100%; padding: 10px; margin-bottom: 15px;">Sign in with Google</button>`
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
              <label>Email</label><br/><input type="email" name="email" required style="width: 100%;" />
            </div>
            <div style="margin-bottom: 20px;">
              <label>Password</label><br/><input type="password" name="password" required style="width: 100%;" />
            </div>
            <button type="submit" style="width: 100%; padding: 10px; background: #222; color: white; border: none;">Sign In</button>
          </form>
        </div>
      </body>
    </html>
  `);
};

// 2. POST /login (Process Credentials)
export const login = async (req: Request, res: Response) => {
  const { email, password, client_id, redirect_uri, code_challenge, state } =
    req.body;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || user.passwordHash !== password) {
    return res.send(
      `<h3>Invalid credentials. <a href="javascript:history.back()">Try again</a></h3>`
    );
  }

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

// 3. POST /oauth/token (Exchange Code for Token)
export const token = async (req: Request, res: Response) => {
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
