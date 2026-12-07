// The read the Formula Library shares with every agent site, through its action bridge.
// It returns only the public formulas this page shows, so it is shared with "*".
import { FORMULAS } from "../formulas.js";

export function registerActions(actions) {
  actions.register({
    name: "find_formulas",
    description: "Find Mathematics formulas by words in their name, topic or use, such as 'quadratic', 'sum geometric' or 'sine rule'. Returns each formula with what it is used for, and the page link. Call it before answering about any formula.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        query: { type: "string", maxLength: 80 },
      },
    },
    execute(args) {
      const words = (args.query ?? "").toLowerCase().split(/\s+/).filter(Boolean);
      const formulas = FORMULAS.filter((f) => {
        const text = `${f.name} ${f.topic} ${f.use}`.toLowerCase();
        return words.every((w) => text.includes(w));
      });
      return { ok: true, formulas, page: new URL("../", import.meta.url).href };
    },
  });
}
