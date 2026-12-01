import type { NextConfig } from "next";
import {
  buildAnalyticsViewHeaderRules,
  buildAnalyticsViewRewrites,
} from "./src/lib/analytics/view-path";

/**
 * MF-14: the Content-Security-Policy is ENFORCED (it was report-only under WEB-M3).
 *
 * Known gap: `script-src` still allows `'unsafe-inline'`. Next.js streams its RSC payload and the
 * root layout's theme boot script / JSON-LD as inline scripts, and dropping the keyword needs a
 * per-request nonce issued by the proxy on every route (the proxy matcher is currently limited to
 * auth and referral paths) plus dynamic rendering everywhere. That is a separate change; until it
 * lands, an HTML-injection bug can still run script. `'unsafe-eval'` stays absent, and
 * `object-src`, `base-uri`, `form-action` and `frame-ancestors` are locked down.
 *
 * Sources are the ones the app actually loads: Web3Auth (`*.web3auth.io`), MetaMask embedded
 * wallets, Google Identity Services (`accounts.google.com`, `apis.google.com`), Google Fonts (the
 * Web3Auth modal stylesheet imports Inter), the People node RPC + explorer, Base RPC (token
 * sale), Cloudflare Turnstile, WalletConnect (relay, verify iframe), LI.FI, Pinata uploads,
 * Vercel's toolbar / analytics and YouTube embeds. RPC endpoints chosen through
 * `NEXT_PUBLIC_*_RPC_URL` are added by origin, so a custom provider keeps working.
 *
 * `/buy` is the one exception for `connect-src` (see `CSP_BUY`): the LI.FI widget receives the RPC
 * endpoints of every source chain (EVM, Solana, Tron) from the LI.FI API at runtime, so they cannot
 * be listed ahead of time.
 */
function originOf(value: string | undefined): string | null {
  try {
    const url = new URL((value ?? "").trim());
    return url.protocol === "https:" || url.protocol === "wss:" ? url.origin : null;
  } catch {
    return null;
  }
}

const configuredRpcOrigins = [
  process.env.NEXT_PUBLIC_BASE_RPC_URL,
  process.env.NEXT_PUBLIC_EVM_RPC_URL,
  process.env.NEXT_PUBLIC_PEOPLE_RPC_URL,
  process.env.NEXT_PUBLIC_SALE_STATS_URL,
]
  .map(originOf)
  .filter((origin): origin is string => origin !== null);

const CONNECT_SRC_BASE = [
  "'self'",
  "https://uploads.pinata.cloud",
  "https://va.vercel-scripts.com",
  "https://auth.web3auth.io",
  "https://*.web3auth.io",
  "wss://*.web3auth.io",
  "https://*.metamask.io",
  "https://accounts.google.com",
  "https://apis.google.com",
  "https://node.peopleblockchain.network",
  "https://explorer.peopleblockchain.network",
  "https://*.peopleblockchain.network",
  "https://mainnet.base.org",
  "https://vercel.live",
  "https://challenges.cloudflare.com",
  "wss://relay.walletconnect.com",
  "https://*.walletconnect.com",
  "https://*.walletconnect.org",
  "wss://*.walletconnect.com",
  "wss://*.walletconnect.org",
  "https://li.quest",
  "https://*.li.fi",
  "https://api.turnkey.com",
  "https://*.turnkey.com",
  "https://www.google-analytics.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://www.googletagmanager.com",
  ...configuredRpcOrigins,
];

function buildCsp(connectSrc: string[]): string {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://auth.web3auth.io https://*.web3auth.io https://*.metamask.io https://accounts.google.com https://apis.google.com https://vercel.live https://challenges.cloudflare.com https://www.googletagmanager.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "media-src 'self' blob: https:",
    `connect-src ${Array.from(new Set(connectSrc)).join(" ")}`,
    "frame-src 'self' https://auth.web3auth.io https://*.web3auth.io https://accounts.google.com https://vercel.live https://challenges.cloudflare.com https://www.youtube.com https://li.fi https://verify.walletconnect.org https://verify.walletconnect.com https://import.turnkey.com https://export.turnkey.com",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
  ].join("; ");
}

const CSP = buildCsp(CONNECT_SRC_BASE);
/** `/buy` only: any https/wss endpoint, because LI.FI chain RPC hosts are not known at build time. */
const CSP_BUY = buildCsp([...CONNECT_SRC_BASE, "https:", "wss:"]);

/**
 * Camera is used by the wallet QR scanner (`getUserMedia`) and the clipboard by copy/paste buttons;
 * both are limited to this origin. Everything else the app never touches is denied.
 */
const PERMISSIONS_POLICY = [
  "accelerometer=()",
  "autoplay=()",
  "bluetooth=()",
  "camera=(self)",
  "clipboard-read=(self)",
  "clipboard-write=(self)",
  "display-capture=()",
  "geolocation=()",
  "gyroscope=()",
  "hid=()",
  "magnetometer=()",
  "microphone=()",
  "payment=()",
  "serial=()",
  "usb=()",
].join(", ");

const nextConfig: NextConfig = {
  /**
   * `next dev` allowlists `localhost` (and the bind hostname) for `/_next/*`, but browsers treat
   * `127.0.0.1` as a different origin. Opening the app or screenshot tooling at
   * http://127.0.0.1:3456 while the dev server was started on localhost then blocks cross-origin
   * dev assets unless we list the numeric loopback host here.
   */
  allowedDevOrigins: ["127.0.0.1"],
  // Baked in at build time so the bug-report button can attach an app version to its
  // auto-context. VERCEL_GIT_COMMIT_SHA is already set by Vercel; no dashboard env needed.
  env: {
    NEXT_PUBLIC_APP_VERSION: process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.NEXT_PUBLIC_APP_VERSION ?? "dev",
  },
  transpilePackages: [
    "@turnkey/core",
    "@web3auth/modal",
    "@web3auth/base",
    "@web3auth/ethereum-provider",
    "@web3auth/no-modal",
    "@lifi/widget",
    "@lifi/widget-provider-ethereum",
    "@lifi/widget-provider-solana",
  ],
  async redirects() {
    // `/{locale}/buy` is handled in `src/proxy.ts`: a config redirect cannot set
    // the language cookie, so the locale in the URL would be lost.
    return [
      { source: "/sign-in", destination: "/login", permanent: true },
      { source: "/partner/login", destination: "/login?callbackUrl=%2Fbounty", permanent: true },
      { source: "/million-founders", destination: "/founders", permanent: false },
      { source: "/million-founders/:path*", destination: "/founders", permanent: false },
    ];
  },
  async rewrites() {
    // Secret read-only analytics viewer: `/<ANALYTICS_VIEW_PATH>` → internal route (build-time env).
    return { beforeFiles: buildAnalyticsViewRewrites(), afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: PERMISSIONS_POLICY },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Legacy clickjacking fallback for browsers without CSP frame-ancestors; the site is not
          // embedded anywhere on purpose.
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        // Every route except `/buy`; the two CSP rules are mutually exclusive on purpose, so the
        // result never depends on how Next merges duplicate header keys.
        source: "/((?!buy$).*)",
        headers: [{ key: "Content-Security-Policy", value: CSP }],
      },
      {
        source: "/buy",
        headers: [{ key: "Content-Security-Policy", value: CSP_BUY }],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "X-Content-Type-Options", value: "nosniff" }],
      },
      {
        source: "/stats/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/api/admin/analytics/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      ...buildAnalyticsViewHeaderRules(),
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "www.peopleblockchain.network" },
      { protocol: "https", hostname: "peopleblockchain.network" },
      { protocol: "https", hostname: "**.vercel.app" },
      { protocol: "https", hostname: "ipfs.io" },
      { protocol: "https", hostname: "**.ipfs.dweb.link" },
      { protocol: "https", hostname: "**.ipfs.w3s.link" },
    ],
  },
  serverExternalPackages: ["solc"],
  outputFileTracingIncludes: {
    "/api/contracts/compile": ["./node_modules/solc/**/*", "./node_modules/@openzeppelin/contracts/**/*.sol"],
    "/litepaper": ["./src/content/litepaper/**/*.md"],
  }
};

export default nextConfig;
