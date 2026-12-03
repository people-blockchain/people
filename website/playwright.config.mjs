import { randomBytes } from "node:crypto";

const scriptSpecs = [
  "hero-headline-layout.spec.mjs",
  "no-horizontal-overflow.spec.mjs",
  "header-mobile-slogan.spec.mjs",
  "header-desktop-layout.spec.mjs",
  "header-mobile-layout.spec.mjs",
  "header-wordmark-match.spec.mjs",
  "header-lockup-single-render.spec.mjs",
  "web3auth-connect-click.spec.mjs",
  "tokenomics-hiw-mobile-layout.spec.mjs",
  "founders-mobile-layout.spec.mjs",
  "bounty-hub-layout.spec.mjs",
  "partner-login-click.spec.mjs",
  "header-logo-theme.spec.mjs",
  "network-status.spec.mjs",
  "explorer-live.spec.mjs",
  "favicon-assets.spec.mjs",
  "wallet-ux.spec.mjs",
  "wallet-session-persist.spec.mjs",
  "wallet-connect-modal.spec.mjs",
  "wallet-mobile-connect.spec.mjs",
  "injected-wallet-connect.spec.mjs",
  "wallet-sign-in-loading.spec.mjs",
  "header-wallet-rehydrate.spec.mjs",
  "wallet-google-primary.spec.mjs",
  "roadmap-agents-screenshots.spec.mjs",
  "bug-button.spec.mjs",
  "buy-page-screenshots.spec.mjs",
  "wallet-keep-current.spec.mjs",
  "login-guest-local-wallet.spec.mjs",
];

const sharedUse = {
  channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined,
  baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000",
  viewport: { width: 1280, height: 720 },
  locale: "en-US",
  launchOptions: {
    args: ["--host-resolver-rules=MAP node.peopleblockchain.network ~NOTFOUND, MAP 203.0.113.10 ~NOTFOUND"],
  },
};

const webServer = process.env.PLAYWRIGHT_SKIP_WEBSERVER
  ? undefined
  : {
      command: "npm run start",
      url: "http://127.0.0.1:3000",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        EVM_RPC_URL: "http://127.0.0.1:9",
        AUTH_SECRET: process.env.AUTH_SECRET || randomBytes(32).toString("hex"),
        NO_LIVE_RPC_MODE: "block",
        NODE_OPTIONS: [process.env.NODE_OPTIONS, "--import=./scripts/no-live-rpc.mjs"].filter(Boolean).join(" "),
      },
    };

/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  maxFailures: 0,
  reporter: process.env.CI ? [["line"], ["html", { open: "never" }]] : "list",
  webServer,
  projects: [
    {
      name: "scripts",
      testDir: "./scripts",
      testMatch: scriptSpecs,
      use: sharedUse,
    },
    {
      name: "e2e-i18n",
      testDir: "./e2e",
      testMatch: ["i18n-routes.spec.mjs"],
      use: sharedUse,
    },
  ],
};

export default config;