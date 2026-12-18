import type { Trend } from "./types";

/**
 * Hand-editable curated trend lists for the platform tabs.
 *
 * Refresh entries weekly, strongest first. Metrics are illustrative.
 * `topics` powers Topic Brief search matching and the dynamic example
 * searches: a query matches when a token appears in `name` or in one of
 * these tags. Keep tags lowercase and use the words people would actually
 * search for.
 *
 * Live coverage:
 *   - X (Twitter): live via GetDayTrends for the Philippines (free, no key).
 *   - TikTok, YouTube, Instagram Reels, Facebook: curated lists below.
 */

/** TikTok PH curated list. */
export const CURATED_TIKTOK_TRENDS: Trend[] = [
  {
    name: "#PaskoSaPinas",
    kind: "hashtag",
    metric: "4.8B views",
    change: { tone: "up", text: "+22%" },
    topics: ["pasko", "christmas", "holiday", "shopping", "promo", "deals"],
  },
  {
    name: "Kwentong Pasko",
    kind: "sound",
    metric: "1.2M videos",
    change: { tone: "up", text: "+9%" },
    topics: ["pasko", "christmas", "holiday", "storytelling", "content"],
  },
  {
    name: "#SimbangGabiEats",
    kind: "hashtag",
    metric: "380M views",
    change: { tone: "new", text: "NEW" },
    topics: ["pasko", "christmas", "food", "holiday", "recipes", "simbang gabi"],
  },
  {
    name: "@kuya.juan",
    kind: "creator",
    metric: "2.1M followers gained",
    change: { tone: "up", text: "+14%" },
    topics: ["creator", "influencer", "entertainment", "comedy", "content"],
  },
  {
    name: "#BudgetBeautyPH",
    kind: "hashtag",
    metric: "620M views",
    change: { tone: "down", text: "4%" },
    topics: ["beauty", "skincare", "makeup", "budget", "affordable", "philippines"],
  },
];

/** YouTube PH curated list. */
export const CURATED_YOUTUBE_TRENDS: Trend[] = [
  {
    name: "Pasko vlog season",
    kind: "topic",
    metric: "9.4M views",
    change: { tone: "up", text: "+18%" },
    topics: ["pasko", "vlog", "christmas", "holiday", "travel"],
  },
  {
    name: "OPM Christmas playlists",
    kind: "topic",
    metric: "5.1M views",
    change: { tone: "up", text: "+12%" },
    topics: ["opm", "music", "christmas", "playlist", "pasko"],
  },
  {
    name: "Simbang Gabi livestreams",
    kind: "topic",
    metric: "2.8M views",
    change: { tone: "up", text: "+15%" },
    topics: ["simbang gabi", "faith", "christmas", "livestream"],
  },
  {
    name: "12.12 haul reviews",
    kind: "topic",
    metric: "2.2M views",
    change: { tone: "down", text: "4%" },
    topics: ["shopping", "hauls", "deals", "12.12", "promo"],
  },
  {
    name: "AI tools explainers",
    kind: "topic",
    metric: "1.4M views",
    change: { tone: "new", text: "NEW" },
    topics: ["ai", "tools", "marketing", "tech"],
  },
];

/** Instagram Reels PH curated list — no public trend feed. */
export const CURATED_INSTAGRAM_TRENDS: Trend[] = [
  {
    name: "GRWM: holiday edition",
    kind: "topic",
    metric: "4.2M views",
    change: { tone: "up", text: "+24%" },
    topics: ["beauty", "makeup", "grwm", "holiday", "christmas"],
  },
  {
    name: "Noche Buena in 15 seconds",
    kind: "topic",
    metric: "3.1M views",
    change: { tone: "up", text: "+17%" },
    topics: ["food", "recipes", "noche buena", "christmas"],
  },
  {
    name: "OFW homecoming surprise",
    kind: "topic",
    metric: "2.7M views",
    change: { tone: "new", text: "NEW" },
    topics: ["ofw", "family", "homecoming", "travel"],
  },
  {
    name: "Small-business gift guide",
    kind: "topic",
    metric: "1.9M views",
    change: { tone: "up", text: "+11%" },
    topics: ["shopping", "gifts", "small business", "holiday"],
  },
  {
    name: "Manila café crawl",
    kind: "topic",
    metric: "1.2M views",
    change: { tone: "up", text: "+8%" },
    topics: ["food", "coffee", "manila", "lifestyle"],
  },
];

/** X (Twitter) PH fallback — normally live via GetDayTrends. */
export const CURATED_X_TRENDS: Trend[] = [
  {
    name: "#PaskoSaPinas",
    kind: "hashtag",
    metric: "48K posts",
    change: { tone: "up", text: "+32%" },
    topics: ["pasko", "christmas", "holiday", "shopping"],
  },
  {
    name: "Simbang Gabi",
    kind: "topic",
    metric: "22K posts",
    change: { tone: "up", text: "+21%" },
    topics: ["simbang gabi", "christmas", "faith"],
  },
  {
    name: "Gilas Pilipinas",
    kind: "topic",
    metric: "18K posts",
    change: { tone: "up", text: "+15%" },
    topics: ["sports", "basketball", "gilas"],
  },
  {
    name: "MMFF 2026",
    kind: "topic",
    metric: "15K posts",
    change: { tone: "new", text: "NEW" },
    topics: ["movies", "film", "entertainment", "mmff"],
  },
  {
    name: "#UAAPSeason",
    kind: "hashtag",
    metric: "12K posts",
    change: { tone: "down", text: "6%" },
    topics: ["sports", "basketball", "uaap"],
  },
];

/** Facebook PH curated list — no public trend feed. */
export const CURATED_FACEBOOK_TRENDS: Trend[] = [
  {
    name: "Simbang Gabi schedules",
    kind: "topic",
    metric: "2.3M posts",
    change: { tone: "up", text: "+26%" },
    topics: ["simbang gabi", "schedule", "christmas", "faith"],
  },
  {
    name: "Pasko gift guides",
    kind: "topic",
    metric: "1.8M posts",
    change: { tone: "up", text: "+19%" },
    topics: ["gifts", "shopping", "pasko", "christmas"],
  },
  {
    name: "Noche Buena recipes",
    kind: "topic",
    metric: "1.1M posts",
    change: { tone: "up", text: "+14%" },
    topics: ["food", "recipes", "noche buena", "christmas"],
  },
  {
    name: "12.12 deals",
    kind: "topic",
    metric: "940K posts",
    change: { tone: "new", text: "NEW" },
    topics: ["deals", "promo", "shopping", "12.12"],
  },
  {
    name: "OFW homecoming",
    kind: "topic",
    metric: "610K posts",
    change: { tone: "up", text: "+9%" },
    topics: ["ofw", "family", "homecoming", "travel"],
  },
];
