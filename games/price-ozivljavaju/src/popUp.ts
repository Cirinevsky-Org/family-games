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
  type PerspectiveCamera,
  type Scene,
} from "three";

type Paint = string | CanvasGradient;

function illustration(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d")!;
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
      edge.width = width;
      edge.height = height;
      const ink = edge.getContext("2d")!;
      ink.drawImage(canvas, 0, 0);
      ink.globalCompositeOperation = "source-in";
      ink.fillStyle = "#f1d59d";
      ink.fillRect(0, 0, width, height);
      c.globalCompositeOperation = "destination-over";
      for (let i = 0; i < 8; i++) c.drawImage(edge, Math.cos((i * Math.PI) / 4) * rim, Math.sin((i * Math.PI) / 4) * rim);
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
  const { c, random, path, ellipse, gradient, halo, star, finish } = illustration(1120, 440);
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

function siblings(single?: "ivica" | "marica") {
  const { c, path, ellipse, gradient, halo, finish } = illustration(single ? 236 : 460, 435);
  const ink = "#482625",
    skin = "#ffcd92",
    cream = "#ffedc8";
  function child(girl: boolean) {
    c.save();
    if (girl) {
      c.translate(single ? 18 : 258, 61);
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
  if (single !== "ivica") child(true);
  if (single !== "marica") child(false);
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
  const { path, ellipse, gradient, halo, star, finish } = illustration(360, 510);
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
    path("M83 115 Q139 -30 259 27 L207 42 L277 118 Q356 168 174 158 Q12 161 83 115Z", cloth, ink, 6);
    path("M101 92 Q188 102 253 83 L271 110 Q150 136 89 113Z", "#dc754e", ink, 4);
    star(170, 108, 20);
    path("M48 143 Q158 123 310 142", "", "#b488b8", 4);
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

function songbird() {
  const { path, ellipse, gradient, finish } = illustration(155, 132);
  path("M43 69 L147 46 L121 73 L148 84 L91 97Z", "#295675", "#173451", 4);
  path(
    "M33 59 Q46 2 88 18 Q106 22 107 64 Q151 106 81 114 Q27 118 33 59Z",
    gradient(30, 108, "#3e7d9e", "#98c8bd", "#fbecbb"),
    "#213650",
    4,
  );
  path("M45 39 L7 57 L43 64Z", "#ffa83a", "#684038", 3);
  ellipse(58, 54, 10, 11, "#1c2432");
  ellipse(55, 51, 3, 4, "#fff");
  path("M69 68 Q100 50 131 88 Q73 102 69 68Z", "#346187", "#173451", 3);
  path("M81 70 L103 80 M51 111 l-7 12 M84 110 l-4 14", "", "#e5af6a", 5);
  return finish(3);
}

function lollipop() {
  const { c, path, ellipse, gradient, finish } = illustration(152, 286);
  path("M75 122 V284", "", "#783329", 19);
  path("M75 122 V284", "", "#fffdd9", 13);
  ellipse(76, 80, 70, 71, "#6e3042");
  ellipse(76, 80, 66, 67, gradient(25, 126, "#ff9b7b", "#eb305d", "#b21554"));
  c.beginPath();
  for (let i = 0; i < 180; i++) {
    const r = 2 + i * 0.33;
    c.lineTo(76 + r * Math.cos(i * 0.082), 80 + r * Math.sin(i * 0.082));
  }
  c.strokeStyle = "#fff6d8";
  c.lineWidth = 11;
  c.stroke();
  ellipse(47, 37, 19, 6, "#ffffffda", -0.63);
  path("M75 172 Q24 127 21 198 L74 181 Q139 219 126 163Z", "#5acaae", "#1d6b66", 5);
  return finish(3);
}

function cage() {
  const { path, ellipse, gradient, finish } = illustration(305, 420);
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
  path("M256 268 V248 A20 22 0 0 1 296 248 V268", "", "#69404b", 10);
  path("M248 264 H301 V316 H248Z", "#ffcb50", "#70452b", 5);
  ellipse(275, 284, 7, 7, "#63333c");
  path("M275 286 V300", "", "#63333c", 7);
  return finish(3);
}

function key() {
  const { path, star, finish } = illustration(144, 144);
  for (const [ink, width] of [
    ["#8f4d28", 24],
    ["#ffbe27", 16],
    ["#ffef84", 7],
  ] as const) {
    path("M84 55 A27 27 0 1 1 85 56 L18 123 M33 109 l18 18 M52 90 l16 17", "", ink, width);
  }
  star(121, 23, 15);
  return finish(3);
}

function duck() {
  const { path, ellipse, gradient, halo, finish } = illustration(520, 305);
  const line = "#684846";
  path(
    "M15 111 Q67 146 150 138 Q253 123 316 147 Q353 145 340 78 A62 61 0 1 1 453 106 Q413 129 432 163 Q475 290 255 290 Q37 299 15 111Z",
    gradient(0, 290, "#fffcde", "#fffef1", "#c3e3ed"),
    line,
    5,
  );
  path("M442 70 Q474 82 508 68 Q515 117 431 107Z", "#fa9638", line, 5);
  path("M453 93 L498 91 M377 23 Q359 9 352 21 M370 29 L345 28", "", line, 4);
  ellipse(416, 60, 10, 11, "#322234");
  ellipse(418, 55, 4, 4, "#fff");
  halo(394, 90, 21, "#ef9278", 0.54);
  path(
    "M316 201 Q292 157 218 175 Q138 200 72 165 Q79 196 119 202 Q122 228 154 229 Q183 277 268 246 Q313 240 316 201Z",
    "#fffced",
    "#87b8c2",
    5,
  );
  path("M120 201 Q163 211 192 193 M153 228 Q183 232 227 208", "", "#b1d1cb", 5);
  return finish(4);
}

function river() {
  const { path, ellipse, gradient, random, finish } = illustration(930, 342);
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

export function createBook(scene: Scene, camera: PerspectiveCamera): (dt: number, progress: number, chapter: number) => void {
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
  function stand(map: CanvasTexture, x: number, z: number, width: number, height: number, delay: number, chapters?: number[]) {
    let material = materials.get(map);
    if (!material) {
      material = new MeshBasicMaterial({ map, alphaTest: 0.47, side: DoubleSide });
      materials.set(map, material);
    }
    const piece = new Mesh(card, material);
    piece.scale.set(width, height, 1);
    const shade = new Mesh(flat, shadowMaterial);
    shade.scale.set(width * 1.35, width * 0.47, 1);
    shade.rotation.x = -Math.PI / 2;
    scene.add(piece, shade);
    const actor = { piece, shade, delay, height, chapters, x, z, y: 0 };
    cutouts.push(actor);
    return actor;
  }
  const cutouts: { piece: Mesh; shade: Mesh; delay: number; height: number; chapters?: number[]; x: number; y: number; z: number }[] = [];
  const home = [0, 1, 6],
    forest = [2, 5];
  stand(sky(false), 0, -3.45, 12.8, 4.92, 0, [1, 4, 6]);
  stand(sky(true), 0, -3.45, 12.8, 4.92, 0, [0, 2, 3, 5]);
  const pine = fir();
  stand(pine, -3.28, -2.62, 2.1, 3.8, 0.07);
  stand(pine, 4.36, -2.63, 2.19, 4.19, 0.07);
  stand(pine, -4.58, -1.92, 2.89, 5, 0.11);
  stand(pine, -1.96, -1.94, 1.53, 2.8, 0.12, [1, 2, 5, 6]);
  stand(pine, 5.08, -1.14, 2.35, 4.48, 0.13);
  stand(pine, -5.37, 0.14, 2.03, 3.93, 0.19);
  stand(pine, 4.87, 0.64, 1.76, 3.27, 0.23);
  stand(pine, 2.52, -2.17, 2.42, 4.5, 0.09, forest);
  stand(pine, 1.08, -1.8, 1.6, 3.2, 0.15, forest);
  const leaves = undergrowth();
  stand(leaves, -1.34, -1.13, 3.4, 1.15, 0.28);
  stand(leaves, -4.96, 1.43, 2.34, 0.83, 0.31);
  stand(leaves, 4.32, 1.69, 2.81, 0.94, 0.33);
  stand(leaves, 2.03, -1, 3.5, 1.14, 0.25, forest);
  stand(cottage(false), 2.69, -1.05, 4.29, 3.97, 0.18, home);
  const father = stand(adult(false), -0.47, 0.18, 2.4, 3.47, 0.26, [0, 6]);
  const pair = siblings();
  const children = stand(pair, -3.1, 1.48, 2.75, 2.59, 0.34, [0, 1, 2, 3, 6]);
  const robin = songbird();
  const birds = [
    stand(robin, 0.71, 1.53, 1.23, 1.05, 0.29, [2]),
    stand(robin, 2.61, 0.98, 1.42, 1.24, 0.24, [2]),
    stand(robin, 2.06, 1.76, 0.94, 0.84, 0.32, [2]),
  ];
  birds[1]!.piece.scale.x *= -1;
  stand(cottage(true), 2.23, -1.25, 4.9, 4.54, 0.18, [3, 4]);
  const candy = lollipop();
  stand(candy, 4.21, 0.55, 1.12, 2.12, 0.29, [3]);
  stand(candy, -4.46, 0.32, 1.12, 2.14, 0.25, [3]);
  stand(candy, -0.29, 0.17, 1.2, 2.26, 0.27, [3]);
  const witch = stand(adult(true), 2.63, 0.88, 2.63, 3.74, 0.32, [4]);
  stand(siblings("ivica"), -2.92, 0.47, 1.35, 2.49, 0.28, [4]);
  stand(cage(), -2.82, 0.75, 2.53, 3.54, 0.31, [4]);
  stand(siblings("marica"), -0.58, 1.53, -1.59, 2.94, 0.34, [4]);
  const goldenKey = stand(key(), -1.42, 1.69, 0.99, 0.99, 0.35, [4]);
  const passengers = stand(pair, 0, 0.54, 2.46, 2.32, 0.29, [5]);
  const boat = stand(duck(), 0, 0.9, 5.25, 3.08, 0.32, [5]);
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
    [-2.25, 0.67],
    [-1.74, 0.79],
    [-1.15, 1.04],
    [-0.44, 1.31],
    [0.22, 1.3],
    [0.72, 1.08],
    [1.04, 0.68],
    [1.08, 0.2],
    [0.89, -0.24],
    [1.1, -0.6],
    [1.49, -0.8],
    [1.97, -0.9],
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
  const spark = illustration(64, 64);
  spark.halo(32, 32, 32, "#ffbe3a");
  spark.star(32, 32, 22);
  const shine = new SpriteMaterial({ map: spark.finish(0, false), depthWrite: false });
  const flies = Array.from({ length: 14 }, () => {
    const fly = new Sprite(glow);
    scene.add(fly);
    return { fly, x: firefly.random() * 10 - 5, y: 0.71 + firefly.random() * 2.38, z: firefly.random() * 2.55 };
  });
  let elapsed = 0,
    previous = -1;
  return (dt, progress, chapter) => {
    if (chapter !== previous) {
      elapsed = 0;
      previous = chapter;
      for (const { piece, shade, chapters } of cutouts) piece.visible = shade.visible = !chapters || chapters.includes(chapter);
      children.x = [-3.1, -3.1, -2.25, -2.4, 0, 0, -1.81][chapter]!;
      children.z = chapter === 6 ? 1.14 : 1.48;
      father.x = chapter === 6 ? 0.75 : -0.53;
      father.z = chapter === 6 ? 0.5 : 0.03;
      water.visible = chapter === 5;
      for (const { sprite } of stones) {
        sprite.visible = chapter <= 2;
        sprite.material = chapter === 2 ? crumb : stone;
      }
      for (const { fly } of flies) fly.material = chapter === 6 || chapter === 3 ? shine : glow;
    }
    elapsed += dt;
    const opened = progress * progress * (3 - 2 * progress);
    camera.position.set(-1.35 * (1 - opened) + 0.18 * Math.sin(elapsed * 0.28), 12.8 - 5.8 * opened, 11.8 + 3.45 * opened);
    camera.lookAt(0, 1.05 + opened * 0.49, 0);

    children.piece.rotation.z = (chapter === 0 ? -0.093 * (1 + Math.sin(elapsed * 2.6)) : 0.016 * Math.sin(elapsed * 1.4)) * opened;
    father.piece.rotation.z = 0.032 * Math.sin(elapsed * 1.6) * opened;
    witch.piece.rotation.z = 0.05 * Math.sin(elapsed * 1.46) * opened;
    goldenKey.y = 1 + 0.1 * Math.sin(elapsed * 2.5);
    goldenKey.shade.visible = false;
    for (let i = 0; i < birds.length; i++) {
      const bird = birds[i]!;
      bird.y = 0.27 * Math.max(0, Math.sin(elapsed * 4 + i * 2.3));
      bird.piece.rotation.z = 0.17 * Math.cos(elapsed * 5 + i * 2) * opened;
    }
    boat.x = 1.35 * Math.sin(elapsed * 0.46 - 0.56);
    boat.y = 0.08 + 0.055 * Math.sin(elapsed * 2.7);
    passengers.x = boat.x - 0.38;
    passengers.y = 0.86 + boat.y + pageHeight(boat.x) - pageHeight(passengers.x);
    passengers.shade.visible = false;
    boat.piece.rotation.z = passengers.piece.rotation.z = 0.025 * Math.sin(elapsed * 2.7) * opened;
    for (const { piece, shade, delay, height, x, y, z } of cutouts) {
      if (!piece.visible) continue;
      const t = Math.max(0, (progress - delay) / (1 - delay));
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
    shadowMaterial.opacity = opened;
    glow.opacity = shine.opacity = stone.opacity = crumb.opacity = opened;
    if (chapter <= 2)
      for (let i = 0; i < stones.length; i++) {
        const { x, z, sprite } = stones[i]!;
        const falling = chapter === 2;
        const u = (elapsed * 0.57 + i * 0.231) % 1;
        const glimmer = chapter === 0 ? Math.max(0, Math.sin(elapsed * 2.6 - i * 0.65)) : 0;
        const sx = falling ? x * 0.92 + 1.12 : x;
        const y = falling ? 1.57 * Math.max(0, 1 - u * u * 5) : 0;
        sprite.position.set(sx, pageHeight(sx) + 0.09 + y, z);
        const size = falling ? 0.22 : 0.41 + 0.09 * glimmer;
        sprite.scale.set(size, size * (falling ? 1 : 0.56), 1);
      }
    for (let i = 0; i < flies.length; i++) {
      const { fly, x, y, z } = flies[i]!;
      const t = elapsed * 0.87 + i * 2.35;
      fly.position.set(x + 0.29 * Math.sin(t), y + 0.24 * Math.cos(t * 1.14), z);
      fly.scale.setScalar((chapter === 6 ? 0.59 : chapter === 3 ? 0.41 : 0.23) + 0.14 * Math.sin(t * 1.57));
    }
  };
}
