import * as T from "three";
import { V, tau } from "./models";
import type { Pose } from "./world";
const { clamp } = T.MathUtils;
const v = new V(),
  dumm = new T.Object3D();
const colors = ["#ff5679", "#ff963c", "#ffe13b", "#a5ef46", "#1fe5c4", "#49b8ff", "#b380ff", "#ff68bd"];
export function skyTexture() {
  const c = document.createElement("canvas"),
    W = 3072,
    H = 1536;
  const scale = Math.min(innerWidth, innerHeight) <= 600 ? 0.5 : 1;
  c.width = W * scale;
  c.height = H * scale;
  const ctx = c.getContext("2d")!;
  ctx.scale(scale, scale);
  let seed = 932;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  for (const [k, col] of [
    [0, "#060626"],
    [0.36, "#111453"],
    [0.52, "#080d43"],
    [0.71, "#230d5b"],
    [1, "#0a0830"],
  ] as const)
    bg.addColorStop(k, col);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";
  function glow(x: number, y: number, r: number, col: string, a: number) {
    const b = ctx.createRadialGradient(x, y, 0, x, y, r);
    b.addColorStop(0, col);
    b.addColorStop(1, "#000000");
    ctx.globalAlpha = a;
    ctx.fillStyle = b;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 1650; i++) {
    const x = random() * W,
      t = (x / W) * tau,
      y = H * (0.51 + 0.105 * Math.sin(t * 3) + 0.052 * Math.sin(t * 5 + 0.6)) + (random() + random() - 1) * 139;
    const hue = Math.sin(6 * t) > 0.23 ? "#9c41da" : Math.cos(t * 3) > 0.12 ? "#146bec" : "#4a31e2";
    const r = 6 + random() ** 3 * 169,
      a = 0.027 + random() * 0.048;
    glow(x, y, r, hue, a);
    if (x < 200) glow(x + W, y, r, hue, a);
    if (x > W - 200) glow(x - W, y, r, hue, a);
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  if ("filter" in ctx) {
    ctx.filter = "blur(3px)";
    ctx.drawImage(c, 0, 0, W, H);
    ctx.filter = "none";
  }
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 6500; i++) {
    const x = random() * W,
      y = random() * H,
      r = 0.32 + random() ** 8 * 1.72;
    const color = ["#fff2b6", "#b9efff", "#f3eaff", "#93bdff"][i % 4]!;
    if (r > 1.5) glow(x, y, r * 5, color, 0.34);
    ctx.globalAlpha = 0.34 + random() * 0.66;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
    if (r > 1.93) {
      ctx.beginPath();
      ctx.moveTo(x - r * 3, y);
      ctx.lineTo(x, y - r * 0.56);
      ctx.lineTo(x + r * 3, y);
      ctx.lineTo(x, y + r * 0.56);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y - r * 3.4);
      ctx.lineTo(x + r * 0.6, y);
      ctx.lineTo(x, y + r * 3.4);
      ctx.lineTo(x - r * 0.6, y);
      ctx.fill();
    }
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
export function path(scene: T.Scene) {
  const N = 76,
    step = 0.56;
  const links = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshPhongMaterial({ shininess: 54, specular: 0x555566 }), N);
  const rails = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshPhongMaterial({ color: "#e4eeff", emissive: "#515577", shininess: 68 }),
    2 * N,
  );
  scene.add(links, rails);
  links.frustumCulled = rails.frustumCulled = false;
  const palette = colors.map((c) => new T.Color(c)),
    phase = new T.Quaternion(),
    offset = new V();
  const studs = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), new T.MeshBasicMaterial({ color: "#fff294" }), N * 2);
  studs.frustumCulled = false;
  scene.add(studs);
  return function paint(sample: (s: number) => Pose, dist: number, mag: number, time: number) {
    let k = 0;
    const start = Math.floor(dist / step) - 30;
    let prev = sample(start * step - dist);
    for (let i = 0; i < N; i++) {
      const s = (start + i + 1) * step - dist,
        q = sample(s),
        part = clamp((mag - s) / 4.3, 0, 1) * clamp((s + 16) / 2.1, 0, 1);
      if (part < 0.025) {
        prev = q;
        continue;
      }
      const d = v.subVectors(q.p, prev.p),
        length = d.length();
      dumm.rotation.set(Math.asin(clamp(d.y / (length || 1), -1, 1)), Math.atan2(-d.x, -d.z), 0, "YXZ");
      phase.copy(dumm.quaternion);
      offset.set(1, 0, 0).applyQuaternion(phase);
      dumm.position.lerpVectors(prev.p, q.p, 0.5);
      dumm.position.y -= 0.088;
      const jump = s > 0 ? 1 - part : 0;
      dumm.position.y += jump * (0.84 + 0.27 * Math.sin(i + time * 3));
      dumm.position.addScaledVector(offset, 1.39 * jump * Math.sin(i * 3 + 0.4));
      dumm.rotateZ(jump * 0.68);
      dumm.scale.set(2.84 * part, 0.161 * part, 0.364);
      dumm.updateMatrix();
      links.setMatrixAt(k, dumm.matrix);
      links.setColorAt(k, palette[(((start + i) % 8) + 8) % 8]!);
      for (let j = 0; j < 2; j++) {
        dumm.quaternion.copy(phase);
        dumm.position.lerpVectors(prev.p, q.p, 0.5).addScaledVector(offset, j ? 1.012 : -1.012);
        dumm.position.y += 0.063;
        const sy = Math.max(0.001, part - jump * 0.43);
        dumm.scale.set(0.141 * sy, 0.146 * sy, length * 1.055 * sy);
        dumm.updateMatrix();
        rails.setMatrixAt(k * 2 + j, dumm.matrix);
        dumm.position.addScaledVector(offset, j ? 0.217 : -0.217);
        dumm.position.y += jump * (1.9 + Math.sin(11 * i + time * 5)) - 0.065;
        dumm.scale.setScalar(part * 0.052 + jump * 0.106);
        dumm.updateMatrix();
        studs.setMatrixAt(2 * k + j, dumm.matrix);
      }
      k++;
      prev = q;
    }
    links.count = k;
    rails.count = studs.count = k * 2;
    links.instanceMatrix.needsUpdate =
      rails.instanceMatrix.needsUpdate =
      studs.instanceMatrix.needsUpdate =
      links.instanceColor!.needsUpdate =
        true;
  };
}
