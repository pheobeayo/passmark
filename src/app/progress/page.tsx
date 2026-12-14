"use client";

import Link from "next/link";
import clsx from "clsx";
import { toneAt } from "@/lib/card-tones";
import { passmark } from "@/lib/passmark/store";
import { usePassMark } from "@/lib/passmark/use-passmark";
import { askAssistant } from "@/lib/passmark/ask";

export default function ProgressPage() {
  const state = usePassMark();
  const progress = passmark.progressByTopic();
  const recent = [...state.attempts].reverse().slice(0, 15);

  function loadSample() {
    if (
      state.attempts.length === 0 ||
      window.confirm("Replace your marks in this browser with sample progress? Your own marks will be lost.")
    ) {
      passmark.loadSampleProgress();
    }
  }

  function reset() {
    if (window.confirm("Delete all your marks, answers and your study plan in this browser? This cannot be undone.")) {
      passmark.resetProgress();
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-board-900">Progress</h1>
          <p className="mt-1 text-stone-600">Saved in this browser only.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadSample}
            className="rounded-lg border border-board-300 px-4 py-2 text-sm font-semibold text-board-800 hover:bg-board-50"
          >
            Load sample progress
          </button>
          <button
            type="button"
            onClick={() => askAssistant("Which topics am I weakest in? Make me a study plan.")}
            className="rounded-lg bg-chalk-400 px-4 py-2 text-sm font-semibold text-board-950 hover:bg-chalk-300"
          >
            Ask for a study plan
          </button>
        </div>
      </header>

      {state.attempts.length === 0 && (
        <p className="rounded-xl border border-chalk-300 bg-chalk-100 px-4 py-3 text-sm text-stone-800">
          <strong>Trying PassMark for the first time?</strong> Select <em>Load sample progress</em> to
          fill in a week of practice, then ask the coach for a study plan.
        </p>
      )}

      <section aria-labelledby="by-topic">
        <h2 id="by-topic" className="font-display text-xl font-semibold">By topic</h2>
        <ul className="mt-3 space-y-3">
          {progress.map((p, i) => (
            <li key={p.topic} className={clsx("rounded-xl border p-4", toneAt(i).card)}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold">{p.name}</span>
                <span className={toneAt(i).muted}>
                  {p.percent === null ? "Not tried yet" : `${p.marksScored}/${p.marksPossible} marks · ${p.percent}%`}
                </span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white ring-1 ring-black/10" aria-hidden>
                <div
                  className={
                    p.percent === null
                      ? ""
                      : p.percent >= 70
                        ? "h-full bg-board-500"
                        : p.percent >= 45
                          ? "h-full bg-chalk-400"
                          : "h-full bg-redpen"
                  }
                  style={{ width: `${p.percent ?? 0}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="plan">
        <h2 id="plan" className="font-display text-xl font-semibold">Study plan</h2>
        {state.studyPlan ? (
          <div className="mt-3 rounded-2xl border border-stone-200 bg-white p-5">
            <p className="text-sm">{state.studyPlan.summary}</p>
            <ol className="mt-4 space-y-3">
              {state.studyPlan.steps.map((s, i) => (
                <li key={i} className={clsx("rounded-lg border p-3 text-sm", toneAt(i).card)}>
                  <p className="font-semibold">
                    {i + 1}. {passmark.topicName(s.topic)}
                  </p>
                  <p className={toneAt(i).muted}>{s.focus}</p>
                  {s.questionIds.length > 0 && (
                    <p className={clsx("mt-1 font-mono text-xs", toneAt(i).heading)}>{s.questionIds.join(" · ")}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <p className="mt-3 text-sm text-stone-500">No plan yet. Practise a few questions, then ask the coach.</p>
        )}
      </section>

      <section aria-labelledby="recent">
        <h2 id="recent" className="font-display text-xl font-semibold">Recent marks</h2>
        {recent.length ? (
          <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-board-950 text-xs uppercase text-board-100">
                <tr>
                  <th className="px-4 py-2">Question</th>
                  <th className="px-4 py-2">Mark</th>
                  <th className="px-4 py-2">Mark points</th>
                  <th className="px-4 py-2">Marked by</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((a, i) => (
                  <tr key={a.id} className={clsx("border-t align-top", toneAt(i).card)}>
                    <td className="px-4 py-2">
                      <Link href={`/practice#${a.questionId}`} className={clsx("font-mono underline-offset-2 hover:underline", toneAt(i).heading)}>
                        {a.questionId}
                      </Link>
                    </td>
                    <td className="px-4 py-2 font-semibold">
                      {a.marksAwarded}/{a.maxMarks}
                    </td>
                    <td className="px-4 py-2 font-mono text-xs">
                      {a.breakdown?.map((b) => `${b.code}${b.awarded ? "✓" : "✗"}`).join(" ") ?? "—"}
                      {a.comment && <p className={clsx("mt-1 font-sans", toneAt(i).muted)}>{a.comment}</p>}
                    </td>
                    <td className={clsx("px-4 py-2", toneAt(i).muted)}>{a.markedBy === "examiner" ? "Examiner agent" : "Page"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-stone-500">No marks yet.</p>
        )}
      </section>

      <button type="button" onClick={reset} className="text-sm text-redpen underline-offset-2 hover:underline">
        Reset all progress
      </button>
    </div>
  );
}
