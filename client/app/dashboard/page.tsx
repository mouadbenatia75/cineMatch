"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";

interface TopMovie {
  title: string;
  avg_rating: number;
  rating_count: number;
}

interface GenreStat {
  genre: string;
  count: number;
}

interface DatasetStats {
  totalMovies: number;
  totalRatings: number;
  totalUsers: number;
  globalAvgRating: number;
  topGenres: GenreStat[];
  ratingBuckets: Record<string, number>;
}

const SAMPLE_TITLES = [
  "Toy Story (1995)",
  "Sudden Death (1995)",
  "Jurassic Park (1993)",
  "Forrest Gump (1994)",
];

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function DashboardPage() {
  const router = useRouter();
  const [topMovies, setTopMovies] = useState<TopMovie[]>([]);
  const [stats, setStats] = useState<DatasetStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [topRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/top-five`),
        axios.get(`${API_URL}/stats`),
      ]);

      setTopMovies(topRes.data.top_five || []);
      setStats(statsRes.data || null);
    } catch (err) {
      console.error("Dashboard load error:", err);
      setError("Could not load dashboard statistics from the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const topAvg =
    topMovies.length > 0
      ? (
          topMovies.reduce((acc, item) => acc + item.avg_rating, 0) /
          topMovies.length
        ).toFixed(2)
      : "—";

  const maxGenreCount = stats?.topGenres?.length
    ? Math.max(...stats.topGenres.map((g) => g.count))
    : 1;

  const totalBucketCount = stats?.ratingBuckets
    ? Object.values(stats.ratingBuckets).reduce((a, b) => a + b, 0) || 1
    : 1;

  return (
    <div className="flex min-h-screen flex-1 flex-col items-center justify-start gap-8 bg-zinc-50 px-4 pt-10 pb-16 font-sans dark:bg-zinc-950">
      <div className="w-full max-w-4xl space-y-8">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Dashboard
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Dataset analytics processed in Python, top-rated highlights, and quick picks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadDashboardData}
              disabled={loading}
              className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {loading ? "Refreshing..." : "Refresh Stats"}
            </button>
            <Link
              href="/top-rated"
              className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Full Top 5 View
            </Link>
            <Link
              href="/"
              className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Recommender Search
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Primary KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total Movies
            </p>
            <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-amber-400">
              {loading ? "..." : stats?.totalMovies.toLocaleString() ?? "—"}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Catalog entries in dataset
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total Ratings
            </p>
            <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-amber-400">
              {loading ? "..." : stats?.totalRatings.toLocaleString() ?? "—"}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Across {stats?.totalUsers.toLocaleString() ?? "—"} users
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Global Avg Rating
            </p>
            <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-amber-400">
              {loading ? "..." : stats ? `★ ${stats.globalAvgRating}` : "—"}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Dataset-wide mean score
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Top 5 Avg Score
            </p>
            <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-amber-400">
              {loading ? "..." : topAvg}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Top-ranked qualified titles
            </p>
          </div>
        </div>

        {/* Genres & Rating Distribution */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Most Common Genres
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Movie count by genre tag
            </p>

            <div className="mt-4 space-y-3">
              {stats?.topGenres.map((item) => {
                const widthPct = Math.max(
                  8,
                  Math.round((item.count / maxGenreCount) * 100)
                );
                return (
                  <div key={item.genre} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        {item.genre}
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {item.count.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-zinc-900 dark:bg-amber-400"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Rating Distribution
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Share of ratings across score ranges
            </p>

            <div className="mt-4 space-y-3">
              {stats?.ratingBuckets &&
                Object.entries(stats.ratingBuckets).map(([range, count]) => {
                  const pct = ((count / totalBucketCount) * 100).toFixed(1);
                  return (
                    <div key={range} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-zinc-800 dark:text-zinc-200">
                          {range} ★
                        </span>
                        <span className="text-zinc-500 dark:text-zinc-400">
                          {pct}% ({count.toLocaleString()})
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-amber-500"
                          style={{ width: `${Math.max(3, Number(pct))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Top Rated Preview */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Top Rated Preview
            </h2>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              Live from /top-five
            </span>
          </div>

          {!loading && topMovies.length > 0 && (
            <ul className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
              {topMovies.map((movie, idx) => (
                <li
                  key={`${movie.title}-${idx}`}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-xs font-bold text-zinc-800 dark:bg-zinc-800 dark:text-amber-400">
                      {idx + 1}
                    </span>
                    <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {movie.title}
                    </span>
                  </div>

                  <div className="ml-4 flex shrink-0 items-center gap-3 text-xs">
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                      ★ {movie.avg_rating}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {movie.rating_count} ratings
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick Test Titles */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Quick Search Titles
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Click a title to open the recommender prefilled with that movie.
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {SAMPLE_TITLES.map((title) => (
              <button
                key={title}
                type="button"
                onClick={() =>
                  router.push(`/?title=${encodeURIComponent(title)}`)
                }
                className="rounded-xl border border-zinc-200 bg-zinc-100/80 px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-200/70 dark:border-zinc-700/80 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                {title}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}