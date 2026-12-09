export default function MovieRecommended({ results }: { results: string[] }) {
  if (!results || results.length === 0) return null;

  // Splits "Toy Story 2 (1999)" into { title: "Toy Story 2", year: "1999" }
  const parseMovie = (raw: string) => {
    const match = raw.match(/^(.*?)\s*\((\d{4})\)$/);
    return match
      ? { title: match[1], year: match[2] }
      : { title: raw, year: null };
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Recommended For You
        </h2>
        <span className="text-xs text-zinc-500">{results.length} matches</span>
      </div>

      <ul className="flex flex-col gap-2.5">
        {results.map((movie, index) => {
          const { title, year } = parseMovie(movie);

          return (
            <li
              key={`${movie}-${index}`}
              className="group flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-3.5 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-500/50 hover:bg-zinc-900 hover:shadow-lg hover:shadow-amber-500/5"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-xs font-bold text-amber-400 transition-colors group-hover:bg-amber-500 group-hover:text-zinc-950">
                  {index + 1}
                </span>
                <span className="truncate font-medium text-zinc-100 group-hover:text-white">
                  {title}
                </span>
              </div>

              {year && (
                <span className="ml-3 shrink-0 rounded-full border border-zinc-700/80 bg-zinc-800/80 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                  {year}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}