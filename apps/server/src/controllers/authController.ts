import { type Request, type Response } from 'express';
import { prisma } from '../config/db';
import crypto from 'crypto'; // In prod, use 'bcrypt' for passwords!

// REGISTER (Sign Up)
export const register = async (req: Request, res: Response) => {
  const { email, password, firstName, lastName } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: "Email already exists" });

    // TODO: Use bcrypt.hash(password, 10) in production
    const newUser = await prisma.user.create({
      data: {
        email,
        passwordHash: password, // Storing plain for now as per MVP, swap to hash later
        firstName,
        lastName,
        roles: "developer" // Default role for dashboard signups
      }
    });

    res.status(201).json({ message: "User created", userId: newUser.id });
  } catch (error) {
    res.status(500).json({ error: "Registration failed" });
  }
};

// ... (Move Login logic here too if you want standard API login)