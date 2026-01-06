import { type Response } from "express";
import { prisma } from "../config/db";
import type { AuthRequest } from "../middlewares/auth";

// GET MY APPS (Only show apps owned by logged-in user)
export const getMyApps = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.sub;

  try {
    const apps = await prisma.application.findMany({
      where: { ownerId: userId }, // <--- SECURITY FIX
      include: { allowedRedirectUris: true },
    });
    res.json(apps);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch apps" });
  }
};
// DELETE APP (Only owner can delete)
export const deleteApp = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.sub;
  const { clientId } = req.params;

  try {
    // Verify ownership before deleting!
    const app = await prisma.application.findUnique({ where: { clientId } });
    if (!app || app.ownerId !== userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    await prisma.application.delete({
      where: { clientId },
    });

    res.json({ success: true, message: "Application deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete application" });
  }
};
// CREATE APP (Link to Owner)
export const createApp = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.sub;
  const { name, redirectUris, origin } = req.body;

  try {
    const newApp = await prisma.application.create({
      data: {
        name,
        ownerId: userId, // <--- SECURITY FIX
        allowedOrigins: origin,
        allowedRedirectUris: {
          create: redirectUris.map((uri: string) => ({ url: uri })),
        },
      },
      include: { allowedRedirectUris: true },
    });

    res.json({
      success: true,
      data: {
        client_id: newApp.clientId,
        redirect_uris: newApp.allowedRedirectUris.map((r) => r.url),
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to create application" });
  }
};

// UPDATE APP (Config & Scopes)
export const updateApp = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.sub;
  const { clientId } = req.params;
  const { config, allowedScopes } = req.body;

  try {
    // Verify ownership before updating!
    const app = await prisma.application.findUnique({ where: { clientId } });
    if (!app || app.ownerId !== userId)
      return res.status(403).json({ error: "Forbidden" });

    const updatedApp = await prisma.application.update({
      where: { clientId },
      data: {
        config: JSON.stringify(config),
        allowedScopes: allowedScopes,
      },
    });
    res.json(updatedApp);
  } catch (error) {
    res.status(500).json({ error: "Failed to update app" });
  }
};
