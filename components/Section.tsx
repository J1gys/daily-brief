import type { ReactNode } from "react";

type SectionProps = {
  label: string;
  note: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export function Section({
  label,
  note,
  children,
  footer,
  className = "",
}: SectionProps) {
  return (
    <section className={`py-6 md:py-7 ${className}`}>
      <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink pb-2">
        <h2 className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.24em]">
          <span aria-hidden className="inline-block size-[7px] bg-accent" />
          {label}
        </h2>
        <span className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-muted">
          {note}
        </span>
      </div>
      <ol className="mt-4">{children}</ol>
      {footer}
    </section>
  );
}
