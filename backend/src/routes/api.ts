import crypto from "crypto";
import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/auth.js";
import { PROVIDERS, store } from "../store/memoryStore.js";

const router = Router();

const createIntegrationSchema = z.object({
  providerSlug: z.string().min(1),
  name: z.string().trim().min(2).max(100),
  environment: z.enum(["production", "staging", "development"]).default("production"),
  description: z.string().trim().max(300).optional().default(""),
});

const updateIntegrationSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  environment: z.enum(["production", "staging", "development"]).optional(),
  description: z.string().trim().max(300).optional(),
});

const createAlertSchema = z.object({
  title: z.string().trim().min(2).max(120),
  message: z.string().trim().min(2).max(500),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  category: z.string().trim().min(2).max(50).default("application"),
});

// Public health check
router.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "DevOps Pulse API is running",
    data: {
      service: "backend",
      status: "healthy",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

// All workspace endpoints require authentication
router.use(authenticate);

router.get("/dashboard", (req, res) => {
  const userId = req.user!.id;
  const userIntegrations = store.integrations.filter((i) => i.userId === userId);
  const userAlerts = store.alerts.filter((a) => a.userId === userId);
  const userActivity = store.activity.filter((a) => a.userId === userId);
  const userNotifications = store.notifications.filter((n) => n.userId === userId);

  const openAlerts = userAlerts.filter((a) => a.status === "OPEN").length;
  const criticalAlerts = userAlerts.filter(
    (a) => a.status !== "RESOLVED" && a.severity === "CRITICAL"
  ).length;
  const unreadNotifications = userNotifications.filter((n) => !n.isRead).length;

  const providerStatusMap = new Map<string, string>();
  for (const item of userIntegrations) {
    providerStatusMap.set(item.providerSlug, item.status);
  }

  const integrationStatuses = PROVIDERS.map((p) => ({
    ...p,
    status: providerStatusMap.get(p.slug) ?? "NOT_CONNECTED",
  }));

  res.json({
    success: true,
    message: "Dashboard summary loaded",
    data: {
      stats: {
        totalIntegrations: userIntegrations.length,
        activeIntegrations: userIntegrations.filter((i) => i.status === "CONFIGURED").length,
        openAlerts,
        criticalAlerts,
        recentActivityCount: userActivity.length,
        unreadNotifications,
      },
      integrationStatuses,
      recentAlerts: userAlerts.slice(0, 5),
      recentActivity: userActivity.slice(0, 6),
    },
  });
});

// Integrations
router.get("/integrations/providers", (_req, res) => {
  res.json({ success: true, data: { providers: PROVIDERS } });
});

router.get("/integrations", (req, res) => {
  const search = String(req.query.search || "").trim().toLowerCase();
  const status = String(req.query.status || "").trim().toUpperCase();
  const items = store.integrations.filter((i) => {
    if (i.userId !== req.user!.id) return false;
    if (status && i.status !== status) return false;
    if (
      search &&
      !i.name.toLowerCase().includes(search) &&
      !i.providerName.toLowerCase().includes(search)
    ) {
      return false;
    }
    return true;
  });
  res.json({ success: true, data: { items } });
});

router.post("/integrations", (req, res) => {
  const parsed = createIntegrationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid integration payload",
    });
    return;
  }

  const provider = PROVIDERS.find((p) => p.slug === parsed.data.providerSlug);
  if (!provider) {
    res.status(404).json({ success: false, message: "Unknown provider" });
    return;
  }

  const userId = req.user!.id;
  const now = new Date().toISOString();
  const created = {
    id: crypto.randomUUID(),
    userId,
    providerSlug: provider.slug,
    providerName: provider.name,
    category: provider.category,
    name: parsed.data.name,
    environment: parsed.data.environment,
    description: parsed.data.description,
    status: "CONFIGURED" as const,
    createdAt: now,
    updatedAt: now,
  };

  store.integrations.unshift(created);
  store.addActivity(
    userId,
    "INTEGRATION_CREATED",
    `Configured ${provider.name} integration "${created.name}"`,
    "integration"
  );
  store.addNotification(
    userId,
    "Integration added",
    `${created.name} (${provider.name}) has been saved.`,
    "SUCCESS"
  );

  res.status(201).json({ success: true, message: "Integration saved", data: { item: created } });
});

router.patch("/integrations/:id", (req, res) => {
  const parsed = updateIntegrationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid update payload",
    });
    return;
  }

  const userId = req.user!.id;
  const item = store.integrations.find((i) => i.id === req.params.id && i.userId === userId);
  if (!item) {
    res.status(404).json({ success: false, message: "Integration not found" });
    return;
  }

  if (parsed.data.name !== undefined) item.name = parsed.data.name;
  if (parsed.data.environment !== undefined) item.environment = parsed.data.environment;
  if (parsed.data.description !== undefined) item.description = parsed.data.description;
  item.updatedAt = new Date().toISOString();

  store.addActivity(userId, "INTEGRATION_UPDATED", `Updated "${item.name}"`, "integration");
  res.json({ success: true, message: "Integration updated", data: { item } });
});

router.post("/integrations/:id/disconnect", (req, res) => {
  const userId = req.user!.id;
  const item = store.integrations.find((i) => i.id === req.params.id && i.userId === userId);
  if (!item) {
    res.status(404).json({ success: false, message: "Integration not found" });
    return;
  }
  item.status = "DISCONNECTED";
  item.updatedAt = new Date().toISOString();
  store.addActivity(userId, "INTEGRATION_DISCONNECTED", `Disconnected "${item.name}"`, "integration");
  res.json({ success: true, message: "Integration disconnected", data: { item } });
});

router.delete("/integrations/:id", (req, res) => {
  const userId = req.user!.id;
  const idx = store.integrations.findIndex((i) => i.id === req.params.id && i.userId === userId);
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Integration not found" });
    return;
  }
  const [removed] = store.integrations.splice(idx, 1);
  store.addActivity(userId, "INTEGRATION_DELETED", `Removed "${removed.name}"`, "integration");
  res.json({ success: true, message: "Integration deleted" });
});

// Alerts
router.get("/alerts", (req, res) => {
  const severity = String(req.query.severity || "").trim().toUpperCase();
  const status = String(req.query.status || "").trim().toUpperCase();
  const search = String(req.query.search || "").trim().toLowerCase();

  const items = store.alerts.filter((a) => {
    if (a.userId !== req.user!.id) return false;
    if (severity && a.severity !== severity) return false;
    if (status && a.status !== status) return false;
    if (
      search &&
      !a.title.toLowerCase().includes(search) &&
      !a.message.toLowerCase().includes(search)
    ) {
      return false;
    }
    return true;
  });
  res.json({ success: true, data: { items } });
});

router.post("/alerts", (req, res) => {
  const parsed = createAlertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid alert payload",
    });
    return;
  }

  const userId = req.user!.id;
  const now = new Date().toISOString();
  const created = {
    id: crypto.randomUUID(),
    userId,
    ...parsed.data,
    status: "OPEN" as const,
    createdAt: now,
    updatedAt: now,
  };
  store.alerts.unshift(created);
  store.addActivity(userId, "ALERT_CREATED", `Created ${created.severity} alert: ${created.title}`, "alert");
  store.addNotification(userId, `Alert: ${created.title}`, created.message, "ALERT");

  res.status(201).json({ success: true, message: "Alert created", data: { item: created } });
});

router.post("/alerts/:id/acknowledge", (req, res) => {
  const userId = req.user!.id;
  const item = store.alerts.find((a) => a.id === req.params.id && a.userId === userId);
  if (!item) {
    res.status(404).json({ success: false, message: "Alert not found" });
    return;
  }
  item.status = "ACKNOWLEDGED";
  item.updatedAt = new Date().toISOString();
  store.addActivity(userId, "ALERT_ACKNOWLEDGED", `Acknowledged alert: ${item.title}`, "alert");
  res.json({ success: true, message: "Alert acknowledged", data: { item } });
});

router.post("/alerts/:id/resolve", (req, res) => {
  const userId = req.user!.id;
  const item = store.alerts.find((a) => a.id === req.params.id && a.userId === userId);
  if (!item) {
    res.status(404).json({ success: false, message: "Alert not found" });
    return;
  }
  item.status = "RESOLVED";
  item.updatedAt = new Date().toISOString();
  store.addActivity(userId, "ALERT_RESOLVED", `Resolved alert: ${item.title}`, "alert");
  res.json({ success: true, message: "Alert resolved", data: { item } });
});

router.delete("/alerts/:id", (req, res) => {
  const userId = req.user!.id;
  const idx = store.alerts.findIndex((a) => a.id === req.params.id && a.userId === userId);
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Alert not found" });
    return;
  }
  const [removed] = store.alerts.splice(idx, 1);
  store.addActivity(userId, "ALERT_DELETED", `Deleted alert: ${removed.title}`, "alert");
  res.json({ success: true, message: "Alert deleted" });
});

// Activity & Notifications
router.get("/activity", (req, res) => {
  const category = String(req.query.category || "").trim().toLowerCase();
  const search = String(req.query.search || "").trim().toLowerCase();
  const items = store.activity.filter((a) => {
    if (a.userId !== req.user!.id) return false;
    if (category && a.category.toLowerCase() !== category) return false;
    if (
      search &&
      !a.action.toLowerCase().includes(search) &&
      !a.description.toLowerCase().includes(search)
    ) {
      return false;
    }
    return true;
  });
  res.json({ success: true, data: { items } });
});

router.get("/notifications", (req, res) => {
  const items = store.notifications.filter((n) => n.userId === req.user!.id);
  res.json({
    success: true,
    data: {
      items,
      unreadCount: items.filter((n) => !n.isRead).length,
    },
  });
});

router.post("/notifications/read-all", (req, res) => {
  for (const n of store.notifications) {
    if (n.userId === req.user!.id) n.isRead = true;
  }
  store.save();
  res.json({ success: true, message: "All notifications marked as read" });
});

router.patch("/notifications/:id/read", (req, res) => {
  const item = store.notifications.find(
    (n) => n.id === req.params.id && n.userId === req.user!.id
  );
  if (!item) {
    res.status(404).json({ success: false, message: "Notification not found" });
    return;
  }
  item.isRead = true;
  store.save();
  res.json({ success: true, message: "Notification marked as read", data: { item } });
});

router.delete("/notifications/:id", (req, res) => {
  const idx = store.notifications.findIndex(
    (n) => n.id === req.params.id && n.userId === req.user!.id
  );
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Notification not found" });
    return;
  }
  store.notifications.splice(idx, 1);
  store.save();
  res.json({ success: true, message: "Notification deleted" });
});

export default router;
