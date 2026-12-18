import type { Story } from "@/lib/types";

type HeadlineCardProps = {
  story: Story;
  rank: number;
  lead?: boolean;
};

export function HeadlineCard({
  story,
  rank,
  lead = false,
}: HeadlineCardProps) {
  return (
    <li className="border-b border-ink/10 py-3 first:pt-0 last:border-b-0 last:pb-0">
      <a
        href={story.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex gap-3"
      >
        <span className="w-4 shrink-0 pt-0.5 font-serif text-sm font-bold text-accent">
          {rank}
        </span>
        <span className="min-w-0">
          <span
            className={
              lead
                ? "block text-balance font-serif text-[1.4rem] font-bold leading-[1.15] tracking-[-0.01em] transition-colors group-hover:text-accent"
                : "block text-balance font-serif text-[1.06rem] font-semibold leading-[1.25] transition-colors group-hover:text-accent"
            }
          >
            {story.title}
          </span>
          <span className="mt-1.5 block text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted">
            {story.source}
            <span className="px-1.5 text-ink/25">·</span>
            {story.timeAgo}
          </span>
        </span>
      </a>
    </li>
  );
}
