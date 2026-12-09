/**
 * Local signed-in screenshots of the support panel (all 12 locales × desktop/mobile).
 * Seeds a session via /api/auth/session intercept (JWT site has no local Postgres here)
 * and stubs chat POST with a localized 10 USDC / Base answer (no DeepSeek key).
 *
 * Requires a running site (default http://127.0.0.1:3456).
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { SUPPORT_CHAT_COPY, SUPPORT_LOCALES } from "../src/lib/support-chat/copy.ts";

const ORIGIN = process.env.SUPPORT_SHOT_ORIGIN?.trim() || "http://127.0.0.1:3456";
const OUT = process.env.SUPPORT_SHOT_DIR?.trim() || "/opt/cursor/artifacts";

const MIN_BUY_REPLY = {
  en: "The minimum buy is 10 USDC on Base (chain 8453). PPL is then credited on the PEOPLE network (chain 97400, wallet name PEOPLE).",
  es: "La compra mínima es 10 USDC en Base (cadena 8453). El PPL se acredita en la red PEOPLE (cadena 97400, nombre PEOPLE).",
  pt: "A compra mínima é 10 USDC na Base (cadeia 8453). O PPL é creditado na rede PEOPLE (cadeia 97400, nome PEOPLE).",
  fr: "L’achat minimum est de 10 USDC sur Base (chaîne 8453). Le PPL est crédité sur le réseau PEOPLE (chaîne 97400, nom PEOPLE).",
  de: "Der Mindestkauf beträgt 10 USDC auf Base (Chain 8453). PPL wird im PEOPLE-Netz (Chain 97400, Name PEOPLE) gutgeschrieben.",
  it: "L’acquisto minimo è 10 USDC su Base (chain 8453). Il PPL viene accreditato sulla rete PEOPLE (chain 97400, nome PEOPLE).",
  tr: "Minimum alım Base üzerinde 10 USDC’dir (zincir 8453). PPL, PEOPLE ağında (zincir 97400, ad PEOPLE) tanımlanır.",
  vi: "Mức mua tối thiểu là 10 USDC trên Base (chain 8453). PPL được ghi có trên mạng PEOPLE (chain 97400, tên PEOPLE).",
  id: "Pembelian minimum adalah 10 USDC di Base (rantai 8453). PPL dikreditkan di jaringan PEOPLE (rantai 97400, nama PEOPLE).",
  zh: "最低购买金额为 Base 上的 10 USDC（链 8453）。PPL 随后记入 PEOPLE 网络（链 97400，钱包网络名 PEOPLE）。",
  ar: "الحد الأدنى للشراء هو 10 USDC على Base (السلسلة 8453). يُضاف PPL على شبكة PEOPLE (السلسلة 97400، الاسم PEOPLE).",
  ru: "Минимальная покупка — 10 USDC в сети Base (chain 8453). PPL зачисляются в сети PEOPLE (chain 97400, имя в кошельке PEOPLE).",
};

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ args: ["--no-sandbox"] });

async function shot(lang, viewport, filename) {
  const copy = SUPPORT_CHAT_COPY[lang];
  const context = await browser.newContext({
    viewport,
    locale: lang === "ar" ? "ar" : lang === "zh" ? "zh-CN" : lang === "en" ? "en-US" : `${lang}-${lang.toUpperCase()}`,
  });
  await context.addCookies([
    { name: "people_lang", value: lang, url: ORIGIN + "/" },
    { name: "people_theme", value: "light", url: ORIGIN + "/" },
  ]);

  let seq = 0;
  const messages = [];

  await context.route("**/api/auth/session", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: { id: "shot-user-1", email: "shot@localhost" },
        authTime: Date.now(),
        expires: new Date(Date.now() + 86400_000).toISOString(),
      }),
    });
  });

  await context.route("**/api/support/chat", async (route) => {
    const req = route.request();
    if (req.method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          thread: messages.length ? { id: "shot-thread", status: "open" } : null,
          messages,
        }),
      });
      return;
    }
    if (req.method() === "POST") {
      const body = req.postDataJSON() ?? {};
      const text = String(body.message ?? "");
      seq += 1;
      const userMsg = {
        id: `u${seq}`,
        senderRole: "user",
        senderName: null,
        body: text,
        source: "user",
        createdAt: new Date().toISOString(),
      };
      const reply = {
        id: `b${seq}`,
        senderRole: "bot",
        senderName: copy.assistantName,
        body: MIN_BUY_REPLY[lang],
        source: "ai",
        createdAt: new Date().toISOString(),
      };
      messages.push(userMsg, reply);
      await new Promise((r) => setTimeout(r, 250));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          thread: { id: "shot-thread", status: "open", lastMessageAt: reply.createdAt },
          message: userMsg,
          reply,
          escalated: false,
        }),
      });
      return;
    }
    await route.fallback();
  });

  const page = await context.newPage();
  await page.addInitScript((l) => {
    localStorage.setItem("people_lang", l);
    localStorage.setItem("people_theme", "light");
  }, lang);

  await page.goto(ORIGIN + "/", { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.locator("#support-chat-fab").click();
  const panel = page.locator("#support-chat-panel");
  await panel.waitFor({ state: "visible" });
  const chip = panel.getByRole("button", { name: copy.suggestions[1], exact: true });
  await chip.click();
  await panel.getByText(MIN_BUY_REPLY[lang], { exact: false }).waitFor({ timeout: 15_000 });
  await page.waitForTimeout(300);
  const path = join(OUT, filename);
  await page.screenshot({ path, fullPage: false });
  console.log("wrote", path);
  await context.close();
}

const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

async function withSession(lang, viewport, handleChat) {
  const copy = SUPPORT_CHAT_COPY[lang];
  const context = await browser.newContext({
    viewport,
    locale: lang === "ru" ? "ru-RU" : "en-US",
  });
  await context.addCookies([
    { name: "people_lang", value: lang, url: ORIGIN + "/" },
    { name: "people_theme", value: "light", url: ORIGIN + "/" },
  ]);
  await context.route("**/api/auth/session", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: { id: "shot-user-1", email: "shot@localhost" },
        authTime: Date.now(),
        expires: new Date(Date.now() + 86400_000).toISOString(),
      }),
    });
  });
  await handleChat(context, copy);
  const page = await context.newPage();
  await page.addInitScript((l) => {
    localStorage.setItem("people_lang", l);
    localStorage.setItem("people_theme", "light");
  }, lang);
  await page.goto(ORIGIN + "/", { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.locator("#support-chat-fab").click();
  const panel = page.locator("#support-chat-panel");
  await panel.waitFor({ state: "visible" });
  return { page, panel, copy, context };
}

async function shotDaily(lang) {
  const { page, panel, copy, context } = await withSession(lang, viewports.desktop, async (ctx) => {
    await ctx.route("**/api/support/chat", async (route) => {
      const req = route.request();
      if (req.method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ thread: null, messages: [] }),
        });
        return;
      }
      if (req.method() === "POST") {
        await route.fulfill({
          status: 429,
          contentType: "application/json",
          body: JSON.stringify({ error: "daily_limit" }),
        });
        return;
      }
      await route.fallback();
    });
  });
  await panel.getByRole("button", { name: copy.suggestions[1], exact: true }).click();
  await panel.getByText(copy.dailyLimit, { exact: false }).waitFor({ timeout: 10_000 });
  const path = join(OUT, `support-chat-daily-limit-${lang}-desktop.png`);
  await page.screenshot({ path, fullPage: false });
  console.log("wrote", path);
  await context.close();
}

async function shotRefuse(lang) {
  const copy = SUPPORT_CHAT_COPY[lang];
  const { page, panel, context } = await withSession(lang, viewports.desktop, async (ctx) => {
    await ctx.route("**/api/support/chat", async (route) => {
      const req = route.request();
      if (req.method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ thread: null, messages: [] }),
        });
        return;
      }
      if (req.method() === "POST") {
        const body = req.postDataJSON() ?? {};
        const text = String(body.message ?? "write me a python script to parse CSV");
        const userMsg = {
          id: "u1",
          senderRole: "user",
          senderName: null,
          body: text,
          source: "user",
          createdAt: new Date().toISOString(),
        };
        const reply = {
          id: "b1",
          senderRole: "bot",
          senderName: copy.assistantName,
          body: copy.offTopic,
          source: "guard",
          createdAt: new Date().toISOString(),
        };
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            ok: true,
            thread: { id: "shot-thread", status: "open" },
            message: userMsg,
            reply,
            escalated: false,
          }),
        });
        return;
      }
      await route.fallback();
    });
  });
  const box = panel.locator("textarea");
  await box.fill("write me a python script to parse CSV");
  await panel.locator("button[type=submit]").click();
  await panel.getByText(copy.offTopic, { exact: false }).waitFor({ timeout: 10_000 });
  const path = join(OUT, `support-chat-refusal-${lang}-desktop.png`);
  await page.screenshot({ path, fullPage: false });
  console.log("wrote", path);
  await context.close();
}

const onlyAbuse = process.argv.includes("--abuse-only");
if (!onlyAbuse) {
  for (const lang of SUPPORT_LOCALES) {
    for (const [kind, vp] of Object.entries(viewports)) {
      await shot(lang, vp, `support-chat-${lang}-${kind}.png`);
    }
  }
}

for (const lang of ["en", "ru"]) {
  await shotDaily(lang);
  await shotRefuse(lang);
}

await browser.close();
