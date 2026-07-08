"use client";

import { useState } from "react";
import { rankFor } from "@/lib/houseRank";

interface Props {
  score: number;
  total: number;
  onRestart: () => void;
}

export default function ResultsCard({ score, total, onRestart }: Props) {
  const rank = rankFor(score, total);
  const [copied, setCopied] = useState(false);

  const shareText = `I scored ${score}/${total} on the Hogwarts Quiz and earned the rank of ${rank.title}! Can you beat me?`;

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    // Prefer the native share sheet (mobile); fall back to clipboard.
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Hogwarts Quiz", text: shareText, url });
        return;
      } catch {
        // user dismissed or share failed — fall through to copy
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked — nothing more we can do gracefully
    }
  };

  return (
    <div className="w-full max-w-xl animate-fade-in text-center">
      <p className="font-display text-sm uppercase tracking-[0.35em] text-gold-soft">
        Your results
      </p>

      <div className="mx-auto mt-6 flex h-40 w-40 flex-col items-center justify-center rounded-full border-2 border-gold bg-panel/60 shadow-lg shadow-black/40">
        <span className="font-display text-5xl font-extrabold text-parchment">{score}</span>
        <span className="text-sm text-muted">out of {total}</span>
      </div>

      <h2 className="font-display mt-8 text-3xl font-bold text-gold">{rank.title}</h2>
      <p className="mx-auto mt-3 max-w-sm text-lg text-muted">{rank.blurb}</p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          onClick={handleShare}
          className="font-display rounded-xl border border-gold bg-gold/10 px-6 py-3 text-lg font-semibold text-gold transition hover:bg-gold/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {copied ? "Copied to clipboard!" : "Share result"}
        </button>
        <button
          onClick={onRestart}
          className="font-display rounded-xl border border-border-soft bg-panel/60 px-6 py-3 text-lg font-semibold text-parchment transition hover:border-gold hover:bg-panel focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Play again
        </button>
      </div>
    </div>
  );
}
