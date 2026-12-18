import type { Metadata } from "next";
import { Suspense } from "react";
import { BackToFrontPage } from "@/components/BackToFrontPage";
import { TopicBrief } from "@/components/TopicBrief";
import { TopStrip } from "@/components/TopStrip";

export const metadata: Metadata = {
  title: "Topic Brief — Daily Brief",
  description:
    "Search the day's global and Philippine headlines and TikTok PH trends by topic.",
};

type TopicPageProps = {
  searchParams: Promise<{ q?: string | string[] | undefined }>;
};

function TopicBriefFallback() {
  return (
    <div className="py-12 text-center">
      <p className="text-[0.58rem] font-semibold uppercase tracking-[0.42em] text-accent">
        Topic Brief
      </p>
      <p className="mt-3 font-serif text-sm italic text-muted">
        Searching the wires…
      </p>
    </div>
  );
}

export default function TopicPage({ searchParams }: TopicPageProps) {
  return (
    <main className="mx-auto w-full max-w-[82rem] flex-1 px-4 pb-8 sm:px-6 lg:px-10">
      <TopStrip />

      <div className="pt-4 sm:pt-5">
        <BackToFrontPage />
      </div>

      <Suspense fallback={<TopicBriefFallback />}>
        <TopicBrief searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
