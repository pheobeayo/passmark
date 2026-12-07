import Link from "next/link";
import { BookOpenCheck, ClipboardCheck, Lightbulb, LineChart, Library } from "lucide-react";
import { BANK } from "@/lib/passmark/store";

const AGENTS = [
  {
    icon: LineChart,
    name: "Study coach",
    text: "Talks with you, sets practice questions and builds a study plan from your marks.",
  },
  {
    icon: Lightbulb,
    name: "Tutor",
    text: "Explains a topic step by step, or gives you the next step without the answer.",
  },
  {
    icon: ClipboardCheck,
    name: "Examiner",
    text: "Marks your written working against the marking scheme: method (M), accuracy (A) and independent (B) marks.",
  },
  {
    icon: Library,
    name: "Formula Library",
    text: "A separate agentic website the coach asks for formulas, after you agree.",
  },
];

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl bg-board-800 px-6 py-12 text-white sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 size-64 rounded-full bg-board-700/60 blur-2xl"
        />
        <p className="text-sm font-semibold uppercase tracking-widest text-chalk-300">
          WAEC Mathematics
        </p>
        <h1 className="mt-3 max-w-2xl font-display text-4xl font-semibold leading-tight sm:text-5xl">
          Practise like it&apos;s the exam. Get marked like it&apos;s the exam.
        </h1>
        <p className="mt-4 max-w-xl text-board-100">
          PassMark is an open agentic website. A small team of AI agents runs in your browser:
          it sets you questions, marks your working the way a WAEC examiner does, and tells you
          what to study next.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/practice"
            className="rounded-lg bg-chalk-400 px-5 py-2.5 font-semibold text-board-950 hover:bg-chalk-300"
          >
            Start practising
          </Link>
          <Link
            href="/topics"
            className="rounded-lg border border-white/30 px-5 py-2.5 font-semibold hover:bg-white/10"
          >
            Browse topics
          </Link>
        </div>
      </section>

      <section aria-labelledby="agents-heading">
        <h2 id="agents-heading" className="font-display text-2xl font-semibold text-board-900">
          Who is helping you
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {AGENTS.map(({ icon: Icon, name, text }) => (
            <li key={name} className="rounded-2xl border border-stone-200 bg-white p-5">
              <Icon className="size-6 text-board-700" aria-hidden />
              <h3 className="mt-3 font-semibold">{name}</h3>
              <p className="mt-1 text-sm text-stone-600">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="topics-heading">
        <div className="flex items-end justify-between">
          <h2 id="topics-heading" className="font-display text-2xl font-semibold text-board-900">
            Topics
          </h2>
          <span className="text-sm text-stone-500">{BANK.questions.length} questions</span>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {BANK.topics.map((t) => (
            <li key={t.id}>
              <Link
                href={`/topics#${t.id}`}
                className="block h-full rounded-xl border border-stone-200 bg-white p-4 hover:border-board-300"
              >
                <BookOpenCheck className="size-5 text-chalk-600" aria-hidden />
                <h3 className="mt-2 font-semibold">{t.name}</h3>
                <p className="mt-1 text-sm text-stone-600">{t.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
