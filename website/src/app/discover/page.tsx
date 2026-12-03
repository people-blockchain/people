import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DiscoverFeed } from "@/components/discover/DiscoverFeed";
import { loadDiscoverFeedForPage } from "@/lib/discover/feed-server";
import { discoverCopy } from "@/lib/discover-content";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildDocumentTitleMetadata(lang, "home", "/discover", discoverCopy[lang].lead);
}

export default async function DiscoverPage() {
  const { projects, viewer } = await loadDiscoverFeedForPage();

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <DiscoverFeed initialProjects={projects} initialViewer={viewer} />
      </main>
      <Footer />
    </div>
  );
}
