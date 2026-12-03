import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { auth } from "@/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PartnerCabinet } from "@/components/partner/PartnerCabinet";
import { PartnerGuestLanding } from "@/components/partner/PartnerGuestLanding";
import { bountyCopy } from "@/lib/bounty-content";
import { partnerCopy } from "@/lib/partner/copy";
import { languageFromAcceptLanguage } from "@/lib/locale-detect";
import { isAuthConfigured } from "@/lib/partner/guards";
import {
  attachReferralIfEligible,
  linkPartnerWalletFromVaultIfAbsent,
  loadCabinet,
  partnerUserExists,
} from "@/lib/partner/service";
import { fetchAccountView, fetchGrowthClaims } from "@/lib/partner/protocol";
import { partnerSharePath, REFERRAL_COOKIE } from "@/lib/partner/referral";
import { SITE_URL } from "@/lib/site";

import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return { ...buildDocumentTitleMetadata(lang, "home", "/partner"), robots: { index: false, follow: false } };
}

export const dynamic = "force-dynamic";

export default async function PartnerPage() {
  if (!isAuthConfigured()) {
    redirect("/login");
  }
  const session = await auth();
  if (!session?.user?.id) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <Navbar />
        <main id="main" className="warm-page flex-1">
          <PartnerGuestLanding />
        </main>
        <Footer />
      </div>
    );
  }
  // A session cookie can outlive its user row (database reset, removed
  // account). Send it back to the sign-in form instead of failing.
  let userOk = false;
  let userCheckFailed = false;
  try {
    userOk = await partnerUserExists(session.user.id);
  } catch (error) {
    console.error("[partner] user check failed", error instanceof Error ? error.name : typeof error);
    userCheckFailed = true;
  }
  // `redirect()` throws; keep it out of the try/catch above so it is not swallowed.
  if (userCheckFailed) {
    redirect("/login?error=Unavailable");
  }
  if (!userOk) {
    redirect("/login?error=SessionExpired");
  }
  const ref = (await cookies()).get(REFERRAL_COOKIE)?.value;
  try {
    await linkPartnerWalletFromVaultIfAbsent(session.user.id);
  } catch (error) {
    console.error(
      "[partner] linkPartnerWalletFromVaultIfAbsent failed",
      error instanceof Error ? error.name : typeof error,
    );
  }
  try {
    await attachReferralIfEligible(session.user.id, ref);
  } catch (error) {
    console.error(
      "[partner] attachReferral failed",
      error instanceof Error ? error.name : typeof error,
    );
  }
  let cabinet: Awaited<ReturnType<typeof loadCabinet>> | null = null;
  try {
    cabinet = await loadCabinet(session.user.id);
  } catch (error) {
    console.error("[partner] loadCabinet failed", error instanceof Error ? error.name : typeof error);
  }
  if (!cabinet) {
    redirect("/login?error=Unavailable");
  }
  const origin = SITE_URL.replace(/\/$/, "");
  const referralLink = `${origin}${partnerSharePath(cabinet.referralCode)}`;

  const lang = languageFromAcceptLanguage((await headers()).get("accept-language"));
  const t = partnerCopy[lang];
  const bountyLabel = bountyCopy(lang).navLabel;

  let protocolStatus: "connected" | "disconnected" = "disconnected";
  let protocolNote: string | null = t.nodeNotConfigured;
  let pplBalance: number | null = null;
  let claims: { key: string; amount: number; status: string; level?: number; epoch?: number }[] = [];
  let claimsNote: string | null = null;

  if (cabinet.walletAddress) {
    const { connection, account } = await fetchAccountView(cabinet.walletAddress);
    if (connection.status === "connected") {
      protocolStatus = "connected";
      protocolNote = null;
      pplBalance = account?.pplBalance ?? null;
      const growth = await fetchGrowthClaims(cabinet.walletAddress, t);
      claims = growth.claims;
      claimsNote = growth.available ? null : (growth.note ?? null);
    } else {
      protocolNote =
        connection.reason === "not_configured"
          ? t.nodeNotConfigured
          : t.nodeUnreachable;
    }
  } else {
    const { connection } = await fetchAccountView("0x0000000000000000000000000000000000000000");
    if (connection.status === "connected") {
      protocolStatus = "connected";
      protocolNote = null;
    } else if (connection.reason === "not_configured") {
      protocolNote = t.nodeNotConfigured;
    } else {
      protocolNote = t.nodeUnreachable;
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
          <Link
            href="/bounty"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
          >
            ← {bountyLabel}
          </Link>
        </div>
        <PartnerCabinet
          email={cabinet.email}
          referralCode={cabinet.referralCode}
          kolCode={cabinet.kolCode}
          referralLink={referralLink}
          referredBy={cabinet.referredBy}
          walletAddress={cabinet.walletAddress}
          metrics={cabinet.metrics}
          tier={cabinet.tier}
          commissions={cabinet.commissions}
          payouts={cabinet.payouts}
          l1={cabinet.l1}
          l2={cabinet.l2}
          protocolStatus={protocolStatus}
          protocolNote={protocolNote}
          pplBalance={pplBalance}
          claims={claims}
          claimsNote={claimsNote}
        />
      </main>
      <Footer />
    </div>
  );
}
