import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // 1. Create Organization
  const org = await prisma.organization.upsert({
    where: { id: "default-org-id" },
    update: {},
    create: {
      id: "default-org-id",
      name: "Default Organization",
      status: "active",
    },
  });

  console.log(`✅ Organization created: ${org.name}`);

  // 2. Create Identity Provider Types (catalog of supported providers)
  const googleProviderType = await prisma.identityProviderType.upsert({
    where: { code: "google" },
    update: {},
    create: {
      code: "google",
      name: "Google",
      category: "social",
      oauthVersion: "oauth2",
      isPlatformManaged: true,
      config: JSON.stringify({
        client_id: process.env.GOOGLE_CLIENT_ID || "your-iam-google-client-id",
        client_secret:
          process.env.GOOGLE_CLIENT_SECRET || "your-iam-google-client-secret",
        auth_url: "https://accounts.google.com/o/oauth2/v2/auth",
        token_url: "https://oauth2.googleapis.com/token",
        scopes: "openid profile email",
      }),
      isActive: true,
    },
  });

  const githubProviderType = await prisma.identityProviderType.upsert({
    where: { code: "github" },
    update: {},
    create: {
      code: "github",
      name: "GitHub",
      category: "social",
      oauthVersion: "oauth2",
      isPlatformManaged: true,
      config: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID || "your-iam-github-client-id",
        client_secret:
          process.env.GITHUB_CLIENT_SECRET || "your-iam-github-client-secret",
        auth_url: "https://github.com/login/oauth/authorize",
        token_url: "https://github.com/login/oauth/access_token",
        scopes: "read:user user:email",
      }),
      isActive: true,
    },
  });

  const emailProviderType = await prisma.identityProviderType.upsert({
    where: { code: "email" },
    update: {},
    create: {
      code: "email",
      name: "Email/Password",
      category: "custom",
      isPlatformManaged: true,
      isActive: true,
    },
  });

  console.log(`✅ Identity provider types configured`);

  // 3. Create Application
  const dashboardApp = await prisma.application.upsert({
    where: { clientId: "dashboard-client-id" },
    update: {},
    create: {
      organizationId: org.id,
      name: "Developer Dashboard",
      description: "IAM Platform Developer Console",
      clientId: "dashboard-client-id",
      clientSecret: null,
      applicationType: "spa",
      isPublicClient: true,
      status: "active",
      redirectUris: {
        create: [
          { uri: "http://localhost:5000/callback" },
          { uri: "http://localhost:5173/callback" },
        ],
      },
      origins: {
        create: [
          { origin: "http://localhost:5000" },
          { origin: "http://localhost:5173" },
        ],
      },
      grantTypes: {
        create: [
          { grantType: "authorization_code" },
          { grantType: "refresh_token" },
        ],
      },
    },
  });

  console.log(`✅ Application created: ${dashboardApp.name}`);

  // 4. Enable identity providers for the dashboard app
  const googleIdp = await prisma.identityProvider.create({
    data: {
      applicationId: dashboardApp.id,
      providerTypeId: googleProviderType.id,
      isEnabled: true,
      displayOrder: 1,
    },
  });

  const githubIdp = await prisma.identityProvider.create({
    data: {
      applicationId: dashboardApp.id,
      providerTypeId: githubProviderType.id,
      isEnabled: true,
      displayOrder: 2,
    },
  });

  const emailIdp = await prisma.identityProvider.create({
    data: {
      applicationId: dashboardApp.id,
      providerTypeId: emailProviderType.id,
      isEnabled: true,
      displayOrder: 0,
    },
  });

  console.log(`✅ Identity providers enabled`);

  // 5. Create scopes
  const profileScope = await prisma.scope.create({
    data: {
      organizationId: org.id,
      name: "profile",
      displayName: "Profile",
      description: "Read user profile information",
      isDefault: true,
    },
  });

  const emailScope = await prisma.scope.create({
    data: {
      organizationId: org.id,
      name: "email",
      displayName: "Email",
      description: "Read user email address",
      isDefault: true,
    },
  });

  const openidScope = await prisma.scope.create({
    data: {
      organizationId: org.id,
      name: "openid",
      displayName: "OpenID",
      description: "OpenID Connect authentication",
      isDefault: true,
    },
  });

  await prisma.applicationScope.createMany({
    data: [
      { applicationId: dashboardApp.id, scopeId: profileScope.id },
      { applicationId: dashboardApp.id, scopeId: emailScope.id },
      { applicationId: dashboardApp.id, scopeId: openidScope.id },
    ],
  });

  console.log(`✅ Scopes configured`);

  // 6. Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 10);

  const adminUser = await prisma.user.create({
    data: {
      applicationId: dashboardApp.id,
      email: "admin@myplatform.com",
      emailVerified: true,
      firstName: "Super",
      lastName: "Admin",
      status: "active",
      passwordHash: hashedPassword,
    },
  });

  console.log(`✅ Admin user created: ${adminUser.email}`);

  // 7. Create federated identity
  await prisma.userFederatedIdentity.create({
    data: {
      userId: adminUser.id,
      identityProviderId: emailIdp.id,
      providerUserId: adminUser.email,
    },
  });

  // 8. Create RBAC
  const adminRole = await prisma.role.create({
    data: {
      organizationId: org.id,
      applicationId: dashboardApp.id,
      name: "admin",
      description: "Administrator with full access",
      isDefault: false,
    },
  });

  const manageAppsPermission = await prisma.permission.create({
    data: {
      applicationId: dashboardApp.id,
      name: "applications.manage",
      description: "Manage applications",
      resource: "applications",
      action: "manage",
    },
  });

  const manageUsersPermission = await prisma.permission.create({
    data: {
      applicationId: dashboardApp.id,
      name: "users.manage",
      description: "Manage users",
      resource: "users",
      action: "manage",
    },
  });

  await prisma.rolePermission.createMany({
    data: [
      { roleId: adminRole.id, permissionId: manageAppsPermission.id },
      { roleId: adminRole.id, permissionId: manageUsersPermission.id },
    ],
  });

  await prisma.userRole.create({
    data: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  });

  console.log(`✅ RBAC configured`);
  console.log(`\n🎉 Seed completed successfully!`);
  console.log(`\n📋 Summary:`);
  console.log(`   Organization: ${org.name}`);
  console.log(`   Application: ${dashboardApp.name}`);
  console.log(`   Client ID: ${dashboardApp.clientId}`);
  console.log(`   Admin: ${adminUser.email} / admin123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
