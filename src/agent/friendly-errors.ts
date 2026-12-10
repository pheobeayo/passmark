// Rewrites the runtime's raw provider errors in the chat into plain advice.
//
// The runtime shows a failed model call as a chat bubble such as
//   ⚠️ LLM HTTP 429: {"error": ...}
// and offers no hook to change that text. This module leaves the runtime untouched: it
// watches the chat for those bubbles, replaces the first line with advice a student can
// act on, and keeps the original text folded under "Technical details".

const PREFIX = /^⚠️\s*LLM HTTP (\d{3}):\s*/;

const SETTINGS = "⚙ AI model settings";

declare global {
  // Set once the observer is running, so a second call does nothing.
  var __friendlyErrorsInstalled: boolean | undefined;
}

/**
 * Choose the advice for one HTTP status and response body.
 *
 * :param status: The HTTP status code from the provider.
 * :param body: The start of the provider's response body.
 * :return: One or two plain sentences.
 */
function adviceFor(status: number, body: string): string {
  const text = body.toLowerCase();
  if (status === 429) {
    return `The AI model is busy, or you have reached its limit for now. Wait a minute and try again, or choose another model in ${SETTINGS}.`;
  }
  if (status === 401 || status === 403) {
    return `Your AI provider did not accept the key. Check it in ${SETTINGS}, or connect again.`;
  }
  if (status === 402) {
    return `Your AI provider account has run out of credit. Add credit with the provider, or switch to a free model in ${SETTINGS}.`;
  }
  if (status === 404) {
    return `The AI model in your settings was not found. Choose another model in ${SETTINGS}.`;
  }
  if (status === 400 && /tool|function/.test(text)) {
    return `This AI model cannot use the site's tools. Choose a model that supports tool calling in ${SETTINGS}.`;
  }
  if (status === 400 && /context|too long|token/.test(text)) {
    return "The conversation is too long for this AI model. Select New chat and ask again.";
  }
  if (status >= 500) {
    return "The AI provider had a problem on its side. Try again in a minute.";
  }
  return `The AI provider refused the request. Try again, or check ${SETTINGS}.`;
}

/**
 * Rewrite one chat bubble if it holds a raw provider error.
 *
 * :param node: A node just added to the page.
 */
function rewrite(node: Node): void {
  if (!(node instanceof HTMLElement) || node.dataset.friendly || !node.classList.contains("ns-msg")) {
    return;
  }
  const raw = node.textContent ?? "";
  const match = PREFIX.exec(raw);
  if (!match) {
    return;
  }
  node.dataset.friendly = "1";
  const status = Number(match[1]);
  const lead = document.createElement("p");
  lead.textContent = `⚠️ ${adviceFor(status, raw.slice(match[0].length))}`;
  lead.style.margin = "0";
  const details = document.createElement("details");
  details.style.marginTop = "6px";
  details.style.fontSize = "12px";
  const summary = document.createElement("summary");
  summary.textContent = "Technical details";
  summary.style.cursor = "pointer";
  const code = document.createElement("code");
  code.textContent = raw.replace(/^⚠️\s*/, "");
  code.style.display = "block";
  code.style.whiteSpace = "pre-wrap";
  code.style.overflowWrap = "anywhere";
  code.style.marginTop = "4px";
  details.append(summary, code);
  node.replaceChildren(lead, details);
}

/**
 * Start watching the page for provider errors in the chat. Safe to call more than once.
 */
export function installFriendlyErrors(): void {
  if (globalThis.__friendlyErrorsInstalled) {
    return;
  }
  globalThis.__friendlyErrorsInstalled = true;
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        rewrite(node);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
