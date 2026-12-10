"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { MessageCircle, X } from "lucide-react";
import { AssistantDock } from "./assistant-dock";
import { OPEN_ASSISTANT_EVENT } from "@/lib/passmark/ask";

/**
 * Holds the coach. On large screens it is a sticky column beside the page. On phones it
 * is a bottom sheet opened by a floating button.
 *
 * Opening and closing only changes classes on this wrapper. The runtime's DOM inside
 * AssistantDock is never unmounted, so the chat and its state survive.
 */
export function AssistantShell() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener(OPEN_ASSISTANT_EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_ASSISTANT_EVENT, show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <>
      {/* Phone backdrop */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={clsx(
          "fixed inset-0 z-30 bg-board-950/40 transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        aria-label="Study coach"
        className={clsx(
          // Phone: bottom sheet
          "fixed inset-x-0 bottom-0 z-40 max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-paper p-2 shadow-2xl transition-[translate,visibility] duration-300",
          open ? "visible translate-y-0" : "invisible translate-y-full",
          // Large screens: sticky column, always visible
          "lg:visible lg:sticky lg:top-6 lg:inset-auto lg:z-auto lg:max-h-none lg:translate-y-0 lg:self-start lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none",
        )}
      >
        <div className="sticky -top-2 z-10 -mx-2 -mt-2 mb-2 flex items-center rounded-t-3xl bg-paper/95 px-4 py-2 backdrop-blur lg:hidden">
          <span aria-hidden className="mx-auto h-1.5 w-12 rounded-full bg-stone-300" />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-3 top-1.5 grid size-9 place-items-center rounded-full bg-white text-stone-700 shadow"
            aria-label="Close the study coach"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <AssistantDock />
      </aside>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className={clsx(
          "fixed bottom-5 right-5 z-20 inline-flex items-center gap-2 rounded-full bg-board-800 px-5 py-3 font-semibold text-white shadow-lg ring-4 ring-chalk-400/60 transition-opacity lg:hidden",
          open && "pointer-events-none opacity-0",
        )}
        aria-label="Open the study coach"
      >
        <MessageCircle className="size-5" aria-hidden />
        Ask coach
      </button>
    </>
  );
}
