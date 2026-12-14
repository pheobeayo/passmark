import Link from "next/link";
import clsx from "clsx";
import { toneAt } from "@/lib/card-tones";

export const metadata = { title: "How it works — PassMark" };

const GITHUB = "https://github.com/pheobeayo/passmark";
const FORMULA_LIBRARY = "https://passmark-formula-library.vercel.app/";

const STEPS = [
  {
    title: "The site publishes its agents as files",
    text: "agent-manifest.json names the network and its front agent. passmark.network.json holds the three agents and their instructions. Both are static files any browser or agent can fetch.",
  },
  {
    title: "The student's browser runs the agents",
    text: "The open agentic-web runtime loads the network and runs it in the page. There is no PassMark server and no shared AI bill: each student connects their own AI provider.",
  },
  {
    title: "Agents act through the site's own functions",
    text: "The page registers eight site actions, such as finding questions or reading a marking scheme. Agents can call only those, with arguments checked against a schema, and the page applies the same rules to the student and the agents.",
  },
  {
    title: "The student stays in control",
    text: "Saving a mark asks the student first, in a dialog that shows the mark points. Calling another site asks for consent first, and shares only what that site needs.",
  },
  {
    title: "Agentic sites can work together",
    text: "The coach calls the Formula Library, a separate agentic website, for formulas. PassMark in turn shares its topic notes and questions (never anyone's answers or marks) with any site that asks.",
  },
];

const AGENTS = [
  ["study_coach", "Front agent", "Talks with the student, sets practice, gets answers marked, saves marks after confirmation, builds study plans."],
  ["tutor", "Specialist", "Explains a topic from the topic notes in short steps, or gives the next step as a hint. Never the final answer."],
  ["examiner", "Specialist", "Marks working against the scheme mark point by mark point: M (method), A (accuracy, needs its M) and B (independent)."],
  ["formula_library", "Partner site", "A separate network on another origin, reached after the student agrees."],
];

const ACTIONS = [
  ["get_study_state", "read", "Topics, marks per topic, recent attempts, current set, study plan, and what the site cannot do"],
  ["get_topic_notes", "read", "Key ideas and common mistakes for one topic"],
  ["find_questions", "read", "Questions by topic, difficulty and type, without answers"],
  ["get_marking_scheme", "read", "Mark points, final answer and worked solution, for marking"],
  ["get_student_answer", "read", "The working the student typed on the Practice page"],
  ["start_practice_set", "write", "Puts questions on the Practice page"],
  ["save_study_plan", "write", "Saves the study plan shown on the Progress page"],
  ["record_attempt", "irreversible", "Saves a mark to the student's record, after the student confirms"],
];

const PRIVACY = [
  ["Your AI key", "Stays in your browser and goes only to the AI provider you chose."],
  ["Your marks and answers", "Stay in your browser (localStorage). PassMark has no server and no database."],
  ["What the AI provider sees", "Your messages and the page data the agents read to answer you."],
  ["What the Formula Library sees", "Only the short request the coach sends it, after you agree. Never your key, marks or answers."],
];

function Diagram() {
  return (
    <svg
      viewBox="0 0 760 450"
      role="img"
      aria-labelledby="diagram-title diagram-desc"
      className="h-auto w-full"
    >
      <title id="diagram-title">How PassMark&apos;s agents run</title>
      <desc id="diagram-desc">
        In the student&apos;s browser, the PassMark page exposes site actions to the agent runtime, where
        the study coach works with a tutor and an examiner. The runtime calls the student&apos;s own AI
        provider, and after consent, the separate Formula Library site.
      </desc>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-board-700" />
        </marker>
      </defs>

      {/* Browser */}
      <rect x="16" y="16" width="532" height="310" rx="18" className="fill-board-50 stroke-board-300" strokeWidth="2" strokeDasharray="7 6" />
      <text x="36" y="44" className="fill-board-800 text-[14px] font-semibold">Student&apos;s browser</text>

      {/* Page */}
      <rect x="36" y="64" width="196" height="240" rx="14" className="fill-white stroke-stone-300" strokeWidth="1.5" />
      <text x="54" y="92" className="fill-ink text-[15px] font-semibold">PassMark page</text>
      <text x="54" y="122" className="fill-stone-600 text-[12px]">Practice · Topics · Progress</text>
      <rect x="54" y="140" width="160" height="34" rx="8" className="fill-chalk-100" />
      <text x="134" y="162" textAnchor="middle" className="fill-ink text-[12px]">Page object (rules)</text>
      <rect x="54" y="186" width="160" height="34" rx="8" className="fill-chalk-100" />
      <text x="134" y="208" textAnchor="middle" className="fill-ink text-[12px]">8 site actions</text>
      <rect x="54" y="232" width="160" height="34" rx="8" className="fill-chalk-100" />
      <text x="134" y="254" textAnchor="middle" className="fill-ink text-[12px]">Marks in localStorage</text>

      {/* Runtime */}
      <rect x="290" y="64" width="240" height="240" rx="14" className="fill-white stroke-stone-300" strokeWidth="1.5" />
      <text x="308" y="92" className="fill-ink text-[15px] font-semibold">Agent runtime</text>
      <rect x="330" y="112" width="160" height="42" rx="10" className="fill-board-800" />
      <text x="410" y="138" textAnchor="middle" className="fill-white text-[13px] font-semibold">study_coach</text>
      <rect x="306" y="214" width="98" height="38" rx="10" className="fill-board-100 stroke-board-300" />
      <text x="355" y="238" textAnchor="middle" className="fill-board-900 text-[13px]">tutor</text>
      <rect x="416" y="214" width="98" height="38" rx="10" className="fill-board-100 stroke-board-300" />
      <text x="465" y="238" textAnchor="middle" className="fill-board-900 text-[13px]">examiner</text>
      <line x1="390" y1="154" x2="360" y2="212" className="stroke-board-700" strokeWidth="1.5" markerEnd="url(#arrow)" />
      <line x1="430" y1="154" x2="460" y2="212" className="stroke-board-700" strokeWidth="1.5" markerEnd="url(#arrow)" />
      <text x="410" y="286" textAnchor="middle" className="fill-stone-500 text-[11px]">all agents call website_* tools</text>

      {/* Page <-> runtime */}
      <line x1="236" y1="203" x2="286" y2="203" className="stroke-board-700" strokeWidth="2" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
      <text x="261" y="194" textAnchor="middle" className="fill-board-800 text-[11px]">actions</text>

      {/* AI provider */}
      <rect x="588" y="100" width="156" height="92" rx="14" className="fill-white stroke-stone-300" strokeWidth="1.5" />
      <text x="666" y="134" textAnchor="middle" className="fill-ink text-[14px] font-semibold">AI provider</text>
      <text x="666" y="156" textAnchor="middle" className="fill-stone-600 text-[12px]">the student&apos;s own key</text>
      <text x="666" y="174" textAnchor="middle" className="fill-stone-600 text-[12px]">(OpenRouter, Otari…)</text>
      <line x1="532" y1="146" x2="584" y2="146" className="stroke-board-700" strokeWidth="2" markerStart="url(#arrow)" markerEnd="url(#arrow)" />

      {/* Formula Library */}
      <line x1="410" y1="306" x2="410" y2="360" className="stroke-chalk-600" strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#arrow)" />
      <text x="420" y="338" className="fill-chalk-600 text-[12px] font-semibold">after the student agrees</text>
      <rect x="290" y="364" width="240" height="66" rx="14" className="fill-white stroke-chalk-600" strokeWidth="1.5" />
      <text x="410" y="392" textAnchor="middle" className="fill-ink text-[14px] font-semibold">Formula Library</text>
      <text x="410" y="414" textAnchor="middle" className="fill-stone-600 text-[12px]">a separate agentic website</text>
    </svg>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="space-y-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-chalk-600">For judges and builders</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-board-900">How PassMark works</h1>
        <p className="mt-2 max-w-2xl text-stone-600">
          PassMark is an open agentic website. It follows the Worldwide Agentic Web MVP specification
          from Cognizant AI Lab: the site publishes its agents, the visitor&apos;s browser runs them, and
          agentic sites can call each other.
        </p>
      </header>

      <section aria-label="Diagram" className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6">
        <Diagram />
      </section>

      <section aria-labelledby="flow">
        <h2 id="flow" className="font-display text-2xl font-semibold text-board-900">In five steps</h2>
        <ol className="mt-4 space-y-3">
          {STEPS.map((s, i) => {
            const tone = toneAt(i);
            return (
              <li key={s.title} className={clsx("flex gap-4 rounded-xl border p-4", tone.card)}>
                <span className={clsx("grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold", tone.badge)}>
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{s.title}</h3>
                  <p className={clsx("mt-1 text-sm", tone.muted)}>{s.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="agents">
        <h2 id="agents" className="font-display text-2xl font-semibold text-board-900">The agents</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-board-950 text-xs uppercase text-board-100">
              <tr>
                <th className="px-4 py-2">Agent</th>
                <th className="px-4 py-2">Role</th>
                <th className="px-4 py-2">What it does</th>
              </tr>
            </thead>
            <tbody>
              {AGENTS.map(([name, role, text], i) => (
                <tr key={name} className={clsx("border-t align-top", toneAt(i).card)}>
                  <td className={clsx("px-4 py-2 font-mono", toneAt(i).heading)}>{name}</td>
                  <td className="whitespace-nowrap px-4 py-2">{role}</td>
                  <td className={clsx("px-4 py-2", toneAt(i).muted)}>{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="actions">
        <h2 id="actions" className="font-display text-2xl font-semibold text-board-900">Site actions</h2>
        <p className="mt-1 text-sm text-stone-600">
          The agents see each one as a tool named <code className="font-mono">website_&lt;name&gt;</code>.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-board-950 text-xs uppercase text-board-100">
              <tr>
                <th className="px-4 py-2">Action</th>
                <th className="px-4 py-2">Effect</th>
                <th className="px-4 py-2">What it does</th>
              </tr>
            </thead>
            <tbody>
              {ACTIONS.map(([name, effect, text], i) => (
                <tr key={name} className={clsx("border-t align-top", toneAt(i).card)}>
                  <td className={clsx("px-4 py-2 font-mono", toneAt(i).heading)}>{name}</td>
                  <td className="px-4 py-2">
                    <span
                      className={
                        effect === "read"
                          ? "rounded-full bg-board-100 px-2 py-0.5 text-xs text-board-800"
                          : effect === "write"
                            ? "rounded-full bg-chalk-100 px-2 py-0.5 text-xs text-amber-900"
                            : "rounded-full bg-red-50 px-2 py-0.5 text-xs text-redpen"
                      }
                    >
                      {effect}
                    </span>
                  </td>
                  <td className={clsx("px-4 py-2", toneAt(i).muted)}>{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="privacy">
        <h2 id="privacy" className="font-display text-2xl font-semibold text-board-900">What goes where</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {PRIVACY.map(([term, text], i) => {
            const tone = toneAt(i);
            return (
              <div key={term} className={clsx("rounded-xl border p-4", tone.card)}>
                <dt className="font-semibold">{term}</dt>
                <dd className={clsx("mt-1 text-sm", tone.muted)}>{text}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section aria-labelledby="links">
        <h2 id="links" className="font-display text-2xl font-semibold text-board-900">Look inside</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <a href="/agent-manifest.json" className="font-mono text-board-700 underline-offset-2 hover:underline">
              /agent-manifest.json
            </a>{" "}
            — the network, its front agent and the site actions
          </li>
          <li>
            <a href="/passmark.network.json" className="font-mono text-board-700 underline-offset-2 hover:underline">
              /passmark.network.json
            </a>{" "}
            — the three agents and their instructions
          </li>
          <li>
            <a href={FORMULA_LIBRARY} className="text-board-700 underline-offset-2 hover:underline">
              Formula Library
            </a>{" "}
            — the partner agentic website
          </li>
          <li>
            <a href={GITHUB} className="text-board-700 underline-offset-2 hover:underline">
              Source code on GitHub
            </a>
          </li>
          <li>
            <Link href="/progress" className="text-board-700 underline-offset-2 hover:underline">
              Try it: load sample progress, then ask for a study plan
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
