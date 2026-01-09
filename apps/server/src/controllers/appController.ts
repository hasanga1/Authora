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

/**
 * Create a new application in an organization
 * @route POST /api/organizations/:organizationId/applications
 * @access Protected (Owner/Admin/Developer only)
 */
export const createApplication = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User ID not found in token",
      });
    }

    const { organizationId } = req.params;
    const {
      name,
      description,
      application_type,
      is_public_client,
      grant_types,
      redirect_uris,
      allowed_origins,
      identity_providers,
    } = req.body;

    // Validate organization ID
    if (!organizationId) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Organization ID is required",
      });
    }

    // Validate required fields
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Application name is required and must be a non-empty string",
      });
    }

    if (name.length > 255) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Application name must not exceed 255 characters",
      });
    }

    // Validate application_type if provided
    if (application_type !== undefined) {
      const validTypes = ["web", "spa", "native", "m2m"];
      if (!validTypes.includes(application_type)) {
        return res.status(400).json({
          error: "Bad Request",
          message: `Application type must be one of: ${validTypes.join(", ")}`,
        });
      }
    }

    // Validate is_public_client if provided
    if (
      is_public_client !== undefined &&
      typeof is_public_client !== "boolean"
    ) {
      return res.status(400).json({
        error: "Bad Request",
        message: "is_public_client must be a boolean value",
      });
    }

    // Validate grant_types if provided
    if (grant_types !== undefined) {
      if (!Array.isArray(grant_types)) {
        return res.status(400).json({
          error: "Bad Request",
          message: "grant_types must be an array",
        });
      }

      if (grant_types.length === 0) {
        return res.status(400).json({
          error: "Bad Request",
          message: "At least one grant type must be selected",
        });
      }

      const validGrantTypes = [
        "authorization_code",
        "refresh_token",
        "client_credentials",
      ];
      const invalidGrants = grant_types.filter(
        (gt: string) => !validGrantTypes.includes(gt)
      );

      if (invalidGrants.length > 0) {
        return res.status(400).json({
          error: "Bad Request",
          message: `Invalid grant types: ${invalidGrants.join(
            ", "
          )}. Valid types: ${validGrantTypes.join(", ")}`,
        });
      }
    }

    // Validate redirect_uris if provided
    if (redirect_uris !== undefined) {
      if (!Array.isArray(redirect_uris)) {
        return res.status(400).json({
          error: "Bad Request",
          message: "redirect_uris must be an array",
        });
      }

      // Validate each redirect URI is a valid URL
      for (const uri of redirect_uris) {
        try {
          new URL(uri);
        } catch {
          return res.status(400).json({
            error: "Bad Request",
            message: `Invalid redirect URI: ${uri}`,
          });
        }
      }
    }

    // Validate allowed_origins if provided
    if (allowed_origins !== undefined) {
      if (!Array.isArray(allowed_origins)) {
        return res.status(400).json({
          error: "Bad Request",
          message: "allowed_origins must be an array",
        });
      }

      // Validate each origin is a valid URL origin
      for (const origin of allowed_origins) {
        try {
          const url = new URL(origin);
          if (url.pathname !== "/" || url.search || url.hash) {
            return res.status(400).json({
              error: "Bad Request",
              message: `Invalid origin (must be protocol + domain only): ${origin}`,
            });
          }
        } catch {
          return res.status(400).json({
            error: "Bad Request",
            message: `Invalid origin format: ${origin}`,
          });
        }
      }
    }

    // Validate identity_providers if provided
    if (identity_providers !== undefined) {
      if (!Array.isArray(identity_providers)) {
        return res.status(400).json({
          error: "Bad Request",
          message: "identity_providers must be an array",
        });
      }

      // Validate each provider code is a non-empty string
      for (const providerCode of identity_providers) {
        if (
          typeof providerCode !== "string" ||
          providerCode.trim().length === 0
        ) {
          return res.status(400).json({
            error: "Bad Request",
            message: "Each identity provider code must be a non-empty string",
          });
        }
      }
    }

    const application = await appService.createApplication(
      organizationId,
      userId,
      {
        name: name.trim(),
        description: description?.trim(),
        application_type,
        is_public_client,
        grant_types,
        redirect_uris,
        allowed_origins,
        identity_providers,
      }
    );

    return res.status(201).json({
      success: true,
      data: application,
      message: "Application created successfully",
    });
  } catch (error) {
    console.error("Error in createApplication controller:", error);

    if (
      error instanceof Error &&
      (error.message.includes("Unauthorized") ||
        error.message.includes("Invalid grant types"))
    ) {
      return res.status(403).json({
        error: "Forbidden",
        message: error.message,
      });
    }

    if (
      error instanceof Error &&
      error.message.includes("Invalid identity provider")
    ) {
      return res.status(400).json({
        error: "Bad Request",
        message: error.message,
      });
    }

    return res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to create application",
    });
  }
};

/**
 * Delete an application from an organization
 * @route DELETE /api/organizations/:organizationId/applications/:applicationId
 * @access Protected (Owner/Admin/Developer only)
 */
export const deleteApplication = async (req: AuthRequest, res: Response) => {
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

    const result = await appService.deleteApplication(
      applicationId,
      organizationId,
      userId
    );

    return res.status(200).json({
      success: true,
      message: `Application "${result.deletedApplicationName}" deleted successfully`,
      data: {
        deletedApplicationId: result.deletedApplicationId,
      },
    });
  } catch (error) {
    console.error("Error in deleteApplication controller:", error);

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
      message: "Failed to delete application",
    });
  }
};

/**
 * Update an application
 * @route PUT /api/organizations/:organizationId/applications/:applicationId
 * @access Protected (Owner/Admin/Developer only)
 */
export const updateApplication = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User ID not found in token",
      });
    }

    const { organizationId, applicationId } = req.params;
    const {
      name,
      description,
      redirect_uris,
      allowed_origins,
      grant_types,
      identity_providers,
    } = req.body;

    console.log("Update application request body:", req.body);
    console.log("redirect_uris:", redirect_uris);
    console.log("allowed_origins:", allowed_origins);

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

    // Validate at least one field is provided
    if (
      name === undefined &&
      description === undefined &&
      redirect_uris === undefined &&
      allowed_origins === undefined &&
      grant_types === undefined &&
      identity_providers === undefined
    ) {
      return res.status(400).json({
        error: "Bad Request",
        message: "At least one field must be provided for update",
      });
    }

    // Validate name if provided
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length === 0) {
        return res.status(400).json({
          error: "Bad Request",
          message: "Application name must be a non-empty string",
        });
      }

      if (name.length > 255) {
        return res.status(400).json({
          error: "Bad Request",
          message: "Application name must not exceed 255 characters",
        });
      }
    }

    // Validate redirect_uris if provided
    if (redirect_uris !== undefined) {
      if (!Array.isArray(redirect_uris)) {
        return res.status(400).json({
          error: "Bad Request",
          message: "redirect_uris must be an array",
        });
      }

      // Validate each redirect URI is a valid URL
      for (const uri of redirect_uris) {
        try {
          new URL(uri);
        } catch {
          return res.status(400).json({
            error: "Bad Request",
            message: `Invalid redirect URI: ${uri}`,
          });
        }
      }
    }

    // Validate allowed_origins if provided
    if (allowed_origins !== undefined) {
      if (!Array.isArray(allowed_origins)) {
        return res.status(400).json({
          error: "Bad Request",
          message: "allowed_origins must be an array",
        });
      }

      // Validate each origin is a valid URL origin
      for (const origin of allowed_origins) {
        try {
          const url = new URL(origin);
          if (url.pathname !== "/" || url.search || url.hash) {
            return res.status(400).json({
              error: "Bad Request",
              message: `Invalid origin (must be protocol + domain only): ${origin}`,
            });
          }
        } catch {
          return res.status(400).json({
            error: "Bad Request",
            message: `Invalid origin format: ${origin}`,
          });
        }
      }
    }

    // Validate grant_types if provided
    if (grant_types !== undefined) {
      if (!Array.isArray(grant_types)) {
        return res.status(400).json({
          error: "Bad Request",
          message: "grant_types must be an array",
        });
      }

      if (grant_types.length === 0) {
        return res.status(400).json({
          error: "Bad Request",
          message: "At least one grant type must be selected",
        });
      }

      const validGrantTypes = [
        "authorization_code",
        "refresh_token",
        "client_credentials",
      ];
      const invalidGrants = grant_types.filter(
        (gt: string) => !validGrantTypes.includes(gt)
      );

      if (invalidGrants.length > 0) {
        return res.status(400).json({
          error: "Bad Request",
          message: `Invalid grant types: ${invalidGrants.join(
            ", "
          )}. Valid types: ${validGrantTypes.join(", ")}`,
        });
      }
    }

    // Validate identity_providers if provided
    if (identity_providers !== undefined) {
      if (!Array.isArray(identity_providers)) {
        return res.status(400).json({
          error: "Bad Request",
          message: "identity_providers must be an array",
        });
      }

      // Validate each provider code is a non-empty string
      for (const providerCode of identity_providers) {
        if (
          typeof providerCode !== "string" ||
          providerCode.trim().length === 0
        ) {
          return res.status(400).json({
            error: "Bad Request",
            message: "Each identity provider code must be a non-empty string",
          });
        }
      }
    }

    const updates: any = {};
    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description?.trim();
    if (redirect_uris !== undefined) updates.redirect_uris = redirect_uris;
    if (allowed_origins !== undefined)
      updates.allowed_origins = allowed_origins;
    if (grant_types !== undefined) updates.grant_types = grant_types;
    if (identity_providers !== undefined)
      updates.identity_providers = identity_providers;

    console.log(
      "Updates object being sent to service:",
      JSON.stringify(updates, null, 2)
    );

    const application = await appService.updateApplication(
      applicationId,
      organizationId,
      userId,
      updates
    );

    return res.status(200).json({
      success: true,
      data: application,
      message: "Application updated successfully",
    });
  } catch (error) {
    console.error("Error in updateApplication controller:", error);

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

      if (error.message.includes("Invalid grant types")) {
        return res.status(400).json({
          error: "Bad Request",
          message: error.message,
        });
      }

      if (error.message.includes("Invalid identity provider")) {
        return res.status(400).json({
          error: "Bad Request",
          message: error.message,
        });
      }
    }

    return res.status(500).json({
      error: "Internal Server Error",
      message: "Failed to update application",
    });
  }
};
