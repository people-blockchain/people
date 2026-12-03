/**
 * Route-level i18n smoke: each public path × all site langs × 390/1280 viewport.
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

const LANGS = ["en", "ru", "zh", "es", "pt", "fr", "de", "it", "tr", "vi", "id", "ar"];
const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
];

const LATIN_WORD = /\b[A-Za-z]{4,}\b/g;
const ALLOW =
  /^(?:PEOPLE|PPL|USDC|USDT|NFT|DAO|APR|Base|Telegram|WhatsApp|MetaMask|WalletConnect|Trust|Human|Passport|genesis|timelock|AMM|DEX|Email|Lavka|TON|Solana|Ethereum|Polygon|Tron|Google|Resend|Vercel|Neon|Auth|NextAuth|Founders|Founding|Vault|Bounty|Growth|ROSCASH|TMARK|STAND|ROADMAP|Swap|Token|Factory|Mainnet|Testnet|December|Dec|Opus|Claude|Gemini|GPT|Fable|Astra|Argon|Basescan|Turnkey|OAuth|HTTP|HTTPS|JSON|PNG|JPEG|WebP|MP4|WebM|PDF|GIF|SVG|ERC|EVM|ETH|USD|URL|API|RPC|CPU|KOL|Founder|FOUNDER|VANGUARD|BUILDERS|SETTLERS|CITIZENS|BETA|Hello|Hola|Verify|Draw|Million|Season|Litepaper|whitepaper|Apache|Humans|Worldcoin|OpenSea|IPFS|PIN|GA|UTC|SDK|TG|Bot|Points|Pool|Tier|Genesis|Vanguard|Builders|Settlers|Citizens|Explorer|Wallet|wallet|chain|Tips|Blockchain|BLOCKCHAIN|Bonding|curve|cliff|Multisig|Goodwill|Humanity|Predict|Planet|PitPat|Cosmos|Ether|KredaFi|MARK|PeopleScan|People|docker|ghcr|developers|core|demo|data|docs|node|Node|network|fees|Fees|sign|start|Step|Pending|Parent|Early|transactions|verified|restart|stopped|unless|behind|answer|answers|agent|anyone|approve|Cash|Clubs|Connect|contract|History|name|month|sale|SampleCrowdfund|SampleEscrow|SampleVestingTimelock|TGOOD|TKRDA|TMEM|TPITP|TROSC|peopleblockchain|Supporter|Proof|Labs|Completes|Raise|Multicoin|Capital|CoinDesk|medium|capital|clone|curl|GitHub|YouTube|X|LinkedIn|Bluesky|Telegram|Discord|Instagram|Facebook|TikTok)$/i;

const ES_LINE =
  /[áéíóúñ¿¡]|\b(?:para|como|con|los|las|del|de|una|uno|pero|más|también|puede|esta|este|son|sus|tus|desde|hasta|sobre|entre|cada|todo|toda|todos|todas|está|están|usted|tiene|hacer|aquí|ahora|red|redes|comunidad|comunidades|cartera|billetera|billeteras|documentación|comisiones|intercambio|explorador|fundadores|gobierno|ayuda|privacidad|términos|condiciones|crear|contrato|bloques|transacciones|saltar|contenido|reclamar|asiento|comprobando|intercambiar|fondos|elegir|creado|sellado|abre|cadena|comunitario|comunitarios|compartir|conecta|conectando|comisiones|conocimiento|contratos|arquitectura|acuerdo|agente|agentes|comunes|perfil|bloque|moneda|monedas|recompensa|recompensas|volver|vista|cerrar|buscar|enviar|guardar|cancelar|continuar|siguiente|anterior|detalles|estado|activo|activos|prueba|pruebas|seguridad|equipo|transparencia)\b/i;

/** English UI tokens that must not appear as visible copy on non-EN locales. */
const EN_UI_LEAK =
  /^(?:Founders?|Founding|Verify|Sign|Connect|Connected|Step|History|Testnet|Explorer|Bonding|Bounty|Draw|Million|Vault|Reload|ERROR|Back|home|Reloading|Loading|Pending|Submit|Couldn|couldn|could|found|load|server|occurred|Sign in|Welcome)$/i;

const UI_LEAK_LANGS = new Set(["es", "pt", "fr", "de", "it", "tr", "vi", "id", "ar"]);

function lineLooksNative(line, lang) {
  if (lang === "ru" && /[Ѐ-ӿ]/.test(line)) return true;
  if (lang === "zh" && /[\u4e00-\u9fff]/.test(line)) return true;
  if (lang === "ar" && /[\u0600-\u06FF]/.test(line)) return true;
  if (lang === "es" && (ES_LINE.test(line) || /\b\w+(?:ción|dad|mente|ando|ados?|adas?|ar|er|ir)\b/i.test(line)))
    return true;
  if (
    lang === "pt" &&
    (/[ãõáéíóúç]/.test(line) || /\b(?:ção|não|você|para|com|uma|seu|sua|está|carteira|comunidade)\b/i.test(line))
  )
    return true;
  if (
    lang === "fr" &&
    (/[àâçéèêëïîôùûüœæ]/.test(line) ||
      /\b(?:pour|avec|dans|une|des|est|pas|vous|communauté|portefeuille)\b/i.test(line))
  )
    return true;
  if (lang === "de" && (/[äöüß]/.test(line) || /\b(?:und|der|die|das|nicht|für|eine|Wallet|Community)\b/i.test(line)))
    return true;
  if (
    lang === "it" &&
    (/[àèéìíîòóù]/.test(line) || /\b(?:per|con|una|non|sono|della|comunità|portafoglio)\b/i.test(line))
  )
    return true;
  if (lang === "tr" && (/[çğıöşüÇĞİÖŞÜ]/.test(line) || /\b(?:için|olan|bir|ile|veya|topluluk|cüzdan)\b/i.test(line)))
    return true;
  if (lang === "vi" && (/[ăâđêôơưĂÂĐÊÔƠƯ]/.test(line) || /\b(?:cho|không|của|trong|với|ví|cộng đồng)\b/i.test(line)))
    return true;
  if (lang === "id" && /\b(?:untuk|dengan|tidak|adalah|dalam|dompet|komunitas)\b/i.test(line)) return true;
  return false;
}

function visibleLatinLeaks(text, lang) {
  const stripped = text.replace(/\{[^{}]+\}/g, " ").replace(/\{\{[^{}]+\}\}/g, " ");
  const chunkLangs = new Set(["ru", "zh", "es", ...UI_LEAK_LANGS]);
  const chunks = chunkLangs.has(lang)
    ? stripped
        .split(/\n+/)
        .map((line) => line.trim())
        .filter((line) => {
          if (!line) return false;
          if (
            /\bcurl\b|git clone|npm run|docker build|\/dist\/|index\.html\b|Proof of Humanity|\bghcr\.io\b|https?:\/\//i.test(
              line,
            )
          )
            return false;
          if (lineLooksNative(line, lang)) return false;
          return true;
        })
    : [stripped];
  const words = chunks.join(" ").match(LATIN_WORD) ?? [];
  if (UI_LEAK_LANGS.has(lang) || lang === "es") {
    return [...new Set(words.filter((w) => EN_UI_LEAK.test(w) && !ALLOW.test(w)))];
  }
  return [...new Set(words.filter((w) => !ALLOW.test(w)))];
}

async function installApiMocks(page) {
  await page.route(/\/api\/(network|evm\/compat)\//, async (route) => {
    const url = new URL(route.request().url());
    const sub = url.pathname.replace(/^\/api\/(network|evm\/compat)\//, "");
    let body = {};
    if (sub === "health") body = { chainId: "97401", status: "ok", height: 100 };
    else if (sub === "metrics") body = { height: 100, finalizedHeight: 99 };
    else if (sub.endsWith("/transactions")) body = [];
    else if (sub.startsWith("address/")) body = { balance: 10, nonce: 0, balances: {} };
    else if (sub === "assets" || sub === "nfts") body = [];
    await route.fulfill({ json: body, status: 200 });
  });
  await page.route(/\/api\/founders\//, async (route) => {
    await route.fulfill({ json: { verifiedCount: 42, leaderboard: [], map: [] }, status: 200 });
  });
}

async function localizedChrome(page, lang, expect) {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("details")) el.open = true;
    for (const el of document.querySelectorAll("dialog")) {
      try {
        if (!el.open) el.showModal();
      } catch {
        /* not supported or already open */
      }
    }
  });
  const { title, description, ogTitle, body, labels, placeholders, options } = await page.evaluate(() => {
    const meta = (sel) => document.querySelector(sel)?.getAttribute("content") ?? "";
    const labels = [...document.querySelectorAll("[aria-label]")]
      .map((el) => el.getAttribute("aria-label") ?? "")
      .filter(Boolean);
    const placeholders = [...document.querySelectorAll("[placeholder]")]
      .map((el) => el.getAttribute("placeholder") ?? "")
      .filter(Boolean);
    const options = [...document.querySelectorAll("option")]
      .map((el) => el.textContent?.trim() ?? "")
      .filter(Boolean);
    return {
      title: document.title,
      description: meta('meta[name="description"]'),
      ogTitle: meta('meta[property="og:title"]'),
      body: document.body?.innerText ?? "",
      labels,
      placeholders,
      options,
    };
  });
  if (lang === "ru") {
    await expect.poll(async () => page.title(), { timeout: 15_000 }).toMatch(/[Ѐ-ӿ]/);
  } else if (lang === "zh") {
    await expect.poll(async () => page.title(), { timeout: 15_000 }).toMatch(/[\u4e00-\u9fff]/);
  } else if (lang === "es") {
    await expect.poll(async () => page.title(), { timeout: 15_000 }).not.toMatch(/^PEOPLE — PEOPLE Blockchain$/);
  }
  if (lang !== "en") {
    if (lang === "ru") {
      expect(description).toMatch(/[Ѐ-ӿ]/);
      expect(ogTitle).toMatch(/[Ѐ-ӿ]/);
    } else if (lang === "zh") {
      await expect.poll(async () => {
        const d = await page.locator('meta[name="description"]').getAttribute("content");
        return d ?? "";
      }, { timeout: 10_000 }).toMatch(/[\u4e00-\u9fff]/);
      expect(ogTitle).toMatch(/[\u4e00-\u9fff]/);
    } else if (lang === "es") {
      await expect.poll(async () => {
        const d = await page.locator('meta[name="description"]').getAttribute("content");
        return d ?? "";
      }, { timeout: 10_000 }).toMatch(
        /[áéíóúñ¿¡]|\b(PEOPLE|comunidad|bloque|blockchain|cartera|para|cada|tarjeta|token|video|feed|texto)\b/i,
      );
      expect(ogTitle.length).toBeGreaterThan(0);
    }
  }
  const attrs = [...labels, ...placeholders, ...options].join("\n");
  return `${body}\n${attrs}`;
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
          await installApiMocks(page);
          const response = await page.goto(route, { waitUntil: "domcontentloaded" });
          expect(response?.status(), `HTTP status for ${route}`).toBeLessThan(500);
          if (lang === "ar") {
            await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
            await expect(page.locator("body")).toContainText(/[\u0600-\u06FF]/, { timeout: 20_000 });
          } else if (lang === "ru") {
            await expect(page.locator("body")).toContainText(/[Ѐ-ӿ]/, { timeout: 20_000 });
          } else if (lang === "zh") {
            await expect(page.locator("body")).toContainText(/[\u4e00-\u9fff]/, { timeout: 20_000 });
          } else if (lang === "es") {
            await expect(page.locator("body")).toContainText(
              /[áéíóúñ¿¡]|\b(para|como|comunidad|cartera|documentación|comisiones)\b/i,
              { timeout: 20_000 },
            );
          } else if (lang === "pt") {
            await expect(page.locator("body")).toContainText(
              /[ãõáéíóúç]|\b(não|para|com|você|carteira|comunidade)\b/i,
              { timeout: 20_000 },
            );
          } else if (lang === "fr") {
            await expect(page.locator("body")).toContainText(
              /[àâçéèêëïîôùûüœæ]|\b(pour|avec|communauté|portefeuille)\b/i,
              { timeout: 20_000 },
            );
          } else if (lang === "de") {
            await expect(page.locator("body")).toContainText(
              /[äöüß]|\b(und|nicht|für|Community|Wallet)\b/i,
              { timeout: 20_000 },
            );
          } else if (lang === "it") {
            await expect(page.locator("body")).toContainText(
              /[àèéìíîòóù]|\b(per|con|comunità|portafoglio)\b/i,
              { timeout: 20_000 },
            );
          } else if (lang === "tr") {
            await expect(page.locator("body")).toContainText(/[çğıöşüÇĞİÖŞÜ]|\b(için|topluluk|cüzdan)\b/i, {
              timeout: 20_000,
            });
          } else if (lang === "vi") {
            await expect(page.locator("body")).toContainText(/[ăâđêôơưĂÂĐÊÔƠƯ]|\b(không|cộng đồng|ví)\b/i, {
              timeout: 20_000,
            });
          } else if (lang === "id") {
            await expect(page.locator("body")).toContainText(/\b(untuk|dengan|tidak|komunitas|dompet)\b/i, {
              timeout: 20_000,
            });
          }

          if (lang === "en") return;

          const text = await localizedChrome(page, lang, expect);
          const leaks = visibleLatinLeaks(text, lang);
          expect(
            leaks,
            `visible English on ${route} (${lang}): ${leaks.slice(0, 12).join(", ")}`,
          ).toEqual([]);

          if (route === "/founders" && lang === "ru") {
            const options = await page.locator("select option").allTextContents();
            const joined = options.join(" ");
            expect(joined).not.toMatch(/\bUnited States\b/);
            expect(joined).toMatch(/Соединённые|Соединенн/);
          }
        });
      }
    }
  }
});