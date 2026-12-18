import { EmptyHeadlines } from "@/components/EmptyHeadlines";
import { Footer } from "@/components/Footer";
import { HeadlineCard } from "@/components/HeadlineCard";
import { Masthead } from "@/components/Masthead";
import { Section } from "@/components/Section";
import { TrendingTabs } from "@/components/TrendingTabs";
import { getFrontPage } from "@/lib/feeds";
import { buildFrontPageTabs, getPlatformTrends } from "@/lib/platforms";
import { getTopicSuggestions } from "@/lib/suggestions";

export default async function Home() {
  const [frontPage, platforms, suggestions] = await Promise.all([
    getFrontPage(),
    getPlatformTrends(),
    getTopicSuggestions(),
  ]);

  const tabs = buildFrontPageTabs(platforms);
  const liveLabels = platforms
    .filter((platform) => platform.live)
    .map((platform) => platform.tabLabel);

  return (
    <main className="mx-auto w-full max-w-[82rem] flex-1 px-4 pb-8 sm:px-6 lg:px-10">
      <Masthead
        date={frontPage.date}
        updated={frontPage.updatedAt}
        badge={
          liveLabels.length > 0
            ? `Live news · ${liveLabels.join(" + ")} live`
            : "Live news · curated trends"
        }
        suggestions={suggestions}
      />

      <div className="grid grid-cols-1 md:grid-cols-3">
        <Section label="Global" note="Top 5 · World" className="md:pr-7">
          {frontPage.global.length > 0 ? (
            frontPage.global.map((story, index) => (
              <HeadlineCard
                key={story.title}
                story={story}
                rank={index + 1}
                lead={index === 0}
              />
            ))
          ) : (
            <EmptyHeadlines />
          )}
        </Section>

        <Section
          label="Philippines"
          note="Top 5 · Local"
          className="border-t border-ink/15 md:border-t-0 md:border-l md:border-ink/15 md:px-7"
        >
          {frontPage.local.length > 0 ? (
            frontPage.local.map((story, index) => (
              <HeadlineCard
                key={story.title}
                story={story}
                rank={index + 1}
                lead={index === 0}
              />
            ))
          ) : (
            <EmptyHeadlines />
          )}
        </Section>

        <TrendingTabs
          tabs={tabs}
          className="border-t border-ink/15 md:border-t-0 md:border-l md:border-ink/15 md:pl-7"
        />
      </div>

      <Footer liveLabels={liveLabels} />
    </main>
  );
}
