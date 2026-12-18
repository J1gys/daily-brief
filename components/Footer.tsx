import { edition } from "@/lib/edition";

type FooterProps = {
  /** Compact labels of platforms whose trends are live right now. */
  liveLabels: string[];
};

const ALL_TRENDING = ["TikTok", "YouTube", "IG Reels", "X", "Facebook"];

function trendingNote(liveLabels: string[]): string {
  const live = ALL_TRENDING.filter((label) => liveLabels.includes(label));
  const curated = ALL_TRENDING.filter((label) => !liveLabels.includes(label));
  const parts: string[] = [];
  if (live.length > 0) parts.push(`${live.join(", ")} live`);
  if (curated.length > 0) parts.push(`${curated.join(", ")} curated`);
  return parts.join(" · ");
}

export function Footer({ liveLabels }: FooterProps) {
  return (
    <footer className="mt-2 border-t border-ink/20 pt-4">
      <div className="flex flex-col gap-2 text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-muted sm:flex-row sm:items-baseline sm:justify-between">
        <p>{edition.name} — a personal newspaper for a marketing desk.</p>
        <p className="text-muted/80">
          Sources: BBC · NYT · Al Jazeera · NPR · Inquirer · Rappler · Philstar
          · GMA · ABS-CBN · TikTok Creative Center · YouTube · GetDayTrends (X)
        </p>
      </div>
      <p className="mt-2 text-[0.55rem] uppercase tracking-[0.12em] text-muted/70">
        © 2026 {edition.name} · Global and Philippine headlines live via RSS ·
        Trending: {trendingNote(liveLabels)}
      </p>
    </footer>
  );
}
