import type { Language } from "@/lib/preferences";
import { checkSharedRateLimit } from "@/lib/api-rate-limit";
import kbIndex from "./kb-index.json" with { type: "json" };
import { supportChatCopy } from "./copy";
import { completeDeepSeek, type ChatTurn } from "./deepseek";
import { SUPPORT_DAY_MS, supportAiDailyMaxCalls } from "./limits";
import {
  isEscalateReply,
  isRefuseReply,
  SUPPORT_HISTORY_CHARS,
  SUPPORT_HISTORY_TURNS,
  supportSystemPrompt,
} from "./prompt";
import { formatContext, loadSiteKb, retrieveChunks, shouldAnswerFromKb } from "./retrieve";
import type { KbIndexFile } from "./kb-types";
import {
  addReply,
  listKbEntries,
  listMessages,
  setThreadStatus,
  type SupportMessageRow,
} from "./service";

loadSiteKb(kbIndex as KbIndexFile);

const HISTORY_TURNS = SUPPORT_HISTORY_TURNS;
const HISTORY_CHARS = SUPPORT_HISTORY_CHARS;

const HUMAN_RE =
  /\b(human|agent|operator|person|staff|team member|менеджер|человек|оператор|сотрудник|живой|humano|agente|personne|équipe|mensch|mitarbeiter|operatore|persona|insan|ekip|người thật|nhân viên|manusia|staf|人工|人工客服|客服人员|موظف|فريق)\b/i;

export function wantsHumanHandoff(text: string): boolean {
  return HUMAN_RE.test(text);
}

function langOrEn(raw: string | undefined): Language {
  return supportChatCopy(raw ?? "en") && raw
    ? ((raw as Language) in { en: 1, es: 1, pt: 1, fr: 1, de: 1, it: 1, tr: 1, vi: 1, id: 1, zh: 1, ar: 1, ru: 1 }
        ? (raw as Language)
        : "en")
    : "en";
}

function handoffText(lang: string): string {
  return supportChatCopy(lang).passedToTeam;
}

function systemPrompt(lang: string, context: string): string {
  return supportSystemPrompt(lang, context);
}

function historyTurns(messages: SupportMessageRow[]): ChatTurn[] {
  const recent = messages.slice(-HISTORY_TURNS);
  return recent.map((m) => {
    const role = m.senderRole === "user" ? "user" : "assistant";
    const body = m.body.length > HISTORY_CHARS ? `${m.body.slice(0, HISTORY_CHARS)}…` : m.body;
    return { role, content: body } as ChatTurn;
  });
}

export type AssistantOutcome = {
  reply: SupportMessageRow;
  status: string;
  source: "ai" | "fallback" | "guard";
  escalated: boolean;
};

async function persistHandoff(threadId: string, lang: string): Promise<AssistantOutcome> {
  const text = handoffText(lang);
  const result = await addReply({
    threadId,
    text,
    senderRole: "bot",
    senderName: supportChatCopy(lang).assistantName,
    status: "escalated",
    source: "fallback",
  });
  if (!result) throw new Error("thread_missing");
  return { reply: result.message, status: result.thread.status, source: "fallback", escalated: true };
}

async function persistRefusal(threadId: string, lang: string): Promise<AssistantOutcome> {
  const t = supportChatCopy(lang);
  const result = await addReply({
    threadId,
    text: t.offTopic,
    senderRole: "bot",
    senderName: t.assistantName,
    source: "guard",
  });
  if (!result) throw new Error("thread_missing");
  return { reply: result.message, status: result.thread.status, source: "guard", escalated: false };
}

export async function notifyEscalationWebhook(payload: Record<string, unknown>): Promise<void> {
  const url = process.env.SUPPORT_ESCALATION_WEBHOOK_URL?.trim();
  if (!url) return;
  const secret = process.env.SUPPORT_TEAM_API_SECRET?.trim();
  try {
    await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(8_000),
      headers: {
        "content-type": "application/json",
        ...(secret ? { authorization: `Bearer ${secret}` } : {}),
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("[support-chat] escalation webhook failed:", err instanceof Error ? err.message : err);
  }
}

async function takeAiDailySlot(): Promise<boolean> {
  return checkSharedRateLimit("support-ai-daily", "global", supportAiDailyMaxCalls(), SUPPORT_DAY_MS);
}

/** Answer from retrieved KB + DeepSeek, localized refusal, or handoff + escalate. */
export async function answerInThread(input: {
  threadId: string;
  userText: string;
  locale?: string;
}): Promise<AssistantOutcome | null> {
  const lang = langOrEn(input.locale);
  const t = supportChatCopy(lang);
  try {
    if (wantsHumanHandoff(input.userText)) {
      const out = await persistHandoff(input.threadId, lang);
      await notifyEscalationWebhook({
        type: "thread_escalated",
        threadId: input.threadId,
        reason: "human_requested",
        preview: input.userText.slice(0, 500),
        at: new Date().toISOString(),
      });
      return out;
    }

    const [history, manual] = await Promise.all([listMessages(input.threadId), listKbEntries()]);
    const hits = retrieveChunks(input.userText, lang, manual);
    if (!shouldAnswerFromKb(input.userText, hits)) {
      return persistRefusal(input.threadId, lang);
    }

    if (!(await takeAiDailySlot())) {
      const out = await persistHandoff(input.threadId, lang);
      await notifyEscalationWebhook({
        type: "thread_escalated",
        threadId: input.threadId,
        reason: "ai_daily_budget",
        preview: input.userText.slice(0, 500),
        at: new Date().toISOString(),
      });
      return out;
    }

    const context = formatContext(hits);
    const messages: ChatTurn[] = [
      { role: "system", content: systemPrompt(lang, context) },
      ...historyTurns(history),
    ];
    const ai = await completeDeepSeek(messages);
    if (!ai.ok) {
      const out = await persistHandoff(input.threadId, lang);
      await notifyEscalationWebhook({
        type: "thread_escalated",
        threadId: input.threadId,
        reason: `model_${ai.reason}`,
        preview: input.userText.slice(0, 500),
        at: new Date().toISOString(),
      });
      return out;
    }
    if (isRefuseReply(ai.text)) {
      return persistRefusal(input.threadId, lang);
    }
    if (isEscalateReply(ai.text)) {
      const out = await persistHandoff(input.threadId, lang);
      await notifyEscalationWebhook({
        type: "thread_escalated",
        threadId: input.threadId,
        reason: "model_escalate",
        preview: input.userText.slice(0, 500),
        at: new Date().toISOString(),
      });
      return out;
    }
    const result = await addReply({
      threadId: input.threadId,
      text: ai.text.slice(0, 4000),
      senderRole: "bot",
      senderName: t.assistantName,
      source: "ai",
    });
    if (!result) return null;
    return { reply: result.message, status: result.thread.status, source: "ai", escalated: false };
  } catch (err) {
    console.error("[support-chat] assistant failed:", err instanceof Error ? err.message : err);
    try {
      const out = await persistHandoff(input.threadId, lang);
      await notifyEscalationWebhook({
        type: "thread_escalated",
        threadId: input.threadId,
        reason: "assistant_error",
        at: new Date().toISOString(),
      });
      return out;
    } catch {
      await setThreadStatus(input.threadId, "escalated").catch(() => {});
      return null;
    }
  }
}
