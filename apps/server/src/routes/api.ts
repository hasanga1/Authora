import express from "express";
import { authenticateJWT } from "../middlewares/auth";
import * as authController from "../controllers/authController";
import * as oauthController from "../controllers/oauthController";
import * as dashboardAuthController from "../controllers/dashboardAuthController";
import * as appController from "../controllers/appController";
import * as userController from "../controllers/userController";
import * as organizationController from "../controllers/organizationController";

const router = express.Router();

// --- PUBLIC ROUTES ---
router.post("/auth/register", authController.register); // Fixed: Changed from registerDeveloper to register

// OAuth Pages & Endpoints (Public)
router.get("/oauth/authorize", oauthController.authorize);
router.post("/login", oauthController.login);
router.post("/signup", oauthController.signup);
router.post("/oauth/token", oauthController.token);

// Google OAuth
router.get("/oauth/google", oauthController.googleLogin);
router.get("/oauth/google/callback", oauthController.googleCallback);

// Dashboard OAuth Callback (Confidential Client)
router.get("/auth/callback", dashboardAuthController.handleCallback);
router.get("/auth/session", dashboardAuthController.getCurrentUser);
router.post("/auth/logout", dashboardAuthController.logout);

// --- PROTECTED ROUTES (Dashboard) ---
// Apps
router.get("/api/apps", authenticateJWT, appController.getMyApps); // Filtered by Owner
router.post("/api/apps/register", authenticateJWT, appController.createApp);
router.put("/api/apps/:clientId", authenticateJWT, appController.updateApp);
router.delete("/api/apps/:clientId", authenticateJWT, appController.deleteApp);

// Users
router.get(
  "/api/apps/:clientId/users",
  authenticateJWT,
  userController.listAppUsers
);
router.put(
  "/api/users/:id/role",
  authenticateJWT,
  userController.updateUserRole
);

// Organizations
router.get(
  "/api/organizations",
  authenticateJWT,
  organizationController.getUserOrganizations
);
router.get(
  "/api/organizations/:id",
  authenticateJWT,
  organizationController.getOrganizationById
);
router.post(
  "/api/organizations",
  authenticateJWT,
  organizationController.createOrganization
);
router.put(
  "/api/organizations/:id",
  authenticateJWT,
  organizationController.updateOrganization
);

export default router;
