import { prisma } from "../config/db";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { generateCodeChallenge } from "../utils/pkce";
import { hashToken, generateSecureToken } from "../utils/security";
import type {
  AuthorizeParams,
  LoginParams,
  SignupParams,
  TokenParams,
  AuthPageData,
  AuthorizationResult,
  AuthenticationResult,
  TokenExchangeResult,
} from "../types/oauth";

const JWT_SECRET = process.env.JWT_SECRET as string;

async function validateOAuthRequest(params: {
  app: any;
  redirect_uri: string;
  code_challenge?: string;
  code_challenge_method?: string;
  requiredGrantType?: string;
}): Promise<{ valid: boolean; error?: string }> {
  const {
    app,
    redirect_uri,
    code_challenge,
    code_challenge_method,
    requiredGrantType = "authorization_code",
  } = params;

  // 1. Validate redirect_uri
  const isValidRedirect = app.application_redirect_uris.some(
    (uri: any) => uri.uri === redirect_uri
  );
  if (!isValidRedirect) {
    return { valid: false, error: "Invalid redirect_uri" };
  }

  // 2. Validate grant type
  const allowedGrantTypes = app.application_grant_types.map(
    (gt: any) => gt.grant_type
  );
  if (!allowedGrantTypes.includes(requiredGrantType)) {
    return {
      valid: false,
      error: `${requiredGrantType} grant not allowed for this application`,
    };
  }

  // 3. Validate PKCE for public clients (SPAs, mobile apps)
  if (app.is_public_client) {
    if (!code_challenge) {
      return {
        valid: false,
        error: "code_challenge required for public clients",
      };
    }
    if (
      code_challenge_method &&
      code_challenge_method !== "S256" &&
      code_challenge_method !== "plain"
    ) {
      return { valid: false, error: "Invalid code_challenge_method" };
    }
  }

  return { valid: true };
}

// ============================================================================
// AUTHORIZATION FLOW
// ============================================================================

export async function validateAuthorizationRequest(
  params: AuthorizeParams
): Promise<AuthorizationResult> {
  const {
    client_id,
    redirect_uri,
    response_type,
    scope,
    code_challenge,
    code_challenge_method,
    state,
  } = params;

  // TODO: Check if user is already logged in (session/cookie)
  // If yes, skip login and go straight to consent screen

  // 1. Validate required parameters
  if (!client_id || !redirect_uri || !response_type) {
    return { valid: false, error: "Missing required parameters" };
  }

  if (response_type !== "code") {
    return { valid: false, error: "Only response_type=code is supported" };
  }

  // 2. Fetch application
  const app = await prisma.applications.findUnique({
    where: { client_id: client_id as string },
    include: {
      application_redirect_uris: true,
      application_grant_types: true,
    },
  });

  if (!app) {
    return { valid: false, error: "Invalid client_id" };
  }

  // 3. Validate OAuth requirements (redirect_uri, grant types, PKCE)
  const validation = await validateOAuthRequest({
    app,
    redirect_uri: redirect_uri as string,
    code_challenge: code_challenge as string,
    code_challenge_method: code_challenge_method as string,
  });

  if (!validation.valid) {
    return { valid: false, error: validation.error };
  }

  // 4. Parse requested scopes (default to openid if not specified)
  const requestedScopes = scope
    ? (scope as string).split(" ")
    : ["openid", "profile", "email"];

  // TODO: Validate that app is allowed to request these scopes
  // Check application_scopes table

  // 6. Get enabled identity providers for this app
  const identityProviders = await prisma.identity_providers.findMany({
    where: {
      application_id: app.id,
      is_enabled: true,
    },
    include: {
      identity_provider_types: true,
    },
  });

  const showGoogle = identityProviders.some(
    (idp) => idp.identity_provider_types.code === "google"
  );
  const showGithub = identityProviders.some(
    (idp) => idp.identity_provider_types.code === "github"
  );

  // TODO: For other application types (native, spa):
  // - SPAs: Must use PKCE (code_challenge required)
  // - Native apps: Must use PKCE + custom URI schemes
  // - Machine: Use client_credentials grant instead

  const authPageData: AuthPageData = {
    appName: app.name,
    clientId: client_id as string,
    redirectUri: redirect_uri as string,
    scope: requestedScopes.join(" "),
    codeChallenge: code_challenge as string,
    codeChallengeMethod: (code_challenge_method as string) || "S256",
    state: state as string,
    showGoogle,
    showGithub,
  };

  return { valid: true, app, authPageData };
}

// ============================================================================
// LOGIN FLOW
// ============================================================================

export async function authenticateUser(
  params: LoginParams
): Promise<AuthenticationResult> {
  const {
    email,
    password,
    client_id,
    redirect_uri,
    scope,
    code_challenge,
    code_challenge_method,
    state,
  } = params;

  // 1. Find application
  const app = await prisma.applications.findUnique({
    where: { client_id },
  });

  if (!app) {
    return { success: false, error: "Invalid client_id" };
  }

  // 2. Find user scoped to this application
  const user = await prisma.users.findFirst({
    where: {
      email: email,
      application_id: app.id,
      status: "active", // Only allow active users
    },
  });

  if (!user) {
    return { success: false, error: "Invalid credentials" };
  }

  // 3. Verify password (hashed comparison)
  const isValidPassword = await bcrypt.compare(password, user.password_hash!);
  if (!isValidPassword) {
    return { success: false, error: "Invalid credentials" };
  }

  // 4. Update last login
  await prisma.users.update({
    where: { id: user.id },
    data: { last_login_at: new Date() },
  });

  // TODO: Show consent screen if user hasn't consented to requested scopes
  // Check user_consents table

  // 5. Generate authorization code
  const authCode = generateSecureToken("ac");

  console.log("🔐 Creating authorization code for user:", user.email);
  console.log("   Code (plaintext):", authCode.substring(0, 30) + "...");
  console.log(
    "   Code (hashed):",
    hashToken(authCode).substring(0, 30) + "..."
  );

  await prisma.authorization_codes.create({
    data: {
      id: crypto.randomUUID(),
      code: hashToken(authCode), // ⚠️ STORE HASH
      application_id: app.id,
      user_id: user.id,
      redirect_uri: redirect_uri,
      scope: scope || "openid profile email",
      code_challenge: code_challenge,
      code_challenge_method: code_challenge_method || null,
      expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    },
  });

  console.log("✅ Authorization code created and saved");

  // TODO: Log audit event
  // await logAuditEvent('user.login', user.id, app.id, req.ip);

  // 6. Build redirect URL with code
  const redirectUrl = new URL(redirect_uri);
  redirectUrl.searchParams.append("code", authCode); // ⚠️ Send plaintext
  if (state) redirectUrl.searchParams.append("state", state);

  return { success: true, redirectUrl: redirectUrl.toString() };
}

// ============================================================================
// SIGNUP FLOW
// ============================================================================

export async function createUser(
  params: SignupParams
): Promise<AuthenticationResult> {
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
  } = params;

  // 1. Validate input
  if (!email || !password || !client_id || !redirect_uri) {
    return { success: false, error: "Missing required fields" };
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { success: false, error: "Invalid email format" };
  }

  // Password strength check (minimum 8 characters)
  if (password.length < 8) {
    return { success: false, error: "Password must be at least 8 characters" };
  }

  // 2. Find application
  const app = await prisma.applications.findUnique({
    where: { client_id },
  });

  if (!app) {
    return { success: false, error: "Invalid client_id" };
  }

  // 3. Check for existing user
  const existingUser = await prisma.users.findFirst({
    where: {
      email: email,
      application_id: app.id,
    },
  });

  if (existingUser) {
    return {
      success: false,
      error: "Email already registered for this application",
    };
  }

  // 4. Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // 5. Create user
  const newUser = await prisma.users.create({
    data: {
      id: crypto.randomUUID(),
      email,
      password_hash: passwordHash, // ⚠️ HASHED
      first_name: firstName,
      last_name: lastName,
      application_id: app.id,
      status: "active",
      email_verified: false, // TODO: Send verification email
    },
  });

  // TODO: Assign default role if configured
  // TODO: Send welcome email
  // TODO: Send email verification
  // TODO: Log audit event

  // 6. Auto-login: Generate authorization code
  const authCode = generateSecureToken("ac");

  await prisma.authorization_codes.create({
    data: {
      id: crypto.randomUUID(),
      code: hashToken(authCode), // ⚠️ STORE HASH
      application_id: app.id,
      user_id: newUser.id,
      redirect_uri: redirect_uri,
      scope: scope || "openid profile email",
      code_challenge: code_challenge,
      code_challenge_method: code_challenge_method || null,
      expires_at: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  // 7. Build redirect URL
  const redirectUrl = new URL(redirect_uri);
  redirectUrl.searchParams.append("code", authCode); // ⚠️ Send plaintext
  if (state) redirectUrl.searchParams.append("state", state);

  return { success: true, redirectUrl: redirectUrl.toString() };
}

// ============================================================================
// TOKEN EXCHANGE - AUTHORIZATION CODE GRANT
// ============================================================================

export async function exchangeAuthorizationCode(
  params: TokenParams
): Promise<TokenExchangeResult> {
  const { code, redirect_uri, client_id, client_secret, code_verifier } =
    params;

  console.log("📝 Starting token exchange...");

  // Validate required parameters
  if (!code || !client_id || !redirect_uri) {
    console.log("❌ Missing required parameters");
    return {
      success: false,
      error: "invalid_request",
      error_description: "Missing required parameters",
    };
  }

  // 1. Get application config
  const app = await prisma.applications.findUnique({
    where: { client_id },
    include: { application_grant_types: true },
  });

  if (!app) {
    console.log("❌ Application not found");
    return { success: false, error: "invalid_client" };
  }

  console.log("✓ Application found:", app.name);

  // 2. Validate client credentials (for confidential clients)
  if (!app.is_public_client) {
    if (!client_secret) {
      console.log("❌ Client secret required but not provided");
      return {
        success: false,
        error: "invalid_request",
        error_description: "client_secret required",
      };
    }

    const isValidSecret = await bcrypt.compare(
      client_secret,
      app.client_secret!
    );
    if (!isValidSecret) {
      console.log("❌ Invalid client secret");
      return { success: false, error: "invalid_client" };
    }
  } else {
    console.log("✓ Public client (no secret required)");
  }

  // 3. Check if authorization_code grant is allowed
  const allowedGrantTypes = app.application_grant_types.map(
    (gt) => gt.grant_type
  );

  if (!allowedGrantTypes.includes("authorization_code")) {
    console.log("❌ Authorization code grant not allowed");
    return {
      success: false,
      error: "unauthorized_client",
      error_description: "Authorization code grant not allowed",
    };
  }

  console.log("✓ Authorization code grant allowed");

  // 4. Find authorization code (hash it first!)
  const hashedCode = hashToken(code!);
  const authCode = await prisma.authorization_codes.findFirst({
    where: {
      code: hashedCode,
      application_id: app.id,
    },
    include: {
      users: true,
    },
  });

  if (!authCode) {
    console.log("❌ Authorization code not found in database");
    console.log(
      "   Looking for hashed code:",
      hashedCode.substring(0, 20) + "..."
    );
    return { success: false, error: "invalid_grant" };
  }

  console.log("✓ Authorization code found for user:", authCode.users.email);

  // 5. Validate authorization code
  if (authCode.used_at) {
    console.log("❌ Code already used at:", authCode.used_at);
    // SECURITY: Code reuse detected - revoke all tokens
    await prisma.access_tokens.updateMany({
      where: { user_id: authCode.user_id, application_id: app.id },
      data: { revoked_at: new Date() },
    });

    return {
      success: false,
      error: "invalid_grant",
      error_description: "Code already used. All tokens revoked.",
    };
  }

  if (new Date() > authCode.expires_at) {
    console.log("❌ Code expired at:", authCode.expires_at);
    return { success: false, error: "code_expired" };
  }

  if (authCode.redirect_uri !== redirect_uri) {
    console.log("❌ Redirect URI mismatch");
    console.log("   Expected:", authCode.redirect_uri);
    console.log("   Received:", redirect_uri);
    return { success: false, error: "redirect_uri_mismatch" };
  }

  console.log("✓ Authorization code is valid");

  // 6. Verify PKCE (if code_challenge was used)
  if (authCode.code_challenge) {
    console.log("✓ PKCE challenge present, verifying...");
    if (!code_verifier) {
      console.log("❌ Code verifier required but not provided");
      return {
        success: false,
        error: "invalid_request",
        error_description: "code_verifier required",
      };
    }

    const calculatedChallenge = generateCodeChallenge(code_verifier);
    if (authCode.code_challenge !== calculatedChallenge) {
      console.log("❌ PKCE verification failed");
      console.log("   Expected:", authCode.code_challenge);
      console.log("   Calculated:", calculatedChallenge);
      return {
        success: false,
        error: "invalid_grant",
        error_description: "PKCE verification failed",
      };
    }
    console.log("✓ PKCE verification passed");
  }

  // 7. Mark code as used
  console.log("📝 Marking authorization code as used...");
  await prisma.authorization_codes.update({
    where: { id: authCode.id },
    data: { used_at: new Date() },
  });

  // 8. Get user
  const user = authCode.users;

  // 9. Parse scopes
  const scopes = authCode.scope?.split(" ") || ["openid"];

  // TODO: Validate scopes against application_scopes table
  // TODO: Check user_consents table

  // 10. Generate tokens
  console.log("🔑 Generating tokens...");
  const tokens = await generateTokens(user, app, scopes, allowedGrantTypes);

  console.log("✅ Token exchange complete!");
  console.log("✅ Token exchange complete!");
  return { success: true, tokens };
}

// ============================================================================
// TOKEN EXCHANGE - REFRESH TOKEN GRANT
// ============================================================================

export async function exchangeRefreshToken(
  params: TokenParams
): Promise<TokenExchangeResult> {
  const { refresh_token, client_id, client_secret } = params;

  if (!refresh_token || !client_id) {
    return {
      success: false,
      error: "invalid_request",
      error_description: "Missing refresh_token or client_id",
    };
  }

  // 1. Validate client credentials (for confidential clients)
  const app = await prisma.applications.findUnique({
    where: { client_id },
    include: { application_grant_types: true },
  });

  if (!app) {
    return { success: false, error: "invalid_client" };
  }

  // Check client_secret for confidential clients (web apps)
  if (!app.is_public_client) {
    if (!client_secret) {
      return {
        success: false,
        error: "invalid_request",
        error_description: "client_secret required for confidential clients",
      };
    }

    const isValidSecret = await bcrypt.compare(
      client_secret,
      app.client_secret!
    );
    if (!isValidSecret) {
      return {
        success: false,
        error: "invalid_client",
        error_description: "Invalid client credentials",
      };
    }
  }

  // 2. Check if refresh_token grant is allowed
  const allowedGrantTypes = app.application_grant_types.map(
    (gt) => gt.grant_type
  );
  if (!allowedGrantTypes.includes("refresh_token")) {
    return {
      success: false,
      error: "unauthorized_client",
      error_description: "Refresh token grant not allowed",
    };
  }

  // 3. Find refresh token (hash it first!)
  const hashedToken = hashToken(refresh_token!);
  const tokenRecord = await prisma.refresh_tokens.findFirst({
    where: {
      token: hashedToken,
      application_id: app.id,
    },
    include: {
      users: true,
    },
  });

  if (!tokenRecord) {
    return {
      success: false,
      error: "invalid_grant",
      error_description: "Invalid refresh token",
    };
  }

  // 4. Validate token status
  if (tokenRecord.revoked_at) {
    // SECURITY: If revoked token is reused, revoke ALL tokens for this user
    await prisma.access_tokens.updateMany({
      where: { user_id: tokenRecord.user_id, application_id: app.id },
      data: { revoked_at: new Date() },
    });
    await prisma.refresh_tokens.updateMany({
      where: { user_id: tokenRecord.user_id, application_id: app.id },
      data: { revoked_at: new Date() },
    });

    return {
      success: false,
      error: "invalid_grant",
      error_description: "Token has been revoked. All tokens invalidated.",
    };
  }

  if (new Date() > tokenRecord.expires_at) {
    return {
      success: false,
      error: "invalid_grant",
      error_description: "Refresh token expired",
    };
  }

  // 5. Get user and scopes
  const user = tokenRecord.users;
  const scopes = tokenRecord.scope?.split(" ") || ["openid"];

  // 6. Generate new tokens
  const tokens = await generateTokens(user, app, scopes, allowedGrantTypes);

  // 7. Mark old refresh token as used
  await prisma.refresh_tokens.update({
    where: { id: tokenRecord.id },
    data: { used_at: new Date() },
  });

  return { success: true, tokens };
}

// ============================================================================
// TOKEN GENERATION
// ============================================================================

async function generateTokens(
  user: any,
  app: any,
  scopes: string[],
  allowedGrantTypes: string[]
): Promise<any> {
  console.log("  Generating access token...");

  // 1. Generate access token
  const newAccessToken = generateSecureToken("at");
  const accessTokenPayload = {
    sub: user.id,
    client_id: app.client_id,
    scope: scopes.join(" "),
  };

  const accessTokenJwt = jwt.sign(accessTokenPayload, JWT_SECRET, {
    expiresIn: "1h",
  });

  console.log("  Generating ID token...");

  // 2. Build ID token (if openid scope present)
  let idToken = null;
  if (scopes.includes("openid")) {
    const idTokenPayload: any = {
      sub: user.id,
      aud: app.client_id,
      iss: process.env.ISSUER_URL || "http://localhost:4000",
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    };

    if (scopes.includes("email")) {
      idTokenPayload.email = user.email;
      idTokenPayload.email_verified = user.email_verified || false;
    }
    if (scopes.includes("profile")) {
      idTokenPayload.name = `${user.first_name || ""} ${
        user.last_name || ""
      }`.trim();
      if (user.profile_picture_url)
        idTokenPayload.picture = user.profile_picture_url;
    }
    if (scopes.includes("phone")) {
      idTokenPayload.phone_number = user.phone_number;
      idTokenPayload.phone_number_verified = user.phone_verified || false;
    }

    idToken = jwt.sign(idTokenPayload, JWT_SECRET);
  }

  console.log("  Saving access token to database...");

  // 3. Save access token (hashed)
  const accessTokenRecord = await prisma.access_tokens.create({
    data: {
      id: crypto.randomUUID(),
      token: hashToken(newAccessToken), // ⚠️ STORE HASH
      application_id: app.id,
      user_id: user.id,
      scope: scopes.join(" "),
      token_type: "Bearer",
      expires_at: new Date(Date.now() + 3600 * 1000),
    },
  });

  console.log("  ✓ Access token saved with ID:", accessTokenRecord.id);

  // 4. Generate refresh token (if allowed)
  let refreshTokenValue = null;
  if (allowedGrantTypes.includes("refresh_token")) {
    console.log("  Generating refresh token...");
    refreshTokenValue = generateSecureToken("rt");

    await prisma.refresh_tokens.create({
      data: {
        id: crypto.randomUUID(),
        token: hashToken(refreshTokenValue), // ⚠️ STORE HASH
        access_token_id: accessTokenRecord.id,
        application_id: app.id,
        user_id: user.id,
        scope: scopes.join(" "),
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });
    console.log("  ✓ Refresh token saved");
  }

  // TODO: Create user session record
  // TODO: Log audit event

  // 5. Build response (plaintext - only time client sees them!)
  const response: any = {
    access_token: accessTokenJwt, // ✅ Return JWT (was: newAccessToken)
    token_type: "Bearer",
    expires_in: 3600,
    scope: scopes.join(" "),
  };

  if (idToken) {
    response.id_token = idToken;
  }

  if (refreshTokenValue) {
    response.refresh_token = refreshTokenValue; // ⚠️ Return plaintext
  }

  return response;
}

// ============================================================================
// GOOGLE OAUTH FLOW
// ============================================================================

export async function handleGoogleCallback(params: {
  code: string;
  state: string;
}): Promise<AuthenticationResult> {
  try {
    const { code, state } = params;

    // Parse state parameter (contains our OAuth flow params)
    const stateData = JSON.parse(
      Buffer.from(state, "base64").toString("utf-8")
    );
    const {
      client_id,
      redirect_uri,
      scope,
      code_challenge,
      code_challenge_method,
    } = stateData;

    // Import Google config
    const { getGoogleUserInfo } = await import("../config/google");

    // Get user info from Google
    const googleUser = await getGoogleUserInfo(code);

    // Find application with grant types and redirect URIs
    const app = await prisma.applications.findUnique({
      where: { client_id },
      include: {
        identity_providers: {
          include: {
            identity_provider_types: true,
          },
        },
        application_grant_types: true,
        application_redirect_uris: true,
      },
    });

    if (!app) {
      return { success: false, error: "Invalid client_id" };
    }

    // Validate OAuth requirements (redirect_uri, grant types, PKCE)
    const validation = await validateOAuthRequest({
      app,
      redirect_uri,
      code_challenge,
      code_challenge_method,
    });

    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Check if Google login is enabled for this app
    const googleProvider = app.identity_providers.find(
      (idp) => idp.identity_provider_types.code === "google" && idp.is_enabled
    );

    if (!googleProvider) {
      return {
        success: false,
        error: "Google login is not enabled for this application",
      };
    }

    // Find or create user
    let user = await prisma.users.findFirst({
      where: {
        email: googleUser.email,
        application_id: app.id,
      },
      include: {
        user_federated_identities: true,
      },
    });

    if (!user) {
      // Create new user
      user = await prisma.users.create({
        data: {
          id: crypto.randomUUID(),
          email: googleUser.email,
          email_verified: googleUser.verified_email,
          first_name: googleUser.given_name,
          last_name: googleUser.family_name,
          profile_picture_url: googleUser.picture,
          application_id: app.id,
          status: "active",
          password_hash: null, // No password for OAuth users
        },
        include: {
          user_federated_identities: true,
        },
      });

      // Create federated identity link
      await prisma.user_federated_identities.create({
        data: {
          id: crypto.randomUUID(),
          user_id: user.id,
          identity_provider_id: googleProvider.id,
          provider_user_id: googleUser.id,
          provider_username: googleUser.email,
        },
      });
    } else {
      // Check if federated identity exists
      const federatedIdentity = user.user_federated_identities.find(
        (fi) => fi.identity_provider_id === googleProvider.id
      );

      if (!federatedIdentity) {
        // Link Google account to existing user
        await prisma.user_federated_identities.create({
          data: {
            id: crypto.randomUUID(),
            user_id: user.id,
            identity_provider_id: googleProvider.id,
            provider_user_id: googleUser.id,
            provider_username: googleUser.email,
          },
        });
      }

      // Update last login
      await prisma.users.update({
        where: { id: user.id },
        data: {
          last_login_at: new Date(),
          // Optionally update profile info
          profile_picture_url: googleUser.picture || user.profile_picture_url,
        },
      });
    }

    // Generate authorization code (same as normal login)
    const authCode = generateSecureToken("ac");

    await prisma.authorization_codes.create({
      data: {
        id: crypto.randomUUID(),
        code: hashToken(authCode),
        application_id: app.id,
        user_id: user.id,
        redirect_uri: redirect_uri,
        scope: scope || "openid profile email",
        code_challenge: code_challenge,
        code_challenge_method: code_challenge_method || null,
        expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    // Build redirect URL with code
    const redirectUrl = new URL(redirect_uri);
    redirectUrl.searchParams.append("code", authCode);
    if (stateData.originalState) {
      redirectUrl.searchParams.append("state", stateData.originalState);
    }

    return { success: true, redirectUrl: redirectUrl.toString() };
  } catch (error) {
    console.error("Google OAuth error:", error);
    return { success: false, error: "Google authentication failed" };
  }
}
