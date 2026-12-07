"use client";

import { useRouter } from "next/navigation";
import { passmark } from "@/lib/passmark/store";

export function PractiseTopicButton({ topic, count }: { topic: string; count: number }) {
  const router = useRouter();
  function practise() {
    const found = passmark.findQuestions({ topic, count: 10 });
    if (found.ok && found.questions.length) {
      passmark.startPracticeSet({ questionIds: found.questions.map((q) => q.id) }, "student");
      router.push("/practice");
    }
  }
  return (
    <button
      type="button"
      onClick={practise}
      disabled={count === 0}
      className="rounded-lg bg-board-800 px-4 py-2 text-sm font-semibold text-white hover:bg-board-700 disabled:opacity-50"
    >
      Practise {count} question{count === 1 ? "" : "s"}
    </button>
  );
}
