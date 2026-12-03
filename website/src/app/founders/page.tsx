import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/og-meta";
import { resolveRequestLang } from "@/lib/request-lang";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FoundersApp } from "@/components/founders/FoundersApp";

/** Same tags for /founders and /founders?ref=...; rendered on the server for link-preview crawlers. */
export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildPageMetadata("founders", lang);
}

export const dynamic = "force-dynamic";

export default function FoundersPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <FoundersApp />
      </main>
      <Footer />
    </div>
  );
}
