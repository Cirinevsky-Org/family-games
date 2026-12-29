import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { batch, shape } from "./shapes";

const ivory = 0xfff9eb,
  coral = 0xff5032,
  gold = 0xffb629,
  navy = 0x203054,
  steel = 0x889fc4,
  glass = 0x16b8f5;

function box(color: number, w: number, h: number, d: number, x: number, y: number, z: number) {
  return shape(new RoundedBoxGeometry(w, h, d, 1, 0.12), color, x, y, z);
}

function nozzle(color: number, front: number, rear: number, length: number, x: number, y: number, z: number) {
  const piece = shape(new T.CylinderGeometry(front, rear, length, 24), color, x, y, z);
  piece.rotation.x = -Math.PI / 2;
  return piece;
}

export function rocket() {
  const ship = new T.Group();
  const hull = new T.Group();
  const nose = shape(new T.SphereGeometry(1, 24, 16), ivory);
  nose.scale.set(0.52, 0.51, 1.58);
  const canopy = shape(new T.SphereGeometry(1, 24, 12), glass, 0, 0.36, -0.23);
  canopy.scale.set(0.36, 0.32, 0.66);
  hull.add(
    nose,
    canopy,
    nozzle(coral, 0.05, 0.37, 0.56, 0, 0, -1.34),
    nozzle(gold, 0.52, 0.54, 0.16, 0, 0, 0.49),
    nozzle(navy, 0.54, 0.39, 0.63, 0, 0, 0.87),
    nozzle(steel, 0.41, 0.46, 0.22, 0, 0, 1.13),
    nozzle(navy, 0.37, 0.37, 0.05, 0, 0, 1.25),
  );
  const jets = new T.Group();
  for (const side of [-1, 1]) {
    const wing = new T.Shape();
    wing.moveTo(0.28, -0.67);
    wing.lineTo(1.7, 0.79);
    wing.lineTo(1.67, 1.18);
    wing.lineTo(0.3, 0.75);
    wing.closePath();
    const foil = shape(
      new T.ExtrudeGeometry(wing, { depth: 0.065, bevelSegments: 2, bevelThickness: 0.04, bevelSize: 0.04 }),
      coral,
      0,
      -0.065,
      0,
    );
    foil.rotation.x = Math.PI / 2;
    foil.scale.x = side;
    const x = side * 1.35;
    const fin = box(coral, 0.1, 0.62, 0.45, x, 0.24, 0.84);
    fin.rotation.x = 0.46;
    fin.rotation.z = -side * 0.25;
    hull.add(
      foil,
      fin,
      nozzle(ivory, 0.12, 0.2, 0.83, x, 0, 0.61),
      nozzle(gold, 0.2, 0.2, 0.1, x, 0, 0.93),
      nozzle(navy, 0.2, 0.17, 0.17, x, 0, 1.07),
      box(ivory, 0.105, 0.08, 0.46, side * 0.19, 0.588, -0.24),
    );
  }
  for (const x of [-1.35, 0, 1.35]) {
    const r = x ? 0.135 : 0.33;
    const core = new T.Mesh(new T.SphereGeometry(r, 16, 10), new T.MeshBasicMaterial({ color: 0xe1ffff }));
    core.position.set(x, 0, x ? -0.025 : 0.13);
    const flame = new T.Mesh(
      new T.ConeGeometry(r, 3.8 * r, 16),
      new T.MeshBasicMaterial({ color: 0x26eaff, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false }),
    );
    flame.rotation.x = Math.PI / 2;
    flame.position.set(x, 0, core.position.z + 1.9 * r);
    jets.add(core, flame);
  }
  jets.position.z = 1.22;
  ship.add(batch(hull), jets);
  return { ship, jets };
}

export function rover() {
  const car = new T.Group();
  const hull = new T.Group();
  hull.add(
    box(navy, 1.5, 0.4, 1.8, 0, 0.52, 0),
    box(gold, 1.66, 0.45, 2, 0, 0.79, 0),
    box(ivory, 1.42, 0.76, 1.2, 0, 1.21, -0.27),
    box(navy, 1.44, 0.43, 1.23, 0, 1.28, -0.27),
    box(glass, 1.46, 0.31, 1.24, 0, 1.3, -0.27),
    box(ivory, 1.6, 0.13, 1.36, 0, 1.61, -0.27),
    shape(new T.CylinderGeometry(0.026, 0.035, 1), navy, 0.62, 1.48, 0.59),
    shape(new T.SphereGeometry(0.11, 12, 8), coral, 0.62, 2, 0.59),
  );
  const wheels = [];
  for (const side of [-1, 1]) {
    hull.add(box(coral, 0.32, 0.18, 0.12, side * 0.52, 0.8, 1), box(ivory, 0.32, 0.18, 0.12, side * 0.52, 0.8, -1));
    for (const z of [-0.75, 0, 0.75]) {
      const group = new T.Group();
      for (const [color, r, w] of [
        [navy, 0.36, 0.36],
        [steel, 0.22, 0.38],
        [gold, 0.12, 0.4],
      ] as const) {
        const tire = shape(new T.CylinderGeometry(r, r, w, 12), color);
        tire.rotation.z = Math.PI / 2;
        group.add(tire);
      }
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        const tread = shape(new T.BoxGeometry(0.37, 0.06, 0.12), 0x35456a, 0, 0.35 * Math.cos(a), 0.35 * Math.sin(a));
        tread.rotation.x = a;
        group.add(tread);
      }
      const wheel = batch(group);
      wheel.position.set(side * 0.88, 0.38, z);
      wheels.push(wheel);
      car.add(wheel);
    }
  }
  car.add(batch(hull));
  return { car, wheels };
}
