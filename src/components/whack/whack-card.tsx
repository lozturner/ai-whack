"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TierBadge } from "./tier-badge";
import { ArrowBigUp, ArrowBigDown, Star, MessageSquare } from "lucide-react";
import { AI_MODELS } from "@/lib/scoring";
import { formatDistanceToNow } from "date-fns";

interface WhackCardProps {
  whack: {
    id: string;
    promptWords: string;
    wordCount: number;
    aiModel: string;
    communityScore: number;
    comprehensiveRating: number;
    ratingCount: number;
    wacScore: number;
    createdAt: string;
    user: {
      name: string | null;
      username: string | null;
      image: string | null;
    };
  };
  index?: number;
}

export function WhackCard({ whack, index = 0 }: WhackCardProps) {
  const model = AI_MODELS.find((m) => m.id === whack.aiModel);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link href={`/whack/${whack.id}`}>
        <div className="group relative rounded-xl border border-white/10 bg-[#1A1A2E] p-5 transition-all duration-200 hover:scale-[1.02] hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/5">
          {/* Header: badge + model */}
          <div className="mb-3 flex items-center justify-between">
            <TierBadge wordCount={whack.wordCount} />
            <span className="text-xs text-slate-500">
              {model?.name || whack.aiModel}
            </span>
          </div>

          {/* Prompt words - the star of the show */}
          <p className="mb-4 font-mono text-lg font-semibold text-white leading-snug">
            &ldquo;{whack.promptWords}&rdquo;
          </p>

          {/* Stats row */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-3">
              {/* Votes */}
              <div className="flex items-center gap-0.5 text-slate-400">
                <ArrowBigUp size={16} className={whack.communityScore > 0 ? "text-green-400" : ""} />
                <span className={whack.communityScore > 0 ? "text-green-400 font-medium" : ""}>
                  {whack.communityScore}
                </span>
                <ArrowBigDown size={16} />
              </div>

              {/* Rating */}
              {whack.ratingCount > 0 && (
                <div className="flex items-center gap-1 text-amber-400">
                  <Star size={14} fill="currentColor" />
                  <span className="text-xs">{whack.comprehensiveRating.toFixed(1)}</span>
                </div>
              )}

              {/* WAC Score */}
              <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-xs font-medium text-indigo-300">
                {whack.wacScore.toFixed(0)} pts
              </span>
            </div>

            {/* User + time */}
            <div className="flex items-center gap-2">
              <Avatar className="h-5 w-5">
                <AvatarImage src={whack.user.image || ""} />
                <AvatarFallback className="bg-slate-700 text-[10px]">
                  {whack.user.name?.[0]?.toUpperCase() || "?"}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-slate-500">
                {formatDistanceToNow(new Date(whack.createdAt), { addSuffix: true })}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
