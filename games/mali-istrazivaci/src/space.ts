import * as T from "three";
import earthUrl from "../assets/earth.webp";
import { earth, locations, orbitTilt, sun, worlds, type World } from "./expedition";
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

function stripes(world: World, x: number, y: number) {
  const churn = mist(18 * x, 22 * y);
  if (world.name === "Sunce") {
    const heat = churn + 0.38 * noise(x * 140, y * 70);
    return heat < 0.42 ? 0xf45c0a : heat < 0.65 ? 0xff9712 : heat < 0.84 ? 0xffc832 : 0xffec79;
  }
  const latitude = y + 0.021 * (churn - 0.5);
  const band = Math.sin(latitude * 68) + 0.42 * Math.cos(latitude * 151) + 0.22 * Math.cos(latitude * 302);
  switch (world.name) {
    case "Jupiter":
      return band > 1 ? 0xffedd4 : band > 0.13 ? 0xf3cb98 : band > -0.43 ? 0xe7a673 : band > -0.9 ? 0xbb6640 : 0x984736;
    case "Saturn":
      return y < 0.12 ? 0x799d94 : band > 0.7 ? 0xffe6ae : band > -0.5 ? 0xeec47b : 0xd7a262;
    case "Uran":
      return y < 0.23 ? 0xb9f9f8 : band > 0.88 ? 0x92e9ed : band > -0.7 ? 0x71d6df : 0x64cbd8;
    case "Neptun":
      return churn > 0.72 && band > 0.4 ? 0xd6faff : band > 0.4 ? 0x62b5f0 : band > -0.9 ? 0x4793de : 0x397ecb;
    default:
      return churn > 0.62 ? 0xffedb5 : churn > 0.5 ? 0xfadb8b : churn > 0.39 ? 0xedb461 : 0xd99246;
  }
}

function planetMap(world: World) {
  if (world === earth) {
    const map = new T.TextureLoader().load(earthUrl);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = T.RepeatWrapping;
    return map;
  }
  const width = world.name === "Mars" || world.name === "Mjesec" ? 512 : 256;
  const ctx = paint(width, (x, y) => {
    if (world.orbit || world.name === "Venera") return stripes(world, x, y);
    const latitude = Math.abs(2 * y - 1);
    const u = x * 10,
      v = y * 6;
    const n = mist(u, v) + 0.035 * noise(u * 21, v * 21);
    if (world.name === "Merkur" || world.name === "Vesta") return n < 0.42 ? 0x74645e : n < 0.56 ? 0xa79488 : 0xcdbca6;
    const detail = mist(u * 2, v * 3 + n * 2);
    if (world.name === "Mjesec") return n < 0.44 ? 0x8597bc : n < 0.48 ? 0xa2b2cc : detail > 0.56 ? 0xd4e0ea : 0xbfcce0;
    if (latitude > 0.91 + 0.16 * (n - 0.5)) return 0xf3fcff;
    return n < 0.36 ? 0x9d3542 : n < 0.45 ? 0xcf4f39 : n < 0.52 ? 0xee7043 : detail > 0.58 ? 0xffba70 : 0xff9358;
  });
  if (world.name === "Jupiter" || world.name === "Neptun" || world.name === "Sunce") {
    const colors =
      world.name === "Jupiter"
        ? ["#ffd7af", "#e78456", "#ba3921", "#e8582d"]
        : world.name === "Neptun"
          ? ["#afe6ff", "#3268bc", "#1a4a96", "#1d54a8"]
          : ["#fb9421", "#d84c13", "#843317", "#5e2319"];
    colors.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(width * 0.75, world.name === "Sunce" ? 64 : 79, 16 - i * 3, 8 - i * 1.6, -0.12, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  if (world.name === "Mjesec" || world.name === "Merkur" || world.name === "Vesta") {
    ctx.scale(width / 512, width / 512);
    const moon = world.name === "Mjesec";
    for (let i = 0; i < 200; i++) {
      const x = random() * 512,
        y = random() * 256,
        r = 1 + random() ** 3 * 12;
      for (const [dy, color] of [
        [2, moon ? "#f1faff" : "#dfcbbb"],
        [0, moon ? "#7187ad" : "#625757"],
        [1, moon ? "#9fb5d0" : "#96877d"],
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

function rings(body: T.Mesh, world: World) {
  const saturn = world.name === "Saturn";
  const bands: [number, number, number][] = saturn
    ? [
        [1.38, 1.51, 0xc0a37a],
        [1.53, 1.83, 0xffefc6],
        [1.9, 2.1, 0xf5cd90],
        [2.12, 2.16, 0xfff4db],
      ]
    : [
        [1.62, 1.64, 0x88afba],
        [1.78, 1.8, 0xb6ebf7],
        [1.96, 1.99, 0xacc5cf],
      ];
  const group = new T.Group();
  for (const [inner, outer, color] of bands) {
    const band = new T.Mesh(
      new T.RingGeometry(inner * world.radius, outer * world.radius, 96),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    );
    band.rotation.x = -Math.PI / 2;
    group.add(band);
  }
  if (saturn) {
    const polarBands = [0x56898e, 0x92c4b8, 0x57928e, 0x376f7f, 0x2a4663];
    polarBands.forEach((color, index) => {
      const hex = new T.Mesh(new T.CircleGeometry(world.radius * (0.142 - 0.03 * index), 6), new T.MeshBasicMaterial({ color }));
      hex.rotation.x = -Math.PI / 2;
      hex.position.y = world.radius * (1.001 + index * 0.0007);
      group.add(hex);
    });
  }
  body.add(batch(group, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
}

function solarAtmosphere(body: T.Mesh, world: World) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  const glow = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "#fff4a8");
  glow.addColorStop(0.51, "#ffbe39dd");
  glow.addColorStop(0.6, "#ff71163d");
  glow.addColorStop(1, "#ff5e0000");
  context.fillStyle = glow;
  context.fillRect(0, 0, 128, 128);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: texture(context), blending: T.AdditiveBlending, depthWrite: false }));
  halo.scale.setScalar(world.radius * 3.9);
  body.add(halo);
  const arch = new T.Group();
  arch.position.copy(locations(world)[1]!).applyAxisAngle(new T.Vector3(1, 0, 0), -orbitTilt);
  arch.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, arch.position);
  arch.position.multiplyScalar(world.radius * 0.97);
  for (const size of [0.18, 0.23, 0.26]) {
    const arc = new T.Mesh(
      new T.TorusGeometry(world.radius * size, world.radius * 0.013, 6, 36, Math.PI),
      new T.MeshBasicMaterial({ color: size === 0.23 ? 0xffef53 : 0xff6415 }),
    );
    arch.add(arc);
  }
  body.add(batch(arch, new T.MeshBasicMaterial({ vertexColors: true })));
}

function planet(world: World) {
  const material = new T.ShaderMaterial({
    uniforms: {
      surface: { value: planetMap(world) },
      haze: { value: new T.Color(world.highlight) },
      star: { value: world.name === "Sunce" },
    },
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
    uniform bool star;
    void main(){
      vec3 n=normalize(normalView);
      float rim=1.-max(0.,dot(n,normalize(eye)));
      float sunlight=dot(n,normalize(vec3(-.6,.65,.43)));
      vec3 col=texture2D(surface,coord).rgb;
      if (!star) col=col*(.16+1.02*smoothstep(-.42,.65,sunlight))+vec3(.008,.01,.05);
      col+=haze*pow(rim,3.)*(.38+max(0.,sunlight));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  });
  const body = new T.Mesh(
    world === earth ? new T.SphereGeometry(world.radius, 72, 48) : new T.SphereGeometry(world.radius, 40, 24),
    material,
  );
  body.position.copy(world.center);
  if (world.name === "Vesta") {
    const vertices = body.geometry.getAttribute("position");
    const point = new T.Vector3();
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i);
      point.multiplyScalar(0.94 + 0.05 * Math.sin(point.x) * Math.cos(point.y) + 0.07 * Math.sin(point.z));
      vertices.setXYZ(i, point.x, point.y * 0.79, point.z);
    }
    body.geometry.computeVertexNormals();
  }
  if (world === earth) body.rotation.y = -Math.PI / 2;
  if (world.name === "Sunce") solarAtmosphere(body, world);
  if (world.name === "Uran" || world.name === "Saturn") {
    rings(body, world);
    body.rotation.order = "ZXY";
    body.rotation.z = world.name === "Uran" ? 1.71 : -0.46;
    body.rotation.x = 0.33;
  }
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
  for (let i = 0; i < 360; i++) {
    const a = 2 * Math.PI * random(),
      r = 161 + random() * 36;
    const size = 0.25 + 2.1 * random() ** 3;
    const rock = pebble(i % 2 ? 0x887795 : 0x6279a6, size, size * 0.78, size * 0.88);
    rock.position.set(sun.center.x + Math.sin(a) * r, Math.sin(a * 2) * 9 - 10 + random() * 14, sun.center.z + Math.cos(a) * r);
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
