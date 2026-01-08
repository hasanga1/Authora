import { prisma } from "../config/db";
import { randomUUID } from "crypto";
import crypto from "crypto";

// Default grant types available for each application type
const DEFAULT_GRANT_TYPES = {
  web: ["authorization_code", "refresh_token"],
  spa: ["authorization_code", "refresh_token"],
  native: ["authorization_code", "refresh_token"],
  m2m: ["client_credentials"],
};

/**
 * Get all applications for a specific organization
 * @param organizationId - ID of the organization
 * @param userId - ID of the user requesting the applications
 * @returns Array of applications belonging to the organization
 */
export const getOrganizationApplications = async (
  organizationId: string,
  userId: string
) => {
  try {
    // First, verify the user is a member of this organization
    const membership = await prisma.organization_members.findFirst({
      where: {
        organization_id: organizationId,
        user_id: userId,
        status: "active",
      },
    });

    if (!membership) {
      throw new Error(
        "Unauthorized: You are not a member of this organization"
      );
    }

    // Fetch all applications for this organization
    const applications = await prisma.applications.findMany({
      where: {
        organization_id: organizationId,
      },
      select: {
        id: true,
        name: true,
        description: true,
        client_id: true,
        application_type: true,
        is_public_client: true,
        status: true,
        created_at: true,
        updated_at: true,
        organization_id: true,
      },
      orderBy: {
        created_at: "desc",
      },
    });

    return {
      applications,
      userRole: membership.role,
    };
  } catch (error) {
    console.error("Error fetching organization applications:", error);
    if (error instanceof Error && error.message.includes("Unauthorized")) {
      throw error;
    }
    throw new Error("Failed to fetch applications");
  }
};

/**
 * Create a new application in an organization
 * @param organizationId - ID of the organization
 * @param userId - ID of the user creating the application
 * @param data - Application data
 * @returns The created application
 */
export const createApplication = async (
  organizationId: string,
  userId: string,
  data: {
    name: string;
    description?: string;
    application_type?: string;
    is_public_client?: boolean;
    grant_types?: string[];
    redirect_uris?: string[];
    allowed_origins?: string[];
  }
) => {
  try {
    // Verify the user is a member of this organization with owner or admin role
    const membership = await prisma.organization_members.findFirst({
      where: {
        organization_id: organizationId,
        user_id: userId,
        status: "active",
        role: {
          in: ["owner", "admin", "developer"],
        },
      },
    });

    if (!membership) {
      throw new Error(
        "Unauthorized: Only owners, admins, and developers can create applications"
      );
    }

    const applicationId = randomUUID();
    const clientId = `app_${crypto.randomBytes(16).toString("hex")}`;
    const clientSecret = data.is_public_client
      ? null
      : `secret_${crypto.randomBytes(32).toString("hex")}`;
    const now = new Date();
    const appType = (data.application_type ||
      "web") as keyof typeof DEFAULT_GRANT_TYPES;

    // Get default grant types for this application type
    const availableGrantTypes =
      DEFAULT_GRANT_TYPES[appType] || DEFAULT_GRANT_TYPES.web;

    // If grant_types are provided, validate them against available types
    let grantTypesToCreate = data.grant_types || availableGrantTypes;

    // Validate that all requested grant types are valid for this app type
    const invalidGrants = grantTypesToCreate.filter(
      (gt) => !availableGrantTypes.includes(gt)
    );

    if (invalidGrants.length > 0) {
      throw new Error(
        `Invalid grant types for ${appType} application: ${invalidGrants.join(
          ", "
        )}. Valid types: ${availableGrantTypes.join(", ")}`
      );
    }

    // Create the application and grant types in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the application
      const application = await tx.applications.create({
        data: {
          id: applicationId,
          organization_id: organizationId,
          name: data.name,
          description: data.description,
          client_id: clientId,
          client_secret: clientSecret,
          application_type: appType,
          is_public_client: data.is_public_client || false,
          status: "active",
          created_at: now,
          updated_at: now,
        },
        select: {
          id: true,
          name: true,
          description: true,
          client_id: true,
          client_secret: true,
          application_type: true,
          is_public_client: true,
          status: true,
          created_at: true,
          updated_at: true,
          organization_id: true,
        },
      });

      // Create grant type entries
      const grantTypeEntries = await Promise.all(
        grantTypesToCreate.map((grantType) =>
          tx.application_grant_types.create({
            data: {
              id: randomUUID(),
              application_id: applicationId,
              grant_type: grantType,
              created_at: now,
            },
          })
        )
      );

      // Create redirect URI entries if provided
      let redirectUriEntries: any[] = [];
      if (data.redirect_uris && data.redirect_uris.length > 0) {
        redirectUriEntries = await Promise.all(
          data.redirect_uris.map((uri) =>
            tx.application_redirect_uris.create({
              data: {
                id: randomUUID(),
                application_id: applicationId,
                uri: uri,
                created_at: now,
              },
            })
          )
        );
      }

      // Create origin entries if provided
      let originEntries: any[] = [];
      if (data.allowed_origins && data.allowed_origins.length > 0) {
        originEntries = await Promise.all(
          data.allowed_origins.map((origin) =>
            tx.application_origins.create({
              data: {
                id: randomUUID(),
                application_id: applicationId,
                origin: origin,
                created_at: now,
              },
            })
          )
        );
      }

      return {
        application,
        grantTypes: grantTypeEntries,
        redirectUris: redirectUriEntries,
        origins: originEntries,
      };
    });

    return {
      ...result.application,
      grant_types: result.grantTypes.map((gt) => gt.grant_type),
      redirect_uris: result.redirectUris.map((ru) => ru.uri),
      allowed_origins: result.origins.map((o) => o.origin),
    };
  } catch (error) {
    console.error("Error creating application:", error);
    if (
      error instanceof Error &&
      (error.message.includes("Unauthorized") ||
        error.message.includes("Invalid grant types"))
    ) {
      throw error;
    }
    throw new Error("Failed to create application");
  }
};

/**
 * Delete an application from an organization
 * @param applicationId - ID of the application to delete
 * @param organizationId - ID of the organization
 * @param userId - ID of the user requesting deletion
 * @returns Success message
 */
export const deleteApplication = async (
  applicationId: string,
  organizationId: string,
  userId: string
) => {
  try {
    // Verify the user is a member of this organization with sufficient permissions
    const membership = await prisma.organization_members.findFirst({
      where: {
        organization_id: organizationId,
        user_id: userId,
        status: "active",
        role: {
          in: ["owner", "admin", "developer"],
        },
      },
    });

    if (!membership) {
      throw new Error(
        "Unauthorized: Only owners, admins, and developers can delete applications"
      );
    }

    // Verify the application exists and belongs to this organization
    const application = await prisma.applications.findFirst({
      where: {
        id: applicationId,
        organization_id: organizationId,
      },
    });

    if (!application) {
      throw new Error("Application not found in this organization");
    }

    // Delete the application (cascade will handle related records)
    await prisma.applications.delete({
      where: {
        id: applicationId,
      },
    });

    return {
      success: true,
      deletedApplicationId: applicationId,
      deletedApplicationName: application.name,
    };
  } catch (error) {
    console.error("Error deleting application:", error);
    if (
      error instanceof Error &&
      (error.message.includes("Unauthorized") ||
        error.message.includes("not found"))
    ) {
      throw error;
    }
    throw new Error("Failed to delete application");
  }
};

/**
 * Update an application
 * @param applicationId - ID of the application to update
 * @param organizationId - ID of the organization
 * @param userId - ID of the user requesting update
 * @param updates - Data to update
 * @returns Updated application
 */
export const updateApplication = async (
  applicationId: string,
  organizationId: string,
  userId: string,
  updates: {
    name?: string;
    description?: string;
    redirect_uris?: string[];
    allowed_origins?: string[];
    grant_types?: string[];
  }
) => {
  try {
    // Verify the user is a member of this organization with sufficient permissions
    const membership = await prisma.organization_members.findFirst({
      where: {
        organization_id: organizationId,
        user_id: userId,
        status: "active",
        role: {
          in: ["owner", "admin", "developer"],
        },
      },
    });

    if (!membership) {
      throw new Error(
        "Unauthorized: Only owners, admins, and developers can update applications"
      );
    }

    // Verify the application exists and belongs to this organization
    const existingApp = await prisma.applications.findFirst({
      where: {
        id: applicationId,
        organization_id: organizationId,
      },
    });

    if (!existingApp) {
      throw new Error("Application not found in this organization");
    }

    // If grant_types are being updated, validate them against the application type
    if (updates.grant_types) {
      const appType =
        existingApp.application_type as keyof typeof DEFAULT_GRANT_TYPES;
      const availableGrantTypes =
        DEFAULT_GRANT_TYPES[appType] || DEFAULT_GRANT_TYPES.web;

      const invalidGrants = updates.grant_types.filter(
        (gt) => !availableGrantTypes.includes(gt)
      );

      if (invalidGrants.length > 0) {
        throw new Error(
          `Invalid grant types for ${appType} application: ${invalidGrants.join(
            ", "
          )}. Valid types: ${availableGrantTypes.join(", ")}`
        );
      }
    }

    const now = new Date();

    // Update in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update basic application fields
      const updateData: any = {
        updated_at: now,
      };

      if (updates.name !== undefined) {
        updateData.name = updates.name;
      }

      if (updates.description !== undefined) {
        updateData.description = updates.description;
      }

      const application = await tx.applications.update({
        where: {
          id: applicationId,
        },
        data: updateData,
        select: {
          id: true,
          name: true,
          description: true,
          client_id: true,
          application_type: true,
          is_public_client: true,
          status: true,
          created_at: true,
          updated_at: true,
          organization_id: true,
        },
      });

      // Update grant types if provided
      let grantTypes = [];
      if (updates.grant_types !== undefined) {
        // Delete existing grant types
        await tx.application_grant_types.deleteMany({
          where: {
            application_id: applicationId,
          },
        });

        // Create new grant types
        const grantTypeEntries = await Promise.all(
          updates.grant_types.map((grantType) =>
            tx.application_grant_types.create({
              data: {
                id: randomUUID(),
                application_id: applicationId,
                grant_type: grantType,
                created_at: now,
              },
            })
          )
        );
        grantTypes = grantTypeEntries.map((gt) => gt.grant_type);
      } else {
        // Fetch existing grant types
        const existingGrantTypes = await tx.application_grant_types.findMany({
          where: { application_id: applicationId },
        });
        grantTypes = existingGrantTypes.map((gt) => gt.grant_type);
      }

      // Update redirect URIs if provided
      let redirectUris = [];
      if (updates.redirect_uris !== undefined) {
        // Delete existing redirect URIs
        await tx.application_redirect_uris.deleteMany({
          where: {
            application_id: applicationId,
          },
        });

        // Create new redirect URIs
        if (updates.redirect_uris.length > 0) {
          const redirectUriEntries = await Promise.all(
            updates.redirect_uris.map((uri) =>
              tx.application_redirect_uris.create({
                data: {
                  id: randomUUID(),
                  application_id: applicationId,
                  uri: uri,
                  created_at: now,
                },
              })
            )
          );
          redirectUris = redirectUriEntries.map((ru) => ru.uri);
        }
      } else {
        // Fetch existing redirect URIs
        const existingRedirectUris =
          await tx.application_redirect_uris.findMany({
            where: { application_id: applicationId },
          });
        redirectUris = existingRedirectUris.map((ru) => ru.uri);
      }

      // Update allowed origins if provided
      let origins = [];
      if (updates.allowed_origins !== undefined) {
        // Delete existing origins
        await tx.application_origins.deleteMany({
          where: {
            application_id: applicationId,
          },
        });

        // Create new origins
        if (updates.allowed_origins.length > 0) {
          const originEntries = await Promise.all(
            updates.allowed_origins.map((origin) =>
              tx.application_origins.create({
                data: {
                  id: randomUUID(),
                  application_id: applicationId,
                  origin: origin,
                  created_at: now,
                },
              })
            )
          );
          origins = originEntries.map((o) => o.origin);
        }
      } else {
        // Fetch existing origins
        const existingOrigins = await tx.application_origins.findMany({
          where: { application_id: applicationId },
        });
        origins = existingOrigins.map((o) => o.origin);
      }

      return {
        application,
        grantTypes,
        redirectUris,
        origins,
      };
    });

    return {
      ...result.application,
      grant_types: result.grantTypes,
      redirect_uris: result.redirectUris,
      allowed_origins: result.origins,
    };
  } catch (error) {
    console.error("Error updating application:", error);
    if (
      error instanceof Error &&
      (error.message.includes("Unauthorized") ||
        error.message.includes("not found") ||
        error.message.includes("Invalid grant types"))
    ) {
      throw error;
    }
    throw new Error("Failed to update application");
  }
};
