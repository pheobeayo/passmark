"use client";

import { useSyncExternalStore } from "react";
import { passmark } from "./store";

/** The page state, re-rendered whenever the page or the assistant changes it. */
export function usePassMark() {
  return useSyncExternalStore(passmark.subscribe, passmark.getSnapshot, passmark.getServerSnapshot);
}

declare global {
  interface Window {
    /** The page object that public/site-actions.js and public/site.js use. */
    PassMark?: { page: typeof passmark };
  }
}
