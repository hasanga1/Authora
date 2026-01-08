import { prisma } from "../config/db";

/**
 * Get all organizations for a specific user
 * @param userId - The ID of the user
 * @returns Array of organizations with membership details
 */
export const getUserOrganizations = async (userId: string) => {
  try {
    // Query organization_members to find all organizations the user belongs to
    const organizationMembers = await prisma.organization_members.findMany({
      where: {
        user_id: userId,
        status: "active", // Only active memberships
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            status: true,
            created_at: true,
            updated_at: true,
            created_by: true,
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            first_name: true,
            last_name: true,
          },
        },
      },
      orderBy: {
        joined_at: "desc",
      },
    });

    // Transform the data to return organization with membership info
    return organizationMembers.map((member) => ({
      ...member.organization,
      membership: {
        role: member.role,
        status: member.status,
        joined_at: member.joined_at,
        invited_at: member.invited_at,
      },
    }));
  } catch (error) {
    console.error("Error fetching user organizations:", error);
    throw new Error("Failed to fetch organizations");
  }
};
