import { prisma } from "../config/db";
import { randomUUID } from "crypto";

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

/**
 * Create a new organization
 * @param name - Name of the organization
 * @param userId - ID of the user creating the organization
 * @returns The created organization with membership info
 */
export const createOrganization = async (name: string, userId: string) => {
  try {
    const organizationId = randomUUID();
    const memberId = randomUUID();
    const now = new Date();

    // Create organization and add creator as owner in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the organization
      const organization = await tx.organizations.create({
        data: {
          id: organizationId,
          name,
          status: "active",
          created_by: userId,
          created_at: now,
          updated_at: now,
        },
      });

      // Add creator as owner member
      const member = await tx.organization_members.create({
        data: {
          id: memberId,
          organization_id: organizationId,
          user_id: userId,
          role: "owner",
          status: "active",
          invited_at: now,
          joined_at: now,
          created_at: now,
          updated_at: now,
        },
      });

      return { organization, member };
    });

    return {
      ...result.organization,
      membership: {
        role: result.member.role,
        status: result.member.status,
        joined_at: result.member.joined_at,
        invited_at: result.member.invited_at,
      },
    };
  } catch (error) {
    console.error("Error creating organization:", error);
    throw new Error("Failed to create organization");
  }
};

/**
 * Get a specific organization by ID
 * @param organizationId - ID of the organization to retrieve
 * @param userId - ID of the user requesting the organization
 * @returns The organization with membership info
 */
export const getOrganizationById = async (
  organizationId: string,
  userId: string
) => {
  try {
    // Check if user is a member of this organization
    const membership = await prisma.organization_members.findFirst({
      where: {
        organization_id: organizationId,
        user_id: userId,
        status: "active",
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
      },
    });

    if (!membership) {
      throw new Error(
        "Unauthorized: You are not a member of this organization"
      );
    }

    return {
      ...membership.organization,
      membership: {
        role: membership.role,
        status: membership.status,
        joined_at: membership.joined_at,
        invited_at: membership.invited_at,
      },
    };
  } catch (error) {
    console.error("Error fetching organization:", error);
    if (error instanceof Error && error.message.includes("Unauthorized")) {
      throw error;
    }
    throw new Error("Failed to fetch organization");
  }
};

/**
 * Update an organization
 * @param organizationId - ID of the organization to update
 * @param userId - ID of the user making the update
 * @param updates - Object containing name and/or status to update
 * @returns The updated organization
 */
export const updateOrganization = async (
  organizationId: string,
  userId: string,
  updates: { name?: string; status?: string }
) => {
  try {
    // Check if user has permission (must be owner or admin)
    const membership = await prisma.organization_members.findFirst({
      where: {
        organization_id: organizationId,
        user_id: userId,
        status: "active",
        role: {
          in: ["owner", "admin"],
        },
      },
    });

    if (!membership) {
      throw new Error(
        "Unauthorized: Only owners and admins can update organizations"
      );
    }

    // Prepare update data
    const updateData: any = {
      updated_at: new Date(),
    };

    if (updates.name !== undefined) {
      updateData.name = updates.name;
    }

    if (updates.status !== undefined) {
      updateData.status = updates.status;
    }

    // Update the organization
    const organization = await prisma.organizations.update({
      where: {
        id: organizationId,
      },
      data: updateData,
    });

    return {
      ...organization,
      membership: {
        role: membership.role,
        status: membership.status,
        joined_at: membership.joined_at,
        invited_at: membership.invited_at,
      },
    };
  } catch (error) {
    console.error("Error updating organization:", error);
    if (error instanceof Error && error.message.includes("Unauthorized")) {
      throw error;
    }
    throw new Error("Failed to update organization");
  }
};
