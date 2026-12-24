import type { Factory } from "./sport";

type Brush = string | CanvasGradient;
type Pen = CanvasRenderingContext2D;
const tau = Math.PI * 2;
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi));

function tools(c: Pen) {
  function fade(y: number, end: number, ...colors: string[]) {
    const grad = c.createLinearGradient(0, y, 0, end);
    colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v));
    return grad;
  }
  function path(d: string, fill: Brush | null, line?: Brush, width = 1) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (line) {
      c.lineWidth = width;
      c.strokeStyle = line;
      c.stroke(p);
    }
  }
  function oval(x: number, y: number, r: number, h: number, fill: Brush, line?: Brush, width = 1) {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, tau);
    c.fillStyle = fill;
    c.fill();
    if (line) {
      c.lineWidth = width;
      c.strokeStyle = line;
      c.stroke();
    }
  }
  return { fade, path, oval };
}

function drawValley() {
  const layer = document.createElement("canvas");
  layer.width = 1280;
  layer.height = 720;
  const c = layer.getContext("2d")!;
  const { fade, path, oval } = tools(c);
  let seed = 306;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  c.lineJoin = "round";
  c.fillStyle = fade(0, 365, "#428bcb", "#ffc79e", "#fff1a7");
  c.fillRect(0, 0, 1280, 720);
  const sun = c.createRadialGradient(320, 238, 38, 320, 238, 273);
  sun.addColorStop(0, "#ffffbe");
  sun.addColorStop(0.33, "#ffdf84a0");
  sun.addColorStop(1, "#ffbf6a00");
  oval(320, 238, 275, 275, sun);
  oval(320, 238, 48, 48, "#ffffdc");
  for (const [x, y, r] of [
    [85, 196, 78],
    [457, 158, 56],
    [861, 194, 61],
    [1128, 117, 132],
    [400, 260, 26],
  ] as const) {
    c.save();
    c.translate(x, y);
    c.scale(r / 100, r / 100);
    path(
      "M-154 0 Q-145 -14 -109 -16 Q-86 -45 -61 -34 C-32 -101 31 -75 43 -48 Q88 -58 100 -23 Q139 -27 162 -6 Q90 4 -154 0",
      fade(-72, 6, "#fff9cb", "#ffd6b2", "#fbb6a5"),
    );
    oval(86, 12, 53, 2, "#ffe7be");
    oval(-65, 8, 66, 2, "#ffeac9");
    c.restore();
  }
  for (const [x, y, w] of [
    [350, 274, 240],
    [170, 210, 302],
    [555, 206, 287],
    [993, 167, 342],
    [1201, 221, 320],
  ] as const) {
    c.save();
    c.translate(x, y);
    c.scale(w / 300, w / 300);
    path(
      "M-300 231 L-177 112 -152 103 -102 72 -84 73 -15 5 0 0 30 25 43 29 126 116 154 119 300 259Z",
      fade(0, 191, "#826e98", "#cd98a4", "#ffb799"),
    );
    path("M0 0 L-42 71 -30 62 -88 134 -63 91 -139 156 -111 99 -176 153 -244 192 -177 112 -152 103 -102 72 -84 73 -15 5Z", "#f8b391");
    path("M-84 73 L-15 5 0 0 30 25 43 29 86 76 41 52 38 62 4 34 11 63 -18 31 -57 80 -46 53Z", "#fff1d2");
    path("M0 0 L30 25 43 29 86 76 41 52 38 62 4 34 11 63 -10 32Z", "#efd7dc");
    c.restore();
  }
  function fir(x: number, y: number, h: number, shade: string, light: string) {
    c.save();
    c.translate(x, y);
    c.scale(h / 100, h / 100);
    c.fillStyle = "#54323b";
    c.fillRect(-3, -34, 6, 36);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(0, -100 + i * 17);
      c.scale(0.65 + i * 0.145, 0.84 + i * 0.08);
      path("M0 0 Q-8 22 -21 29 L-15 29 -24 38 Q0 44 24 38 L15 29 21 29 Q8 21 0 0", shade);
      path("M0 0 Q-8 22 -21 29 L-15 29 -24 38 -7 33 -3 25 2 28Z", light);
      c.restore();
    }
    c.restore();
  }
  for (let i = 0; i < 3; i++) {
    const dark = ["#977991", "#5b6b82", "#315569"][i]!;
    const lit = ["#cc9a99", "#967b88", "#567778"][i]!;
    const height = (x: number) => 350 + i * 25 + Math.cos(x / 92 + i * 3) * 16 - 100 * Math.pow(Math.abs(x - 505) / 780, 1.9);
    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(0, 500);
    for (let x = 0; x <= 1300; x += 10) c.lineTo(x, height(x));
    c.lineTo(1300, 500);
    c.fill();
    for (let x = 0; x < 1300; x += 6 + i * 4) fir(x, height(x) + 6, 16 + random() * (18 + 17 * i), dark, lit);
  }
  c.fillStyle = fade(398, 506, "#ffc890", "#69adc0", "#296f8a");
  c.fillRect(0, 398, 1280, 115);
  for (let i = 0; i < 240; i++) {
    const x = random() * 1280;
    oval(x, 401 + random() * 93, 3 + random() * 42, random() * 2, Math.abs(x - 327) < 60 ? "#fff6b8" : "#fff7ef55");
  }
  path("M0 347 Q128 381 227 440 Q440 450 770 388 Q920 361 1280 308 V720 H0Z", fade(392, 580, "#90aa5e", "#46905d"));
  for (let i = 0; i < 20; i++) fir(853 + i * 25, 400 + random() * 30, 80 + random() * 114, "#215a55", "#619657");
  for (const [x, y, h] of [
    [81, 452, 292],
    [172, 451, 168],
    [12, 493, 400],
    [1123, 437, 237],
    [1241, 493, 372],
    [1176, 452, 202],
  ] as const)
    fir(x, y, h, "#164d4b", "#408659");
  path("M0 412 Q205 509 520 462 T1280 443 V720 H0Z", fade(430, 720, "#f5d365", "#a5c449", "#50a359", "#176355"));
  path("M0 482 Q315 555 648 494 T1280 485 V493 Q865 460 661 502 T0 482", "#fff28663");
  for (let i = 0; i < 1020; i++) {
    const x = 1280 * random(),
      y = 487 + 235 * random(),
      s = 1 + (y - 487) / 50;
    oval(x, y, s * (0.6 + random() * 3), s * 0.25, random() < 0.65 ? "#fff88256" : "#104e4842");
  }
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side === 1 ? 0 : 1280, 0);
    c.scale(side, 1);
    for (const y of [435, 464]) path(`M-12 ${y} L411 ${y + 27} l0 7 L-12 ${y + 16}Z`, "#97522d", "#633528", 2);
    for (let i = 0; i < 5; i++) {
      const x = 10 + i * 98,
        y = 400 + i * 11;
      c.save();
      c.translate(x, y);
      c.scale(1 - i * 0.11, 1 - i * 0.11);
      path("M-14 112 V0 L0 -10 L14 0 V112Z", "#a45c36", "#733b2b", 3);
      path("M-14 83 V0 L0 -10 L14 0 H-6 V83Z", "#f4a259");
      c.restore();
    }
    for (let i = 0; i < 118; i++) {
      const x = random() * 372,
        y = 540 + random() * 184,
        s = (y - 489) / 130;
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.rotate(random() - 0.48);
      path("M-7 0 Q-19 -12 -17 -19 L-4 -9 Q-6 -25 6 -35 L3 -9 L18 -19 L7 1Z", i % 2 ? "#156454" : "#36854e");
      if (i % 4 === 0) {
        for (let j = 0; j < 5; j++) {
          oval(Math.cos((j * tau) / 5) * 7, -32 + Math.sin((j * tau) / 5) * 7, 5, 5, i % 3 ? "#fff5cf" : "#ff735c");
        }
        oval(0, -32, 5, 5, "#ffc22e");
      }
      c.restore();
    }
    c.restore();
  }
  return layer;
}

export const archery: Factory = (match) => {
  const valley = drawValley();
  const shots: { x: number; y: number; points: number }[] = [];
  const level = 317;
  const startAim = { x: 308, y: level };
  const targets = match.easy ? [660, 532, 788] : [660, 491, 806];
  let aimX = startAim.x,
    aimY = startAim.y,
    center = match.easy ? targets[0]! : 480,
    slideFrom = center,
    clock = 0,
    flight = 0,
    age = 0,
    total = 0;
  let arrow: { x: number; y: number; fromX: number; fromY: number; points: number } | undefined;
  let phase: "slide" | "aim" | "fly" | "hit" | "done" = match.easy ? "aim" : "slide";
  const radius = match.easy ? 187 : 163;
  const prompt = "Naciljaj sredinu mete i pritisni OK!";
  const wait = "Pričekaj da meta stigne!";
  match.hint(phase === "aim" ? prompt : wait);

  function move(x: number, y: number) {
    aimX = x;
    aimY = y;
  }
  function grip() {
    return { x: 667 + (aimX - 640) * 0.21, y: 590 + (aimY - 360) * 0.095 };
  }
  function shoot() {
    if (phase !== "aim") return;
    const assist = match.easy ? 0.88 : 1;
    const dx = (aimX - center) * assist,
      dy = (aimY - level) * assist;
    const points = clamp(10 - Math.floor((Math.hypot(dx, dy) / radius) * 10), 0, 10);
    const start = grip();
    arrow = { x: center + dx, y: level + dy, fromX: start.x, fromY: start.y, points };
    flight = 0;
    phase = "fly";
    match.sound("shoot");
  }
  function update(dt: number) {
    clock += dt;
    age += dt;
    if (phase === "slide" || phase === "aim") {
      const goal = targets[shots.length]!;
      const sway = match.easy ? 0 : shots.length === 1 ? -60 : 60;
      if (phase === "slide") {
        const t = Math.min(1, age / 0.55);
        center = slideFrom + (goal + sway - slideFrom) * t * t * (3 - 2 * t);
        if (t === 1) {
          phase = "aim";
          age = 0;
          match.hint(prompt);
        }
      } else if (!match.easy) center = goal + sway * Math.cos(age * 2.2);
    } else if (phase === "fly" && arrow) {
      flight = Math.min(1, flight + dt / 0.38);
      if (flight === 1) {
        phase = "hit";
        age = 0;
        const { points, x, y } = arrow;
        total += points;
        shots.push({ points, x: x - center, y: y - level });
        match.sound(points === 10 ? "win" : points ? "hit" : "miss");
        match.hint(points === 10 ? "Ravno u sredinu!" : points ? "Pogodak!" : "Još malo do mete!");
        if (points === 10) match.cheer("Bullseye");
        else if (!points && Math.hypot(x - center, y - level) < radius * 1.25) match.cheer("Almost");
      }
    } else if (phase === "hit") {
      if (age < (shots.length === 3 ? 1.26 : 0.85)) return;
      if (shots.length === 3) {
        phase = "done";
        match.report(total, total === 30 ? "Tri savršena pogotka!" : total ? "Bravo, strijelče!" : "Dobar pokušaj!");
      } else {
        phase = "slide";
        slideFrom = center;
        age = 0;
        arrow = undefined;
        match.hint(wait);
      }
    }
  }

  function draw(c: Pen, dt: number) {
    update(dt);
    const { path, oval, fade } = tools(c);
    c.save();
    c.lineJoin = "round";
    c.lineCap = "round";
    c.drawImage(valley, 0, 0);
    for (let i = 0; i < 7; i++) {
      const x = 330 + i * 23 + Math.sin(clock * 0.34 + i) * 9,
        y = 196 + Math.abs(i - 2) * 9 + Math.cos(clock * 0.7 + i) * 3;
      const h = y - 4 - 4 * Math.sin(clock * 4 + i);
      path(`M${x - 10} ${h} Q${x - 3} ${y - 3} ${x} ${y} Q${x + 4} ${y - 5} ${x + 10} ${h}`, null, "#5f4653", 2);
    }
    for (let i = 0; i < 60; i++) {
      const x = (i * 567 + clock * 12) % 1310,
        y = 384 + ((i * 251) % 298) + Math.sin(clock + i) * 12;
      oval(x, y, 1.6, 1.6, "#fff9c6ac");
    }
    c.save();
    c.translate(center, level);
    oval(15, 252, 205, 20, "#183b3038");
    oval(6, 250, 156, 11, "#13372f47");
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      path("M29 70 L56 70 L154 249 L121 249Z", "#a4582e", "#58342b", 5);
      path("M53 74 L133 240 L151 246 L54 71Z", "#fcaa56");
      path("M123 245 L145 245 M114 232 L143 232", null, "#603632", 4);
      c.restore();
    }
    path("M-109 178 H109 V198 H-109Z", "#8a4632", "#512d2d", 4);
    if (phase === "hit") c.translate(Math.sin(age * 58) * 5 * Math.exp(-age * 9), 0);
    const edge = radius + 14;
    oval(0, 8, edge, edge, "#764129", "#432b36", 6);
    oval(0, 0, edge, edge, fade(-edge, edge, "#ffe281", "#da7f32"), "#703a2b", 3);
    oval(0, 0, radius + 4, radius + 4, "#472737");
    const rings = ["#fff9da", "#24394e", "#27b9df", "#ef443d", "#ffce29"];
    for (let i = 10; i > 0; i--) {
      const r = (radius * i) / 10;
      oval(0, 0, r, r, rings[Math.floor((10 - i) / 2)]!, i % 2 ? "#16163661" : "#2d293fa0", 1.6);
    }
    oval(0, 0, 3.8, 3.8, "#a84f20");
    for (let i = 0; i < 8; i++) {
      const x = Math.cos(((i + 0.5) * tau) / 8) * (radius + 9),
        y = Math.sin(((i + 0.5) * tau) / 8) * (radius + 9);
      oval(x, y, 3, 3, "#6e3c2a");
      oval(x - 1, y - 1, 1.7, 1.7, "#ffde94");
    }
    shots.forEach(({ x, y, points }, i) => {
      if (!points) return;
      c.save();
      c.translate(x, y);
      c.rotate(0.26 * i - 0.15);
      path("M0 0 L-50 37", null, "#20143a4f", 7);
      path("M0 0 L-60 25", null, "#573032", 8);
      path("M0 0 L-60 25", null, "#f8bc6d", 3);
      path("M-36 15 L-52 10 -71 18 -59 25 -63 36 -42 29Z", "#14debd", "#16444a", 2);
      path("M-66 28 L-38 15", null, "#fff6bc", 2);
      c.restore();
    });
    c.restore();
    if (phase === "slide" || phase === "aim" || phase === "fly") {
      const { x, y } = grip();
      c.save();
      c.translate(x, y);
      c.rotate(-0.05 + (aimX - 640) * 0.00018);
      const drawBack = phase === "fly" ? Math.max(0, 1 - flight * 5) : 1;
      const nock = -56 * drawBack;
      path(`M351 -201 L${nock} 184 L-219 290`, null, "#472936", 5);
      path(`M351 -201 L${nock} 184 L-219 290`, null, "#fff8c4", 2);
      const limb = "M351 -201 Q341 -161 285 -151 C168 -133 119 -124 56 -56 L-34 46 Q-132 117 -171 248 L-219 290";
      path(limb, null, "#421e30", 29);
      path(limb, null, fade(-200, 152, "#ffc455", "#df5f22", "#793327", "#ec973a"), 21);
      path("M345 -191 Q332 -167 285 -159 C168 -141 118 -132 48 -59", null, "#ffdf85", 5);
      c.lineCap = "butt";
      path("M351 -201 Q342 -170 295 -156 M166 -125 L138 -112 M-61 70 L-86 97", null, "#144950", 25);
      path("M351 -200 Q345 -179 320 -168 M172 -128 L159 -122 M142 -114 L133 -109 M-63 72 L-70 81", null, "#ffd576", 25);
      c.lineCap = "round";
      c.save();
      c.rotate(0.72);
      path("M-20 -66 H23 V84 H-20Z", "#10364d", "#432232", 6);
      for (let i = -51; i <= 69; i += 15) path(`M-17 ${i} l36 -11`, null, "#278483", 9);
      path("M-18 -66 H20 M-18 83 H20", null, "#ffbf3d", 15);
      c.restore();
      c.restore();
      const tipX = phase === "fly" ? arrow!.x : aimX,
        tipY = phase === "fly" ? arrow!.y : aimY;
      const fromX = arrow?.fromX ?? x,
        fromY = arrow?.fromY ?? y;
      const tilt = Math.atan2(tipX - fromX, Math.max(80, fromY - tipY)) * 0.54 + 0.22;
      const t = phase === "fly" ? flight : 0;
      const headX = fromX + 92 * Math.sin(tilt),
        headY = fromY - 92 * Math.cos(tilt);
      c.save();
      c.translate(headX + (tipX - headX) * t, headY + (tipY - headY) * t - 212 * t * (1 - t));
      c.rotate(tilt * (1 - t) + t * (1.025 + shots.length * 0.26));
      const scale = 1 - 0.78 * t;
      c.scale(scale, scale);
      path("M0 26 V297", null, "#402739", 16);
      path("M0 26 V297", null, "#f49b4c", 10);
      path("M-2 26 V297", null, "#ffdf93", 3);
      path("M0 0 L20 47 0 39 -20 47Z", "#d3faff", "#25344b", 4);
      path("M0 4 L17 43 0 36Z", "#5293a2");
      path("M0 200 L-26 232 -26 296 0 272 26 296 26 232Z", "#13bba6", "#123c4a", 5);
      path("M0 226 L-23 255 M0 247 L-23 276 M0 226 L23 255 M0 247 L23 276", null, "#eaffb9", 5);
      path("M0 203 V286", null, "#124459", 6);
      c.restore();
    }
    if (phase === "slide" || phase === "aim") {
      c.save();
      if (phase === "slide") c.globalAlpha = 0.45;
      c.translate(aimX, aimY);
      for (const [color, width] of [
        ["#263047", 7],
        ["#ffffff", 3],
      ] as const) {
        oval(0, 0, 19, 19, "transparent", color, width);
        path("M-31 0 H-13 M31 0 H13 M0 -31 V-13 M0 31 V13", null, color, width);
      }
      oval(0, 0, 4, 4, "#fff", "#14314b", 2);
      c.restore();
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (phase === "hit" && arrow) {
      const { x, y, points } = arrow;
      c.save();
      c.globalAlpha = clamp((1.18 - age) * 3, 0, 1);
      if (points) {
        for (let i = 0; i < 16; i++) {
          const a = (i * tau) / 16,
            r = 25 + 145 * age;
          const s = Math.max(0.1, 7 - 9 * age);
          oval(x + Math.cos(a) * r, y + Math.sin(a) * r + 60 * age * age, s, s, i % 2 ? "#fff8c4" : "#ffc12a");
        }
      }
      const label = points ? "+" + points : "0";
      c.font = "900 64px system-ui";
      c.lineWidth = 10;
      c.strokeStyle = "#142d48";
      c.fillStyle = "#fff6ad";
      const tx = clamp(x, 90, 1190),
        ty = clamp(y - 48 - age * 56, 162, 560);
      c.strokeText(label, tx, ty);
      c.fillText(label, tx, ty);
      c.restore();
    }
    for (let i = 0; i < 3; i++) {
      const x = 78 + i * 81;
      oval(x, 135, 32, 32, shots[i] ? "#0c5958" : "#132f48ed", shots.length === i ? "#ffe275" : "#ffffff75", 3);
      if (shots[i]) {
        c.fillStyle = "#fff";
        c.font = "900 31px system-ui";
        c.fillText(String(shots[i]!.points), x, 136);
      } else {
        c.save();
        c.translate(x, 135);
        c.rotate(0.78);
        path("M0 -21 V20 M-7 -10 L0 -21 7 -10 M-7 19 L0 11 7 19", null, i === shots.length ? "#ffdc62" : "#e7ebea", 4);
        c.restore();
      }
    }
    path("M1066 103 H1200 A32 32 0 0 1 1200 167 H1066 A32 32 0 0 1 1066 103Z", "#132f48ed", "#ffffff85", 2);
    c.fillStyle = "#ffde6e";
    c.font = "900 36px system-ui";
    c.fillText("★", 1074, 136);
    c.fillStyle = "#fff";
    c.font = "900 32px system-ui";
    c.fillText(total + " / 30", 1152, 136);
    c.restore();
  }
  return {
    startAim,
    draw,
    move,
    down: move,
    up(x, y) {
      move(x, y);
      shoot();
    },
    ok: shoot,
  };
};
