import type { Response } from "express";
import type { AuthRequest } from "../middlewares/auth";
import * as userService from "../services/userService";

/**
 * Get all users for a specific application
 * @route GET /api/organizations/:organizationId/applications/:applicationId/users
 * @access Protected (Organization members only)
 */
export const getApplicationUsers = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User ID not found in token",
      });
    }

    const { organizationId, applicationId } = req.params;

    // Validate parameters
    if (!organizationId) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Organization ID is required",
      });
    }

    if (!applicationId) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Application ID is required",
      });
    }

    const result = await userService.getApplicationUsers(
      applicationId,
      organizationId,
      userId
    );

    return res.status(200).json({
      success: true,
      data: result.users,
      count: result.users.length,
      application: result.application,
      userRole: result.userRole,
    });
  } catch (error) {
    console.error("Error in getApplicationUsers controller:", error);

    if (error instanceof Error) {
      if (error.message.includes("Unauthorized")) {
        return res.status(403).json({
          error: "Forbidden",
          message: error.message,
        });
      }

      if (error.message.includes("not found")) {
        return res.status(404).json({
          error: "Not Found",
          message: error.message,
        });
      }
    }

    return res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to retrieve users",
    });
  }
};
