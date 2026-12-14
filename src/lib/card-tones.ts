// Card colours that repeat green, white, yellow across a row or list of cards.
// Each tone sets the card itself and the text, icons, headings and buttons inside it, so
// everything stays readable on that background.

export interface CardTone {
  /** Background, border and main text colour. */
  card: string;
  /** Secondary text. */
  muted: string;
  /** Icons and small accents. */
  icon: string;
  /** Small section headings. */
  heading: string;
  /** Warning-style headings, such as "Common mistakes". */
  warning: string;
  /** A filled button on this card. */
  button: string;
  /** A numbered circle or badge. */
  badge: string;
  /** Hover effect for cards that are links. */
  hover: string;
}

const GREEN: CardTone = {
  card: "border-board-800 bg-board-800 text-white",
  muted: "text-board-100",
  icon: "text-chalk-400",
  heading: "text-chalk-300",
  warning: "text-red-200",
  button: "bg-chalk-400 text-board-950 hover:bg-chalk-300",
  badge: "bg-chalk-400 text-board-950",
  hover: "hover:bg-board-700",
};

const WHITE: CardTone = {
  card: "border-stone-200 bg-white text-ink",
  muted: "text-stone-600",
  icon: "text-board-700",
  heading: "text-board-700",
  warning: "text-redpen",
  button: "bg-board-800 text-white hover:bg-board-700",
  badge: "bg-board-800 text-white",
  hover: "hover:border-board-300 hover:bg-board-50",
};

const YELLOW: CardTone = {
  card: "border-chalk-400 bg-chalk-400 text-board-950",
  muted: "text-board-900",
  icon: "text-board-800",
  heading: "text-board-800",
  warning: "text-red-900",
  button: "bg-board-800 text-white hover:bg-board-700",
  badge: "bg-board-800 text-white",
  hover: "hover:bg-chalk-300",
};

export const TONES = [GREEN, WHITE, YELLOW] as const;

/** The tone for the card at this position: green, white, yellow, green, … */
export function toneAt(index: number): CardTone {
  return TONES[index % TONES.length];
}
