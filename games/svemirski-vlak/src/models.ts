import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type XYZ = [number, number, number];
type Section = (p: T.Vector3, x: number, z: number, tangent: T.Vector3) => XYZ;
type Paint = string | T.Material;
export const PI = Math.PI,
  tau = 2 * PI,
  V = T.Vector3,
  UP = new V(0, 1, 0);
export const hues = ["#97eb33", "#36cafa", "#ff68aa", "#ff881e"];
const mats = new Map<string, T.Material>(),
  sprinkleShape = new T.SphereGeometry(1, 8, 5),
  sphere = new T.SphereGeometry(1, 20, 14),
  fine = new T.SphereGeometry(1, 40, 28);
const gold = "#ffb329",
  dark = "#321c4b",
  red = "#ef253a",
  aqua = "#12cddf",
  cream = "#fff0c1",
  black = "#251e45",
  white = "#ffffff";
function mat(c: Paint) {
  if (typeof c !== "string") return c;
  if (!mats.has(c))
    mats.set(
      c,
      c[0] === "!"
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : new T.MeshPhongMaterial({ color: c, specular: c === gold ? 0xffce81 : 0x434259, shininess: c === gold ? 38 : 48 }),
    );
  return mats.get(c)!;
}
function group(p?: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  p?.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(p: T.Object3D, geo: T.BufferGeometry, c: Paint, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat(c));
  p.add(m);
  m.position.set(x, y, z);
  return m;
}
export function ball(p: T.Object3D, c: Paint, x: number, y: number, z: number, w: number, h = w, d = w, hi = false) {
  const m = mesh(p, hi ? fine : Math.max(w, h, d) < 0.105 ? sprinkleShape : sphere, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function box(p: T.Object3D, c: Paint, x: number, y: number, z: number, w: number, h: number, d: number, r = 0.075) {
  return mesh(p, new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z);
}
function cyl(p: T.Object3D, c: Paint, x: number, y: number, z: number, rt: number, rb: number, h: number, axis = "y", seg = 24) {
  const m = mesh(p, new T.CylinderGeometry(rt, rb, h, seg), c, x, y, z);
  if (axis === "x") m.rotation.z = -PI / 2;
  if (axis === "z") m.rotation.x = PI / 2;
  return m;
}
function ring(p: T.Object3D, c: Paint, x: number, y: number, z: number, r: number, w: number, axis = "z") {
  const m = mesh(p, new T.TorusGeometry(r, w, 10, 40), c, x, y, z);
  if (axis === "x") m.rotation.y = PI / 2;
  if (axis === "y") m.rotation.x = PI / 2;
  return m;
}
function line(p: T.Object3D, c: Paint, pts: XYZ[], r: number) {
  const v = pts.map((a) => new V(...a));
  const m = mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(v), Math.max(7, v.length * 2), r, 8, false), c);
  ball(p, c, ...pts[0]!, r);
  ball(p, c, ...pts.at(-1)!, r);
  return m;
}
function star(p: T.Object3D, c: Paint, x: number, y: number, z: number, r: number) {
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) {
    let a = PI / 2 + (i * PI) / 5,
      R = i % 2 ? r * 0.54 : r;
    s[i ? "lineTo" : "moveTo"](Math.cos(a) * R, Math.sin(a) * R);
  }
  s.closePath();
  return mesh(
    p,
    new T.ExtrudeGeometry(s, { depth: 0.13 * r, bevelThickness: r * 0.12, bevelSize: r * 0.09, bevelSegments: 2 }),
    c,
    x,
    y,
    z,
  );
}
// Bake rigid pieces once to keep the number of GPU draw calls small on phones.
function bake(root: T.Group) {
  const bins: [T.BufferGeometry[], T.BufferGeometry[]] = [[], []];
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const m = o.material as T.MeshBasicMaterial | T.MeshPhongMaterial,
      geo: T.BufferGeometry = o.geometry.clone();
    // Keep indexed vertices when combining curved parts. Only flat faces need a sequential index.
    if (!geo.index) geo.setIndex(Array.from({ length: geo.getAttribute("position").count }, (_, i) => i));
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    geo.deleteAttribute("uv");
    const n = geo.getAttribute("position").count,
      cs = new Float32Array(n * 3);
    if (m.vertexColors && geo.getAttribute("color")) cs.set(geo.getAttribute("color").array);
    else for (let i = 0; i < n; i++) m.color.toArray(cs, i * 3);
    geo.setAttribute("color", new T.BufferAttribute(cs, 3));
    bins[m instanceof T.MeshBasicMaterial ? 1 : 0].push(geo);
  });
  root.clear();
  for (const k of [0, 1] as const)
    if (bins[k].length) {
      const geometry = mergeGeometries(bins[k])!;
      for (const g of bins[k]) g.dispose();
      mesh(
        root,
        geometry,
        k
          ? new T.MeshBasicMaterial({ vertexColors: true })
          : new T.MeshPhongMaterial({ vertexColors: true, shininess: 42, specular: 0x504460 }),
      );
    }
  return root;
}
export function lights(scene: T.Scene) {
  scene.add(new T.HemisphereLight(0xfffaff, 0xb496ed, 1.56));
  for (const [x, y, z, c, f] of [
    [-5, 8, 4, 0xffefd7, 2.1],
    [4, 3, -5, 0x88eaff, 2.65],
    [5, 4, 4, 0xffdbac, 0.8],
  ] as const) {
    const l = new T.DirectionalLight(c, f);
    l.position.set(x, y, z);
    scene.add(l);
  }
}
function chassis(p: T.Group, len: number, body: string) {
  box(p, dark, 0, 0.68, 0, 1.75, 0.28, len - 0.08);
  box(p, body, 0, 0.88, 0, 2.02, 0.29, len, 0.14);
  box(p, gold, 0, 0.75, 0, 2.05, 0.08, len - 0.05);
  for (const side of [-1, 1]) {
    for (const i of [-1, 1]) cyl(p, gold, 0.64 * side, 0.61, (i * len) / 2, 0.13, 0.13, 0.19, "z");
  }
}
function wheel(side: number, r: number) {
  const g = group();
  let x = side * 1.04;
  cyl(g, black, x, 0, 0, r, r, 0.25, "x");
  cyl(g, red, x + 0.112 * side, 0, 0, r * 0.91, r * 0.91, 0.101, "x");
  cyl(g, "#971827", x + 0.161 * side, 0, 0, r * 0.69, r * 0.69, 0.03, "x");
  ring(g, gold, x + 0.169 * side, 0, 0, r * 0.77, 0.035, "x");
  for (let i = 0; i < 4; i++) {
    const spoke = box(g, red, x + 0.18 * side, 0, 0, 0.065, 0.09, 1.47 * r, 0.03);
    spoke.rotation.x = (i * PI) / 4;
  }
  cyl(g, gold, x + 0.23 * side, 0, 0, r * 0.28, r * 0.28, 0.14, "x");
  return bake(g);
}
export function train(coach = false) {
  const g = group(),
    b = group(g),
    wheels: T.Group[] = [],
    rods: T.Group[] = [];
  const engine = !coach;
  chassis(b, engine ? 4.6 : 2.7, red);
  if (engine) {
    cyl(b, red, 0, 1.67, -0.7, 0.84, 0.84, 2.97, "z", 40);
    for (const z of [-2.17, -1.54, -0.05, 0.52]) cyl(b, gold, 0, 1.67, z, 0.876, 0.876, 0.108, "z", 40);
    cyl(b, "#9b2534", 0, 1.67, -2.27, 0.777, 0.777, 0.17, "z", 36);
    cyl(b, gold, 0, 1.67, -2.37, 0.68, 0.68, 0.12, "z", 36);
    star(b, "!#fff6a4", 0, 1.67, -2.53, 0.52);
    for (let j = -3; j <= 3; j++) box(b, gold, j * 0.25, 0.56, -2.43, 0.14, 0.81, 0.17).rotation.x = 0.45;
    box(b, gold, 0, 0.215, -2.61, 2.04, 0.13, 0.18);
    cyl(b, red, 0, 2.91, -1.65, 0.53, 0.26, 0.97);
    for (const [y, r] of [
      [2.52, 0.38],
      [3.38, 0.57],
    ] as const)
      cyl(b, gold, 0, y, -1.65, r, r, 0.125);
    cyl(b, "#412544", 0, 3.456, -1.65, 0.46, 0.46, 0.04);
    ball(b, gold, 0, 2.5, -0.51, 0.35, 0.37, 0.35);
    cyl(b, gold, 0, 2.49, -0.51, 0.4, 0.4, 0.14);
    ball(b, gold, 0, 2.9, -0.51, 0.105);
    box(b, red, 0, 1.95, 1.28, 1.93, 2.07, 1.76, 0.14);
    for (const side of [-1, 1]) {
      box(b, gold, side * 0.95, 2.29, 1.32, 0.08, 1.03, 1.16, 0.14);
      box(b, "#194673", side * 0.988, 2.29, 1.32, 0.08, 0.886, 1, 0.14);
      box(b, "#51d9ef", side * 1.031, 2.61, 1.32, 0.012, 0.08, 0.73);
      box(b, gold, side * 0.52, 2.27, 2.165, 0.81, 1.04, 0.08, 0.14);
      box(b, "#153e64", side * 0.52, 2.27, 2.207, 0.685, 0.91, 0.06, 0.1);
      box(b, "#26bcde", side * 0.52, 2.596, 2.244, 0.5, 0.068, 0.015);
      box(b, gold, side * 1.015, 1.32, 0.1, 0.07, 0.07, 1.6);
      for (let i = 0; i < 4; i++) ball(b, gold, side * 0.88, 1.57, -1.45 + 0.44 * i, 0.061);
      ball(b, "!#ff7864", side * 0.74, 1.21, 2.2, 0.115);
    }
    box(b, "#097c98", 0, 3.003, 1.24, 2.36, 0.18, 2.13);
    box(b, aqua, 0, 3.14, 1.24, 2.42, 0.34, 2.22, 0.16);
    ball(b, aqua, 0, 3.23, 1.24, 1.19, 0.25, 1.08);
    star(b, gold, 0, 1.37, 2.19, 0.295);
    cyl(b, gold, -0.64, 2.88, 0.21, 0.103, 0.08, 0.67);
    ball(b, gold, -0.64, 3.23, 0.21, 0.14);
  } else {
    box(b, "#9f243c", 0, 1.02, 0, 1.86, 0.24, 2.54);
    for (const i of [-1, 1]) {
      box(b, red, i * 0.884, 1.25, 0, 0.19, 0.68, 2.59);
      box(b, aqua, i * 0.905, 1.61, 0, 0.24, 0.14, 2.72);
      box(b, red, 0, 1.25, i * 1.21, 1.85, 0.68, 0.17);
      box(b, aqua, 0, 1.61, i * 1.24, 2, 0.14, 0.24);
      for (const j of [-1, 1]) box(b, gold, i * 0.895, 1.22, j * 1.19, 0.22, 0.74, 0.22);
      star(b, gold, 0, 1.24, i * 1.31, 0.27);
    }
  }
  bake(b);
  for (const side of [-1, 1]) {
    const r = engine ? 0.56 : 0.43,
      geo = wheel(side, r);
    const zs = engine ? [-1.42, 0, 1.42] : [-0.79, 0.79];
    zs.forEach((z) => {
      const w = geo.clone();
      w.position.set(0, r + 0.01, z);
      g.add(w);
      wheels.push(w);
    });
    if (engine) {
      const rod = group(g, side * 1.32, 0, 0);
      box(rod, "#c7e9f9", 0, 0, 0, 0.11, 0.132, 3, 0.06);
      for (const z of zs) cyl(rod, gold, 0, 0, z, 0.12, 0.12, 0.15, "x");
      rods.push(bake(rod));
    }
  }
  return {
    g,
    spin(distance: number) {
      const a = distance / (engine ? 0.56 : 0.43);
      for (const w of wheels) w.rotation.x = -a;
      for (const r of rods) {
        r.position.y = 0.57 + 0.28 * Math.sin(a);
        r.position.z = 0.28 * Math.cos(a);
      }
    },
  };
}

function eye(g: T.Group, x: number, y: number, z: number, r: number) {
  ball(g, white, x, y, z, r, r * 1.1, r * 0.77);
  ball(g, "#31214a", x + 0.014, y - 0.01, z + r * 0.56, r * 0.67, r * 0.76, r * 0.36);
  ball(g, "!#ffffff", x - r * 0.17, y + r * 0.25, z + r * 0.87, r * 0.186);
}
// Loft successive cross sections with a closed seam and smooth normals.
function loft(parent: T.Group, color: Paint, profile: [number, number, number?][], point: Section, steps: number, sides = 48) {
  const path = new T.CatmullRomCurve3(
    profile.map((p) => new V(...p)),
    false,
    "catmullrom",
    0.45,
  );
  const xyz = [],
    triangles = [];
  for (let j = 0; j <= steps; j++) {
    const t = j / steps,
      q = path.getPoint(t),
      tangent = path.getTangent(t);
    for (let i = 0; i < sides; i++) {
      const a = (tau * i) / sides;
      xyz.push(...point(q, Math.cos(a), Math.sin(a), tangent));
      if (j === steps) continue;
      const k = j * sides + i,
        next = j * sides + ((i + 1) % sides);
      triangles.push(k, k + sides, next, next, k + sides, next + sides);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  return mesh(parent, geo, color);
}

function hatBadge(h: T.Group, kind: number) {
  const medallion = group(h, 0, 0.252, 0.925);
  medallion.rotation.x = -0.26;
  const yellow = "#ffcc38";
  if (kind === 1) {
    star(medallion, yellow, 0, 0, 0.015, 0.226);
    ball(medallion, "#bdfbff", 0, 0, 0.074, 0.071, 0.071, 0.047);
    return;
  }
  const shape = new T.Shape();
  if (kind === 0) {
    shape.moveTo(0.084, 0.19);
    shape.bezierCurveTo(-0.267, 0.32, -0.365, -0.286, 0.066, -0.209);
    shape.quadraticCurveTo(0.155, -0.19, 0.186, -0.094);
    shape.bezierCurveTo(-0.059, -0.211, -0.151, 0.13, 0.084, 0.19);
  } else {
    shape.moveTo(0, -0.174);
    shape.bezierCurveTo(-0.06, -0.108, -0.278, 0.012, -0.184, 0.134);
    shape.bezierCurveTo(-0.126, 0.21, -0.032, 0.167, 0, 0.096);
    shape.bezierCurveTo(0.086, 0.257, 0.281, 0.154, 0.181, 0.009);
    shape.quadraticCurveTo(0.121, -0.086, 0, -0.174);
  }
  const geo = new T.ExtrudeGeometry(shape, { depth: 0.052, bevelThickness: 0.016, bevelSize: 0.02, bevelSegments: 3, curveSegments: 18 });
  mesh(medallion, geo, yellow);
  if (kind === 0) star(medallion, "#fff686", 0.119, 0.064, 0.043, 0.081);
}
function dressHat(h: T.Group, id: number) {
  const fabric = ["#6530bc", "#2947b3", "#9e247f"][id]!,
    lower = ["#392176", "#13276b", "#6c175b"][id]!,
    trim = ["#bf77ff", "#6aa1ff", "#ff8bc9"][id]!,
    silk = ["#93de33", "#26cbf4", "#ff4877"][id]!,
    side = [1, -1, 1][id]!;
  const brim: Section = (p, x, z) => {
    const r = p.x,
      wave = (0.072 * (x * x - z * z) + 0.062 * x + 0.055 * x * z) * (r / 1.53) ** 3;
    return [r * x, p.y + wave - 0.028 * z, r * z * 0.766];
  };
  loft(
    h,
    lower,
    [
      [0.42, -0.036],
      [1.22, -0.057],
      [1.504, -0.042],
      [1.566, -0.006],
      [1.52, 0.045],
      [1.216, 0.066],
      [0.43, 0.074],
    ],
    brim,
    20,
    64,
  );
  loft(
    h,
    fabric,
    [
      [1.54, 0.02],
      [1.5, 0.047],
      [1.18, 0.081],
      [0.84, 0.097],
      [0.44, 0.102],
    ],
    brim,
    12,
    64,
  );
  loft(
    h,
    trim,
    [
      [1.543, -0.049],
      [1.566, -0.028],
      [1.573, -0.006],
      [1.564, 0.014],
      [1.539, 0.032],
    ],
    brim,
    9,
    64,
  );

  // The tip curves down smoothly, while every section gets narrower.
  const curl = side,
    height = [1, 1.025, 0.973][id]!;
  const crown: XYZ[] = [
    [0, 0.025, 1.013],
    [0, 0.225, 0.913],
    [-0.038, 0.474, 0.798],
    [-0.064, 0.738, 0.668],
    [-0.019, 0.992, 0.515],
    [0.084, 1.206, 0.362],
    [0.24, 1.36, 0.259],
    [0.45, 1.424, 0.17],
    [0.652, 1.414, 0.108],
    [0.808, 1.352, 0.068],
    [0.892, 1.267, 0.031],
    [0.932, 1.194, 0.002],
  ];
  loft(
    h,
    fabric,
    crown.map(([x, y, r]) => [x * curl, y * height, r]),
    (p, x, z, t) => {
      const angle = Math.atan2(t.x, t.y) * T.MathUtils.smoothstep(0.64 - p.z, 0, 0.535);
      return [p.x + p.z * x * Math.cos(angle), p.y - p.z * x * Math.sin(angle), p.z * z * 0.937];
    },
    54,
    48,
  );
  const band: Section = (p, x, z) => [x * p.x - 0.048 * side * p.y, p.y + 0.065 * side * x, p.x * 0.961 * z];
  loft(
    h,
    silk,
    [
      [0.987, 0.102],
      [1, 0.127],
      [0.949, 0.239],
      [0.874, 0.39],
      [0.818, 0.412],
      [0.744, 0.39],
    ],
    band,
    15,
  );
  loft(
    h,
    "#ffc554",
    [
      [0.88, 0.37],
      [0.89, 0.39],
      [0.871, 0.418],
      [0.822, 0.428],
    ],
    band,
    7,
  );
  // Tiny gold stars sit just above the ribbon.
  for (const [x, y, z, size] of [
    [-0.31, 0.778, 0.579, 0.098],
    [0.231, 0.962, 0.51, 0.067],
    [0.022, 1.16, 0.469, 0.06],
  ] as const) {
    star(h, "#ffde68", side * x, y, z, size);
  }
  hatBadge(h, id);
}
function pinkEar(head: T.Group, side: number, c: string) {
  const ear = group(head, side * 0.95, 0.025, 0.065);
  ear.rotation.z = -side * 0.886;
  // The narrow end sits behind the cheek. The bowl opens outwards.
  const section: Section = (p, x, z) => [p.x * x, p.y, p.z * z];
  loft(
    ear,
    c,
    [
      [0.078, -0.16, 0.054],
      [0.192, 0.04, 0.14],
      [0.27, 0.342, 0.177],
      [0.26, 0.58, 0.164],
      [0.185, 0.751, 0.12],
      [0.077, 0.828, 0.065],
      [0.001, 0.843, 0.002],
    ],
    section,
    24,
  );
  loft(
    ear,
    "#ffc7b8",
    [
      [0.002, 0.086, 0.084],
      [0.104, 0.189, 0.144],
      [0.167, 0.413, 0.18],
      [0.135, 0.632, 0.149],
      [0.051, 0.733, 0.131],
      [0.001, 0.746, 0.122],
    ],
    (p, x, z) => [p.x * x, p.y, p.z + 0.033 * z],
    18,
  );
  ball(ear, "#ffbb29", 0, 0.12, 0.171, 0.089);
}

export function alien(id: number, mom = false) {
  const g = group(),
    c = hues[id]!;
  const F = group(g, 0, mom ? 0.03 : 0, 0);
  if (mom) F.scale.setScalar(0.78);
  const hue2 = ["#60a127", "#2869d6", "#d62379"][id]!;
  const hat = ["#7531bd", "#27429e", "#951478"][id]!;
  if (mom) {
    for (let i = -2; i <= 2; i++) ball(F, hat, i * 0.422, 0.012, -0.266, 0.436, 0.87, 0.43);
    cyl(F, hat, 0, -0.96, 0, 0.4, 1.04, 1.1);
    ball(F, gold, 0, -0.65, 0.68, 0.132);
    for (const i of [-1, 1]) {
      const a = group(F, i * 0.49, -0.69, 0.13);
      a.rotation.z = i * 1.24;
      cyl(a, hat, 0, -0.34, 0, 0.22, 0.33, 0.72);
      ball(a, c, 0, -0.82, 0, 0.19);
    }
    line(
      F,
      gold,
      [
        [1.24, -1.031, 0.22],
        [1.734, 0.052, 0.22],
      ],
      0.043,
    );
    star(F, "!#ffde45", 1.797, 0.155, 0.235, 0.197);
  } else {
    ball(F, c, 0, -0.62, 0, 0.66, 0.57, 0.53);
    ball(F, cream, 0, -0.65, 0.33, 0.49, 0.43, 0.24);
    for (const i of [-1, 1]) {
      ball(F, hue2, i * 0.43, -1, 0.19, 0.35, 0.19, 0.44);
      ball(F, c, i * 0.68, -0.46, 0.08, 0.23, 0.47, 0.23).rotation.z = -i * 0.94;
    }
  }
  ball(F, c, 0, 0.18, 0, 1.05, 0.86, 0.814, true);
  for (const i of [-1, 1]) {
    if (id === 0) {
      ball(F, c, i * 0.92, 0.17, 0.025, 0.365, 0.19, 0.18).rotation.z = i * 0.45;
      if (!mom) {
        line(
          F,
          c,
          [
            [i * 0.41, 0.75, 0],
            [i * 0.486, 1.06, 0],
            [i * 0.65, 1.27, 0],
          ],
          0.056,
        );
        ball(F, c, i * 0.65, 1.27, 0, 0.154);
      }
    } else if (id === 1) {
      const horn = group(F, i * 0.83, mom ? 0.47 : 0.7, mom ? 0.235 : 0);
      horn.rotation.z = -i * (mom ? 1.01 : 0.64);
      if (mom) horn.scale.set(1.04, 1.29, 1.04);
      cyl(horn, cream, 0, 0.24, 0, 0.055, 0.21, 0.53);
      ball(horn, cream, 0, 0.512, 0, 0.052);
      cyl(horn, gold, 0, 0.11, 0, 0.173, 0.205, 0.078);
      ball(F, c, i * 0.963, 0.16, 0, 0.18, 0.26, 0.25);
    } else if (mom) {
      pinkEar(F, i, c);
    } else {
      const ear = group(F, i * 1.016, 0.36, 0);
      ear.rotation.z = -i * 0.69;
      ball(ear, c, 0, 0.027, 0, 0.324, 0.612, 0.21);
      ball(ear, "#ffd3c6", 0, 0.048, 0.095, 0.226, 0.504, 0.14);
    }
    ball(F, "#ff8480", i * 0.61, -0.066, 0.617, 0.135, 0.064, 0.052);
  }
  if (id === 0) {
    eye(F, 0, 0.458, 0.696, 0.255);
    for (const i of [-1, 1]) eye(F, i * 0.503, 0.322, 0.634, 0.23);
  } else for (const i of [-1, 1]) eye(F, i * 0.36, 0.312, 0.712, 0.269);
  const smile = ball(F, dark, 0, -0.174, 0.748, 0.352, 0.165, 0.059);
  smile.geometry = smile.geometry.clone();
  const attr = smile.geometry.getAttribute("position");
  for (let j = 0; j < attr.count; j++) {
    const u = attr.getX(j);
    attr.setY(j, attr.getY(j) + 0.81 * u * u);
    attr.setZ(j, attr.getZ(j) - 0.35 * u * u);
  }
  smile.geometry.computeVertexNormals();
  ball(F, "#ff6173", 0, -0.245, 0.786, 0.2, 0.084, 0.031);
  for (let i of [-1, 1]) box(F, white, i * 0.067, -0.061, 0.806, 0.113, 0.093, 0.045, 0.02);
  if (mom) {
    const h = group(F, 0, 1.015, 0);
    h.rotation.z = [-0.042, 0.045, -0.013][id]!;
    dressHat(h, id);
  }
  return bake(g);
}
const sugar = ["#ffdb3b", "#ff4980", "#26eeee", "#fff5dc", "#9f55ff", "#7df24b"];
export function sweet(type: number, flavour = 0) {
  const g = group();
  if (type === 0) {
    ring(g, "#ef9534", 0, 0, 0, 0.763, 0.402);
    ring(g, ["#ff5296", "#42d9ff", "#a770fd", "#ffcc35", "#60ddac", "#fa8040"][flavour]!, 0, 0, 0.129, 0.748, 0.392);
    for (let j = 0; j < 27; j++) {
      let a = (j * tau) / 27,
        r = 0.736 + Math.sin(j * 3.89) * 0.19;
      ball(g, sugar[j % 6]!, r * Math.cos(a), r * Math.sin(a), 0.512, 0.086, 0.036, 0.038).rotation.z = j * 12.98;
    }
  } else if (type === 1) {
    cyl(g, cream, 0, -0.512, 0, 0.077, 0.077, 1.63);
    ball(g, white, 0, 0.396, 0, 0.913, 0.914, 0.21);
    const v: XYZ[] = [];
    for (let j = 0; j <= 70; j++) {
      const a = (j / 70) * tau * 2.35;
      v.push([j * 0.0119 * Math.cos(a), 0.396 + j * 0.0119 * Math.sin(a), 0.18]);
    }
    line(g, ["#fa3874", "#25baf0", "#9c51ea"][flavour]!, v, 0.106);
    if (flavour === 1) star(g, gold, 0, 0.4, 0.32, 0.49);
    if (flavour === 2) {
      for (let i = 0; i < 5; i++) ball(g, "#ffc397", Math.sin((i * tau) / 5) * 0.298, 0.4 + Math.cos((i * tau) / 5) * 0.298, 0.32, 0.206);
      ball(g, gold, 0, 0.4, 0.39, 0.188);
    }
  } else {
    for (const i of [-1, 1])
      cyl(g, [aqua, "#ffbd30", "#ff8ebc"][flavour]!, 0.934 * i, 0, 0, i === 1 ? 0.451 : 0.127, i === 1 ? 0.127 : 0.451, 0.583, "x", 9);
    ball(g, ["#8844e2", "#f54276", "#00bb94"][flavour]!, 0, 0, 0, 0.761, 0.622, 0.621);
    if (flavour === 1) {
      star(g, gold, 0, 0, 0.619, 0.461);
    } else if (flavour === 2) {
      for (const i of [-1, 0, 1]) ball(g, cream, i * 0.383, 0, 0.589 - Math.abs(i) * 0.07, 0.116);
    } else
      for (let i = -2; i <= 2; i++)
        ring(g, i % 2 ? white : "#ffb834", i * 0.27, 0, 0, Math.sqrt(1 - ((i * 0.27) / 0.777) ** 2) * 0.613, 0.052, "x");
  }
  return bake(g);
}
export function planet(index: number) {
  const g = group(),
    b = group(g);
  const base = ["#efaa56", "#45d1ef", "#e1ab64", "#632ba5"][index]!;
  ball(b, base, 0, 0, 0, 0.996, 0.996, 0.996, true);
  const icing = ["#ff599f", "#a8f3ff", "#8d384c", "#ae6ae8"][index]!;
  const cap = new T.SphereGeometry(1.02, 80, 24, 0, tau, 0, 1.42),
    pos = cap.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i)),
      f = cap.getAttribute("uv").getY(i);
    const t = (1 - f) * 1.42 + (Math.sin(a * 14) + 0.54 * Math.sin(a * 23 + 1.2)) * 0.154 * (1 - f) ** 6;
    const r = 1.025 + 0.015 * Math.sin(f * PI);
    pos.setXYZ(i, Math.sin(t) * Math.cos(a) * r, Math.cos(t) * r, Math.sin(t) * Math.sin(a) * r);
  }
  cap.computeVertexNormals();
  mesh(b, cap, icing);
  for (let i = 0; i < 86; i++) {
    const a = 2.4 * i,
      y = 0.36 + (0.64 * ((i * 17.27) % 13)) / 13,
      R = Math.sqrt(1 - y * y),
      n = new V(Math.cos(a) * R, y, Math.sin(a) * R);
    const sprinkle = ball(b, sugar[i % 6]!, ...n.clone().multiplyScalar(1.042).toArray(), 0.018, 0.059, 0.02);
    sprinkle.quaternion.setFromUnitVectors(new V(0, 0, 1), n);
    sprinkle.rotateZ(i * 7.77);
  }
  for (let j = 0; j < 3; j++) {
    const y = -0.245 - j * 0.25;
    ring(b, j === 1 ? icing : cream, 0, y, 0, Math.sqrt(1 - y * y) - 0.022, 0.052, "y");
  }
  bake(b);
  if (index < 3) {
    const decorations = [0, 1, 2].map((flavour) => sweet(index, flavour));
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6 + 0.26,
        v = new V(0.874 * Math.cos(a), 0.49, 0.874 * Math.sin(a)),
        o = group(g, ...v.clone().multiplyScalar(1.135).toArray());
      o.quaternion.setFromUnitVectors(UP, v);
      o.rotateY(-a + PI / 2);
      o.scale.setScalar(0.151 + (j % 2) * 0.048);
      o.add(decorations[j % 3]!.clone());
    }
  } else {
    const hat = witchHat();
    g.add(hat);
    hat.position.y = 0.91;
  }
  return g;
}
export function witchHat() {
  const hat = group();
  ball(hat, "#431284", 0, 0, 0, 1.05, 0.09, 1.05);
  cyl(hat, "#672299", 0, 0.47, 0, 0.023, 0.706, 1.16);
  cyl(hat, "#ff636a", 0, 0.154, 0, 0.479, 0.655, 0.228);
  star(hat, gold, 0, 0.126, 0.666, 0.169);
  return bake(hat);
}
