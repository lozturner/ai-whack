"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useSession } from "next-auth/react";

interface StarRatingProps {
  whackId: string;
  initialRating: number;
  ratingCount: number;
}

export function StarRating({ whackId, initialRating, ratingCount }: StarRatingProps) {
  const { data: session } = useSession();
  const [rating, setRating] = useState(initialRating);
  const [count, setCount] = useState(ratingCount);
  const [hover, setHover] = useState(0);
  const [userRating, setUserRating] = useState(0);

  const rate = async (value: number) => {
    if (!session?.user) return;
    setUserRating(value);

    try {
      const res = await fetch(`/api/whacks/${whackId}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (res.ok) {
        const data = await res.json();
        setRating(data.comprehensiveRating);
        setCount(data.ratingCount);
      }
    } catch {
      setUserRating(0);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            onClick={() => rate(star)}
            disabled={!session?.user}
            className="text-amber-400 transition-transform hover:scale-110"
          >
            <Star
              size={20}
              fill={(hover || userRating || Math.round(rating)) >= star ? "currentColor" : "none"}
            />
          </button>
        ))}
      </div>
      <span className="text-sm text-slate-400">
        {rating.toFixed(1)} ({count})
      </span>
    </div>
  );
}
