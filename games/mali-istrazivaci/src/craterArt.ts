import { globeArt } from "./art";
import { earth } from "./expedition";
import { at, oval, path, repeat, sparkle } from "./sceneArt";

export type Mark = [x: number, y: number, size: number];
export const horizon = 0.32;
export const radii = [0.048, 0.089, 0.144] as const;

export function landscape(w: number, h: number) {
  const scale = Math.min(w, h);
  const stars = repeat(72, (i) => {
    const x = (w * ((i * 127) % 211)) / 211;
    const y = (h * ((i * 37) % 83)) / 280;
    return i % 9 ? oval(x, y, scale / 400, scale / 400, "#d4edffaa") : at(x, y, sparkle, scale / 800);
  });
  const earthrise = at(w * 0.76, h * 0.19, at(-100, -100, globeArt(earth, "earthrise")), scale * 0.00074);
  const pebbles = repeat(75, (i) => {
    const x = (w * ((i * 73) % 103)) / 103;
    const y = (h * (70 + ((i * 41) % 147))) / 216;
    const r = (scale * (0.36 + (i % 6) * 0.23)) / 216;
    return oval(x, y, r * 1.6, r * 0.47, i % 3 ? "#34478236" : "#f5faff9c");
  });
  const ridges =
    path("M0 49 22 58 45 45 61 54 74 50 95 64 141 56 160 60 196 51 228 62 248 57 284 63 310 51 319 55 338 44 360 52V79H0Z", "#7181bd") +
    path(
      "M0 49 22 58 45 45 38 55 47 51 31 65 0 64ZM61 54 74 50 68 56 70 56 58 64ZM160 60 196 51 182 56 186 57 163 66ZM284 63 310 51 303 61ZM319 55 338 44 333 53 337 51 327 61Z",
      "#c9daf8",
    ) +
    path("M0 56 25 61 54 56 119 64 149 60 194 64 249 56 268 61 315 59 360 52V76H0Z", "#94a7dc") +
    path("M0 69Q182 57 360 69V216H0Z", "url(#soil)") +
    path("M0 112Q50 136 120 114T265 109Q326 120 360 95V142Q288 156 186 138T0 153Z", "#fafaff22") +
    path("M0 183Q69 149 171 182T360 166V216H0Z", "#54639736");
  const rocks = repeat(12, (i) => {
    const x = (w * ((i * 173 + 16) % 360)) / 360;
    const y = (h * (78 + ((i * 53) % 136))) / 216;
    return at(
      x,
      y,
      oval(4, 1, 7, 1.3, "#44539570") + path("M-5 1-3 -3 0 -4 4 -2 5 1Z", "#7283b3") + path("M-5 1-3 -3 0 -4 3 -2 0 -2 -1 1Z", "#e3edff"),
      (scale * (0.3 + (i % 4) * 0.2)) / 216,
    );
  });
  return `<defs>
    <linearGradient id="lunar-sky" x2="0" y2="1"><stop stop-color="#08143b"/><stop offset=".23" stop-color="#3c4191"/><stop offset=".32" stop-color="#9b87da"/></linearGradient>
    <linearGradient id="soil" x2=".15" y2="1"><stop stop-color="#e0e9fc"/><stop offset="1" stop-color="#8fa3d6"/></linearGradient>
    <g id="bowl">
      ${oval(5, 5, 55, 26, "#4c629366")}${oval(0, 2, 50, 25, "#879aca")}${oval(0, -2, 50, 24, "#e8f4ff")}
      ${oval(0, -1, 42, 19, "#313d73")}${path("M-35 9 Q-13 -8 40 -6Q49 6 22 15Q-10 23 -35 9Z", "#6178b0")}
      ${path("M-35 9Q6 16 39 5C29 20 -15 24 -35 9Z", "#8da5d6")}
    </g>
  </defs>
  <rect width="100%" height="100%" fill="url(#lunar-sky)"/>${stars}${earthrise}
  <g transform="scale(${w / 360} ${h / 216})">${ridges}</g>${pebbles}${rocks}`;
}

export function position([x, y, size]: Mark, w: number, h: number) {
  return { x: x * w, y: (horizon + y * (1 - horizon)) * h, r: Math.min(w, h) * radii[size]! };
}

export function bowl(mark: Mark, w: number, h: number) {
  const { x, y, r } = position(mark, w, h);
  return at(x, y, '<use href="#bowl"/>', r / 50);
}

export function craterPhoto(marks: Mark[]) {
  const valid = marks
    .slice(-4096)
    .filter(
      (mark) =>
        Array.isArray(mark) &&
        mark.length === 3 &&
        mark.every(Number.isFinite) &&
        mark[0] >= 0 &&
        mark[0] <= 1 &&
        mark[1] >= 0 &&
        mark[1] <= 1 &&
        Number.isInteger(mark[2]) &&
        radii[mark[2]] !== undefined,
    );
  if (!valid.length) return;
  return landscape(360, 216) + valid.map((mark) => bowl(mark, 360, 216)).join("");
}
