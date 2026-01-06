import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Create the "Super Admin" Developer
  // We use upsert so running this script multiple times won't crash
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@myplatform.com' },
    update: {}, // If exists, do nothing
    create: {
      email: 'admin@myplatform.com',
      passwordHash: 'admin123', // In production, hash this!
      firstName: 'Super',
      lastName: 'Admin',
      roles: 'owner,developer,admin',
      isVerified: true
    },
  });

  console.log(`✅ Admin user ready: ${adminUser.email}`);

  // 2. Create the "Developer Dashboard" Application
  // We specify a FIXED clientId so you don't have to keep changing your frontend config
  const dashboardClientId = 'dashboard-client-id';

  const dashboardApp = await prisma.application.upsert({
    where: { clientId: dashboardClientId },
    update: {},
    create: {
      name: 'My Developer Console',
      clientId: dashboardClientId,
      ownerId: adminUser.id, // Owned by the admin
      allowedOrigins: 'http://localhost:5000', // The port your dashboard runs on
      allowedScopes: 'openid,profile,email,roles',
      config: JSON.stringify({
        social: [], // No social login needed for admin console initially
        theme: 'dark'
      }),
      allowedRedirectUris: {
        create: [
          { url: 'http://localhost:5000/callback' }
        ]
      }
    },
  });

  console.log(`✅ Dashboard App ready:`);
  console.log(`   Client ID: ${dashboardApp.clientId}`);
  console.log(`   Owner ID:  ${dashboardApp.ownerId}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });