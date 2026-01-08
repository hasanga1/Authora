import { prisma } from "../config/db";
import { randomUUID } from "crypto";
import crypto from "crypto";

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

    // Create the application
    const application = await prisma.applications.create({
      data: {
        id: applicationId,
        organization_id: organizationId,
        name: data.name,
        description: data.description,
        client_id: clientId,
        client_secret: clientSecret,
        application_type: data.application_type || "web",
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

    return application;
  } catch (error) {
    console.error("Error creating application:", error);
    if (error instanceof Error && error.message.includes("Unauthorized")) {
      throw error;
    }
    throw new Error("Failed to create application");
  }
};
