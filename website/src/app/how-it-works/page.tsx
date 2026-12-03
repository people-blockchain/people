import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { HiwWarm } from "@/components/how-it-works/HiwWarm";
import { Footer } from "@/components/Footer";
import { content } from "@/lib/content";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildDocumentTitleMetadata(lang, "howItWorks", "/how-it-works", content[lang].howItWorks.hero.lead);
}

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <HiwWarm />
      </main>
      <Footer />
    </div>
  );
}
