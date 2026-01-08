import { prisma } from "../config/db";

/**
 * Get all users for a specific application
 * @param applicationId - ID of the application
 * @param organizationId - ID of the organization (for authorization check)
 * @param userId - ID of the user requesting the data
 * @returns Array of users belonging to the application
 */
export const getApplicationUsers = async (
  applicationId: string,
  organizationId: string,
  userId: string
) => {
  try {
    // Verify the user is a member of this organization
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

    // Verify the application belongs to this organization
    const application = await prisma.applications.findFirst({
      where: {
        id: applicationId,
        organization_id: organizationId,
      },
    });

    if (!application) {
      throw new Error("Application not found in this organization");
    }

    // Fetch all users for this application
    const users = await prisma.users.findMany({
      where: {
        application_id: applicationId,
      },
      select: {
        id: true,
        username: true,
        email: true,
        email_verified: true,
        phone_number: true,
        phone_verified: true,
        first_name: true,
        last_name: true,
        profile_picture_url: true,
        status: true,
        last_login_at: true,
        created_at: true,
        updated_at: true,
      },
      orderBy: {
        created_at: "desc",
      },
    });

    return {
      users,
      application: {
        id: application.id,
        name: application.name,
      },
      userRole: membership.role,
    };
  } catch (error) {
    console.error("Error fetching application users:", error);
    if (
      error instanceof Error &&
      (error.message.includes("Unauthorized") ||
        error.message.includes("not found"))
    ) {
      throw error;
    }
    throw new Error("Failed to fetch users");
  }
};
