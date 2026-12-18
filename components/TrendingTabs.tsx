"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { TrendCard } from "./TrendCard";
import type { TrendingTabData } from "@/lib/types";

type TrendingTabsProps = {
  tabs: TrendingTabData[];
  heading?: string;
  className?: string;
};

/**
 * Trending column with platform tabs (TikTok, YouTube, IG Reels, X,
 * Facebook). All platforms' top 5 arrive as props, so switching tabs is
 * instant and needs no extra request.
 */
export function TrendingTabs({
  tabs,
  heading = "Trending PH",
  className = "",
}: TrendingTabsProps) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];

  if (!active) return null;

  const move = (index: number) => {
    const next = (index + tabs.length) % tabs.length;
    setActiveId(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      move(index + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      move(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      move(0);
    } else if (event.key === "End") {
      event.preventDefault();
      move(tabs.length - 1);
    }
  };

  return (
    <section className={`py-6 md:py-7 ${className}`}>
      <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink pb-2">
        <h2 className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.24em]">
          <span aria-hidden className="inline-block size-[7px] bg-accent" />
          {heading}
        </h2>
        <span className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-muted">
          {active.note}
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Trending platforms"
        className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ink/10 pb-2"
      >
        {tabs.map((tab, index) => {
          const selected = tab.id === active.id;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`trend-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`trend-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`relative pb-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                selected ? "text-accent" : "text-muted hover:text-ink"
              }`}
            >
              {tab.label}
              {selected && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 -bottom-[9px] h-[2px] bg-accent"
                />
              )}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => {
        const selected = tab.id === active.id;
        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={`trend-panel-${tab.id}`}
            aria-labelledby={`trend-tab-${tab.id}`}
            hidden={!selected}
            tabIndex={0}
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ol className="mt-4">
              {tab.trends.length > 0 ? (
                tab.trends.map((trend, index) => (
                  <TrendCard
                    key={`${tab.id}-${trend.name}`}
                    trend={trend}
                    rank={index + 1}
                    lead={index === 0}
                  />
                ))
              ) : (
                <li className="py-3 font-serif text-sm italic leading-relaxed text-muted">
                  {tab.emptyMessage ??
                    "No trends available for this platform right now."}
                </li>
              )}
            </ol>
            <p className="mt-5 border-t border-ink/10 pt-3 font-serif text-[0.8rem] italic leading-relaxed text-muted">
              {tab.footnote}
            </p>
          </div>
        );
      })}
    </section>
  );
}
