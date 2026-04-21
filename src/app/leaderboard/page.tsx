"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TierBadge } from "@/components/whack/tier-badge";
import { AI_MODELS } from "@/lib/scoring";
import { Trophy, Medal, Award } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function LeaderboardPage() {
  const [whacks, setWhacks] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ sort: "score", limit: "50" });
    if (filter !== "all" && filter !== "week") {
      params.set("wordCount", filter);
    }

    fetch(`/api/whacks?${params}`)
      .then((r) => r.json())
      .then((d) => {
        let list = d.whacks || [];
        if (filter === "week") {
          const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          list = list.filter((w: any) => new Date(w.createdAt) >= weekAgo);
        }
        setWhacks(list);
      })
      .finally(() => setLoading(false));
  }, [filter]);

  const top3 = whacks.slice(0, 3);
  const rest = whacks.slice(3);
  const podiumIcons = [Trophy, Medal, Award];
  const podiumColours = ["text-amber-400", "text-slate-300", "text-amber-700"];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="mb-2 font-[family-name:var(--font-heading)] text-3xl font-bold text-white">
          Leaderboard
        </h1>
        <p className="mb-8 text-slate-400">The greatest whacks of all time</p>

        {/* Filter tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {[
            { value: "all", label: "All Time" },
            { value: "week", label: "This Week" },
            { value: "2", label: "2 Words" },
            { value: "3", label: "3 Words" },
            { value: "4", label: "4 Words" },
            { value: "5", label: "5 Words" },
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                filter === value
                  ? "bg-indigo-600 text-white"
                  : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl border border-white/5 bg-[#1A1A2E]" />
            ))}
          </div>
        ) : whacks.length === 0 ? (
          <div className="flex min-h-[30vh] flex-col items-center justify-center text-slate-500">
            <Trophy size={48} className="mb-4 opacity-20" />
            <p>No whacks yet. Be the first legend!</p>
          </div>
        ) : (
          <>
            {/* Hall of Fame - Top 3 Podium */}
            {top3.length > 0 && (
              <div className="mb-12 grid gap-4 sm:grid-cols-3">
                {top3.map((whack: any, i: number) => {
                  const Icon = podiumIcons[i];
                  return (
                    <motion.div
                      key={whack.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.15 }}
                    >
                      <Link href={`/whack/${whack.id}`}>
                        <div className={`relative rounded-xl border bg-[#1A1A2E] p-5 transition-all hover:scale-[1.02] ${
                          i === 0
                            ? "border-amber-500/30 legendary-glow"
                            : i === 1
                            ? "border-slate-400/20"
                            : "border-amber-700/20"
                        }`}>
                          <div className="mb-3 flex items-center justify-between">
                            <Icon size={28} className={podiumColours[i]} />
                            <span className="text-2xl font-bold text-white/20">#{i + 1}</span>
                          </div>
                          <p className="mb-2 font-mono text-lg font-bold text-white">
                            &ldquo;{whack.promptWords}&rdquo;
                          </p>
                          <div className="flex items-center justify-between">
                            <TierBadge wordCount={whack.wordCount} />
                            <span className="font-mono text-sm text-indigo-300">
                              {whack.wacScore.toFixed(0)} pts
                            </span>
                          </div>
                          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                            <Avatar className="h-4 w-4">
                              <AvatarImage src={whack.user.image || ""} />
                              <AvatarFallback className="bg-slate-700 text-[8px]">
                                {whack.user.name?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            {whack.user.name || "Anonymous"}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Rest of the table */}
            {rest.length > 0 && (
              <div className="space-y-2">
                {rest.map((whack: any, i: number) => (
                  <motion.div
                    key={whack.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Link href={`/whack/${whack.id}`}>
                      <div className="flex items-center gap-4 rounded-xl border border-white/5 bg-[#1A1A2E] px-5 py-3 transition-colors hover:border-indigo-500/20 hover:bg-[#1A1A2E]/80">
                        <span className="w-8 text-right font-mono text-sm text-slate-600">
                          #{i + 4}
                        </span>
                        <div className="flex-1">
                          <span className="font-mono text-white">
                            &ldquo;{whack.promptWords}&rdquo;
                          </span>
                        </div>
                        <TierBadge wordCount={whack.wordCount} />
                        <span className="text-xs text-slate-500">
                          {AI_MODELS.find((m) => m.id === whack.aiModel)?.name || whack.aiModel}
                        </span>
                        <span className="font-mono text-sm text-indigo-300">
                          {whack.wacScore.toFixed(0)}
                        </span>
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={whack.user.image || ""} />
                          <AvatarFallback className="bg-slate-700 text-[10px]">
                            {whack.user.name?.[0]}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
