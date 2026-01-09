import { prisma } from "../config/db";

/**
 * Get all identity providers
 * @returns Array of all identity providers
 */
export const getAllIdentityProviders = async () => {
  try {
    const identityProviders = await prisma.identity_providers.findMany({
      include: {
        identity_provider_types: {
          select: {
            id: true,
            code: true,
            name: true,
            category: true,
            icon_url: true,
            is_active: true,
            oauth_version: true,
            is_platform_managed: true,
          },
        },
        applications: {
          select: {
            id: true,
            name: true,
            client_id: true,
          },
        },
      },
      orderBy: [
        {
          display_order: "asc",
        },
        {
          created_at: "asc",
        },
      ],
    });

    return identityProviders;
  } catch (error) {
    console.error("Error fetching identity providers:", error);
    throw error;
  }
};
