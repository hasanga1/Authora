import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: any;
}

export const authenticateJWT = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const JWT_SECRET = process.env.JWT_SECRET as string;

  if (!JWT_SECRET) {
    console.error("JWT_SECRET is not defined!");
    return res.status(500).json({ error: "Server configuration error" });
  }

  const authHeader = req.headers.authorization;

  if (authHeader) {
    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.sendStatus(401);
    }
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) return res.sendStatus(403);
      req.user = user; // Contains { sub: 'userId', ... }
      next();
    });
  } else {
    res.sendStatus(401);
  }
};

/**
 * Authenticate using session-based auth (for dashboard)
 * Checks for accessToken in session OR Authorization header
 */
export const authenticateSession = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const JWT_SECRET = process.env.JWT_SECRET as string;

  if (!JWT_SECRET) {
    console.error("JWT_SECRET is not defined!");
    return res.status(500).json({ error: "Server configuration error" });
  }

  // Try to get token from session first
  let token = req.session?.accessToken;

  // If not in session, try Authorization header
  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      token = authHeader.split(" ")[1];
    }
  }

  if (!token) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "No access token found in session or header",
    });
  }

  // Verify the JWT token
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.error("JWT verification failed:", err.message);
      return res.status(403).json({
        error: "Forbidden",
        message: "Invalid or expired token",
      });
    }
    req.user = user; // Contains { sub: 'userId', ... }
    next();
  });
};
