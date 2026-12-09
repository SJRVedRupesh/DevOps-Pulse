import crypto from "crypto";
import bcrypt from "bcryptjs";
import { Request, Response, Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { AUTH_COOKIE_NAME, authenticate } from "../middleware/auth.js";
import { store, UserRecord } from "../store/memoryStore.js";

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter")
    .regex(/[a-z]/, "Password must include at least one lowercase letter")
    .regex(/[0-9]/, "Password must include at least one number"),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional().default(false),
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(80),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .regex(/[A-Z]/, "New password must include at least one uppercase letter")
    .regex(/[a-z]/, "New password must include at least one lowercase letter")
    .regex(/[0-9]/, "New password must include at least one number"),
});

function toPublicUser(user: UserRecord) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

function isHttpsRequest(req: Request): boolean {
  return req.secure || req.headers["x-forwarded-proto"] === "https";
}

function setAuthCookie(req: Request, res: Response, user: UserRecord, rememberMe: boolean) {
  const expiresIn = rememberMe ? "30d" : "7d";
  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn }
  );

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: "lax",
    path: "/",
    maxAge: (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000,
  });

  return token;
}

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid registration details",
    });
    return;
  }

  const { fullName, email, password } = parsed.data;
  const existing = store.users.find((u) => u.email === email);
  if (existing) {
    res.status(409).json({
      success: false,
      message: "An account with this email already exists",
    });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();
  const user: UserRecord = {
    id: crypto.randomUUID(),
    fullName,
    email,
    passwordHash,
    role: store.users.length === 0 ? "ADMIN" : "MEMBER",
    createdAt: now,
    lastLoginAt: now,
  };

  store.users.push(user);
  store.addActivity(user.id, "AUTH_REGISTER", "Registered a new DevOps Pulse account", "security");
  store.addNotification(
    user.id,
    "Welcome to DevOps Pulse",
    `Your account (${user.email}) is active and ready.`,
    "SUCCESS"
  );

  const token = setAuthCookie(req, res, user, false);
  res.status(201).json({
    success: true,
    message: "Account registered successfully",
    data: { user: toPublicUser(user), token },
  });
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid login credentials",
    });
    return;
  }

  const { email, password, rememberMe } = parsed.data;
  const user = store.users.find((u) => u.email === email);
  if (!user) {
    res.status(401).json({ success: false, message: "Invalid email or password" });
    return;
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    store.addActivity(
      user.id,
      "AUTH_LOGIN_FAILED",
      "Failed login attempt with incorrect password",
      "security",
      "FAILURE"
    );
    res.status(401).json({ success: false, message: "Invalid email or password" });
    return;
  }

  user.lastLoginAt = new Date().toISOString();
  store.save();
  store.addActivity(user.id, "AUTH_LOGIN", "Signed in to DevOps Pulse", "security");

  const token = setAuthCookie(req, res, user, rememberMe);
  res.json({
    success: true,
    message: "Logged in successfully",
    data: { user: toPublicUser(user), token },
  });
});

router.post("/logout", authenticate, (req, res) => {
  if (req.user) {
    store.addActivity(req.user.id, "AUTH_LOGOUT", "Signed out of session", "security");
  }
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: "lax",
    path: "/",
  });
  res.json({ success: true, message: "Logged out successfully" });
});

router.get("/me", authenticate, (req, res) => {
  const user = store.users.find((u) => u.id === req.user?.id);
  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  res.json({ success: true, data: { user: toPublicUser(user) } });
});

router.patch("/profile", authenticate, (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid profile update",
    });
    return;
  }

  const user = store.users.find((u) => u.id === req.user?.id);
  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }

  user.fullName = parsed.data.fullName;
  store.addActivity(user.id, "USER_PROFILE_UPDATED", "Updated profile name", "account");
  res.json({
    success: true,
    message: "Profile updated successfully",
    data: { user: toPublicUser(user) },
  });
});

router.post("/change-password", authenticate, async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid password payload",
    });
    return;
  }

  const user = store.users.find((u) => u.id === req.user?.id);
  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    res.status(400).json({ success: false, message: "Current password is incorrect" });
    return;
  }

  user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  store.addActivity(user.id, "USER_PASSWORD_CHANGED", "Updated account password", "security");
  store.addNotification(user.id, "Password changed", "Your password was updated.", "INFO");
  res.json({ success: true, message: "Password updated successfully" });
});

export default router;
