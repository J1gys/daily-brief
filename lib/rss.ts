import { XMLParser } from "fast-xml-parser";

export type FeedItem = {
  title: string;
  link: string;
  source: string;
  publishedAt: number | null;
};

type XmlNode = Record<string, unknown>;

const FEED_TIMEOUT_MS = 8000;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
  parseTagValue: false,
});

function node(value: unknown): XmlNode | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as XmlNode)
    : null;
}

function asArray(value: unknown): unknown[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function textOf(value: unknown): string | null {
  if (typeof value === "string") return value.trim() || null;
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) {
    for (const entry of value) {
      const text = textOf(entry);
      if (text) return text;
    }
    return null;
  }

  const obj = node(value);
  if (!obj) return null;
  if ("#text" in obj) return textOf(obj["#text"]);
  if ("#cdata" in obj) return textOf(obj["#cdata"]);
  return null;
}

function linkOf(value: unknown): string | null {
  if (typeof value === "string") return decodeEntities(value.trim()) || null;
  if (Array.isArray(value)) {
    for (const entry of value) {
      const candidate = node(entry);
      if (candidate?.["@_rel"] === "self") continue;
      const href = linkOf(entry);
      if (href) return href;
    }
    return null;
  }

  const obj = node(value);
  if (!obj) return null;
  const href = obj["@_href"];
  if (typeof href === "string") return decodeEntities(href.trim()) || null;
  if ("#text" in obj) return linkOf(obj["#text"]);
  return null;
}

function dateOf(entry: XmlNode): number | null {
  const candidates = [
    entry.pubDate,
    entry.published,
    entry.updated,
    entry["dc:date"],
  ];

  for (const candidate of candidates) {
    const raw = textOf(candidate);
    if (!raw) continue;
    const parsed = Date.parse(raw);
    if (!Number.isNaN(parsed)) return parsed;
  }

  return null;
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  hellip: "…",
  ldquo: "“",
  lsquo: "‘",
  lt: "<",
  mdash: "—",
  middot: "·",
  nbsp: " ",
  ndash: "–",
  quot: '"',
  rdquo: "”",
  rsquo: "’",
};

export function decodeEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (match, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    })
    .replace(/&#(\d+);/g, (match, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    })
    .replace(
      /&([a-z]+);/gi,
      (match, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? match,
    );
}

/** Pull text out of a node, strip tags, decode entities, collapse spaces. */
function cleanText(value: unknown): string | null {
  const raw = textOf(value);
  if (!raw) return null;
  const text = decodeEntities(raw.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
  return text || null;
}

/** Google News titles look like "Headline - Outlet"; drop the outlet. */
function stripSourceSuffix(title: string, source: string): string {
  const suffix = ` - ${source}`;
  if (
    title.length > suffix.length &&
    title.toLowerCase().endsWith(suffix.toLowerCase())
  ) {
    return title.slice(0, -suffix.length).trim() || title;
  }
  return title;
}

function parseFeed(xml: string, fallbackSource: string): FeedItem[] {
  let doc: XmlNode;
  try {
    doc = parser.parse(xml) as XmlNode;
  } catch {
    return [];
  }

  const rss = node(doc.rss);
  const channel = rss ? node(rss.channel) : null;
  const atom = node(doc.feed);
  const rawItems = channel
    ? asArray(channel.item)
    : atom
      ? asArray(atom.entry)
      : [];

  const items: FeedItem[] = [];

  for (const raw of rawItems) {
    const entry = node(raw);
    if (!entry) continue;

    const title = cleanText(entry.title);
    const link = linkOf(entry.link);
    if (!title || !link) continue;

    const source = cleanText(entry.source) ?? (fallbackSource || "News");

    items.push({
      title: stripSourceSuffix(title, source),
      link,
      source,
      publishedAt: dateOf(entry),
    });
  }

  return items;
}

/**
 * Fetch and parse any RSS 2.0 or Atom feed. `fallbackSource` is used when an
 * item has no `<source>` of its own (the direct publisher feeds).
 */
export async function fetchFeedItems(
  url: string,
  fallbackSource = "News",
): Promise<FeedItem[]> {
  try {
    const response = await fetch(url, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) DailyBrief/1.0",
        accept:
          "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
      signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
    });

    if (!response.ok) return [];
    return parseFeed(await response.text(), fallbackSource);
  } catch {
    return [];
  }
}

export function relativeTime(publishedAt: number, now: number): string {
  const minutes = Math.max(1, Math.round((now - publishedAt) / 60_000));
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  return `${Math.round(hours / 24)}d ago`;
}
