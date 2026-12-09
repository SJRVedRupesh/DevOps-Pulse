import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../src/app.js";
import { store } from "../src/store/memoryStore.js";

beforeEach(() => {
  store.reset();
});

describe("DevOps Pulse Backend API", () => {
  it("GET /api/health returns healthy status without authentication", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("healthy");
  });

  it("blocks unauthenticated workspace requests with 401", async () => {
    const res = await request(app).get("/api/v1/dashboard");
    expect(res.status).toBe(401);
  });

  it("registers, logs in, updates profile, changes password, and logs out", async () => {
    const badReg = await request(app).post("/api/v1/auth/register").send({
      fullName: "A",
      email: "bad-email",
      password: "weak",
    });
    expect(badReg.status).toBe(400);

    const agent = request.agent(app);
    const reg = await agent.post("/api/v1/auth/register").send({
      fullName: "Rupesh Das",
      email: "rupesh@example.com",
      password: "Password123",
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.user.email).toBe("rupesh@example.com");
    expect(reg.body.data.user.passwordHash).toBeUndefined();

    const dup = await agent.post("/api/v1/auth/register").send({
      fullName: "Rupesh Duplicate",
      email: "rupesh@example.com",
      password: "Password123",
    });
    expect(dup.status).toBe(409);

    const me = await agent.get("/api/v1/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.data.user.fullName).toBe("Rupesh Das");

    const upd = await agent.patch("/api/v1/auth/profile").send({
      fullName: "Rupesh Admin",
    });
    expect(upd.status).toBe(200);
    expect(upd.body.data.user.fullName).toBe("Rupesh Admin");

    const chPwd = await agent.post("/api/v1/auth/change-password").send({
      currentPassword: "Password123",
      newPassword: "NewPassword123",
    });
    expect(chPwd.status).toBe(200);

    const logout = await agent.post("/api/v1/auth/logout");
    expect(logout.status).toBe(200);

    const afterLogout = await agent.get("/api/v1/auth/me");
    expect(afterLogout.status).toBe(401);

    const wrongLogin = await agent.post("/api/v1/auth/login").send({
      email: "rupesh@example.com",
      password: "Password123",
    });
    expect(wrongLogin.status).toBe(401);

    const validLogin = await agent.post("/api/v1/auth/login").send({
      email: "rupesh@example.com",
      password: "NewPassword123",
      rememberMe: true,
    });
    expect(validLogin.status).toBe(200);
  });

  it("enforces user isolation and full CRUD across integrations, alerts, activity, and notifications", async () => {
    const alice = request.agent(app);
    await alice.post("/api/v1/auth/register").send({
      fullName: "Alice",
      email: "alice@example.com",
      password: "Password123",
    });

    const bob = request.agent(app);
    await bob.post("/api/v1/auth/register").send({
      fullName: "Bob",
      email: "bob@example.com",
      password: "Password123",
    });

    // Integrations
    const createdInt = await alice.post("/api/v1/integrations").send({
      providerSlug: "aws",
      name: "Prod Cloud",
      environment: "production",
    });
    expect(createdInt.status).toBe(201);
    const intId = createdInt.body.data.item.id;

    const bobTryPatch = await bob
      .patch(`/api/v1/integrations/${intId}`)
      .send({ name: "Hacked" });
    expect(bobTryPatch.status).toBe(404);

    const patchedInt = await alice
      .patch(`/api/v1/integrations/${intId}`)
      .send({ name: "Prod AWS Account", environment: "staging" });
    expect(patchedInt.status).toBe(200);
    expect(patchedInt.body.data.item.name).toBe("Prod AWS Account");

    const disconnectedInt = await alice.post(`/api/v1/integrations/${intId}/disconnect`);
    expect(disconnectedInt.status).toBe(200);
    expect(disconnectedInt.body.data.item.status).toBe("DISCONNECTED");

    // Alerts
    const createdAlert = await alice.post("/api/v1/alerts").send({
      title: "High Latency",
      message: "API latency exceeded threshold",
      severity: "CRITICAL",
    });
    expect(createdAlert.status).toBe(201);
    const alertId = createdAlert.body.data.item.id;

    const filteredAlerts = await alice.get("/api/v1/alerts?severity=CRITICAL");
    expect(filteredAlerts.status).toBe(200);
    expect(filteredAlerts.body.data.items).toHaveLength(1);

    const ack = await alice.post(`/api/v1/alerts/${alertId}/acknowledge`);
    expect(ack.status).toBe(200);
    expect(ack.body.data.item.status).toBe("ACKNOWLEDGED");

    const resolved = await alice.post(`/api/v1/alerts/${alertId}/resolve`);
    expect(resolved.status).toBe(200);
    expect(resolved.body.data.item.status).toBe("RESOLVED");

    // Notifications & Activity
    const notifs = await alice.get("/api/v1/notifications");
    expect(notifs.status).toBe(200);
    expect(notifs.body.data.unreadCount).toBeGreaterThanOrEqual(1);

    const readAll = await alice.post("/api/v1/notifications/read-all");
    expect(readAll.status).toBe(200);

    const firstNotifId = notifs.body.data.items[0].id;
    const delNotif = await alice.delete(`/api/v1/notifications/${firstNotifId}`);
    expect(delNotif.status).toBe(200);

    const activity = await alice.get("/api/v1/activity?category=alert");
    expect(activity.status).toBe(200);
    expect(activity.body.data.items.length).toBeGreaterThanOrEqual(3);

    const dashboard = await alice.get("/api/v1/dashboard");
    expect(dashboard.status).toBe(200);
    expect(dashboard.body.data.stats.totalIntegrations).toBe(1);
  });

  it("returns structured 400 JSON for malformed JSON payloads", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .set("Content-Type", "application/json")
      .send("{bad-json");
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
