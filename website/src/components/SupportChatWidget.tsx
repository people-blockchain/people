"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Loader2, Send, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { supportChatCopy } from "@/lib/support-chat/copy";
import { SUPPORT_MAX_USER_MESSAGE_LEN } from "@/lib/support-chat/limits";
import { fetchAuthSessionUser } from "@/lib/wallet-cloud-client";

const POLL_INTERVAL_MS = 30_000;
const MAX_LEN = SUPPORT_MAX_USER_MESSAGE_LEN;
const HIDDEN_ON_PREFIXES = ["/login", "/admin"];

type ChatMessage = {
  id: string;
  senderRole: "user" | "bot" | "agent";
  senderName: string | null;
  body: string;
  source?: string | null;
  createdAt: string;
};

type ChatPayload = { thread: { id: string; status: string } | null; messages: ChatMessage[] };

type Phase = "checking" | "guest" | "loading" | "ready" | "error";

/** Cheerful PEOPLE-style mascot: a round smiling face with two little raised hands. */
function Mascot({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-hidden="true" focusable="false">
      <circle cx="32" cy="34" r="22" className="fill-current" />
      <circle cx="23" cy="30" r="3.2" fill="#fff" />
      <circle cx="41" cy="30" r="3.2" fill="#fff" />
      <circle cx="23.8" cy="30.6" r="1.4" fill="#1b1b1f" />
      <circle cx="41.8" cy="30.6" r="1.4" fill="#1b1b1f" />
      <path d="M21 40c3 6 19 6 22 0" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="16" cy="38" r="3" fill="#ff9aa8" opacity="0.7" />
      <circle cx="48" cy="38" r="3" fill="#ff9aa8" opacity="0.7" />
      <circle cx="10" cy="18" r="5" className="fill-current" />
      <circle cx="54" cy="18" r="5" className="fill-current" />
      <path d="M12 22l5 8M52 22l-5 8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function SupportChatWidget() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const t = supportChatCopy(lang);

  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("checking");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [threadStatus, setThreadStatus] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const res = await fetch("/api/support/chat", { credentials: "include", cache: "no-store" });
      if (res.status === 401) {
        setPhase("guest");
        return;
      }
      if (!res.ok) {
        setPhase((p) => (p === "ready" ? p : "error"));
        return;
      }
      const data = (await res.json()) as ChatPayload;
      setMessages(data.messages);
      setThreadStatus(data.thread?.status ?? null);
      setPhase("ready");
    } catch {
      setPhase((p) => (p === "ready" ? p : "error"));
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setPhase("checking");
    setError(null);
    fetchAuthSessionUser()
      .then((user) => {
        if (cancelled) return;
        if (!user) {
          setPhase("guest");
          return;
        }
        setPhase("loading");
        void refresh();
      })
      .catch(() => {
        if (!cancelled) setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, [open, refresh]);

  const polling = open && (phase === "ready" || phase === "loading");
  useEffect(() => {
    if (!polling) return;
    const tick = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const id = window.setInterval(tick, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [polling, refresh]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open, phase, sending]);

  async function send(textRaw?: string) {
    const text = (textRaw ?? draft).trim();
    if (!text || sending) return;
    if (phase === "guest") return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/support/chat", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, locale: lang }),
      });
      if (res.status === 401) {
        setPhase("guest");
        return;
      }
      if (res.status === 429) {
        let code = "rate_limited";
        try {
          const body = (await res.json()) as { error?: string };
          if (body.error) code = body.error;
        } catch {
          /* keep rate_limited */
        }
        setError(code === "daily_limit" ? t.dailyLimit : t.rateLimited);
        return;
      }
      if (!res.ok) {
        setError(t.sendError);
        return;
      }
      const data = (await res.json()) as {
        message: ChatMessage;
        reply: ChatMessage | null;
        thread: { status: string };
      };
      setMessages((prev) => {
        const next = [...prev];
        if (!next.some((m) => m.id === data.message.id)) next.push(data.message);
        if (data.reply && !next.some((m) => m.id === data.reply!.id)) next.push(data.reply);
        return next;
      });
      setThreadStatus(data.thread.status);
      setDraft("");
    } catch {
      setError(t.sendError);
    } finally {
      setSending(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send();
    }
  }

  if (HIDDEN_ON_PREFIXES.some((p) => pathname?.startsWith(p))) return null;

  const fabBottom = "calc(max(1rem, env(safe-area-inset-bottom)) + 2.75rem + 0.75rem)";
  const right = "max(1rem, env(safe-area-inset-right))";

  const chips = (
    <div className="flex flex-wrap gap-2 px-4 pb-2 pt-1">
      {t.suggestions.map((q) => (
        <button
          key={q}
          type="button"
          disabled={phase === "guest" || phase !== "ready" || sending}
          onClick={() => {
            if (phase === "guest") return;
            void send(q);
          }}
          className="max-w-full rounded-full border border-line bg-surface px-3 py-1.5 text-left text-xs text-ink transition hover:border-brand hover:text-brand disabled:opacity-50"
        >
          {q}
        </button>
      ))}
    </div>
  );

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/40 p-0 md:p-6"
          onClick={() => setOpen(false)}
        >
          <section
            id="support-chat-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t.title}
            onClick={(e) => e.stopPropagation()}
            className="flex h-dvh w-full flex-col overflow-hidden bg-surface pt-[env(safe-area-inset-top)] shadow-[var(--elev-2,0_12px_40px_rgba(0,0,0,0.25))] md:h-[70vh] md:w-[min(66.666vw,72rem)] md:rounded-3xl md:border md:border-line md:pt-0"
          >
            <header className="flex items-center gap-3 bg-brand px-4 py-3 text-brand-ink md:px-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/90 text-brand">
                <Mascot className="h-8 w-8" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold leading-tight">{t.title}</p>
                <p className="truncate text-xs opacity-80">{t.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.close}
                className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            {phase === "guest" ? (
              <div className="flex flex-1 flex-col">
                {chips}
                <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                  <span className="text-brand">
                    <Mascot className="h-16 w-16" />
                  </span>
                  <p className="text-sm font-semibold text-ink">{t.guestTitle}</p>
                  <p className="text-sm text-ink-2">{t.guestBody}</p>
                  <Link
                    href="/login"
                    className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-brand-ink transition hover:brightness-110"
                  >
                    {t.guestCta}
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto bg-canvas-2 px-3 py-3 md:px-6" aria-live="polite">
                  {phase === "checking" || phase === "loading" ? (
                    <div className="flex h-full items-center justify-center text-ink-3">
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    </div>
                  ) : phase === "error" ? (
                    <p className="text-center text-sm text-warm">{t.loadError}</p>
                  ) : (
                    <>
                      <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-surface px-3 py-2 text-sm text-ink shadow-sm">
                        {t.greeting}
                      </div>
                      {messages.map((m) => {
                        const mine = m.senderRole === "user";
                        return (
                          <div key={m.id} className={mine ? "flex justify-end" : "flex justify-start"}>
                            <div
                              className={
                                mine
                                  ? "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-brand px-3 py-2 text-sm text-brand-ink"
                                  : "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-sm bg-surface px-3 py-2 text-sm text-ink shadow-sm"
                              }
                            >
                              {!mine && m.senderName ? (
                                <p className="mb-0.5 text-[11px] font-semibold text-ink-3">{m.senderName}</p>
                              ) : null}
                              {m.body}
                            </div>
                          </div>
                        );
                      })}
                      {sending ? (
                        <div className="flex justify-start">
                          <div className="rounded-2xl rounded-bl-sm bg-surface px-3 py-2 text-sm text-ink-3 shadow-sm">
                            {t.typing}
                          </div>
                        </div>
                      ) : null}
                      {threadStatus === "escalated" ? (
                        <p className="px-2 text-center text-xs text-ink-3">{t.passedToTeam}</p>
                      ) : null}
                    </>
                  )}
                </div>

                {chips}

                {error ? <p className="bg-surface px-3 pt-2 text-xs text-warm">{error}</p> : null}
                <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-line bg-surface p-3 md:p-4">
                  <div className="min-w-0 flex-1">
                    <textarea
                      value={draft}
                      onChange={(e) => setDraft(e.target.value.slice(0, MAX_LEN))}
                      onKeyDown={onKeyDown}
                      placeholder={t.placeholder}
                      aria-label={t.placeholder}
                      rows={1}
                      maxLength={MAX_LEN}
                      disabled={phase !== "ready"}
                      className="max-h-24 min-h-10 w-full resize-none rounded-xl border border-line bg-canvas-2 px-3 py-2 text-sm text-ink disabled:opacity-50"
                    />
                    <p className="mt-1 text-right text-[11px] tabular-nums text-ink-3" aria-live="polite">
                      {draft.length}/{MAX_LEN}
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={sending || phase !== "ready" || !draft.trim()}
                    aria-label={t.send}
                    title={t.send}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-brand-ink transition hover:brightness-110 disabled:opacity-50"
                  >
                    {sending ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      ) : null}

      <button
        id="support-chat-fab"
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? t.close : t.open}
        aria-expanded={open}
        aria-controls="support-chat-panel"
        title={t.open}
        className="fixed z-[85] flex h-14 w-14 items-center justify-center rounded-full bg-brand text-brand-ink shadow-[var(--elev-1)] transition hover:brightness-110"
        style={{ bottom: fabBottom, right }}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-brand">
          <Mascot className="h-9 w-9" />
        </span>
      </button>
    </>
  );
}
