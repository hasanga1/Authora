import dotenv from "dotenv";

// Load .env FIRST before any other imports
dotenv.config();

import express from "express";
import cors from "cors";
import session from "express-session";
import cookieParser from "cookie-parser";
import apiRoutes from "./routes/api";
import { prisma } from "./config/db";

const app = express();
const PORT = process.env.PORT || 4000;
const DASHBOARD_ORIGIN =
  process.env.DASHBOARD_ORIGIN || "http://localhost:5000";

/**
 * CORS origin validator
 * Checks if the requesting origin is allowed by:
 * 1. Allowing requests with no origin (mobile apps, Postman)
 * 2. Allowing the dashboard origin
 * 3. Checking against application allowed origins in database
 */
async function corsOriginValidator(
  origin: string | undefined,
  callback: (err: Error | null, allow?: boolean) => void
) {
  // Allow requests with no origin (like mobile apps or Postman)
  if (!origin) {
    return callback(null, true);
  }

  try {
    // Always allow dashboard
    if (origin === DASHBOARD_ORIGIN) {
      return callback(null, true);
    }

    // Check if origin is in any application's allowed origins
    const app = await prisma.applications.findFirst({
      where: {
        application_origins: {
          some: {
            origin: origin,
          },
        },
      },
    });

    if (app) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  } catch (error) {
    console.error("CORS check error:", error);
    callback(new Error("CORS check failed"));
  }
}

// Session configuration
app.use(
  session({
    secret:
      process.env.SESSION_SECRET || "your-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

app.use(cookieParser());

// Dynamic CORS configuration
app.use(
  cors({
    origin: corsOriginValidator,
    credentials: true, // Allow cookies
  })
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Mount the Router
// Note: We mount at root '/' because the router contains paths like '/oauth/...' and '/api/...'
app.use("/", apiRoutes);

app.listen(PORT, () => {
  console.log(`Auth Server running at http://localhost:${PORT}`);
});
