import {
  BoxGeometry,
  CanvasTexture,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  type PerspectiveCamera,
  type Scene,
} from "three";
import { candyArt, keyArt } from "./candyArt";

type Paint = string | CanvasGradient;

function illustration(width: number, height: number, scale = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const c = canvas.getContext("2d")!;
  c.scale(canvas.width / width, canvas.height / height);
  c.lineCap = c.lineJoin = "round";
  let seed = 41;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function path(d: string, fill: Paint, stroke: Paint = "", size = 2) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = size;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  function ellipse(x: number, y: number, rx: number, ry: number, color: Paint, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    c.fill();
  }
  function gradient(y: number, end: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, end);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function halo(x: number, y: number, r: number, color: string, aspect = 1) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.save();
    c.translate(x, y);
    c.scale(1, aspect);
    c.translate(-x, -y);
    ellipse(x, y, r, r, g);
    c.restore();
  }
  function star(x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    path("M0 -1.42 Q.06 -.1 .85 0 Q.06 .09 0 1.42 Q-.06 .09 -.85 0 Q-.06 -.1 0 -1.42", "#fff6c2");
    c.restore();
  }
  function finish(rim = 0, grain = true) {
    if (rim) {
      const edge = document.createElement("canvas");
      edge.width = canvas.width;
      edge.height = canvas.height;
      const ink = edge.getContext("2d")!;
      ink.drawImage(canvas, 0, 0);
      ink.globalCompositeOperation = "source-in";
      ink.fillStyle = "#f1d59d";
      ink.fillRect(0, 0, edge.width, edge.height);
      c.globalCompositeOperation = "destination-over";
      for (let i = 0; i < 8; i++) c.drawImage(edge, Math.cos((i * Math.PI) / 4) * rim, Math.sin((i * Math.PI) / 4) * rim, width, height);
      edge.width = 0;
    }
    if (grain) {
      c.globalCompositeOperation = "source-atop";
      for (let i = 0; i < (width * height) / 72; i++) {
        c.fillStyle = i % 2 ? "#ffeac213" : "#28142614";
        c.fillRect(random() * width, random() * height, 1 + random() * 3, 1 + random() * 2);
      }
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }
  return { c, random, path, ellipse, gradient, halo, star, finish };
}

function table() {
  const { c, random, path, halo, finish } = illustration(768, 512);
  c.fillStyle = "#231521";
  c.fillRect(0, 0, 768, 512);
  for (let i = 0; i < 560; i++) {
    c.save();
    c.translate(0, 512 * random());
    c.scale(1, 0.15 + random());
    path("M0 0 C260 -14 410 14 768 0", "", i % 2 ? "#bd784113" : "#0b061e61", random() * 3);
    c.restore();
  }
  halo(380, 254, 308, "#be663275", 0.84);
  halo(380, 262, 236, "#050317fa", 0.84);
  return finish();
}

function page() {
  const { c, random, path, gradient, ellipse, halo, finish } = illustration(1280, 800);
  c.fillStyle = gradient(0, 800, "#c09358", "#f2da9b", "#fce2ac", "#e1bb79");
  c.fillRect(0, 0, 1280, 800);
  for (const inset of [18, 25]) {
    c.strokeStyle = "#a65c31";
    c.lineWidth = inset === 18 ? 3 : 1;
    c.strokeRect(inset, inset, 1280 - inset * 2, 800 - inset * 2);
  }
  for (const x of [0, 1280]) {
    for (const y of [0, 800]) {
      c.save();
      c.translate(x, y);
      c.scale(x ? -1 : 1, y ? -1 : 1);
      path("M25 25 Q76 36 94 96 Q36 76 25 25 M38 38 L87 87 M25 66 Q40 126 168 120 M66 25 Q126 40 120 168", "", "#a75d37", 3);
      for (let i = 0; i < 5; i++) {
        ellipse(89 + i * 14, 102 + i * 2, 11, 4, "#9f562d", 0.6);
        ellipse(102 + i * 2, 89 + i * 14, 11, 4, "#9f562d", 0.97);
      }
      c.restore();
    }
  }
  const ground = gradient(60, 710, "#152641", "#214351", "#31615b", "#7c8b59");
  for (let i = 0; i < 350; i++) {
    const a = 2 * Math.PI * random();
    ellipse(640 + 474 * Math.cos(a), 342 + 239 * Math.sin(a), 56 + random() * 65, 30 + random() * 65, ground);
  }
  ellipse(640, 342, 538, 279, ground);
  for (let i = 0; i < 1400; i++) {
    const x = random() * 1090 + 95,
      y = random() * 545 + 70;
    ellipse(x, y, 1 + 9 * random(), 1 + 5 * random(), i % 2 ? "#a5cb923a" : "#02254142", random() * 2 - 1);
  }
  halo(910, 325, 213, "#fdb656c9", 0.81);
  const trail = "M284 523 C400 354 660 639 740 478 S575 366 914 286";
  path(trail, "", "#36524d", 103);
  path(trail, "", "#c69761", 82);
  path(trail, "", "#e6bf83", 72);
  for (let i = 0; i < 105; i++) {
    const x = random() * 925 + 160,
      y = random() * 250 + 385;
    ellipse(x, y, 4 + random() * 6, 4, i % 2 ? "#ffe598a9" : "#22353a5e", -0.24);
  }
  for (const x of [160, 1125]) halo(x, 290, 226, "#102833f0", 1.3);
  const fold = c.createLinearGradient(555, 0, 725, 0);
  fold.addColorStop(0, "#38111300");
  fold.addColorStop(0.495, "#30172c99");
  fold.addColorStop(0.5, "#381113ca");
  fold.addColorStop(0.54, "#38111377");
  fold.addColorStop(1, "#38111300");
  c.fillStyle = fold;
  c.fillRect(555, 0, 170, 800);
  return finish();
}

function sky(daylight: boolean) {
  const { c, random, path, ellipse, gradient, halo, star, finish } = illustration(1120, 440, 0.85);
  const dome = "M12 440 L12 196 Q51 97 195 108 Q195 56 303 73 Q408 -55 663 69 Q828 32 868 125 Q1036 85 1102 220 L1102 440 Z";
  const skyColors = daylight ? ["#3b96ba", "#97deea", "#ffe9b0"] : ["#101932", "#233965", "#789faa", "#49757b"];
  path(dome, gradient(0, 430, ...skyColors), "#d1aa68", 5);
  c.save();
  c.clip(new Path2D(dome));
  if (daylight) {
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7;
      ellipse(476 + 76 * Math.cos(a), 121 + 76 * Math.sin(a), 12, 3, "#fff2a1", a);
    }
    for (const [x, y] of [
      [288, 154],
      [674, 115],
      [774, 180],
      [510, 203],
    ] as const) {
      ellipse(x, y, 85, 12, "#fff9e3");
      ellipse(x - 22, y - 11, 44, 21, "#fff9e3");
      ellipse(x + 25, y - 18, 33, 26, "#fff9e3");
    }
  } else
    for (let i = 0; i < 220; i++) {
      const x = random() * 1120,
        y = random() * 280;
      if (i % 11 === 0) star(x, y, 4 + random() * 6);
      else ellipse(x, y, 1.3, 1.3, "#fff8dd");
    }
  halo(476, 121, 174, "#f7efb199");
  ellipse(476, 121, 55, 55, daylight ? "#ffcd48" : "#fff2b0");
  if (!daylight)
    for (let i = 0; i < 23; i++) {
      const a = random() * Math.PI * 2,
        r = 40 * random();
      ellipse(476 + r * Math.cos(a), 121 + r * Math.sin(a), 4 + random() * 9, 5 + random() * 11, "#efcc792a");
    }
  for (let layer = 0; layer < 3; layer++) {
    const color = (daylight ? ["#87bc94", "#58988a", "#357670"] : ["#729da8", "#426880", "#193b53"])[layer]!;
    for (let i = 0; i < 130; i++) {
      const x = random() * 1120;
      const y = 178 + layer * 52 + random() * 86 + 35 * Math.sin(x / 132 + layer);
      const w = 10 + random() * 29;
      c.save();
      c.translate(x, y);
      c.scale(w / 20, 1);
      path(
        "M0 0 L12 50 L6 49 L19 87 L12 86 L27 139 L19 132 L32 185 L32 310 L-30 310 L-29 170 L-18 134 L-27 139 L-13 82 L-20 89 L-6 44 L-11 48 Z",
        color,
      );
      c.restore();
    }
  }
  c.restore();
  return finish(2);
}

function fir() {
  const { c, path, ellipse, gradient, random, finish } = illustration(275, 498);
  path("M131 57 L154 57 L158 454 L192 498 H98 L125 455Z", gradient(30, 490, "#1d2434", "#522f2a"), "#2b2838", 4);
  path("M144 316 L139 451 L119 491 M151 401 L155 469", "", "#a46638", 4);
  for (let i = 5; i >= 0; i--) {
    c.save();
    c.translate(138, 6 + i * 45);
    c.scale(0.34 + 0.128 * i, 0.72 + 0.078 * i);
    path(
      "M0 0 Q-17 68 -111 127 L-91 127 L-124 160 Q-111 166 -68 155 L-80 169 Q-38 169 -13 155 L-18 175 Q39 162 47 142 L44 160 Q80 144 123 161 L102 138 L123 141 Q42 80 0 0Z",
      gradient(25, 168, "#558979", "#235755", "#102d3e"),
      "#1e3944",
      3,
    );
    for (let k = 0; k < 57; k++) {
      const y = 41 + random() * 103,
        x = (random() - 0.5) * y * 1.35;
      ellipse(x, y, 2 + random() * 3, 7 + random() * 5, x > 0 ? "#a5c98760" : "#69a0a64f", x > 0 ? -0.76 : 0.66);
    }
    path("M3 16 Q29 69 102 124 M-18 58 Q-51 99 -86 114 M30 102 l21 20 M66 124 l12 6", "", "#a3c4a0b0", 3);
    c.restore();
  }
  return finish(3);
}

function cottage(sweet: boolean) {
  const { c, path, ellipse, gradient, halo, random, finish } = illustration(438, 405);
  const wood = "#59302c";
  path("M286 43 H339 V182 H286 Z M278 33 H347 V57 H278 Z", "#914235", wood, 4);
  path("M289 78 H334 M294 94 H337 M315 78 V94 M315 56 V71", "", "#da8254", 5);
  path("M42 194 L174 52 L402 209 V405 H42 Z", gradient(138, 400, "#c98646", "#ffe1a0", "#cb8048"), wood, 5);
  path("M280 207 L399 215 V404 H280 Z", "#995136");
  path("M48 211 H402 M47 390 H402 M53 201 V393 M275 193 V392 M388 212 V392 M167 68 L48 220 M161 66 L272 225", "", wood, 13);
  path("M54 227 L100 262 M260 228 L215 269 M66 204 L168 86 L258 207", "", "#af653a", 7);
  path("M160 35 L315 77 L428 231 L284 218 Z", gradient(56, 221, "#ef9861", "#ac4439", "#582530"), wood, 5);
  for (let i = 0; i < 7; i++) {
    c.save();
    c.translate(186 + i * 16.5, 66 + i * 22);
    c.transform(1, 0.22 - i * 0.023, 0.66, 1, 0, 0);
    for (let j = 0; j < 5; j++) {
      c.save();
      c.translate(j * 26, 0);
      path("M0 0 V10 Q12 24 26 10 V0", "", i % 2 ? "#ed995a" : "#7f372b", 3);
      c.restore();
    }
    c.restore();
  }
  path("M9 215 Q80 169 161 18 Q233 151 309 219 L276 222 L162 75 L42 228 Z", "#a84734", wood, 6);
  path("M18 216 Q102 145 161 28 Q228 157 300 216", "", "#ffb35a", 5);
  halo(164, 163, 66, "#ffbd42");
  ellipse(164, 164, 29, 30, wood);
  ellipse(164, 164, 23, 24, "#ffef87");
  path("M164 140 V188 M139 165 H189", "", wood, 4);
  path("M121 397 V294 A46 46 0 0 1 213 294 V397 Z", wood);
  path("M132 398 V294 A35 35 0 0 1 202 294 V398Z", gradient(250, 401, "#ffe696", "#ffc859", "#de6d28"));
  path("M145 397 V302 Q144 282 167 274 V396Z", "#884630", wood, 4);
  ellipse(159, 335, 4, 5, "#ffd869");
  for (const x of [89, 243, 336]) {
    halo(x, 303, 48, "#ffd853cb");
    c.fillStyle = wood;
    c.fillRect(x - 25, 263, 50, 73);
    c.fillStyle = gradient(266, 328, "#fffaaa", "#ffb433");
    c.fillRect(x - 20, 269, 40, 61);
    c.fillStyle = wood;
    c.fillRect(x - 2, 266, 5, 68);
    c.fillRect(x - 23, 294, 46, 5);
    c.fillStyle = "#7e372d";
    c.fillRect(x - 31, 332, 62, 10);
    halo(x, 295, 54, "#ffff9757");
  }
  halo(181, 366, 69, "#ffe57ca9");
  for (const x of [54, 263, 368]) {
    ellipse(x, 386, 48, 29, "#203b38");
    for (let i = 0; i < 65; i++) ellipse(x + random() * 76 - 38, 367 + random() * 34, 4, 7, i % 5 ? "#527340" : "#ffba4b", random() * 3);
  }
  if (sweet) {
    const icing = "#fff8d9",
      jam = "#d73753";
    path("M166 24 L320 69 L423 221 L303 212 Q275 178 166 24Z", gradient(20, 225, "#ffc5b0", "#ed6378", "#a12758"), wood, 6);
    path("M177 29 L319 68 L421 215 Q392 207 384 226 Q371 251 358 221 T319 221 L288 204", "", icing, 17);
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 4; col++) {
        const x = 213 + col * 28 + row * 24,
          y = 57 + row * 37 + col * 5;
        ellipse(x, y, 10, 9, wood);
        ellipse(x, y - 2, 10, 9, ["#fdde43", "#67d9c0", "#fff8d9", "#b457be"][(row + col) % 4]!);
        ellipse(x - 3, y - 5, 3, 2, "#fff");
      }
    path("M15 215 Q75 177 160 24 Q232 157 301 217", "", icing, 24);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      for (const sign of [-1, 1]) ellipse(160 + sign * 142 * t, 24 + 235 * t - 46 * t * t, 8, 9, i % 2 ? jam : "#4bc79c");
    }
    path("M48 222 H279 M50 240 V376 M277 233 V370 M392 230 V380 M121 390 V295 A45 45 0 0 1 211 295 V389", "", icing, 15);
    c.setLineDash([12, 12]);
    path("M50 240 V376 M277 233 V370 M392 230 V380 M121 390 V295 A45 45 0 0 1 211 295 V389", "", jam, 15);
    c.setLineDash([]);
    path("M164 194 C143 178 112 155 139 137 Q152 129 164 145 Q175 127 191 139 Q218 159 164 194", jam, icing, 7);
    for (const x of [89, 243, 336]) path("M" + (x - 28) + " 263 h56", "", icing, 10);
    for (let i = 0; i < 13; i++) {
      const x = 18 + 33 * i;
      if (x > 119 && x < 213) continue;
      ellipse(x, 381, 16, 19, ["#ed4c55", "#ffd653", "#ac65da", "#49bca1"][i % 4]!);
      ellipse(x - 4, 373, 6, 3, "#fffad3", -0.7);
    }
  }
  return finish(4);
}

function sibling(name: "ivica" | "marica") {
  const { c, path, ellipse, gradient, halo, finish } = illustration(236, 435);
  const ink = "#482625",
    skin = "#ffcd92",
    cream = "#ffedc8";
  function child(girl: boolean) {
    c.save();
    if (girl) {
      c.translate(18, 61);
      c.scale(0.88, 0.86);
    } else c.translate(5, 2);
    const hair = gradient(10, 166, "#aa5729", "#60331f", "#442220");
    const fabric = girl ? gradient(191, 342, "#e84a38", "#a22336") : gradient(204, 348, "#3e795f", "#183d39");
    for (const x of [75, 144]) {
      c.fillStyle = skin;
      c.fillRect(x - 13, 320, 29, 81);
      c.fillStyle = cream;
      c.fillRect(x - 14, 367, 32, 31);
      c.save();
      c.translate(x, 388);
      path("M-18 -9 L15 -9 Q15 5 35 9 Q51 18 42 36 H-20 Z", "#6e3925", ink, 5);
      path("M-19 31 H41 M-15 -1 H14", "", ink, 6);
      path("M16 13 Q24 10 34 19", "", "#cc8653", 4);
      c.restore();
    }
    path("M50 195 Q18 211 11 288 L42 294 L79 219 M148 183 Q186 189 200 258 L171 271 L130 229", girl ? "#bb2934" : "#eca637", ink, 5);
    ellipse(24, 299, 17, 20, ink);
    ellipse(24, 298, 14, 17, skin);
    ellipse(190, 272, 18, 19, ink);
    ellipse(190, 271, 15, 16, skin);
    path("M47 196 Q108 162 160 194 L166 275 H45 Z", girl ? "#db3538" : "#efa62e", ink, 5);
    if (girl) {
      path("M46 239 Q40 287 8 341 Q97 376 203 338 Q170 300 162 238 Z", fabric, ink, 6);
      path("M69 209 H145 L149 250 Q160 302 174 320 Q122 345 54 323 Q77 293 69 209Z", cream, "#aa5033", 4);
      path("M71 246 H147 M70 316 Q123 329 162 314", "", "#e59663", 4);
      path("M61 183 Q72 239 108 200 Q154 233 156 182 Z", cream, ink, 3);
    } else {
      path("M61 188 L81 187 L93 232 H144 L135 184 L153 188 L167 237 L172 353 H122 L105 302 L98 352 H38 L46 252 L66 238 Z", fabric, ink, 5);
      path("M50 339 H94 M126 340 H166 M89 260 V282 Q121 297 144 281 V260 Z", "", "#81a56c", 4);
      for (const x of [82, 155]) ellipse(x, 242, 6, 6, "#ffce5b");
    }
    ellipse(110, 105, 90, 90, ink);
    ellipse(110, 105, 86, 86, hair);
    if (girl)
      for (const x of [41, 186]) {
        for (let i = 0; i < 5; i++) {
          const y = 137 + i * 17;
          ellipse(x, y, 19 - i, 21, ink);
          ellipse(x - 2, y - 2, 16 - i, 18, "#713622");
          ellipse(x - 7, y - 7, 5, 12, "#aa5832", i % 2 ? 0.67 : -0.67);
        }
        c.save();
        c.translate(x, 215);
        path("M0 0 Q-36 -30 -19 11 L-1 6 Q12 25 24 9 L17 -12 Z", "#ec3f37", ink, 3);
        c.restore();
      }
    ellipse(127, 114, 75, 77, ink);
    ellipse(127, 113, 71, 73, gradient(53, 186, "#e59453", skin, "#ffda9d"));
    ellipse(57, 133, 19, 19, ink);
    ellipse(58, 132, 17, 16, skin);
    path(
      girl
        ? "M42 130 Q4 27 97 14 Q193 0 206 103 Q160 93 146 55 Q130 99 42 130Z"
        : "M45 142 Q17 132 27 90 L10 95 Q13 62 41 45 L26 33 Q50 21 82 24 L69 7 Q114 0 139 24 Q192 11 212 64 L193 55 Q210 74 203 94 Q173 93 152 67 Q146 89 101 97 L111 73 Q78 91 45 142Z",
      hair,
      ink,
      5,
    );
    path("M45 73 Q56 42 98 36 M51 87 Q67 60 79 58 M163 39 Q178 48 183 59", "", "#d6823d", 5);
    halo(102, 146, 23, "#f76e50db", 0.61);
    halo(184, 143, 17, "#f76e50cc", 0.64);
    for (const x of [119, 178]) {
      ellipse(x, 119, 8, 12, "#382226");
      ellipse(x + 2, 114, 3, 4, "#fff");
      c.save();
      c.translate(x, 98);
      path("M-10 2 Q-4 -5 5 0", "", ink, 3);
      c.restore();
    }
    path("M139 151 Q153 162 166 149 M152 129 L156 135 L151 137", "", ink, 3.8);
    c.restore();
  }
  child(name === "marica");
  return finish(4);
}

function undergrowth() {
  const { path, c, random, ellipse, finish } = illustration(350, 118);
  for (let i = 0; i < 62; i++) {
    const x = 17 + random() * 316;
    const h = (33 + random() * 58) * Math.sin((Math.PI * x) / 350) + 12;
    c.save();
    c.translate(x, 118);
    c.rotate((random() - 0.5) * 0.81);
    c.scale(0.77, h / 100);
    path("M0 0 Q-41 -41 0 -99 Q45 -56 0 0Z", i % 2 ? "#286153" : "#133c40", "#153b47", 3);
    path("M0 0 L1 -85", "", "#88af71", 3);
    c.restore();
  }
  for (let i = 0; i < 15; i++) {
    const x = random() * 274 + 40,
      y = 55 + random() * 52;
    ellipse(x, y, 7, 7, "#da5b3e");
    ellipse(x - 2, y - 3, 3, 2, "#f9c459");
  }
  return finish(3);
}

function adult(witch: boolean) {
  const { path, ellipse, gradient, halo, star, finish } = illustration(360, 510, 0.85);
  const ink = "#462633",
    skin = "#ffcc94",
    hair = witch ? "#e6e2d3" : "#7e4129";
  const cloth = witch ? gradient(195, 472, "#925596", "#633c86", "#312456") : gradient(210, 431, "#819b66", "#184e49");
  for (const x of [133, 227]) {
    ellipse(x, 482, 46, 22, "#562d21");
    path("M" + (x - 28) + " 368h56v111h-56Z", "#6d4834", ink, 5);
  }
  path(
    "M117 245 Q81 249 43 198 L18 225 Q54 318 109 316 M235 243 Q273 250 314 194 L345 221 Q310 307 252 317",
    witch ? cloth : "#f1daaf",
    ink,
    6,
  );
  for (const x of [28, 332]) {
    ellipse(x, 193, 23, 29, ink);
    ellipse(x, 193, 19, 25, skin);
    ellipse(x + (x < 180 ? 18 : -18), 190, 10, 16, skin);
  }
  path(
    witch
      ? "M108 253 Q187 214 252 252 L238 331 Q274 438 324 455 Q234 508 42 457 Q98 391 114 335Z"
      : "M99 247 Q187 207 258 252 L266 398 Q210 425 89 399Z",
    cloth,
    ink,
    6,
  );
  if (witch) {
    for (const [x, y] of [
      [121, 381],
      [187, 413],
      [231, 378],
      [99, 442],
      [243, 441],
    ] as const)
      star(x, y, 13);
    path("M99 247 L178 298 L262 245 L213 318 L176 301 L140 318Z", "#f6d69d", ink, 4);
    ellipse(177, 303, 16, 14, "#ee9041");
  } else {
    path("M89 360 Q174 373 267 360 L264 390 Q169 402 92 390Z", "#542d29", ink, 4);
    path("M159 366 H202 V393 H159Z", "", "#e7b750", 7);
    for (const y of [311, 337]) ellipse(178, y, 7, 7, "#ffcb64");
  }
  const cy = witch ? 187 : 144;
  ellipse(180, cy, 95, 101, ink);
  ellipse(180, cy, 90, 96, hair);
  if (witch) for (const x of [100, 251]) for (let i = 0; i < 4; i++) ellipse(x + Math.sin(i * 2) * 8, 152 + 24 * i, 28, 30, hair);
  ellipse(172, cy + 18, 75, 77, ink);
  ellipse(172, cy + 18, 71, 73, skin);
  if (witch) {
    path("M89 140 Q140 112 158 151 Q202 118 250 165 L246 99 H111Z", hair);
    path("M116 126 Q139 75 174 101 Q208 84 232 130 Q196 144 174 122 Q153 141 116 126Z", "#fcf3dd");
    for (const x of [123, 186]) {
      ellipse(x, 200, 30, 27, ink);
      ellipse(x, 200, 26, 23, "#ffe7ba");
    }
    path("M148 198 H161 M213 198 L249 185", "", ink, 4);
  } else {
    path("M91 154 Q54 67 95 59 L87 29 L120 39 Q168 -11 249 52 Q308 79 246 167 L220 106 Q150 134 125 86Z", hair, ink, 5);
    path("M96 165 Q135 198 162 188 Q198 210 246 157 Q254 269 171 281 Q95 268 96 165Z", hair, ink, 5);
    path("M113 72 Q134 44 179 40 M196 43 Q221 45 235 62 M214 224 L195 242", "", "#c57743", 5);
  }
  for (const x of [121, 183]) {
    ellipse(x, cy + 10, 7, 10, ink);
    ellipse(x + 1, cy + 6, 3, 3, "#fff");
    halo(x + 2, cy + 31, 18, "#ea6d58da", 0.56);
  }
  ellipse(149, cy + 30, 14, 10, "#ed955e");
  path("M136 " + (cy + 47) + " q19 17 42 0", "", witch ? ink : "#ffe1ba", 5);
  return finish(4);
}

function witchHat() {
  const { path, star, gradient, finish } = illustration(360, 174, 0.85);
  path("M83 115 Q139 -30 259 27 L207 42 L277 118 Q356 168 174 158 Q12 161 83 115Z", gradient(20, 165, "#9662a0", "#533072"), "#462633", 6);
  path("M101 92 Q188 102 253 83 L271 110 Q150 136 89 113Z", "#dc754e", "#462633", 4);
  star(170, 108, 20);
  path("M48 143 Q158 123 310 142", "", "#b488b8", 4);
  return finish(4);
}

function stepmother() {
  const { path, ellipse, gradient, halo, finish } = illustration(214, 310);
  const ink = "#522937";
  const berry = gradient(139, 292, "#b24d49", "#7d2f47", "#45213d");
  const ochre = gradient(8, 118, "#ffda79", "#ca692d");
  for (const x of [70, 134]) ellipse(x, 296, 24, 10, "#462537");
  path("M75 132 Q31 140 16 210 L42 214 L76 173 M138 132 Q180 128 198 201 L174 209 L130 177", berry, ink, 4);
  for (const x of [27, 185]) ellipse(x, 209, 12, 14, "#ffc991");
  path("M58 132 Q107 110 155 139 L142 196 Q171 233 187 283 Q110 309 25 280 Q39 235 67 193Z", berry, ink, 4);
  path("M64 189 H145 L164 265 Q116 290 50 263Z", "#ffedc5", "#673434", 3);
  path("M57 253 Q108 276 157 254 M64 189 H145", "", "#c0634a", 5);
  path("M49 138 Q105 100 163 136 L135 173 L103 152 L78 173Z", ochre, ink, 3);
  ellipse(103, 154, 9, 9, "#54273d");
  ellipse(103, 152, 6, 6, "#55c8bc");
  path("M39 98 Q8 2 110 7 Q190 6 172 97 L204 129 Q186 139 156 125 L162 153 L135 134Z", ochre, ink, 4);
  path("M39 54 Q78 -11 150 40 Q182 79 147 117 L50 110Z", "#773737", ink, 4);
  ellipse(95, 85, 51, 52, ink);
  ellipse(95, 85, 48, 49, "#ffcf97");
  path("M39 72 Q44 29 99 30 Q159 38 151 94 Q117 86 103 51 Q83 73 39 72Z", "#73382b", ink, 3);
  path("M48 54 Q90 12 135 51 M60 57 Q79 53 89 42", "", "#b66535", 4);
  for (const x of [64, 101]) {
    path("M" + (x - 7) + " 75 q7 -5 14 0", "", ink, 3);
    ellipse(x, 88, 4.5, 6, ink);
    ellipse(x + 1, 86, 1.7, 2, "#fff");
    halo(x + 2, 103, 14, "#ed8055", 0.6);
  }
  path("M80 96 L76 100 L82 101 M76 112 Q84 117 94 111", "", ink, 2.4);
  return finish(3);
}

function loaf() {
  const { path, ellipse, gradient, finish } = illustration(132, 82);
  path("M8 53 Q5 19 53 10 Q101 1 124 40 Q140 76 74 75 Q15 78 8 53Z", gradient(9, 70, "#ffdf85", "#e08a31", "#a54925"), "#713921", 4);
  for (const x of [33, 59, 85]) {
    ellipse(x + 2, 29, 6, 16, "#ae5627", -0.52);
    ellipse(x, 29, 4, 14, "#fff2bd", -0.52);
  }
  path("M18 51 Q28 66 64 66", "", "#f2ae45", 4);
  return finish(2);
}

function woodpile() {
  const { ellipse, path, gradient, finish } = illustration(200, 125);
  for (const [x, y] of [
    [43, 91],
    [107, 91],
    [75, 41],
  ] as const) {
    path(`M${x} ${y - 28} l53 -8 q43 17 10 56 l-63 9Z`, gradient(y - 30, y + 22, "#ce8252", "#904932", "#502928"), "#42252d", 4);
    path(`M${x + 24} ${y - 18} l34 -5 M${x + 31} ${y - 7} l39 -5`, "", "#f1a652", 3);
    for (const r of [30, 26, 19, 15, 7]) ellipse(x, y, r, r, r === 30 ? "#52282b" : r % 2 ? "#c97537" : "#ffd785");
  }
  return finish(2);
}

function axe() {
  const { path, gradient, finish } = illustration(144, 158);
  path("M13 131 Q48 58 100 21 L112 32 Q61 77 30 147 Q6 152 13 131Z", "#b76631", "#4b2831", 5);
  path("M24 128 Q58 65 96 36", "", "#f4b65d", 4);
  path("M56 19 L80 6 L137 45 Q128 78 92 81 L82 51Z", gradient(12, 82, "#faf5cf", "#8bbac3", "#526781"), "#412831", 5);
  path("M94 69 Q118 64 128 44", "", "#fffcea", 6);
  return finish(3);
}

function lantern() {
  const { path, ellipse, gradient, star, finish } = illustration(102, 150);
  const ink = "#502935";
  path("M27 52 C7 -6 92 -6 75 52", "", ink, 7);
  path("M15 54 Q51 8 87 54 L75 126 H26Z", gradient(50, 121, "#ff8818", "#ffed69", "#f88d0e"), ink, 6);
  ellipse(51, 92, 18, 29, "#fffec7");
  path("M10 56 H92 M19 125 H83 L91 139 H11Z", "#b8632e", ink, 8);
  path("M27 132 H76 M36 62 L42 117 M67 62 L61 117", "", "#ffdd76", 4);
  star(51, 89, 18);
  return finish(2);
}

function windowsill() {
  const { path, c, ellipse, gradient, halo, star, finish } = illustration(346, 256);
  const ink = "#502a28";
  path("M63 226 V111 A110 103 0 0 1 283 111 V226Z", gradient(10, 218, "#96432f", "#e89f50"), ink, 6);
  path("M80 222 V110 A93 86 0 0 1 266 110 V222Z", gradient(38, 204, "#173355", "#2f6d79", "#16404f"), ink, 5);
  for (const x of [112, 134, 204, 238]) star(x, x === 134 ? 66 : 92, 6);
  path("M173 21 V215 M78 122 H270", "", ink, 16);
  path("M173 25 V215 M78 120 H270", "", "#d79b5a", 8);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(173, 0);
    c.scale(side, 1);
    path("M108 104 L160 85 V211 L108 224Z", "#a84232", ink, 5);
    path("M115 111 L152 98 M115 201 L152 191 M114 114 L151 187", "", "#ffaf5d", 5);
    c.restore();
  }
  path("M26 208 H320 L306 241 H40Z", gradient(204, 244, "#fbd687", "#d4783c", "#973e24"), ink, 6);
  for (let i = 0; i < 5; i++) {
    const x = 67 + 53 * i;
    halo(x, 191, 44, "#ffc54c");
    ellipse(x, 201, 23, 15, "#5a4352");
    ellipse(x, 198, 21, 14, "#b7dcea");
    ellipse(x - 2, 194, 18, 11, "#fffef1");
    star(x + 9, 176 - (i % 2) * 12, 11);
  }
  return finish(3);
}

function songbird(white = false) {
  const { path, ellipse, gradient, finish } = illustration(155, 132);
  const feather = white ? "#cee7e7" : "#915236";
  path("M43 69 L147 46 L121 73 L148 84 L91 97Z", feather, "#522f2b", 4);
  path(
    "M33 59 Q46 2 88 18 Q106 22 107 64 Q151 106 81 114 Q27 118 33 59Z",
    white ? gradient(30, 108, "#fffdec", "#ffffff", "#c5e0e9") : gradient(30, 108, "#7d432c", "#e5833d", "#ffd987"),
    "#522f2b",
    4,
  );
  path("M45 39 L7 57 L43 64Z", "#ffa83a", "#684038", 3);
  ellipse(58, 54, 10, 11, "#1c2432");
  ellipse(55, 51, 3, 4, "#fff");
  path("M69 68 Q100 50 131 88 Q73 102 69 68Z", feather, "#522f2b", 3);
  path("M81 70 L103 80 M51 111 l-7 12 M84 110 l-4 14", "", "#e5af6a", 5);
  return finish(3);
}

function lollipop(color: string, motif: string) {
  const { c, path, ellipse, gradient, finish } = illustration(152, 286, 0.84);
  path("M75 122 V284", "", "#783329", 19);
  path("M75 122 V284", "", "#fffdd9", 13);
  ellipse(76, 80, 70, 71, "#6e3042");
  ellipse(76, 80, 66, 67, "#fff6d8");
  ellipse(76, 80, 61, 62, color);
  ellipse(76, 80, 61, 62, gradient(19, 142, "#fffcf355", "#53192f00", "#53192f44"));
  c.save();
  c.translate(76, 80);
  path(motif, "#fff6d8", "#693442", 4);
  c.restore();
  ellipse(47, 37, 19, 6, "#ffffffda", -0.63);
  path("M75 172 Q24 127 21 198 L74 181 Q139 219 126 163Z", "#5acaae", "#1d6b66", 5);
  return finish(3);
}

function cage() {
  const { c, path, ellipse, gradient, finish } = illustration(305, 420);
  const iron = gradient(0, 387, "#967d87", "#5c5268", "#6b4952");
  path(
    "M28 393 V135 A125 119 0 0 1 277 135 V393 M89 394 V122 Q96 17 153 17 Q222 32 220 122 V393 M20 118 H286 M17 383 H291 M16 403 H290",
    "",
    "#362c40",
    19,
  );
  path(
    "M28 393 V135 A125 119 0 0 1 277 135 V393 M89 394 V122 Q96 17 153 17 Q222 32 220 122 V393 M20 118 H286 M17 383 H291 M16 403 H290",
    "",
    iron,
    12,
  );
  for (const x of [28, 89, 220, 277]) for (const y of [118, 383]) ellipse(x, y, 8, 8, "#dfa45e");
  for (const [i, [color, motif]] of keyArt.entries()) {
    const x = 65 + 87 * i;
    path(`M${x - 18} 325 v-19 a18 21 0 0 1 36 0 v19`, "", "#51303a", 16);
    path(`M${x - 18} 325 v-19 a18 21 0 0 1 36 0 v19`, "", "#ffdd72", 8);
    path(`M${x - 34} 312 h68 v65 h-68Z`, gradient(312, 377, "#fff392", "#ffb729"), "#70452b", 5);
    c.save();
    c.translate(x, 345);
    c.scale(0.65, 0.65);
    path(motif, color, "#713322", 5);
    c.restore();
    ellipse(x, 340, 6, 6, "#342339");
    path(`M${x} 345 V353`, "", "#342339", 6);
  }
  return finish(3);
}

function key(color: string, motif: string) {
  const { c, path, star, finish } = illustration(114, 173);
  for (const [ink, width] of [
    ["#8f4d28", 24],
    ["#ffbe27", 16],
    ["#ffef84", 7],
  ] as const) {
    path("M56 77 V155 H86 M56 124 H77", "", ink, width);
  }
  c.save();
  c.translate(56, 58);
  path(motif, "", "#713322", 19);
  path(motif, color, "#ffcd45", 12);
  c.restore();
  star(80, 36, 11);
  return finish(3);
}

function bone() {
  const { path, finish } = illustration(157, 85);
  path("M38 43 L104 24 C99 -4 142 -1 134 24 C160 24 154 66 122 49 L55 67 C55 91 13 83 21 63 C-8 61 10 20 38 43Z", "#fff8d5", "#663b33", 5);
  path("M47 61 L120 42", "", "#dbb67d", 5);
  return finish(3);
}

function oven(closed: boolean) {
  const { path, ellipse, gradient, finish } = illustration(240, 232);
  const ink = "#552837";
  path("M155 79 V24 H212 V126 M144 12 H223 V41 H144Z", "#964034", ink, 5);
  path("M11 211 V134 A109 101 0 0 1 229 134 V211Z", gradient(30, 204, "#fbb464", "#e76640", "#8a3837"), ink, 6);
  path("M42 217 V139 A78 71 0 0 1 198 139 V217Z", "#422637", ink, 6);
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI * i) / 8;
    path(`M${120 + 77 * Math.cos(a)} ${137 - 67 * Math.sin(a)} l${31 * Math.cos(a)} ${-34 * Math.sin(a)}`, "", "#ffce8f", 5);
  }
  path("M8 217 H232 M10 172 H39 M201 172 H230", "", ink, 12);
  if (closed) {
    path("M50 209 V141 A70 65 0 0 1 190 141 V209Z", gradient(77, 211, "#738391", "#343750", "#1e2a41"), "#be8961", 5);
    for (const x of [62, 178]) for (const y of [134, 193]) ellipse(x, y, 5, 5, "#fdd175");
    path("M88 127 H153 M88 147 H153 M103 180 H137", "", ink, 10);
    path("M102 179 H137", "", "#ffbf45", 6);
  } else {
    path(
      "M120 210 Q28 211 78 132 Q81 161 97 158 Q87 112 131 93 Q124 117 143 154 Q159 155 160 128 Q220 211 120 210Z",
      gradient(99, 203, "#ff9640", "#e74727"),
      "#ab4238",
      3,
    );
    path("M110 209 Q81 190 105 170 L116 185 Q134 171 128 142 Q167 201 138 209Z", "#ffec85");
  }
  return finish(3);
}

function swan() {
  const { path, ellipse, gradient, halo, finish } = illustration(520, 405);
  const line = "#684846";
  path(
    "M14 197 Q59 249 158 235 Q265 225 307 248 C370 258 222 3 385 9 Q436 9 446 63 Q448 110 395 103 C285 85 585 390 251 390 Q48 391 14 197Z",
    gradient(0, 392, "#fffcde", "#fffef1", "#c3e3ed"),
    line,
    5,
  );
  path("M439 49 Q490 80 506 103 Q452 114 421 86Z", "#fa8a30", line, 5);
  path("M448 59 Q451 82 432 96 L403 65 Q402 41 445 43Z", "#332739");
  path("M464 95 L494 101 M322 127 Q316 174 348 221 Q360 242 352 259", "", "#9bc5cf", 4);
  ellipse(404, 57, 14, 14, "#322234");
  ellipse(408, 52, 5, 5, "#fff");
  halo(384, 78, 20, "#ef9278", 0.54);
  path(
    "M316 298 Q292 249 218 267 Q138 296 72 259 Q79 290 119 296 Q122 322 154 323 Q183 371 268 340 Q313 334 316 298Z",
    "#fffced",
    "#87b8c2",
    5,
  );
  path("M120 295 Q163 305 192 287 M153 322 Q183 326 227 302", "", "#b1d1cb", 5);
  return finish(4);
}

function river() {
  const { path, ellipse, gradient, random, finish } = illustration(930, 342, 0.78);
  path(
    "M41 204 C146 106 230 179 340 91 S554 0 744 68 Q909 104 920 182 Q901 235 756 243 Q595 350 470 316 Q351 272 203 312 Q-82 338 41 204Z",
    gradient(10, 348, "#366e8f", "#51bec7", "#2b829d"),
    "#97d8d1",
    8,
  );
  for (let i = 0; i < 93; i++) {
    const x = 124 + random() * 605,
      y = 142 + random() * 102;
    ellipse(x, y, random() * 36 + 7, 2 + random() * 3, i % 2 ? "#1c738b" : "#b9eee8");
  }
  for (const x of [146, 223, 732, 800]) {
    const y = x < 300 ? 268 : 139;
    ellipse(x, y, 44, 21, "#2b7351");
    ellipse(x + 4, y - 8, 43, 19, "#71bd6d");
    for (let i = -1; i <= 1; i++) ellipse(x + i * 12, y - 23, 9, 23, "#ffbad1", i * 0.55);
    ellipse(x, y - 13, 12, 8, "#ffe87f");
  }
  return finish();
}

export function createBook(
  scene: Scene,
  camera: PerspectiveCamera,
): (dt: number, progress: number, chapter: number, passage?: number) => void {
  camera.fov = 30;
  camera.updateProjectionMatrix();

  const sweep = new PlaneGeometry(42, 28, 1, 24);
  const surface = sweep.getAttribute("position");
  for (let i = 0; i < surface.count; i++) {
    const rise = Math.max(0, surface.getY(i) - 5);
    surface.setZ(i, rise ** 2 * 0.1 + Math.max(0, rise - 5) ** 2 * 1.65);
  }
  const wood = new Mesh(sweep, new MeshBasicMaterial({ map: table() }));
  wood.position.y = -0.44;
  wood.rotation.x = -Math.PI / 2;
  scene.add(wood);
  const binding = new Mesh(
    new BoxGeometry(13.45, 0.18, 8.48),
    [0x741d21, 0x741d21, 0xae3533, 0x551221, 0x771623, 0x631427].map((color) => new MeshBasicMaterial({ color })),
  );
  binding.position.y = -0.34;
  scene.add(binding);

  function pageHeight(x: number) {
    return 0.08 + 0.19 * Math.sin((Math.abs(x) * Math.PI) / 6.4) - 0.08 * Math.exp(-7 * Math.abs(x));
  }
  const pages = new PlaneGeometry(12.8, 8, 64, 1);
  pages.rotateX(-Math.PI / 2);
  const vertices = pages.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) vertices.setY(i, pageHeight(vertices.getX(i)));
  scene.add(new Mesh(pages, new MeshBasicMaterial({ map: page() })));

  const paper = illustration(16, 64);
  paper.c.fillStyle = paper.gradient(0, 64, "#fbdf9c", "#dbad74", "#ab7049");
  paper.c.fillRect(0, 0, 16, 64);
  for (let i = 0; i < 64; i += 4) {
    paper.c.fillStyle = i % 8 ? "#fde6be8f" : "#52263774";
    paper.c.fillRect(0, i, 16, 1);
  }
  const edges = new MeshBasicMaterial({ map: paper.finish(), side: DoubleSide });
  const edgeGeometry = new PlaneGeometry(12.8, 1, 64, 1);
  const edgeVertices = edgeGeometry.getAttribute("position");
  for (let i = 0; i < edgeVertices.count; i++) edgeVertices.setY(i, edgeVertices.getY(i) > 0 ? pageHeight(edgeVertices.getX(i)) : -0.25);
  for (const sign of [-1, 1]) {
    const front = new Mesh(edgeGeometry, edges);
    front.position.z = sign * 4;
    const side = new Mesh(new PlaneGeometry(8, 0.33), edges);
    side.rotation.y = Math.PI / 2;
    side.position.set(sign * 6.4, -0.085, 0);
    scene.add(front, side);
  }

  const shade = illustration(128, 64);
  shade.halo(64, 32, 63, "#100e23ef", 0.5);
  const shadowMaterial = new MeshBasicMaterial({ map: shade.finish(0, false), transparent: true, depthWrite: false });
  const card = new PlaneGeometry(1, 1);
  card.translate(0, 0.5, 0);
  const flat = new PlaneGeometry(1, 1);
  const materials = new Map<CanvasTexture, MeshBasicMaterial>();
  function cutout(map: CanvasTexture, width: number, height: number) {
    let material = materials.get(map);
    if (!material) {
      material = new MeshBasicMaterial({ map, alphaTest: 0.47, side: DoubleSide });
      materials.set(map, material);
    }
    const piece = new Mesh(card, material);
    piece.scale.set(width, height, 1);
    scene.add(piece);
    return piece;
  }
  const anchor = new Vector3();
  const pivot = new Vector3();
  // Match a prop's grip to the hand, including while its paper figure folds up.
  function pin(owner: Mesh, prop: Mesh | Sprite, x: number, y: number, gripX: number, gripY: number, angle: number, depth = 0.035) {
    prop.rotation.set(owner.rotation.x, 0, angle);
    anchor.set(x, y, depth).applyEuler(owner.rotation);
    pivot.set(gripX, gripY, 0).applyEuler(prop.rotation);
    prop.position.copy(owner.position).add(anchor).sub(pivot);
  }
  const cutouts: {
    piece: Mesh;
    shade: Mesh;
    delay: number;
    height: number;
    fixed: boolean;
    x: number;
    y: number;
    z: number;
    rising: boolean;
  }[] = [];
  function stand(map: CanvasTexture, x: number, z: number, width: number, height: number, delay = 0.28, fixed = false) {
    const piece = cutout(map, width, height);
    const shade = new Mesh(flat, shadowMaterial);
    shade.scale.set(width * 1.35, width * 0.47, 1);
    shade.rotation.x = -Math.PI / 2;
    scene.add(shade);
    const actor = {
      piece,
      shade,
      delay,
      height,
      fixed,
      rising: false,
      x,
      z,
      y: 0,
      show(left = x, depth = z, lift = 0, mirror = false) {
        actor.x = left;
        actor.z = depth;
        actor.y = lift;
        piece.visible = true;
        piece.scale.x = mirror ? -width : width;
        shade.visible = lift === 0;
      },
    };
    cutouts.push(actor);
    return actor;
  }
  const night = stand(sky(false), 0, -3.45, 12.8, 4.92, 0);
  const day = stand(sky(true), 0, -3.45, 12.8, 4.92, 0);
  const pine = fir();
  stand(pine, -3.28, -2.62, 2.1, 3.8, 0.07, true);
  stand(pine, 4.36, -2.63, 2.19, 4.19, 0.07, true);
  stand(pine, -4.58, -1.92, 2.89, 5, 0.11, true);
  stand(pine, -1.96, -1.94, 1.53, 2.8, 0.12, true);
  stand(pine, 5.08, -1.14, 2.35, 4.48, 0.13, true);
  stand(pine, -5.37, 0.14, 2.03, 3.93, 0.19, true);
  stand(pine, 4.87, 0.64, 1.76, 3.27, 0.23, true);
  const canopy = stand(pine, 2.52, -2.17, 2.42, 4.5, 0.09);
  const sapling = stand(pine, 1.08, -1.8, 1.6, 3.2, 0.15);
  const leaves = undergrowth();
  stand(leaves, -1.34, -1.13, 3.4, 1.15, 0.28, true);
  stand(leaves, -4.96, 1.43, 2.34, 0.83, 0.31, true);
  stand(leaves, 4.32, 1.69, 2.81, 0.94, 0.33, true);
  const bush = stand(leaves, 2.03, -1, 3.5, 1.14, 0.25);
  const home = stand(cottage(false), 2.69, -1.05, 4.29, 3.97, 0.18);
  const father = stand(adult(false), -0.47, 0.18, 2.4, 3.47, 0.26);
  const mother = stand(stepmother(), 1.44, 0.66, 2.14, 3.16);
  const bread = cutout(loaf(), 0.99, 0.62);
  const logs = stand(woodpile(), 3.21, 0.06, 2.28, 1.42);
  const hatchet = cutout(axe(), 1.37, 1.5);
  const lamp = cutout(lantern(), 0.86, 1.27);
  const windowFrame = stand(windowsill(), 2.54, 1.68, 4.14, 3.06, 0.34);
  const boy = stand(sibling("ivica"), -3.85, 1.48, 1.41, 2.59, 0.34);
  const girl = stand(sibling("marica"), -2.36, 1.48, 1.41, 2.59, 0.34);
  const sparrow = songbird();
  const birds = [
    stand(sparrow, 0.45, 1.53, 1.23, 1.05, 0.29),
    stand(sparrow, 2.9, 0.63, 1.42, 1.24, 0.24),
    stand(sparrow, 1.83, 1.88, 0.94, 0.84, 0.32),
  ];
  const guide = stand(songbird(true), -0.8, 0.19, 1.31, 1.12);
  const gingerbread = stand(cottage(true), 2.23, -1.25, 4.9, 4.54, 0.18);
  const sweets = [
    stand(lollipop(...candyArt[0]), 3.99, 0.89, 1.12, 2.12, 0.29),
    stand(lollipop(...candyArt[1]), -4.46, 0.32, 1.12, 2.14, 0.25),
    stand(lollipop(...candyArt[2]), -0.29, 0.17, 1.2, 2.26, 0.27),
  ];
  const witch = stand(adult(true), 2.63, 0.88, 2.63, 3.74, 0.32);
  const hat = cutout(witchHat(), 2.63, 1.28);
  const bars = stand(cage(), -2.82, 0.75, 2.53, 3.54, 0.31);
  const trick = cutout(bone(), 1.42, 0.77);
  const stove = stand(oven(false), 3.12, 0.97, 2.69, 2.6);
  const shut = stand(oven(true), 3.12, 0.97, 2.69, 2.6);
  const keys = keyArt.map(([color, motif], i) => stand(key(color, motif), -1.19 + 0.68 * i, 1.69, 0.68, 1.04, 0.35));
  const boat = stand(swan(), 0, 0.9, 4.89, 3.81, 0.32);
  const waterGeometry = new PlaneGeometry(9.3, 4, 56, 1);
  waterGeometry.rotateX(-Math.PI / 2);
  const bank = waterGeometry.getAttribute("position");
  for (let i = 0; i < bank.count; i++) bank.setY(i, pageHeight(bank.getX(i)) + 0.018);
  const water = new Mesh(waterGeometry, new MeshBasicMaterial({ map: river(), alphaTest: 0.5 }));
  water.position.z = 0.83;
  scene.add(water);

  const pebble = illustration(64, 52);
  pebble.ellipse(32, 32, 28, 16, "#71695e");
  pebble.ellipse(32, 28, 26, 17, "#d4dfe2");
  pebble.ellipse(30, 24, 20, 13, "#fffdf1");
  pebble.star(47, 12, 8);
  const stone = new SpriteMaterial({ map: pebble.finish(), depthWrite: false });
  const crust = illustration(48, 48);
  crust.path("M4 20 L21 6 L43 21 L35 41 L11 40Z", "#ffda74", "#a95c25", 5);
  crust.ellipse(17, 21, 5, 5, "#fffed4");
  const crumb = new SpriteMaterial({ map: crust.finish(), depthWrite: false });
  const trail = [
    [-1.84, 0.8],
    [-0.89, 1.15],
    [0.12, 1.33],
    [0.98, 0.85],
    [1.03, -0.34],
  ] as const;
  const stones = trail.map(([x, z]) => {
    const sprite = new Sprite(stone);
    scene.add(sprite);
    return { x, z, sprite };
  });
  const firefly = illustration(48, 48);
  firefly.halo(24, 24, 24, "#ff9b2ecd");
  firefly.ellipse(24, 24, 5, 5, "#fff8b6");
  const glow = new SpriteMaterial({ map: firefly.finish(0, false), transparent: true, depthWrite: false });
  const light = new Sprite(glow);
  scene.add(light);
  const spark = illustration(64, 64);
  spark.halo(32, 32, 32, "#ffbe3a");
  spark.star(32, 32, 22);
  const shine = new SpriteMaterial({ map: spark.finish(0, false), depthWrite: false });
  const flies = Array.from({ length: 14 }, () => {
    const fly = new Sprite(glow);
    scene.add(fly);
    return { fly, x: firefly.random() * 10 - 5, y: 0.71 + firefly.random() * 2.38, z: firefly.random() * 2.55 };
  });
  function setPassage(chapter: number, passage: number, turning: boolean) {
    for (const actor of cutouts) {
      actor.rising = turning && !actor.piece.visible && actor.delay > 0;
      actor.piece.visible = actor.shade.visible = actor.fixed;
      actor.piece.rotation.z = 0;
    }
    const moonlit = chapter === 6 || (chapter === 1 && passage >= 2) || (chapter === 4 && passage > 0) || (chapter === 2 && passage === 0);
    (moonlit ? night : day).show();
    const atHome = chapter === 0 || chapter === 6 || (chapter === 1 && passage === 4) || (chapter === 2 && passage === 0);
    if (atHome) home.show();
    else if ((chapter === 3 && passage > 0) || (chapter === 4 && passage === 0)) gingerbread.show();
    else {
      canopy.show();
      sapling.show();
      bush.show();
    }
    water.visible = chapter === 5;
    bread.visible = (chapter === 0 && passage === 1) || (chapter === 2 && passage === 2);
    hatchet.visible = chapter === 1 && passage === 1;
    light.visible = lamp.visible = chapter === 6 && passage > 0;
    hat.visible = chapter === 4 && passage > 0 && passage < 6;
    trick.visible = chapter === 4 && (passage === 3 || passage === 4);
    for (const { sprite } of stones) {
      sprite.visible = false;
      sprite.material = chapter === 2 ? crumb : stone;
    }
    for (const { fly } of flies) fly.material = chapter === 6 || chapter === 3 || (chapter === 1 && passage >= 3) ? shine : glow;
    boy.show();
    girl.show();
    switch (chapter) {
      case 0:
        if (passage >= 3) {
          father.show(-0.77, -0.77);
          mother.show(1.05, -0.59);
        } else {
          father.show(-0.74, 0.07);
          mother.show();
        }
        break;
      case 1:
        if (passage === 0) {
          boy.show(0.76, 1.26);
          girl.show(2.16, 1.13);
        } else if (passage === 1) {
          father.show(1.05, 0.16);
          logs.show();
        } else if (passage === 2) {
          boy.show(-1.14, 1.26);
          girl.show(0.69, 1.13, 0, true);
        }
        break;
      case 2:
        if (passage === 0) father.show();
        else if (passage === 1) mother.show(1.7, 0.16);
        break;
      case 3:
        if (passage === 1) guide.show(undefined, undefined, 2.13);
        if (passage === 2) {
          boy.show(-0.13, 0.22);
          girl.show(1.37, 0.24);
        }
        if (passage === 3) {
          for (const sweet of sweets) sweet.show();
          boy.show(-2.87, 1.39);
          girl.show(-1.36, 1.4);
        }
        break;
      case 4:
        if (passage === 0) {
          witch.show();
          break;
        }
        boy.show(-2.92, 0.47);
        bars.show();
        if (passage === 1) witch.show();
        if (passage >= 2 && passage <= 4) {
          witch.show(passage === 4 ? 0.28 : 0.91, 0.48);
          girl.show(3.43, 1.12, 0, true);
        } else {
          girl.show(passage >= 6 ? 1.06 : -0.59, 1.53, 0, passage === 1 || passage >= 7);
          if (passage === 5) {
            witch.show(1.03, -0.62, 0, true);
            stove.show();
          }
          if (passage >= 6) shut.show();
          if (passage >= 7) for (const key of keys) key.show(undefined, undefined, 1);
        }
        break;
      case 5:
        boy.show(-4.03, 0.52);
        girl.show(passage >= 3 ? -3.85 : -2.54, 0.45);
        if (passage > 0) boat.show(1.38, 0.92, 0.01, passage < 3);
        if (passage >= 3) boy.show(0, 0.53, 0.89);
        break;
      case 6:
        if (passage > 0) father.show(-0.8, 0.42);
        if (passage >= 3) windowFrame.show();
        break;
    }
    if ((chapter === 2 && passage === 3) || (chapter === 3 && passage === 0)) {
      birds[0]!.show();
      birds[1]!.show(undefined, undefined, 0, true);
      birds[2]!.show();
    }
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let elapsed = 0,
    passageTime = 0,
    previous = -1,
    previousPassage = -1;
  return (dt, progress, chapter, passage = 0) => {
    if (chapter !== previous || passage !== previousPassage || progress === 0) {
      setPassage(chapter, passage, chapter === previous && passage === previousPassage + 1 && progress === 1);
      if (chapter !== previous || progress === 0) elapsed = 0;
      passageTime = 0;
      previous = chapter;
      previousPassage = passage;
    }
    if (reduced.matches) {
      elapsed = 0;
      passageTime = 6;
    } else {
      elapsed += dt;
      passageTime += dt;
    }
    const opened = progress * progress * (3 - 2 * progress);
    camera.position.set(-1.35 * (1 - opened) + 0.18 * Math.sin(elapsed * 0.28), 12.8 - 5.8 * opened, 11.8 + 3.45 * opened);
    camera.lookAt(0, 1.05 + opened * 0.49, 0);
    boy.piece.rotation.z = 0.029 * Math.sin(elapsed * 1.4) * opened;
    girl.piece.rotation.z = 0.024 * Math.sin(elapsed * 1.5 + 1) * opened;
    father.piece.rotation.z = 0.032 * Math.sin(elapsed * 1.6) * opened;
    witch.piece.rotation.z =
      chapter === 4 && passage === 4 ? 0.34 + 0.016 * Math.sin(elapsed * 3) : 0.05 * Math.sin(elapsed * 1.46) * opened;
    const dropping = chapter === 1 && passage === 0;
    const walk = Math.min(4.5, Math.max(0, passageTime - 0.8) * 1.12);
    if (dropping) {
      boy.x = walk - 2.85;
      girl.x = boy.x + 1.45;
      boy.y = 0.07 * Math.abs(Math.sin(walk * 7));
      girl.y = 0.07 * Math.abs(Math.sin(walk * 7.7));
    }
    for (let i = 0; i < keys.length; i++) keys[i]!.y = 1.1 + 0.16 * Math.sin(elapsed * 2.5 + i * 1.35);
    guide.y = 2.13 + 0.29 * Math.sin(elapsed * 3.1);
    for (let i = 0; i < birds.length; i++) {
      const bird = birds[i]!;
      bird.y = 0.27 * Math.max(0, Math.sin(elapsed * 4 + i * 2.3));
      bird.piece.rotation.z = 0.17 * Math.cos(elapsed * 5 + i * 2) * opened;
    }
    if (boat.piece.visible) {
      const rides = passage >= 3;
      boat.x = rides ? 0.59 + 1.24 * Math.sin(passageTime * 0.52 - 0.8) : (passage === 1 ? 1.72 : 0.93) + 0.21 * Math.sin(elapsed * 1.3);
      boat.y = -0.07 + 0.045 * Math.sin(elapsed * 2.7);
      boat.piece.rotation.z = 0.025 * Math.sin(elapsed * 2.7) * opened;
      if (rides) {
        boy.x = boat.x - 0.7;
        boy.y = 0.86 + boat.y + pageHeight(boat.x) - pageHeight(boy.x);
        boy.piece.rotation.z = boat.piece.rotation.z;
      }
    }
    for (const { piece, shade, delay, height, x, y, z, rising } of cutouts) {
      if (!piece.visible) continue;
      const t = rising ? Math.min(1, passageTime * 2.35) : Math.max(0, (progress - delay) / (1 - delay));
      const lift = t * t * (3 - 2 * t);
      piece.rotation.x = ((lift - 1) * Math.PI) / 2;
      piece.position.set(
        x,
        lift * (pageHeight(x) - 0.025 + y) + (1 - lift) * (0.29 + delay * 0.32),
        z + Math.min(height, 3.64 - z) * (1 - lift),
      );
      shade.position.set(x, pageHeight(x) + 0.024, z);
      shade.rotation.y = -Math.sign(x) * 0.082 * Math.cos((x * Math.PI) / 6.4);
    }
    if (bread.visible) {
      if (chapter === 0) pin(mother.piece, bread, -0.8, 1.02, 0, 0.27, 0.06);
      else pin(girl.piece, bread, 0.4, 0.83, 0, 0.27, -0.09);
    }
    if (hatchet.visible) {
      const swing = (1 - Math.cos(passageTime * 3.1)) / 2;
      pin(father.piece, hatchet, 1.01, 2.16, -0.45, 0.23, 0.18 - 1.42 * swing * swing);
    }
    if (hat.visible) {
      hat.scale.x = witch.piece.scale.x;
      pin(witch.piece, hat, 0, 2.46, 0, 0, witch.piece.rotation.z);
    }
    if (trick.visible) pin(boy.piece, trick, 0.46, 1.01, -0.46, 0.27, (passage === 4 ? 0.48 : 0.14) + 0.04 * Math.sin(elapsed * 3), 0.38);
    if (lamp.visible) {
      pin(father.piece, lamp, 1.01, 2.16, 0, 1.18, -0.07 * Math.sin(elapsed * 1.6));
      light.position.copy(lamp.position).add(anchor.set(0, 0.48, 0.04).applyEuler(lamp.rotation));
      light.scale.setScalar(1.38 + 0.13 * Math.sin(elapsed * 5.4));
    }
    shadowMaterial.opacity = opened;
    glow.opacity = shine.opacity = stone.opacity = crumb.opacity = opened;
    const garden = chapter === 0 && passage >= 3;
    const moonlight = chapter === 1 && passage >= 3;
    const crumbs = chapter === 2 && passage >= 2;
    if (garden || dropping || moonlight || crumbs) {
      for (let i = 0; i < stones.length; i++) {
        const { x, z, sprite } = stones[i]!;
        sprite.visible = !dropping || walk >= i;
        let sx = x,
          sz = z,
          y = 0;
        if (dropping || garden) {
          const drop = Math.min(1, Math.max(0, (walk - i) * 2));
          sx = -3.35 + i;
          sz = 1.86 + Math.sin(i * 0.7) * 0.45;
          if (dropping) y = 1.05 * (1 - drop * drop);
        } else if (crumbs) {
          const u = Math.min(1, ((passageTime * 0.55 + i * 0.2) % 1) * 2.1);
          sx = -1.85 + (1.45 + 0.77 * i) * u;
          sz = 1.42 + Math.sin(i * 1.6) * 0.44;
          y = 1.06 * (1 - u * u);
        }
        sprite.position.set(sx, pageHeight(sx) + 0.09 + y, sz);
        const size = crumbs ? 0.24 : 0.44 + 0.085 * Math.max(0, Math.sin(elapsed * 2.6 - i * 0.65));
        sprite.scale.set(size, size * (crumbs ? 1 : 0.56), 1);
      }
    }
    for (let i = 0; i < flies.length; i++) {
      const { fly, x, y, z } = flies[i]!;
      const t = elapsed * 0.87 + i * 2.35;
      if (moonlight && i < stones.length) {
        fly.position.copy(stones[i]!.sprite.position);
        fly.position.y += 0.1;
        fly.position.z += 0.05;
        fly.scale.setScalar(0.35 + 0.21 * Math.sin(2 * t));
        continue;
      }
      if (windowFrame.piece.visible && i < 5) {
        pin(windowFrame.piece, fly, (i - 2) * 0.63, 0.86, 0, 0, 0);
        fly.scale.setScalar(0.39 + 0.16 * Math.sin(2 * t));
        continue;
      }
      fly.position.set(x + 0.29 * Math.sin(t), y + 0.24 * Math.cos(t * 1.14), z);
      fly.scale.setScalar((chapter === 6 || chapter === 3 ? 0.41 : 0.23) + 0.14 * Math.sin(t * 1.57));
    }
  };
}
