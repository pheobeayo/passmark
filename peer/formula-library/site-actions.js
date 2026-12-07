// Registers the Formula Library's read with the agent runtime on its own page.
import { App } from "./script.js";

export function registerActions(actions) {
  actions.register({
    name: "find_formulas",
    description: "Find Mathematics formulas by words in their name, topic or use, such as 'quadratic', 'sum geometric' or 'sine rule'. Returns each formula with what it is used for, and the page link. Call it before answering about any formula.",
    effect: "read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        query: { type: "string", maxLength: 80, description: "A few words, such as 'sum geometric'." },
      },
    },
    execute: (args) => App.page.findFormulas(args),
  });
}
