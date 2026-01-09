import type { Response } from "express";
import type { AuthRequest } from "../middlewares/auth";
import * as identityProviderService from "../services/identityProviderService";

/**
 * Get all identity providers
 * @route GET /api/identity-providers
 * @access Protected
 */
export const getAllIdentityProviders = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.sub;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "User ID not found in token",
      });
    }

    const result = await identityProviderService.getAllIdentityProviders();

    return res.status(200).json({
      success: true,
      data: result,
      count: result.length,
    });
  } catch (error) {
    console.error("Error in getAllIdentityProviders controller:", error);

    return res.status(500).json({
      error: "Internal Server Error",
      message: "An error occurred while fetching identity providers",
    });
  }
};
