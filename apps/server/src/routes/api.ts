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

// Applications by Organization
router.get(
  "/api/organizations/:organizationId/applications",
  authenticateJWT,
  appController.getOrganizationApplications
);
router.post(
  "/api/organizations/:organizationId/applications",
  authenticateJWT,
  appController.createApplication
);
router.put(
  "/api/organizations/:organizationId/applications/:applicationId",
  authenticateJWT,
  appController.updateApplication
);
router.delete(
  "/api/organizations/:organizationId/applications/:applicationId",
  authenticateJWT,
  appController.deleteApplication
);

export default router;
