import * as T from "three";
import { worlds, type World } from "./expedition";
import { batch, pebble, random } from "./shapes";

const table = Float32Array.from({ length: 65536 }, () => random());
function noise(x: number, y: number) {
  const u = Math.floor(x),
    v = Math.floor(y);
  const a = T.MathUtils.smoothstep(x - u, 0, 1),
    b = T.MathUtils.smoothstep(y - v, 0, 1);
  const i = (u + v * 257) & 65535;
  return T.MathUtils.lerp(
    T.MathUtils.lerp(table[i]!, table[(i + 1) & 65535]!, a),
    T.MathUtils.lerp(table[(i + 257) & 65535]!, table[(i + 258) & 65535]!, a),
    b,
  );
}

function mist(x: number, y: number) {
  return 0.53 * noise(x, y) + 0.26 * noise(2.1 * x, 2.1 * y) + 0.13 * noise(4.3 * x, 4.3 * y) + 0.08 * noise(9 * x, 9 * y);
}

function paint(width: number, pixel: (x: number, y: number) => number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = width / 2;
  const ctx = canvas.getContext("2d")!;
  const pixels = ctx.createImageData(width, width / 2);
  for (let i = 0; i < (width * width) / 2; i++) {
    const color = pixel((i % width) / width, (Math.floor(i / width) * 2) / width);
    pixels.data[i * 4] = color >> 16;
    pixels.data[i * 4 + 1] = (color >> 8) & 255;
    pixels.data[i * 4 + 2] = color & 255;
    pixels.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  return ctx;
}

function texture(ctx: CanvasRenderingContext2D) {
  const map = new T.CanvasTexture(ctx.canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.RepeatWrapping;
  return map;
}

function nebula() {
  const ctx = paint(512, (x, y) => {
    const u = x * 22,
      v = y * 11;
    const clouds = mist(u, v);
    const band = y - 0.48 - 0.17 * Math.sin(13 * x + 0.2) - 0.25 * (clouds - 0.5);
    const light = Math.exp(-band * band * 62) * Math.pow(mist(u * 2, v * 2 + 9), 2.6);
    const violet = noise(u / 3, v / 3);
    return (
      ((7 + clouds * 12 + light * (14 + violet * 170)) << 16) |
      ((9 + clouds * 18 + light * (145 - violet * 110)) << 8) |
      Math.min(255, 35 + clouds * 43 + light * 220)
    );
  });
  const sky = new T.Mesh(
    new T.SphereGeometry(400, 48, 32),
    new T.MeshBasicMaterial({ map: texture(ctx), side: T.BackSide, depthWrite: false, fog: false }),
  );
  sky.renderOrder = -2;
  const stars = new T.BufferGeometry();
  const positions = [],
    colors = [];
  for (let i = 0; i < 3800; i++) {
    const point = new T.Vector3().randomDirection().multiplyScalar(335);
    positions.push(...point.toArray());
    const tint = new T.Color([0x84b9ff, 0xffdb92, 0xbdefff, 0xffffff][i % 4]).multiplyScalar(0.35 + random() * 0.65);
    colors.push(...tint.toArray());
  }
  stars.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  stars.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const dots = new T.Points(
    stars,
    new T.PointsMaterial({ vertexColors: true, size: 1.55, sizeAttenuation: false, depthWrite: false, fog: false }),
  );
  dots.renderOrder = -1;
  sky.add(dots);
  return sky;
}

function planetMap(world: World) {
  const ctx = paint(512, (x, y) => {
    const latitude = Math.abs(2 * y - 1);
    const u = x * 10,
      v = y * 6;
    const n = mist(u, v) + 0.035 * noise(u * 21, v * 21);
    const detail = mist(u * 2, v * 3 + n * 2);
    if (world.name === "Mjesec") return n < 0.44 ? 0x8597bc : n < 0.48 ? 0xa2b2cc : detail > 0.56 ? 0xd4e0ea : 0xbfcce0;
    if (latitude > 0.91 + 0.16 * (n - 0.5)) return 0xf3fcff;
    if (world.name === "Mars") return n < 0.36 ? 0x9d3542 : n < 0.45 ? 0xcf4f39 : n < 0.52 ? 0xee7043 : detail > 0.58 ? 0xffba70 : 0xff9358;
    if (mist(u + 9, v * 4 + 2 * n) > 0.645) return 0xf2ffff;
    if (n < 0.57) return n < 0.515 ? 0x1464da : n < 0.55 ? 0x138cf3 : 0x26cbe7;
    return n < 0.582 ? 0xffdf8c : detail > 0.55 ? 0x64b84f : 0x97db52;
  });
  if (world.name === "Mjesec") {
    for (let i = 0; i < 200; i++) {
      const x = random() * 512,
        y = random() * 256,
        r = 1 + random() ** 3 * 12;
      for (const [dy, color] of [
        [2, "#f1faff"],
        [0, "#7187ad"],
        [1, "#9fb5d0"],
      ] as const) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x, y + dy, r * (dy === 1 ? 0.86 : 1), r * 0.85, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  }
  return texture(ctx);
}

function planet(world: World) {
  const material = new T.ShaderMaterial({
    uniforms: { surface: { value: planetMap(world) }, haze: { value: new T.Color(world.highlight) } },
    vertexShader: `
    varying vec2 coord;
    varying vec3 normalView;
    varying vec3 eye;
    void main(){
      coord=uv;
      normalView=normalMatrix*normal;
      vec4 view=modelViewMatrix*vec4(position,1.);
      eye=-view.xyz;
      gl_Position=projectionMatrix*view;
    }`,
    fragmentShader: `
    varying vec2 coord;
    varying vec3 normalView;
    varying vec3 eye;
    uniform sampler2D surface;
    uniform vec3 haze;
    void main(){
      vec3 n=normalize(normalView);
      float rim=1.-max(0.,dot(n,normalize(eye)));
      float sunlight=dot(n,normalize(vec3(-.6,.65,.43)));
      vec3 col=texture2D(surface,coord).rgb;
      col=col*(.065+1.12*smoothstep(-.32,.68,sunlight))+vec3(.008,.01,.05);
      col+=haze*pow(rim,3.)*(.38+max(0.,sunlight));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  });
  const body = new T.Mesh(new T.SphereGeometry(world.radius, 56, 36), material);
  body.position.copy(world.center);
  return body;
}

export function space() {
  const sky = nebula();
  const orbit = new T.Group();
  const planets = worlds.map(planet);
  const dustGeometry = new T.BufferGeometry();
  const positions = Float32Array.from({ length: 3 * 330 }, () => Math.random() * 56 - 28);
  dustGeometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  const dust = new T.Points(
    dustGeometry,
    new T.PointsMaterial({ color: 0xbfe9ff, size: 0.072, transparent: true, opacity: 0.6, depthWrite: false }),
  );
  dust.frustumCulled = false;
  const rocks = new T.Group();
  for (let i = 0; i < 260; i++) {
    const a = 2 * Math.PI * random(),
      r = 58 + random() * 17;
    const size = 0.15 + 1.45 * random() ** 3;
    const rock = pebble(i % 2 ? 0x887795 : 0x6279a6, size, size * 0.78, size * 0.88);
    rock.position.set(Math.sin(a) * r, Math.sin(a * 2) * 10 - 12 + random() * 7, Math.cos(a) * r - 62);
    rock.rotation.set(a, a * 6, 0);
    rocks.add(rock);
  }
  orbit.add(...planets, batch(rocks), dust);
  function drift(center: T.Vector3, power: number) {
    dust.visible = power > 0.02;
    if (!dust.visible) return;
    dust.material.opacity = 0.68 * power;
    for (let i = 0; i < positions.length; i++) {
      const delta = positions[i]! - center.getComponent(i % 3);
      if (Math.abs(delta) > 28) positions[i] = positions[i]! - 56 * Math.round(delta / 56);
    }
    dustGeometry.getAttribute("position").needsUpdate = true;
  }
  return { orbit, sky, planets, drift };
}
