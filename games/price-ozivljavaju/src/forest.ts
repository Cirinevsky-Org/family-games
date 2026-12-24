import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  CylinderGeometry,
  DoubleSide,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
  Points,
  PointsMaterial,
  RingGeometry,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Vector3,
  type Scene,
} from "three";

export type Chapter = 0 | 1 | 2 | 3;

const palettes = [
  {
    sky: ["#6bb3df", "#ffe6aa", "#fff5b5"],
    hills: ["#d2cb8c", "#a3b673", "#7c9c66", "#4a7146"],
    wood: ["#573938", "#85533a", "#ad713b", "#dc9a52"],
    leaves: ["#265942", "#42803e", "#74aa4f", "#c1d662"],
    grass: "#cad976",
    light: "#ffdead66",
    shade: "#28553251",
    fog: "#ffc583",
  },
  {
    sky: ["#142453", "#447fac", "#7ddbcf"],
    hills: ["#578ab0", "#38678f", "#214972", "#0c253a"],
    wood: ["#101930", "#25324b", "#354565", "#547790"],
    leaves: ["#0b2038", "#11374c", "#165066", "#357e80"],
    grass: "#337a78",
    light: "#498e8d55",
    shade: "#071b3a77",
    fog: "#355779",
  },
  {
    sky: ["#34507c", "#92bab1", "#f2f5c2"],
    hills: ["#74a591", "#417374", "#28555e", "#183b48"],
    wood: ["#142537", "#344456", "#42706a", "#669789"],
    leaves: ["#113435", "#16504c", "#2a6960", "#409478"],
    grass: "#548c67",
    light: "#83c68a59",
    shade: "#0c293b99",
    fog: "#83beb4",
  },
  {
    sky: ["#ba77ae", "#ffc4a0", "#ffe5a7"],
    hills: ["#e6a478", "#c97c75", "#aa5467", "#704667"],
    wood: ["#4c2b43", "#733548", "#95414b", "#b65e52"],
    leaves: ["#59305a", "#984162", "#cc605d", "#ffbf6b"],
    grass: "#c7847c",
    light: "#ffc48673",
    shade: "#4b235764",
    fog: "#ffa97e",
  },
] as const;
type Palette = (typeof palettes)[number];

export const trail: [number, number][] = [
  [-2.15, -1.05],
  [0, -5.65],
  [0, -11.65],
  [2.25, -16],
  [-1.3, -21],
];
export const crumbs: [number, number][] = [
  [2.4, -1.2],
  [-1.35, -5.75],
  [-2.15, -10.65],
  [1.8, -15.78],
  [1.05, -20.3],
];
export const journey = 21;
export const bridge = -8.65;

function paint(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function wash(c: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = gradient;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function oval(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string, angle = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  c.fill();
}

function twilight(c: CanvasRenderingContext2D, random: () => number, chapter: Chapter) {
  const { sky: colors, hills } = palettes[chapter];
  const sky = c.createLinearGradient(0, 0, 0, 240);
  sky.addColorStop(0, colors[0]);
  sky.addColorStop(0.7, colors[1]);
  sky.addColorStop(1, colors[2]);
  c.fillStyle = sky;
  c.fillRect(0, 0, 1536, 288);
  wash(c, 930, 133, 190, chapter === 1 ? "#c0f6ff72" : "#fff7ab88");
  if (chapter !== 2) {
    wash(c, 930, 133, 74, "#fff9c294");
    oval(c, 930, 133, 27, 27, "#ffffd8");
  }
  for (let i = 0; chapter !== 1 && i < 72; i++)
    oval(c, random() * 1536, 80 + random() * 95, 32 + random() * 50, 2 + random() * 9, "#fff4d34c");
  for (let i = 0; chapter === 1 && i < 320; i++) {
    const x = random() * 1536;
    const y = random() * 188;
    const r = 0.25 + random();
    oval(c, x, y, r, r, "#fffcecbb");
    if (i % 17 === 0) {
      oval(c, x, y, 0.6, 4, "#fffcecaa");
      oval(c, x, y, 3, 0.6, "#fffcecaa");
    }
  }
  for (const [layer, color] of hills.entries()) {
    for (let x = 0; x < 1536; x += 5 + layer * 2) {
      const base = 207 + 3 * layer;
      const length =
        (25 + random() * 54 + Math.cos(x * 0.022 + layer) * 23) *
        (chapter === 2 ? 1.95 : 0.28 + Math.min(1, Math.abs(x - 930) / 190)) *
        (1 - 0.14 * layer);
      c.fillStyle = color;
      c.fillRect(x - 2, base - length, 4, 300 - base + length);
      for (let tier = 1; tier < 9; tier++) {
        const y = base - length + (tier * length) / 9;
        const r = (tier + 2) * length * 0.018;
        c.beginPath();
        c.moveTo(x, y - length * 0.32);
        c.lineTo(x - r, y + random() * 6);
        c.lineTo(x + r, y + random() * 6);
        c.fill();
      }
    }
    c.fillRect(0, 207 + layer * 3, 1536, 84);
  }
}

function oak(c: CanvasRenderingContext2D, random: () => number, { wood, leaves }: Palette) {
  c.lineCap = "round";
  function limb(x: number, y: number, a: number, length: number, size: number, depth: number) {
    // Reserve room for the entire crown, including the outermost brush strokes on each branch.
    const endX = 256 + 172 * Math.tanh((x - 256 + Math.sin(a) * length) / 172);
    const endY = Math.max(78, y - Math.cos(Math.min(1.43, Math.max(-1.43, a))) * length);
    const bend = (random() - 0.5) * size;
    for (const [i, tone] of wood.entries()) {
      const offset = size * i * 0.106;
      c.strokeStyle = tone;
      c.lineWidth = size * [1, 0.7, 0.32, 0.09][i]!;
      c.beginPath();
      c.moveTo(x + offset, y);
      c.quadraticCurveTo((x + endX) / 2 + bend + offset, (y + endY) / 2, endX + offset, endY);
      c.stroke();
    }
    if (depth > 0) {
      limb(endX, endY, a + random() * 0.5 - 0.24, length * 0.82, size * 0.72, depth - 1);
      limb(endX, endY, a + 0.46 + random() * 0.68, length * 0.69, size * 0.4, depth - 1);
      limb(endX, endY, a - 0.49 - random() * 0.55, length * 0.7, size * 0.42, depth - 1);
    } else {
      for (let i = 0; i < 58; i++) {
        const dx = (random() - 0.5) * 106;
        const dy = (random() - 0.5) * 58;
        const tone = leaves[i < 27 ? 0 : i < 44 ? 1 : i < 55 ? 2 : 3];
        const r = i < 27 ? 21 : random() * 8 + 3;
        oval(c, endX + dx, endY + dy - Math.abs(dx) * 0.12 - i * 0.28, r, r * 0.52, tone, dx * 0.011);
      }
    }
  }
  limb(256, 762, -0.09, 190, 67, 4);
  for (let i = 0; i < 9; i++) {
    const x = 248 + random() * 26;
    const sign = i % 2 ? 1 : -1;
    c.fillStyle = wood[i % 3 ? 0 : 1];
    c.beginPath();
    c.moveTo(x, 665 + random() * 55);
    c.quadraticCurveTo(x + sign * 25, 736, x + sign * (50 + random() * 68), 758 + random() * 10);
    c.lineTo(252, 764);
    c.fill();
  }
}

function meadow(c: CanvasRenderingContext2D, random: () => number, chapter: Chapter) {
  const palette = palettes[chapter];
  const distance = chapter === 1 || chapter === 2 ? journey : 0;
  const length = 20 + distance;
  c.scale(1024 / 20, 1024 / length);
  c.translate(10, 10 + distance);
  c.fillStyle = palette.hills[3];
  c.fillRect(-10, -10 - distance, 20, length);
  for (let z = 0; z >= -distance; z -= 7) wash(c, 0, z, 8, palette.grass);
  for (let i = 0; i < (distance ? 360 : 180); i++) {
    wash(c, random() * 16 - 8, random() * (12 + distance) - 7 - distance, random() * 1.8 + 0.4, i % 2 ? palette.light : palette.shade);
  }
  const route = new CatmullRomCurve3([
    new Vector3(2, 0, 5),
    new Vector3(0, 0, 3.3),
    ...(distance
      ? (chapter === 1 ? trail : crumbs).map(([x, z]) => new Vector3(x, 0, z))
      : [new Vector3(-0.88, 0, 0.76), new Vector3(0.61, 0, -1.84)]),
    new Vector3(0, 0, -4.55 - distance),
    ...(chapter === 2 ? [new Vector3(-1, 0, -6 - distance), new Vector3(0.8, 0, -8.6 - distance)] : []),
  ]).getPoints(distance ? 152 : 65);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  for (const point of route) c.lineTo(point.x, point.z);
  for (const [width, color] of [
    [1.8, "#467a7144"],
    [1.49, chapter === 1 ? "#698b8070" : "#b77d4970"],
    [1.18, chapter === 1 ? "#90918188" : "#e6ac7188"],
    [0.84, chapter === 1 ? "#b49a7b63" : "#ffe6b163"],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  for (const p of route) {
    for (let i = 0; i < 28; i++) {
      const x = p.x + (random() - 0.5) * 1.6;
      const y = p.z + (random() - 0.5) * 1.6;
      oval(c, x, y, 0.028 + random() * 0.11, random() * 0.056, i % 3 ? "#fbe1ae40" : "#26354c59", random() * 0.8 - 0.4);
    }
  }
  for (let i = 0; i < 8400; i++) {
    const x = random() * 17 - 8.5;
    const z = random() * (12 + distance) - 7 - distance;
    oval(c, x, z, 0.014 + random() * 0.065, random() * 0.023, i % 2 ? "#97dfbe32" : "#0615293d", random() - 0.5);
  }
  wash(c, 0, -4.6 - distance, 2.2, chapter === 2 || chapter === 0 ? "#bffca84c" : "#ffb440c9");
  for (const [x, z] of [
    [-4, -2],
    [3.6, 2],
    [-2.9, 3.2],
    [1, 0.96],
    [0, -2],
    [4, -4],
  ] as const) {
    wash(c, x, z, 1.45, palette.shade);
  }
  if (chapter === 1) brook(c, random);
}

function brook(c: CanvasRenderingContext2D, random: () => number) {
  function bank(x: number) {
    return bridge + Math.sin(x * 0.77) * 0.66;
  }
  c.beginPath();
  for (let i = 0; i <= 200; i++) {
    const x = i / 10 - 10;
    c.lineTo(x, bank(x));
  }
  for (const [color, width] of [
    ["#243c4c", 3.3],
    ["#5b9294", 2.84],
    ["#38869d", 2.68],
    ["#235782", 2.15],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  for (let i = 0; i < 220; i++) {
    const x = random() * 18 - 9;
    oval(c, x, bank(x) + random() * 2.5 - 1.25, 0.07 + random() * 0.38, 0.02 + random() * 0.025, i % 3 ? "#8ae5ef75" : "#e6ffffbe");
  }
}

function facade(c: CanvasRenderingContext2D, random: () => number) {
  const plaster = c.createLinearGradient(0, 130, 0, 384);
  plaster.addColorStop(0, "#915546");
  plaster.addColorStop(0.5, "#f9c483");
  plaster.addColorStop(1, "#a56251");
  c.fillStyle = plaster;
  c.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 2500; i++) oval(c, random() * 512, random() * 384, random() * 5, random() * 1.5, "#733c3028");
  c.fillStyle = "#6a3635";
  c.fillRect(0, 153, 512, 14);
  for (const x of [0, 161, 339, 495]) c.fillRect(x, 157, 17, 227);
  for (const x of [93, 419, 256]) {
    const y = x === 256 ? 103 : 245;
    const glow = c.createRadialGradient(x, y, 0, x, y, 57);
    glow.addColorStop(0, "#fffed4");
    glow.addColorStop(0.69, "#ffe777");
    glow.addColorStop(1, "#ff9212");
    c.fillStyle = glow;
    c.beginPath();
    if (x === 256) c.arc(x, y, 37, 0, Math.PI * 2);
    else c.roundRect(x - 45, y - 52, 90, 104, [44, 44, 4, 4]);
    c.strokeStyle = "#582e31";
    c.lineWidth = 14;
    c.stroke();
    c.fill();
    c.fillStyle = "#974022";
    const h = x === 256 ? 37 : 52;
    c.fillRect(x - 3, y - h, 6, h * 2);
    c.fillRect(x - h, y - 3, h * 2, 6);
  }
  c.fillStyle = "#71362a";
  c.beginPath();
  c.roundRect(193, 190, 126, 200, [61, 61, 0, 0]);
  c.lineWidth = 18;
  c.stroke();
  c.fill();
  c.clip();
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? "#b34c2d" : "#a43d22";
    c.fillRect(194 + i * 18, 190, 16, 207);
  }
  c.fillStyle = "#ffce69";
  c.beginPath();
  c.moveTo(256, 252);
  c.bezierCurveTo(194, 204, 251, 204, 256, 222);
  c.bezierCurveTo(261, 204, 318, 204, 256, 252);
  c.fill();
}

function batch(scene: Object3D, geometry: BufferGeometry, capacity: number) {
  const mesh = new InstancedMesh(geometry, new MeshLambertMaterial({ vertexColors: false, side: DoubleSide }), capacity);
  scene.add(mesh);
  mesh.count = 0;
  const transform = new Object3D();
  const color = new Color();
  return (x: number, y: number, z: number, width: number, height: number, depth: number, tone: string, roll = 0, yaw = 0, pitch = 0) => {
    transform.position.set(x, y, z);
    transform.rotation.set(pitch, yaw, roll, "YXZ");
    transform.scale.set(width, height, depth);
    transform.updateMatrix();
    mesh.setMatrixAt(mesh.count, transform.matrix);
    mesh.setColorAt(mesh.count++, color.set(tone));
  };
}

function cottage(scene: Group, random: () => number) {
  const box = batch(scene, new BoxGeometry(), 160);
  const bud = batch(scene, new IcosahedronGeometry(0.5), 128);
  const face = new BufferGeometry();
  face.setAttribute("position", new BufferAttribute(new Float32Array([-1.6, 0, 0, 1.6, 0, 0, 1.6, 1.48, 0, 0, 2.72, 0, -1.6, 1.48, 0]), 3));
  face.setAttribute("uv", new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 0.6, 0.5, 1, 0, 0.6]), 2));
  face.setIndex([0, 1, 2, 0, 2, 4, 4, 2, 3]);
  const house = new Mesh(face, new MeshBasicMaterial({ map: paint(512, 384, (c) => facade(c, random)) }));
  house.position.set(0, 0, -4.47);
  scene.add(house);
  box(0, 0.72, -5.5, 3.2, 1.44, 2, "#f1ba8c");
  box(0, 0.055, -4.34, 1.04, 0.11, 0.42, "#c6a691");
  box(0, 0.04, -4.18, 1.13, 0.08, 0.36, "#9c7d72");
  bud(0.28, 0.58, -4.43, 0.115, 0.115, 0.12, "#ffc42e");
  box(-1.07, 2.29, -5.62, 0.41, 1.5, 0.5, "#a66150");
  box(-1.07, 3.04, -5.62, 0.53, 0.14, 0.59, "#643d48");
  for (let i = 0; i < 5; i++) box(-1.07 + ((i % 2) - 0.5) * 0.18, 2.28 + i * 0.15, -5.36, 0.21, 0.09, 0.03, "#cc9072");
  for (const s of [-1, 1]) {
    const slope = -s * 0.66;
    box(0.9 * s, 2.08, -5.51, 2.36, 0.17, 2.68, "#9c3732", slope);
    box(0.9 * s, 2.08, -4.15, 2.39, 0.19, 0.12, "#763640", slope);
    box(0.9 * s, 2.13, -4.07, 2.39, 0.05, 0.07, "#ffcc89", slope);
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.58) / 7;
      for (let j = 0; j < 7; j++) {
        const color = ["#c25539", "#c66349", "#ad4236", "#ea7444"][Math.floor(random() * 4)]!;
        box(t * 1.82 * s, 2.9 - t * 1.4, -6.61 + j * 0.38, 0.38, 0.09, 0.37, color, slope * 0.8);
      }
    }
    box(1.02 * s, 0.56, -4.38, 0.83, 0.17, 0.21, "#743e36");
    for (let i = 0; i < 16; i++) {
      const x = 1.02 * s + random() * 0.72 - 0.36;
      bud(x, 0.64, -4.29, 0.14, 0.15, 0.15, "#47945a");
      bud(x, 0.68 + random() * 0.08, -4.24, 0.09, 0.09, 0.09, i % 2 ? "#ffd24a" : "#ff435a");
    }
  }
}

function gardenFence(scene: Group) {
  const rail = batch(scene, new BoxGeometry(), 80);
  const flower = batch(scene, new IcosahedronGeometry(0.5), 132);
  for (const s of [-1, 1]) {
    for (const h of [0.2, 0.49]) rail(s * 3.44, h, -4.72, 3.54, 0.09, 0.1, "#d18b50");
    for (let i = 0; i < 13; i++) {
      const x = s * (1.86 + i * 0.26);
      rail(x, 0.33, -4.67, 0.17, 0.66, 0.11, "#ffe7b7");
      rail(x, 0.665, -4.67, 0.12, 0.12, 0.11, "#ffe7b7", Math.PI / 4);
    }
    for (let i = 0; i < 7; i++) {
      const x = s * (2 + i * 0.38);
      const y = 0.93 + Math.sin(i * 1.45) * 0.22;
      rail(x, y / 2, -4.43, 0.045, y, 0.045, "#628c3a");
      flower(x, y, -4.35, 0.18, 0.18, 0.11, "#973920");
      for (let j = 0; j < 8; j++)
        flower(
          x + 0.125 * Math.sin((j * Math.PI) / 4),
          y + 0.125 * Math.cos((j * Math.PI) / 4),
          -4.39,
          0.102,
          0.167,
          0.06,
          "#ffca19",
          (-j * Math.PI) / 4,
        );
    }
  }
}

function roseGate(scene: Group) {
  const post = batch(scene, new BoxGeometry(), 22);
  const rose = batch(scene, new IcosahedronGeometry(0.5), 136);
  for (const s of [-1, 1]) {
    for (const x of [1.32, 1.58]) post(s * x, 1.02, -4.76, 0.12, 2.1, 0.15, "#ffeab8");
    for (let i = 0; i < 5; i++) post(s * 1.45, 0.24 + i * 0.39, -4.74, 0.46, 0.08, 0.084, "#d69451");
    post(s * 0.8, 2.39, -4.76, 2.02, 0.21, 0.16, "#ffeab8", -s * 0.45);
    for (let i = 0; i < 39; i++) {
      const t = i / 38;
      const x = s * (Math.min(1.46, 3 * t) + 0.13 * Math.sin(i * 1.8));
      const y = t < 0.5 ? 2.73 - t * 1.5 : 4 * (1 - t);
      rose(x, y, -4.61, 0.39, 0.24, 0.27, i % 3 ? "#4f8832" : "#7abe43", i);
      if (i % 3 === 0) {
        rose(x, y, -4.45, 0.21, 0.24, 0.23, i % 2 ? "#ff5069" : "#eb3058");
        rose(x, y + 0.03, -4.36, 0.112, 0.12, 0.074, "#ffcc6c");
      }
    }
  }
}

function waypoints(moon: Group, day: Group, random: () => number) {
  const timber = batch(moon, new BoxGeometry(), 80);
  const rock = batch(moon, new IcosahedronGeometry(0.5), 148);
  for (let i = 0; i < 16; i++) {
    timber(0, 0.028, bridge + (i - 7.5) * 0.25, 2.58, 0.064, 0.235, i % 2 ? "#be824f" : "#b07545");
  }
  for (const s of [-1, 1]) {
    for (const offset of [-1.86, 0, 1.86]) {
      timber(1.18 * s, 0.39, bridge + offset, 0.16, 0.78, 0.16, "#754438");
      timber(1.18 * s, 0.76, bridge + offset, 0.2, 0.07, 0.2, "#f0b976");
    }
    for (const y of [0.24, 0.57]) timber(s * 1.18, y, bridge, 0.086, 0.095, 3.98, "#dd9b62");
    for (let i = 0; i < 66; i++) {
      const x = s * (1.4 + random() * 5.6),
        z = bridge + 0.66 * Math.sin(x * 0.77) + (i % 2 ? 1 : -1) * (1.26 + random() * 0.43);
      const size = 0.25 + random() * 0.43;
      rock(x, 0.046, z, size, size * 0.66, size * 0.93, i % 3 ? "#4f7794" : "#8ca5a3", 0, i);
    }
  }
  const halo = paint(64, 64, (c) => wash(c, 32, 32, 32, "#ff9b37"));
  const lights = new InstancedMesh(new BoxGeometry(0.26, 0.34, 0.26), new MeshBasicMaterial({ color: 0xfff0a3 }), 5);
  moon.add(lights);
  const post = new Object3D();
  for (const [i, [x, z]] of (
    [
      [-3.14, -3.1],
      [-1.95, -12.78],
      [3.6, -16.93],
      [-3.23, -20.47],
      [2.43, -23.48],
    ] as const
  ).entries()) {
    timber(x, 0.66, z, 0.125, 1.32, 0.135, "#905646");
    for (const y of [1.3, 1.72]) timber(x, y, z, 0.39, 0.09, 0.39, "#61353a");
    timber(x, 1.82, z, 0.24, 0.14, 0.24, "#a76743");
    post.position.set(x, 1.51, z);
    post.updateMatrix();
    lights.setMatrixAt(i, post.matrix);
    const glow = new Sprite(new SpriteMaterial({ map: halo, blending: AdditiveBlending, opacity: 0.72, depthWrite: false }));
    glow.position.set(x, 1.51, z + 0.18);
    glow.scale.setScalar(1.65);
    moon.add(glow);
  }

  const logs = batch(day, new BoxGeometry(), 6);
  const leaves = batch(day, new IcosahedronGeometry(0.5), 540);
  const trunks = batch(day, new CylinderGeometry(0.46, 0.5, 1, 12), 72);
  for (const [x, z] of [
    [-2.9, -1.7],
    [2.55, -6.8],
    [1.35, -11.4],
    [-2.2, -17],
    [-2.75, -21.5],
    [3.31, -25],
  ] as const) {
    const h = 0.48 + random() * 0.44;
    trunks(x, h / 2, z, 1.35, h, 1.35, "#794738");
    for (let i = 0; i < 4; i++) trunks(x, h + 0.023 * i, z, 1.19 - 0.31 * i, 0.04, 1.19 - 0.31 * i, i % 2 ? "#c08450" : "#f6c480");
    for (let i = 0; i < 14; i++) {
      const dx = x + Math.sin(i * 1.7) * 0.93,
        dz = z + Math.cos(i * 1.7) * 0.75;
      const size = 0.35 + random() * 0.43;
      leaves(dx, 0.09, dz, 0.32, size, 0.32, i % 3 ? "#66b046" : "#aac655", Math.sin(i) * 0.78);
      if (i % 2 === 0) {
        for (let k = 0; k < 4; k++)
          leaves(
            dx + Math.cos(k * 1.57) * 0.074,
            size * 0.57 + Math.sin(k * 1.57) * 0.074,
            dz,
            0.125,
            0.13,
            0.122,
            i % 3 ? "#ffe947" : "#ff8b87",
          );
        leaves(dx, size * 0.57, dz + 0.084, 0.09, 0.09, 0.09, "#b64c29");
      }
    }
  }
  for (const [x, z] of [
    [3.48, -9.6],
    [-3.36, -14.5],
    [3.6, -22],
  ] as const) {
    for (let i = 0; i < 3; i++) {
      const y = i === 2 ? 0.46 : 0.16;
      const dx = x + (i === 2 ? 0 : i === 0 ? -0.17 : 0.17);
      trunks(dx, y, z, 0.33, 2.36, 0.33, "#764838", 0, 0, Math.PI / 2);
      trunks(dx, y, z + 1.183, 0.265, 0.04, 0.265, "#ffd080", 0, 0, Math.PI / 2);
    }
    for (const sign of [-1, 1]) logs(x + sign * 0.41, 0.31, z + 0.88, 0.072, 0.64, 0.08, "#8d5b41");
  }
}

function gingerbread(scene: Group) {
  const sweet = batch(scene, new IcosahedronGeometry(0.5, 1), 250);
  const colors = ["#fc2659", "#7adffb", "#fca724", "#70e483", "#ba7bff"];
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 19; i++) {
      const t = i / 19;
      const height = 0.27 + (i % 4 === 0 ? 0.12 : 0);
      sweet(s * 1.83 * t, 2.78 - t * 1.44, -4.04, 0.195, height, 0.21, "#fff8dd");
      if (i % 3 === 1) sweet(s * 1.83 * t, 2.9 - t * 1.44, -4.03, 0.18, 0.2, 0.2, colors[i % 5]!);
    }
    for (let i = 0; i <= 14; i++) {
      const y = 1.42 - i * 0.1;
      sweet(s * 1.52, y, -4.445, 0.16, 0.17, 0.16, i % 2 ? "#f31f4e" : "#fff7dd");
      const angle = Math.PI * 0.5 * Math.min(i / 7, 1);
      sweet(
        s * 0.465 * Math.sin(angle),
        0.92 + Math.cos(angle) * 0.465 - 0.114 * Math.max(0, i - 7),
        -4.42,
        0.14,
        0.16,
        0.15,
        i % 2 ? "#f31f4e" : "#fff7dd",
      );
    }
    for (let i = 0; i < 8; i++) {
      sweet(s * (0.62 + 0.125 * i), 0.1, -4.25, 0.15, 0.28, 0.21, colors[(i + 2) % 5]!);
      sweet(s * (0.63 + 0.11 * i), 0.63, -4.166, 0.14, 0.14, 0.13, "#fff3d3");
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 13) * Math.PI;
      sweet(s * (2.45 + 0.32 * Math.cos(a)), 1.18 + 0.32 * Math.sin(a), -4.57, 0.17, 0.17, 0.17, i % 2 ? "#fa174c" : "#fff8df");
      sweet(s * 2.77, i * 0.087, -4.57, 0.17, 0.17, 0.17, i % 2 ? "#fa174c" : "#fff8df");
    }
  }
  for (let i = 0; i < 16; i++) {
    const a = (2 * Math.PI * i) / 16;
    sweet(Math.sin(a) * 0.33, 1.98 + Math.cos(a) * 0.33, -4.41, 0.16, 0.16, 0.14, i % 2 ? "#ff72b1" : "#fff7dd");
  }
  const ripple = new RingGeometry(0.94, 1, 36);
  const knocks = [0, 0.39].map((delay) => {
    const ring = new Mesh(ripple, new MeshBasicMaterial({ color: 0xfff0a8, transparent: true, depthWrite: false }));
    ring.position.set(0, 1.07, -4.09);
    scene.add(ring);
    return { ring, delay };
  });
  return (arrival: number) => {
    for (const { ring, delay } of knocks) {
      const progress = (arrival - delay) / 0.68;
      ring.visible = progress > 0 && progress < 1;
      if (!ring.visible) continue;
      ring.scale.setScalar(0.16 + 0.83 * progress);
      ring.material.opacity = 1 - progress;
    }
  };
}

function undergrowth(scene: Group, random: () => number, long = false) {
  const blade = new BufferGeometry();
  blade.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([0, 0, 0, -0.5, 0.46, 0.15, 0, 1, 1, 0.5, 0.46, 0.15, 0, 0.52, 0.32]), 3),
  );
  blade.setIndex([0, 4, 1, 1, 4, 2, 2, 4, 3, 3, 4, 0]);
  blade.computeVertexNormals();
  const leaf = batch(scene, blade, 3400);
  const bud = batch(scene, new IcosahedronGeometry(0.5), 1500);
  for (let i = 0; i < 450; i++) {
    const x = random() * 15 - 7.5;
    const z = 4 - random() * (long ? 31 : 10);
    if (long ? Math.abs(x) < 3.85 || Math.abs(z - bridge) < 2 : Math.abs(x) < 3.95 && (z < 0.7 || x < 1.6)) continue;
    const h = random() * 0.43 + 0.17;
    const hue = ["#4ca893", "#358d90", "#79baa3", "#26748a", "#438575"][i % 5]!;
    for (let k = 0; k < 7; k++) leaf(x, 0, z, h * 0.44, h * (0.5 + random()), h * random(), hue, 0, k * 0.9 + i);
    if (i % 3 === 0) {
      for (let j = 0; j < 3; j++) {
        const y = h + 0.07 * j;
        const dx = x + j * 0.09;
        leaf(dx, 0, z, 0.032, y, 0.02, "#8abd82", 0, j * 0.8);
        bud(dx, y, z, 0.1, 0.14, 0.1, i % 2 ? "#d3a0ff" : "#ffc861");
      }
    }
  }
  const clusters: [number, number, number][] = long
    ? [
        [-3.23, 1.97, 1.08],
        [3.77, -2.62, 1.12],
        [-3.14, -5.7, 0.94],
        [3.92, -12.15, 1.1],
        [-3.58, -17.35, 1.26],
        [3.1, -19.35, 0.98],
        [-2.83, -23.9, 1.12],
      ]
    : [
        [-1.6, -1.7, 1.1],
        [1.05, 1, 0.94],
        [-3.4, 2.95, 1.32],
        [3.75, -1.55, 0.89],
        [-2.2, -4.11, 0.97],
        [2.5, -4.5, 1.05],
      ];
  for (const [x, z, r] of clusters) {
    for (let i = 0; i < 30; i++) {
      const dx = x + (random() - 0.5) * 1.13;
      const dz = z + (random() - 0.5) * 0.62;
      const h = r * (0.12 + random() * 0.27);
      leaf(dx, 0, dz, h * 0.58, h, h * 0.75, i % 3 ? "#49997d" : "#ade48a", 0, i * 1.75);
      if (i % 3 === 0) {
        bud(dx, h, dz, 0.055, 0.064, 0.063, "#ffd673");
        for (let j = 0; j < 5; j++)
          bud(dx + 0.05 * Math.cos(j * 1.257), h + 0.036 * Math.sin(j * 1.257), dz - 0.015, 0.066, 0.06, 0.055, "#ffefe9");
      }
    }
    for (let i = 0; i < 3; i++) {
      const w = r * (0.38 - i * 0.08);
      const dx = x - 0.26 + 0.31 * i;
      bud(dx, 0.45 * w, z, 0.43 * w, 1.15 * w, 0.43 * w, "#ffe5ba");
      bud(dx, w, z, 1.2 * w, 0.73 * w, 1.2 * w, "#fb5543");
      for (let j = 0; j < 5; j++)
        bud(dx + 0.35 * w * Math.cos(j * 1.26), 1.2 * w, z + 0.35 * w * Math.sin(j * 1.26), 0.17 * w, 0.15 * w, 0.17 * w, "#ffdfb6");
    }
  }
}

function atmosphere(scene: Group, home: Group, random: () => number) {
  const haze = paint(64, 64, (c) => wash(c, 32, 32, 32, "#ffffff"));
  const smoke = Array.from({ length: 6 }, () => {
    const puff = new Sprite(new SpriteMaterial({ map: haze, color: 0xffe6da, transparent: true, depthWrite: false }));
    home.add(puff);
    return puff;
  });
  for (const x of [-1.02, 0, 1.02]) {
    const light = new Sprite(
      new SpriteMaterial({ map: haze, color: 0xff912d, blending: AdditiveBlending, opacity: 0.6, depthWrite: false }),
    );
    light.position.set(x, x ? 0.98 : 1.9, -4.21);
    light.scale.setScalar(x ? 2 : 1.6);
    home.add(light);
  }
  const sparks = paint(32, 32, (c) => {
    wash(c, 16, 16, 16, "#ffd042ab");
    oval(c, 16, 16, 3, 3, "#fff8a0");
  });
  const locations = Array.from({ length: 55 }, () => new Vector3(random() * 13 - 6.5, random() * 1.7 + 0.22, random() * 8 - 5.7));
  const flies = new Points(
    new BufferGeometry().setFromPoints(locations),
    new PointsMaterial({
      size: 0.33,
      map: sparks,
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  scene.add(flies);
  const positions = flies.geometry.getAttribute("position");
  let time = 0;
  return (dt: number) => {
    time += dt;
    smoke.forEach((puff, i) => {
      const f = (time * 0.23 + i / smoke.length) % 1;
      puff.position.set(-1.07 - 0.7 * f + 0.11 * Math.sin(10 * f), 3.14 + f * 1.27, -5.62);
      puff.scale.setScalar(0.38 + f * 0.64);
      puff.material.opacity = 0.36 * (1 - f);
    });
    locations.forEach((p, i) => {
      positions.setXYZ(
        i,
        p.x + 0.26 * Math.sin(i + time),
        p.y + 0.14 * Math.sin(i * 7 + time * 1.73),
        p.z + 0.36 * Math.cos(time * 0.71 + i),
      );
    });
    positions.needsUpdate = true;
  };
}

function randomSource(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function paintedSurface(
  width: number,
  height: number,
  draw: (c: CanvasRenderingContext2D, random: () => number, chapter: Chapter) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d")!;
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return {
    map,
    redraw(chapter: Chapter) {
      c.clearRect(0, 0, width, height);
      c.save();
      draw(c, randomSource(814), chapter);
      c.restore();
      map.needsUpdate = true;
    },
  };
}

export function createForest(scene: Scene) {
  const random = randomSource(227);
  const fog = new Fog("#355779", 11.6, 24);
  scene.fog = fog;
  const moonlight = new DirectionalLight("#e0f4ff", 1.94);
  moonlight.position.set(4, 8, 2);
  const ambient = new HemisphereLight("#c6e8ff", "#bc7e9b", 1.78);
  scene.add(moonlight, ambient);
  const distance = paintedSurface(1536, 288, twilight);
  const clearing = paintedSurface(1024, 1024, meadow);
  const branches = paintedSurface(512, 768, (c, r, ch) => oak(c, r, palettes[ch]));
  const sky = new Mesh(new PlaneGeometry(32, 6), new MeshBasicMaterial({ map: distance.map, fog: false }));
  sky.position.set(0, 1.5, -9.98);
  const ground = new Mesh(new PlaneGeometry(20, 20), new MeshBasicMaterial({ map: clearing.map, fog: false }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(sky, ground);
  const trees = new InstancedMesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ map: branches.map, alphaTest: 0.45, side: DoubleSide }),
    60,
  );
  const tree = new Object3D();
  const treeline = new InstancedMesh(trees.geometry, trees.material, 8);
  scene.add(trees, treeline);
  trees.count = 0;
  treeline.count = 0;
  function plant(row: InstancedMesh, x: number, z: number, h: number, angle: number, shade: number) {
    tree.position.set(x, h * 0.5 - 0.04, z);
    tree.scale.set(h * 0.67, h, 1);
    tree.rotation.y = angle;
    tree.updateMatrix();
    row.setMatrixAt(row.count, tree.matrix);
    row.setColorAt(row.count++, new Color().setScalar(shade));
  }
  for (let i = 0; i < 30; i++) {
    for (const sign of [-1, 1]) {
      const x = sign * (i === 0 ? 4.66 : 5.25 + random() * 0.8 + (i % 2) * 1.3);
      plant(trees, x, 4 - i * 1.12, 5.25 + random() * 2.2, sign > 0 ? Math.PI - 0.46 : 0.48, 0.52 + random() * 0.8);
    }
  }
  // Include the whole route before the garden reduces the instance count.
  trees.computeBoundingSphere();
  for (const x of [-5.7, -4.3, -2.8, -1.7, 1.9, 3.1, 4.7, 5.9]) {
    plant(treeline, x, -6.3 - random() * 2.2, 4 + random() * 2, random() - 0.5, 0.84);
  }
  const home = new Group();
  const fence = new Group();
  const frosting = new Group();
  const moon = new Group(),
    day = new Group(),
    foliage = new Group(),
    flies = new Group();
  scene.add(home, fence, frosting, moon, day, foliage, flies);
  waypoints(moon, day, random);
  cottage(home, random);
  const walls = home.children.filter((piece) => piece instanceof Mesh);
  gardenFence(fence);
  roseGate(fence);
  const knock = gingerbread(frosting);
  undergrowth(foliage, random);
  const animate = atmosphere(flies, home, random);
  const thicket = new Group();
  undergrowth(thicket, random, true);
  scene.add(thicket);
  function update(dt: number, offset: number) {
    flies.position.z = offset;
    sky.position.z = offset - 9.98;
    // Reveal the whole facade together once the moving backdrop has passed the windows.
    const warmth = current === 1 ? Math.max(0, Math.min(1, -offset - 15.65)) : 1;
    home.visible = current === 3 || (current === 1 && warmth > 0);
    for (const wall of walls) {
      wall.material.transparent = warmth < 1;
      wall.material.opacity = warmth;
    }
    animate(dt);
  }
  let current: Chapter | undefined;
  function show(chapter: Chapter) {
    if (current === chapter) return;
    current = chapter;
    const palette = palettes[chapter];
    scene.background = new Color(palette.sky[0]);
    fog.color.set(palette.fog);
    ambient.color.set(chapter === 1 ? "#c6e8ff" : "#fff7ed");
    ambient.groundColor.set(chapter === 0 ? "#ffe09b" : "#bc7e9b");
    moonlight.color.set(["#fff0c9", "#e0f4ff", "#cff5ef", "#ffe5da"][chapter]!);
    const long = chapter === 1 || chapter === 2;
    home.visible = chapter === 3;
    home.scale.x = chapter === 3 ? 1.19 : 1;
    frosting.scale.x = home.scale.x;
    home.position.z = chapter === 1 ? -journey : 0;
    fence.visible = chapter === 0;
    frosting.visible = chapter === 3;
    moon.visible = chapter === 1;
    day.visible = chapter === 2;
    thicket.visible = long;
    foliage.visible = !long;
    treeline.position.z = long ? -journey : 0;
    ground.scale.y = long ? (20 + journey) / 20 : 1;
    ground.position.z = long ? -journey * 0.5 : 0;
    trees.count = long ? 60 : 24;
    distance.redraw(chapter);
    clearing.redraw(chapter);
    branches.redraw(chapter);
  }
  return { update, show, knock };
}
