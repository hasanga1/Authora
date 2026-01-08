import { type Request, type Response } from "express";
import { renderAuthPage } from "../views/authPage";
import * as oauthService from "../services/oauthService";
import { getGoogleAuthUrl, isGoogleConfigured } from "../config/google";

// ============================================================================
// 1. GET /oauth/authorize
// ============================================================================

export const authorize = async (req: Request, res: Response) => {
  const {
    client_id,
    redirect_uri,
    response_type,
    scope,
    code_challenge,
    code_challenge_method,
    state,
  } = req.query;

  const result = await oauthService.validateAuthorizationRequest({
    client_id: client_id as string,
    redirect_uri: redirect_uri as string,
    response_type: response_type as string,
    scope: scope as string,
    code_challenge: code_challenge as string,
    code_challenge_method: code_challenge_method as string,
    state: state as string,
  });

  if (!result.valid) {
    return res.status(400).send(result.error);
  }

  const html = renderAuthPage(result.authPageData!);
  res.send(html);
};

// ============================================================================
// 2. POST /login
// ============================================================================

export const login = async (req: Request, res: Response) => {
  const {
    email,
    password,
    client_id,
    redirect_uri,
    scope,
    code_challenge,
    code_challenge_method,
    state,
  } = req.body;

  try {
    const result = await oauthService.authenticateUser({
      email,
      password,
      client_id,
      redirect_uri,
      scope,
      code_challenge,
      code_challenge_method,
      state,
    });

    if (!result.success) {
      return res.status(401).send(`<h3>${result.error}</h3>`);
    }

    res.redirect(result.redirectUrl!);
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).send("Login failed");
  }
};

// ============================================================================
// 3. POST /signup
// ============================================================================

export const signup = async (req: Request, res: Response) => {
  const {
    email,
    password,
    firstName,
    lastName,
    client_id,
    redirect_uri,
    scope,
    code_challenge,
    code_challenge_method,
    state,
  } = req.body;

  try {
    const result = await oauthService.createUser({
      email,
      password,
      firstName,
      lastName,
      client_id,
      redirect_uri,
      scope,
      code_challenge,
      code_challenge_method,
      state,
    });

    if (!result.success) {
      return res.status(400).send(`<h3>${result.error}</h3>`);
    }

    res.redirect(result.redirectUrl!);
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).send("Registration failed");
  }
};

// ============================================================================
// 4. POST /oauth/token
// ============================================================================

export const token = async (req: Request, res: Response) => {
  const {
    grant_type,
    code,
    redirect_uri,
    client_id,
    client_secret,
    code_verifier,
    refresh_token,
  } = req.body;

  console.log("🔵 Token endpoint called");
  console.log("   Grant type:", grant_type);
  console.log("   Client ID:", client_id);
  console.log("   Code:", code ? code.substring(0, 20) + "..." : "N/A");
  console.log("   Code verifier:", code_verifier ? "present" : "missing");

  try {
    let result;

    // Handle different grant types
    if (grant_type === "refresh_token") {
      result = await oauthService.exchangeRefreshToken({
        grant_type,
        client_id,
        client_secret,
        refresh_token,
      });
    } else if (grant_type === "authorization_code") {
      console.log("   Processing authorization code exchange...");
      result = await oauthService.exchangeAuthorizationCode({
        grant_type,
        code,
        redirect_uri,
        client_id,
        client_secret,
        code_verifier,
      });
      console.log("   Exchange result:", result.success ? "SUCCESS" : "FAILED");
      if (!result.success) {
        console.log("   Error:", result.error, "-", result.error_description);
      }
    } else {
      // TODO: Handle other grant types
      // if (grant_type === "client_credentials") {
      //   return handleClientCredentials(req, res);
      // }
      // if (grant_type === "password") {
      //   return handlePasswordGrant(req, res);
      // }
      return res.status(400).json({ error: "unsupported_grant_type" });
    }

    if (!result.success) {
      const statusCode = result.error === "invalid_client" ? 401 : 400;
      return res.status(statusCode).json({
        error: result.error,
        error_description: result.error_description,
      });
    }

    console.log("✅ Token exchange successful", result.tokens);
    res.json(result.tokens);
  } catch (error) {
    console.error("🔴 Token error:", error);
    res.status(500).json({
      error: "server_error",
      error_description: "Internal server error",
    });
  }
};

// ============================================================================
// 5. GET /oauth/google - Initiate Google OAuth
// ============================================================================

export const googleLogin = async (req: Request, res: Response) => {
  try {
    const {
      client_id,
      redirect_uri,
      scope,
      code_challenge,
      code_challenge_method,
      state: originalState,
    } = req.query;

    if (!isGoogleConfigured()) {
      return res
        .status(503)
        .send("Google OAuth is not configured on this server");
    }

    // Encode our OAuth params in state
    const stateData = {
      client_id,
      redirect_uri,
      scope,
      code_challenge,
      code_challenge_method,
      originalState, // preserve original state if provided
    };

    const encodedState = Buffer.from(JSON.stringify(stateData)).toString(
      "base64"
    );

    // Generate Google OAuth URL
    const authUrl = getGoogleAuthUrl(encodedState);

    res.redirect(authUrl);
  } catch (error) {
    console.error("Google login error:", error);
    res.status(500).send("Failed to initiate Google login");
  }
};

// ============================================================================
// 6. GET /oauth/google/callback - Handle Google OAuth callback
// ============================================================================

export const googleCallback = async (req: Request, res: Response) => {
  try {
    const { code, state, error } = req.query;

    if (error) {
      return res.status(400).send(`Google authentication failed: ${error}`);
    }

    if (!code || !state) {
      return res.status(400).send("Missing required parameters");
    }

    const result = await oauthService.handleGoogleCallback({
      code: code as string,
      state: state as string,
    });

    if (!result.success) {
      return res.status(401).send(`<h3>${result.error}</h3>`);
    }

    res.redirect(result.redirectUrl!);
  } catch (error) {
    console.error("Google callback error:", error);
    res.status(500).send("Google authentication failed");
  }
};
