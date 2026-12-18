import Link from "next/link";
import { BackToFrontPage } from "@/components/BackToFrontPage";
import { EmptyHeadlines } from "@/components/EmptyHeadlines";
import { Footer } from "@/components/Footer";
import { HeadlineCard } from "@/components/HeadlineCard";
import { Section } from "@/components/Section";
import { TopicSearch } from "@/components/TopicSearch";
import { TrendingTabs } from "@/components/TrendingTabs";
import { buildTopicTabs } from "@/lib/platforms";
import { getTopicSuggestions } from "@/lib/suggestions";
import { getTopicBrief } from "@/lib/topic";

type TopicBriefProps = {
  searchParams: Promise<{ q?: string | string[] | undefined }>;
};

type SuggestionChipsProps = {
  topics: string[];
  exclude?: string;
  label?: string;
};

function SuggestionChips({
  topics,
  exclude,
  label = "Try",
}: SuggestionChipsProps) {
  const visible = exclude
    ? topics.filter((topic) => topic.toLowerCase() !== exclude.toLowerCase())
    : topics;
  if (visible.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <span className="mr-1 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-muted">
        {label}
      </span>
      {visible.map((topic) => (
        <Link
          key={topic}
          href={`/topic?q=${encodeURIComponent(topic)}`}
          className="border border-ink/25 bg-paper-deep/50 px-2.5 py-1 font-serif text-sm italic leading-none text-ink-soft transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {topic}
        </Link>
      ))}
    </div>
  );
}

function SearchIntro({ suggestions }: { suggestions: string[] }) {
  return (
    <div className="py-10 text-center">
      <p className="text-[0.58rem] font-semibold uppercase tracking-[0.42em] text-accent">
        Topic Brief
      </p>
      <h1 className="mt-2 font-serif text-4xl font-black leading-[1] tracking-[-0.03em] sm:text-5xl">
        Search the brief
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-balance font-serif text-sm italic leading-relaxed text-ink-soft">
        Type a topic to pull the five most relevant stories from the world and
        the Philippines, plus matching trends across TikTok, YouTube, IG Reels,
        X and Facebook.
      </p>
      <div className="mt-6">
        <TopicSearch compact suggestions={suggestions} />
      </div>
      {suggestions.length > 0 && (
        <>
          <div className="mt-6">
            <SuggestionChips topics={suggestions} />
          </div>
          <p className="mt-3 text-[0.55rem] font-semibold uppercase tracking-[0.14em] text-muted">
            Fresh picks from today&rsquo;s headlines, Google Trends PH and
            TikTok PH · refreshed hourly
          </p>
        </>
      )}
    </div>
  );
}

/**
 * Resolves searchParams and renders the topic results. Must sit inside a
 * <Suspense> boundary so the page shell stays prerenderable.
 */
export async function TopicBrief({ searchParams }: TopicBriefProps) {
  const params = await searchParams;
  const raw = params.q;
  const queryParam = Array.isArray(raw) ? raw[0] : raw;
  const [brief, suggestions] = await Promise.all([
    getTopicBrief(queryParam ?? ""),
    getTopicSuggestions(),
  ]);
  const query = brief.query;

  if (!query) return <SearchIntro suggestions={suggestions} />;

  const tabs = buildTopicTabs(brief.platforms, brief.matches, query);
  const liveLabels = tabs
    .filter((tab) => tab.live)
    .map((tab) => tab.label);

  return (
    <>
      <div className="py-8 text-center sm:py-10">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.42em] text-accent">
          Topic Brief
        </p>
        <h1 className="mt-2 text-balance font-serif text-4xl font-black leading-[1] tracking-[-0.03em] sm:text-5xl lg:text-[3.6rem]">
          On <span className="italic">{query}</span>
        </h1>
        <div className="mt-6">
          <TopicSearch defaultValue={query} compact suggestions={suggestions} />
        </div>
        <p className="mx-auto mt-3 max-w-xl text-balance font-serif text-sm italic leading-relaxed text-muted">
          The five most relevant stories on “{query}” from the last 30 days,
          plus matching trends from five social platforms.
        </p>
        <div className="mt-5">
          <SuggestionChips
            topics={suggestions}
            exclude={query}
            label="Try another"
          />
        </div>
      </div>

      <div className="border-t-2 border-ink" />
      <div className="mt-[3px] border-t border-ink" />

      <div className="grid grid-cols-1 md:grid-cols-3">
        <Section label="Global" note="Top 5 · World search" className="md:pr-7">
          {brief.global.length > 0 ? (
            brief.global.map((story, index) => (
              <HeadlineCard
                key={story.title}
                story={story}
                rank={index + 1}
                lead={index === 0}
              />
            ))
          ) : (
            <EmptyHeadlines>
              No global stories found for “{query}” in the last 30 days — try a
              broader topic.
            </EmptyHeadlines>
          )}
        </Section>

        <Section
          label="Philippines"
          note="Top 5 · PH search"
          className="border-t border-ink/15 md:border-t-0 md:border-l md:border-ink/15 md:px-7"
        >
          {brief.local.length > 0 ? (
            brief.local.map((story, index) => (
              <HeadlineCard
                key={story.title}
                story={story}
                rank={index + 1}
                lead={index === 0}
              />
            ))
          ) : (
            <EmptyHeadlines>
              No Philippine stories found for “{query}” in the last 30 days —
              try a broader topic.
            </EmptyHeadlines>
          )}
        </Section>

        <TrendingTabs
          tabs={tabs}
          className="border-t border-ink/15 md:border-t-0 md:border-l md:border-ink/15 md:pl-7"
        />
      </div>

      <div className="mb-6 flex justify-center md:justify-start">
        <BackToFrontPage />
      </div>

      <Footer liveLabels={liveLabels} />
    </>
  );
}
