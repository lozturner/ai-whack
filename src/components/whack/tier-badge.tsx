"use client";

import { getTier } from "@/lib/scoring";
import { motion } from "framer-motion";

export function TierBadge({ wordCount }: { wordCount: number }) {
  const tier = getTier(wordCount);
  const isLegendary = tier.name === "LEGENDARY";

  return (
    <motion.span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider"
      style={{
        color: tier.colour,
        backgroundColor: tier.bgColour,
        boxShadow: tier.glow,
      }}
      animate={isLegendary ? { boxShadow: [tier.glow, "0 0 30px rgba(245, 158, 11, 0.8)", tier.glow] } : {}}
      transition={isLegendary ? { duration: 2, repeat: Infinity } : {}}
    >
      {tier.name}
      <span className="text-[10px] opacity-70">{wordCount}w</span>
    </motion.span>
  );
}
