type TopicSearchProps = {
  defaultValue?: string;
  compact?: boolean;
  /** Dynamic example topics used in the placeholder. */
  suggestions?: string[];
};

/**
 * Plain GET form — no client JS. Submits to /topic?q=…
 * Used on the front page masthead and on the Topic Brief page itself.
 */
export function TopicSearch({
  defaultValue,
  compact = false,
  suggestions = [],
}: TopicSearchProps) {
  const inputId = compact ? "topic-search-page" : "topic-search-front";
  const examples = suggestions.slice(0, 2).join(", ");
  const placeholder = examples
    ? `Search a topic — ${examples}…`
    : "Search a topic…";

  return (
    <form
      action="/topic"
      method="get"
      role="search"
      className={`mx-auto flex w-full items-center gap-3 ${
        compact ? "max-w-xl" : "max-w-md"
      }`}
    >
      <label htmlFor={inputId} className="sr-only">
        Search a topic
      </label>
      <div className="flex min-w-0 flex-1 items-center gap-2 border-b border-ink/30 pb-1 transition-colors focus-within:border-accent">
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="size-4 shrink-0 text-accent"
        >
          <circle cx="8.5" cy="8.5" r="5.25" />
          <path d="M12.6 12.6L17 17" />
        </svg>
        <input
          id={inputId}
          name="q"
          type="search"
          required
          maxLength={60}
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="w-full min-w-0 bg-transparent font-serif text-sm text-ink placeholder:italic placeholder:text-muted focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="shrink-0 border border-accent bg-accent px-3 py-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-paper transition-colors hover:border-ink hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Search
      </button>
    </form>
  );
}
