import { createMotion } from "./motion";

type Pen = CanvasRenderingContext2D;
const circle = Math.PI * 2;
const centers = [260, 1020];
const cy = 337;

function backdrop() {
  const layer = document.createElement("canvas");
  layer.width = 1280;
  layer.height = 720;
  const c = layer.getContext("2d")!;
  const sky = c.createRadialGradient(640, 350, 0, 640, 350, 730);
  sky.addColorStop(0, "#123e88");
  sky.addColorStop(0.58, "#102c65");
  sky.addColorStop(1, "#040e25");
  c.fillStyle = sky;
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = "#49c6ff30";
  for (let i = -16; i <= 16; i++) for (let j = -7; j <= 7; j++) c.fillRect(639 + i * 38, 336 + j * 38, 2, 2);
  c.strokeStyle = "#669cd644";
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(51, 164, 1178, 346, 48);
  c.moveTo(640, 164);
  c.lineTo(640, 510);
  c.stroke();
  c.beginPath();
  c.arc(640, cy, 85, 0, circle);
  c.stroke();
  c.setLineDash([3, 14]);
  c.strokeStyle = "#cfefff80";
  c.lineWidth = 4;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(376, cy);
  c.lineTo(904, cy);
  c.stroke();
  c.setLineDash([]);
  for (const x of centers) {
    const dir = x < 640 ? -1 : 1;
    for (let i = 0; i < 3; i++) {
      const tip = 640 + dir * (61 + i * 24);
      c.strokeStyle = "rgba(177,235,255," + (0.3 + i * 0.2) + ")";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(tip - dir * 9, cy - 11);
      c.lineTo(tip, cy);
      c.lineTo(tip - dir * 9, cy + 11);
      c.stroke();
    }
    const color = x < 640 ? "#29efed" : "#ffba3a";
    const glow = c.createRadialGradient(x, cy, 38, x, cy, 142);
    glow.addColorStop(0, color + "60");
    glow.addColorStop(1, color + "00");
    c.fillStyle = glow;
    c.fillRect(x - 143, cy - 143, 286, 286);
    for (const r of [94, 75, 54, 30]) {
      c.fillStyle = r === 30 ? color : r === 75 ? color + "52" : "#061c44";
      c.strokeStyle = r === 94 ? color + "88" : color;
      c.lineWidth = r === 75 ? 6 : 2;
      c.beginPath();
      c.arc(x, cy, r, 0, circle);
      c.fill();
      c.stroke();
    }
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(x, cy, 12, 0, circle);
    c.fill();
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * circle;
      const d = i % 5 ? 106 : 115;
      c.lineWidth = i % 5 ? 2 : 5;
      c.strokeStyle = i % 5 ? color + "80" : color;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * 102, cy + Math.sin(a) * 102);
      c.lineTo(x + Math.cos(a) * d, cy + Math.sin(a) * d);
      c.stroke();
    }
  }
  return layer;
}

export function createTrail() {
  const floor = backdrop();
  const motion = createMotion();
  const fields = ["hz", "speed", "peak", "events", "gap"] as const;
  const labels = fields.map((key) => document.getElementById(key)!);
  const points = Array.from({ length: 192 }, () => ({ x: 0, y: 0, t: 0 }));
  const point = (i: number) => points[i % points.length]!;
  let count = 0;
  let clock = 0;
  let frozen: number | undefined;
  let updated = -Infinity;
  let lastHz = 0;

  function display(now: number) {
    const stats = motion.stats(now);
    if (stats.hz > 0) lastHz = stats.hz;
    fields.forEach((name, i) => {
      const text = Math.round(name === "hz" ? lastHz : stats[name]).toString();
      const label = labels[i]!;
      if (label.textContent !== text) label.textContent = text;
    });
    updated = now;
  }
  function reset() {
    frozen = undefined;
    lastHz = count = clock = 0;
    motion.reset();
    display(performance.now());
  }
  function hold() {
    frozen = frozen === undefined ? performance.now() : undefined;
    display(frozen ?? performance.now());
  }
  function move(x: number, y: number) {
    if (frozen !== undefined || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const now = performance.now();
    motion.sample(x * 1.5, y * 1.5, now);
    const p = point(count++);
    p.x = x;
    p.y = y;
    p.t = now;
  }
  function draw(c: Pen, dt: number) {
    const now = frozen ?? performance.now();
    if (frozen === undefined) clock += dt;
    if (now - updated >= 100) display(now);
    c.save();
    c.drawImage(floor, 0, 0);
    c.lineCap = "round";
    c.lineJoin = "round";
    const stats = motion.stats(now);
    const head = count ? point(count - 1) : undefined;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 29px system-ui, sans-serif";
    c.fillStyle = "#f1fbff";
    c.fillText(frozen === undefined ? "Pomiči pokazivač od mete do mete." : "Mjerenje je zaustavljeno.", 640, 121);
    c.font = "bold 22px system-ui, sans-serif";
    c.fillStyle = "#a4dfff";
    c.fillText("Duljina puta  ·  " + Math.round(stats.distance) + " px", 640, 543);
    for (const x of centers) {
      const active = head && Math.hypot(head.x - x, head.y - cy) <= 80;
      const pulse = (clock * (active ? 2 : 1)) % 1;
      c.strokeStyle = x < 640 ? "#50ffff" : "#ffcd57";
      c.globalAlpha = (1 - pulse) * (active ? 1 : 0.5);
      c.lineWidth = active ? 8 : 3;
      c.beginPath();
      c.arc(x, cy, 79 + pulse * 55, 0, circle);
      c.stroke();
    }
    if (head) {
      c.beginPath();
      c.rect(0, 85, 1280, 485);
      c.clip();
      c.globalCompositeOperation = "lighter";
      const first = Math.max(0, count - points.length);
      const lifetime = 1350;
      for (let i = first + 1; i < count; i++) {
        const a = point(i - 1),
          b = point(i);
        const strength = 1 - (now - b.t) / lifetime;
        if (strength <= 0 || b.t - a.t > 250) continue;
        c.globalAlpha = strength;
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.lineWidth = 29 * strength;
        c.strokeStyle = "#0d79ff21";
        c.stroke();
        c.lineWidth = 14 * strength;
        c.strokeStyle = "#0aacff67";
        c.stroke();
        c.lineWidth = 5 * strength;
        c.strokeStyle = "#65ffff";
        c.stroke();
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(b.x, b.y, 3.8 * strength, 0, circle);
        c.fill();
      }
      c.globalAlpha = 1;
      c.translate(head.x, head.y);
      const halo = c.createRadialGradient(0, 0, 0, 0, 0, 48);
      halo.addColorStop(0, "#fff");
      halo.addColorStop(0.34, "#00dcffaa");
      halo.addColorStop(1, "#009eff00");
      c.fillStyle = halo;
      c.fillRect(-48, -48, 96, 96);
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(0, 0, 10, 0, circle);
      c.fill();
      c.strokeStyle = "#e0ffff";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, 19, 0, circle);
      c.stroke();
      if (Math.hypot(stats.dx, stats.dy) > 3) {
        c.rotate(Math.atan2(stats.dy, stats.dx));
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(28, -9);
        c.lineTo(39, 0);
        c.lineTo(28, 9);
        c.stroke();
      }
    }
    c.restore();
  }
  reset();
  return { move, draw, reset, hold };
}
