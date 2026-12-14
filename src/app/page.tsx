import Link from "next/link";
import { BookOpenCheck, ClipboardCheck, Lightbulb, LineChart, Library } from "lucide-react";
import { BANK } from "@/lib/passmark/store";
import { PHOTOS } from "@/lib/photos";
import { UnsplashImage } from "@/components/unsplash-image";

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
      <div>
        <section className="@container relative overflow-hidden rounded-3xl bg-board-800 text-white">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-16 -top-16 size-72 rounded-full bg-board-700/60 blur-2xl"
          />
          <div className="relative grid items-center gap-8 px-6 py-10 sm:px-10 @3xl:grid-cols-[1.05fr_1fr] @3xl:py-12">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-chalk-300">
                WAEC Mathematics
              </p>
              <h1 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl @3xl:text-[2.6rem] @3xl:leading-[1.15]">
                Practise like it&apos;s the exam. Get marked like it&apos;s the exam.
              </h1>
              <p className="mt-4 max-w-xl text-board-100">
                PassMark is an open agentic website. A small team of AI agents runs in your
                browser: it sets you questions, marks your working the way a WAEC examiner does,
                and tells you what to study next.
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
            </div>

            <div className="relative mx-auto aspect-[5/4] w-full max-w-lg @3xl:aspect-[4/5]">
              <div className="absolute inset-y-0 left-[12%] right-0 bottom-[16%] overflow-hidden rounded-2xl ring-1 ring-white/15">
                <UnsplashImage
                  photo={PHOTOS.readingClass}
                  sizes="(min-width: 1024px) 380px, (min-width: 640px) 60vw, 90vw"
                  priority
                />
              </div>
              <div className="absolute bottom-0 left-0 aspect-[4/3] w-[52%] overflow-hidden rounded-xl shadow-xl ring-4 ring-board-800">
                <UnsplashImage
                  photo={PHOTOS.deskClass}
                  sizes="(min-width: 1024px) 200px, (min-width: 640px) 32vw, 48vw"
                />
              </div>
              <div
                aria-hidden
                className="absolute bottom-[6%] right-0 w-[46%] min-w-40 rounded-xl bg-white p-3 text-ink shadow-xl"
              >
                <p className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-board-700">
                  Examiner <span className="font-mono normal-case text-stone-500">SS-02</span>
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-board-900">
                  3<span className="text-base text-stone-500"> / 4</span>
                </p>
                <p className="mt-1 font-mono text-xs">
                  B1<span className="text-board-500">✓</span> M1<span className="text-board-500">✓</span>{" "}
                  A1<span className="text-board-500">✓</span> A1<span className="text-redpen">✗</span>
                </p>
                <p className="mt-1 text-[11px] leading-snug text-stone-600">
                  Right method. Check a = 11 − 8 at the end.
                </p>
              </div>
            </div>
          </div>
        </section>
        <p className="mt-2 text-right text-xs text-stone-500">
          Photos by{" "}
          <a href={PHOTOS.readingClass.profile} className="underline-offset-2 hover:underline">
            {PHOTOS.readingClass.photographer}
          </a>{" "}
          and{" "}
          <a href={PHOTOS.deskClass.profile} className="underline-offset-2 hover:underline">
            {PHOTOS.deskClass.photographer}
          </a>{" "}
          on{" "}
          <a href="https://unsplash.com/?utm_source=passmark&utm_medium=referral" className="underline-offset-2 hover:underline">
            Unsplash
          </a>
        </p>
      </div>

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
