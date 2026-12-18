export type FeedSource = {
  name: string;
  url: string;
};

/**
 * Verified public RSS feeds. Add or remove sources here — the
 * aggregator dedupes across them and keeps the five newest stories.
 */
export const GLOBAL_FEEDS: FeedSource[] = [
  {
    name: "BBC World",
    url: "https://feeds.bbci.co.uk/news/world/rss.xml",
  },
  {
    name: "NYT World",
    url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
  },
  {
    name: "Al Jazeera",
    url: "https://www.aljazeera.com/xml/rss/all.xml",
  },
  {
    name: "NPR World",
    url: "https://feeds.npr.org/1004/rss.xml",
  },
];

export const LOCAL_FEEDS: FeedSource[] = [
  {
    name: "Inquirer",
    url: "https://www.inquirer.net/fullfeed",
  },
  {
    name: "Rappler",
    url: "https://www.rappler.com/feed/",
  },
  {
    name: "Philstar",
    url: "https://www.philstar.com/rss/headlines",
  },
  {
    name: "GMA News",
    url: "https://data.gmanetwork.com/gno/rss/news/feed.xml",
  },
  {
    name: "ABS-CBN News",
    url: "https://news.abs-cbn.com/feed",
  },
];
