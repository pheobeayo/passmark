// The Formula Library page. App.page holds the page's only operation: reading formulas.
import { FORMULAS } from "./formulas.js";

export class App {
  static page = {
    /**
     * Find formulas by words in their name, topic or use.
     *
     * :param args: {query?: string, topic?: string}
     * :return: {ok: true, formulas, page} with the matching formulas.
     */
    findFormulas(args = {}) {
      const query = (args.query ?? "").toLowerCase().trim();
      const words = query.split(/\s+/).filter(Boolean);
      const found = FORMULAS.filter((f) => {
        if (args.topic && f.topic.toLowerCase() !== args.topic.toLowerCase()) {
          return false;
        }
        const text = `${f.name} ${f.topic} ${f.use}`.toLowerCase();
        return words.every((w) => text.includes(w));
      });
      return {
        ok: true,
        formulas: found.length ? found : [],
        topics: [...new Set(FORMULAS.map((f) => f.topic))],
        page: new URL("./", import.meta.url).href,
      };
    },
  };

  static render() {
    const list = document.querySelector("#formula-list");
    const input = document.querySelector("#formula-search");
    const draw = () => {
      const { formulas } = App.page.findFormulas({ query: input.value });
      list.replaceChildren(
        ...formulas.map((f) => {
          const item = document.createElement("li");
          item.className = "formula";
          const name = document.createElement("h3");
          name.textContent = f.name;
          const topic = document.createElement("span");
          topic.className = "topic";
          topic.textContent = f.topic;
          const formula = document.createElement("p");
          formula.className = "expr";
          formula.textContent = f.formula;
          const use = document.createElement("p");
          use.textContent = f.use;
          item.append(topic, name, formula, use);
          return item;
        }),
      );
    };
    input.addEventListener("input", draw);
    draw();
  }
}

if (typeof window !== "undefined") {
  App.render();
}
