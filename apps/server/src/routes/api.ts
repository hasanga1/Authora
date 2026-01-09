import express from "express";
import { authenticateJWT, authenticateSession } from "../middlewares/auth";
import * as authController from "../controllers/authController";
import * as oauthController from "../controllers/oauthController";
import * as dashboardAuthController from "../controllers/dashboardAuthController";
import * as appController from "../controllers/appController";
import * as userController from "../controllers/userController";
import * as organizationController from "../controllers/organizationController";
import * as identityProviderController from "../controllers/identityProviderController";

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

// Organizations (use authenticateSession for dashboard)
router.get(
  "/api/organizations",
  authenticateSession,
  organizationController.getUserOrganizations
);
router.get(
  "/api/organizations/:id",
  authenticateSession,
  organizationController.getOrganizationById
);
router.post(
  "/api/organizations",
  authenticateSession,
  organizationController.createOrganization
);
router.put(
  "/api/organizations/:id",
  authenticateSession,
  organizationController.updateOrganization
);

// Applications by Organization (use authenticateSession for dashboard)
router.get(
  "/api/organizations/:organizationId/applications",
  authenticateSession,
  appController.getOrganizationApplications
);
router.post(
  "/api/organizations/:organizationId/applications",
  authenticateSession,
  appController.createApplication
);
router.put(
  "/api/organizations/:organizationId/applications/:applicationId",
  authenticateSession,
  appController.updateApplication
);
router.delete(
  "/api/organizations/:organizationId/applications/:applicationId",
  authenticateSession,
  appController.deleteApplication
);

// Users by Application (use authenticateSession for dashboard)
router.get(
  "/api/organizations/:organizationId/applications/:applicationId/users",
  authenticateSession,
  userController.getApplicationUsers
);

// Identity Providers (use authenticateSession for dashboard)
router.get(
  "/api/identity-providers",
  authenticateSession,
  identityProviderController.getAllIdentityProviders
);

export default router;
