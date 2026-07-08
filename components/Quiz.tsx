"use client";

import { useCallback, useState } from "react";
import { buildQuiz, type Category, type Question } from "@/lib/quiz";
import StartScreen from "./StartScreen";
import QuestionCard from "./QuestionCard";
import ResultsCard from "./ResultsCard";

type Phase = "start" | "playing" | "results";
const QUESTION_COUNT = 10;

export default function Quiz() {
  const [phase, setPhase] = useState<Phase>("start");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);

  const start = useCallback((category: Category) => {
    setQuestions(buildQuiz(category, QUESTION_COUNT));
    setCurrent(0);
    setScore(0);
    setPhase("playing");
  }, []);

  const handleAnswer = useCallback(
    (isCorrect: boolean) => {
      if (isCorrect) setScore((s) => s + 1);
      if (current + 1 >= questions.length) {
        setPhase("results");
      } else {
        setCurrent((c) => c + 1);
      }
    },
    [current, questions.length],
  );

  const restart = useCallback(() => setPhase("start"), []);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      {phase === "start" && <StartScreen onStart={start} />}

      {phase === "playing" && questions[current] && (
        <QuestionCard
          key={current}
          question={questions[current]}
          questionNumber={current + 1}
          total={questions.length}
          score={score}
          onAnswer={handleAnswer}
        />
      )}

      {phase === "results" && (
        <ResultsCard score={score} total={questions.length} onRestart={restart} />
      )}
    </main>
  );
}
