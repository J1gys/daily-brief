import { cacheLife } from "next/cache";
import { getPlatformTrends, type PlatformMatch } from "./platforms";
import { fetchFeedItems, relativeTime, type FeedItem } from "./rss";
import type { PlatformTrends, Story, Trend } from "./types";

export type TopicBrief = {
  query: string;
  global: Story[];
  local: Story[];
  /** Full platform lists (top 5 each, with live flags). */
  platforms: PlatformTrends[];
  /** Query matches for each platform, in the same order as `platforms`. */
  matches: PlatformMatch[];
};

const MAX_RESULTS = 5;
const GOOGLE_NEWS_SEARCH = "https://news.google.com/rss/search";
const FRESHNESS = "when:30d";

const EDITIONS = {
  global: { hl: "en-US", gl: "US", ceid: "US:en" },
  local: { hl: "en-PH", gl: "PH", ceid: "PH:en" },
} as const;

/** Trim, collapse whitespace, and cap the user-supplied topic. */
export function normalizeQuery(value: unknown): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return "";
  return raw.replace(/\s+/g, " ").trim().slice(0, 60).trim();
}

function newsUrl(query: string, edition: keyof typeof EDITIONS): string {
  const params = new URLSearchParams({
    q: `${query} ${FRESHNESS}`,
    ...EDITIONS[edition],
  });
  return `${GOOGLE_NEWS_SEARCH}?${params.toString()}`;
}

function titleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Google News returns results in relevance order, so keep that order — it
 * is the ranking. Dedupe repeated titles and keep the first five.
 */
function toStories(items: FeedItem[], now: number): Story[] {
  const seen = new Set<string>();
  const stories: Story[] = [];

  for (const item of items) {
    if (stories.length >= MAX_RESULTS) break;
    const key = titleKey(item.title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    stories.push({
      title: item.title,
      source: item.source,
      url: item.link,
      timeAgo: item.publishedAt
        ? relativeTime(item.publishedAt, now)
        : "just in",
    });
  }

  return stories;
}

function queryTokens(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 2);
}

function trendMatches(trend: Trend, tokens: string[]): boolean {
  const name = trend.name.toLowerCase();
  const tags = (trend.topics ?? []).map((topic) => topic.toLowerCase());

  return tokens.some((token) => {
    // Short tokens (e.g. "ai") only match tags exactly, never as a
    // substring of a trend name.
    if (token.length >= 3 && name.includes(token)) return true;
    return tags.some(
      (tag) => tag === token || (token.length >= 3 && tag.includes(token)),
    );
  });
}

/** Filter trends by tokens found in the name or in their topic tags. */
export function matchTrends(trends: Trend[], query: string): Trend[] {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return [];
  return trends
    .filter((trend) => trendMatches(trend, tokens))
    .slice(0, MAX_RESULTS);
}

/**
 * Topic Brief: top stories from Google News (global + PH editions) and
 * matching trends for every platform tab. Cached per query for 30 minutes.
 */
export async function getTopicBrief(rawQuery: string): Promise<TopicBrief> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 21600 });

  const query = normalizeQuery(rawQuery);
  if (!query) {
    return { query: "", global: [], local: [], platforms: [], matches: [] };
  }

  const [globalItems, localItems, platforms] = await Promise.all([
    fetchFeedItems(newsUrl(query, "global"), "Google News"),
    fetchFeedItems(newsUrl(query, "local"), "Google News"),
    getPlatformTrends(),
  ]);

  const now = Date.now();

  return {
    query,
    global: toStories(globalItems, now),
    local: toStories(localItems, now),
    platforms,
    matches: platforms.map((platform) => ({
      id: platform.id,
      trends: matchTrends(platform.trends, query),
    })),
  };
}
