import { illustration } from "./art";
import type { Item } from "./expedition";

export function repeat(count: number, draw: (index: number) => string) {
  return Array.from({ length: count }, (_, i) => draw(i)).join("");
}

export function at(x: number, y: number, art: string, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
}

export function symbol(item: Item, x: number, y: number, size: number) {
  const svg = illustration(item);
  return at(x - size / 2, y - size / 2, svg.slice(svg.indexOf(">") + 1, -6), size / 100);
}

export function animate(attribute: string, values: string, duration = 5, times = "") {
  const keys = times ? `keyTimes="${times}"` : "";
  return `<animate attributeName="${attribute}" values="${values}" dur="${duration}s" ${keys} repeatCount="indefinite"/>`;
}

export function move(art: string, values: string, duration = 5, type: "translate" | "rotate" | "scale" = "translate", times = "") {
  const keys = times ? `keyTimes="${times}"` : "";
  return `<g><animateTransform attributeName="transform" type="${type}" values="${values}" dur="${duration}s" ${keys} repeatCount="indefinite"/>${art}</g>`;
}

export function reveal(art: string, start: number, end = 0.94) {
  return `<g>${animate("opacity", "0;0;1;1;0", 5, `0;${start};${start + 0.06};${end};1`)}${art}</g>`;
}

export function path(d: string, fill: string, stroke = "none", width = 2) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}

export function oval(x: number, y: number, rx: number, ry: number, color: string) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
}

export function trace(d: string, color: string, width: number, delay = 0.05) {
  return `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" pathLength="100" stroke-dasharray="100 102">
    ${animate("stroke-dashoffset", "101;101;0;0;-101", 5, `0;${delay};${delay + 0.42};0.86;1`)}</path>`;
}

export const sparkle = path("M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10", "ivory");

export function sky(top: string, bottom: string, stars = false) {
  const dots = stars ? repeat(36, (i) => oval((i * 97) % 358, (i * i * 17 + 23) % 210, 1 + (i % 2), 1 + (i % 2), "#b8e4ff")) : "";
  return `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
    <rect width="360" height="216" fill="url(#sky)"/>
    ${stars ? `<g opacity=".55">${dots}</g><g>${animate("opacity", ".45;1;.45", 2)}${at(46, 45, sparkle)}${at(312, 150, sparkle, 0.75)}${at(277, 27, sparkle, 0.6)}</g>` : ""}`;
}

export function space() {
  return sky("#0b1542", "#554898", true);
}

export function ground(light: string, shadow: string) {
  return (
    path("M0 135Q134 95 360 134V216H0Z", light) +
    path("M0 174Q97 219 360 161V216H0Z", shadow) +
    repeat(9, (i) => oval((i * 83 + 12) % 360, 140 + ((i * 29) % 70), 4 + i, 2, i % 2 ? "#27154833" : "#fff6"))
  );
}

export function sphere(x: number, y: number, r: number, color: string, detail = "") {
  return at(
    x,
    y,
    oval(0, 0, r, r, color) +
      detail +
      path(`M${-r * 0.8} ${r * 0.6} Q${r} ${r * 0.95} ${r * 0.8} ${-r * 0.6} A${r} ${r} 0 0 1 ${-r * 0.8} ${r * 0.6}`, "#210b5838") +
      path(`M${-r * 0.76} ${-r * 0.32}q${r * 0.12} ${-r * 0.3} ${r * 0.44} ${-r * 0.44}`, "none", "#fff9", r * 0.09),
  );
}
