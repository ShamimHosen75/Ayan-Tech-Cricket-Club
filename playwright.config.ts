import { defineConfig, devices } from "@playwright/test";

/**
 * Three production builds are tested:
 *  - sample   (:3100) sample content, clock pinned to 6 Dec 2026, form in preview mode
 *  - later    (:3101) sample content, clock pinned to 15 Jan 2027 (no fixture scheduled)
 *  - empty    (:3102) production content (empty) with a mock form delivery endpoint
 * Build them first with `npm run test:e2e:build`.
 */
const start = (dir: string, port: number, env: Record<string, string>) => ({
  command: `npx next start -p ${port}`,
  port,
  reuseExistingServer: !process.env.CI,
  env: { NEXT_DIST_DIR: dir, ...env },
});

export const SAMPLE_CLOCK = "2026-12-06T12:00:00+06:00";
export const LATER_CLOCK = "2027-01-15T12:00:00+06:00";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: { trace: "off", ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
  webServer: [
    start(".next-sample", 3100, { CLOCK_OVERRIDE: SAMPLE_CLOCK }),
    start(".next-later", 3101, { CLOCK_OVERRIDE: LATER_CLOCK }),
    start(".next-empty", 3102, { CONTENT_SOURCE: "production", INQUIRY_WEBHOOK_URL: "http://127.0.0.1:3109/hook" }),
    { command: "node tests/e2e/mock-webhook.mjs", port: 3109, reuseExistingServer: !process.env.CI },
  ],
});
