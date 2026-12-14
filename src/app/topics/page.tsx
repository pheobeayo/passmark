import clsx from "clsx";
import { BANK } from "@/lib/passmark/store";
import { toneAt } from "@/lib/card-tones";
import { PractiseTopicButton } from "@/components/practise-topic-button";

export const metadata = { title: "Topics — PassMark" };

export default function TopicsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-semibold text-board-900">Topics</h1>
        <p className="mt-1 text-stone-600">
          Key ideas and common mistakes for each topic. The tutor agent teaches from these notes.
        </p>
      </header>
      {BANK.topics.map((t, i) => {
        const count = BANK.questions.filter((q) => q.topic === t.id).length;
        const tone = toneAt(i);
        return (
          <section
            key={t.id}
            id={t.id}
            aria-labelledby={`${t.id}-heading`}
            className={clsx("scroll-mt-6 rounded-2xl border p-6", tone.card)}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id={`${t.id}-heading`} className="font-display text-xl font-semibold">
                  {t.name}
                </h2>
                <p className={clsx("mt-1 text-sm", tone.muted)}>{t.summary}</p>
              </div>
              <PractiseTopicButton topic={t.id} count={count} className={tone.button} />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <h3 className={clsx("text-sm font-semibold uppercase tracking-wide", tone.heading)}>Key ideas</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {t.keyIdeas.map((idea) => (
                    <li key={idea}>{idea}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={clsx("text-sm font-semibold uppercase tracking-wide", tone.warning)}>Common mistakes</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {t.commonMistakes.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
