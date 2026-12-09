import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { store } from "../store/memoryStore.js";

export const AUTH_COOKIE_NAME = "dp_token";

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: "ADMIN" | "MEMBER";
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        fullName: string;
        email: string;
        role: "ADMIN" | "MEMBER";
      };
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
  const token = bearerToken || cookieToken;

  if (!token) {
    res.status(401).json({ success: false, message: "Authentication required" });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
    const user = store.users.find((u) => u.id === decoded.sub);

    if (!user) {
      res.status(401).json({ success: false, message: "Session is no longer valid" });
      return;
    }

    req.user = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired session token" });
  }
}
