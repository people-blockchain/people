import { NextRequest, NextResponse } from "next/server";
import {
  addKbEntry,
  addReply,
  getThreadWithMessages,
  listKbEntries,
  listOpenOrEscalatedWithMessages,
  setThreadStatus,
} from "@/lib/support-chat/service";
import {
  hasValidSupportBotToken,
  isSupportThreadStatus,
  validateAdminReply,
  validateKbEntry,
  validateSupportMessage,
} from "@/lib/support-chat/validation";

function authorized(request: NextRequest): boolean {
  return hasValidSupportBotToken(request.headers.get("authorization"), process.env.SUPPORT_TEAM_API_SECRET);
}

function publicThread(t: {
  id: string;
  status: string;
  userId: string;
  userEmail: string | null;
  lastMessageAt: Date;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: t.id,
    status: t.status,
    userId: t.userId,
    userEmail: t.userEmail,
    lastMessageAt: t.lastMessageAt,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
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
 * GET /api/support/team — Bearer SUPPORT_TEAM_API_SECRET.
 * ?status=open|escalated (default both) lists threads with messages.
 * ?threadId=… one thread.
 * ?kb=1 lists manual KB rows.
 */
export async function GET(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const params = request.nextUrl.searchParams;
  if (params.get("kb") === "1") {
    const entries = await listKbEntries();
    return NextResponse.json({ entries });
  }
  const threadId = params.get("threadId");
  if (threadId) {
    const found = await getThreadWithMessages(threadId);
    if (!found) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({
      thread: publicThread(found.thread),
      messages: found.messages.map(publicMessage),
    });
  }
  const statusParam = params.get("status");
  if (statusParam && statusParam !== "open" && statusParam !== "escalated") {
    if (statusParam === "all" || isSupportThreadStatus(statusParam)) {
      return NextResponse.json({ error: "use_open_or_escalated" }, { status: 400 });
    }
    return NextResponse.json({ error: "invalid_status" }, { status: 400 });
  }
  const rows = await listOpenOrEscalatedWithMessages();
  const filtered = statusParam ? rows.filter((r) => r.thread.status === statusParam) : rows;
  return NextResponse.json({
    threads: filtered.map((r) => ({
      thread: publicThread(r.thread),
      messages: r.messages.map(publicMessage),
    })),
  });
}

/**
 * POST /api/support/team — JSON `{ action }`.
 * action=reply: { threadId, message, senderName? }
 * action=close: { threadId }
 * action=kb: { question, answer, locale? }
 */
export async function POST(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const body: unknown = await request.json().catch(() => null);
  const o = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const action = typeof o.action === "string" ? o.action : "";

  if (action === "reply") {
    const validated = validateAdminReply({
      threadId: o.threadId,
      message: o.message,
      senderRole: "agent",
      senderName: o.senderName,
    });
    if (!validated.ok) return NextResponse.json({ error: validated.error }, { status: 400 });
    const result = await addReply({
      threadId: validated.threadId,
      text: validated.text,
      senderRole: "agent",
      senderName: validated.senderName,
      source: "agent",
    });
    if (!result) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({
      ok: true,
      thread: publicThread(result.thread),
      message: publicMessage(result.message),
    });
  }

  if (action === "close") {
    const threadId = typeof o.threadId === "string" ? o.threadId.trim() : "";
    if (!threadId) return NextResponse.json({ error: "invalid_thread_id" }, { status: 400 });
    const thread = await setThreadStatus(threadId, "closed");
    if (!thread) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ ok: true, thread: publicThread(thread) });
  }

  if (action === "kb") {
    const validated = validateKbEntry(o);
    if (!validated.ok) return NextResponse.json({ error: validated.error }, { status: 400 });
    const entry = await addKbEntry({
      question: validated.question,
      answer: validated.answer,
      locale: validated.locale,
    });
    return NextResponse.json({ ok: true, entry });
  }

  if (typeof o.threadId === "string" && o.message !== undefined) {
    const msg = validateSupportMessage(o.message);
    if (!msg.ok) return NextResponse.json({ error: msg.error }, { status: 400 });
    return NextResponse.json({ error: "action_required" }, { status: 400 });
  }

  return NextResponse.json({ error: "invalid_action" }, { status: 400 });
}
