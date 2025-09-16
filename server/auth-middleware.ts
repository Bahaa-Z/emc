// server/auth-middleware.ts
import type { Request, Response, NextFunction } from "express";
import { decodeToken, isTokenValid } from "./token";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    username: string;
    email?: string;
    token: string;
  };
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  // ✅ Only read Authorization header (no cookies)
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : undefined;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }
  if (!isTokenValid(token)) {
    return res.status(401).json({ message: "Token expired or invalid" });
  }

  try {
    const payload = (decodeToken(token) || {}) as Record<string, any>;
    req.user = {
      id: String(payload.sub || ""),
      username: payload.preferred_username || payload.name || payload.email || "",
      email: payload.email,
      token,
    };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}