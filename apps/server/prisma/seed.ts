import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // 1. Create the "Developer Dashboard" Application first
  // We specify a FIXED clientId so you don't have to keep changing your frontend config
  const dashboardClientId = "dashboard-client-id";

  const dashboardApp = await prisma.application.upsert({
    where: { clientId: dashboardClientId },
    update: {},
    create: {
      name: "My Developer Console",
      clientId: dashboardClientId,
      allowedOrigins: "http://localhost:5000", // The port your dashboard runs on
      allowedScopes: "openid,profile,email,roles",
      config: JSON.stringify({
        social: [], // No social login needed for admin console initially
        theme: "dark",
      }),
      allowedRedirectUris: {
        create: [{ url: "http://localhost:5000/callback" }],
      },
    },
  });

  console.log(`✅ Dashboard App created: ${dashboardApp.clientId}`);

  // 2. Create the "Super Admin" Developer for this application
  // We use upsert so running this script multiple times won't crash
  const adminUser = await prisma.user.upsert({
    where: {
      email_applicationId: {
        email: "admin@myplatform.com",
        applicationId: dashboardApp.id,
      },
    },
    update: {}, // If exists, do nothing
    create: {
      email: "admin@myplatform.com",
      passwordHash: "admin123", // In production, hash this!
      firstName: "Super",
      lastName: "Admin",
      roles: "owner,developer,admin",
      isVerified: true,
      applicationId: dashboardApp.id,
    },
  });

  console.log(`✅ Admin user ready: ${adminUser.email}`);

  // 3. Link the admin as the owner of the dashboard app
  await prisma.application.update({
    where: { id: dashboardApp.id },
    data: { ownerId: adminUser.id },
  });

  console.log(`✅ Ownership linked`);
  console.log(`   Client ID: ${dashboardApp.clientId}`);
  console.log(`   Owner ID:  ${adminUser.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
