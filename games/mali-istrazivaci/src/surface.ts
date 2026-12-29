import * as T from "three";
import { radius, sites, type World } from "./expedition";
import { batch, pebble, random, shape } from "./shapes";

const axis = new T.Vector3(0, 1, 0);
const sand = new T.Color(0xffbb67);
const hill = new T.Vector3(0.58, 0.64, -0.5).normalize();
export function height(world: World, up: T.Vector3) {
  const { x, y, z } = up;
  const waves = Math.sin(9 * x + 2 * z) * Math.cos(8 * z + 3 * y) + 0.4 * Math.cos(16 * x - 7 * y) * Math.sin(17 * z);
  let h = radius + waves * 0.9 + Math.max(0, 1 - up.distanceTo(hill)) * 1.6;
  const d = up.distanceTo(sites[0]!) * radius;
  if (world.name === "Mjesec" || world.name === "Merkur" || world.name === "Vesta") {
    const rim = world.name === "Vesta" ? 7 : 4;
    h += 1.15 * Math.exp(-((d - rim) ** 2) / 2) - 1.2 * Math.exp((-d * d) / 10);
    if (world.name === "Merkur") h -= 2.2 * (1 - T.MathUtils.smoothstep(up.distanceTo(sites[2]!) * radius, 2, 6));
    if (world.name === "Vesta") h += 0.9 * Math.sin(x * 63 + z * 24) * Math.max(0, 1 - up.distanceTo(sites[1]!) * 4);
  }
  if (world.name === "Venera") h += 3 * (1 - T.MathUtils.smoothstep(d, 3.8, 6.6));
  if (world.name === "Zemlja") h = T.MathUtils.lerp(radius - 2.7, h, T.MathUtils.smoothstep(d, 5.2, 9));
  if (world.name === "Mars") {
    const volcano = up.distanceTo(sites[1]!) * radius;
    h += 5.2 * (1 - T.MathUtils.smoothstep(volcano, 1, 7)) - 1.4 * Math.exp((-volcano * volcano) / 2);
    const canyon = sites[3]!;
    h -=
      3 *
      (1 - T.MathUtils.smoothstep(Math.abs(x - canyon.x) * radius, 1.3, 4)) *
      (1 - T.MathUtils.smoothstep(Math.abs(z - canyon.z) * radius, 6, 11));
    h += 1.35 * Math.cos(z * 43 + x * 14) * Math.max(0, 1 - up.distanceTo(sites[4]!) * 4);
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
  const colors =
    world.name === "Mjesec"
      ? [0x8692b3, 0xc0cce2]
      : world.name === "Mars"
        ? [0xbf4835, 0xffac66]
        : world.name === "Zemlja"
          ? [0x4ab657, 0xb7dc4e]
          : [world.shadow, world.color];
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
      if (world.name === "Mjesec" && unit.distanceTo(sites[3]!) < 0.16) tint.multiplyScalar(0.32);
      if (world.name === "Mars" && h < radius - 1.6) tint.set(0x762038);
      if (world.name === "Mars" && unit.distanceTo(sites[4]!) < 0.2) tint.lerp(sand, 0.4);
      if (world.name === "Merkur") {
        const distance = unit.distanceTo(sites[0]!);
        const angle = Math.atan2(unit.x, unit.z - sites[0]!.z);
        if (distance < 0.22 && distance > 0.075 && Math.sin(angle * 14) > 0.48) tint.set(0xfde4b5);
        if (unit.distanceTo(sites[2]!) < 0.09) tint.set(0x271f32);
      }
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
    case "lander":
      group.add(
        shape(new T.CylinderGeometry(1.3, 1.45, 1.5, 8), 0xffb521, 0, 1.65),
        shape(new T.CylinderGeometry(1, 1.2, 0.25, 8), 0xf3faff, 0, 2.52),
      );
      for (const x of [-1, 1])
        for (const z of [-1, 1]) {
          const leg = shape(new T.CylinderGeometry(0.08, 0.11, 2.6, 6), 0xf4f5ff, 1.2 * x, 0.9, 1.2 * z);
          leg.rotation.set(-z * 0.49, 0, x * 0.49);
          group.add(leg, shape(new T.CylinderGeometry(0.3, 0.48, 0.25, 8), 0xffa526, 1.72 * x, 0.04, 1.72 * z));
        }
      break;
    case "flowers":
      for (let i = 0; i < 16; i++) {
        const x = 2.4 * Math.sin(i * 2.4) * Math.sqrt(i / 16),
          z = 2.4 * Math.cos(i * 2.4) * Math.sqrt(i / 16);
        const y = 1 + 0.6 * Math.sin(i * 5);
        group.add(shape(new T.CylinderGeometry(0.07, 0.1, y + 1, 5), 0x198f42, x, (y - 1) / 2, z));
        for (let j = 0; j < 6; j++) {
          const petal = pebble(i % 2 ? 0xff497a : 0xffffff, 0.2, 0.22, 0.17);
          petal.position.set(x + 0.29 * Math.sin((j * Math.PI) / 3), y + 0.29 * Math.cos((j * Math.PI) / 3), z);
          group.add(petal);
        }
        const middle = pebble(0xffbf22, 0.23, 0.23, 0.23);
        middle.position.set(x, y, z);
        group.add(middle);
      }
      break;
    case "peaks":
    case "caloris":
      for (let i = 0; i < 10; i++) {
        const snow = world.name === "Zemlja";
        const r = snow ? 2 : 6;
        const h = snow ? 4 + (i % 3) * 1.5 : 2 + (i % 3);
        const x = Math.sin(i * 0.628) * r,
          z = Math.cos(i * 0.628) * r;
        group.add(shape(new T.ConeGeometry(2, h + 2, 6), snow ? 0x6878a4 : 0x887567, x, h / 2 - 2, z));
        if (snow) group.add(shape(new T.ConeGeometry(0.79, (h + 2) * 0.38, 6), 0xeaffff, x, h - 1 - (h + 2) * 0.18, z));
      }
      break;
    case "cliffs":
    case "folds":
      for (let i = -3; i <= 3; i++) {
        const cliffs = world.name === "Merkur";
        const ridge = pebble(cliffs ? 0x977965 : 0xc56621, 0.9, cliffs ? 3 + 0.4 * Math.sin(i * 3) : 0.75, cliffs ? 1.6 : 4);
        ridge.position.set(i, 0, Math.sin(i));
        group.add(ridge);
        if (!cliffs) {
          const cross = pebble(0xe2923a, 4, 0.78, 0.85);
          cross.position.z = i;
          group.add(cross);
        }
      }
      break;
    case "heat":
      group.add(
        shape(new T.CylinderGeometry(0.34, 0.34, 4, 12), 0xffeed3, 0, 1.8),
        shape(new T.SphereGeometry(0.68, 12, 8), 0xff301d, 0, 0.62),
        shape(new T.CylinderGeometry(0.13, 0.13, 3, 8), 0xff301d, 0, 2, 0.29),
      );
      for (let i = 0; i < 6; i++) group.add(shape(new T.BoxGeometry(0.33, 0.07, 0.07), 0x613342, 0.32, 1.45 + i * 0.36, 0.26));
      break;
    case "dawn":
      group.translateY(-1.25);
      group.rotateY(-0.83);
      group.add(
        shape(new T.BoxGeometry(1.45, 1.7, 1.5), 0xffb838, 0, 4),
        shape(new T.CylinderGeometry(1.18, 0.36, 0.51, 12), 0xf8f8ff, 0, 5),
      );
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++) {
          group.add(
            shape(new T.BoxGeometry(1.04, 0.12, 2.1), 0x2461bc, side * (1.3 + i * 1.1), 4.15),
            shape(new T.BoxGeometry(1.1, 0.07, 2.26), 0xc3e6ff, side * (1.3 + i * 1.1), 4.08),
          );
        }
      break;
    case "shade":
      for (let i = -2; i <= 2; i++) {
        const frost = pebble(0xbdeaff, 1, 0.31, 0.8);
        frost.position.set(i, 0.15, Math.sin(i * 4));
        group.add(frost);
      }
      break;
    case "basin":
      group.add(shape(new T.ConeGeometry(2, 3.8, 8), 0x887684, 0, 0.87));
      break;
    case "dome":
      group.add(shape(new T.CylinderGeometry(1.2, 1.45, 0.16, 16), 0x99401b, 0, 0.12));
      break;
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
    case "fragments":
    case "stones":
      for (let i = 0; i < 9; i++) {
        const ice = world.stops[index]!.item === "ice";
        const size = 0.7 + random() * 1.6;
        const rock = pebble(
          ice ? (i % 2 ? 0xccffff : 0x61cdff) : world.name === "Vesta" ? 0x645066 : i % 2 ? 0xe45124 : 0x8e3037,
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
    case "acid":
    case "cloud":
      for (let i = -2; i <= 2; i++) {
        const cloud = pebble(world.name === "Venera" ? 0xffe98a : 0xffffff, 1.9, 1.8 - Math.abs(i) * 0.42, 1.55, 1);
        cloud.position.set(i * 1.35, 3.65, 0);
        group.add(cloud);
      }
      break;
  }
}

export function surface(world: World) {
  const darkRock = new T.Color(world.shadow).getHex();
  const lightRock = new T.Color(world.color).getHex();
  const result = new T.Group();
  const props = new T.Group();
  function place(up: T.Vector3) {
    const group = new T.Group();
    group.position.copy(up).multiplyScalar(height(world, up));
    group.quaternion.setFromUnitVectors(axis, up);
    props.add(group);
    return group;
  }
  world.stops.forEach((_, i) => landmark(place(sites[i]!), world, i));
  for (let i = 0; i < 150; i++) {
    const up = new T.Vector3((random() - 0.5) * 0.85, 1, -random() * 0.5).normalize();
    if (sites.some((site) => site.distanceTo(up) < 0.15) || Math.abs(up.x) < 0.06) continue;
    const size = 0.1 + random() * 0.3;
    const group = place(up);
    const color = world.name === "Mars" ? 0xd7502e : world.name === "Zemlja" ? 0x149e53 : darkRock;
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
              ? darkRock
              : lightRock;
      const rock = pebble(color, size, size * 0.65, size * 0.82);
      rock.rotation.y = a;
      group.add(rock);
    }
  }
  result.add(terrain(world), batch(props));
  return result;
}
