"use client";

import type { Category } from "@/lib/quiz";

interface CategoryOption {
  id: Category;
  label: string;
  icon: string;
  blurb: string;
}

const OPTIONS: CategoryOption[] = [
  { id: "mixed", label: "Mixed", icon: "🪄", blurb: "A bit of everything — spells and characters." },
  { id: "spells", label: "Spells", icon: "✨", blurb: "Match incantations to their effects." },
  { id: "characters", label: "Characters", icon: "🧙", blurb: "Houses, wands, blood status, nicknames and portraits." },
];

export default function StartScreen({ onStart }: { onStart: (category: Category) => void }) {
  return (
    <div className="w-full max-w-xl animate-fade-in text-center">
      <p className="font-display text-sm uppercase tracking-[0.35em] text-gold-soft">
        Test your wizarding knowledge
      </p>
      <h1 className="font-display mt-3 text-5xl font-extrabold text-parchment sm:text-6xl">
        Hogwarts Quiz
      </h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-muted">
        Ten questions. Fifteen seconds each. Choose your branch of study and earn your rank.
      </p>

      <div className="mt-10 grid gap-4">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            onClick={() => onStart(opt.id)}
            className="group flex items-center gap-4 rounded-xl border border-border-soft bg-panel/60 px-5 py-4 text-left transition hover:border-gold hover:bg-panel focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span className="text-3xl transition-transform group-hover:scale-110" aria-hidden>
              {opt.icon}
            </span>
            <span className="flex-1">
              <span className="font-display block text-xl font-semibold text-parchment">
                {opt.label}
              </span>
              <span className="block text-sm text-muted">{opt.blurb}</span>
            </span>
            <span className="font-display text-gold opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100">
              →
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
