"use client";

import { useRouter } from "next/navigation";
import clsx from "clsx";
import { passmark } from "@/lib/passmark/store";

export function PractiseTopicButton({
  topic,
  count,
  className = "bg-board-800 text-white hover:bg-board-700",
}: {
  topic: string;
  count: number;
  className?: string;
}) {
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
      className={clsx("rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50", className)}
    >
      Practise {count} question{count === 1 ? "" : "s"}
    </button>
  );
}
