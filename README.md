# PassMark — WAEC Mathematics study coach

PassMark is an **open agentic website** built for the
[Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/). A small network of
AI agents runs in the student's browser, on the student's own AI key, and works with the
site's own functions:

| Agent | Job |
| --- | --- |
| `study_coach` (front agent) | Talks to the student, sets practice questions, saves marks, builds a study plan |
| `tutor` | Explains a topic step by step from the topic notes, or gives the next step as a hint |
| `examiner` | Marks written working against the WAEC-style marking scheme (M, A and B marks) |
| `formula_library` (partner site) | A separate agentic website the coach asks for formulas, after the student agrees |

It follows the
[Worldwide Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md)
and uses the browser runtime from the
[agentic-web](https://github.com/cognizant-ai-labs/agentic-web) repository.

**Live:** [passmark-lac.vercel.app](https://passmark-lac.vercel.app/) ·
partner site [passmark-formula-library.vercel.app](https://passmark-formula-library.vercel.app/)
· network URL `https://passmark-lac.vercel.app/passmark`

> The questions are original WAEC-style practice questions written for PassMark. They are
> not WAEC past questions.

## Stack

- Next.js 16.5 (App Router, Turbopack, Cache Components), React 19.3
- TypeScript 7 (`tsc`, via `@typescript/native`), with the TypeScript 6 API kept as
  `typescript` for typescript-eslint, which does not support TS 7 yet
- Tailwind CSS 4.3, lucide-react, clsx, self-hosted Fraunces and Plus Jakarta Sans (@fontsource)
- The agentic-web browser runtime (`public/runtime/`, Apache 2.0) and the agentify-website
  build tools (`tools/agentify-website/`)

## Run it locally

Node.js 22 or newer.

```bash
npm install
npm run dev            # PassMark on http://localhost:3000
npm run peer:serve     # Formula Library on http://127.0.0.1:8081 (second terminal)
```

The coach calls the deployed Formula Library by default. To test against the local copy,
put `http://127.0.0.1:8081/formula_library` in `public/passmark.hocon` (`link_labels` and
the coach's `tools`) and `http://127.0.0.1:8081` in `allowed_peers`, set
`NEXT_PUBLIC_FORMULA_LIBRARY_URL=http://127.0.0.1:8081/` in `.env.local`, and run
`npm run agents:build`.

Open http://localhost:3000, open **⚙ AI model settings** in the assistant and connect a
provider (Otari, OpenRouter, Google AI Studio, Groq…). The key stays in your browser.
Use a key with a low spending limit for testing.

The two sites use different host names (`localhost` and `127.0.0.1`) on purpose: on one
host name, a saved key cookie would reach the partner.

## How it fits together

```text
public/
  agent-manifest.json        names the network, its front agent and the site actions
  passmark.hocon             SOURCE of the agent network — edit this
  passmark.network.json      generated from the .hocon — do not edit
  links.json, agent-mcp.json, .well-known/   generated / discovery files
  site.js, site-actions.js, friendly-errors.js, bridge/bridge-actions.js
                             COMPILED from src/agent — not in git, do not edit
  data/question-bank.json    questions, marking schemes, topic notes (single source)
  runtime/                   browser runtime, copied unchanged
src/
  lib/passmark/store.ts      the page object: every rule lives here
  components/assistant-dock.tsx   installs window.PassMark.page, then loads /site.js
  app/                       Home, Practice, Topics, Progress, How it works
src/agent/                   the agent files, in TypeScript
  site.ts                    boots the runtime into #agent-app, confirmation dialog
  site-actions.ts            the site's functions as website_* tools
  friendly-errors.ts         turns raw provider errors in the chat into plain advice
  bridge/bridge-actions.ts   public reads shared with other agent sites
  runtime-types.ts           types for the parts of the runtime these files use
scripts/compile-agent.mjs    compiles src/agent to public/ with esbuild
peer/formula-library/        the partner agentic website (plain static site)
tools/agentify-website/      build and check scripts, templates and references
```

The pages and the assistant call the same methods on `PassMarkStore`, so the assistant can
never do anything the page would refuse. The assistant lives in the root layout, so the
chat survives navigation.

### Site actions

| Tool the model sees | Effect | Wraps |
| --- | --- | --- |
| `website_get_study_state` | read | `getState()` |
| `website_get_topic_notes` | read | `getTopicNotes()` |
| `website_find_questions` | read | `findQuestions()` (no answers) |
| `website_get_marking_scheme` | read | `getMarkingScheme()` |
| `website_get_student_answer` | read | `getStudentAnswer()` (the working typed on the Practice page) |
| `website_start_practice_set` | write | `startPracticeSet()` |
| `website_save_study_plan` | write | `saveStudyPlan()` |
| `website_record_attempt` | irreversible — the student confirms in a dialog | `recordAttempt()` |

Other agent sites that call PassMark get only `get_topic_notes` and `find_questions`,
through the bridge, and never any student's data.

## The agent files are TypeScript

The runtime loads its site files by URL from `public/`, so they must be plain JavaScript
modules. They are written in TypeScript in `src/agent/`, type-checked with the rest of the
app (`npm run typecheck`), and compiled one file at a time into `public/` by
`npm run agent:compile`. `npm run dev`, `npm run build` and `npm run agents:build` run that
step first; use `npm run agent:watch` alongside `next dev` to recompile on save. The
compiled files are git-ignored, so `src/agent/` is the only source.

On Vercel, keep the PassMark project's build command as `npm run build` (the default), so
the compile step runs.

The browser runtime in `public/runtime/` stays as published by Cognizant AI Lab, and the
Formula Library (`peer/formula-library/`) stays plain JavaScript, because it is a static
site with no build step.

## Changing the agents

Edit `public/passmark.hocon` or `public/agent-manifest.json`, then:

```bash
npm run agents:build   # writes passmark.network.json and the discovery files
npm run agents:check   # checks without writing
```

Add questions to `public/data/question-bank.json`. Theory questions need a
`markingScheme` with one entry per mark point.

## Deploying (two Vercel projects)

1. **Formula Library:** new Vercel project with root directory `peer/formula-library`
   (no framework, no build). `vercel.json` there sets the CORS headers.
2. **PassMark:** new Vercel project at the repo root. `next.config.ts` sets the CORS
   headers on the public agent files and the CSP on `runtime/sandbox-worker.js`.
3. The partner URL is already set to the deployed Formula Library
   (`public/passmark.hocon` and `allowed_peers` in `public/agent-manifest.json`). If its
   domain changes, update both and run `npm run agents:build`.
4. `NEXT_PUBLIC_FORMULA_LIBRARY_URL` defaults to the deployed Formula Library home page;
   set it on the Vercel project only to override it.
5. Check both from the command line:

   ```bash
   node tools/agentify-website/scripts/check_partner.mjs https://passmark-formula-library.vercel.app/formula_library --origin https://passmark-lac.vercel.app
   node tools/agentify-website/scripts/check_partner.mjs https://passmark-lac.vercel.app/passmark
   ```

6. List both sites in the challenge repo's `docs/agentic_websites.md` if you want others to
   find them.

## Submission checklist (deadline 11 January 2027, 16:00 UTC)

- [ ] Public URL with `agent-manifest.json`, the network file, the runtime and the chat
- [ ] Text description of features
- [ ] Video under 2 minutes, in your own voice, on YouTube (public)
- [ ] Screenshots
- [ ] Link to the Formula Library as a shared tool/service

## Known limits

- Progress is kept in this browser's localStorage only.
- `write` actions run without a dialog in this runtime; only `record_attempt` asks.
- Every agent can see every `website_*` tool; agents are scoped by their instructions.
- The network file, including the agents' instructions, is public.
- The LLM provider must allow browser (CORS) calls.

## Licence

PassMark's own code: add your licence. `public/runtime/`, `peer/formula-library/runtime/`
and `tools/agentify-website/` are from cognizant-ai-labs/agentic-web (Apache 2.0, see
`tools/agentify-website/LICENSE`).
