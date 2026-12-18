import { cacheLife } from "next/cache";
import {
  CURATED_FACEBOOK_TRENDS,
  CURATED_INSTAGRAM_TRENDS,
  CURATED_TIKTOK_TRENDS,
  CURATED_X_TRENDS,
  CURATED_YOUTUBE_TRENDS,
} from "./curated-trends";
import type {
  PlatformId,
  PlatformTrends,
  Trend,
  TrendingTabData,
} from "./types";
import { fetchXLiveTrends } from "./x-trends";

const MAX_TRENDS = 5;

type PlatformMeta = {
  label: string;
  tabLabel: string;
};

const PLATFORM_META: Record<PlatformId, PlatformMeta> = {
  tiktok: { label: "TikTok", tabLabel: "TikTok" },
  youtube: { label: "YouTube", tabLabel: "YouTube" },
  instagram: { label: "Instagram Reels", tabLabel: "IG Reels" },
  x: { label: "X (Twitter)", tabLabel: "X" },
  facebook: { label: "Facebook", tabLabel: "Facebook" },
};

/**
 * Top 5 trends for every platform. X (Twitter) is live via GetDayTrends;
 * TikTok, YouTube, IG Reels and Facebook use the curated PH lists. Cached
 * hourly so the live X list stays fresh.
 */
export async function getPlatformTrends(): Promise<PlatformTrends[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });

  const xLive = await fetchXLiveTrends();
  const x =
    xLive.length >= MAX_TRENDS
      ? { trends: xLive.slice(0, MAX_TRENDS), live: true }
      : { trends: CURATED_X_TRENDS, live: false };

  const rows: Array<{ id: PlatformId; trends: Trend[]; live: boolean }> = [
    { id: "tiktok", trends: CURATED_TIKTOK_TRENDS, live: false },
    { id: "youtube", trends: CURATED_YOUTUBE_TRENDS, live: false },
    { id: "instagram", trends: CURATED_INSTAGRAM_TRENDS, live: false },
    { id: "x", trends: x.trends, live: x.live },
    { id: "facebook", trends: CURATED_FACEBOOK_TRENDS, live: false },
  ];

  return rows.map((row) => ({
    ...PLATFORM_META[row.id],
    ...row,
  }));
}

function frontPageFootnote(platform: PlatformTrends): string {
  switch (platform.id) {
    case "tiktok":
    case "youtube":
      return "Curated for the Philippines — refreshed weekly.";
    case "instagram":
      return "Curated for the Philippines — Instagram has no public Reels trend feed. Refreshed weekly.";
    case "x":
      return platform.live
        ? "Live X (Twitter) trends in the Philippines via GetDayTrends — refreshed hourly."
        : "Curated for the Philippines while live X trends are unreachable. Refreshed weekly.";
    case "facebook":
      return "Curated for the Philippines — Facebook has no public trend feed. Refreshed weekly.";
  }
}

/** Tab payload for the front page: each platform's top 5 plus provenance. */
export function buildFrontPageTabs(
  platforms: PlatformTrends[],
): TrendingTabData[] {
  return platforms.map((platform) => ({
    id: platform.id,
    label: platform.tabLabel,
    live: platform.live,
    note: `Top 5 · ${platform.live ? "Live" : "Curated"}`,
    trends: platform.trends,
    footnote: frontPageFootnote(platform),
  }));
}

export type PlatformMatch = {
  id: PlatformId;
  trends: Trend[];
};

/** Tab payload for a Topic Brief: each platform's matching trends. */
export function buildTopicTabs(
  platforms: PlatformTrends[],
  matches: PlatformMatch[],
  query: string,
): TrendingTabData[] {
  return platforms.map((platform) => {
    const trends =
      matches.find((match) => match.id === platform.id)?.trends ?? [];
    const state = platform.live ? "Live" : "Curated";
    const note =
      trends.length > 0
        ? `${trends.length} ${trends.length === 1 ? "match" : "matches"} · ${state}`
        : "No match";
    const footnote = platform.live
      ? `Matched against live ${platform.label} trends by name — not a keyword ranking.`
      : `Matched by topic tags on the curated ${platform.label} list — not a keyword ranking.`;

    return {
      id: platform.id,
      label: platform.tabLabel,
      live: platform.live,
      note,
      trends,
      emptyMessage: `No ${
        platform.live ? "live" : "curated"
      } ${platform.label} trends match “${query}” right now — try another platform or topic.`,
      footnote,
    };
  });
}
