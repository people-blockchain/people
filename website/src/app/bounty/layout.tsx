import type { Metadata } from "next";
import type { ReactNode } from "react";
import { buildPageMetadata } from "@/lib/og-meta";
import { resolveRequestLang } from "@/lib/request-lang";

/** Same request-language tags the bounty page used before the card mount moved into a client page. */
export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildPageMetadata("bounty", lang);
}

export const dynamic = "force-dynamic";

export default function BountyLayout({ children }: { children: ReactNode }) {
  return children;
}
