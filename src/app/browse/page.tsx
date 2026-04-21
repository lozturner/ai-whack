"use client";

import { useEffect, useState } from "react";
import { WhackCard } from "@/components/whack/whack-card";
import { AI_MODELS } from "@/lib/scoring";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";

export default function BrowsePage() {
  const [whacks, setWhacks] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [model, setModel] = useState("");
  const [wordCount, setWordCount] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), sort, limit: "18" });
    if (model) params.set("model", model);
    if (wordCount) params.set("wordCount", wordCount);

    fetch(`/api/whacks?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setWhacks(d.whacks || []);
        setTotal(d.total || 0);
      })
      .finally(() => setLoading(false));
  }, [page, sort, model, wordCount]);

  const totalPages = Math.ceil(total / 18);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="mb-2 font-[family-name:var(--font-heading)] text-3xl font-bold text-white">
          Browse Whacks
        </h1>
        <p className="mb-8 text-slate-400">
          {total} whack{total !== 1 ? "s" : ""} submitted so far
        </p>

        {/* Filters */}
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 text-sm text-slate-400">
            <SlidersHorizontal size={16} />
            Filters:
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="rounded-lg border border-white/10 bg-[#1A1A2E] px-3 py-1.5 text-sm text-white"
          >
            <option value="newest">Newest</option>
            <option value="score">Top Score</option>
            <option value="votes">Most Voted</option>
          </select>

          {/* Model filter */}
          <select
            value={model}
            onChange={(e) => { setModel(e.target.value); setPage(1); }}
            className="rounded-lg border border-white/10 bg-[#1A1A2E] px-3 py-1.5 text-sm text-white"
          >
            <option value="">All models</option>
            {AI_MODELS.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>

          {/* Word count filter */}
          <select
            value={wordCount}
            onChange={(e) => { setWordCount(e.target.value); setPage(1); }}
            className="rounded-lg border border-white/10 bg-[#1A1A2E] px-3 py-1.5 text-sm text-white"
          >
            <option value="">All word counts</option>
            <option value="2">2 words (Legendary)</option>
            <option value="3">3 words (Epic)</option>
            <option value="4">4 words (Rare)</option>
            <option value="5">5 words (Uncommon)</option>
          </select>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-xl border border-white/5 bg-[#1A1A2E]" />
            ))}
          </div>
        ) : whacks.length === 0 ? (
          <div className="flex min-h-[30vh] flex-col items-center justify-center text-slate-500">
            <p className="mb-2 text-lg">No whacks yet</p>
            <p className="text-sm">Be the first to submit one!</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {whacks.map((whack: any, i: number) => (
                <WhackCard key={whack.id} whack={whack} index={i} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="border-white/10 hover:bg-white/5"
                >
                  Previous
                </Button>
                <span className="px-4 text-sm text-slate-400">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="border-white/10 hover:bg-white/5"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
