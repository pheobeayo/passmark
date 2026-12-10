// Mounts the assistant inside the page. The app loads the compiled public/site.js as a
// module after installing the page object (src/components/assistant-dock.tsx).
// Adapted from the agentify-website skill's templates/site.js.
//
// PassMark is a Next.js app, so there is no page script to import. reviewDetails() below
// uses the page object the app installs as window.PassMark.page.

import type { PassMarkStore } from "@/lib/passmark/store";
import type { BreakdownLine } from "@/lib/passmark/types";
import type { ConsentDecision, Engine, PendingAction, RuntimeModule } from "./runtime-types";

interface DialogWords {
  title: string;
  sentence: string;
  confirm: string;
  decline: string;
}

interface DialogContent extends DialogWords {
  details: Record<string, string>;
  refusal?: string;
  exact: string;
}

type Details = Record<string, string> & { refusal?: string };

function page(): PassMarkStore {
  const found = window.PassMark?.page;
  if (!found) {
    throw new Error("PassMark page object is missing: the app did not install it before boot.");
  }
  return found;
}

/**
 * Boots the browser runtime in the page's assistant section.
 *
 * It points the runtime at this folder, so the manifest, network and actions load from
 * the same place as the page. Before each irreversible action, it shows its own
 * confirmation dialog, written for the visitor.
 */
export class AssistantMount {
  /** The first chat message once the visitor has a key: what the assistant can do here. */
  static GREETING =
    "Hi! I'm your PassMark study coach for WAEC-style Mathematics. I can explain a topic, set you practice questions, mark your written working the way an examiner would, and plan what to study next. I can also look up formulas in the Formula Library.";

  /**
   * The confirmation dialog's words for each irreversible action. Each button is named
   * after what it does, so that "Cancel" never has two meanings.
   */
  static DIALOGS: Record<string, DialogWords> = {
    record_attempt: {
      title: "Save this mark to your progress?",
      sentence:
        "The examiner's mark below will be added to your progress record in this browser. The assistant cannot remove it afterwards; you can reset all progress yourself on the Progress page.",
      confirm: "Save the mark",
      decline: "Don't save",
    },
  };

  static engine: Engine | null = null;
  static defaultReview: Engine["onActionConfirm"];
  static defaultConsent: Engine["onConsent"];

  /**
   * Boot the runtime and report the result in the status line.
   *
   * :return: The runtime engine, or null when boot failed.
   */
  static async start(): Promise<Engine | null> {
    const status = document.querySelector<HTMLElement>("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      // Plain advice in place of raw provider errors (see friendly-errors.ts).
      const { installFriendlyErrors } = await import("./friendly-errors.js");
      installFriendlyErrors();
      // Load the runtime here, so a missing or broken runtime is reported too. Its URL is
      // built at run time, so the compiler leaves this import alone.
      const runtimeUrl = new URL("runtime/index.js", siteBase).href;
      const { boot } = (await import(/* webpackIgnore: true */ runtimeUrl)) as RuntimeModule;
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      const engine = booted.engine;
      AssistantMount.engine = engine;
      AssistantMount.defaultReview = engine.onActionConfirm;
      engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = engine.onConsent;
      engine.onConsent = AssistantMount.consent;
      // Without a key the chat cannot answer yet. This is the same test as the
      // runtime's "API key required" badge in runtime/ui.js.
      const needsKey = !engine.mockLLM && (!engine.byokKey || engine.byokKey === "demo");
      if (status) {
        status.textContent = needsKey
          ? "Assistant needs your AI provider key. Add it in AI model settings below."
          : "Assistant connected to this page.";
      }
      if (!needsKey) {
        AssistantMount.greet();
      }
      return engine;
    } catch (error) {
      // The page must keep working without the assistant.
      if (status) {
        status.textContent = "The assistant could not load. You can still use the page directly.";
      }
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  /**
   * Replace the runtime's general first chat message with GREETING. "New chat" keeps the
   * first message, so the greeting stays for the whole visit.
   */
  static greet(): void {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }

  /**
   * Ask the visitor to confirm actions before they run. One of this page's actions listed
   * in DIALOGS gets this page's dialog. Anything else, such as a partner site's action,
   * gets the runtime's own dialog.
   *
   * :param items: The actions waiting for confirmation.
   * :return: True when the visitor confirms.
   * :raises Error: The site's reason, when its own check refuses the action, or when a
   *   chat form bundles one of this page's DIALOGS actions with other actions.
   */
  static async review(items: PendingAction[]): Promise<boolean> {
    let confirmed = false;
    const pageOrigin = new URL(document.URL).origin;
    // This page's dialog shows one action with its details and runs the site's own check.
    // A chat form that bundles such an action with others would skip both, so nothing runs.
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(
            `Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation, so ask the assistant to do that on its own.`,
          );
        }
      }
    }
    // A partner's action can have the same name as one of this page's. It gets the
    // runtime's dialog, which names the partner's origin, and this page's check never runs.
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) {
        // A dialog would offer a button that cannot work. The runtime runs nothing
        // and gives the agent this reason as an "Error from tool" message.
        throw new Error(content.refusal);
      }
      confirmed = await new Promise<boolean>((resolve) => AssistantMount.openDialog(content, resolve));
    } else {
      confirmed = await AssistantMount.defaultReview(items);
    }
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  /**
   * Ask the visitor, with the runtime's consent card, whether to contact a partner site.
   * Focus the card while it waits, then put focus back in the chat.
   *
   * :param info: What the card shows, such as the partner's label and host and the request.
   * :return: The card's answer, unchanged: "allow", "always" or "decline".
   */
  static async consent(info: unknown): Promise<ConsentDecision> {
    // defaultConsent() adds the card at once. The card has no role, and the stylesheet
    // hides the status line while it waits, so name the card and focus its title.
    const answer = AssistantMount.defaultConsent(info);
    AssistantMount.focusConsentCard();
    const decision = await answer;
    // Answering the card removes its buttons, so focus may fall to the page body.
    AssistantMount.keepFocusInChat();
    return decision;
  }

  /**
   * Name the newest consent card after its title, for screen readers. Move focus to that
   * title when focus is in the chat or on the page body, not from the page's own form.
   */
  static focusConsentCard(): void {
    const cards = document.querySelectorAll<HTMLElement>("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card?.querySelector<HTMLElement>(".ns-consent-title");
    if (!card || !title) {
      return;
    }
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent ?? "");
    // A visitor typing in the page's own form keeps focus, and their keystrokes.
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) {
      return;
    }
    // tabIndex -1 lets the title take focus. Enter cannot activate a title, so a stray
    // Enter answers nothing.
    title.tabIndex = -1;
    title.focus();
  }

  /**
   * Work out what the dialog says for one action: its words from DIALOGS, the readable
   * details and the exact call. This is plain data, so tests can check it.
   *
   * :param item: An action waiting for confirmation.
   * :return: The dialog's words, details, exact call text and the site's refusal, if any.
   */
  static dialogContent(item: PendingAction): DialogContent {
    let details: Details = {};
    try {
      details = AssistantMount.reviewDetails(item.action, item.arguments);
    } catch (error) {
      // The dialog then opens the exact call, and the visitor decides.
      console.error("Could not add details to the confirmation dialog", error);
    }
    const { refusal, ...shown } = details;
    return {
      ...AssistantMount.DIALOGS[item.action],
      details: shown,
      refusal,
      exact: `${item.action} on ${item.origin} (${item.effect})\n${JSON.stringify(item.arguments, null, 2)}`,
    };
  }

  /**
   * Give the readable details of one irreversible action from the page's own read-only
   * check, so no rule is copied here. When that check refuses the call, return
   * {refusal: reason}, and review() opens no dialog.
   *
   * :param action: The action name.
   * :param args: The action's arguments.
   * :return: Details by label, {refusal: reason}, or {} when the action has none.
   */
  static reviewDetails(action: string, args: Record<string, unknown>): Details {
    if (action !== "record_attempt") {
      return {};
    }
    const attempt = args as {
      questionId: string;
      marksAwarded: number;
      breakdown?: BreakdownLine[];
      comment?: string;
    };
    // The same read-only check recordAttempt runs first, so the dialog shows what it saves.
    const check = page().checkAttempt(attempt);
    if (!check.ok) {
      return { refusal: check.reason };
    }
    const details: Details = {
      Question: check.questionId,
      Topic: check.topic,
      Mark: check.marks,
    };
    if (Array.isArray(attempt.breakdown)) {
      details["Mark points"] = attempt.breakdown
        .map((line) => `${line.code} ${line.awarded ? "✓" : "✗"}`)
        .join("  ");
    }
    if (attempt.comment) {
      details["Examiner's comment"] = attempt.comment;
    }
    return details;
  }

  /**
   * Open the confirmation dialog: a question, a plain sentence, the readable details,
   * the exact call under "Technical details", and two buttons.
   *
   * :param content: What the dialog says, from dialogContent().
   * :param resolve: Receives true when the visitor confirms, and false otherwise.
   */
  static openDialog(content: DialogContent, resolve: (confirmed: boolean) => void): void {
    const dialog = document.createElement("dialog");
    dialog.className = "assistant-review";
    dialog.setAttribute("aria-labelledby", "assistant-review-title");
    const heading = document.createElement("h2");
    heading.id = "assistant-review-title";
    heading.textContent = content.title;
    // Start on the heading, which Enter cannot activate, so a stray Enter confirms nothing.
    heading.tabIndex = -1;
    heading.autofocus = true;
    const sentence = document.createElement("p");
    sentence.textContent = content.sentence;
    dialog.append(heading, sentence);
    const exact = document.createElement("details");
    const exactLabel = document.createElement("summary");
    exactLabel.textContent = "Technical details";
    const exactText = document.createElement("pre");
    exactText.textContent = content.exact;
    exact.append(exactLabel, exactText);
    const entries = Object.entries(content.details);
    if (entries.length) {
      const list = document.createElement("dl");
      for (const [label, value] of entries) {
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = String(value);
        list.append(term, description);
      }
      dialog.append(list);
    } else {
      // Without readable details, open the exact call, so the visitor still sees it.
      exact.open = true;
    }
    const confirmButton = document.createElement("button");
    confirmButton.textContent = content.confirm;
    confirmButton.addEventListener("click", () => dialog.close("confirm"));
    const declineButton = document.createElement("button");
    declineButton.className = "assistant-decline";
    declineButton.textContent = content.decline;
    declineButton.addEventListener("click", () => dialog.close("decline"));
    // Escape also closes the dialog, without "confirm".
    dialog.addEventListener("close", () => AssistantMount.finishDialog(dialog, resolve));
    dialog.append(exact, confirmButton, declineButton);
    document.body.append(dialog);
    dialog.showModal();
  }

  /**
   * Remove the closed dialog and report the visitor's choice.
   *
   * :param dialog: The dialog that just closed.
   * :param resolve: Receives true when the visitor pressed the confirm button.
   */
  static finishDialog(dialog: HTMLDialogElement, resolve: (confirmed: boolean) => void): void {
    dialog.remove();
    resolve(dialog.returnValue === "confirm");
  }

  /**
   * Put focus back in the chat input when a dialog or the consent card left it on the
   * page body. A chat form disables its controls when it is sent, so focus can fall to
   * the body, and the next Tab would start at the top of the page.
   */
  static keepFocusInChat(): void {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector<HTMLInputElement>("#ns-input")?.focus();
    }
  }
}

// Boot only in a browser.
if (typeof window !== "undefined") {
  await AssistantMount.start();
}
