import type { Factory } from "./sport";

type Brush = string | CanvasGradient;
type Pen = CanvasRenderingContext2D;
const clamp = (x: number, max: number) => Math.max(-max, Math.min(max, x));
const scale = (z: number) => 90 / (1 + 0.049 * z);
const px = (x: number, z: number) => 640 + x * scale(z);
const py = (z: number) => 606 - (z * 35) / (1 + 0.049 * z);

function gradient(c: Pen, x: number, y: number, endX: number, endY: number, ...colors: string[]) {
  const fill = c.createLinearGradient(x, y, endX, endY);
  colors.forEach((v, i) => fill.addColorStop(i / (colors.length - 1), v));
  return fill;
}
function oval(c: Pen, x: number, y: number, rx: number, ry: number, color: Brush) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}
function panel(c: Pen, x: number, y: number, w: number, h: number, r: number, color: Brush) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function label(c: Pen, x: number, y: number, size: number, color: string, text: string) {
  c.font = "900 " + size + "px system-ui, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(text, x, y);
}
function star(c: Pen, x: number, y: number, r: number, color: string) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      d = i % 2 ? r * 0.52 : r;
    c.lineTo(x + d * Math.sin(a), y - d * Math.cos(a));
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

function alley(c: Pen) {
  c.fillStyle = gradient(c, 0, 0, 0, 250, "#130e3c", "#572892", "#27104a");
  c.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 41; i++) {
    c.fillStyle = i % 2 ? "#803eab60" : "#29125b80";
    c.fillRect(i * 32, 0, 30, 218);
  }
  for (let i = 0; i < 3; i++) {
    const x = 640 + (i - 1) * 465;
    panel(c, x - 227, 148, 454, 105, 24, "#9f4ef1");
    panel(c, x - 222, 154, 444, 98, 22, "#1a1245");
    for (let k = -5; k <= 5; k++) {
      oval(c, x + k * 36, 167, 6, 6, k % 2 ? "#55fff5" : "#ff8aaa");
    }
    for (let k = -1; k <= 1; k++) star(c, x + k * 52, k === 0 ? 113 : 120, k === 0 ? 26 : 15, "#ffcf51");
    for (const dir of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        c.strokeStyle = ["#ff619a", "#feca4c", "#62ffff"][j]!;
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(x + dir * 94, 121 + j * 9);
        c.lineTo(x + dir * 165, 121 + j * 9);
        c.lineTo(x + dir * 202, 84 + j * 9);
        c.stroke();
      }
    }
  }
  c.fillStyle = "#151134";
  c.fillRect(0, py(27), 1280, 560);
  function stripe(x: number, w: number, z: number, end: number, color: Brush) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(px(x, z), py(z));
    c.lineTo(px(x + w, z), py(z));
    c.lineTo(px(x + w, end), py(end));
    c.lineTo(px(x, end), py(end));
    c.closePath();
    c.fill();
  }
  for (const center of [-12, 0, 12]) {
    stripe(center - 5.8, 11.6, -3, 27, "#321e54");
    stripe(center - 5.58, 11.16, -3, 27, "#0d1532");
    const woods = ["#ffce79", "#f6b758", "#fbc56c", "#ffc975", "#f8b65b"];
    for (let k = 0; k < 24; k++) {
      const x = center - 5 + (k * 10) / 24;
      stripe(x, 0.43, -3, 27, "#b7753b");
      for (let j = 0; j < 5; j++) {
        const offset = (k * 5) % 7;
        const z = j === 0 ? -3 : j * 7 - offset;
        const end = Math.min(27, (j + 1) * 7 - offset);
        if (z < end) stripe(x, 10 / 24 - 0.011, z, end - 0.03, woods[(k + j * 3) % 5]!);
      }
    }
    stripe(center - 5, 10, -3, 27, gradient(c, 0, py(27), 0, 705, "#b34c43", "#fff4ba70", "#ffd28022", "#a4401933"));
    for (let j = -3; j <= 3; j++) {
      const z = 8 - Math.abs(j) * 0.55;
      const x = px(center + j, z),
        y = py(z);
      c.fillStyle = "#a65c31";
      c.beginPath();
      c.moveTo(x - 9, y);
      c.lineTo(x, y - 14);
      c.lineTo(x + 9, y);
      c.fill();
      oval(c, px(center + j, 3), py(3), 4, 2, "#a65c31");
    }
    for (const dir of [-1, 1]) {
      const x = center + 5.73 * dir;
      stripe(x - 0.19, 0.38, -3, 27, "#9367fc");
      stripe(x - 0.1, 0.2, -3, 27, "#6fffff");
      stripe(x - 0.035, 0.07, -3, 27, "#fff");
      stripe(center + dir * 4.74, 0.14, -3, 27, "#fffdceaa");
      for (let z = 0; z < 27; z += 2) oval(c, px(center + dir * 5.31, z), py(z), 4, 2, "#ff80a1");
    }
    if (center) stripe(center - 6, 12, -3, 27, "#26115d98");
  }
}

function rack() {
  const pins = [];
  for (let r = 0; r < 4; r++)
    for (let i = 0; i <= r; i++) {
      pins.push({ x: (i - r / 2) * 1.83, z: 20 + r * 1.63, vx: 0, vz: 0, r: 0.46, fall: 0, turn: 0 });
    }
  return pins;
}
type Pin = ReturnType<typeof rack>[number];

function pin(c: Pen, p: Pin) {
  const s = scale(p.z) / 42,
    x = px(p.x, p.z),
    y = py(p.z);
  const tilt = Math.min(1, p.fall * 4);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  oval(c, 0, 0, 25 + tilt * 24, 7, "#82234d70");
  c.translate(0, -40);
  c.rotate(p.turn * (1 - (1 - tilt) ** 3));
  c.translate(0, 40);
  c.fillStyle = gradient(c, -20, 0, 20, 0, "#a68bd2", "#fffbf6", "#fff", "#fffdf7", "#8e84ba");
  c.strokeStyle = "#74295a";
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(-12, 0);
  c.bezierCurveTo(-31, -24, -9, -41, -9, -57);
  c.bezierCurveTo(-9, -66, -16, -68, -13, -79);
  c.bezierCurveTo(-10, -94, 10, -94, 13, -79);
  c.bezierCurveTo(16, -68, 9, -66, 9, -57);
  c.bezierCurveTo(9, -41, 31, -24, 12, 0);
  c.quadraticCurveTo(0, 4, -12, 0);
  c.fill();
  c.stroke();
  c.clip();
  for (const h of [-63, -53]) {
    c.fillStyle = gradient(c, -12, 0, 11, 0, "#a4004e", "#ff3858", "#f92340", "#8e093c");
    c.fillRect(-18, h, 36, 7);
  }
  oval(c, -8, -27, 4, 10, "#fff");
  c.restore();
}

function paintBall(c: Pen, x: number, y: number, r: number, spin: number) {
  c.save();
  c.translate(x, y);
  oval(c, 0, r * 0.91, r * 1.05, r * 0.21, "#741a5490");
  const g = c.createRadialGradient(-r * 0.34, -r * 0.42, 0, -r * 0.16, -r * 0.22, r * 1.29);
  for (const [u, color] of [
    [0, "#bdffff"],
    [0.25, "#29eeff"],
    [0.52, "#0389f7"],
    [0.82, "#3029a3"],
    [1, "#69ebff"],
  ] as const)
    g.addColorStop(u, color);
  oval(c, 0, 0, r, r, g);
  c.clip();
  c.rotate(spin);
  for (const k of [-1, 1]) {
    c.beginPath();
    c.ellipse(-r * 0.23, r * 0.08, r * 0.78 + k * r * 0.04, r * 1.25, -0.68, 0, Math.PI * 2);
    c.strokeStyle = "#99ffff70";
    c.lineWidth = r * 0.038;
    c.stroke();
  }
  for (const [u, v] of [
    [0.22, -0.47],
    [0.46, -0.25],
    [0.03, -0.12],
  ] as const) {
    oval(c, u * r, (v + 0.04) * r, r * 0.102, r * 0.109, "#79daff");
    oval(c, u * r, v * r, r * 0.098, r * 0.103, "#152369");
  }
  c.rotate(-spin);
  oval(c, -r * 0.43, -r * 0.55, r * 0.18, r * 0.105, "#fff");
  c.restore();
}

export const bowling: Factory = (match) => {
  const back = document.createElement("canvas");
  back.width = 1280;
  back.height = 720;
  alley(back.getContext("2d")!);
  const scores = [0];
  const score = () => scores.reduce((a, b) => a + b, 0);
  const ball = { x: 0, z: 0, vx: 0, vz: 0, r: match.easy ? 0.79 : 0.69 };
  let pins = rack();
  let state: "aim" | "roll" | "score" | "done" = "aim";
  let timer = 0,
    clock = 0,
    steps = 0,
    knocked = 0,
    cooldown = 0;
  let secondBall = false;
  let start: { x: number; y: number; t: number; dragged: boolean } | undefined;
  let offset = 0;
  let target = 0;
  const swipeLength = match.easy ? 110 : 130;
  const pinDrag = match.easy ? 3.2 : 5.2;

  function sweep() {
    const side = (scores.length + Number(secondBall)) % 2 ? -1 : 1;
    return side * 4.5 * Math.cos(timer * (match.easy ? 1.6 : 2.35) + offset);
  }
  function prepare() {
    state = "aim";
    timer = 0;
    offset = (Math.random() - 0.5) * 0.9;
    target = sweep();
    match.hint(secondBall ? "Druga kugla! Naciljaj preostale čunjeve." : "Prati strelicu pa dodirni stazu ili pritisni OK!");
  }
  prepare();

  function roll(power: number) {
    if (state !== "aim") return;
    state = "roll";
    timer = 0;
    steps = 0;
    start = undefined;
    ball.x = 0;
    ball.z = 0;
    ball.vz = power;
    ball.vx = (target * power) / 20;
    match.sound("roll");
    match.hint("Hajdemo, kuglo!");
  }
  function move(x: number, y: number) {
    if (!start) return;
    const dx = x - start.x,
      rise = start.y - y;
    if (Math.hypot(dx, rise) > 18) start.dragged = true;
    if (start.dragged && rise > 0) target = clamp((dx * (py(0) - py(20))) / (rise * scale(20)), 4.5);
  }
  function knock(p: Pin) {
    if (p.fall > 0 || Math.hypot(p.vx, p.vz) < 1.55) return;
    p.fall = 0.001;
    if (match.easy) p.r = 0.61;
    p.turn = (p.vx > 0 ? 1 : -1) * 1.56;
    if (cooldown <= 0) {
      match.sound("hit");
      cooldown = 0.074;
    }
  }
  function collide(a: typeof ball | Pin, b: Pin) {
    const x = b.x - a.x,
      z = b.z - a.z;
    const d = Math.hypot(x, z);
    if (d === 0 || d > a.r + b.r) return;
    const nx = x / d,
      nz = z / d;
    const relative = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
    if (relative <= 0) return;
    const mass = a === ball ? 5 : 1;
    const impulse = (relative * 1.65) / (1 + 1 / mass);
    b.vx += nx * impulse;
    b.vz += nz * impulse;
    a.vx -= (nx * impulse) / mass;
    a.vz -= (nz * impulse) / mass;
    knock(b);
    if ("fall" in a) knock(a);
  }
  function step(dt: number) {
    ball.x += ball.vx * dt;
    ball.z += ball.vz * dt;
    for (let i = 0; i < pins.length; i++) {
      const p = pins[i]!;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.vx *= 1 - dt * pinDrag;
      p.vz *= 1 - dt * pinDrag;
      if (p.fall) p.fall += dt;
      if (p.z > 27 || Math.abs(p.x) > 5.4) continue;
      collide(ball, p);
      for (let j = 0; j < i; j++) collide(p, pins[j]!);
    }
  }
  function draw(c: Pen, dt: number) {
    clock += dt;
    timer += dt;
    cooldown -= dt;
    if (state === "aim" && !start?.dragged) target = sweep();
    if (state === "roll") {
      while (steps < Math.floor(timer * 180) && ball.z <= 30) {
        step(1 / 180);
        steps++;
      }
      if (ball.z > 30 || timer > 2.7) {
        const standing = pins.filter((p) => !p.fall);
        knocked = pins.length - standing.length;
        pins = standing;
        scores[scores.length - 1] = 10 - pins.length;
        state = "score";
        timer = 0;
        match.sound(!pins.length ? "win" : knocked ? "tick" : "miss");
        if (!pins.length) match.cheer("Strike");
        else if (secondBall && pins.length <= 2) match.cheer("Almost");
        match.hint(!pins.length ? "Svi čunjevi su pali!" : knocked ? "Bravo!" : "Dobar pokušaj!");
      }
    } else if (state === "score" && timer > 1.45) {
      if (!secondBall && pins.length) {
        secondBall = true;
        for (const p of pins) p.vx = p.vz = 0;
        prepare();
      } else if (scores.length === 3) {
        state = "done";
        match.report(score(), score() >= 20 ? "Sjajno kuglanje!" : "Bravo za tri kruga!");
      } else {
        secondBall = false;
        scores.push(0);
        pins = rack();
        prepare();
      }
    }
    c.save();
    c.drawImage(back, 0, 0);
    if (state === "aim") {
      for (let i = 1; i <= 16; i++) {
        const u = (i + ((clock * 3) % 1)) / 18,
          z = u * 20;
        const x = px(target * u, z),
          y = py(z);
        oval(c, x, y, 7, 5, "#198ab9");
        oval(c, x, y - 2, 5, 4, "#fff");
      }
      c.save();
      c.translate(px(target * 0.6, 12), py(12));
      c.rotate(Math.atan2(target * scale(20), py(0) - py(20)));
      c.beginPath();
      c.moveTo(0, -25);
      c.lineTo(24, 4);
      c.lineTo(9, 4);
      c.lineTo(9, 34);
      c.lineTo(-9, 34);
      c.lineTo(-9, 4);
      c.lineTo(-24, 4);
      c.closePath();
      c.lineJoin = "round";
      c.strokeStyle = "#13235e";
      c.lineWidth = 9;
      c.stroke();
      c.fillStyle = "#49ffff";
      c.fill();
      c.restore();
    }
    const drawBall = () => paintBall(c, px(ball.x, ball.z), py(ball.z) - ball.r * scale(ball.z), ball.r * scale(ball.z), -ball.z / ball.r);
    let remaining = state === "roll" && ball.z < 27;
    for (const p of [...pins].sort((a, b) => b.z - a.z)) {
      if (remaining && ball.z > p.z) {
        drawBall();
        remaining = false;
      }
      if (p.z < 27 && Math.abs(p.x) < 5.4) pin(c, p);
    }
    if (remaining) drawBall();
    if (state === "aim") paintBall(c, 640, 538 + Math.sin(clock * 4) * 3, 63, 0);
    panel(c, 32, 97, 242, 80, 22, "#161237e8");
    for (let i = 0; i < 3; i++) {
      const current = i === scores.length - 1 && (state === "aim" || state === "roll"),
        value = current && !secondBall ? undefined : scores[i],
        x = 81 + i * 72;
      panel(c, x - 31, 108, 62, 58, 14, current ? "#22d7ee" : value === undefined ? "#3f356e" : "#ffca4b");
      label(c, x, 137, 28, value === undefined && !current ? "#b8abec" : "#251349", value === undefined ? "·" : String(value));
    }
    panel(c, 1034, 97, 212, 80, 22, "#161237e8");
    star(c, 1075, 137, 22, "#ffcc51");
    label(c, 1163, 135, 34, "#fff", score() + " / 30");
    if (state === "score" || state === "done") {
      panel(c, 466, 318, 348, 114, 42, "#ffbd50");
      panel(c, 470, 322, 340, 106, 38, "#24184b");
      label(c, 640, 374, 60, "#fff8cd", (!pins.length ? "SVE! " : "") + "+" + knocked);
      for (let i = 0; i < knocked * 3; i++) {
        const u = timer * (0.7 + (i % 4) * 0.18);
        const x = 640 + (i % 2 ? 1 : -1) * (110 + u * (120 + i * 15));
        star(c, x, 372 - u * 580 + u * u * 585, 8 + (i % 6), ["#fa5078", "#fff", "#00effd", "#ffbf50"][i % 4]!);
      }
    }
    c.restore();
  }
  return {
    draw,
    move,
    down(x, y) {
      if (state === "aim") start = { x, y, t: timer, dragged: false };
    },
    cancel() {
      start = undefined;
      target = sweep();
    },
    up(x, y) {
      if (!start) return;
      move(x, y);
      const rise = start.y - y,
        elapsed = Math.max(0.08, timer - start.t);
      if (!start.dragged && y > 85 && y < 640) roll(17);
      else if (rise >= swipeLength) roll(14 + Math.min(11, rise / elapsed / 85));
      else target = sweep();
      start = undefined;
    },
    ok() {
      if (!start) roll(17);
    },
  };
};
