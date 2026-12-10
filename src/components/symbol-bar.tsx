"use client";

/** Symbols students need for WAEC Mathematics working, which phone keyboards lack. */
const SYMBOLS: { insert: string; label: string; name: string }[] = [
  { insert: "²", label: "x²", name: "squared" },
  { insert: "³", label: "x³", name: "cubed" },
  { insert: "^", label: "xⁿ", name: "power" },
  { insert: "√", label: "√", name: "square root" },
  { insert: "∛", label: "∛", name: "cube root" },
  { insert: "/", label: "a/b", name: "fraction" },
  { insert: "×", label: "×", name: "times" },
  { insert: "÷", label: "÷", name: "divide" },
  { insert: "±", label: "±", name: "plus or minus" },
  { insert: "−", label: "−", name: "minus" },
  { insert: "π", label: "π", name: "pi" },
  { insert: "θ", label: "θ", name: "theta" },
  { insert: "°", label: "°", name: "degrees" },
  { insert: "≤", label: "≤", name: "less than or equal to" },
  { insert: "≥", label: "≥", name: "greater than or equal to" },
  { insert: "≠", label: "≠", name: "not equal to" },
  { insert: "≈", label: "≈", name: "approximately equal to" },
  { insert: "∴", label: "∴", name: "therefore" },
  { insert: "Σ", label: "Σ", name: "sum" },
  { insert: "log ", label: "log", name: "log" },
  { insert: "sin ", label: "sin", name: "sine" },
  { insert: "cos ", label: "cos", name: "cosine" },
  { insert: "tan ", label: "tan", name: "tangent" },
];

/**
 * A row of maths symbol buttons that insert into an answer box at the cursor.
 *
 * :param target: The answer box.
 * :param onChange: Called with the box's new text.
 */
export function SymbolBar({
  target,
  onChange,
}: {
  target: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (text: string) => void;
}) {
  function insert(symbol: string) {
    const box = target.current;
    if (!box) return;
    // Insert in the box itself, cursor after the symbol, then report the new text. React
    // then finds the box already holds that value, so it leaves the cursor where it is.
    box.focus();
    box.setRangeText(symbol, box.selectionStart, box.selectionEnd, "end");
    onChange(box.value);
  }

  return (
    <div
      role="toolbar"
      aria-label="Maths symbols"
      className="mt-1 flex gap-1 overflow-x-auto pb-1 [scrollbar-width:thin]"
    >
      {SYMBOLS.map((s) => (
        <button
          key={s.name}
          type="button"
          // Keep the cursor in the answer box.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => insert(s.insert)}
          aria-label={`Insert ${s.name}`}
          title={s.name}
          className="min-w-10 shrink-0 rounded-md border border-stone-200 bg-stone-50 px-2 py-1.5 font-mono text-sm text-stone-800 hover:border-board-300 hover:bg-board-50 active:bg-board-100"
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
