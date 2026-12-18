import { TopicSearch } from "@/components/TopicSearch";
import { TopStrip } from "@/components/TopStrip";
import { edition } from "@/lib/edition";

type MastheadProps = {
  date: string;
  updated: string;
  badge: string;
  suggestions: string[];
};

export function Masthead({ date, updated, badge, suggestions }: MastheadProps) {
  return (
    <header>
      <TopStrip />

      <div className="py-8 text-center sm:py-10">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.42em] text-accent">
          {edition.kicker}
        </p>
        <h1 className="mt-2 font-serif text-[3.5rem] font-black leading-[0.9] tracking-[-0.035em] sm:text-7xl lg:text-[5.4rem]">
          {edition.name}
        </h1>

        <div className="mx-auto mt-5 flex max-w-md items-center gap-4">
          <span aria-hidden className="h-px flex-1 bg-ink/25" />
          <p className="whitespace-nowrap font-serif text-xl font-medium tracking-[0.01em] sm:text-2xl">
            {date}
          </p>
          <span aria-hidden className="h-px flex-1 bg-ink/25" />
        </div>

        <p className="mx-auto mt-3 max-w-xl text-balance font-serif text-sm italic leading-relaxed text-ink-soft sm:text-[0.95rem]">
          {edition.tagline}
        </p>

        <div className="mt-5">
          <TopicSearch suggestions={suggestions} />
        </div>
      </div>

      <div className="border-t-2 border-ink" />
      <div className="mt-[3px] border-t border-ink" />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-muted">
        <span>{edition.sections}</span>
        <span className="flex items-center gap-2">
          <span>Updated {updated}</span>
          <span className="border border-accent/60 px-1.5 py-0.5 text-accent">
            {badge}
          </span>
        </span>
      </div>
    </header>
  );
}
