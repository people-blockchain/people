/** Caps shared by the chat route, widget, and tests (no Node-only imports). */

export const SUPPORT_MAX_USER_MESSAGE_LEN = 500;
export const SUPPORT_DAILY_NORMAL = 15;
export const SUPPORT_DAILY_VERIFIED = 40;
export const SUPPORT_DAY_MS = 24 * 60 * 60 * 1000;
export const SUPPORT_AI_DAILY_MAX_CALLS_DEFAULT = 1500;

export function supportAiDailyMaxCalls(): number {
  const raw = process.env.SUPPORT_AI_DAILY_MAX_CALLS?.trim();
  if (!raw) return SUPPORT_AI_DAILY_MAX_CALLS_DEFAULT;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return SUPPORT_AI_DAILY_MAX_CALLS_DEFAULT;
  return Math.floor(n);
}
