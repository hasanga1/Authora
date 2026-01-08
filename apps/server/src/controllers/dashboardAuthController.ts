import { type Request, type Response } from "express";
import axios from "axios";

const OAUTH_SERVER_URL =
  process.env.OAUTH_SERVER_URL || "http://localhost:4000";
const DASHBOARD_CLIENT_ID =
  process.env.DASHBOARD_CLIENT_ID || "iam_dashboard_client";
const DASHBOARD_CLIENT_SECRET =
  process.env.DASHBOARD_CLIENT_SECRET || "iam_dashboard_secret";
const DASHBOARD_REDIRECT_URI =
  process.env.DASHBOARD_REDIRECT_URI || "http://localhost:4000/auth/callback";
const DASHBOARD_FRONTEND_URL =
  process.env.DASHBOARD_FRONTEND_URL || "http://localhost:5000/callback";

// ============================================================================
// OAuth Callback Handler (Confidential Client Flow)
// ============================================================================

export const handleCallback = async (req: Request, res: Response) => {
  const { code, state } = req.query;

  console.log("🔵 Dashboard OAuth callback received");
  console.log(
    "   Code:",
    code ? (code as string).substring(0, 20) + "..." : "missing"
  );

  if (!code) {
    return res.status(400).send("<h3>Missing authorization code</h3>");
  }

  try {
    console.log("📝 Exchanging code for tokens (server-side)...");

    // Exchange authorization code for tokens (client_secret stays on server!)
    const tokenResponse = await axios.post(
      `${OAUTH_SERVER_URL}/oauth/token`,
      {
        grant_type: "authorization_code",
        code: code,
        redirect_uri: DASHBOARD_REDIRECT_URI,
        client_id: DASHBOARD_CLIENT_ID,
        client_secret: DASHBOARD_CLIENT_SECRET, // ✅ Secret safe on server
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    console.log("✅ Tokens received successfully");

    const { access_token, refresh_token, id_token } = tokenResponse.data;

    // Store tokens in session (server-side, secure)
    req.session.accessToken = access_token;
    req.session.refreshToken = refresh_token;
    req.session.idToken = id_token;

    console.log("✅ Session created for user");

    // Redirect to dashboard frontend
    res.redirect(DASHBOARD_FRONTEND_URL);
  } catch (error: any) {
    console.error(
      "🔴 Token exchange failed:",
      error.response?.data || error.message
    );
    res.status(500).send(`
      <h3>Authentication Failed</h3>
      <p>${error.response?.data?.error_description || error.message}</p>
      <a href="/">Return to Dashboard</a>
    `);
  }
};

// ============================================================================
// Get Current User Session
// ============================================================================

export const getCurrentUser = async (req: Request, res: Response) => {
  const accessToken = req.session.accessToken;

  if (!accessToken) {
    return res.status(401).json({ authenticated: false });
  }

  try {
    // Decode the ID token to get user info
    const idToken = req.session.idToken;

    if (!idToken) {
      return res.status(401).json({ authenticated: false });
    }

    // Decode JWT (base64) to get user information
    // ID token format: header.payload.signature
    const parts = idToken.split(".");
    if (parts.length !== 3 || !parts[1]) {
      throw new Error("Invalid JWT format");
    }

    const payload: string = parts[1];
    const decodedPayload = JSON.parse(
      Buffer.from(payload, "base64").toString("utf-8")
    );

    // Extract user info from the token
    const user = {
      id: decodedPayload.sub,
      email: decodedPayload.email,
      name: decodedPayload.name,
      picture: decodedPayload.picture,
    };

    res.json({
      authenticated: true,
      accessToken: accessToken,
      user: user,
    });
  } catch (error) {
    console.error("Error getting user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// ============================================================================
// Logout
// ============================================================================

export const logout = (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ error: "Logout failed" });
    }
    res.clearCookie("connect.sid");
    res.json({ success: true });
  });
};
