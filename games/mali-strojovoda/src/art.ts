import { oval, sprite } from "./scenery";
import { festive } from "./christmas";
import { drawCow } from "./cow";
const paths = {
  horn: "M2 12V8h7l8-5v14l-8-5H2Zm2 0 2 7h4l-2-7m12-5 2-2m-2 5h3m-3 3 2 2",
  music: "M9 17V5l12-2v12M9 9l12-2M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0Zm12-2a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0Z",
  quiet: "M3 3l18 18M9 17v-6m0-6 12-2v11M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0Z",
  snow: "M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4m10 14-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1",
  back: "M20 12H4m7-7-7 7 7 7",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  exit: "M8 3v5H3m13-5v5h5m0 8h-5v5M3 16h5v5",
  audio: "M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12",
  mute: "M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6",
  pause: "M8 5v14m8-14v14",
  next: "m9 5 7 7-7 7",
  retry: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  menu: "M4 6h16M4 12h16M4 18h16",
  home: "M3 11l9-8 9 8M6 9v11h12V9M10 20v-6h4v6",
  switch: "M4 20V4m-3 3 3-3 3 3M4 17q0-12 16-12m-4-3 4 3-4 4",
  play: "M6 4v16l13-8Z",
  stop: "M5 5h14v14H5Z",
  star: "m12 2 3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1Z",
  check: "m4 12 6 6L20 6",
  person: "M16 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a8 7 0 0 1 16 0v2Z",
  box: "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M8 5l9 5",
  pin: "M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
};
export type Icon = keyof typeof paths;
export function icon(name: Icon) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${["star", "stop", "play"].includes(name) ? "currentColor" : "none"}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${name === "pause" ? 4.8 : 2.4}"><path d="${paths[name]}"/></svg>`;
}
export function vignette(canvas: HTMLCanvasElement, n: number) {
  const i = n === 4 ? 0 : n === 5 ? 3 : n;
  const c = canvas.getContext("2d")!;
  c.save();
  c.translate(120, -31);
  const sky = c.createLinearGradient(0, 0, 0, 230);
  sky.addColorStop(0, ["#3fafe9", "#4eafe9", "#fb9873", "#4057ac"][i]!);
  sky.addColorStop(1, "#fff4cf");
  c.fillStyle = sky;
  c.fillRect(-120, 0, 600, 360);
  oval(c, 265, 80, 40, 40, i === 3 ? "#fffae1" : "#ffe67f");
  for (const [x, y] of [
    [35, 84],
    [164, 52],
    [312, 133],
  ] as const) {
    oval(c, x, y, 53, 15, "#ffffffce");
    oval(c, x + 10, y - 12, 27, 19, "#ffffffd3");
  }
  for (const x of [25, 305, 141]) oval(c, x, x === 141 ? 295 : 258, 173, 116, i === 3 ? "#b2d8e6" : i === 2 ? "#cb7931" : "#629b43");
  c.fillStyle = ["#a8c94d", "#a4c852", "#dba23a", "#e9f8ff"][i]!;
  c.fillRect(-120, 224, 600, 150);
  if (i === 1) {
    oval(c, 186, 270, 265, 51, "#48cce3");
    for (let n = 0; n < 12; n++) oval(c, (n * 41) % 340, 265 + ((n * 13) % 43), 18, 2, "#b8f5fb");
    oval(c, 180, 270, 94, 18, "#757840");
    oval(c, 180, 263, 96, 19, "#a4c852");
  }
  for (const edge of [-83, 8, 61, 305, 352, 445])
    sprite(c, i === 3 ? 10 : i === 2 ? 7 : i === 1 ? 6 : 5, edge, 251, edge % 2 === 0 ? 153 : 100);
  if (n === 5) {
    festive(c, 1, 7, 271, 158);
    festive(c, 2, 357, 259, 155);
    festive(c, 0, 180, 302, 218);
    festive(c, 7, 54, 311, 86, true);
    festive(c, 5, 320, 317, 147);
  } else if (n === 4) {
    c.save();
    c.translate(175, 285);
    c.scale(1.95, 1.95);
    drawCow(c, 0, 1.5);
    c.restore();
  } else sprite(c, [0, 2, 1, 8][i]!, 180, 274, i === 1 ? 135 : 190);
  if (n !== 5) for (const edge of [33, 323]) sprite(c, [13, 15, 14, 11][i]!, edge, 328, 109);
  if (i === 3) for (let k = 1; k < 75; k++) oval(c, ((k * 47) % 600) - 120, (k * 113) % 322, 3, 3, "#ffffffdd");
  c.restore();
}
