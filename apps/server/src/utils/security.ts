import crypto from "crypto";

// ============================================================================
// SECURITY UTILITIES
// ============================================================================

/**
 * Hash tokens for secure storage (SHA-256)
 * Tokens are stored hashed, validated by hashing incoming token and comparing
 */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Generate cryptographically secure random token
 */
export function generateSecureToken(prefix: string = "iam"): string {
  return `${prefix}_${crypto.randomBytes(32).toString("base64url")}`;
}
