/** Window event that opens the coach (the bottom sheet on phones). */
export const OPEN_ASSISTANT_EVENT = "passmark:open-assistant";

/** Open the coach. On large screens it is always visible, so this only scrolls to it. */
export function openAssistant(): void {
  window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT));
}

/**
 * Put a message in the coach's chat box and focus it, so the student only presses Enter.
 * Nothing is sent without the student. Returns false when the chat is not ready.
 */
export function askAssistant(text: string): boolean {
  openAssistant();
  const input = document.querySelector<HTMLInputElement>("#ns-input");
  if (!input) {
    return false;
  }
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  // Wait for the bottom sheet to become visible before focusing.
  window.setTimeout(() => {
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    input.focus({ preventScroll: true });
  }, 320);
  return true;
}
