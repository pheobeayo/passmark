"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { BANK, passmark } from "@/lib/passmark/store";
import { usePassMark } from "@/lib/passmark/use-passmark";
import { askAssistant } from "@/lib/passmark/ask";
import { QuestionCard } from "@/components/question-card";
import type { Difficulty } from "@/lib/passmark/types";

export default function PracticePage() {
  const state = usePassMark();
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | "">("");
  const [message, setMessage] = useState<string | null>(null);

  const set = state.currentSet;
  const questions = (set?.questionIds ?? [])
    .map((id) => passmark.question(id))
    .filter((q) => q !== undefined);

  function buildSet(e: React.FormEvent) {
    e.preventDefault();
    const found = passmark.findQuestions({
      topic: topic || undefined,
      difficulty: difficulty || undefined,
      count: 5,
    });
    if (!found.ok) {
      setMessage(found.reason);
      return;
    }
    if (found.questions.length === 0) {
      setMessage("No questions match that choice yet.");
      return;
    }
    const result = passmark.startPracticeSet({ questionIds: found.questions.map((q) => q.id) }, "student");
    setMessage(result.ok ? null : result.reason);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-semibold text-board-900">Practice</h1>
        <p className="mt-1 text-stone-600">
          Pick a topic yourself, or ask the coach to choose questions for you.
        </p>
      </header>

      <form
        onSubmit={buildSet}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone-200 bg-white p-4"
      >
        <label className="flex flex-col text-sm">
          <span className="font-medium text-stone-700">Topic</span>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1 rounded-lg border border-stone-300 bg-white px-3 py-2"
          >
            <option value="">All topics</option>
            {BANK.topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          <span className="font-medium text-stone-700">Difficulty</span>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty | "")}
            className="mt-1 rounded-lg border border-stone-300 bg-white px-3 py-2"
          >
            <option value="">Any</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>
        <button
          type="submit"
          className="rounded-lg bg-board-800 px-4 py-2 text-sm font-semibold text-white hover:bg-board-700"
        >
          Start a set
        </button>
        <button
          type="button"
          onClick={() => askAssistant("Choose me five questions on my weakest topic.")}
          className="inline-flex items-center gap-2 rounded-lg border border-board-300 px-4 py-2 text-sm font-semibold text-board-800 hover:bg-board-50"
        >
          <Sparkles className="size-4" aria-hidden />
          Let the coach choose
        </button>
        {message && <p className="w-full text-sm text-redpen">{message}</p>}
      </form>

      {set && questions.length > 0 ? (
        <section aria-label="Current practice set" className="space-y-4">
          <p className="text-sm text-stone-500">
            {questions.length} question{questions.length > 1 ? "s" : ""}, set by{" "}
            {set.createdBy === "assistant" ? "your coach" : "you"}.
          </p>
          {questions.map((q, i) => (
            <QuestionCard key={`${set.id}-${q.id}`} question={q} index={i} />
          ))}
        </section>
      ) : (
        <p className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
          No practice set yet. Start one above, or ask the coach.
        </p>
      )}
    </div>
  );
}
