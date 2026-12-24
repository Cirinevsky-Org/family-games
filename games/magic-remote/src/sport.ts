export type Sport = {
  startAim?: { x: number; y: number };
  cancel?(): void;
  draw(ctx: CanvasRenderingContext2D, dt: number): void;
  move(x: number, y: number): void;
  down(x: number, y: number): void;
  up(x: number, y: number): void;
  ok(): void;
};
export type Match = {
  easy: boolean;
  report(points: number, message: string): void;
  hint(text: string): void;
  cheer(cue: "Strike" | "Save" | "Bullseye" | "Almost"): void;
  sound(kind: "hit" | "shoot" | "win" | "miss" | "roll" | "tick"): void;
};
export type Factory = (match: Match) => Sport;
