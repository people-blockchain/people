import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { checkSharedRateLimit } from "@/lib/api-rate-limit";
import { clientIpFromRequest } from "@/lib/request-client-ip";
import { answerInThread } from "@/lib/support-chat/assistant";
import {
  SUPPORT_DAILY_NORMAL,
  SUPPORT_DAILY_VERIFIED,
  SUPPORT_DAY_MS,
  SUPPORT_MAX_USER_MESSAGE_LEN,
} from "@/lib/support-chat/limits";
import { addUserMessage, getThreadForUser, listMessages } from "@/lib/support-chat/service";
import { validateSupportMessage } from "@/lib/support-chat/validation";
import { isSupportUserVerified } from "@/lib/support-chat/verified";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const MAX_PER_MINUTE = 8;
const MAX_PER_HOUR = 60;
const MAX_IP_PER_MINUTE = 12;

function publicThread(t: { id: string; status: string; lastMessageAt: Date }) {
  return { id: t.id, status: t.status, lastMessageAt: t.lastMessageAt };
}

function publicMessage(m: {
  id: string;
  senderRole: string;
  senderName: string | null;
  body: string;
  source: string | null;
  createdAt: Date;
}) {
  return {
    id: m.id,
    senderRole: m.senderRole,
    senderName: m.senderName,
    body: m.body,
    source: m.source,
    createdAt: m.createdAt,
  };
}

/**
 * GET /api/support/chat — the signed-in user's support thread and messages.
 * Guests get 401 before any database access, so the database can stay asleep for them.
 */
export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "sign_in_required" }, { status: 401 });
  }
  const thread = await getThreadForUser(userId);
  if (!thread) {
    return NextResponse.json({ thread: null, messages: [] });
  }
  const messages = await listMessages(thread.id);
  return NextResponse.json({ thread: publicThread(thread), messages: messages.map(publicMessage) });
}

/** POST /api/support/chat — `{ message, locale? }`: user message + assistant reply in the same response. */
export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "sign_in_required" }, { status: 401 });
  }

  const ip = clientIpFromRequest(request);
  if (!(await checkSharedRateLimit("support-chat-minute", userId, MAX_PER_MINUTE, MINUTE_MS))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  if (!(await checkSharedRateLimit("support-chat-hour", userId, MAX_PER_HOUR, HOUR_MS))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  if (!(await checkSharedRateLimit("support-chat-ip-minute", ip, MAX_IP_PER_MINUTE, MINUTE_MS))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  const verified = await isSupportUserVerified(userId);
  const dailyMax = verified ? SUPPORT_DAILY_VERIFIED : SUPPORT_DAILY_NORMAL;
  if (!(await checkSharedRateLimit("support-chat-day", userId, dailyMax, SUPPORT_DAY_MS))) {
    return NextResponse.json({ error: "daily_limit" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const rec = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const validated = validateSupportMessage(rec.message, SUPPORT_MAX_USER_MESSAGE_LEN);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  const locale = typeof rec.locale === "string" ? rec.locale : undefined;

  const email = session?.user?.email ?? null;
  const { thread, message } = await addUserMessage({ id: userId, email }, validated.text);

  const outcome = await answerInThread({
    threadId: thread.id,
    userText: validated.text,
    locale,
  }).catch(() => null);

  const status = outcome?.status ?? thread.status;
  return NextResponse.json({
    ok: true,
    thread: { ...publicThread(thread), status },
    message: publicMessage(message),
    reply: outcome ? publicMessage(outcome.reply) : null,
    escalated: outcome?.escalated ?? false,
  });
}
