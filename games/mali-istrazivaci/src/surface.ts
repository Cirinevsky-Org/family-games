import * as T from "three";
import { radius, sites, type World } from "./expedition";
import { batch, pebble, random, shape } from "./shapes";

const axis = new T.Vector3(0, 1, 0);
const hill = new T.Vector3(0.58, 0.64, -0.5).normalize();
export function height(world: World, up: T.Vector3) {
  const { x, y, z } = up;
  const waves = Math.sin(9 * x + 2 * z) * Math.cos(8 * z + 3 * y) + 0.4 * Math.cos(16 * x - 7 * y) * Math.sin(17 * z);
  let h = radius + waves * 0.9 + Math.max(0, 1 - up.distanceTo(hill)) * 1.6;
  const d = up.distanceTo(sites[0]!) * radius;
  if (world.name === "Mjesec") h += 0.85 * Math.exp(-((d - 4) ** 2) / 2) - 1.2 * Math.exp((-d * d) / 10);
  if (world.name === "Zemlja") h = T.MathUtils.lerp(radius - 2.7, h, T.MathUtils.smoothstep(d, 5.2, 9));
  if (world.name === "Mars") {
    const volcano = up.distanceTo(sites[1]!) * radius;
    h += 5.2 * (1 - T.MathUtils.smoothstep(volcano, 1, 7)) - 1.4 * Math.exp((-volcano * volcano) / 2);
  }
  return h;
}

export function groundLevel(world: World, up: T.Vector3) {
  const level = height(world, up);
  return world.name === "Zemlja" && up.distanceTo(sites[0]!) < 0.17 ? Math.max(radius - 1.55, level) : level;
}

function terrain(world: World) {
  const land = new T.IcosahedronGeometry(1, 37);
  const position = land.getAttribute("position");
  land.deleteAttribute("uv");
  const shades = new T.Uint8BufferAttribute(position.count * 3, 3, true);
  const colors = world.name === "Mjesec" ? [0x8692b3, 0xc0cce2] : world.name === "Mars" ? [0xbf4835, 0xffac66] : [0x4ab657, 0xb7dc4e];
  const low = new T.Color(colors[0]),
    high = new T.Color(colors[1]);
  const unit = new T.Vector3(),
    tint = new T.Color();
  for (let i = 0; i < position.count; i++) {
    unit.fromBufferAttribute(position, i).normalize();
    const h = height(world, unit);
    position.setXYZ(i, unit.x * h, unit.y * h, unit.z * h);
    if (i % 3 === 0) {
      tint.copy(low).lerp(high, T.MathUtils.clamp((h - radius) * 0.26 + 0.29 + random() * 0.32, 0, 1));
      if (world.name === "Zemlja" && h < radius - 0.8) tint.set(0xffda83);
      if (world.name === "Mars" && h > radius + 1.6) tint.set(h > radius + 3.9 ? 0x762038 : 0xb83f25);
      if (world.name === "Mjesec" && unit.distanceTo(sites[0]!) < 0.073) tint.set(0x67759d);
    }
    shades.setXYZ(i, tint.r, tint.g, tint.b);
  }
  land.setAttribute("color", shades);
  land.computeVertexNormals();
  return new T.Mesh(land, new T.MeshLambertMaterial({ vertexColors: true }));
}

function tree(group: T.Group, size: number) {
  group.add(shape(new T.CylinderGeometry(0.09 * size, 0.15 * size, 0.7 * size, 7), 0x884434, 0, 0.29 * size));
  for (let i = 0; i < 3; i++) {
    const crown = pebble([0x0d895c, 0x43c655, 0x98de40][i]!, size * 0.39, size * 0.32, size * 0.38, 1);
    crown.position.set((i - 1) * 0.18 * size, (i === 1 ? 0.98 : 0.73) * size, 0);
    group.add(crown);
  }
}

function landmark(group: T.Group, world: World, index: number) {
  switch (world.stops[index]!.item) {
    case "crater":
      break;
    case "foot":
      for (let i = 0; i < 5; i++) {
        const boot = shape(new T.BoxGeometry(0.73, 0.08, 1.25), 0x485677, i % 2 ? 0.49 : -0.49, 0.08, (i - 2) * 1.44);
        boot.rotation.y = i % 2 ? -0.14 : 0.14;
        for (let j = 0; j < 5; j++) boot.add(shape(new T.BoxGeometry(0.6, 0.05, 0.095), 0xaebcce, 0, 0.04, (j - 2) * 0.22));
        group.add(boot);
      }
      break;
    case "earth": {
      const telescope = shape(new T.CylinderGeometry(0.47, 0.34, 2.4, 12), 0xf7fbff, 0, 2.25, 0);
      telescope.rotation.x = -1.05;
      telescope.add(shape(new T.CylinderGeometry(0.49, 0.49, 0.37, 12), 0x174391, 0, 1.12));
      group.add(telescope, shape(new T.CylinderGeometry(0.14, 0.65, 2, 8), 0xff9928, 0, 0.9));
      break;
    }
    case "mountain":
      group.add(shape(new T.CylinderGeometry(1.25, 1.35, 0.18, 12), 0x652634, 0, 0.1));
      break;
    case "ice":
    case "stones":
      for (let i = 0; i < 9; i++) {
        const ice = index === 2;
        const size = 0.7 + random() * 1.6;
        const rock = pebble(
          ice ? (i % 2 ? 0xccffff : 0x61cdff) : i % 2 ? 0xe45124 : 0x8e3037,
          size * 0.8,
          size * (ice ? 1.7 : 0.85),
          size * 0.7,
        );
        rock.position.set(Math.sin(i * 4) * 2, 0.6, Math.cos(i * 4) * 1.5);
        rock.rotation.z = Math.sin(i) * 0.4;
        group.add(rock);
      }
      break;
    case "water":
      group.add(shape(new T.SphereGeometry(radius - 1.55, 40, 8, 0, 2 * Math.PI, 0, 0.19), 0x129fe9, 0, -radius + 2.7));
      for (let i = 0; i < 10; i++) {
        const ripple = pebble(0xb4ffff, 0.8, 0.055, 0.14);
        ripple.position.set(Math.cos(i * 5) * 4, 1.0, Math.sin(i * 5) * 4);
        group.add(ripple);
      }
      break;
    case "tree":
      tree(group, 5);
      break;
    case "cloud":
      for (let i = -2; i <= 2; i++) {
        const cloud = pebble(0xffffff, 1.9, 1.8 - Math.abs(i) * 0.42, 1.55, 1);
        cloud.position.set(i * 1.35, 3.65, 0);
        group.add(cloud);
      }
      break;
  }
}

export function surface(world: World) {
  const result = new T.Group();
  const props = new T.Group();
  function place(up: T.Vector3) {
    const group = new T.Group();
    group.position.copy(up).multiplyScalar(height(world, up));
    group.quaternion.setFromUnitVectors(axis, up);
    props.add(group);
    return group;
  }
  sites.forEach((up, i) => landmark(place(up), world, i));
  for (let i = 0; i < 150; i++) {
    const up = new T.Vector3((random() - 0.5) * 0.85, 1, -random() * 0.5).normalize();
    if (sites.some((site) => site.distanceTo(up) < 0.15) || Math.abs(up.x) < 0.06) continue;
    const size = 0.1 + random() * 0.3;
    const group = place(up);
    const color = world.name === "Mars" ? 0xd7502e : world.name === "Mjesec" ? 0x7986a4 : 0x149e53;
    if (world.name === "Zemlja" && i % 11 === 0) tree(group, 2.4);
    else group.add(pebble(color, size, size * 0.76, size));
  }
  for (let i = 0; i < 680; i++) {
    const y = 2 * random() - 1,
      a = random() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    const up = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    if (sites.some((site) => site.distanceTo(up) < 0.2) || up.distanceTo(axis) < 0.1) continue;
    const group = place(up);
    const size = 0.15 + random() ** 3 * 1.05;
    if (world.name === "Zemlja" && size > 0.95) tree(group, 2.2);
    else {
      const color =
        world.name === "Zemlja"
          ? i % 2
            ? 0x259c55
            : 0xffe548
          : world.name === "Mars"
            ? i % 2
              ? 0x9d392b
              : 0xde5937
            : i % 2
              ? 0x727d99
              : 0x9fabcd;
      const rock = pebble(color, size, size * 0.65, size * 0.82);
      rock.rotation.y = a;
      group.add(rock);
    }
  }
  result.add(terrain(world), batch(props));
  return result;
}
