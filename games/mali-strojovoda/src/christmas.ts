import winterUrl from "../assets/bozic.webp";
import { at, tilt, type Road, type Village } from "./route";
const winter = new Image();
winter.src = winterUrl;
export const christmasReady = winter.decode();
type Brush = CanvasRenderingContext2D;
const cells = [
  [38, 0, 350, 412],
  [419, 0, 399, 411],
  [845, 0, 385, 410],
  [0, 418, 404, 399],
  [419, 418, 403, 397],
  [840, 423, 413, 391],
  [46, 826, 340, 425],
  [457, 817, 325, 435],
  [826, 850, 422, 399],
] as const;
export function festive(c: Brush, id: number, x: number, y: number, width: number, flip = false) {
  const [u, v, w, h] = cells[id]!;
  const height = (h * width) / w;
  c.save();
  c.translate(x, y);
  if (flip) c.scale(-1, 1);
  c.drawImage(winter, u, v, w, h, -width / 2, -height, width, height);
  c.restore();
}
export function glow(c: Brush, x: number, y: number, r: number, color: string) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, "transparent");
  c.fillStyle = light;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function disk(c: Brush, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function garland(c: Brush, x: number, y: number, w: number) {
  c.strokeStyle = "#17384b";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + w / 2, y + 52, x + w, y);
  c.stroke();
  const colors = ["#ff6446", "#ffe477", "#52f4ea", "#ff9cdb", "#fff899"];
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const px = x + t * w,
      py = y + t * (1 - t) * 104 + 4;
    const color = colors[i % colors.length]!;
    glow(c, px, py, 15, color);
    disk(c, px, py, 5, color);
    disk(c, px - 1, py - 1, 2.4, "#fff8df");
  }
}
function lamp(c: Brush, x: number, y: number) {
  c.fillStyle = "#204066";
  c.fillRect(x - 4, y - 87, 8, 90);
  c.fillRect(x - 10, y - 9, 20, 13);
  c.fillRect(x - 14, y - 106, 28, 34);
  c.fillStyle = "#e33234";
  c.beginPath();
  c.moveTo(x - 21, y - 103);
  c.lineTo(x, y - 124);
  c.lineTo(x + 21, y - 103);
  c.fill();
  c.fillStyle = "#fff6ac";
  c.fillRect(x - 10, y - 100, 20, 24);
  glow(c, x, y - 86, 74, "#ffbe53cb");
  disk(c, x, y - 123, 5, "#ffd77b");
}
export function winterScene(x: number, y: number, theme: Village | "Polazak" | "Saonice") {
  return { x, y: y * tilt, theme };
}
export function villagesAlong(roads: Road[]) {
  const scenes = [winterScene(534, 0, "Polazak"), winterScene(740, 900, "Saonice")];
  for (const road of roads) {
    if (road.village) {
      const p = at(road, road.length / 2);
      scenes.push(winterScene(p.x, p.y, road.village));
    }
  }
  return scenes;
}
export function village(c: Brush, scene: ReturnType<typeof winterScene>) {
  c.save();
  c.translate(scene.x, scene.y);
  const object = (id: number, dx: number, base: number, width: number, flip = false) => {
    c.fillStyle = "#2f436439";
    c.beginPath();
    c.ellipse(dx + 5, base - 3, width * 0.51, width * 0.1, 0, 0, Math.PI * 2);
    c.fill();
    festive(c, id, dx, base, width, flip);
  };
  const fir = (x: number, width: number) => object(0, x, -97, width);
  c.save();
  c.scale(1, 0.46);
  glow(c, 0, -365, 544, "#fffaf5ec");
  c.restore();
  switch (scene.theme) {
    case "Polazak":
      object(3, -262, -126, 189);
      object(1, 269, -118, 181);
      fir(0, 208);
      object(7, -125, -77, 98, true);
      object(5, 135, -83, 145);
      break;
    case "Medenjaci":
      for (const s of [-1, 1]) {
        object(1, s * 207, -133, 151, s > 0);
        fir(s * 306, 98);
      }
      object(1, 0, -82, 242);
      object(8, 150, -82, 75);
      object(6, -135, -80, 72);
      break;
    case "Ledeni dvorac":
      glow(c, 0, -213, 260, "#54e6ff");
      for (const s of [-1, 1]) {
        fir(s * 280, 133);
        object(2, s * 176, -124, 143);
      }
      object(2, 0, -68, 273);
      object(6, 211, -79, 76);
      break;
    case "Radionica igračaka":
      fir(-297, 136);
      object(4, -173, -132, 162);
      object(3, 10, -86, 234);
      object(5, 212, -93, 177);
      object(8, -118, -75, 93);
      object(8, 297, -72, 76);
      break;
    case "Šuma sobova":
      for (let j = -2; j <= 2; j++) object(0, j * 142, -178, 110 + 20 * Math.cos(j * 2.9));
      for (let j = -2; j <= 2; j++) object(7, 119 * j, -82 - (j % 2) * 8, j % 2 ? 76 : 99, j < 0);
      break;
    case "Klizalište":
      for (const side of [-1, 1]) fir(side * 308, 123);
      for (const [w, h, color] of [
        [276, 110, "#f8feff"],
        [264, 99, "#539ed4"],
        [259, 92, "#8ee9ff"],
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(0, -183, w, h, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = "#efffffc4";
      c.lineWidth = 3;
      for (let k = 0; k < 5; k++) {
        c.beginPath();
        c.ellipse((k - 2) * 46, -193 + Math.sin(k * 2) * 28, 86, 28, 0, 0, Math.PI * 2);
        c.stroke();
      }
      object(6, -253, -99, 77);
      object(8, 239, -81, 71);
      break;
    case "Božićni sajam":
      object(3, 101, -163, 141);
      object(1, -101, -163, 141);
      object(4, -226, -86, 182);
      object(4, 224, -86, 182, true);
      fir(0, 152);
      object(8, -102, -72, 80);
      object(6, 99, -77, 85);
      break;
    case "Snjegovići":
      fir(-217, 173);
      fir(217, 173);
      for (let j = -2; j <= 2; j++) object(6, j * 114, -82 + (j % 2) * 17, 138 - Math.abs(j) * 29, j > 0);
      break;
    case "Čarobne jelke":
      for (const j of [-2, 2, -1, 1, 0]) fir(j * 137, 202 - Math.abs(j) * 45);
      for (const j of [-2, -1, 1, 2]) object(8, j * 103, -72, 70);
      break;
    case "Saonice":
      object(3, 203, -153, 148);
      fir(-72, 130);
      fir(-247, 159);
      object(5, 120, -80, 198);
      for (let k = 0; k < 3; k++) object(7, -32 - k * 94, -85, 84);
      break;
  }
  for (const side of [-1, 1]) {
    const x = side * 390;
    lamp(c, x, -86);
    object(8, x, -70, 55);
    const start = side < 0 ? -470 : 254;
    garland(c, start, 106, 216);
    lamp(c, start, 186);
    lamp(c, start + 216, 186);
    object(side < 0 ? 6 : 0, side * 362, 220, 92);
  }
  c.restore();
}
export function routeIcon(c: Brush, theme: Village, x: number, y: number, selected: boolean) {
  const ids = {
    Medenjaci: 1,
    "Ledeni dvorac": 2,
    "Radionica igračaka": 3,
    "Šuma sobova": 7,
    Klizalište: 6,
    "Božićni sajam": 4,
    Snjegovići: 6,
    "Čarobne jelke": 0,
  };
  disk(c, x, y + 4, 44, "#142c4f68");
  disk(c, x, y, 44, selected ? "#045dcc" : "#5f7f9b");
  disk(c, x, y, selected ? 36 : 40, "#fbf8e9");
  festive(c, ids[theme], x, y + 27, theme === "Šuma sobova" || theme === "Snjegovići" ? 43 : 54);
}
