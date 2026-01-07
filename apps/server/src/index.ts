import dotenv from "dotenv";

// Load .env FIRST before any other imports
dotenv.config();

import express from "express";
import cors from "cors";
import session from "express-session";
import cookieParser from "cookie-parser";
import apiRoutes from "./routes/api";

const app = express();
const PORT = process.env.PORT || 4000;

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
app.use(
  cors({
    origin: "http://localhost:5000", // Dashboard frontend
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
