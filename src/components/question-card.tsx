"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { CheckCircle2, MessageSquareText, XCircle } from "lucide-react";
import type { Question } from "@/lib/passmark/types";
import { passmark } from "@/lib/passmark/store";
import { usePassMark } from "@/lib/passmark/use-passmark";
import { askAssistant } from "@/lib/passmark/ask";
import { SymbolBar } from "./symbol-bar";
import { toneAt } from "@/lib/card-tones";

const DIFFICULTY_STYLE: Record<Question["difficulty"], string> = {
  easy: "bg-board-100 text-board-800",
  medium: "bg-chalk-100 text-chalk-600",
  hard: "bg-red-50 text-redpen",
};

export function QuestionCard({ question, index }: { question: Question; index: number }) {
  const state = usePassMark();
  const [chosen, setChosen] = useState<string | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [asked, setAsked] = useState<boolean | null>(null);
  const answerBox = useRef<HTMLTextAreaElement>(null);
  const tone = toneAt(index);

  const draft = state.drafts[question.id] ?? "";
  const lastAttempt = [...state.attempts].reverse().find((a) => a.questionId === question.id);

  function choose(key: string) {
    if (chosen) return;
    setChosen(key);
    passmark.answerObjective(question.id, key);
  }

  function askExaminer() {
    setAsked(askAssistant(`Please mark my answer to ${question.id}.`));
  }

  return (
    <article
      id={question.id}
      className={clsx("rounded-2xl border p-5 shadow-sm", tone.card)}
      aria-labelledby={`${question.id}-title`}
    >
      <header className="flex flex-wrap items-center gap-2 text-xs">
        <span className={clsx("font-mono font-semibold", tone.heading)}>{question.id}</span>
        <span className={clsx("rounded-full px-2 py-0.5 font-medium", DIFFICULTY_STYLE[question.difficulty])}>
          {question.difficulty}
        </span>
        <span className="rounded-full bg-white px-2 py-0.5 text-stone-700">{question.type}</span>
        <span className={clsx("ml-auto", tone.muted)}>
          {question.marks} mark{question.marks > 1 ? "s" : ""}
        </span>
      </header>
      <h3 id={`${question.id}-title`} className="mt-3 text-base font-medium leading-relaxed">
        <span className={clsx("mr-2", tone.muted)}>{index + 1}.</span>
        {question.prompt}
      </h3>

      {question.type === "objective" && question.options ? (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {question.options.map((opt) => {
            const isChosen = chosen === opt.key;
            const isCorrect = opt.key === question.answer;
            return (
              <li key={opt.key}>
                <button
                  type="button"
                  onClick={() => choose(opt.key)}
                  disabled={!!chosen}
                  className={clsx(
                    "flex w-full items-center gap-3 rounded-lg border bg-white px-3 py-2 text-left text-sm text-ink transition-colors",
                    !chosen && "border-stone-200 hover:border-board-300 hover:bg-board-50",
                    chosen && isCorrect && "border-board-500 bg-board-50",
                    chosen && isChosen && !isCorrect && "border-redpen bg-red-50",
                    chosen && !isChosen && !isCorrect && "border-stone-200 opacity-70",
                  )}
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-stone-100 text-xs font-semibold">
                    {opt.key}
                  </span>
                  {opt.text}
                  {chosen && isCorrect && <CheckCircle2 className="ml-auto size-4 text-board-500" aria-label="Correct" />}
                  {chosen && isChosen && !isCorrect && <XCircle className="ml-auto size-4 text-redpen" aria-label="Wrong" />}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-4">
          <label htmlFor={`${question.id}-answer`} className="text-sm font-medium">
            Your working
          </label>
          <SymbolBar target={answerBox} onChange={(text) => passmark.saveDraft(question.id, text)} />
          <textarea
            ref={answerBox}
            id={`${question.id}-answer`}
            value={draft}
            onChange={(e) => passmark.saveDraft(question.id, e.target.value)}
            rows={6}
            placeholder="Show every step, as you would in the exam."
            className="ruled mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 font-mono text-sm focus:border-board-500 focus:outline-none focus:ring-2 focus:ring-board-200"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={askExaminer}
              disabled={!draft.trim()}
              className={clsx("inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50", tone.button)}
            >
              <MessageSquareText className="size-4" aria-hidden />
              Ask the examiner to mark this
            </button>
            {asked === true && (
              <span className={clsx("text-xs", tone.muted)}>Your request is in the chat box. Press Enter to send it.</span>
            )}
            {asked === false && (
              <span className={clsx("text-xs", tone.muted)}>Add your AI key in the assistant&apos;s settings first.</span>
            )}
          </div>
        </div>
      )}

      {lastAttempt && (
        <p className="mt-3 text-sm">
          <span className={clsx("font-semibold", tone.heading)}>
            Last mark: {lastAttempt.marksAwarded}/{lastAttempt.maxMarks}
          </span>
          {lastAttempt.comment && <span className={tone.muted}> — {lastAttempt.comment}</span>}
        </p>
      )}

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setShowSolution((v) => !v)}
          className={clsx("text-sm font-medium underline underline-offset-2", tone.heading)}
          aria-expanded={showSolution}
        >
          {showSolution ? "Hide worked solution" : "Show worked solution"}
        </button>
        {showSolution && (
          <p className="mt-2 rounded-lg bg-white px-3 py-2 text-sm text-ink">{question.workedSolution}</p>
        )}
      </div>
    </article>
  );
}
