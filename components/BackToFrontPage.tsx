import Link from "next/link";

/** Primary way back from a Topic Brief to today's front page. */
export function BackToFrontPage() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 border border-accent bg-accent px-4 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-paper transition-colors hover:border-ink hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5 shrink-0"
      >
        <path d="M11.5 4.5 6 10l5.5 5.5M6.5 10H16" />
      </svg>
      Back to today&rsquo;s front page
    </Link>
  );
}
