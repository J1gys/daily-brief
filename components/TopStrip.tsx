import { ThemeToggle } from "@/components/ThemeToggle";
import { edition } from "@/lib/edition";

/** Thin rule above the masthead with volume, city and the theme toggle. */
export function TopStrip() {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink/25 py-2 text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-ink-soft">
      <span>{edition.volume}</span>
      <span className="flex items-center gap-3">
        <span>{edition.city}</span>
        <ThemeToggle />
      </span>
    </div>
  );
}
