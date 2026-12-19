import { randomBytes, scryptSync } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

// The photo admin (e2e/admin.spec.ts) signs in with this password and stores photos in .data-e2e (local driver).
export const E2E_ADMIN_PASSWORD = "e2e-admin-password";
const salt = randomBytes(16);
const adminEnv = {
  PHOTOS_DATA_DIR: ".data-e2e",
  ADMIN_PASSWORD_HASH: `scrypt:${salt.toString("base64")}:${scryptSync(E2E_ADMIN_PASSWORD, salt, 64).toString("base64")}`,
  ADMIN_SESSION_SECRET: randomBytes(32).toString("base64url"),
};

// Runs against a production build: `npm run build` first (CI does), then `npm run test:e2e`.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  // Reduced motion keeps screenshots and axe checks deterministic; e2e/motion.spec.ts turns motion back on.
  use: { baseURL: `http://localhost:${PORT}`, trace: "on-first-retry", reducedMotion: "reduce" },
  projects: [
    { name: "desktop", testIgnore: /admin\.spec/, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", testIgnore: /admin\.spec/, use: { ...devices["Pixel 7"] } },
    // Publishes photos, which changes the public pages: runs after the others, and restores the defaults at the end.
    { name: "admin", testMatch: /admin\.spec/, dependencies: ["desktop", "mobile"], use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: { command: `npx next start -p ${PORT}`, port: PORT, reuseExistingServer: !process.env.CI, timeout: 60_000, env: adminEnv },
});
