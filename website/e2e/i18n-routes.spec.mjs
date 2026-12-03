/**
 * Route-level i18n smoke: each public path × ru/en/zh/es × 390/1280 viewport.
 * Sets people_lang before navigation and flags visible Latin words on non-EN locales.
 */
import { test, expect } from "@playwright/test";

const ROUTES = [
  "/",
  "/agents",
  "/bounty",
  "/buy",
  "/create",
  "/create/contract",
  "/create/nft",
  "/create/token",
  "/discover",
  "/discover/new",
  "/discover/stats",
  "/docs",
  "/ecosystem",
  "/explorer",
  "/explorer/blocks",
  "/explorer/contracts",
  "/explorer/nfts",
  "/explorer/tokens",
  "/fees",
  "/founders",
  "/governance",
  "/help",
  "/how-it-works",
  "/lavka",
  "/litepaper",
  "/login",
  "/multisig",
  "/partner",
  "/privacy",
  "/roadmap",
  "/staking",
  "/swap",
  "/terms",
  "/tokenomics",
  "/transparency",
  "/wallet",
];

const LANGS = ["ru", "en", "zh", "es"];
const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
];

const LATIN_WORD = /\b[A-Za-z]{4,}\b/g;
const ALLOW =
  /^(?:PEOPLE|PPL|USDC|USDT|NFT|DAO|APR|Base|Telegram|WhatsApp|MetaMask|WalletConnect|Trust|Human|Passport|genesis|timelock|AMM|DEX|Email|Telegram|Lavka|TON|Solana|Ethereum|Polygon|Tron|Google|Resend|Vercel|Neon|Auth|NextAuth|Founders|Bounty|Growth|ROSCASH|TMARK|STAND|ROADMAP|Swap|Token|Factory|Mainnet|Testnet|December|Dec|Opus|Claude|Gemini|GPT|Fable|Astra|Argon|Basescan|Turnkey|OAuth|HTTP|HTTPS|JSON|PNG|JPEG|WebP|MP4|WebM|PDF|GIF|SVG|ERC|EVM|ETH|USD|URL|API|RPC|CPU|KOL|Lavka)$/i;

function visibleLatinLeaks(text) {
  const stripped = text.replace(/\{[^{}]+\}/g, " ").replace(/\{\{[^{}]+\}\}/g, " ");
  const words = stripped.match(LATIN_WORD) ?? [];
  return [...new Set(words.filter((w) => !ALLOW.test(w)))];
}

async function visibleBodyText(page) {
  return page.locator("body").innerText();
}

test.describe("i18n routes", () => {
  test.describe.configure({ mode: "parallel" });

  for (const lang of LANGS) {
    for (const route of ROUTES) {
      for (const viewport of VIEWPORTS) {
        test(`${route} @ ${lang} @ ${viewport.width}px`, async ({ page, context }) => {
          await context.addInitScript((code) => {
            try {
              localStorage.setItem("people_lang", code);
            } catch {
              /* ignore */
            }
          }, lang);
          await context.addCookies([
            { name: "people_lang", value: lang, domain: "127.0.0.1", path: "/" },
          ]);
          await page.setViewportSize(viewport);
          const response = await page.goto(route, { waitUntil: "domcontentloaded" });
          expect(response?.status(), `HTTP status for ${route}`).toBeLessThan(500);

          if (lang === "en") return;

          const text = await visibleBodyText(page);
          const leaks = visibleLatinLeaks(text);
          expect(
            leaks,
            `visible English on ${route} (${lang}): ${leaks.slice(0, 12).join(", ")}`,
          ).toEqual([]);
        });
      }
    }
  }
});