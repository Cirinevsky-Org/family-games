import {
  Color,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  Mesh,
  MeshLambertMaterial,
  SphereGeometry,
  Vector2,
  type BufferGeometry,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const skin = 0xffbb8f;
const linen = 0xffedc7;
const leather = 0x653329;
const berry = 0xd93045;
const pine = 0x23705b;
const ochre = 0xffb032;

// Each moving part uses one draw call, including its painted details.
class Part {
  private readonly pieces: BufferGeometry[] = [];

  private paint(geometry: BufferGeometry, tint: number) {
    const color = new Color(tint);
    const normals = geometry.getAttribute("normal");
    const colors = new Float32BufferAttribute(new Float32Array(normals.count * 3), 3);
    for (let i = 0; i < normals.count; i++) {
      const shade = 0.84 + normals.getY(i) * 0.16;
      colors.setXYZ(i, color.r * shade, color.g * shade, color.b * shade);
    }
    geometry.setAttribute("color", colors);
    geometry.deleteAttribute("uv");
    this.pieces.push(geometry);
  }

  oval(tint: number, x: number, y: number, z: number, width: number, height: number, depth: number, tilt = 0, segments = 8) {
    const shape = new SphereGeometry(1, segments, Math.max(4, Math.floor(segments * 0.7)));
    shape.scale(width, height, depth).rotateZ(tilt).translate(x, y, z);
    this.paint(shape, tint);
  }

  cloth(tint: number, profile: [number, number][], arc = Math.PI, depth = 0.78) {
    const points = profile.map(([radius, y]) => new Vector2(radius, y));
    const cloth = new LatheGeometry(points, arc === Math.PI ? 20 : 10, -arc, arc * 2);
    cloth.scale(1, 1, depth);
    this.paint(cloth, tint);
  }

  attach(parent: Group, material: MeshLambertMaterial, x: number, y: number, z = 0) {
    const pivot = new Group();
    pivot.position.set(x, y, z);
    parent.add(pivot);
    const mesh = new Mesh(mergeGeometries(this.pieces), material);
    mesh.castShadow = true;
    pivot.add(mesh);
    return pivot;
  }
}

function makeHead(girl: boolean) {
  const head = new Part();
  const hair = girl ? 0x893e26 : 0x613326;
  const light = girl ? 0xb65c31 : 0x884325;
  const dark = girl ? 0x682f23 : 0x452224;
  head.oval(skin, 0, 0, 0.014, 0.22, 0.224, 0.207, 0, 24);
  head.oval(0xffaa7e, 0, -0.052, 0.216, 0.025, 0.019, 0.018);
  for (let i = -2; i <= 2; i++) head.oval(0x9b433a, 0.015 * i, -0.102 + 0.0025 * i * i, 0.197, 0.01, 0.006, 0.005);

  head.oval(dark, 0, 0.064, -0.068, 0.24, 0.211, 0.2, 0, 18);
  head.oval(hair, 0, 0.135, -0.012, 0.243, 0.155, 0.236, 0, 18);
  for (const side of [-1, 1]) {
    head.oval(skin, side * 0.216, -0.029, 0.01, 0.039, 0.057, 0.036);
    head.oval(0xe77962, side * 0.231, -0.029, 0.031, 0.018, 0.031, 0.014);
    head.oval(0xf98373, side * 0.124, -0.071, 0.169, 0.04, 0.022, 0.015, side * 0.15);
    head.oval(0x34202a, side * 0.084, -0.012, 0.204, 0.025, 0.035, 0.014, 0, 12);
    head.oval(0xfff8de, side * 0.084 - 0.007, -0.001, 0.217, 0.008, 0.009, 0.005);
    head.oval(dark, side * 0.09, 0.042, 0.198, 0.035, 0.008, 0.009, -side * 0.16);
    head.oval(hair, side * 0.2, 0.06, 0.065, 0.041, 0.098, 0.075, side * 0.18);
    if (girl) {
      head.oval(hair, side * 0.118, 0.16, 0.121, 0.137, 0.094, 0.116, -side * 0.65, 14);
      head.oval(light, side * 0.123, 0.176, 0.145, 0.124, 0.046, 0.087, -side * 0.64);
      head.oval(hair, side * 0.106, 0.061, -0.159, 0.128, 0.192, 0.111, side * 0.45, 14);
      for (let i = 0; i < 6; i++) {
        const x = side * (0.214 + i * 0.012);
        const weave = i % 2 === 0 ? 1 : -1;
        const radius = 0.065 - i * 0.005;
        head.oval(
          weave === 1 ? hair : light,
          x,
          -0.055 - i * 0.043,
          -0.128 + weave * 0.009,
          radius,
          radius * 1.32,
          radius,
          side * weave * 0.54,
        );
      }
      head.oval(hair, side * 0.278, -0.338, -0.121, 0.045, 0.056, 0.04, side * 0.19);
      for (const loop of [-1, 1]) head.oval(berry, side * 0.274 + loop * 0.04, -0.29, -0.146, 0.043, 0.032, 0.033, loop * 0.33);
      head.oval(0xff684e, side * 0.274, -0.29, -0.167, 0.025, 0.026, 0.021);
    } else {
      for (let i = 0; i < 4; i++) {
        const angle = 0.31 + i * 0.46;
        head.oval(
          i % 2 ? dark : hair,
          side * Math.sin(angle) * 0.185,
          0.006 + 0.022 * (i % 2),
          -0.047 - Math.cos(angle) * 0.15,
          0.076,
          0.123,
          0.076,
          side * 0.25,
        );
        head.oval(hair, side * Math.sin(angle) * 0.179, 0.109 + 0.021 * (i % 2), -0.042 - Math.cos(angle) * 0.15, 0.09, 0.13, 0.089, -0.54);
      }
    }
  }
  if (!girl) {
    head.oval(hair, 0.012, 0.235, -0.02, 0.078, 0.12, 0.116, -0.85);
    head.oval(light, -0.085, 0.232, 0.036, 0.069, 0.099, 0.09, 0.42);
    for (let i = -2; i <= 2; i++)
      head.oval(i === -1 ? light : hair, i * 0.076, 0.148 + 0.021 * Math.cos(i * 3), 0.183 - i * i * 0.018, 0.071, 0.113, 0.064, -0.61, 10);
  }
  return head;
}

function makeBody(girl: boolean) {
  const body = new Part();
  body.oval(skin, 0, 0.31, 0, 0.076, 0.09, 0.07);
  body.oval(girl ? berry : ochre, 0, 0.169, 0, 0.15, 0.16, 0.108, 0, 16);
  if (girl) {
    body.cloth(berry, [
      [0, -0.097],
      [0.217, -0.097],
      [0.223, -0.077],
      [0.2, 0.002],
      [0.133, 0.114],
    ]);
    body.cloth(0xff9766, [
      [0.222, -0.067],
      [0.219, -0.056],
    ]);
    body.cloth(
      linen,
      [
        [0.216, -0.042],
        [0.206, 0.003],
        [0.14, 0.115],
      ],
      0.9,
    );
    body.cloth(linen, [
      [0.154, 0.093],
      [0.146, 0.131],
    ]);
    for (const side of [-1, 1]) body.oval(linen, side * 0.055, 0.111, -0.12, 0.061, 0.036, 0.03, side * 0.31);
    body.oval(0xffc475, 0, 0.111, -0.144, 0.028, 0.029, 0.02);
  } else {
    body.oval(pine, 0, 0.055, 0, 0.161, 0.121, 0.12, 0, 16);
    body.cloth(
      pine,
      [
        [0.162, 0.063],
        [0.157, 0.134],
        [0.153, 0.205],
      ],
      0.8,
    );
    for (const side of [-1, 1]) {
      body.oval(pine, side * 0.08, 0.235, 0.053, 0.025, 0.072, 0.057, -side * 0.13);
      body.oval(pine, side * 0.03, 0.203, -0.085, 0.024, 0.13, 0.034, -side * 0.55);
      body.oval(0xffd065, side * 0.082, 0.193, 0.109, 0.017, 0.017, 0.01);
    }
  }
  for (const side of [-1, 1]) body.oval(linen, side * 0.055, 0.282, 0.056, 0.071, 0.032, 0.053, side * 0.38);
  return body;
}

const legLength = 0.334;

function makeLimbs(side: number, girl: boolean, hips: Group, torso: Group, material: MeshLambertMaterial) {
  const sleeve = new Part();
  sleeve.oval(girl ? berry : ochre, 0, -0.046, 0, 0.076, 0.098, 0.076);
  sleeve.oval(girl ? linen : ochre, 0, -0.147, 0.01, 0.054, 0.108, 0.052);
  sleeve.oval(girl ? 0xffc578 : linen, 0, -0.216, 0.021, 0.054, 0.027, 0.054);
  sleeve.oval(skin, 0, -0.264, 0.027, 0.049, 0.058, 0.046);
  sleeve.oval(skin, -side * 0.021, -0.25, 0.065, 0.024, 0.033, 0.022);
  const arm = sleeve.attach(torso, material, side * 0.157, 0.241);
  arm.rotation.z = side * 0.22;

  const upper = new Part();
  upper.oval(girl ? linen : pine, 0, -0.061, 0, 0.083, 0.131, 0.084);
  upper.oval(girl ? linen : 0x318169, 0, -0.127, 0, 0.081, 0.036, 0.082);
  const thigh = upper.attach(hips, material, side * 0.083, 0);
  const lower = new Part();
  lower.oval(linen, 0, -0.045, 0, 0.056, 0.096, 0.055);
  lower.oval(leather, 0, -0.126, 0, 0.065, 0.078, 0.067);
  lower.oval(0xa6522c, 0, -0.082, 0, 0.071, 0.026, 0.072);
  const shin = lower.attach(thigh, material, 0, -legLength / 2);
  const shoe = new Part();
  shoe.oval(leather, 0, -0.023, 0.028, 0.077, 0.063, 0.118, 0, 12);
  shoe.oval(0x452429, 0, -0.067, 0.028, 0.078, 0.023, 0.119, 0, 12);
  const boot = shoe.attach(shin, material, 0, -legLength / 2);
  return (stride: number, swing: number, breath: number) => {
    const lift = Math.max(0, side * swing);
    const height = hips.position.y - 0.09 - lift * 0.068;
    const reach = side * stride * 0.115;
    const knee = Math.acos(Math.min(1, Math.hypot(reach, height) / legLength));
    thigh.rotation.x = -Math.atan2(reach, height) - knee;
    shin.rotation.x = 2 * knee;
    boot.rotation.x = -thigh.rotation.x - shin.rotation.x + lift * 0.23;
    arm.rotation.x = side * stride * 0.49 - 0.13 + breath * 0.045;
  };
}

export function createChild(girl: boolean) {
  const root = new Group();
  const hips = new Group();
  root.add(hips);
  const material = new MeshLambertMaterial({ vertexColors: true });
  const torso = makeBody(girl).attach(hips, material, 0, 0);
  const head = makeHead(girl).attach(torso, material, 0, 0.54, 0.008);
  const left = makeLimbs(-1, girl, hips, torso, material);
  const right = makeLimbs(1, girl, hips, torso, material);
  let time = girl ? 1.7 : 0;
  let phase = girl ? Math.PI : 0;
  let pace = 0;
  const update = (dt: number, walking: boolean) => {
    time += dt;
    pace += (Number(walking) - pace) * (1 - Math.exp(-dt * 16));
    phase += dt * 10.5 * pace;
    const stride = pace * Math.sin(phase);
    const swing = pace * Math.cos(phase);
    const breath = Math.sin(time * 2.45);
    hips.position.y = 0.42 - 0.021 * stride * stride;
    hips.position.x = -swing * 0.021;
    torso.position.y = 0.005 * breath;
    torso.rotation.y = stride * 0.094;
    torso.rotation.x = pace * 0.055;
    head.rotation.x = -0.06 + 0.038 * breath - pace * 0.03;
    head.rotation.y = 0.19 * Math.sin(time * 1.2) - torso.rotation.y * 0.7;
    head.rotation.z = 0.05 * Math.sin(time * 1.4) + swing * 0.045;
    left(stride, swing, breath);
    right(stride, swing, breath);
  };
  update(0, false);
  return { root, update };
}
