import type { Metadata } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/plus-jakarta-sans";
import { AssistantDock } from "@/components/assistant-dock";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "PassMark — WAEC Mathematics study coach",
  description:
    "An open agentic website: practise WAEC-style Mathematics, get your working marked the way an examiner marks it, and follow a study plan. The agents run in your browser.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-NG">
      <body className="min-h-dvh font-sans antialiased">
        <SiteHeader />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 pt-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px]">
          <main className="min-w-0">{children}</main>
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <AssistantDock />
          </aside>
        </div>
        <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-500">
          PassMark · Original WAEC-style practice questions, not WAEC past papers · Built for
          the Open Agentic Web Challenge
        </footer>
      </body>
    </html>
  );
}
