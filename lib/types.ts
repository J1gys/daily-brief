export type Story = {
  title: string;
  source: string;
  url: string;
  timeAgo: string;
};

export type TrendKind = "hashtag" | "sound" | "creator" | "topic";

export type TrendChange = {
  tone: "up" | "down" | "new";
  text: string;
};

export type Trend = {
  name: string;
  kind: TrendKind;
  metric: string;
  change?: TrendChange;
  /** Topic tags used to match a search query, e.g. ["beauty", "skincare"]. */
  topics?: string[];
};

export type PlatformId =
  | "tiktok"
  | "youtube"
  | "instagram"
  | "x"
  | "facebook";

export type PlatformTrends = {
  id: PlatformId;
  /** Full platform name, e.g. "Instagram Reels". */
  label: string;
  /** Compact name used on the tab, e.g. "IG Reels". */
  tabLabel: string;
  trends: Trend[];
  live: boolean;
};

export type TrendingTabData = {
  id: PlatformId;
  label: string;
  /** Whether this platform's top 5 come from a live source (vs curated). */
  live: boolean;
  note: string;
  trends: Trend[];
  emptyMessage?: string;
  footnote: string;
};
