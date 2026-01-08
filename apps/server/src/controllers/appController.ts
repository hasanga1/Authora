import type { Response } from "express";
import type { AuthRequest } from "../middlewares/auth";
import * as appService from "../services/appService";

/**
 * Get all applications for a specific organization
 * @route GET /api/organizations/:organizationId/applications
 * @access Protected (Organization members only)
 */
export const getOrganizationApplications = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User ID not found in token",
      });
    }

    const { organizationId } = req.params;

    // Validate organization ID
    if (!organizationId) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Organization ID is required",
      });
    }

    const result = await appService.getOrganizationApplications(
      organizationId,
      userId
    );

    return res.status(200).json({
      success: true,
      data: result.applications,
      count: result.applications.length,
      userRole: result.userRole,
    });
  } catch (error) {
    console.error("Error in getOrganizationApplications controller:", error);

    if (error instanceof Error && error.message.includes("Unauthorized")) {
      return res.status(403).json({
        error: "Forbidden",
        message: error.message,
      });
    }

    return res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to retrieve applications",
    });
  }
};
