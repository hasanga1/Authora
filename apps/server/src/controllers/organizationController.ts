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

/**
 * Create a new organization
 * @route POST /api/organizations
 * @access Protected
 */
export const createOrganization = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User ID not found in token",
      });
    }

    const { name } = req.body;

    // Validate input
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Organization name is required and must be a non-empty string",
      });
    }

    if (name.length > 255) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Organization name must not exceed 255 characters",
      });
    }

    const organization = await organizationService.createOrganization(
      name.trim(),
      userId
    );

    return res.status(201).json({
      success: true,
      data: organization,
      message: "Organization created successfully",
    });
  } catch (error) {
    console.error("Error in createOrganization controller:", error);
    return res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to create organization",
    });
  }
};
