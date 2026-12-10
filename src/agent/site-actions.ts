// Registers PassMark's operations with the agent runtime.
// agent-manifest.json loads the compiled public/site-actions.js through "actions.module".
// Only the names in "actions.agentTools" become model tools, called website_<name>.
//
// Each action wraps a method on window.PassMark.page, the page object that the Next.js app
// installs before the assistant boots (src/components/assistant-dock.tsx). The pages and
// the assistant share one set of rules in src/lib/passmark/store.ts.

import type { PassMarkStore } from "@/lib/passmark/store";
import type { BreakdownLine, Difficulty, QuestionType, StudyPlanStep } from "@/lib/passmark/types";
import type { ActionRegistry } from "./runtime-types";

/**
 * Return the page object, or fail loudly if the app has not installed it.
 *
 * :return: The PassMark page object.
 */
function page(): PassMarkStore {
  const found = window.PassMark?.page;
  if (!found) {
    throw new Error("PassMark page object is missing: the app did not install it before boot.");
  }
  return found;
}

const TOPIC = {
  type: "string",
  description: "Topic id from website_get_study_state.",
};

const QUESTION_ID = {
  type: "string",
  description: "Question id, such as QE-02, from website_find_questions or the current practice set.",
};

interface QuestionArgs {
  questionId: string;
}

interface FindArgs {
  topic?: string;
  difficulty?: Difficulty;
  type?: QuestionType;
  count?: number;
  unattemptedOnly?: boolean;
}

interface RecordArgs {
  questionId: string;
  marksAwarded: number;
  breakdown: BreakdownLine[];
  comment?: string;
}

interface PlanArgs {
  summary: string;
  steps: StudyPlanStep[];
}

/**
 * Register every site action with the runtime.
 *
 * The runtime checks arguments against inputSchema before execute runs, and asks the
 * student to confirm "irreversible" actions first.
 *
 * :param actions: The runtime registry facade with a register(definition) method.
 */
export function registerActions(actions: ActionRegistry): void {
  const ids = page().questionIds();
  const topics = page().topicIds();

  actions.register<Record<string, never>>({
    name: "get_study_state",
    description:
      "Read the subject, topics with ids, the student's marks per topic, recent attempts, the current practice set, questions with typed answers, the saved study plan and what this site cannot do. Call it before answering about progress or topics, and again in each turn that needs it.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => page().getState(),
  });

  actions.register<{ topic: string }>({
    name: "get_topic_notes",
    description:
      "Read the teaching notes for one topic: key ideas, common mistakes and its question ids. Call it before explaining a topic.",
    effect: "read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["topic"],
      properties: { topic: { ...TOPIC, enum: topics } },
    },
    execute: (args) => page().getTopicNotes(args.topic),
  });

  actions.register<FindArgs>({
    name: "find_questions",
    description:
      "Find practice questions by topic, difficulty and type. Returns questions without answers. Never reveal answers before the student tries.",
    effect: "read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        topic: { ...TOPIC, enum: topics },
        difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
        type: { type: "string", enum: ["objective", "theory"] },
        count: { type: "integer", minimum: 1, maximum: 10, description: "How many, default 5." },
        unattemptedOnly: { type: "boolean", description: "Leave out questions the student already tried." },
      },
    },
    execute: (args) => page().findQuestions(args),
  });

  actions.register<QuestionArgs>({
    name: "get_marking_scheme",
    description:
      "Read one question's marking scheme (mark points with codes such as M1, A1, B1), final answer and worked solution. For marking only: never show the scheme to the student before their answer is marked.",
    effect: "read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["questionId"],
      properties: { questionId: { ...QUESTION_ID, enum: ids } },
    },
    execute: (args) => page().getMarkingScheme(args.questionId),
  });

  actions.register<QuestionArgs>({
    name: "get_student_answer",
    description:
      "Read the working the student typed for one question on the practice page. Call it when the student asks to have an answer marked.",
    effect: "read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["questionId"],
      properties: { questionId: { ...QUESTION_ID, enum: ids } },
    },
    execute: (args) => page().getStudentAnswer(args.questionId),
  });

  actions.register<{ questionIds: string[] }>({
    name: "start_practice_set",
    description:
      "Call it only when the student asks for practice. Puts 1 to 10 questions on the practice page, replacing the current set. Returns the set, or ok false with a reason.",
    effect: "write",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["questionIds"],
      properties: {
        questionIds: {
          type: "array",
          minItems: 1,
          maxItems: 10,
          items: { type: "string", enum: ids },
          description: "Question ids from website_find_questions.",
        },
      },
    },
    execute: (args) => page().startPracticeSet(args, "assistant"),
  });

  actions.register<RecordArgs>({
    name: "record_attempt",
    description:
      "Save a marked theory answer to the student's progress record. Call it only after the examiner has marked the answer, with one breakdown line per mark point in scheme order. The browser asks the student to confirm. A saved mark cannot be removed by the assistant.",
    effect: "irreversible",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["questionId", "marksAwarded", "breakdown"],
      properties: {
        questionId: { ...QUESTION_ID, enum: ids },
        marksAwarded: { type: "integer", minimum: 0, maximum: 20 },
        breakdown: {
          type: "array",
          minItems: 1,
          maxItems: 12,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["code", "awarded"],
            properties: {
              code: { type: "string", maxLength: 4, description: "Mark point code, such as M1." },
              awarded: { type: "boolean" },
              note: { type: "string", maxLength: 200 },
            },
          },
        },
        comment: { type: "string", maxLength: 600, description: "The examiner's short comment." },
      },
    },
    execute: (args) => page().recordAttempt(args, "examiner"),
  });

  actions.register<PlanArgs>({
    name: "save_study_plan",
    description:
      "Call it only when the student asks for a study plan. Saves 1 to 8 steps, each with a topic id, what to focus on and question ids, replacing the saved plan. Base it on marks from website_get_study_state.",
    effect: "write",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["summary", "steps"],
      properties: {
        summary: { type: "string", maxLength: 400 },
        steps: {
          type: "array",
          minItems: 1,
          maxItems: 8,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["topic", "focus", "questionIds"],
            properties: {
              topic: { ...TOPIC, enum: topics },
              focus: { type: "string", maxLength: 300 },
              questionIds: { type: "array", maxItems: 10, items: { type: "string", enum: ids } },
            },
          },
        },
      },
    },
    execute: (args) => page().saveStudyPlan(args),
  });
}
