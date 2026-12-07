/**
 * Put a message in the assistant's chat box and focus it, so the student only presses
 * Enter. Nothing is sent without the student. Returns false when the chat is not ready.
 */
export function askAssistant(text: string): boolean {
  const input = document.querySelector<HTMLInputElement>("#ns-input");
  if (!input) {
    document.querySelector("#assistant")?.scrollIntoView({ behavior: "smooth" });
    return false;
  }
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.scrollIntoView({ behavior: "smooth", block: "center" });
  input.focus();
  return true;
}
