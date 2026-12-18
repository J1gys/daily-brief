import { cacheLife } from "next/cache";
import { CURATED_TIKTOK_TRENDS } from "./curated-trends";
import { getFrontPage } from "./feeds";
import { fetchFeedItems } from "./rss";
import type { Trend } from "./types";

const TRENDS_RSS_PH = "https://trends.google.com/trending/rss?geo=PH";
const MAX_SUGGESTIONS = 5;

/**
 * Only used if every live source is empty (feeds down, no trending data and
 * no TikTok tags). Normal operation always produces dynamic suggestions.
 */
const LAST_RESORT = ["skincare", "pasko", "AI marketing", "beauty"];

/** Words dropped from headline keyphrases. */
const STOP_WORDS = new Set([
  "a", "about", "after", "against", "amid", "an", "and", "are", "as", "at",
  "be", "been", "before", "between", "but", "by", "can", "could", "did", "do",
  "does", "during", "for", "from", "had", "has", "have", "he", "her", "his",
  "how", "if", "in", "into", "is", "it", "its", "may", "might", "more", "most",
  "no", "not", "of", "off", "on", "or", "our", "out", "over", "she", "should",
  "so", "than", "that", "the", "their", "them", "then", "there", "these",
  "they", "this", "those", "through", "to", "under", "up", "was", "we", "were",
  "what", "when", "where", "which", "while", "who", "whom", "whose", "why",
  "will", "with", "would", "you", "your",
]);

/**
 * Capitalized words that make poor topic searches on their own. They are
 * still allowed inside multi-word names like "Cebu City".
 */
const GENERIC_WORDS = new Set([
  "analysis", "breaking", "city", "department", "exclusive", "highlights",
  "live", "look", "new", "official", "opinion", "photos", "president",
  "read", "state", "top", "update", "vice", "video", "watch",
]);

const WORD_RE = /[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu;
const CAPITALIZED_RE = /^\p{Lu}/u;

/** Google Trends returns raw searches; drop weather, live-score and similar noise. */
const TREND_NOISE_RE =
  /\b(weather|forecast|temperature|windy|today|near me|vs\.?|timeline|match player stats|live score|scores?|schedule|translation|meaning)\b/i;

function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[’']s$/, "");
}

/** Title-case all-lowercase Google Trends queries for display. */
function titleCaseQuery(query: string): string {
  if (query !== query.toLowerCase()) return query;
  return query.replace(/(^|[\s\-'(])(\p{L})/gu, (_, prefix: string, letter: string) =>
    `${prefix}${letter.toUpperCase()}`,
  );
}

/** Daily trending searches in the Philippines from Google Trends RSS. */
async function fetchTrendingSearches(): Promise<string[]> {
  const items = await fetchFeedItems(TRENDS_RSS_PH, "Google Trends");
  const seen = new Set<string>();
  const queries: string[] = [];

  for (const item of items) {
    const clean = item.title.replace(/\s+/g, " ").trim();
    if (clean.length < 2 || clean.length > 30) continue;
    if (TREND_NOISE_RE.test(clean)) continue;
    if (!/\p{L}/u.test(clean)) continue;

    const display = titleCaseQuery(clean);
    const key = display.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    queries.push(display);
  }

  return queries;
}

/**
 * Pull recurring named phrases out of today's headlines — e.g. "Sara
 * Duterte" when three stories mention her. Only phrases seen in at least two
 * headlines qualify, so one-off words stay out.
 */
export function extractNamedTopics(titles: string[]): string[] {
  const stats = new Map<string, { display: string; df: number; words: number }>();

  for (const title of titles) {
    const words = title.match(WORD_RE) ?? [];
    const seenInTitle = new Set<string>();

    for (let start = 0; start < words.length; start++) {
      if (!CAPITALIZED_RE.test(words[start])) continue;

      for (let length = 1; length <= 3 && start + length <= words.length; length++) {
        const gram = words.slice(start, start + length);
        if (!gram.every((word) => CAPITALIZED_RE.test(word))) break;
        if (length === 1 && words[start].length < 3) continue;

        const normalized = gram.map(normalizeWord);
        if (normalized.some((word) => word.length < 2)) continue;
        if (normalized.some((word) => STOP_WORDS.has(word))) continue;

        // Drop single generic words and phrases made only of generic words,
        // but keep names such as "Cebu City".
        if (length === 1 && GENERIC_WORDS.has(normalized[0])) continue;
        if (normalized.every((word) => GENERIC_WORDS.has(word))) continue;

        const key = normalized.join(" ");
        if (seenInTitle.has(key)) continue;
        seenInTitle.add(key);

        const display = gram
          .map((word) => word.replace(/[’']s$/, ""))
          .join(" ");
        const entry = stats.get(key) ?? { display, df: 0, words: length };
        entry.df += 1;
        entry.display = display;
        stats.set(key, entry);
      }
    }
  }

  // Multi-word names first, then most widely mentioned.
  return [...stats.values()]
    .filter((entry) => entry.df >= 2)
    .sort((a, b) => b.words - a.words || b.df - a.df)
    .map((entry) => entry.display);
}

function tiktokTopicPool(trends: Trend[]): string[] {
  const seen = new Set<string>();
  const pool: string[] = [];

  for (const trend of trends) {
    for (const raw of (trend.topics ?? []).slice(0, 2)) {
      const topic = raw.trim();
      const key = topic.toLowerCase();
      if (!topic || seen.has(key)) continue;
      seen.add(key);
      pool.push(topic);
    }
  }

  return pool;
}

function rotate<T>(items: T[], offset: number): T[] {
  if (items.length === 0) return [];
  const start = ((offset % items.length) + items.length) % items.length;
  return [...items.slice(start), ...items.slice(0, start)];
}

function contentTokens(value: string): Set<string> {
  return new Set(
    value
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((token) => token.length >= 3),
  );
}

/** True when a candidate repeats or overlaps a topic we already picked. */
function overlaps(picked: string[], candidate: string): boolean {
  const candidateLower = candidate.toLowerCase();
  const candidateTokens = contentTokens(candidate);

  return picked.some((topic) => {
    if (topic.toLowerCase() === candidateLower) return true;
    const topicTokens = contentTokens(topic);

    for (const token of candidateTokens) {
      if (topicTokens.has(token)) return true;
    }
    return false;
  });
}

/**
 * Example searches shown in the masthead placeholder and on the Topic Brief
 * page. Built fresh every hour from:
 *   1. names recurring across today's Global + Philippines headlines,
 *   2. current Google Trends PH daily searches,
 *   3. TikTok PH topics, rotated daily so they change even when the curated
 *      trend list is untouched.
 */
export async function getTopicSuggestions(): Promise<string[]> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 3600, expire: 86400 });

  const [frontPage, trending] = await Promise.all([
    getFrontPage(),
    fetchTrendingSearches(),
  ]);

  const picked: string[] = [];

  const addFrom = (candidates: string[], limit: number) => {
    let added = 0;
    for (const candidate of candidates) {
      if (added >= limit || picked.length >= MAX_SUGGESTIONS) break;
      const clean = candidate.replace(/\s+/g, " ").trim();
      if (!clean || overlaps(picked, clean)) continue;
      picked.push(clean);
      added += 1;
    }
  };

  const headlines = [...frontPage.global, ...frontPage.local].map(
    (story) => story.title,
  );

  addFrom(extractNamedTopics(headlines), 2);
  addFrom(trending, 2);
  addFrom(
    rotate(
      tiktokTopicPool(CURATED_TIKTOK_TRENDS),
      Math.floor(Date.now() / 86_400_000),
    ),
    MAX_SUGGESTIONS,
  );

  return picked.length > 0 ? picked : LAST_RESORT.slice(0, MAX_SUGGESTIONS);
}
