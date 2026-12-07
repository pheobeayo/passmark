"use client";

import { memo, useEffect } from "react";
import { passmark } from "@/lib/passmark/store";

/**
 * Installs the page object for the assistant, then loads public/site.js, which boots the
 * browser runtime into #agent-app. It lives in the root layout, so the chat survives
 * navigation between pages.
 *
 * The runtime owns everything inside #agent-app and #assistant-status. React renders that
 * markup once and never changes it, so it never fights the runtime over the DOM.
 */
export function AssistantDock() {
  useEffect(() => {
    window.PassMark = { page: passmark };
    passmark.hydrate();
    const flag = "__passmarkAssistantLoading";
    const w = window as unknown as Record<string, boolean>;
    if (w[flag]) {
      return;
    }
    w[flag] = true;
    const script = document.createElement("script");
    script.type = "module";
    script.src = "/site.js";
    script.onerror = () => {
      const status = document.querySelector("#assistant-status");
      if (status) {
        status.textContent =
          "The assistant could not load. You can still use the page directly.";
      }
    };
    document.body.append(script);
  }, []);

  return <AssistantMarkup />;
}

const AssistantMarkup = memo(function AssistantMarkup() {
  return (
    <section
      id="assistant"
      aria-labelledby="assistant-heading"
      className="rounded-2xl border border-board-200 bg-white shadow-sm"
    >
      <div className="rounded-t-2xl bg-board-800 px-5 py-4 text-white">
        <h2 id="assistant-heading" className="font-display text-xl font-semibold">
          Ask your study coach
        </h2>
        <p className="mt-1 text-sm text-board-100">
          Explanations, practice questions, examiner-style marking and a study plan.
        </p>
      </div>
      <div className="space-y-2 px-5 pt-4 text-xs text-stone-600">
        <p>
          Your messages and this page&apos;s data go to the AI provider you choose in the
          settings below. You confirm before a mark is saved to your record.
        </p>
        <p
          id="assistant-status"
          role="status"
          className="rounded-md bg-chalk-100 px-3 py-2 text-stone-800"
          suppressHydrationWarning
        >
          Connecting the assistant… If this message stays, the assistant could not load. You
          can still use the page directly.
        </p>
      </div>
      <div id="agent-app" className="p-3" suppressHydrationWarning>
        <div data-ns-slot="header" />
        <div data-ns-slot="chat" />
        <details className="mt-3 rounded-lg border border-stone-200 px-3 py-2 text-sm">
          <summary className="cursor-pointer font-medium text-board-800">
            Agents working for you
          </summary>
          <div data-ns-slot="agents" />
        </details>
        <details className="mt-2 rounded-lg border border-stone-200 px-3 py-2 text-sm">
          <summary className="cursor-pointer font-medium text-board-800">
            ⚙ AI model settings
          </summary>
          <div data-ns-slot="settings" />
        </details>
      </div>
    </section>
  );
});
