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

/**
 * Get a specific organization by ID
 * @route GET /api/organizations/:id
 * @access Protected (Members only)
 */
export const getOrganizationById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User ID not found in token",
      });
    }

    const { id } = req.params;

    // Validate organization ID
    if (!id) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Organization ID is required",
      });
    }

    const organization = await organizationService.getOrganizationById(
      id,
      userId
    );

    return res.status(200).json({
      success: true,
      data: organization,
    });
  } catch (error) {
    console.error("Error in getOrganizationById controller:", error);

    if (error instanceof Error && error.message.includes("Unauthorized")) {
      return res.status(403).json({
        error: "Forbidden",
        message: error.message,
      });
    }

    return res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to retrieve organization",
    });
  }
};

/**
 * Update an organization
 * @route PUT /api/organizations/:id
 * @access Protected (Owner/Admin only)
 */
export const updateOrganization = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User ID not found in token",
      });
    }

    const { id } = req.params;
    const { name, status } = req.body;

    // Validate organization ID
    if (!id) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Organization ID is required",
      });
    }

    // Validate at least one field is provided
    if (name === undefined && status === undefined) {
      return res.status(400).json({
        error: "Bad Request",
        message: "At least one field (name or status) must be provided",
      });
    }

    // Validate name if provided
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length === 0) {
        return res.status(400).json({
          error: "Bad Request",
          message: "Organization name must be a non-empty string",
        });
      }

      if (name.length > 255) {
        return res.status(400).json({
          error: "Bad Request",
          message: "Organization name must not exceed 255 characters",
        });
      }
    }

    // Validate status if provided
    if (status !== undefined) {
      const validStatuses = ["active", "inactive", "suspended"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          error: "Bad Request",
          message: `Status must be one of: ${validStatuses.join(", ")}`,
        });
      }
    }

    const updates: { name?: string; status?: string } = {};
    if (name !== undefined) updates.name = name.trim();
    if (status !== undefined) updates.status = status;

    const organization = await organizationService.updateOrganization(
      id,
      userId,
      updates
    );

    return res.status(200).json({
      success: true,
      data: organization,
      message: "Organization updated successfully",
    });
  } catch (error) {
    console.error("Error in updateOrganization controller:", error);

    if (error instanceof Error && error.message.includes("Unauthorized")) {
      return res.status(403).json({
        error: "Forbidden",
        message: error.message,
      });
    }

    return res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to update organization",
    });
  }
};
