import type { explanations } from "./prompts";

export interface Choice {
  label: string;
  // With coordinates the choice becomes an icon button on the 360 x 216 scene.
  x?: number;
  y?: number;
  icon?: string; // Short visible glyph (default +) for a scene target.
  hold?: boolean; // Strength is capped after 1.5 seconds and applied on release.
}

export interface Round {
  art: string; // SVG contents. New SVG timeline begins on each action.
  prompt: string; // Croatian, ideally under 60 characters.
  choices: Choice[]; // Up to 3 labelled buttons below the prompt, OR up to 6 scene targets.
  done?: boolean; // Keep final artwork. No choices required.
  hint?: number; // Index of a helpful next choice for young players. Defaults to 0.
  voice?: keyof typeof explanations;
}

export interface Activity {
  round(): Round;
  choose(index: number, strength: number): void; // 0..1 for hold, 1 for normal buttons
}
export type Game = () => Activity;

export function glide(art: string, values: string, duration = 0.7, type: "translate" | "rotate" | "scale" = "translate") {
  return `<g><animateTransform attributeName="transform" type="${type}" values="${values}" dur="${duration}s" fill="freeze"/>${art}</g>`;
}
