// The page object. Every rule about questions, attempts, practice sets and study plans
// lives here. The React pages and the assistant's site actions (public/site-actions.js)
// call the same methods, so the assistant can never do something the page would refuse.
//
// Each operation returns plain JSON. A refusal is {ok: false, reason} and changes nothing.

import bankJson from "../../../public/data/question-bank.json";
import type {
  Attempt,
  BreakdownLine,
  Difficulty,
  PersistedState,
  PracticeSet,
  Question,
  QuestionBank,
  QuestionType,
  Refusal,
  Snapshot,
  StudyPlan,
  StudyPlanStep,
} from "./types";

export const BANK = bankJson as QuestionBank;

/** The partner site's own page, for the assistant to link to. Set it per deployment. */
export const FORMULA_LIBRARY_URL =
  process.env.NEXT_PUBLIC_FORMULA_LIBRARY_URL ?? "https://passmark-formula-library.vercel.app/";

const STORAGE_KEY = "passmark:v1";
const MAX_ATTEMPTS_KEPT = 500;
const MAX_DRAFT_LENGTH = 4000;

const EMPTY: PersistedState = {
  attempts: [],
  drafts: {},
  currentSet: null,
  studyPlan: null,
};

type Listener = () => void;

function newId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function refuse(reason: string, field?: string): Refusal {
  return field ? { ok: false, reason, field } : { ok: false, reason };
}

/** A question without its answer, marking scheme or worked solution. */
function publicQuestion(q: Question) {
  return {
    id: q.id,
    topic: q.topic,
    difficulty: q.difficulty,
    type: q.type,
    marks: q.marks,
    prompt: q.prompt,
    ...(q.options ? { options: q.options } : {}),
  };
}

export class PassMarkStore {
  private snapshot: Snapshot = { ...EMPTY, version: 0, hydrated: false };
  private listeners = new Set<Listener>();

  // ---- React plumbing -------------------------------------------------------------

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): Snapshot => this.snapshot;

  private static SERVER_SNAPSHOT: Snapshot = { ...EMPTY, version: 0, hydrated: false };
  getServerSnapshot = (): Snapshot => PassMarkStore.SERVER_SNAPSHOT;

  /** Load saved progress from this browser. Safe to call more than once. */
  hydrate(): void {
    if (this.snapshot.hydrated || typeof window === "undefined") {
      return;
    }
    let saved: Partial<PersistedState> = {};
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      saved = raw ? (JSON.parse(raw) as Partial<PersistedState>) : {};
    } catch {
      saved = {};
    }
    this.snapshot = {
      attempts: Array.isArray(saved.attempts) ? saved.attempts : [],
      drafts: saved.drafts && typeof saved.drafts === "object" ? saved.drafts : {},
      currentSet: saved.currentSet ?? null,
      studyPlan: saved.studyPlan ?? null,
      version: 0,
      hydrated: true,
    };
    this.emit();
  }

  private commit(next: Partial<PersistedState>): void {
    this.snapshot = {
      ...this.snapshot,
      ...next,
      version: this.snapshot.version + 1,
    };
    try {
      const { attempts, drafts, currentSet, studyPlan } = this.snapshot;
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ attempts, drafts, currentSet, studyPlan }),
      );
    } catch {
      // Storage can be full or blocked. The page keeps working for this visit.
    }
    this.emit();
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  // ---- Lookups --------------------------------------------------------------------

  topicIds(): string[] {
    return BANK.topics.map((t) => t.id);
  }

  questionIds(): string[] {
    return BANK.questions.map((q) => q.id);
  }

  question(id: string): Question | undefined {
    return BANK.questions.find((q) => q.id === id);
  }

  topicName(id: string): string {
    return BANK.topics.find((t) => t.id === id)?.name ?? id;
  }

  // ---- Reads ----------------------------------------------------------------------

  /** Per-topic marks, from every attempt in this browser. */
  progressByTopic() {
    return BANK.topics.map((topic) => {
      const attempts = this.snapshot.attempts.filter((a) => a.topic === topic.id);
      const scored = attempts.reduce((sum, a) => sum + a.marksAwarded, 0);
      const possible = attempts.reduce((sum, a) => sum + a.maxMarks, 0);
      return {
        topic: topic.id,
        name: topic.name,
        attempts: attempts.length,
        marksScored: scored,
        marksPossible: possible,
        percent: possible ? Math.round((scored / possible) * 100) : null,
        questionsInBank: BANK.questions.filter((q) => q.topic === topic.id).length,
      };
    });
  }

  /** Everything the assistant needs to orient itself, without answers or schemes. */
  getState() {
    const s = this.snapshot;
    return {
      subject: BANK.subject,
      note: BANK.note,
      today: new Date().toISOString().slice(0, 10),
      version: s.version,
      topics: BANK.topics.map((t) => ({ id: t.id, name: t.name, summary: t.summary })),
      progress: this.progressByTopic(),
      recentAttempts: s.attempts.slice(-10).map((a) => ({
        questionId: a.questionId,
        topic: a.topic,
        marks: `${a.marksAwarded}/${a.maxMarks}`,
        markedBy: a.markedBy,
        at: a.at,
      })),
      currentSet: s.currentSet,
      questionsWithDraftAnswers: Object.keys(s.drafts).filter((id) => s.drafts[id]?.trim()),
      studyPlan: s.studyPlan,
      pages: {
        practice: "/practice",
        progress: "/progress",
        topics: "/topics",
      },
      partners: [
        {
          name: "Formula Library",
          offers: "Mathematics formulas and definitions",
          link: FORMULA_LIBRARY_URL,
        },
      ],
      cannotDo: [
        "mark English, science or any subject other than Mathematics",
        "give real WAEC past questions or predict exam questions",
        "register a student for an exam or show official results",
        "send results to parents or schools",
      ],
    };
  }

  getTopicNotes(topicId: string) {
    const topic = BANK.topics.find((t) => t.id === topicId);
    if (!topic) {
      return refuse(`There is no topic "${topicId}".`, "topic");
    }
    return {
      ok: true as const,
      ...topic,
      questionIds: BANK.questions.filter((q) => q.topic === topicId).map((q) => q.id),
    };
  }

  findQuestions(args: {
    topic?: string;
    difficulty?: Difficulty;
    type?: QuestionType;
    count?: number;
    unattemptedOnly?: boolean;
  }) {
    if (args.topic && !this.topicIds().includes(args.topic)) {
      return refuse(`There is no topic "${args.topic}".`, "topic");
    }
    const attempted = new Set(this.snapshot.attempts.map((a) => a.questionId));
    const count = Math.min(Math.max(args.count ?? 5, 1), 10);
    const matches = BANK.questions.filter(
      (q) =>
        (!args.topic || q.topic === args.topic) &&
        (!args.difficulty || q.difficulty === args.difficulty) &&
        (!args.type || q.type === args.type) &&
        (!args.unattemptedOnly || !attempted.has(q.id)),
    );
    return {
      ok: true as const,
      totalMatches: matches.length,
      questions: matches.slice(0, count).map(publicQuestion),
    };
  }

  /** The marking scheme for one question. Only the examiner and the page's reveal use it. */
  getMarkingScheme(questionId: string) {
    const q = this.question(questionId);
    if (!q) {
      return refuse(`There is no question "${questionId}".`, "questionId");
    }
    return {
      ok: true as const,
      id: q.id,
      prompt: q.prompt,
      type: q.type,
      totalMarks: q.marks,
      ...(q.type === "objective"
        ? { correctOption: q.answer, options: q.options }
        : { markPoints: q.markingScheme?.points ?? [], finalAnswer: q.markingScheme?.finalAnswer }),
      workedSolution: q.workedSolution,
    };
  }

  /** The working the student typed on the practice page for one question. */
  getStudentAnswer(questionId: string) {
    const q = this.question(questionId);
    if (!q) {
      return refuse(`There is no question "${questionId}".`, "questionId");
    }
    const answer = this.snapshot.drafts[questionId]?.trim() ?? "";
    if (!answer) {
      return refuse(
        `The student has not typed an answer to ${questionId} on the practice page yet.`,
        "questionId",
      );
    }
    return { ok: true as const, questionId, prompt: q.prompt, totalMarks: q.marks, answer };
  }

  // ---- Writes ---------------------------------------------------------------------

  /** Put a set of questions on the practice page. The previous set is replaced. */
  startPracticeSet(args: { questionIds: string[] }, createdBy: PracticeSet["createdBy"] = "assistant") {
    const ids = [...new Set(args.questionIds)];
    if (ids.length === 0 || ids.length > 10) {
      return refuse("A practice set needs between 1 and 10 questions.", "questionIds");
    }
    const unknown = ids.filter((id) => !this.question(id));
    if (unknown.length) {
      return refuse(`These questions do not exist: ${unknown.join(", ")}.`, "questionIds");
    }
    const set: PracticeSet = {
      id: newId("set"),
      questionIds: ids,
      createdAt: new Date().toISOString(),
      createdBy,
    };
    this.commit({ currentSet: set });
    return { ok: true as const, practiceSet: set, page: "/practice" };
  }

  saveDraft(questionId: string, text: string): void {
    if (!this.question(questionId)) {
      return;
    }
    this.commit({
      drafts: { ...this.snapshot.drafts, [questionId]: text.slice(0, MAX_DRAFT_LENGTH) },
    });
  }

  /** The read-only check that recordAttempt runs first. The confirmation dialog uses it too. */
  checkAttempt(args: {
    questionId: string;
    marksAwarded: number;
    breakdown?: BreakdownLine[];
  }) {
    const q = this.question(args.questionId);
    if (!q) {
      return refuse(`There is no question "${args.questionId}".`, "questionId");
    }
    if (!Number.isInteger(args.marksAwarded) || args.marksAwarded < 0 || args.marksAwarded > q.marks) {
      return refuse(`Marks for ${q.id} must be a whole number from 0 to ${q.marks}.`, "marksAwarded");
    }
    if (args.breakdown && q.markingScheme) {
      const fromBreakdown = args.breakdown.reduce((sum, line, i) => {
        const point = q.markingScheme!.points[i];
        return sum + (line.awarded && point ? point.marks : 0);
      }, 0);
      if (args.breakdown.length !== q.markingScheme.points.length) {
        return refuse(
          `The breakdown must have one line per mark point (${q.markingScheme.points.length}).`,
          "breakdown",
        );
      }
      if (fromBreakdown !== args.marksAwarded) {
        return refuse(
          `The breakdown adds up to ${fromBreakdown}, not ${args.marksAwarded}.`,
          "marksAwarded",
        );
      }
    }
    return {
      ok: true as const,
      questionId: q.id,
      topic: this.topicName(q.topic),
      marks: `${args.marksAwarded} out of ${q.marks}`,
    };
  }

  /** Save a marked attempt to the student's record. The assistant cannot remove one. */
  recordAttempt(
    args: { questionId: string; marksAwarded: number; breakdown?: BreakdownLine[]; comment?: string },
    markedBy: Attempt["markedBy"] = "examiner",
  ) {
    const check = this.checkAttempt(args);
    if (!check.ok) {
      return check;
    }
    const q = this.question(args.questionId)!;
    const attempt: Attempt = {
      id: newId("att"),
      questionId: q.id,
      topic: q.topic,
      marksAwarded: args.marksAwarded,
      maxMarks: q.marks,
      markedBy,
      ...(args.breakdown ? { breakdown: args.breakdown } : {}),
      ...(args.comment ? { comment: args.comment.slice(0, 600) } : {}),
      at: new Date().toISOString(),
    };
    this.commit({ attempts: [...this.snapshot.attempts, attempt].slice(-MAX_ATTEMPTS_KEPT) });
    return { ok: true as const, attempt, progress: this.progressByTopic() };
  }

  /** Check an objective answer on the page and record it. */
  answerObjective(questionId: string, chosen: string) {
    const q = this.question(questionId);
    if (!q || q.type !== "objective") {
      return refuse("That is not an objective question.", "questionId");
    }
    const correct = chosen === q.answer;
    const result = this.recordAttempt({ questionId, marksAwarded: correct ? q.marks : 0 }, "page");
    return { ...result, correct, correctOption: q.answer };
  }

  /** Replace the study plan. The previous plan is overwritten. */
  saveStudyPlan(args: { summary: string; steps: StudyPlanStep[] }) {
    if (!args.summary?.trim()) {
      return refuse("A study plan needs a short summary.", "summary");
    }
    if (!Array.isArray(args.steps) || args.steps.length === 0 || args.steps.length > 8) {
      return refuse("A study plan needs between 1 and 8 steps.", "steps");
    }
    for (const step of args.steps) {
      if (!this.topicIds().includes(step.topic)) {
        return refuse(`There is no topic "${step.topic}".`, "steps");
      }
      const unknown = (step.questionIds ?? []).filter((id) => !this.question(id));
      if (unknown.length) {
        return refuse(`These questions do not exist: ${unknown.join(", ")}.`, "steps");
      }
    }
    const plan: StudyPlan = {
      createdAt: new Date().toISOString(),
      summary: args.summary.trim().slice(0, 400),
      steps: args.steps.map((s) => ({
        topic: s.topic,
        focus: s.focus.slice(0, 300),
        questionIds: s.questionIds ?? [],
      })),
    };
    this.commit({ studyPlan: plan });
    return { ok: true as const, studyPlan: plan, page: "/progress" };
  }

  /**
   * Page only: replace this browser's marks with a realistic sample history, so a visitor
   * (or a judge) can ask for a study plan straight away. Strong in statistics and indices,
   * weak in probability and sequences. The assistant has no action for this.
   */
  loadSampleProgress(): void {
    const sample: [string, number, boolean[] | null, string?][] = [
      ["ST-01", 1, null],
      ["ST-02", 3, [true, true, true], "Clear ordering and correct median and range."],
      ["IL-01", 1, null],
      ["IL-02", 3, [true, true, true], "Good: 32 written as 2⁵ and indices equated."],
      ["IL-03", 2, [true, true, false, false], "log₅ 25 is 2, not 5, because 25 = 5². That changed the final answer."],
      ["TR-01", 1, null],
      ["TR-02", 1, [true, false, false], "Right ratio, but sin 60° is √3/2, not 1/2."],
      ["QE-01", 1, null],
      ["QE-02", 2, [true, true, false], "Found x = 3 but dropped the second root, x = 1/2."],
      ["QE-03", 1, [true, false, false, false], "Discriminant should be 16 + 24 = 40: watch the sign of c."],
      ["SS-01", 0, null],
      ["SS-02", 2, [true, true, false, false], "Equations right; solving slip gave d = 5. Check the subtraction."],
      ["PR-01", 0, null],
      ["PR-02", 1, [true, false, false, false], "(a) Right method, but 20/56 simplifies to 5/14, not 5/12. (b) Only one order was counted: add 3/8 × 5/7."],
    ];
    const start = Date.now() - 9 * 24 * 60 * 60 * 1000;
    const attempts: Attempt[] = [];
    sample.forEach(([questionId, marks, awarded, comment], i) => {
      const q = this.question(questionId);
      if (!q) return;
      const breakdown =
        awarded && q.markingScheme
          ? q.markingScheme.points.map((p, j) => ({ code: p.code, awarded: awarded[j] ?? false }))
          : undefined;
      attempts.push({
        id: newId("att"),
        questionId,
        topic: q.topic,
        marksAwarded: marks,
        maxMarks: q.marks,
        markedBy: q.type === "theory" ? "examiner" : "page",
        ...(breakdown ? { breakdown } : {}),
        ...(comment ? { comment } : {}),
        at: new Date(start + i * 15 * 60 * 60 * 1000).toISOString(),
      });
    });
    this.commit({ attempts, studyPlan: null });
  }

  /** Page only: wipe this browser's progress. The assistant has no action for this. */
  resetProgress(): void {
    this.commit({ ...EMPTY });
  }
}

export const passmark = new PassMarkStore();
