import { BANK } from "@/lib/passmark/store";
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
      {BANK.topics.map((t) => {
        const count = BANK.questions.filter((q) => q.topic === t.id).length;
        return (
          <section
            key={t.id}
            id={t.id}
            aria-labelledby={`${t.id}-heading`}
            className="scroll-mt-6 rounded-2xl border border-stone-200 bg-white p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id={`${t.id}-heading`} className="font-display text-xl font-semibold">
                  {t.name}
                </h2>
                <p className="mt-1 text-sm text-stone-600">{t.summary}</p>
              </div>
              <PractiseTopicButton topic={t.id} count={count} />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-board-700">Key ideas</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {t.keyIdeas.map((idea) => (
                    <li key={idea}>{idea}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-redpen">Common mistakes</h3>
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
