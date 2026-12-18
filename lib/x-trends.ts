import { decodeEntities } from "./rss";
import type { Trend } from "./types";

const GETDAYTRENDS_PH = "https://getdaytrends.com/philippines/";
const MAX_TRENDS = 5;
const FETCH_TIMEOUT_MS = 8000;

const ROW_RE =
  /<tr[^>]*>[\s\S]*?<th[^>]*class="pos"[^>]*>\d+<\/th>[\s\S]*?<td[^>]*class="main"[^>]*>([\s\S]*?)<\/td>[\s\S]*?<\/tr>/g;
const LINK_RE =
  /<a[^>]*href="\/philippines\/trend\/[^"]*"[^>]*>([\s\S]*?)<\/a>/;
const DESC_RE = /<div[^>]*class="desc"[^>]*>([\s\S]*?)<\/div>/;
const COUNT_RE = /^\d[\d.,]*[KMB]?\s+(?:tweets|posts)$/i;

function cellText(value: string): string {
  return decodeEntities(value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

/**
 * GetDayTrends lists X trends in the Philippines in a plain HTML table,
 * newest first, with tweet counts where available.
 */
export function parseGetDayTrends(html: string): Trend[] {
  const table = html.match(/<table[^>]*>([\s\S]*?)<\/table>/)?.[1] ?? html;
  const seen = new Set<string>();
  const trends: Trend[] = [];

  for (const row of table.matchAll(ROW_RE)) {
    if (trends.length >= MAX_TRENDS) break;

    const cell = row[1];
    const nameMatch = cell.match(LINK_RE);
    if (!nameMatch) continue;

    const name = cellText(nameMatch[1]);
    if (!name || name.length > 60) continue;

    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const descMatch = cell.match(DESC_RE);
    const desc = descMatch ? cellText(descMatch[1]) : "";
    const metric = COUNT_RE.test(desc) ? desc : "Trending in PH";

    trends.push({
      name,
      kind: name.startsWith("#") ? "hashtag" : "topic",
      metric,
    });
  }

  return trends;
}

/**
 * Live X (Twitter) trends for the Philippines via GetDayTrends. Returns []
 * on any failure so the caller can fall back to the curated list.
 */
export async function fetchXLiveTrends(): Promise<Trend[]> {
  try {
    const response = await fetch(GETDAYTRENDS_PH, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
        accept: "text/html,application/xhtml+xml",
        "accept-language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) return [];

    const trends = parseGetDayTrends(await response.text());
    return trends.length >= MAX_TRENDS ? trends.slice(0, MAX_TRENDS) : [];
  } catch {
    return [];
  }
}
