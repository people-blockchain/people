"use client";

import { SiteErrorView } from "@/components/SiteErrorView";

export default function Error({ reset }: { reset: () => void }) {
  return <SiteErrorView variant="route" reset={reset} />;
}