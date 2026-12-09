"use client"
import Input from "./components/Input"
import MovieRecommended from "./components/MovieRecommended"
import Header from "./components/Header"
import { useState } from "react"
import axios from "axios"
export default function Home() {
  const [inputTitle, setInputTitle] = useState("")
  const [results, setResults] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const API_URL = process.env.NEXT_PUBLIC_API_URL
  const handleSearch = async () => {
    if (!inputTitle.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API_URL}/recommendation`, {
        params:{title : inputTitle},
      });

      setResults(response.data.recommendations || []);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || err.message);
      } else {
        setError("Unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };
  
  return (
  <div className="flex min-h-screen flex-1 flex-col items-center justify-start gap-4 bg-zinc-50 px-4 font-sans dark:bg-zinc-950">
    <Header />
    <div className="flex w-full max-w-xl items-center gap-3">
      <div className="flex-1">
        <Input inputTitle={inputTitle} onTitleChange={setInputTitle} />
      </div>
      <button
        type="button"
        onClick={handleSearch}
        disabled={loading}
        className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {loading ? "Searching..." : "Search"}
      </button>
    </div>
    {/* Error message */}
      {error && (
        <div className="w-full max-w-xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Recommendations list */}
      {!loading && <MovieRecommended results={results} />}
  </div>
)
}
