import type { Factory } from "./sport";

type Surface = CanvasRenderingContext2D;
const tau = Math.PI * 2;
const navy = "#122846";
const gold = "#ffcc32";
const white = "#fffdf1";
const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));

function oval(c: Surface, x: number, y: number, rx: number, ry: number, color: string | CanvasGradient) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fill();
}

function stroke(c: Surface, color: string, width: number, ...points: number[]) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i]!, points[i + 1]!);
  c.stroke();
}

function fill(c: Surface, color: string, ...points: number[]) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i]!, points[i + 1]!);
  c.fill();
}

function blend(c: Surface, y0: number, y1: number, ...colors: string[]) {
  const gradient = c.createLinearGradient(0, y0, 0, y1);
  colors.forEach((value, i) => gradient.addColorStop(i / (colors.length - 1), value));
  return gradient;
}

function stadium() {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const c = canvas.getContext("2d")!;
  c.fillStyle = blend(c, 0, 345, "#197acd", "#58cdeb", "#fff0bb");
  c.fillRect(0, 0, 1280, 720);
  for (const [x, y, s] of [
    [145, 172, 1.3],
    [407, 205, 0.65],
    [701, 169, 0.76],
    [922, 216, 1.05],
    [1199, 151, 1.1],
  ] as const) {
    for (let i = 0; i < 5; i++) oval(c, x + (i - 2) * 40 * s, y, (39 + i) * s, (15 + 37 * Math.sin(i * 0.785)) * s, "#fffced");
    oval(c, x, y + 14 * s, 133 * s, 16 * s, "#fffced");
  }
  for (let i = 0; i < 2; i++) {
    c.save();
    if (i) {
      c.translate(1280, 0);
      c.scale(-1, 1);
    }
    for (let x = 45; x < 600; x += 55) {
      const top = 167 + x * 0.19 + Math.sin(x * 0.211) * 21;
      fill(c, "#438ea6", x - 81, 300, x, top, x + 98, 300);
      fill(c, "#72b5c3", x - 81, 300, x, top, x + 15, 300);
    }
    c.translate(323, 173);
    c.rotate(-0.07);
    stroke(c, "#315276", 12, 0, 0, 0, 125);
    stroke(c, "#98bacc", 3, -3, 0, -3, 110);
    c.fillStyle = navy;
    c.fillRect(-53, -20, 106, 45);
    for (let j = 0; j < 2; j++)
      for (let k = -3; k <= 3; k++) {
        oval(c, k * 14, j * 18 - 6, 6, 6, "#fffde6");
        oval(c, k * 14, j * 18 - 6, 9, 9, "#fff9ac55");
      }
    c.restore();
  }
  const banners = ["#ff4c3f", "#40e5db", "#ffffed", "#ffc324", "#188cd8"];
  let seed = 16;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < 12; i++) {
    const x = 58 + i * 106,
      y = 207 + 46 * Math.sin((i * Math.PI) / 11);
    stroke(c, "#134673", 3, x, y + 24, x, y - 37);
    fill(c, banners[i % 5]!, x, y - 38, x + 46, y - 27, x, y - 15);
  }
  const edge = (x: number) => 202 + 50 * Math.sin((x * Math.PI) / 1280);
  for (let x = 0; x < 1280; x += 4) {
    c.fillStyle = navy;
    c.fillRect(x, edge(x), 4, 172);
    c.fillStyle = "#faf9df";
    c.fillRect(x, edge(x), 4, 5);
    c.fillStyle = "#24739a";
    c.fillRect(x, edge(x) + 10, 4, 8);
  }
  for (let i = 0; i < 2300; i++) {
    const x = random() * 1280,
      y = edge(x) + 24 + random() * (318 - edge(x));
    oval(c, x, y, 2 + random() * 2, 3 + random() * 3, banners[Math.floor(random() * 5)]!);
  }
  c.fillStyle = "#195389";
  c.fillRect(0, 326, 1280, 25);
  for (let x = 0; x < 1280; x += 112) {
    fill(c, banners[(x / 112) % 5]!, x + 4, 330, x + 108, 330, x + 92, 347, x - 12, 347);
    stroke(c, "#ffffffaa", 4, x + 7, 344, x + 20, 332);
  }
  c.fillStyle = blend(c, 350, 720, "#a4dc4e", "#47bc63", "#108971");
  c.fillRect(0, 350, 1280, 370);
  for (let j = -10; j <= 10; j += 2) {
    fill(c, "#005f4b24", 640 + j * 76, 350, 640 + (j + 1) * 76, 350, 640 + (j + 1) * 330, 720, 640 + j * 330, 720);
  }
  oval(c, 640, 380, 148, 18, "#ddffca");
  oval(c, 640, 380, 139, 15, "#75c653");
  stroke(c, "#eaffcc", 3, 0, 380, 1280, 380);
  stroke(c, "#eaffcc", 5, 0, 531, 310, 423, 970, 423, 1280, 531);
  stroke(c, white, 8, 0, 669, 361, 551, 919, 551, 1280, 669);
  oval(c, 640, 477, 22, 6, white);
  for (let i = 0; i < 950; i++) {
    const x = random() * 1280,
      y = 350 + random() * 370;
    stroke(c, random() < 0.5 ? "#fff99f47" : "#004c5a30", 1 + random() * 2, x, y, x + random() * 5, y - 3);
  }
  return canvas;
}

function posts(c: Surface) {
  c.save();
  for (let side = 0; side < 2; side++) {
    if (side) {
      c.translate(1280, 0);
      c.scale(-1, 1);
    }
    for (let x = 0; x < 68; x += 18) stroke(c, "#eaffff99", 2, x, 148, x - 38, 676);
    for (let y = 172; y < 685; y += 30) stroke(c, "#eaffff99", 2, 0, y, 66, y - 14);
  }
  c.restore();
  stroke(c, "#18546b55", 30, 60, 676, 60, 139, 1220, 139, 1220, 676);
  stroke(c, "#a3cddd", 26, 60, 676, 60, 136, 1220, 136, 1220, 676);
  stroke(c, white, 19, 56, 676, 56, 132, 1224, 132, 1224, 676);
  stroke(c, "white", 4, 51, 676, 51, 128, 1229, 128, 1229, 676);
}

function player(c: Surface, kick: number, charge: number, time: number) {
  c.save();
  c.translate(682 - 21 * charge, 458 + 9 * charge);
  c.scale(0.88 + 0.12 * charge, 0.88 + 0.12 * charge);
  oval(c, 0, 0, 63, 12, "#00434557");
  c.lineCap = "round";
  const skin = "#d68b55";
  for (const s of [-1, 1]) {
    const step = s === -1 ? kick : 0;
    const x = s * 19 - step * 11,
      y = -8 - 28 * step;
    stroke(c, skin, 16, s * 13, -55, x, -27 - step * 22);
    stroke(c, white, 17, s * 15, -40, x, y);
    stroke(c, "#ff393e", 4, s * 16 - 7, -39, s * 16 + 7, -39);
    stroke(c, navy, 14, x + 4, y, x - 9, y + 1);
    stroke(c, "#ffee46", 4, x + 7, y + 6, x - 13, y + 6);
    stroke(c, "#1849a3", 28, s * 9, -71, s * 15, -53);
    stroke(c, skin, 14, s * 17, -100, s * 35, -84 - kick * 12, s * 44, -86 - kick * 30);
    oval(c, s * 44, -86 - kick * 30, 9, 9, "#ecad70");
    stroke(c, "#ec3342", 21, s * 16, -106, s * 26, -96 - kick * 5);
  }
  c.translate(0, Math.sin(time * 5) * 1.5);
  c.rotate(-0.12 * kick);
  c.fillStyle = "#ef3546";
  c.fillRect(-20, -114, 40, 44);
  c.fillStyle = white;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if ((i + j) % 2 === 0) c.fillRect(i * 13.333 - 20, j * 13 - 110, 13.4, 13);
  oval(c, 0, -111, 11, 7, skin);
  oval(c, 0, -144, 36, 33, "#542e36");
  for (const s of [-1, 1]) oval(c, s * 31, -136, 8, 10, "#e9975d");
  oval(c, 0, -141, 32, 31, "#ffb875");
  for (const s of [-1, 1]) {
    oval(c, s * 12, -138, 4, 6, navy);
    oval(c, s * 12 - 1, -140, 1.4, 2, white);
    oval(c, s * 19, -129, 6, 3, "#fb9262");
  }
  stroke(c, "#9d4342", 3, -6, -126, -2, -123, 3, -123, 7, -127);
  for (let j = -2; j <= 2; j++) {
    oval(c, j * 13, -167 + Math.abs(j) * 4, 12, 14, "#602d29");
    oval(c, j * 13 - 2, -172 + Math.abs(j) * 4, 8, 5, "#923e27");
  }
  c.restore();
}

function ball(c: Surface, x: number, y: number, r: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  oval(c, 0, 0, 1.035, 1.035, navy);
  const panel = c.createRadialGradient(-0.36, -0.45, 0.12, -0.28, -0.35, 1.39);
  panel.addColorStop(0, "#ffffff");
  panel.addColorStop(0.58, "#e5f7ff");
  panel.addColorStop(1, "#86add6");
  oval(c, 0, 0, 1, 1, panel);
  c.clip();
  c.rotate(angle);
  const patch = new Path2D();
  for (let i = 0; i < 5; i++) patch.lineTo(0.375 * Math.cos((i * tau) / 5), 0.375 * Math.sin((i * tau) / 5));
  c.fillStyle = navy;
  c.fill(patch);
  for (let i = 0; i < 5; i++) {
    stroke(c, "#466081", 0.03, 0.34, 0, 0.68, 0, 0.83, 0.49);
    stroke(c, "#466081", 0.03, 0.68, 0, 0.83, -0.49);
    fill(c, navy, 0.64, 0, 0.85, -0.3, 1.07, -0.28, 1.07, 0.28, 0.85, 0.3);
    c.rotate(tau / 5);
  }
  c.restore();
}

function glove(c: Surface, x: number, y: number, side: number, caught: boolean) {
  c.save();
  c.translate(x + side * (caught ? 59 : 70), y + 23);
  c.scale(-side, 1);
  c.rotate(caught ? 0.55 : -0.18);
  c.lineCap = "round";
  for (const [color, extra] of [
    [navy, 9],
    ["#8bcbef", 4],
    [white, 0],
  ] as const) {
    const lift = extra === 0 ? -3 : 0;
    stroke(c, color, extra + 65, 0, 2 + lift, 0, -15 + lift);
    stroke(c, color, extra + 21, 15, 12 + lift, 46, -16 + lift);
    for (let i = 0; i < 4; i++) {
      const dy = [43, 57, 62, 54][i]!;
      stroke(c, color, extra + 17, i * 15 - 22, -18 + lift, i * 17 - 25, -dy + lift);
    }
  }
  stroke(c, "#20b1bc", 4, -23, -25, -7, -13, 16, -24);
  stroke(c, "#20b1bc", 4, -19, -13, -7, -5, 12, -13);
  stroke(c, navy, 32, -21, 34, 19, 34);
  stroke(c, "#12c5c7", 24, -21, 34, 19, 34);
  stroke(c, "#0b899f", 5, -22, 42, 19, 42);
  stroke(c, white, 9, -11, 32, 8, 32);
  c.restore();
}

function aim(c: Surface, x: number, y: number, r: number, progress: number, time: number, aligned: boolean, showOk: boolean) {
  c.save();
  c.translate(x, y);
  const bright = aligned ? "#76ffab" : gold;
  const size = r + Math.sin(time * 5) * 3;
  oval(c, 0, 0, size, size, aligned ? "#006a554a" : "#46264642");
  c.strokeStyle = navy;
  c.lineWidth = 13;
  c.stroke();
  c.strokeStyle = white;
  c.lineWidth = 7;
  c.stroke();
  c.beginPath();
  c.arc(0, 0, size, -tau / 4, -tau / 4 + tau * progress);
  c.strokeStyle = bright;
  c.lineWidth = 8;
  c.stroke();
  for (let i = 0; i < 4; i++) {
    fill(c, navy, size + 23, -12, size + 23, 12, size + 4, 0);
    fill(c, bright, size + 21, -8, size + 21, 8, size + 9, 0);
    c.rotate(tau / 4);
  }
  if (showOk && !aligned) {
    oval(c, 0, 0, 49, 49, navy);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "900 48px system-ui";
    c.fillStyle = gold;
    c.fillText("OK", 0, 1);
  } else {
    oval(c, 0, 0, 13, 13, navy);
    oval(c, 0, 0, 9, 9, bright);
  }
  c.restore();
}

function tally(c: Surface, results: boolean[], points: number) {
  c.lineCap = "round";
  stroke(c, navy, 56, 69, 136, 258, 136);
  stroke(c, navy, 56, 1057, 136, 1210, 136);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "900 25px system-ui";
  for (let i = 0; i < 5; i++) {
    const x = 76 + i * 44,
      saved = results[i];
    oval(c, x, 136, 18, 18, saved === undefined ? (results.length === i ? gold : "#30476b") : saved ? "#4af5ba" : "#ff8270");
    if (saved === undefined) {
      c.fillStyle = results.length === i ? navy : white;
      c.fillText(String(i + 1), x, 136);
    } else if (saved) stroke(c, navy, 5, x - 9, 136, x - 2, 142, x + 9, 129);
    else {
      stroke(c, navy, 5, x - 6, 130, x + 6, 142);
      stroke(c, navy, 5, x - 6, 142, x + 6, 130);
    }
  }
  c.fillStyle = gold;
  c.fillText(points + " / 30", 1134, 136);
}

export const keeper: Factory = (match) => {
  const field = stadium();
  const shots: [number, number][] = [
    [339, 367],
    [928, 272],
    [829, 505],
    [274, 244],
    [547, 265],
  ];
  for (let i = shots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shots[i], shots[j]] = [shots[j]!, shots[i]!];
  }
  const results: boolean[] = [];
  let shot = 0,
    points = 0,
    handX = 640,
    handY = 558,
    time = 0,
    elapsed = 0,
    done = false;
  let kicked = false,
    assisted = false,
    resolved = false,
    saved = false;
  const radius = match.easy ? 111 : 60;
  const flight = match.easy ? 1.15 : 0.9;
  const preview = match.easy ? 0.4 : 0.2;
  const response = 1.16;
  const playHint = match.easy ? "Prati krug ili čekaj znak OK!" : "Pomakni rukavice do kruga i obrani udarac!";
  match.hint(playHint);

  function move(x: number, y: number) {
    if (assisted && !resolved) return;
    handX = clamp(x, 127, 1153);
    handY = clamp(y, 179, 579);
  }

  function draw(c: Surface, dt: number) {
    if (done) return;
    c.save();
    c.lineJoin = "round";
    c.lineCap = "round";
    time += dt;
    elapsed += dt;
    const first = shot === 0;
    const delay = (first ? 0.65 : 0) + (match.easy ? 1.45 : 1.03);
    const [tx, ty] = shots[shot]!;
    const distance = Math.hypot(tx - handX, ty - handY);
    const aligned = distance <= radius;
    const flightTime = elapsed - delay;
    const reaction = flightTime - flight;
    const u = clamp(flightTime / flight);
    const depth = u / (2.85 - 1.85 * u);
    const x = 640 + (tx - 640) * depth;
    const y = 451 + (ty - 451) * depth - 375 * u * (1 - u);
    const size = 25 + 51 * depth;
    if (flightTime >= 0 && !kicked) {
      kicked = true;
      match.sound("shoot");
      if (match.easy) match.hint(aligned ? "Drži rukavice na krugu!" : "Sad pritisni OK!");
    }
    if (reaction >= 0 && !resolved) {
      resolved = true;
      saved = aligned;
      results.push(saved);
      if (saved) points += 6;
      match.sound(saved ? "hit" : "miss");
      match.hint(saved ? "Obrana! Bravo!" : "Gol! Dobar pokušaj!");
      if (saved) match.cheer("Save");
      else if (distance < radius + 75) match.cheer("Almost");
    }
    c.drawImage(field, 0, 0);
    player(c, clamp(1 - Math.abs(flightTime - 0.055) * 3.9), clamp(1 + flightTime * 1.6), time);
    posts(c);
    if (!resolved && flightTime >= -preview)
      aim(c, tx, ty, match.easy ? 83 : radius, (flightTime + preview) / (preview + flight), time, aligned, match.easy && kicked);
    if (!resolved) {
      oval(c, x, 477 + depth * 152, size * 1.2, size * 0.29, "#00474248");
      if (u > 0) {
        const tail = 0.8 * depth;
        const tailU = (tail * 2.85) / (1 + tail * 1.85);
        stroke(c, "#ffef9f88", size * 0.72, 640 + (tx - 640) * tail, 451 + (ty - 451) * tail - 375 * tailU * (1 - tailU), x, y);
      }
      ball(c, x, y, size, depth * 8);
    } else if (saved) {
      for (let i = 0; i < 24; i++) {
        const r = 75 + (1 - Math.exp(-reaction * 5)) * (85 + (i % 4) * 28);
        const angle = (i * tau) / 24;
        const cx = handX + r * Math.cos(angle),
          cy = handY + r * Math.sin(angle) + reaction * reaction * 96;
        stroke(c, i % 2 ? white : gold, 6, cx, cy, cx + 12 * Math.cos(angle), cy + 12 * Math.sin(angle));
      }
      ball(c, handX, handY, 67 + 11 * Math.exp(-reaction * 16), 8);
    }
    for (const side of [-1, 1]) glove(c, handX, handY, side, resolved && saved);
    if (resolved && !saved) {
      const t = clamp(reaction / 0.38);
      c.globalAlpha = 1 - t;
      ball(c, x + (tx - 640) * t * 0.65, y + (ty - 360) * t * 0.9, 76 + t * 144, 8 + t * 4);
      c.globalAlpha = 1;
    }
    tally(c, results, points);
    c.restore();
    if (reaction < response) return;
    if (results.length === shots.length) {
      done = true;
      match.report(points, points === 30 ? "Svih pet obrana!" : points ? "Bravo! Obrane " + points / 6 + " / 5" : "Dobar pokušaj!");
      return;
    }
    shot++;
    elapsed = 0;
    kicked = assisted = resolved = saved = false;
    match.hint(playHint);
  }
  return {
    startAim: { x: handX, y: handY },
    draw,
    move,
    down: move,
    up: () => {},
    ok() {
      if (!match.easy || !kicked || resolved || assisted) return;
      move(...shots[shot]!);
      assisted = true;
      match.hint("Drži rukavice na krugu!");
    },
  };
};
