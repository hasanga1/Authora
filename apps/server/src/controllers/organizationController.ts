import type { Response } from "express";
import type { AuthRequest } from "../middlewares/auth";
import * as organizationService from "../services/organizationService";

/**
 * Get all organizations for the authenticated user
 * @route GET /api/organizations
 * @access Protected
 */
export const getUserOrganizations = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User ID not found in token",
      });
    }

    const organizations = await organizationService.getUserOrganizations(
      userId
    );

    return res.status(200).json({
      success: true,
      data: organizations,
      count: organizations.length,
    });
  } catch (error) {
    console.error("Error in getUserOrganizations controller:", error);
    return res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to retrieve organizations",
    });
  }
};
