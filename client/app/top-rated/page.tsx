"use client";

import Link from "next/link";
import axios from "axios";
import { useState, useEffect } from "react";

interface TopMovie {
  title: string;
  avg_rating: number;
  rating_count: number;
}

export default function TopRatedPage() {
  const [topFive, setTopFive] = useState<TopMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTopFive = async () => {
      try {
        setLoading(true);
        setError(null);
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const response = await axios.get(`${apiUrl}/top-five`);
        setTopFive(response.data.top_five || []);
      } catch (err) {
        console.error("Error fetching top five movies:", err);
        setError("Failed to load top-rated movies.");
      } finally {
        setLoading(false);
      }
    }

    fetchTopFive()
  }, [])

  return (
    <div className="flex min-h-screen flex-1 flex-col items-center justify-start gap-8 bg-zinc-50 px-4 pt-12 pb-16 font-sans dark:bg-zinc-950">
      <div className="w-full max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Top 5 Rated Movies
          </h1>
          <Link
            href="/"
            className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Back to Search
          </Link>
        </div>

        {loading && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Loading top-rated movies...
          </p>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && topFive.length === 0 && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No top-rated movies found.
          </p>
        )}

        <div className="space-y-4">
          {topFive.map((movie, index) => (
            <div
              key={`${movie.title}-${index}`}
              className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80"
            >
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                #{index + 1} {movie.title}
              </h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                Average Rating: {movie.avg_rating}
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                Rating Count: {movie.rating_count}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}