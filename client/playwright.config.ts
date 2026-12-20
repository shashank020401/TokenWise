import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  workers: 2,
  timeout: 60000,
  use: {
    actionTimeout: 12000,
    baseURL: "http://127.0.0.1:5184",
    channel: process.env.PW_CHANNEL || undefined,
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } },
  ],
  webServer: [{ command: "node tests/browser-api.mts", cwd: "../server", url: "http://127.0.0.1:5185/", }, {
    command: "npm run dev -- --mode e2e --host 127.0.0.1 --port 5184 --strictPort",
    url: "http://127.0.0.1:5184",
    env: { VITE_API_URL: "/api" },
    timeout: 120000,
  }],
});
