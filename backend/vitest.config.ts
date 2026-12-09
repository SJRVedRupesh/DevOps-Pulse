import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["tests/**/*.test.ts"],
    env: {
      NODE_ENV: "test",
      PORT: "5001",
      FRONTEND_URL: "http://localhost:3000",
      JWT_SECRET: "test-jwt-secret-key-must-be-at-least-32-chars",
    },
  },
});
