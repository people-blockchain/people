import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StakingApp } from "@/components/staking/StakingApp";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildDocumentTitleMetadata(lang, "home", "/staking");
}

export default function StakingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <StakingApp />
      </main>
      <Footer />
    </div>
  );
}
