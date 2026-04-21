"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { TierBadge } from "@/components/whack/tier-badge";
import { VoteButtons } from "@/components/whack/vote-buttons";
import { StarRating } from "@/components/whack/star-rating";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { AI_MODELS } from "@/lib/scoring";
import { formatDistanceToNow } from "date-fns";
import { Flag, Share2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function WhackDetailPage() {
  const { id } = useParams();
  const { data: session } = useSession();
  const [whack, setWhack] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/whacks?limit=1`)
      .then((r) => r.json())
      .then((d) => {
        // Find the specific whack from the list, or fetch individually
        // For now, we'll fetch all and filter - in production this would be a dedicated endpoint
        fetch(`/api/whacks?limit=100`)
          .then((r) => r.json())
          .then((data) => {
            const found = data.whacks?.find((w: any) => w.id === id);
            setWhack(found || null);
            setLoading(false);
          });
      });
  }, [id]);

  const handleFlag = async () => {
    if (!confirm("Flag this whack for review?")) return;
    await fetch(`/api/whacks/${id}/flag`, { method: "POST" });
    alert("Flagged for review. Thank you.");
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("Link copied to clipboard!");
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-xl border border-white/5 bg-[#1A1A2E]" />
      </div>
    );
  }

  if (!whack) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-lg text-slate-400">Whack not found</p>
        <Link href="/browse">
          <Button variant="outline" className="border-white/10">Back to browse</Button>
        </Link>
      </div>
    );
  }

  const model = AI_MODELS.find((m) => m.id === whack.aiModel);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Back link */}
        <Link href="/browse" className="mb-6 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
          <ArrowLeft size={16} />
          Back to browse
        </Link>

        {/* Main card */}
        <div className="rounded-2xl border border-white/10 bg-[#1A1A2E] p-8">
          {/* Header */}
          <div className="mb-6 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <TierBadge wordCount={whack.wordCount} />
              <span className="text-sm text-slate-500">
                {model?.name || whack.aiModel} {model?.vendor ? `by ${model.vendor}` : ""}
              </span>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={handleShare} className="text-slate-400 hover:text-white">
                <Share2 size={16} />
              </Button>
              {session?.user && (
                <Button variant="ghost" size="sm" onClick={handleFlag} className="text-slate-400 hover:text-red-400">
                  <Flag size={16} />
                </Button>
              )}
            </div>
          </div>

          {/* Prompt */}
          <h1 className="mb-6 font-mono text-3xl font-bold text-white">
            &ldquo;{whack.promptWords}&rdquo;
          </h1>

          {/* Description */}
          {whack.description && (
            <p className="mb-6 text-slate-400">{whack.description}</p>
          )}

          {/* Screenshot */}
          <div className="mb-6 overflow-hidden rounded-xl border border-white/5">
            <img
              src={whack.screenshotUrl}
              alt="AI response screenshot"
              className="w-full"
            />
          </div>

          {/* Interaction row */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <div className="flex items-center gap-6">
              <VoteButtons whackId={whack.id} initialScore={whack.communityScore} />
              <StarRating
                whackId={whack.id}
                initialRating={whack.comprehensiveRating}
                ratingCount={whack.ratingCount}
              />
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-400">
              <span className="rounded bg-indigo-500/20 px-2 py-1 font-mono text-indigo-300">
                WAC Score: {whack.wacScore.toFixed(1)}
              </span>
            </div>
          </div>

          {/* Submitter info */}
          <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-6">
            <Avatar>
              <AvatarImage src={whack.user.image || ""} />
              <AvatarFallback className="bg-indigo-900">
                {whack.user.name?.[0]?.toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-white">
                {whack.user.name || whack.user.username || "Anonymous"}
              </p>
              <p className="text-xs text-slate-500">
                Submitted {formatDistanceToNow(new Date(whack.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
