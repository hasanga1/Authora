import { type Request, type Response } from "express";
import { prisma } from "../config/db";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { generateCodeChallenge } from "../utils/pkce";
import { renderAuthPage } from "../views/authPage";

const JWT_SECRET = process.env.JWT_SECRET as string;

// --- 1. GET /oauth/authorize (Render Login/Signup Page) ---
export const authorize = async (req: Request, res: Response) => {
  const { client_id, redirect_uri, response_type, code_challenge, state } =
    req.query;

  // 1. Fetch App
  const app = await prisma.applications.findUnique({
    where: { client_id: client_id as string },
    include: { application_redirect_uris: true },
  });

  if (!app) return res.status(400).send("Invalid Client ID");

  // 2. Validate Redirect URI
  const isValidRedirect = app.application_redirect_uris.some(
    (uri) => uri.uri === redirect_uri
  );
  if (!isValidRedirect) return res.status(400).send("Redirect URI not allowed");

  // 3. Parse Config (Note: config column doesn't exist in current schema, skip for now)
  const showGoogle = false; // TODO: Add identity provider logic

  // 4. RENDER UI
  const html = renderAuthPage({
    appName: app.name,
    clientId: client_id as string,
    redirectUri: redirect_uri as string,
    codeChallenge: code_challenge as string,
    state: state as string,
    showGoogle: showGoogle,
  });

  res.send(html);
};

// --- 2. POST /login (Existing) ---
export const login = async (req: Request, res: Response) => {
  const { email, password, client_id, redirect_uri, code_challenge, state } =
    req.body;

  // 1. Find the App first (to get its internal ID)
  const app = await prisma.applications.findUnique({
    where: { client_id: client_id },
  });

  if (!app) return res.send("<h3>Invalid Client ID</h3>");

  // 2. Find User SCOPED to this App
  const user = await prisma.users.findFirst({
    where: {
      email: email,
      application_id: app.id,
    },
  });

  // 3. Verify Credentials
  if (!user || user.password_hash !== password) {
    return res.send(`<h3>Invalid credentials for ${app.name}</h3>`);
  }

  // 4. Generate Code (Standard Flow)
  const authCode = crypto.randomBytes(32).toString("hex");

  await prisma.authorization_codes.create({
    data: {
      id: crypto.randomUUID(),
      code: authCode,
      application_id: app.id,
      user_id: user.id,
      redirect_uri: redirect_uri,
      code_challenge: code_challenge,
      expires_at: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const redirectUrl = new URL(redirect_uri);
  redirectUrl.searchParams.append("code", authCode);
  if (state) redirectUrl.searchParams.append("state", state);

  res.redirect(redirectUrl.toString());
};

// --- 3. POST /signup (NEW: Handle User Registration) ---
export const signup = async (req: Request, res: Response) => {
  const {
    email,
    password,
    firstName,
    lastName,
    client_id,
    redirect_uri,
    code_challenge,
    state,
  } = req.body;

  try {
    // 1. Find App
    const app = await prisma.applications.findUnique({
      where: { client_id: client_id },
    });
    if (!app) return res.status(400).send("Invalid Client ID");

    // 2. Check for Existing User IN THIS APP ONLY
    const existing = await prisma.users.findFirst({
      where: {
        email: email,
        application_id: app.id,
      },
    });

    if (existing) {
      return res.send(`<h3>Email already registered in this application.</h3>`);
    }

    // 3. Create User LINKED to this App
    const newUser = await prisma.users.create({
      data: {
        id: crypto.randomUUID(),
        email,
        password_hash: password,
        first_name: firstName,
        last_name: lastName,
        application_id: app.id, // <--- CRITICAL LINK
      },
    });

    // 4. Auto-Login
    const authCode = crypto.randomBytes(32).toString("hex");

    await prisma.authorization_codes.create({
      data: {
        id: crypto.randomUUID(),
        code: authCode,
        application_id: app.id,
        user_id: newUser.id,
        redirect_uri: redirect_uri,
        code_challenge: code_challenge,
        expires_at: new Date(Date.now() + 10 * 60 * 1000),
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

  const authCode = await prisma.authorization_codes.findUnique({
    where: { code: code },
  });

  if (!authCode) return res.status(400).json({ error: "invalid_grant" });
  if (authCode.used_at)
    return res.status(400).json({ error: "code_already_used" });
  if (new Date() > authCode.expires_at)
    return res.status(400).json({ error: "code_expired" });
  if (authCode.redirect_uri !== redirect_uri)
    return res.status(400).json({ error: "redirect_uri_mismatch" });

  const calculatedChallenge = generateCodeChallenge(code_verifier);
  if (
    authCode.code_challenge &&
    authCode.code_challenge !== calculatedChallenge
  ) {
    return res.status(400).json({
      error: "invalid_grant",
      error_description: "PKCE verification failed",
    });
  }

  const user = await prisma.users.findUnique({
    where: { id: authCode.user_id },
  });
  const appConfig = await prisma.applications.findUnique({
    where: { id: authCode.application_id },
  });

  if (!user || !appConfig)
    return res.status(400).json({ error: "User or App not found" });

  await prisma.authorization_codes.update({
    where: { code: code },
    data: { used_at: new Date() },
  });

  const allowedScopes = ["openid", "profile", "email"];

  const idTokenPayload: any = {
    sub: user.id,
    aud: appConfig.client_id,
    iss: "http://localhost:4000",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  };

  if (allowedScopes.includes("email")) {
    idTokenPayload.email = user.email;
    idTokenPayload.email_verified = user.email_verified || false;
  }
  if (allowedScopes.includes("profile")) {
    idTokenPayload.name = `${user.first_name || ""} ${
      user.last_name || ""
    }`.trim();
  }
  if (allowedScopes.includes("phone"))
    idTokenPayload.phone_number = user.phone_number;

  const idToken = jwt.sign(idTokenPayload, JWT_SECRET);
  const accessToken = jwt.sign(
    {
      sub: user.id,
      client_id: appConfig.client_id,
      scope: allowedScopes.join(" "),
    },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({
    access_token: accessToken,
    id_token: idToken,
    token_type: "Bearer",
    expires_in: 3600,
    scope: allowedScopes.join(" "),
  });
};
