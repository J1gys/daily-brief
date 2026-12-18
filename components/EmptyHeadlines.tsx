import type { ReactNode } from "react";

type EmptyHeadlinesProps = {
  children?: ReactNode;
};

export function EmptyHeadlines({ children }: EmptyHeadlinesProps) {
  return (
    <li className="py-3 font-serif text-sm italic leading-relaxed text-muted">
      {children ??
        "Live headlines are unavailable right now. The brief will retry on the next refresh."}
    </li>
  );
}
