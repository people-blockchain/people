import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Documentation } from "@/components/docs/Documentation";
import { docsContent } from "@/lib/docs-content";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildDocumentTitleMetadata(lang, "docs", "/docs", docsContent[lang].description);
}
export default function DocsPage() {
  return <div className="flex min-h-screen flex-col bg-canvas text-ink"><Navbar /><main id="main" className="warm-page flex-1"><Documentation /></main><Footer /></div>;
}
