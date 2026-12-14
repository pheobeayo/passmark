import Link from "next/link";
import clsx from "clsx";
import { toneAt } from "@/lib/card-tones";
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
        <section className="@container relative isolate overflow-hidden rounded-3xl bg-board-950 text-white">
          {/* Background: the two classroom photos, crossfading slowly, under a dark green
              wash so the text stays readable. */}
          <div className="absolute inset-0 -z-10">
            <UnsplashImage
              photo={PHOTOS.readingClass}
              sizes="(min-width: 1024px) 820px, 100vw"
              priority
            />
            <div className="hero-crossfade absolute inset-0">
              <UnsplashImage photo={PHOTOS.deskClass} sizes="(min-width: 1024px) 820px, 100vw" />
            </div>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-board-950 via-board-950/75 to-board-950/10" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-board-950/70 via-board-950/20 to-transparent" />
          </div>

          <div className="flex min-h-[560px] flex-col justify-end px-6 pb-10 pt-48 sm:px-10 @3xl:min-h-[600px] @3xl:pb-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-chalk-300">
              WAEC Mathematics
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl font-semibold leading-tight drop-shadow-sm sm:text-5xl">
              Practise like it&apos;s the exam. Get marked like it&apos;s the exam.
            </h1>
            <p className="mt-4 max-w-xl text-board-50">
              PassMark is an open agentic website. A small team of AI agents runs in your browser:
              it sets you questions, marks your working the way a WAEC examiner does, and tells
              you what to study next.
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
                className="rounded-lg border border-white/40 bg-board-950/30 px-5 py-2.5 font-semibold backdrop-blur-sm hover:bg-white/15"
              >
                Browse topics
              </Link>
            </div>
          </div>

          <div
            aria-hidden
            className="absolute right-5 top-5 hidden w-56 rounded-xl bg-white/95 p-3 text-ink shadow-xl backdrop-blur @2xl:block"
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
          {AGENTS.map(({ icon: Icon, name, text }, i) => {
            const tone = toneAt(i);
            return (
              <li key={name} className={clsx("rounded-2xl border p-5", tone.card)}>
                <Icon className={clsx("size-6", tone.icon)} aria-hidden />
                <h3 className="mt-3 font-semibold">{name}</h3>
                <p className={clsx("mt-1 text-sm", tone.muted)}>{text}</p>
              </li>
            );
          })}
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
          {BANK.topics.map((t, i) => {
            const tone = toneAt(i);
            return (
              <li key={t.id}>
                <Link
                  href={`/topics#${t.id}`}
                  className={clsx("block h-full rounded-xl border p-4 transition-colors", tone.card, tone.hover)}
                >
                  <BookOpenCheck className={clsx("size-5", tone.icon)} aria-hidden />
                  <h3 className="mt-2 font-semibold">{t.name}</h3>
                  <p className={clsx("mt-1 text-sm", tone.muted)}>{t.summary}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
