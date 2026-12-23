import { isFounderVerifiedForFreeIcons } from "@/lib/founders/verification";

/**
 * Telegram-phone (level 1) or Human Passport / strong (level 2) — same gate as factory
 * icon free quota (M20-4). Fail closed to the unverified daily cap.
 */
export async function isSupportUserVerified(userId: string): Promise<boolean> {
  const override = (globalThis as { __supportVerifiedOverride?: (id: string) => boolean | Promise<boolean> })
    .__supportVerifiedOverride;
  if (override) return override(userId);
  try {
    const { getFounderVerificationLevel } = await import("@/lib/founders/verification-service");
    const level = await getFounderVerificationLevel(userId);
    return isFounderVerifiedForFreeIcons(level);
  } catch {
    return false;
  }
}
