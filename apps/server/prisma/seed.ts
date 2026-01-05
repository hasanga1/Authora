// apps/server/prisma/seed.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Check if user exists to avoid duplicates
  const existingUser = await prisma.user.findUnique({
    where: { email: 'demo@example.com' }
  });

  if (!existingUser) {
    await prisma.user.create({
      data: {
        email: 'demo@example.com',
        // In a real app, hash this password! e.g., using bcrypt
        // For this MVP, we store it plain to keep the code simple for now.
        passwordHash: 'password123', 
        firstName: 'Demo',
        lastName: 'User'
      }
    });
    console.log('✅ Created dummy user: demo@example.com / password123');
  } else {
    console.log('ℹ️ Dummy user already exists');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());