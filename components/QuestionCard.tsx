"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Question } from "@/lib/quiz";

const DURATION = 15; // seconds per question
const REVEAL_MS = 1600; // pause on feedback before advancing

interface Props {
  question: Question;
  questionNumber: number; // 1-based
  total: number;
  score: number;
  onAnswer: (isCorrect: boolean) => void;
}

export default function QuestionCard({ question, questionNumber, total, score, onAnswer }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const doneRef = useRef(false);
  const advanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reveal = useCallback(
    (choice: string | null) => {
      if (doneRef.current) return;
      doneRef.current = true;
      setSelected(choice);
      setRevealed(true);
      const isCorrect = choice === question.answer;
      advanceRef.current = setTimeout(() => onAnswer(isCorrect), REVEAL_MS);
    },
    [onAnswer, question.answer],
  );

  // Countdown while the question is live.
  useEffect(() => {
    if (revealed) return;
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, +(t - 0.1).toFixed(1)));
    }, 100);
    return () => clearInterval(id);
  }, [revealed]);

  // Time's up -> reveal with no answer.
  useEffect(() => {
    if (!revealed && timeLeft <= 0) reveal(null);
  }, [timeLeft, revealed, reveal]);

  // Cancel a pending advance if we unmount early.
  useEffect(() => {
    return () => {
      if (advanceRef.current) clearTimeout(advanceRef.current);
    };
  }, []);

  const handlePick = (opt: string) => reveal(opt);

  const pct = (timeLeft / DURATION) * 100;
  const low = timeLeft <= 5;

  const optionClass = (opt: string) => {
    const base =
      "w-full rounded-xl border px-5 py-4 text-left text-base transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold";
    if (!revealed) {
      return `${base} border-border-soft bg-panel/60 hover:border-gold hover:bg-panel`;
    }
    if (opt === question.answer) {
      return `${base} border-correct bg-correct/15 text-parchment`;
    }
    if (opt === selected) {
      return `${base} border-wrong bg-wrong/15 text-parchment`;
    }
    return `${base} border-border-soft bg-panel/30 text-muted opacity-60`;
  };

  return (
    <div className="w-full max-w-xl animate-fade-in" key={question.id}>
      {/* Header: progress + score */}
      <div className="mb-3 flex items-center justify-between text-sm text-muted">
        <span className="font-display tracking-wide">
          Question {questionNumber} / {total}
        </span>
        <span className="font-display tracking-wide text-gold-soft">Score {score}</span>
      </div>

      {/* Timer bar */}
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-ink-2">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
            low ? "bg-wrong" : "bg-gold"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Portrait for image questions */}
      {question.imageUrl && (
        <div className="mb-6 flex justify-center">
          <div className="relative h-56 w-44 overflow-hidden rounded-xl border border-border-soft bg-ink-2 shadow-lg shadow-black/40">
            <Image
              src={question.imageUrl}
              alt="Mystery witch or wizard"
              fill
              sizes="176px"
              className="object-cover"
              priority
            />
          </div>
        </div>
      )}

      <h2 className="font-display mb-6 text-center text-2xl font-semibold leading-snug text-parchment">
        {question.prompt}
      </h2>

      <div className="grid gap-3">
        {question.options.map((opt) => (
          <button
            key={opt}
            onClick={() => handlePick(opt)}
            disabled={revealed}
            className={optionClass(opt)}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Feedback line */}
      <div className="mt-5 h-6 text-center font-display text-sm">
        {revealed && selected === question.answer && (
          <span className="text-correct">Correct! ✨</span>
        )}
        {revealed && selected !== question.answer && (
          <span className="text-wrong">
            {selected ? "Not quite." : "Time's up!"} The answer was {question.answer}.
          </span>
        )}
      </div>
    </div>
  );
}
