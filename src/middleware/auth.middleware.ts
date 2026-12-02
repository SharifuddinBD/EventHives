import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

export type Role = "attendee" | "organizer";

export interface AuthUser {
  id: number;
  role: Role;
}

// Add `user` to Express's Request type so req.user compiles in strict mode
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const header = req.headers.authorization;
  if (!header) {
    throw new AppError(401, "Authentication token is missing");
  }

  // Accept both "Bearer <token>" and "<token>"
  const token = header.startsWith("Bearer ")
    ? header.slice(7).trim()
    : header.trim();

  if (!token) {
    throw new AppError(401, "Authentication token is missing");
  }
  
  //JWT Verification – jwt.verify()
  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }

  if (
    typeof decoded === "string" ||
    typeof decoded.id !== "number" ||
    (decoded.role !== "attendee" && decoded.role !== "organizer")
  ) {
    throw new AppError(401, "Invalid or expired token");
  }

  req.user = { id: decoded.id, role: decoded.role };
  next();
};

export const authorize =
  (...roles: Role[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: insufficient permissions");
    }
    next();
  };