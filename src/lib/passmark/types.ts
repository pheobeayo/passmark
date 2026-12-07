// Shapes of the question bank (public/data/question-bank.json) and of the page state.

export type Difficulty = "easy" | "medium" | "hard";
export type QuestionType = "objective" | "theory";

export interface Topic {
  id: string;
  name: string;
  summary: string;
  keyIdeas: string[];
  commonMistakes: string[];
}

export interface MarkPoint {
  code: string;
  marks: number;
  description: string;
}

export interface Question {
  id: string;
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  marks: number;
  prompt: string;
  options?: { key: string; text: string }[];
  answer?: string;
  markingScheme?: { points: MarkPoint[]; finalAnswer: string };
  workedSolution: string;
}

export interface QuestionBank {
  version: number;
  subject: string;
  note: string;
  topics: Topic[];
  questions: Question[];
}

export interface BreakdownLine {
  code: string;
  awarded: boolean;
  note?: string;
}

export interface Attempt {
  id: string;
  questionId: string;
  topic: string;
  marksAwarded: number;
  maxMarks: number;
  /** "page" for objective answers checked by the page, "examiner" for the agent's marking. */
  markedBy: "page" | "examiner";
  breakdown?: BreakdownLine[];
  comment?: string;
  at: string;
}

export interface PracticeSet {
  id: string;
  questionIds: string[];
  createdAt: string;
  createdBy: "student" | "assistant";
}

export interface StudyPlanStep {
  topic: string;
  focus: string;
  questionIds: string[];
}

export interface StudyPlan {
  createdAt: string;
  summary: string;
  steps: StudyPlanStep[];
}

export interface PersistedState {
  attempts: Attempt[];
  drafts: Record<string, string>;
  currentSet: PracticeSet | null;
  studyPlan: StudyPlan | null;
}

export interface Snapshot extends PersistedState {
  version: number;
  hydrated: boolean;
}

/** What every operation returns when it refuses: nothing changed. */
export interface Refusal {
  ok: false;
  reason: string;
  field?: string;
}
