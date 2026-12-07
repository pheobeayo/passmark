// The reads PassMark shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls PassMark, the bridge loads this in a hidden frame on PassMark's origin, which has
// no page and none of the visitor's progress. Only names in the manifest's
// "actions.agentTools" reach a partner's agents.
//
// Both reads return only what the public question bank already shows (no answers, no
// marking schemes, nothing about any student), so they are shared with every site.

const BANK_URL = new URL("../data/question-bank.json", import.meta.url).href;

/**
 * Load the public question bank.
 *
 * :return: The bank JSON.
 */
async function loadBank() {
  const response = await fetch(BANK_URL);
  if (!response.ok) {
    throw new Error(`Could not read the question bank (HTTP ${response.status}).`);
  }
  return response.json();
}

class BridgeActions {
  /**
   * Every site on the web. Used only for reads of public data.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register({
      name: "get_topic_notes",
      description: "Read the teaching notes for one WAEC Mathematics topic: key ideas, common mistakes and its question ids. Topic ids: quadratic-equations, indices-logarithms, sequences-series, trigonometry, statistics, probability.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["topic"],
        properties: { topic: { type: "string", maxLength: 40 } },
      },
      execute: BridgeActions.topicNotes,
    });
    actions.register({
      name: "find_questions",
      description: "Find WAEC-style Mathematics practice questions by topic, difficulty and type, without answers.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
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
      execute: BridgeActions.findQuestions,
    });
  }

  static async topicNotes(args) {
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

  static async findQuestions(args) {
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
}

export const registerActions = BridgeActions.registerActions;
