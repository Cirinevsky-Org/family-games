import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Keyboard } from "#shared/input/keyboard";
import { createChild } from "./children";

const tau = 2 * Math.PI;
const brass = 0xffbb39;
const iron = 0x41324e;
const wood = 0x783732;
const icing = 0xffebcf;
const paints = new MeshLambertMaterial({ vertexColors: true });
const bright = new MeshBasicMaterial({ vertexColors: true });
const ball = new SphereGeometry(1, 10, 7);
const bud = new SphereGeometry(1, 6, 4);
const patch = new CircleGeometry(1, 10).rotateX(-Math.PI / 2);
const box = new BoxGeometry();

function ease(t: number) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

class Pieces {
  private shapes: BufferGeometry[] = [];

  private readonly round: BufferGeometry;

  constructor(round: BufferGeometry = ball) {
    this.round = round;
  }

  add(color: number, x: number, y: number, z: number, geometry: BufferGeometry) {
    geometry.translate(x, y, z);
    geometry.deleteAttribute("uv");
    const normals = geometry.getAttribute("normal");
    const colors = new Float32BufferAttribute(new Float32Array(normals.count * 3), 3);
    const tint = new Color(color);
    for (let i = 0; i < normals.count; i++) {
      const shade = 0.9 + 0.1 * normals.getY(i);
      colors.setXYZ(i, tint.r * shade, tint.g * shade, tint.b * shade);
    }
    geometry.setAttribute("color", colors);
    if (!geometry.index) geometry.setIndex(Array.from({ length: normals.count }, (_, i) => i));
    this.shapes.push(geometry);
  }

  oval(color: number, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
    const shape = this.round === ball && Math.max(w, h, d) < 0.18 ? bud : this.round;
    this.add(color, x, y, z, shape.clone().scale(w, h, d).rotateZ(tilt));
  }

  block(color: number, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
    this.add(color, x, y, z, box.clone().scale(w, h, d).rotateZ(tilt));
  }

  post(color: number, x: number, y: number, z: number, r: number, h: number, top = r) {
    this.add(color, x, y, z, new CylinderGeometry(top, r, h, 12));
  }

  make(parent: Group | Scene, material: MeshLambertMaterial | MeshBasicMaterial = paints) {
    const result = new Mesh(mergeGeometries(this.shapes), material);
    parent.add(result);
    this.shapes.length = 0;
    return result;
  }
}

function kitchen(parent: Group) {
  const room = new Pieces();
  room.block(0x753736, 0, 0, -0.5, 14, 0.15, 9);
  for (let i = -10; i <= 10; i++) {
    room.block(i % 2 ? 0xb46742 : 0xcc8050, i * 0.59, 0.08, 0, 0.58, 0.04, 8);
    room.block(i % 2 ? 0xc97455 : 0xd7805b, i * 0.59, 2.45, -2.35, 0.59, 5, 0.25);
  }
  for (const x of [-4.6, -1.6, 1.6, 4.6]) room.block(wood, x, 2.4, -2.1, 0.22, 5, 0.24);
  for (const side of [-1, 1]) {
    const x = side * 3.03;
    room.block(wood, x, 0.61, -1.6, 2.65, 1, 1.05);
    room.block(0xa34b38, x, 1.08, -1.6, 2.82, 0.18, 1.22);
    for (const row of [0.41, 0.84]) {
      room.block(0x256362, x, row, -1.05, 2.55, 0.38, 0.08);
      for (const dx of [-0.62, 0.62]) room.oval(brass, x + dx, row, -0.98, 0.07, 0.07, 0.07);
    }
    room.block(wood, x, 2.28, -1.88, 2.77, 0.14, 0.65);
    for (let i = -2; i <= 2; i++) {
      const j = x + i * 0.49;
      const height = 0.36 + (i % 2 === 0 ? 0.16 : 0) + side * i * 0.044;
      const color = [0x499a99, 0xbd3540, 0xffb644, 0x548e7c, 0xc45352][i + 2]!;
      room.post(color, j, 2.35 + height / 2, -1.8, 0.2, height, 0.17);
      room.post(icing, j, 2.35 + height / 2, -1.8, 0.2, 0.15);
      room.post(wood, j, 2.37 + height, -1.8, 0.2, 0.1);
      room.oval(brass, j, 2.45 + height, -1.8, 0.065, 0.065, 0.065);
      for (let k = -1; k <= 1; k++) {
        const px = j + k * 0.14;
        room.oval(icing, px, 2.21, -1.54, 0.1, 0.105, 0.05);
      }
    }
    for (let i = 0; i < 4; i++) {
      const px = x + side * (i * 0.39 - 0.4);
      const length = i % 2 ? 0.25 : 0.44;
      room.post(iron, px, 2.2 - length / 2, -1.67, 0.026, length);
      room.oval(0x893428, px, 2.05 - length, -1.67, 0.18, 0.18, 0.07);
      room.oval(0xe78748, px, 2.05 - length, -1.64, 0.142, 0.142, 0.07);
    }
    const pot = x - side * 0.82;
    room.oval(0x304355, pot, 1.39, -1.43, 0.37, 0.27, 0.32);
    room.post(0x202235, pot, 1.58, -1.43, 0.34, 0.075);
    room.oval(0xe2655a, pot, 1.63, -1.43, 0.3, 0.055, 0.29);
    room.block(0xffbf75, pot + side * 0.19, 1.77, -1.42, 0.05, 0.59, 0.05, -side * 0.4);
    for (let i = 0; i < 3; i++) {
      const px = x + side * i * 0.48;
      room.post(0xad473a, px, 1.28, -1.29, 0.14, 0.22, 0.19);
      room.oval(icing, px, 1.39, -1.29, 0.21, 0.13, 0.21);
      room.oval(0xc22535, px, 1.54, -1.29, 0.074, 0.074, 0.074);
    }
  }
  room.oval(0xffce81, 0, 2.35, -2.17, 1.12, 1.14, 0.05);
  room.add(wood, 0, 2.35, -2.11, new TorusGeometry(1.13, 0.1, 8, 36));
  room.block(wood, 0, 2.35, -2.1, 2.22, 0.08, 0.09);
  room.block(wood, 0, 2.35, -2.1, 0.08, 2.22, 0.09);
  room.oval(0x903741, 0, 0.104, 0.26, 2.56, 0.03, 1.44);
  room.oval(0xf89759, 0, 0.113, 0.26, 2.32, 0.032, 1.22);
  room.oval(0x9b3440, 0, 0.124, 0.26, 2.21, 0.034, 1.12);
  room.oval(0x562535, -1.42, 0.151, 0.28, 0.48, 0.015, 0.26);
  room.oval(0x532537, 0.56, 0.156, -0.28, 1.4, 0.02, 0.83);
  room.block(wood, 0, 0.12, 1.92, 6, 0.32, 1.44);
  room.block(0xd98850, 0, 0.29, 1.92, 6.05, 0.07, 1.47);
  room.block(0x196068, 0, 0.34, 1.92, 4.27, 0.04, 1.46);
  for (const side of [-1, 1]) {
    room.block(0x4e9591, 1.992 * side, 0.362, 1.92, 0.043, 0.012, 1.46);
    for (let i = 0; i < 6; i++) room.oval(0xf8c678, 1.883 * side, 0.362, 1.32 + i * 0.214, 0.034, 0.012, 0.046);
    for (let i = 0; i < 3; i++) {
      const x = side * (2.483 + i * 0.157);
      const z = 1.46 + i * 0.308;
      room.post(0xb6542d, x, 0.398, z, 0.24, 0.14);
      room.post(0xf5ab55, x, 0.462, z, 0.232, 0.052);
      room.add(icing, x, 0.494, z, new TorusGeometry(0.152, 0.018, 4, 14).rotateX(Math.PI / 2));
      room.oval(i % 2 ? 0x008e87 : 0xd73944, x, 0.497, z, 0.082, 0.05, 0.073);
    }
  }
  for (let i = -1; i <= 1; i++) {
    room.oval(0x15344a, i * 1.2, 0.365, 1.95, 0.47, 0.015, 0.3);
    room.oval(0x22505d, i * 1.2, 0.375, 1.95, 0.42, 0.015, 0.25);
  }

  const gate = new Pieces();
  for (const y of [0.24, 2.15]) {
    room.block(iron, 0.58, y, -0.33, 2.02, 0.13, 1.55);
    room.block(0xbe7841, 0.58, y, 0.46, 2.02, 0.046, 0.04);
    gate.block(iron, 0.94, y, 0, 1.88, 0.1, 0.13);
  }
  for (const x of [-0.36, 1.52]) {
    for (let i = 0; i < 5; i++) room.post(iron, x, 1.21, 0.41 - 0.36 * i, i === 0 ? 0.074 : 0.039, 1.96);
    room.oval(brass, x, 2.26, 0.41, 0.086, 0.1, 0.086);
  }
  for (let i = 0; i <= 5; i++) {
    const x = (1.88 * i) / 5;
    room.post(iron, x - 0.36, 1.21, -1.05, 0.043, 1.96);
    gate.post(iron, x, 1.21, 0, 0.039, 1.86);
    gate.oval(0xc98040, x, 1.96, 0, 0.058, 0.058, 0.058);
    gate.oval(0xc98040, x, 0.4, 0, 0.058, 0.058, 0.058);
  }
  room.make(parent);
  const door = gate.make(parent);
  door.position.set(-0.36, 0, 0.5);
  return door;
}

function emblem(index: number) {
  const shape = new Shape();
  if (index === 0) {
    shape.moveTo(0, -1);
    shape.bezierCurveTo(-0.18, -0.81, -1.1, -0.12, -1.1, 0.4);
    shape.bezierCurveTo(-1.1, 1.06, -0.32, 1.2, 0, 0.58);
    shape.bezierCurveTo(0.32, 1.2, 1.1, 1.06, 1.1, 0.4);
    shape.bezierCurveTo(1.1, -0.12, 0.18, -0.81, 0, -1);
  } else {
    const count = index === 1 ? 4 : 10;
    for (let i = 0; i < count; i++) {
      const angle = (tau * i) / count;
      const radius = i % 2 && index === 2 ? 0.53 : 1.1;
      const x = Math.sin(angle) * radius;
      const y = Math.cos(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
  }
  return new ExtrudeGeometry(shape, { curveSegments: 7, depth: 0.23, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 1 });
}

const lockOrder = [1, 0, 2];

function makeKeys(parent: Group) {
  return [0xf92953, 0x0096ff, 0xffc90c].map((tint, i) => {
    const motif = emblem(i);
    const lock = new Pieces();
    const key = new Pieces();
    lock.add(brass, 0, 0.24, 0, new TorusGeometry(0.205, 0.062, 8, 22));
    lock.oval(iron, 0, 0, 0, 0.468, 0.465, 0.1);
    lock.oval(brass, 0, 0, 0.052, 0.438, 0.432, 0.105);
    lock.add(tint, 0, 0, 0.158, motif.clone().scale(0.352, 0.352, 0.29));
    lock.oval(iron, 0, 0.041, 0.239, 0.069, 0.068, 0.018);
    lock.block(iron, 0, -0.045, 0.242, 0.065, 0.13, 0.022);
    key.post(brass, 0, -0.205, 0, 0.05, 0.54);
    for (const y of [-0.42, -0.32]) key.block(brass, 0.085, y, 0, 0.19, 0.064, 0.088);
    key.add(brass, 0, 0.132, 0, motif.clone().scale(0.302, 0.302, 0.23));
    key.add(tint, 0, 0.132, 0.065, motif.clone().scale(0.251, 0.251, 0.17));
    key.oval(0xfffad6, -0.068, 0.237, 0.116, 0.048, 0.026, 0.01, 0.48);
    const padlock = lock.make(parent);
    padlock.position.set(-0.268, 1.507, 0.6);
    return { key: key.make(parent), padlock };
  });
}

const start = new Vector3(-2.09, 0, 1.27);
const landing = new Vector3(1.74, 0, 1.14);
const pairs = [-1.01, 0.27, 1.55].map((x) => [new Vector3(x, 0, -1.52), new Vector3(x, 0, 1.94)]);
const flowerOrder = [0, 1, 0, 1, 0, 1];

function river(parent: Group) {
  const banks = new Pieces();
  const water = new Pieces(patch);
  const ripples = new Pieces(patch);
  const reeds = new Pieces(bud);
  let seed = 41;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  water.block(0x289cb1, 0, -0.18, 0, 30, 0.34, 48);
  for (let i = 0; i < 145; i++) {
    const x = random() * 6.4 - 3.2;
    const z = random() * 14 - 9;
    const w = random() * 0.54 + 0.08;
    const tone = Math.abs(x) > 2.45 ? 0x147a91 : i % 2 ? 0x5bcfd2 : 0x37b7bb;
    water.oval(tone, x, -0.012 + i * 0.00006, z, w, 1, w * 0.31);
    if (i % 3 === 1) ripples.oval(i % 2 ? 0xecffe7 : 0x94eeee, x, 0.011, z + 0.12, w * 0.7, 0.006, 0.023);
  }
  for (const side of [-1, 1]) {
    const edge = side * 2.85;
    banks.block(0xc99759, side * 6.83, -0.08, -1.5, 8, 0.68, 20);
    banks.block(0x9aca52, side * 6.92, 0.235, -1.5, 8, 0.18, 20);
    for (let i = 0; i < 32; i++) {
      const z = 5.2 - 0.48 * i;
      const x = edge + side * (0.315 + Math.sin(i * 0.59 + side) * 0.155);
      banks.oval(i % 2 ? 0xad8151 : 0xddac68, x, 0, z, 0.54, 0.306, 0.64);
      banks.oval(i % 2 ? 0x94c341 : 0xb9d950, x, 0.222, z, 0.47, 0.135, 0.53);
      if (z > -0.87 && z < 2.66) continue;
      for (let k = -1; k <= 1; k++) {
        const rx = x - side * (0.44 + random() * 0.26);
        const h = random() * 0.39 + 0.38;
        const color = k ? 0x368255 : 0x68a134;
        reeds.oval(color, rx, h * 0.42, z - k * 0.11, 0.072, h * 0.58, 0.043, k * 0.44);
        if (k === 0 && i % 2 === 0) {
          reeds.post(0x466628, rx, h / 2, z, 0.018, h);
          reeds.oval(0x973b20, rx, h, z, 0.054, 0.157, 0.055);
        }
      }
      banks.oval(0x638278, x - side * 0.61, 0.023, z - 0.14, 0.21, 0.14, 0.21);
    }
    for (let i = 0; i < 52; i++) {
      const x = edge + side * (0.32 + random() * 2.6);
      const z = random() * 8 - 3.94;
      if (Math.abs(x) < 3.94 && z > -1 && z < 2.55) continue;
      const color = [0xff5677, 0xffcb27, 0xfffdee][i % 3]!;
      banks.oval(0x3d8745, x, 0.4, z, 0.145, 0.055, 0.094, 0.41);
      banks.oval(color, x, 0.485, z, 0.096, 0.068, 0.095);
      banks.oval(brass, x, 0.537, z + 0.024, 0.049, 0.033, 0.048);
    }
    for (let i = 0; i < 12; i++) {
      const x = side * (2.68 + (i % 4) * 1.4 + random() * 0.6 - Math.floor(i / 4) * 1.08);
      const z = -3.1 - Math.floor(i / 4) * 2.6 - random();
      const height = 2.56 + random() * 1.71;
      banks.post(0x825232, x, height * 0.45, z, 0.275, height * 0.92, 0.13);
      banks.oval(0x427c4c, x, height, z, 1.5, 1.58, 1.22);
      banks.oval(0x78ae36, x + 0.42, height + 0.45, z + 0.32, 1.24, 1.34, 1.18);
      banks.oval(0xadcd44, x - 0.56, height + 0.68, z + 0.6, 1.22, 1.17, 1.01);
      banks.oval(0x429553, x, 0.6, z, 0.97, 0.74, 0.83);
    }
    for (let i = 0; i < 11; i++) {
      const z = -1.93 + i * 0.53;
      const x = side * (4.72 + Math.sin(i * 0.5 + side * 0.32) * 0.38 + random() * 0.3);
      const h = 0.78 + random() * 0.32;
      banks.oval(0x186c50, x, 0.55, z, 0.84, 0.67, 0.76);
      banks.oval(i % 2 ? 0x428f42 : 0x69a93f, x + 0.14, h, z, 0.73, 0.5, 0.68);
      for (let j = 0; j < 5; j++) {
        const px = x - side * (0.12 + random() * 0.38);
        const pz = z + 0.14 + random() * 0.17;
        banks.oval(i % 3 ? 0xffc783 : 0xff8299, px, h + 0.42, pz, 0.085, 0.089, 0.091);
      }
    }
  }
  water.make(parent, bright);
  banks.make(parent);
  const pads = [0, 1].map((index) => {
    const pad = new Pieces();
    pad.add(0x0b7056, 0, 0, 0, new CylinderGeometry(0.56, 0.59, 0.064, 28, 1, false, 0.66, tau - 0.42));
    pad.add(0x85cb3c, 0, 0.041, 0, new CylinderGeometry(0.526, 0.55, 0.031, 28, 1, false, 0.66, tau - 0.42));
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8;
      pad.add(0xbde354, 0, 0.06, 0, new BoxGeometry(0.02, 0.009, 0.43).translate(0, 0, 0.215).rotateY(a));
    }
    const lily = pad.make(parent);
    lily.rotation.y = index * 2.1;
    return lily;
  });
  const flower = new Pieces();
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10;
    flower.add(
      i % 2 ? 0xff658e : 0xffc7cf,
      0,
      0,
      0,
      ball.clone().scale(0.087, 0.063, 0.172).rotateX(-0.57).translate(0, 0.13, 0.14).rotateY(a),
    );
  }
  flower.oval(0xffbf25, 0, 0.173, 0, 0.132, 0.104, 0.132);
  return { pads, blossom: flower.make(parent), reeds: reeds.make(parent), ripples: ripples.make(parent, bright) };
}

function makeSwan(parent: Group) {
  const bird = new Group();
  parent.add(bird);
  const white = 0xfffefd;
  const body = new Pieces();
  body.oval(white, 0, 0.257, 0, 0.72, 0.34, 0.417);
  body.oval(white, -0.515, 0.388, 0, 0.39, 0.157, 0.273, -0.48);
  body.oval(white, 0.475, 0.46, 0, 0.229, 0.318, 0.212, -0.45);
  const neck = new CatmullRomCurve3([
    new Vector3(0.52, 0.49, 0),
    new Vector3(0.64, 0.76, 0),
    new Vector3(0.52, 1.12, 0),
    new Vector3(0.56, 1.36, 0),
    new Vector3(0.702, 1.47, 0),
  ]);
  body.add(white, 0, 0, 0, new TubeGeometry(neck, 14, 0.117, 10));
  for (const side of [-1, 1]) {
    body.oval(0xdce9fa, -0.122, 0.35, side * 0.3, 0.484, 0.22, 0.168, -0.19);
    for (let i = 0; i < 4; i++)
      body.oval(white, -0.27 + 0.062 * i, 0.535 - 0.079 * i, side * 0.381, 0.45 - i * 0.046, 0.103, 0.103, -0.5 + i * 0.12);
  }
  body.make(bird);
  const head = new Pieces();
  head.oval(white, 0, 0, 0, 0.229, 0.207, 0.195);
  head.oval(0x282034, 0.184, -0.012, 0, 0.081, 0.116, 0.135, -0.27);
  head.oval(0xff7617, 0.326, -0.089, 0, 0.151, 0.068, 0.098, -0.37);
  for (const side of [-1, 1]) {
    head.oval(0x221d30, 0.074, 0.018, side * 0.176, 0.046, 0.053, 0.024);
    head.oval(0xffffff, 0.087, 0.033, side * 0.196, 0.013, 0.015, 0.009);
  }
  const face = head.make(bird);
  face.position.set(0.716, 1.46, 0);
  const wake = new Pieces();
  wake.oval(0x10768c, 0, 0.013, 0, 0.775, 0.019, 0.418);
  for (let i = 0; i < 2; i++)
    wake.add(0xa6f5eb, -0.21 * i, 0.032, 0, new TorusGeometry(0.644 + i * 0.198, 0.015, 5, 32).rotateX(Math.PI / 2).scale(1.19, 1, 0.747));
  return { bird, face, wake: wake.make(parent, bright) };
}

function kitchenGame(parent: Group) {
  const keys = makeKeys(parent);
  const door = kitchen(parent);
  return { door, keys };
}

function riverGame(parent: Group) {
  return { ...river(parent), ...makeSwan(parent) };
}

export function createEscape(
  keyboard: Keyboard,
  canvas: HTMLCanvasElement,
  onCount: (count: number) => void,
  finish: () => void,
  effect: (name: "unlock" | "wrong" | "water") => void,
) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 16 / 9, 0.1, 44);
  const room = new Group();
  const shore = new Group();
  const boy = createChild(false);
  const girl = createChild(true);
  const sun = new DirectionalLight(0xffe6b6, 2.08);
  sun.position.set(-4, 7, 4);
  const sky = new HemisphereLight(0xfff8ec, 0xe59a75, 1.94);
  const ring = new Mesh(new TorusGeometry(0.64, 0.042, 6, 40), new MeshBasicMaterial());
  scene.add(room, shore, sun, sky, boy.root, girl.root, ring);
  const glint = new Pieces(bud);
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    const x = 0.54 * Math.sin(a);
    const y = 0.54 * Math.cos(a);
    glint.oval(0xffea70, x, y, 0, 0.085, 0.021, 0.014);
    glint.oval(0xfffadd, x, y, 0, 0.021, 0.1, 0.014);
  }
  const sparkles = glint.make(scene, bright);
  const projected = new Vector3();
  let locks: ReturnType<typeof kitchenGame> | undefined;
  let crossing: ReturnType<typeof riverGame> | undefined;
  let count = 0;
  let time = 0;
  let waiting = 0;
  let wrong = -1;
  let choice = -1;
  let guidedAt = Infinity;
  let elapsed = 0;
  let animating = false;
  let finished = false;

  function reset(chapter: 4 | 5) {
    count = time = waiting = elapsed = 0;
    wrong = choice = -1;
    guidedAt = Infinity;
    finished = animating = false;
    room.visible = chapter === 4;
    shore.visible = !room.visible;
    if (room.visible) {
      locks ??= kitchenGame(room);
      scene.background = new Color(0x743135);
      scene.fog = null;
      sky.groundColor.set(0xff9371);
      camera.position.set(0, 2.62, 6.46);
      camera.lookAt(0, 1.16, 0);
    } else {
      crossing ??= riverGame(shore);
      scene.background = new Color(0xb9f9ff);
      scene.fog = new Fog(0xbdf7ed, 11.6, 22.8);
      sky.groundColor.set(0xb9dddd);
      camera.position.set(0, 6.18, 9.04);
      camera.lookAt(0, 0.57, 0);
    }
    camera.updateMatrixWorld();
    for (const child of [boy, girl]) child.root.scale.setScalar(room.visible ? 1.18 : 0.97);
    onCount(0);
  }

  function answer() {
    return (room.visible ? lockOrder : flowerOrder)[count]!;
  }

  function position(index: number) {
    return room.visible ? locks!.keys[index]!.key.position : pairs[count % 3]![index]!;
  }

  function select(index: number) {
    choice = index;
    wrong = -1;
    waiting = 0;
  }

  function confirm() {
    if (finished || animating) return;
    if (choice < 0) {
      waiting = 4;
      return;
    }
    waiting = 0;
    if (choice !== answer()) {
      wrong = choice;
      effect("wrong");
      return;
    }
    effect(room.visible ? "unlock" : "water");
    wrong = choice = -1;
    guidedAt = Infinity;
    elapsed = 0;
    animating = true;
  }

  function guide() {
    if (finished || animating) return;
    if (guidedAt === Infinity) guidedAt = time;
    else if (time - guidedAt >= 1.2) {
      select(answer());
      confirm();
    }
  }

  function hint() {
    return !animating && (waiting >= 4 || guidedAt !== Infinity || wrong >= 0);
  }

  function point(x: number, y: number) {
    if (finished || animating) return;
    const rect = canvas.getBoundingClientRect();
    function distance(point: Vector3) {
      projected.copy(point).project(camera);
      const dx = x - rect.left - ((projected.x + 1) * rect.width) / 2;
      const dy = y - rect.top - ((1 - projected.y) * rect.height) / 2;
      return Math.hypot(dx, dy);
    }
    let closest = Math.max(26, rect.height * (room.visible ? 0.18 : 0.118));
    let chosen = -1;
    for (let i = 0; i < (room.visible ? 3 : 2); i++) {
      if (room.visible && lockOrder.indexOf(i) < count) continue;
      const d = distance(position(i));
      if (d < closest) {
        closest = d;
        chosen = i;
      }
    }
    if (chosen < 0) {
      waiting = 4;
      return;
    }
    select(chosen);
    confirm();
  }

  function completed() {
    waiting = elapsed = 0;
    animating = false;
    onCount(++count);
  }

  function updateKitchen(dt: number, { door, keys }: ReturnType<typeof kitchenGame>) {
    const turn = ease(elapsed / 0.7);
    const open = count === 2 ? ease((elapsed - 0.72) / 0.67) : 0;
    const walk = count === 2 ? ease((elapsed - 1.08) / 0.99) : 0;
    const hop = Math.sin(Math.PI * walk);
    door.position.y = open * 2.16;
    boy.root.position.set(0.643 - walk * 1.33, 0.306 - 0.15 * walk + hop * 0.09, -0.162 + 1.15 * Math.min(1, walk * 1.9));
    boy.root.rotation.y = -0.33 - walk * 1.15;
    girl.root.position.set(-1.42, 0.163, 0.273 + walk * 0.48);
    girl.root.rotation.y = 0.76 + walk * 0.6;
    boy.update(dt, walk > 0 && walk < 1);
    girl.update(dt, false);
    const pulse = Math.sin(4.5 * time);
    keys.forEach(({ key, padlock }, i) => {
      const active = lockOrder[count] === i;
      const flight = active ? turn : 0;
      const showHint = active && hint();
      padlock.visible = active && turn < 1;
      padlock.scale.setScalar((0.955 + 0.035 * pulse) * (1 - ease((turn - 0.78) / 0.22)));
      key.visible = lockOrder.indexOf(i) >= count && flight < 1;
      key.position.set((i - 1) * 1.2, 0.891 + 0.027 * Math.sin(time * 2.8 + i), 1.884);
      if (showHint) key.position.y += 0.062;
      key.position.lerp(padlock.position, flight);
      key.position.y += 0.23 * Math.sin(Math.PI * flight);
      key.position.z += flight * 0.33;
      key.rotation.x = -0.19;
      key.rotation.z = flight * -1.65 + (wrong === i ? Math.sin(waiting * 24) * (1 - ease(waiting / 0.59)) * 0.39 : 0);
      key.scale.setScalar((showHint ? 1.1 + 0.1 * pulse : 1) * (1 - flight * 0.85));
      if (active) {
        sparkles.position.copy(showHint ? key.position : padlock.position);
        sparkles.position.z += 0.183;
        sparkles.rotation.z = time * 0.38;
        sparkles.scale.setScalar(1.02 + pulse * 0.075 + ease(elapsed) * 0.42);
        sparkles.visible = elapsed < 0.82;
      }
    });
    if (elapsed >= (count === 2 ? 2.37 : 0.82)) completed();
  }

  function updateRiver(dt: number, { bird, face, wake, pads, blossom, ripples, reeds }: ReturnType<typeof riverGame>) {
    const step = count % 3;
    const first = count < 3;
    const rider = first ? boy : girl;
    const sibling = first ? girl : boy;
    const move = ease(elapsed / 0.89);
    const dock = step === 2 ? ease((elapsed - 0.89) / 0.59) : 0;
    const land = step === 2 ? ease((elapsed - 1.48) / 0.46) : 0;
    const returning = first && step === 2 ? ease((elapsed - 1.97) / 1.42) : 0;
    const board = first && step === 2 ? ease((elapsed - 3.43) / 0.53) : 0;
    const target = position(answer());
    const previous = step === 0 ? start : pairs[step - 1]![flowerOrder[count - 1]!]!;
    bird.position.copy(previous).lerp(target, move).lerp(landing, dock).lerp(start, returning);
    bird.position.y = 0.044 + 0.024 * Math.sin(time * 3);
    bird.rotation.y =
      Math.PI * (ease((returning - 0.015) / 0.14) - ease((returning - 0.82) / 0.17)) +
      Math.atan2(previous.z - target.z, target.x - previous.x) * Math.sin(Math.PI * move) +
      Math.atan2(target.z - landing.z, landing.x - target.x) * Math.sin(Math.PI * dock);
    bird.rotation.z = 0.029 * Math.sin(time * 4);
    wake.position.set(bird.position.x, 0.005, bird.position.z);
    wake.rotation.y = bird.rotation.y;
    wake.scale.setScalar(1 + 0.065 * Math.sin(time * 5));
    face.rotation.z = 0.086 * Math.sin(time * 3.68);
    face.rotation.y = -0.32 - 0.14 * Math.cos(time * 2.42);
    reeds.rotation.z = 0.018 * Math.sin(time * 1.68);
    ripples.position.z = 0.29 * Math.sin(time * 1.3);
    const pulse = Math.sin(4.6 * time);
    const padScale = 1 - ease((move - 0.5) / 0.45);
    pads.forEach((lily, i) => {
      lily.position.copy(position(i));
      lily.position.y = 0.019 + Math.sin(time * 2.5 + i) * 0.014;
      lily.rotation.z = wrong === i ? Math.sin(waiting * 23) * (1 - ease(waiting / 0.59)) * 0.38 : 0;
      lily.visible = padScale > 0;
      lily.scale.setScalar(padScale);
    });
    blossom.visible = padScale > 0;
    blossom.position.copy(pads[answer()]!.position);
    blossom.position.y += 0.032;
    blossom.scale.setScalar((1.28 + pulse * 0.11) * padScale);
    sparkles.visible = hint();
    sparkles.position.copy(target);
    sparkles.position.y = 0.38;
    sparkles.rotation.z = time * 0.51;
    sparkles.scale.setScalar((waiting > 3.5 ? 1 : 0.78) + 0.079 * pulse);
    rider.root.position.copy(bird.position);
    rider.root.position.x -= 0.17 * Math.cos(bird.rotation.y);
    rider.root.position.z += 0.17 * Math.sin(bird.rotation.y);
    rider.root.position.y += 0.276;
    rider.root.position.x += (3.399 - rider.root.position.x) * land;
    rider.root.position.y += land * (0.36 - rider.root.position.y) + 0.393 * Math.sin(Math.PI * land);
    rider.root.position.z += land * ((first ? -0.4 : 0.79) - rider.root.position.z);
    rider.root.rotation.y = 1.039 + bird.rotation.y * (1 - land) - land * (first ? 1.96 : 0.883);
    sibling.root.position.set(first ? -3.49 : 3.399, 0.36, -0.4);
    sibling.root.position.x += (start.x - 0.17 - sibling.root.position.x) * board;
    sibling.root.position.z += (start.z - sibling.root.position.z) * board;
    sibling.root.position.y += 0.39 * Math.sin(Math.PI * board);
    sibling.root.rotation.y = first ? 1.039 : -0.921;
    rider.update(dt, false);
    sibling.update(dt, false);
    const duration = step < 2 ? 0.89 : first ? 3.96 : 2.55;
    if (elapsed >= duration) completed();
  }

  function moveChoice() {
    const left = keyboard.wasPressed("ArrowLeft");
    const right = keyboard.wasPressed("ArrowRight");
    const up = keyboard.wasPressed("ArrowUp");
    const down = keyboard.wasPressed("ArrowDown");
    if (animating || !(left || right || up || down)) return;
    if (!room.visible) {
      select(up ? 0 : down ? 1 : choice < 0 ? Number(right) : 1 - choice);
      return;
    }
    const step = left || up ? -1 : 1;
    let next = choice < 0 ? (left ? 0 : right ? 2 : 1) : (choice + step + 3) % 3;
    while (lockOrder.indexOf(next) < count) next = (next + step + 3) % 3;
    select(next);
  }

  function update(dt: number, controls = true) {
    if (finished) return;
    if (controls) moveChoice();
    time += dt;
    waiting += dt;
    if (animating) elapsed += dt;
    if (room.visible && locks) updateKitchen(dt, locks);
    else if (crossing) updateRiver(dt, crossing);
    ring.visible = choice >= 0;
    if (ring.visible) {
      ring.position.copy(position(choice));
      ring.position.y += room.visible ? 0 : 0.095;
      ring.rotation.x = room.visible ? -0.19 : Math.PI / 2;
      ring.scale.setScalar((room.visible ? 0.83 : 1.04) + 0.035 * Math.sin(time * 5));
      ring.material.color.set(wrong === choice && waiting < 0.6 ? 0xff724e : 0xfff57a);
    }
    if (count === (room.visible ? 3 : 6)) {
      finished = true;
      finish();
    }
  }
  return { scene, camera, reset, point, guide, confirm, update };
}
