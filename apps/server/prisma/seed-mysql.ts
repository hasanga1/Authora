import { PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create IAM Platform Organization
  const organization = await prisma.organizations.create({
    data: {
      id: "00000000-0000-0000-0000-000000000001",
      name: "IAM Platform",
      status: "active",
    },
  });
  console.log("✅ Created organization:", organization.name);

  // Create IAM Dashboard Application
  const dashboardApp = await prisma.applications.create({
    data: {
      id: "00000000-0000-0000-0000-000000000002",
      organization_id: organization.id,
      name: "IAM Dashboard",
      description: "Internal dashboard for managing IAM platform",
      client_id: "iam_dashboard_client",
      client_secret: "dashboard_secret_123", // Plain text for dev only
      application_type: "web",
      is_public_client: false,
      status: "active",
    },
  });
  console.log("✅ Created application:", dashboardApp.name);

  // Add redirect URIs for dashboard
  await prisma.application_redirect_uris.createMany({
    data: [
      {
        id: randomUUID(),
        application_id: dashboardApp.id,
        uri: "http://localhost:5000/callback",
      },
      {
        id: randomUUID(),
        application_id: dashboardApp.id,
        uri: "http://localhost:5000",
      },
    ],
  });

  // Add allowed origins
  await prisma.application_origins.createMany({
    data: [
      {
        id: randomUUID(),
        application_id: dashboardApp.id,
        origin: "http://localhost:5000",
      },
    ],
  });

  // Add grant types
  await prisma.application_grant_types.createMany({
    data: [
      {
        id: randomUUID(),
        application_id: dashboardApp.id,
        grant_type: "authorization_code",
      },
      {
        id: randomUUID(),
        application_id: dashboardApp.id,
        grant_type: "refresh_token",
      },
    ],
  });

  // Create default scopes for the organization
  const profileScope = await prisma.scopes.create({
    data: {
      id: randomUUID(),
      organization_id: organization.id,
      name: "profile",
      display_name: "Profile",
      description: "Access to user profile information",
      is_default: true,
    },
  });

  const emailScope = await prisma.scopes.create({
    data: {
      id: randomUUID(),
      organization_id: organization.id,
      name: "email",
      display_name: "Email",
      description: "Access to user email",
      is_default: true,
    },
  });

  console.log("✅ Created scopes");

  // Link scopes to application
  await prisma.application_scopes.createMany({
    data: [
      {
        id: randomUUID(),
        application_id: dashboardApp.id,
        scope_id: profileScope.id,
      },
      {
        id: randomUUID(),
        application_id: dashboardApp.id,
        scope_id: emailScope.id,
      },
    ],
  });

  // Create admin user for dashboard
  const adminUser = await prisma.users.create({
    data: {
      id: "00000000-0000-0000-0000-000000000003",
      application_id: dashboardApp.id,
      username: "admin",
      email: "admin@iam-platform.local",
      email_verified: true,
      password_hash: "admin123", // Plain text password for dev only - DO NOT USE IN PRODUCTION
      first_name: "Admin",
      last_name: "User",
      status: "active",
    },
  });
  console.log("✅ Created user:", adminUser.email);

  // Create admin role
  const adminRole = await prisma.roles.create({
    data: {
      id: randomUUID(),
      application_id: dashboardApp.id,
      name: "admin",
      description: "Full access to IAM Dashboard",
      is_default: false,
    },
  });

  // Assign admin role to user
  await prisma.user_roles.create({
    data: {
      id: randomUUID(),
      user_id: adminUser.id,
      role_id: adminRole.id,
    },
  });

  console.log("✅ Assigned admin role to user");

  // Add some identity provider types (optional)
  await prisma.identity_provider_types.createMany({
    data: [
      {
        id: randomUUID(),
        code: "google",
        name: "Google",
        category: "social",
        oauth_version: "oauth2",
        is_active: true,
        is_platform_managed: false,
      },
      {
        id: randomUUID(),
        code: "github",
        name: "GitHub",
        category: "social",
        oauth_version: "oauth2",
        is_active: true,
        is_platform_managed: false,
      },
    ],
  });

  console.log("✅ Created identity provider types");

  console.log("🎉 Seeding completed successfully!");
  console.log("");
  console.log("📊 Summary:");
  console.log("- Organization: IAM Platform");
  console.log("- Application: IAM Dashboard");
  console.log("- User: admin@iam-platform.local (password: admin123)");
  console.log("- Client ID: iam_dashboard_client");
  console.log("- Client Secret: dashboard_secret_123");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
