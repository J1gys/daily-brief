import { cacheLife } from "next/cache";
import { fetchFeedItems, relativeTime, type FeedItem } from "./rss";
import { GLOBAL_FEEDS, LOCAL_FEEDS, type FeedSource } from "./sources";
import type { Story } from "./types";

export type FrontPage = {
  global: Story[];
  local: Story[];
  date: string;
  updatedAt: string;
  live: boolean;
};

const MAX_STORIES = 5;

const dateFormatter = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function loadFeed(source: FeedSource): Promise<FeedItem[]> {
  const items = await fetchFeedItems(source.url, source.name);
  // Attribute direct publisher feeds to their configured name so the
  // front page keeps consistent outlet labels.
  return items.map((item) => ({ ...item, source: source.name }));
}

async function collect(sources: FeedSource[]): Promise<FeedItem[]> {
  const feeds = await Promise.all(sources.map(loadFeed));
  const seen = new Set<string>();
  const items: FeedItem[] = [];

  for (const feed of feeds) {
    for (const item of feed) {
      const key = normalizeTitle(item.title);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      items.push(item);
    }
  }

  items.sort((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0));
  return items;
}

function toStories(items: FeedItem[], now: number): Story[] {
  const selected: FeedItem[] = [];
  const sources = new Set<string>();

  // First pass: newest story from each outlet, for source variety.
  for (const item of items) {
    if (selected.length >= MAX_STORIES) break;
    if (sources.has(item.source)) continue;
    sources.add(item.source);
    selected.push(item);
  }

  // Second pass: fill any remaining slots by recency.
  for (const item of items) {
    if (selected.length >= MAX_STORIES) break;
    if (!selected.includes(item)) selected.push(item);
  }

  selected.sort((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0));

  return selected.map((item) => ({
    title: item.title,
    source: item.source,
    url: item.link,
    timeAgo: item.publishedAt
      ? relativeTime(item.publishedAt, now)
      : "just in",
  }));
}

/**
 * Aggregates every configured feed, dedupes by title, and returns the
 * five newest stories per section. Cached for 15 minutes so the page
 * stays fast and we stay polite to publishers.
 */
export async function getFrontPage(): Promise<FrontPage> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });

  const [globalItems, localItems] = await Promise.all([
    collect(GLOBAL_FEEDS),
    collect(LOCAL_FEEDS),
  ]);

  const now = Date.now();

  return {
    global: toStories(globalItems, now),
    local: toStories(localItems, now),
    date: dateFormatter.format(new Date(now)),
    updatedAt: `${timeFormatter.format(new Date(now))} PHT`,
    live: globalItems.length > 0 || localItems.length > 0,
  };
}
