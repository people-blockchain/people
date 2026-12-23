const DEFAULT_BASE = "https://api.deepseek.com";
const DEFAULT_MODEL = "deepseek-flash";
const MAX_REPLY_TOKENS = 400;
const TIMEOUT_MS = 22_000;

export type ChatTurn = { role: "system" | "user" | "assistant"; content: string };

export type DeepSeekResult =
  | { ok: true; text: string }
  | { ok: false; reason: "no_key" | "http" | "empty" | "timeout" | "network" };

export function deepseekApiKey(): string | null {
  const key = process.env.DEEPSEEK_API_KEY?.trim();
  return key || null;
}

export function deepseekModel(): string {
  return process.env.DEEPSEEK_MODEL?.trim() || DEFAULT_MODEL;
}

export function deepseekBaseUrl(): string {
  return (process.env.DEEPSEEK_BASE_URL?.trim() || DEFAULT_BASE).replace(/\/$/, "");
}

type FetchLike = typeof fetch;

/** OpenAI-compatible Chat Completions against DeepSeek. `effort: low` for ordinary replies. */
export async function completeDeepSeek(
  messages: ChatTurn[],
  opts: { fetchImpl?: FetchLike; maxTokens?: number; model?: string; effort?: string } = {},
): Promise<DeepSeekResult> {
  const key = deepseekApiKey();
  if (!key) return { ok: false, reason: "no_key" };
  const fetchImpl = opts.fetchImpl ?? fetch;
  const url = `${deepseekBaseUrl()}/chat/completions`;
  try {
    const res = await fetchImpl(url, {
      method: "POST",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: opts.model?.trim() || deepseekModel(),
        messages,
        max_tokens: opts.maxTokens ?? MAX_REPLY_TOKENS,
        temperature: 0.2,
        effort: opts.effort ?? "low",
      }),
    });
    if (!res.ok) return { ok: false, reason: "http" };
    const body = (await res.json()) as {
      choices?: Array<{ message?: { content?: string | Array<{ text?: string; type?: string }> } }>;
    };
    const content = body.choices?.[0]?.message?.content;
    const text = Array.isArray(content)
      ? content.map((p) => (typeof p === "string" ? p : p.text ?? "")).join("")
      : (content ?? "");
    const trimmed = text.trim();
    if (!trimmed) return { ok: false, reason: "empty" };
    return { ok: true, text: trimmed };
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    if (name === "TimeoutError" || name === "AbortError") return { ok: false, reason: "timeout" };
    return { ok: false, reason: "network" };
  }
}

export const DEEPSEEK_MAX_REPLY_TOKENS = MAX_REPLY_TOKENS;
