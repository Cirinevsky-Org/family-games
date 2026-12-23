import { along, at, shift, tilt, type Point, type Road, type Trip, type Place } from "./route";
import { christmasReady, festive, village, villagesAlong } from "./christmas";
import sceneryUrl from "../assets/krajolik.webp";
type Brush = CanvasRenderingContext2D;
const atlas = new Image();
atlas.src = sceneryUrl;
export const sceneryReady = Promise.all([atlas.decode(), christmasReady]);
const rects = [
  [12, 22, 319, 289],
  [350, 20, 270, 292],
  [637, 40, 287, 271],
  [942, 42, 296, 270],
  [10, 331, 309, 288],
  [326, 331, 298, 288],
  [647, 319, 276, 299],
  [940, 326, 306, 292],
  [9, 631, 325, 294],
  [341, 643, 289, 281],
  [668, 632, 250, 296],
  [963, 641, 248, 288],
  [8, 963, 310, 242],
  [330, 961, 281, 246],
  [640, 963, 285, 240],
  [951, 947, 293, 257],
] as const;
export function sprite(c: Brush, id: number, x: number, y: number, width: number) {
  const [sx, sy, w, h] = rects[id]!;
  const size = (width * h) / w;
  c.drawImage(atlas, sx, sy, w, h, x - width / 2, y - size, width, size);
}
export function oval(c: Brush, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
export function round(c: Brush, x: number, y: number, w: number, h: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function stroke(c: Brush, p: Path2D, w: number, color: string) {
  c.lineWidth = w;
  c.strokeStyle = color;
  c.stroke(p);
}
function random(seed: number) {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function grass(winter: boolean, autumn: boolean) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 384;
  const c = tile.getContext("2d")!,
    r = random(101);
  c.fillStyle = winter ? "#deeffb" : autumn ? "#c6af4c" : "#95bd3e";
  c.fillRect(0, 0, 384, 384);
  for (let i = 0; i < 14000; i++) {
    const x = r() * 384,
      y = r() * 384;
    const light = r() > 0.5;
    if (i < 90) {
      const size = r() * 60 + 20;
      const g = c.createRadialGradient(x, y, 0, x, y, size);
      g.addColorStop(0, light ? "#fff89630" : winter ? "#6a9cdb14" : "#294e161b");
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(x - size, y - size, size * 2, size * 2);
    } else {
      c.fillStyle = light ? "#ffffc731" : winter ? "#5290c710" : "#2e650f1f";
      c.fillRect(x, y, 1 + r() * 2, 1 + r() * 2);
    }
  }
  for (let i = 0; i < 115; i++) {
    const x = r() * 384,
      y = r() * 384;
    if (winter) {
      oval(c, x, y, 2, 1, "#ffffff");
      continue;
    }
    c.strokeStyle = autumn ? "#93611e50" : "#37701562";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x - 3, y - 3);
    c.lineTo(x, y);
    c.lineTo(x + 2, y - 5);
    c.stroke();
    if (i < 20) oval(c, x, y - 3, 2, 2, i % 3 ? "#fffae7" : "#ffcf17");
  }
  return c.createPattern(tile, "repeat")!;
}
type Prop = Point & { id: number; size: number };
function decorate(trip: Trip, roads: Road[], places: Place[], scenes: ReturnType<typeof villagesAlong>) {
  const r = random(100 + trip.level),
    winter = trip.winter,
    autumn = trip.level === 2;
  const props: Prop[] = [];
  const rail = roads.flatMap((road) => road.points.filter((_, i) => i % 36 === 0));
  const far = (x: number, y: number, size: number) => {
    if (scenes.some((s) => Math.abs(s.x - x) < 446 + size / 2 && y * tilt > s.y - 315 && y * tilt < s.y + 206 + size)) return false;
    if (trip.map.cows.some((cow) => Math.abs(cow.x - x) < 177 && y > cow.y - 346 && y < cow.y + 90)) return false;
    if (Math.abs(x - waterX(y)) < 100 + size / 2) return false;
    if (places.some((p) => Math.abs(p.x - x) < 370 + size / 2 && y > p.y - 420 && y < p.y + 180 + size / 2)) return false;
    return !rail.some((p) => Math.abs(p.x - x) < 78 + size / 2 && y > p.y - 88 && y < p.y + 95 + size);
  };
  for (let y = trip.free ? -1690 : -1150; y < (trip.free ? 2700 : 2330); y += 98) {
    for (let x = -1300; x < trip.map.length + 1390; x += 110) {
      const px = x + r() * 60,
        py = y + r() * 55;
      const v = r(),
        tree = winter ? 10 : autumn ? (v < 0.35 ? 6 : 7) : v < 0.3 ? 5 : v < 0.52 ? 6 : 4;
      const id = v < 0.17 ? (winter ? 11 : autumn ? 14 : v < 0.08 ? 12 : 13) : v > 0.94 ? (winter ? 9 : 2) : tree;
      if (r() < 0.14) continue;
      const size = (id >= 11 ? 38 : 94) * (r() * 0.8 + 0.78);
      if (!far(px, py, size)) continue;
      props.push({ id, x: px, y: py, size });
    }
  }
  for (const p of places) {
    for (const sign of [-1, 1]) {
      const x = p.x + sign * 262;
      props.push({ id: winter ? 10 : autumn ? 7 : trip.freight ? 5 : 4, x, y: p.y - 202, size: 120 });
      props.push({ id: winter ? 11 : autumn ? 14 : 12, x: x - sign * 45, y: p.y - 169, size: 64 });
      props.push({ id: winter ? 10 : autumn ? 14 : 13, x: p.x + sign * 307, y: p.y + 185, size: winter ? 85 : 63 });
    }
  }
  return props.sort((a, b) => a.y - b.y);
}
function waterX(y: number) {
  return 1380 + Math.sin(y * 0.005) * 39;
}
function water(c: Brush, top: number, winter: boolean) {
  const line = new Path2D();
  for (let y = top - 300; y <= top + 1030; y += 10) line.lineTo(waterX(y), y * tilt);
  stroke(c, line, 197, winter ? "#9db5d5" : "#738b31");
  stroke(c, line, 183, winter ? "#c4ddf7" : "#cea064");
  stroke(c, line, 168, winter ? "#eefbff" : "#95ede1");
  stroke(c, line, 148, winter ? "#96d5f7" : "#1cabb7");
  stroke(c, line, 110, winter ? "#b8e3fc" : "#1298ac");
  for (let i = Math.floor((top - 130) / 24); i < (top + 865) / 24; i++) {
    const y = i * 24,
      x = waterX(y);
    const r = random(i + 789);
    for (const dir of [-1, 1]) {
      oval(c, x + dir * (r() * 73), y * tilt, 3 + 9 * r(), 1 + r() * 2, "#d7ffff81");
      const edge = x + dir * (87 + r() * 7);
      if (r() > 0.3) {
        oval(c, edge, y * tilt, 12, 9, "#475e5d");
        oval(c, edge - 2, y * tilt - 3, 11, 8, winter ? "#fcfcff" : "#b3aa89");
      }
      if (!winter && i % 5 === 0) sprite(c, 15, edge + dir * 27, y * tilt, 62);
    }
  }
  for (const y of [0, 900 * tilt]) {
    const x = waterX(y / tilt);
    round(c, x - 150, y - 62, 300, 146, 8, "#40362188");
    round(c, x - 150, y - 68, 300, 136, 8, "#724422");
    for (let j = 0; j < 20; j++) {
      round(c, x - 148 + j * 15, y - 64, 13, 128, 2, j % 2 ? "#bf7940" : "#d99348");
    }
    for (const s of [-1, 1]) {
      round(c, x - 150, y + s * 64 - 6, 300, 10, 3, "#583623");
      round(c, x - 150, y + s * 64 - 8, 300, 5, 2, "#fbd296");
      for (let j = -3; j <= 3; j++) round(c, x + j * 46 - 6, y + s * 65 - 11, 13, 14, 2, "#8a502a");
    }
  }
}
function track(c: Brush, roads: Road[], x: number, y: number, winter: boolean) {
  const middle = new Path2D(),
    rail = new Path2D(),
    wood = new Path2D();
  const shine = new Path2D(),
    ties = new Path2D();
  for (const road of roads) {
    for (const off of [0, -26, 26]) {
      const line = off === 0 ? middle : rail;
      let fresh = true;
      for (let i = 0; i < road.length + 8; i += 8) {
        const p = along(road, Math.min(i, road.length));
        if (Math.abs(p.x - x - 256) > 345 || Math.abs(p.y * tilt - y - 256) > 347) {
          fresh = true;
          continue;
        }
        const q = shift(p, 0, off);
        if (fresh) {
          line.moveTo(q.x, q.y * tilt);
          if (off) shine.moveTo(q.x - 1, q.y * tilt - 1);
        } else {
          line.lineTo(q.x, q.y * tilt);
          if (off) shine.lineTo(q.x - 1, q.y * tilt - 1);
        }
        fresh = false;
      }
    }
    for (let i = 8; i < road.length; i += 19) {
      const p = along(road, i);
      if (Math.abs(p.x - x - 256) > 323 || Math.abs(p.y * tilt - y - 256) > 323) continue;
      const a = shift(p, 0, -38),
        b = shift(p, 0, 38);
      wood.moveTo(a.x, a.y * tilt);
      wood.lineTo(b.x, b.y * tilt);
      ties.moveTo(a.x - 2, a.y * tilt);
      ties.lineTo(b.x - 2, b.y * tilt);
    }
  }
  c.save();
  c.scale(1, tilt);
  c.lineJoin = "round";
  const projected = new Path2D();
  projected.addPath(middle, new DOMMatrix().scale(1, 1 / tilt));
  stroke(c, projected, 105, winter ? "#becad9" : "#997349");
  stroke(c, projected, 98, winter ? "#cfd9dd" : "#c4ad93");
  stroke(c, projected, 79, "#977959");
  c.restore();
  if (x + 512 > 1120 && x < 1630) water(c, y / tilt, winter);
  c.lineCap = "butt";
  stroke(c, wood, 14, "#704123");
  stroke(c, wood, 11, "#ab6a34");
  stroke(c, ties, 3, "#e6a56c");
  stroke(c, rail, 10, "#482f28");
  stroke(c, rail, 7, "#77737a");
  stroke(c, shine, 4, "#fff5d9");
}
function platform(c: Brush, trip: Trip, s: Place) {
  c.save();
  c.translate(s.x, s.y * tilt);
  const winter = trip.level === 3;
  round(c, -320, -145, 640, 113, 13, "#574435");
  round(c, -321, -154, 642, 113, 11, winter ? "#e6edee" : "#ddc6a9");
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 4; j++) round(c, -319 + i * 40, -153 + j * 28, 39, 26, 2, (i + j) % 3 === 0 ? "#ffffff27" : "#8c533016");
  }
  round(c, -307, -59, 614, 10, 2, "#fff0ab");
  round(c, -307, -59, 614, 7, 2, "#f7b813");
  const freight = trip.freight;
  const id = winter ? (freight ? 9 : 8) : freight ? (s.kind === "delivery" ? 3 : 1) : 0;
  oval(c, 10, -157, 155, 22, "#40281250");
  sprite(c, id, 0, -142, 219);
  for (const dir of [-1, 1]) {
    const x = dir * 284;
    round(c, x - 4, -193, 8, 90, 3, "#453732");
    round(c, x - 9, -116, 18, 14, 3, "#413636");
    round(c, x - 11, -199, 22, 31, 5, "#2b3639");
    round(c, x - 8, -193, 16, 19, 3, "#fff1a7");
    round(c, x - 3, -205, 6, 9, 3, "#ffc769");
  }
  c.font = "900 " + (s.name.length > 9 ? 19 : 23) + "px 'Trebuchet MS', sans-serif";
  const w = Math.max(124, c.measureText(s.name).width + 37);
  const x = s.angle === 0 ? -178 : 178;
  for (const dx of [-1, 1]) round(c, x + dx * (w * 0.36) - 3, -166, 7, 46, 2, "#61452d");
  round(c, x - w / 2 - 3, -192, w + 6, 48, 10, "#ffefce");
  round(c, x - w / 2, -189, w, 42, 8, "#102d50");
  c.fillStyle = "#fff6dc";
  c.textAlign = "center";
  c.fillText(s.name, x, -159);
  c.restore();
}
const tile = 512;
export function landscape(trip: Trip) {
  const roads = trip.map.sections.flatMap((s) => s.ways);
  const places = roads.flatMap((r) => (r.station ? [r.station] : []));
  const scenes = trip.free ? villagesAlong(roads) : [];
  const props = decorate(trip, roads, places, scenes);
  const cache = new Map<number, HTMLCanvasElement>();
  const winter = trip.winter;
  const pattern = grass(winter, trip.level === 2);
  function drawTile(tx: number, ty: number) {
    const key = tx + ty * 128;
    const old = cache.get(key);
    if (old) {
      cache.delete(key);
      cache.set(key, old);
      return old;
    }
    let image: HTMLCanvasElement;
    if (cache.size >= 16) {
      const first = cache.keys().next().value!;
      image = cache.get(first)!;
      cache.delete(first);
    } else {
      image = document.createElement("canvas");
      image.width = image.height = tile;
    }
    const c = image.getContext("2d", { alpha: false })!;
    const x = tx * tile,
      y = ty * tile;
    c.setTransform(1, 0, 0, 1, -x, -y);
    c.fillStyle = pattern;
    c.fillRect(x, y, tile, tile);
    for (const s of places) {
      if (Math.abs(s.x - x - 256) > 820) continue;
      const lane = new Path2D();
      lane.moveTo(s.x, s.y * tilt - 138);
      lane.bezierCurveTo(s.x + 225, s.y * tilt - 370, s.x - 375, s.y * tilt - 395, s.x - 260, s.y * tilt - 610);
      c.lineCap = "round";
      stroke(c, lane, 46, winter ? "#c6dae7" : "#d8b570");
      stroke(c, lane, 39, winter ? "#e9f4f7" : "#ecd394");
    }
    track(c, roads, x, y, winter);
    for (const p of props) {
      const py = p.y * tilt;
      if (p.x < x - 170 || p.x > x + tile + 170 || py < y - 60 || py > y + tile + 245) continue;
      oval(c, p.x + 8, py - 4, p.size * 0.43, p.size * 0.12, winter ? "#32568544" : "#26391346");
      if (trip.free && p.id === 9) festive(c, 3, p.x, py, p.size);
      else if (trip.free && p.id === 10 && p.x % 3 > 2.42) festive(c, 0, p.x, py, p.size);
      else sprite(c, p.id, p.x, py, p.size);
    }
    for (const s of places) if (Math.abs(s.x - x - 256) < 600 && Math.abs(s.y * tilt - y - 256) < 720) platform(c, trip, s);
    if (trip.free) {
      c.fillStyle = "#2a47a03b";
      c.fillRect(x, y, tile, tile);
      for (const scene of scenes) {
        if (Math.abs(scene.x - x - 256) < 820 && Math.abs(scene.y - y - 256) < 630) village(c, scene);
      }
    }
    cache.set(key, image);
    return image;
  }
  return function (c: Brush, view: Point) {
    const x = Math.round(view.x - 640),
      y = Math.round(view.y * tilt - 360);
    for (let j = Math.floor(y / tile); j * tile < y + 720; j++) {
      for (let i = Math.floor(x / tile); i * tile < x + 1280; i++) {
        c.drawImage(drawTile(i, j), i * tile - x, j * tile - y);
      }
    }
  };
}
export function routeLine(road: Road, start: number, end: number) {
  const p = new Path2D();
  for (let d = start; d <= end; d += 8) {
    const q = at(road, d);
    p.lineTo(q.x, q.y * tilt);
  }
  return p;
}
