import { type Response } from 'express';
import { prisma } from '../config/db';
import type { AuthRequest } from '../middlewares/auth';

export const listAppUsers = async (req: AuthRequest, res: Response) => {
  const { clientId } = req.params;
  const developerId = req.user?.sub; // The logged-in dashboard user

  try {
    const app = await prisma.application.findUnique({
      where: { clientId }
    });

    if (!app) {
      return res.status(404).json({ error: "Application not found" });
    }

    if (app.ownerId !== developerId) {
      return res.status(403).json({ error: "Forbidden: You do not own this application" });
    }

    const users = await prisma.user.findMany({
      where: { applicationId: app.id }, 
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        roles: true,
        isVerified: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

export const updateUserRole = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;
  try {
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { roles: role }
    });
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: "Failed to update role" });
  }
};