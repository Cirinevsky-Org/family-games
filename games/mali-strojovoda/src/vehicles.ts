import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  SphereGeometry,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { gap, tilt, type Point, type Trip } from "./route";

const ink = 0x202935,
  iron = 0x495264,
  rim = 0xabb8bf,
  red = 0xdf3226,
  gold = 0xffb52c,
  ivory = 0xffedb5;
const glass = 0x224359,
  teal = 0x008583,
  sides = [-1, 1];
const height = Math.sqrt(1 - tilt * tilt);

// Merge the parts that move together. Vertex colours keep each assembly to one draw call.
class Parts {
  items: BufferGeometry[] = [];
  part(shape: BufferGeometry, colour: number, x: number, y: number, z: number) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.translate(x, y, z);
    const n = g.getAttribute("position").count;
    const rgb = new Float32Array(n * 3),
      c = new Color(colour);
    for (let i = 0; i < n; i++) c.toArray(rgb, i * 3);
    g.setAttribute("color", new BufferAttribute(rgb, 3));
    this.items.push(g);
    if (g !== shape) shape.dispose();
  }
  box(c: number, x: number, y: number, z: number, w: number, h: number, d: number, r = 0, rotation = 0) {
    const g = r ? new RoundedBoxGeometry(w, h, d, 1, r) : new BoxGeometry(w, h, d);
    this.part(g.rotateZ(rotation), c, x, y, z);
  }
  drum(c: number, x: number, y: number, z: number, r: number, h: number, axis = "y", end = r) {
    const g = new CylinderGeometry(end, r, h, 20);
    if (axis === "x") g.rotateZ(-Math.PI / 2);
    if (axis === "z") g.rotateX(Math.PI / 2);
    this.part(g, c, x, y, z);
  }
  ball(c: number, x: number, y: number, z: number, r: number) {
    this.part(new SphereGeometry(r, 9, 7), c, x, y, z);
  }
  build() {
    const geo = mergeGeometries(this.items);
    for (const g of this.items) g.dispose();
    this.items = [];
    return geo;
  }
}
function frame(p: Parts, len: number, paint: number) {
  p.box(ink, 0, 20, 0, len, 10, 57, 3);
  p.box(paint, 0, 26, 0, len + 1, 7, 67, 2);
  for (const s of sides) {
    p.box(ink, s * (len / 2 + 4), 18, 0, 11, 7, 10);
    p.box(paint, (s * len) / 2, 19, 0, 5, 14, 66, 2);
    for (const k of sides) p.drum(iron, s * (len / 2 + 4), 20, 20 * k, 5, 7, "x");
  }
}
function plough(p: Parts) {
  for (const side of sides) {
    p.box(iron, 10, 0, side * 19, 32, 7, 6);
    // The wings meet 41 units ahead of the coupling and sweep back to the rail edges.
    const wing = (colour: number, y: number, width: number, h: number) => {
      p.part(new BoxGeometry(width, h, 60).rotateY((-side * Math.PI) / 6), colour, 26, y, side * 26);
    };
    wing(0xe43421, 0, 7, 35);
    wing(iron, -16, 11, 5);
    wing(gold, 16, 10, 5);
    p.box(ink, 11, 14, side * 51, 5, 50, 5);
    p.box(gold, 11, 36, side * 51, 7, 12, 7);
    p.box(ivory, 11, 25, side * 51, 6, 8, 6);
  }
}
function steam(p: Parts) {
  frame(p, 151, red);
  p.box(teal, -49, 48, 0, 49, 60, 64, 5);
  for (const s of sides) {
    p.box(gold, -49, 59, s * 32, 40, 28, 2, 1);
    p.box(glass, -49, 59, s * 33.5, 35, 23, 2, 1);
    p.box(gold, -49, 59, s * 35, 2, 23, 2);
    p.box(gold, -49, 37, s * 32, 46, 3, 2);
    for (const t of sides) p.box(glass, -49 + 24 * s, 60, t * 19, 3, 21, 13, 1);
  }
  p.box(0x005354, -49, 78, 0, 59, 5, 74, 2);
  p.box(teal, -49, 82, 0, 60, 9, 75, 4);
  p.drum(0x2d3946, 17, 48, 0, 24, 84, "x");
  for (const x of [-18, 14, 41, 57]) p.drum(gold, x, 48, 0, 24.6, 3, "x");
  p.drum(ink, 60, 48, 0, 21, 6, "x");
  p.drum(gold, 64, 48, 0, 13, 6, "x");
  p.drum(0xfff6c0, 68, 48, 0, 10, 4, "x");
  p.drum(ink, 42, 81, 0, 9, 30, "y", 13);
  p.drum(gold, 42, 94, 0, 14, 4);
  p.drum(ink, 42, 97, 0, 12, 4);
  p.drum(0x101320, 42, 99, 0, 9, 1);
  p.drum(gold, -4, 72, 0, 12, 16);
  p.ball(gold, -4, 79, 0, 11);
  for (const s of sides) p.box(teal, 5, 30, s * 28, 120, 7, 12, 3);
}
function motor(p: Parts, electric: boolean) {
  const c = electric ? 0x1767dd : 0xf3421f,
    end = electric ? -48 : 38;
  frame(p, 151, ink);
  p.box(c, 0, 46, 0, 152, 45, 68, 8);
  p.box(ivory, 0, 42, 0, 153, 9, 69, 4);
  p.box(c, end, 65, 0, 52, 31, 67, 6);
  p.box(glass, end, 68, 0, 53, 18, 68, 5);
  p.box(c, end, 80, 0, 54, 8, 70, 4);
  for (const s of sides) {
    p.box(c, end, 68, s * 34, 4, 22, 2);
    p.box(gold, 76, 51, s * 20, 3, 12, 17, 2);
    p.box(ivory, 78, 51, s * 20, 3, 8, 13, 2);
    for (let j = 0; j < 7; j++) p.box(iron, -20 + j * 6, 56, s * 34, 3, 11, 2);
  }
  if (electric) {
    p.box(c, 48, 66, 0, 53, 30, 67, 7);
    p.box(glass, 49, 67, 0, 53, 18, 68, 5);
    p.box(c, 47, 80, 0, 55, 8, 70, 4);
    p.box(iron, 0, 81, 0, 64, 4, 54, 2);
    for (const s of sides) {
      p.box(rim, -2, 94, s * 14, 40, 4, 3, 0, -0.59);
      p.box(rim, -2, 115, s * 14, 40, 4, 3, 0, 0.59);
    }
    p.box(ink, 15, 126, 0, 5, 4, 60, 1);
  } else {
    p.box(iron, -30, 69, 0, 78, 4, 53, 2);
    p.drum(ink, -42, 72, 0, 20, 4);
    for (let j = 0; j < 7; j++) p.box(iron, -42, 74, -15 + j * 5, Math.sqrt(330 - (15 - j * 5) ** 2) * 2, 2, 2);
    p.drum(ink, -6, 75, 0, 6, 16);
  }
}
function coach(p: Parts, freight: boolean) {
  frame(p, 129, freight ? teal : gold);
  if (freight) {
    p.box(0xad7147, 0, 30, 0, 126, 4, 61);
    for (const s of sides) {
      p.box(teal, s * 62, 42, 0, 4, 28, 66);
      p.box(teal, 0, 42, s * 31, 127, 28, 5);
      for (let j = -2; j <= 2; j++) p.box(0x105551, j * 29, 42, s * 34, 5, 30, 4);
      p.box(0x005558, 0, 56, s * 32, 129, 4, 5);
    }
  } else {
    p.box(0xffbf32, 0, 47, 0, 127, 42, 64, 5);
    p.box(ivory, 0, 57, 0, 128, 26, 66, 4);
    for (const s of sides) {
      for (let i = -2; i <= 2; i++) p.box(glass, i * 24, 55, s * 33, 19, 21, 2, 1);
      p.box(iron, s * 64, 49, 0, 2, 37, 22);
      p.box(0xa41f1f, 0, 70, s * 32, 135, 5, 9, 2);
    }
    p.box(red, 0, 74, 0, 135, 12, 73, 6);
    for (const x of [-42, 0, 42]) {
      p.drum(0xb7291c, x, 81, 0, 5, 3);
      p.drum(0xfc6444, x, 83, 0, 4, 2);
    }
  }
}
function passengers(p: Parts) {
  for (const s of sides) {
    const x = 0,
      z = 34 * s;
    p.box(0x1596ed, x, 48, z, 12, 5, 3, 1);
    p.ball(0xffc28c, x, 55, z, 6);
    p.box(0x633520, x, 60, z, 12, 5, 9, 2);
    for (const k of sides) p.ball(ink, x + k * 2.7, 55, z + s * 5.4, 1.1);
  }
}
function crates(p: Parts, level: number) {
  p.box(0xba6b2b, 0, 47, 0, 37, 27, 54, 2);
  p.box(0xf6be68, 0, 60, 0, 37, 3, 54);
  if (level === 3 || level === 5) {
    p.box(red, 0, 64, 0, 34, 16, 50, 3);
    p.box(gold, 0, 73, 0, 34, 2, 6);
    p.box(gold, 0, 73, 0, 6, 2, 50);
    for (const s of sides) p.ball(gold, s * 5, 76, 0, 5);
  } else if (level === 2) {
    for (const s of sides) {
      p.ball(0xff7910, 0, 65, s * 13, 13);
      p.drum(0x50661d, 0, 78, s * 13, 2, 6);
    }
  } else {
    for (const x of [-11, 0, 11])
      for (const dz of [-18, -6, 6, 18]) {
        p.ball(x === 0 ? 0xff4121 : 0xdd1812, x, 64, dz, 5.9);
        p.ball(0x5c921a, x + 1, 69, dz, 1.9);
      }
  }
}

export function createVehicles(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-640, 640, 360, -360, 1, 4000);
  camera.position.set(0, 2000 * tilt, 2000 * height);
  camera.lookAt(0, 0, 0);
  const light = new DirectionalLight(0xfff3db, 2.65);
  light.position.set(-600, 850, 340);
  scene.add(new HemisphereLight(0xfffeff, 0xdedffb, 1.95), light);
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.68 });
  const parts: BufferGeometry[] = [];
  let blade: Mesh | undefined;
  let cars: Group[] = [],
    wheels: Mesh[] = [],
    loads: Mesh[] = [];
  function reset() {
    for (const g of parts) g.dispose();
    for (const car of cars) scene.remove(car);
    parts.length = 0;
    cars = [];
    wheels = [];
    loads = [];
    blade = undefined;
  }
  function prepare(trip: Trip) {
    reset();
    const p = new Parts();
    function bake() {
      const g = p.build();
      parts.push(g);
      return g;
    }
    if (!trip.engine) steam(p);
    else motor(p, trip.engine === 2);
    const head = bake();
    coach(p, trip.freight);
    const wagon = bake();
    if (trip.freight) crates(p, trip.level);
    else passengers(p);
    const load = bake();
    function axle(isRed: boolean) {
      for (const s of sides) {
        p.drum(ink, 0, 0, 27 * s, 12, 8, "z");
        p.drum(rim, 0, 0, 31 * s, 11, 2, "z");
        p.drum(isRed ? red : iron, 0, 0, 33 * s, 9, 3, "z");
        if (isRed) for (let k = 0; k < 4; k++) p.box(0xa21c14, 0, 0, 35 * s, 17, 1.8, 2, 0, (k * Math.PI) / 4);
        p.drum(isRed ? gold : rim, 0, 0, s * 36, 4, 3, "z");
      }
      return bake();
    }
    const black = axle(false),
      driver = trip.engine === 0 ? axle(true) : black;
    for (let i = 0; i < 3; i++) {
      const group = new Group();
      group.add(new Mesh(i ? wagon : head, material));
      if (!i && trip.level === 3) {
        plough(p);
        blade = new Mesh(bake(), material);
        group.add(blade);
      }
      if (i) {
        for (const x of [-1, 0, 1]) {
          const m = new Mesh(load, material);
          m.position.x = x * (trip.freight ? 39 : 48);
          loads.push(m);
          group.add(m);
        }
      }
      for (const x of i ? [-42, 42] : [-52, -23, 23, 52]) {
        const pair = new Mesh(i ? black : driver, material);
        pair.position.set(x, 12, 0);
        group.add(pair);
        wheels.push(pair);
      }
      cars.push(group);
      scene.add(group);
    }
  }
  function draw(trip: Trip, view: Point) {
    if (blade) {
      const raised = 1 - trip.ploughProgress;
      blade.position.set(79, 20 + 6 * raised, 0);
      blade.rotation.z = raised * 0.75;
    }
    cars.forEach((car, i) => {
      const pose = trip.pose((1 - i) * gap);
      car.position.set(pose.x - view.x, 0, pose.y - view.y);
      car.rotation.y = -pose.angle;
    });
    wheels.forEach((m) => (m.rotation.z = -trip.travel / 12));
    loads.forEach((m, i) => {
      m.visible = i < trip.onboard;
    });
    renderer.render(scene, camera);
  }
  return { prepare, draw, reset, resize: (width: number) => renderer.setSize(width, Math.round((width * 9) / 16), false) };
}
