import { prisma } from "../config/db";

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
