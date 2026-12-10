// The reads PassMark shares with other agent sites, through its action bridge.
// The build names the compiled public/bridge/bridge-actions.js in bridge/agent-manifest.json.
// When another site's assistant calls PassMark, the bridge loads it in a hidden frame on
// PassMark's origin, which has no page and none of the visitor's progress. Only names in
// the manifest's "actions.agentTools" reach a partner's agents.
//
// Both reads return only what the public question bank already shows (no answers, no
// marking schemes, nothing about any student), so they are shared with every site.

import type { Difficulty, QuestionBank, QuestionType } from "@/lib/passmark/types";
import type { ActionRegistry } from "../runtime-types";

const BANK_URL = new URL("../data/question-bank.json", import.meta.url).href;

/** Every site on the web. Used only for reads of public data. */
const EVERY_SITE = ["*"];

/**
 * Load the public question bank.
 *
 * :return: The bank JSON.
 */
async function loadBank(): Promise<QuestionBank> {
  const response = await fetch(BANK_URL);
  if (!response.ok) {
    throw new Error(`Could not read the question bank (HTTP ${response.status}).`);
  }
  return (await response.json()) as QuestionBank;
}

async function topicNotes(args: { topic: string }) {
  const bank = await loadBank();
  const topic = bank.topics.find((t) => t.id === args.topic);
  if (!topic) {
    return { ok: false, reason: `There is no topic "${args.topic}".`, field: "topic" };
  }
  return {
    ok: true,
    ...topic,
    questionIds: bank.questions.filter((q) => q.topic === topic.id).map((q) => q.id),
    page: new URL("../topics", import.meta.url).href,
  };
}

async function findQuestions(args: {
  topic?: string;
  difficulty?: Difficulty;
  type?: QuestionType;
  count?: number;
}) {
  const bank = await loadBank();
  const count = Math.min(Math.max(args.count ?? 5, 1), 10);
  const matches = bank.questions.filter(
    (q) =>
      (!args.topic || q.topic === args.topic) &&
      (!args.difficulty || q.difficulty === args.difficulty) &&
      (!args.type || q.type === args.type),
  );
  return {
    ok: true,
    totalMatches: matches.length,
    questions: matches.slice(0, count).map((q) => ({
      id: q.id,
      topic: q.topic,
      difficulty: q.difficulty,
      type: q.type,
      marks: q.marks,
      prompt: q.prompt,
      ...(q.options ? { options: q.options } : {}),
    })),
    page: new URL("../practice", import.meta.url).href,
  };
}

/**
 * Register the shared reads.
 *
 * :param actions: The runtime registry facade with a register(definition) method.
 */
export function registerActions(actions: ActionRegistry): void {
  actions.register<{ topic: string }>({
    name: "get_topic_notes",
    description:
      "Read the teaching notes for one WAEC Mathematics topic: key ideas, common mistakes and its question ids. Topic ids: quadratic-equations, indices-logarithms, sequences-series, trigonometry, statistics, probability.",
    effect: "read",
    availability: "bridge",
    callerOrigins: EVERY_SITE,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["topic"],
      properties: { topic: { type: "string", maxLength: 40 } },
    },
    execute: topicNotes,
  });
  actions.register<Parameters<typeof findQuestions>[0]>({
    name: "find_questions",
    description:
      "Find WAEC-style Mathematics practice questions by topic, difficulty and type, without answers.",
    effect: "read",
    availability: "bridge",
    callerOrigins: EVERY_SITE,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        topic: { type: "string", maxLength: 40 },
        difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
        type: { type: "string", enum: ["objective", "theory"] },
        count: { type: "integer", minimum: 1, maximum: 10 },
      },
    },
    execute: findQuestions,
  });
}
