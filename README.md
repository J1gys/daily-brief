# Daily Brief

A personal newspaper front page for a marketing desk in Manila — three columns, five items each:

- **Global** — top 5 world headlines
- **Philippines** — top 5 local headlines
- **Trending PH** — top 5 trends with platform tabs for **TikTok, YouTube, IG Reels, X (Twitter) and Facebook** (TikTok first by default). X is live via GetDayTrends; the other four are curated PH lists. No API keys, cookies, or paid services required.

Built with Next.js 16 (App Router + Cache Components), Tailwind CSS v4, and `next/font` (Playfair Display + Inter).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

To publish the site, see [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step Vercel and Render guides.

## Data sources

- **Global RSS:** BBC World, NYT World, Al Jazeera, NPR World
- **Philippines RSS:** Inquirer, Rappler, Philstar, GMA News, ABS-CBN News
- **Trending PH (five platform tabs):**
  - **X (Twitter)** — live PH trends from the free [GetDayTrends](https://getdaytrends.com/philippines/) public table; falls back to curated if unreachable.
  - **TikTok, YouTube, IG Reels, Facebook** — curated PH lists in `lib/curated-trends.ts`.
- **Topic Brief (`/topic?q=…`):** searches Google News RSS for the topic (US edition for Global, PH edition for Philippines, last 30 days) and matches trends on every platform tab by name/topic tags.
- **Example searches:** generated hourly by `lib/suggestions.ts` from (1) names recurring across today's Global + Philippines headlines, (2) Google Trends PH daily searches, and (3) TikTok PH topics rotated daily. They fill the search placeholder and the clickable "Try" chips on `/topic`.

Feed URLs live in `lib/sources.ts`.

`lib/feeds.ts` fetches every feed in parallel, parses RSS and Atom, decodes HTML entities, dedupes titles, and picks five stories: the newest from each outlet first (source variety), then the newest remaining. Relative times and the masthead date use `Asia/Manila`. Results are cached for 15 minutes (`stale: 300, revalidate: 900, expire: 3600`). If a feed fails it is skipped; if every feed in a section fails, the section shows an "unavailable" note.

### Trending tabs: live vs curated

`lib/platforms.ts` assembles the five platform lists (`getPlatformTrends`, cached hourly so live X stays fresh) and labels each one. `components/TrendingTabs.tsx` renders them as an accessible tablist — all five lists ship in the initial payload, so switching tabs is instant and needs no request. Each tab shows a `Top 5 · Live` or `Top 5 · Curated` note and a footnote explaining its provenance.

- **X:** `lib/x-trends.ts` fetches and parses the GetDayTrends Philippines table (top 5 rows with tweet counts when present). If the fetch fails, the curated X list is shown and labelled `Curated`.
- **TikTok, YouTube, IG Reels, Facebook:** always curated. No external trend APIs are called; the lists live in `lib/curated-trends.ts` and are labelled `Curated` with a "refreshed weekly" note.

The footer and masthead badge reflect the current mix: `X live` when GetDayTrends responds, with the other four listed as curated.

### Dark mode

The top strip on both the front page and Topic Brief has a **Dark / Light** toggle. It switches the palette by toggling the `dark` class on `<html>` and saving the choice in `localStorage` (`daily-brief-theme`). Palette tokens live in `app/globals.css` (`:root` for the light paper edition, `.dark` for the warm-charcoal night edition). `lib/theme.ts` supplies a tiny init script loaded through `next/script` with `strategy="beforeInteractive"`, so the saved theme is applied before first paint with no flash. On a first visit with no saved choice, the page follows the system `prefers-color-scheme`.

## Editing

- **Feeds:** add or remove entries in `lib/sources.ts`.
- **Dark palette:** edit the colour tokens under `:root` and `.dark` in `app/globals.css`.
- **Curated trend lists:** edit the five entries per platform in `lib/curated-trends.ts`, strongest first. Metrics there are illustrative. Each entry's `topics` array powers Topic Brief matching on every tab and the daily TikTok examples on `/topic`.
- **Platform order, labels, cache, footnotes:** `lib/platforms.ts` (tab order lives in `getPlatformTrends`).
- **Topic search:** the form posts `GET /topic?q=…`; results live in `app/topic/page.tsx` (Suspense shell) and `components/TopicBrief.tsx`, with the data layer in `lib/topic.ts` (cached per query for 30 minutes).
- **Masthead / tagline / volume:** `lib/edition.ts`.

## Layout

```
app/                 page.tsx, topic/page.tsx, layout.tsx, globals.css
components/          Masthead, Section, HeadlineCard, TrendCard, TrendingTabs, Footer,
                     EmptyHeadlines, TopicSearch, TopicBrief, BackToFrontPage,
                     TopStrip, ThemeToggle
lib/
  edition.ts         paper name, kicker, tagline
  types.ts           Story, Trend, PlatformTrends, TrendingTabData
  theme.ts           theme storage key + pre-paint init script
  sources.ts         feed configuration
  rss.ts             shared RSS/Atom fetch + parse + relative time
  feeds.ts           cached front-page aggregation
  x-trends.ts        GetDayTrends parser/fetch for live X PH trends
  curated-trends.ts  hand-editable curated lists for TikTok, YouTube, IG Reels,
                     X and Facebook (with topic tags)
  platforms.ts       hourly assembly of the five platform tabs + topic matches
  topic.ts           cached Topic Brief search + trend matching
  suggestions.ts     dynamic example searches (headlines + Trends PH + TikTok tags)
```
