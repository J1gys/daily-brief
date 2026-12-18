import type { Trend, TrendKind } from "@/lib/types";

const kindLabel: Record<TrendKind, string> = {
  hashtag: "Hashtag",
  sound: "Sound",
  creator: "Creator",
  topic: "Topic",
};

const toneStyles = {
  up: "text-accent",
  down: "text-muted",
  new: "text-ink-soft",
} as const;

const toneMarks = {
  up: "▲",
  down: "▼",
  new: "•",
} as const;

type TrendCardProps = {
  trend: Trend;
  rank: number;
  lead?: boolean;
};

export function TrendCard({ trend, rank, lead = false }: TrendCardProps) {
  return (
    <li className="border-b border-ink/10 py-3 first:pt-0 last:border-b-0 last:pb-0">
      <div className="flex gap-3">
        <span className="w-4 shrink-0 pt-0.5 font-serif text-sm font-bold text-accent">
          {rank}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span
              title={trend.name}
              className={
                lead
                  ? "truncate font-serif text-[1.4rem] font-bold leading-[1.15] tracking-[-0.01em]"
                  : "truncate font-serif text-[1.06rem] font-semibold leading-[1.25]"
              }
            >
              {trend.name}
            </span>
            {trend.change && (
              <span
                className={`shrink-0 text-[0.62rem] font-bold tracking-[0.08em] ${toneStyles[trend.change.tone]}`}
              >
                {toneMarks[trend.change.tone]} {trend.change.text}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted">
            {kindLabel[trend.kind]}
            <span className="px-1.5 text-ink/25">·</span>
            {trend.metric}
          </p>
        </div>
      </div>
    </li>
  );
}
