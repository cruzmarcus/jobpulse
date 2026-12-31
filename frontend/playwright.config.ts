import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";
import { loadEnv } from "vite";

const configDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(configDir, "..");
const rootEnv = loadEnv("development", repoRoot, "");

function resolveBackendHealthURL(apiAddr: string): string {
  const trimmed = apiAddr.trim() || ":8080";
  if (trimmed.startsWith(":")) {
    return `http://localhost${trimmed}/health`;
  }
  const normalized = trimmed.replace(/^0\.0\.0\.0:/, "localhost:");
  return `http://${normalized}/health`;
}

const mergedEnv: Record<string, string> = { ...rootEnv };
for (const [key, value] of Object.entries(process.env)) {
  if (value !== undefined) {
    mergedEnv[key] = value;
  }
}

const apiAddr = mergedEnv.API_ADDR ?? ":8080";
const backendHealthURL = resolveBackendHealthURL(apiAddr);
const frontendBaseURL = mergedEnv.E2E_BASE_URL ?? "http://localhost:5173";
const frontendPort = new URL(frontendBaseURL).port || "5173";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    baseURL: frontendBaseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "cd ../backend && go run ./cmd/api",
      url: backendHealthURL,
      env: mergedEnv,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: `npm run dev -- --port ${frontendPort} --strictPort`,
      url: frontendBaseURL,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
});
