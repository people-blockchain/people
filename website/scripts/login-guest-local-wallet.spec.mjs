import { test, expect } from "@playwright/test";

/**
 * Guests on /login must create a browser wallet locally even when Auth/session
 * or Turnkey APIs are unavailable (Neon down, no server session).
 */
const BASE = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000";
const PASSWORD = "testpass12";

async function stubGuestSession(page) {
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(null),
    }),
  );
}

async function stubTurnkeyDown(page) {
  await page.route("**/api/wallet/turnkey/**", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "service_unavailable" }),
    }),
  );
}

async function createBrowserWalletOnLogin(page) {
  await page.getByRole("button", { name: "Create a new wallet" }).click();
  const words = await page.locator("ol li").allTextContents();
  await page.getByRole("button", { name: "I wrote the phrase down" }).click();
  const parsed = words.map((line) => line.replace(/^\d+\.\s*/, "").trim());
  const labels = page.locator("label").filter({ hasText: "Word" });
  const count = await labels.count();
  for (let i = 0; i < count; i++) {
    const label = labels.nth(i);
    const text = await label.textContent();
    const match = text?.match(/Word\s+(\d+)/);
    if (!match) continue;
    const idx = Number(match[1]);
    await label.locator("input").fill(parsed[idx - 1] ?? "");
  }
  await page.getByRole("button", { name: "Continue" }).click();
  await page.locator('input[type="password"]').first().fill(PASSWORD);
  await page.locator('input[type="password"]').nth(1).fill(PASSWORD);
  await page.getByRole("button", { name: "Create a new wallet" }).last().click();
  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const raw = localStorage.getItem("ppl-web-wallets");
          if (!raw) return 0;
          try {
            return Array.isArray(JSON.parse(raw)) ? JSON.parse(raw).length : 0;
          } catch {
            return 0;
          }
        }),
      { timeout: 30_000 },
    )
    .toBeGreaterThan(0);
}

const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1280, height: 720 },
];

for (const vp of viewports) {
  test(`guest /login creates a local wallet at ${vp.width}px with session + turnkey down`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.addInitScript(() => {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch {
        /* ignore */
      }
    });
    await stubGuestSession(page);
    await stubTurnkeyDown(page);
    await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });

    await expect(page.getByTestId("turnkey-wallet-error")).toHaveCount(0);
    await expect(page.getByTestId("wallet-create-import")).toBeVisible({ timeout: 15_000 });
    await createBrowserWalletOnLogin(page);
  });
}