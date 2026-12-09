import { desc, eq, inArray } from "drizzle-orm";
import { getDbReady } from "@/db";
import { supportKbEntries, supportMessages, supportThreads } from "@/db/schema";
import type { SupportReplyRole, SupportThreadStatus } from "./validation";

export type SupportThreadRow = typeof supportThreads.$inferSelect;
export type SupportMessageRow = typeof supportMessages.$inferSelect;
export type SupportKbEntryRow = typeof supportKbEntries.$inferSelect;

const MAX_MESSAGES = 200;
const MAX_THREADS = 100;
const MAX_KB = 500;

export async function getThreadForUser(userId: string): Promise<SupportThreadRow | null> {
  const db = await getDbReady();
  const [thread] = await db
    .select()
    .from(supportThreads)
    .where(eq(supportThreads.userId, userId))
    .orderBy(desc(supportThreads.lastMessageAt))
    .limit(1);
  return thread ?? null;
}

/** Latest messages of a thread, oldest first. */
export async function listMessages(threadId: string): Promise<SupportMessageRow[]> {
  const db = await getDbReady();
  const rows = await db
    .select()
    .from(supportMessages)
    .where(eq(supportMessages.threadId, threadId))
    .orderBy(desc(supportMessages.createdAt))
    .limit(MAX_MESSAGES);
  return rows.reverse();
}

export type MessageSource = "user" | "ai" | "fallback" | "guard" | "agent";

/** Stores a user message, creating the thread on first use and re-opening a closed one. */
export async function addUserMessage(
  user: { id: string; email?: string | null },
  text: string,
): Promise<{ thread: SupportThreadRow; message: SupportMessageRow }> {
  const db = await getDbReady();
  const now = new Date();
  let thread = await getThreadForUser(user.id);
  if (!thread) {
    [thread] = await db
      .insert(supportThreads)
      .values({ userId: user.id, userEmail: user.email ?? null, status: "open", lastMessageAt: now })
      .returning();
  }
  const [message] = await db
    .insert(supportMessages)
    .values({
      threadId: thread.id,
      senderRole: "user",
      senderName: null,
      body: text,
      source: "user",
      createdAt: now,
    })
    .returning();
  const [updated] = await db
    .update(supportThreads)
    .set({
      lastMessageAt: now,
      updatedAt: now,
      status: thread.status === "closed" ? "open" : thread.status,
    })
    .where(eq(supportThreads.id, thread.id))
    .returning();
  return { thread: updated ?? thread, message };
}

export async function listThreadsForAdmin(
  status: SupportThreadStatus | "all",
): Promise<SupportThreadRow[]> {
  const db = await getDbReady();
  const base = db.select().from(supportThreads);
  const filtered = status === "all" ? base : base.where(eq(supportThreads.status, status));
  return filtered.orderBy(desc(supportThreads.lastMessageAt)).limit(MAX_THREADS);
}

export async function listOpenOrEscalatedWithMessages(): Promise<
  { thread: SupportThreadRow; messages: SupportMessageRow[] }[]
> {
  const db = await getDbReady();
  const threads = await db
    .select()
    .from(supportThreads)
    .where(inArray(supportThreads.status, ["open", "escalated"]))
    .orderBy(desc(supportThreads.lastMessageAt))
    .limit(MAX_THREADS);
  const out: { thread: SupportThreadRow; messages: SupportMessageRow[] }[] = [];
  for (const thread of threads) {
    out.push({ thread, messages: await listMessages(thread.id) });
  }
  return out;
}

export async function getThreadWithMessages(
  threadId: string,
): Promise<{ thread: SupportThreadRow; messages: SupportMessageRow[] } | null> {
  const db = await getDbReady();
  const [thread] = await db.select().from(supportThreads).where(eq(supportThreads.id, threadId)).limit(1);
  if (!thread) return null;
  return { thread, messages: await listMessages(threadId) };
}

/** Adds a bot/agent reply and optionally moves the thread to a new status. */
export async function addReply(input: {
  threadId: string;
  text: string;
  senderRole: SupportReplyRole;
  senderName: string | null;
  status?: SupportThreadStatus;
  source?: MessageSource;
}): Promise<{ thread: SupportThreadRow; message: SupportMessageRow } | null> {
  const db = await getDbReady();
  const [existing] = await db
    .select({ id: supportThreads.id })
    .from(supportThreads)
    .where(eq(supportThreads.id, input.threadId))
    .limit(1);
  if (!existing) return null;
  const now = new Date();
  const source =
    input.source ?? (input.senderRole === "bot" ? "ai" : input.senderRole === "agent" ? "agent" : undefined);
  const [message] = await db
    .insert(supportMessages)
    .values({
      threadId: input.threadId,
      senderRole: input.senderRole,
      senderName: input.senderName ?? (input.senderRole === "bot" ? "PEOPLE Support Bot" : "PEOPLE Support"),
      body: input.text,
      source: source ?? null,
      createdAt: now,
    })
    .returning();
  const [thread] = await db
    .update(supportThreads)
    .set({ lastMessageAt: now, updatedAt: now, ...(input.status ? { status: input.status } : {}) })
    .where(eq(supportThreads.id, input.threadId))
    .returning();
  return { thread, message };
}

export async function setThreadStatus(
  threadId: string,
  status: SupportThreadStatus,
): Promise<SupportThreadRow | null> {
  const db = await getDbReady();
  const now = new Date();
  const [thread] = await db
    .update(supportThreads)
    .set({ status, updatedAt: now })
    .where(eq(supportThreads.id, threadId))
    .returning();
  return thread ?? null;
}

export async function listKbEntries(): Promise<SupportKbEntryRow[]> {
  const db = await getDbReady();
  return db.select().from(supportKbEntries).orderBy(desc(supportKbEntries.updatedAt)).limit(MAX_KB);
}

export async function addKbEntry(input: {
  question: string;
  answer: string;
  locale: string | null;
}): Promise<SupportKbEntryRow> {
  const db = await getDbReady();
  const [row] = await db
    .insert(supportKbEntries)
    .values({
      question: input.question,
      answer: input.answer,
      locale: input.locale,
    })
    .returning();
  return row;
}

export async function getKbEntry(id: string): Promise<SupportKbEntryRow | null> {
  const db = await getDbReady();
  const [row] = await db.select().from(supportKbEntries).where(eq(supportKbEntries.id, id)).limit(1);
  return row ?? null;
}
