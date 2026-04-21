"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowBigUp, ArrowBigDown } from "lucide-react";
import { useSession } from "next-auth/react";

interface VoteButtonsProps {
  whackId: string;
  initialScore: number;
  vertical?: boolean;
}

export function VoteButtons({ whackId, initialScore, vertical }: VoteButtonsProps) {
  const { data: session } = useSession();
  const [score, setScore] = useState(initialScore);
  const [userVote, setUserVote] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const vote = async (value: 1 | -1) => {
    if (!session?.user || loading) return;
    setLoading(true);

    const prev = { score, userVote };
    // Optimistic
    if (userVote === value) {
      setScore(score - value);
      setUserVote(0);
    } else {
      setScore(score - userVote + value);
      setUserVote(value);
    }

    try {
      const res = await fetch(`/api/whacks/${whackId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (!res.ok) {
        setScore(prev.score);
        setUserVote(prev.userVote);
      } else {
        const data = await res.json();
        setScore(data.communityScore);
      }
    } catch {
      setScore(prev.score);
      setUserVote(prev.userVote);
    }
    setLoading(false);
  };

  return (
    <div className={`flex items-center gap-1 ${vertical ? "flex-col" : ""}`}>
      <motion.button
        whileTap={{ scale: 1.3 }}
        onClick={() => vote(1)}
        className={`rounded-lg p-1 transition-colors ${
          userVote === 1
            ? "bg-green-500/20 text-green-400"
            : "text-slate-500 hover:bg-white/5 hover:text-green-400"
        }`}
        disabled={!session?.user}
      >
        <ArrowBigUp size={24} fill={userVote === 1 ? "currentColor" : "none"} />
      </motion.button>

      <span className={`min-w-[2ch] text-center font-mono text-lg font-bold ${
        score > 0 ? "text-green-400" : score < 0 ? "text-red-400" : "text-slate-400"
      }`}>
        {score}
      </span>

      <motion.button
        whileTap={{ scale: 1.3 }}
        onClick={() => vote(-1)}
        className={`rounded-lg p-1 transition-colors ${
          userVote === -1
            ? "bg-red-500/20 text-red-400"
            : "text-slate-500 hover:bg-white/5 hover:text-red-400"
        }`}
        disabled={!session?.user}
      >
        <ArrowBigDown size={24} fill={userVote === -1 ? "currentColor" : "none"} />
      </motion.button>
    </div>
  );
}
