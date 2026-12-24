import {
  CircleGeometry,
  Color,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Plane,
  Raycaster,
  RingGeometry,
  Scene,
  Vector2,
  Vector3,
  CanvasTexture,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
} from "three";
import type { Keyboard } from "#shared/input/keyboard";
import { candyArt } from "./candyArt";
import { createChild } from "./children";
import { createForest, trail, crumbs, journey, bridge, type Chapter } from "./forest";

const garden: [number, number][] = [
  [-2.84, 2.37],
  [-3.23, -0.74],
  [-1.12, -1.87],
  [2.91, -2.29],
  [1.52, 1.31],
];
const sweets: [number, number][] = [
  [2.38, 1.13],
  [-2.44, 1.16],
  [0, -1.89],
];

function lollipop(color: string, motif: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const paint = c.getContext("2d")!;
  paint.fillStyle = color;
  paint.fillRect(0, 0, 128, 128);
  paint.translate(64, 64);
  paint.lineWidth = 6;
  paint.lineJoin = "round";
  paint.strokeStyle = "#652943";
  paint.fillStyle = "#fff7d5";
  const shape = new Path2D(motif);
  paint.stroke(shape);
  paint.fill(shape);
  const shine = paint.createRadialGradient(-22, -29, 1, -22, -29, 23);
  shine.addColorStop(0, "#ffffffec");
  shine.addColorStop(1, "#ffffff00");
  paint.fillStyle = shine;
  paint.fillRect(-50, -60, 53, 60);
  paint.strokeStyle = "#ffffff";
  paint.lineWidth = 6;
  paint.beginPath();
  paint.arc(0, 0, 62, 0, Math.PI * 2);
  paint.stroke();
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  const candy = new Group();
  const disk = new Mesh(new CylinderGeometry(0.5, 0.5, 0.14, 36), new MeshLambertMaterial({ color }));
  disk.rotation.x = Math.PI / 2;
  const face = new Mesh(new CircleGeometry(0.5, 36), new MeshBasicMaterial({ map }));
  face.position.z = 0.072;
  const stick = new Mesh(new CylinderGeometry(0.036, 0.036, 0.59, 8), new MeshLambertMaterial({ color: 0xfff0ce }));
  stick.position.y = -0.52;
  candy.add(disk, face, stick);
  candy.rotation.x = -0.27;
  return candy;
}

function flock(scene: Scene) {
  const parts = new InstancedMesh(new IcosahedronGeometry(0.5, 1), new MeshLambertMaterial(), 72);
  parts.frustumCulled = false;
  scene.add(parts);
  const pose = new Object3D();
  const color = new Color();
  const dropped = trail.map(() => -1);
  function drawBird(x: number, y: number, z: number, side: number, flap: number, white: boolean) {
    const size = white ? 1.32 : 1;
    function part(dx: number, dy: number, dz: number, w: number, h: number, d: number, tint: number, roll = 0, pitch = 0) {
      pose.position.set(x + dx * side * size, y + dy * size, z + dz * size);
      pose.scale.set(w * size, h * size, d * size);
      pose.rotation.set(pitch, 0, side * roll);
      pose.updateMatrix();
      parts.setMatrixAt(parts.count, pose.matrix);
      parts.setColorAt(parts.count++, color.setHex(tint));
    }
    const back = white ? 0xfffeeb : 0x7d432c;
    part(-0.2, 0.07, 0, 0.34, 0.083, 0.14, back, -0.43);
    part(0, 0, 0, 0.46, 0.29, 0.29, white ? 0xffffff : 0xff9a41);
    part(0.17, 0.107, 0, 0.25, 0.24, 0.25, back);
    part(0.222, 0.13, 0.112, 0.055, 0.055, 0.049, 0x23162a);
    part(0.323, 0.072, 0, 0.164, 0.08, 0.098, 0xffa014, -0.28);
    for (const sign of [-1, 1]) {
      part(
        -0.05,
        0.062 + 0.16 * Math.sin(flap),
        sign * 0.215 * Math.cos(flap),
        0.23,
        0.08,
        0.47,
        white ? 0xf8ffff : 0x9c5e40,
        0,
        -sign * flap,
      );
    }
  }
  function update(active: boolean, time: number, lead: boolean, arrival: number) {
    parts.visible = active;
    if (!active) return;
    parts.count = 0;
    dropped.forEach((start, i) => {
      if (start < 0) return;
      const age = time - start;
      if (age > 2.6) return;
      const [x, z] = crumbs[i]!;
      const side = x < 0 ? -1 : 1;
      const eating = age >= 1.13;
      if (!eating) {
        const toss = Math.max(0, 1 - age * 2);
        pose.position.set(x + side * (1 - toss) * 0.84, 0.132 + 0.73 * toss, z - 0.22);
        pose.scale.set(0.41, 0.23, 0.295);
        pose.rotation.set(0, 0, toss * 4);
        pose.updateMatrix();
        parts.setMatrixAt(parts.count, pose.matrix);
        parts.setColorAt(parts.count++, color.setHex(0xffcc67));
      }
      const t = age - 1.13;
      const drift = Math.min(1, Math.abs(t) * 0.82);
      const dx = (eating ? 1 : -1) * side;
      drawBird(
        x + side * (1.11 + 4.4 * drift * drift),
        0.15 + drift * drift * 4,
        z - 0.22 - 1.3 * drift,
        dx,
        0.44 + 0.81 * Math.sin(time * 16 + i),
        false,
      );
    });
    if (lead)
      drawBird(
        -0.3 + Math.sin(time * 3) * 0.19 + arrival * arrival * 2.7,
        1.11 + 0.13 * Math.sin(time * 4) + arrival * 1.6,
        -4.18 - journey - arrival,
        1,
        0.54 + Math.sin(time * 15) * 0.76,
        true,
      );
    parts.instanceMatrix.needsUpdate = true;
    if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
  }
  return {
    update,
    drop: (index: number, time: number) => {
      dropped[index] = time;
    },
    reset: () => dropped.fill(-1),
  };
}

function breadMarker() {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d")!;
  g.translate(48, 48);
  g.rotate(-0.2);
  g.lineJoin = "round";
  const slice = new Path2D("M-28 29 V-7 C-48 -16 -36 -38 0 -38 C36 -38 48 -16 28 -7 V29 Q28 35 22 35 H-22 Q-28 35 -28 29 Z");
  for (const [color, width] of [
    ["#fff3b6", 17],
    ["#6d331c", 11],
    ["#f79431", 6],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(slice);
  }
  g.fillStyle = "#ffdd8e";
  g.fill(slice);
  g.fillStyle = "#d08335";
  for (const [x, y] of [
    [-16, -11],
    [13, 13],
    [15, -21],
    [-9, 16],
    [3, 0],
  ] as const) {
    g.beginPath();
    g.arc(x, y, 3.8, 0, Math.PI * 2);
    g.fill();
  }
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  return new Sprite(new SpriteMaterial({ map, depthWrite: false }));
}

function sparkleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d")!;
  const halo = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  halo.addColorStop(0, "#ffffed");
  halo.addColorStop(0.28, "#ffdf79b0");
  halo.addColorStop(1, "#ffaa2600");
  c.fillStyle = halo;
  c.fillRect(0, 0, 128, 128);
  c.fillStyle = "#ffffeb";
  c.fill(new Path2D("M64 13 Q68 60 101 64 Q68 68 64 115 Q60 68 27 64 Q60 60 64 13"));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createAdventure(
  keyboard: Keyboard,
  canvas: HTMLCanvasElement,
  onStone: (count: number) => void,
  finish: () => void,
  effect: (name: "pebble" | "birds" | "step" | "wrong") => void,
) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 16 / 9, 0.1, 45);
  camera.position.set(0, 5.4, 8.5);
  camera.lookAt(0, 0.65, -0.5);
  camera.updateMatrixWorld();
  const forest = createForest(scene);
  const birds = flock(scene);
  const siblings = [createChild(false), createChild(true)];
  const shadowGeometry = new CircleGeometry(0.29, 24);
  const shadowMaterial = new MeshBasicMaterial({ color: 0x101329, transparent: true, opacity: 0.38, depthWrite: false });
  for (const { root } of siblings) {
    const shadow = new Mesh(shadowGeometry, shadowMaterial);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.018;
    root.add(shadow);
    scene.add(root);
  }

  const targets = trail.map(([x, z]) => new Vector3(x, 0, z));
  const door = new Vector3(0, 0, -4.18);
  const candies = candyArt.map(([color, motif]) => {
    const candy = lollipop(color, motif);
    scene.add(candy);
    return candy;
  });
  const pebbleGeometry = new IcosahedronGeometry(1, 1);
  const stones = trail.map(([x, z], i) => {
    const stone = new Mesh(pebbleGeometry, new MeshStandardMaterial({ color: 0xfffaeb, roughness: 0.65 }));
    stone.scale.set(0.29, 0.145, 0.22);
    stone.rotation.y = i * 1.35;
    stone.position.set(x, 0.09, z);
    scene.add(stone);
    return stone;
  });
  const texture = sparkleTexture();
  const bread = breadMarker();
  const glint = new Sprite(new SpriteMaterial({ map: texture, depthWrite: false }));
  scene.add(bread, glint);
  const beacon = new Sprite(new SpriteMaterial({ map: texture, depthTest: false, depthWrite: false }));
  beacon.renderOrder = 2;
  const ring = new Mesh(new RingGeometry(0.45, 0.52, 48), new MeshBasicMaterial({ color: 0xffdf83, transparent: true, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring, beacon);
  const stars = Array.from({ length: 9 }, () => {
    const star = new Sprite(new SpriteMaterial({ map: texture, depthTest: false, depthWrite: false }));
    scene.add(star);
    return star;
  });
  const position = new Vector3();
  const destination = new Vector3();
  const direction = new Vector3();
  const screenPoint = new Vector3();
  const floor = new Plane(new Vector3(0, 1, 0), 0);
  const raycaster = new Raycaster();
  const burst = new Vector3();
  const collected = new Set<number>();
  let chapter: Chapter = 0;
  let spots = garden;
  let elapsed = 0,
    arrival = 0,
    sinceStone = 0;
  let focus: number | undefined;
  let selected: number | undefined;
  let finished = false;
  let hintAt = -1;
  let wrong = -1;
  let shake = 0;
  let footstep = 0;
  let route = false;
  let cameraOffset = 0;

  function reset(page: Chapter) {
    chapter = page;
    route = page === 1 || page === 2;
    spots = page === 0 ? garden : page === 1 ? trail : page === 2 ? crumbs : sweets;
    forest.show(page);
    birds.reset();
    collected.clear();
    elapsed = arrival = cameraOffset = footstep = shake = 0;
    selected = focus = undefined;
    wrong = hintAt = -1;
    finished = false;
    sinceStone = 2;
    door.z = -4.18 - (route ? journey : 0);
    spots.forEach(([x, z], i) => {
      targets[i]!.set(x, 0, z);
      stones[i]!.position.set(x, 0.09, z);
    });
    position.set(0, 0, 3.15);
    destination.copy(position);
    siblings.forEach(({ root }, i) => {
      root.rotation.y = -2.2 + i * 0.2;
    });
    onStone(0);
  }

  function available(index: number) {
    if (index === spots.length) return collected.size === spots.length && chapter !== 0;
    return !collected.has(index) && (!route || index === collected.size);
  }
  function next() {
    let index = 0;
    while (collected.has(index)) index++;
    return index;
  }
  function target(index: number) {
    return index === spots.length ? door : targets[index]!;
  }
  function choose(dx: number, dz: number) {
    if (selected !== undefined) return;
    const origin = focus === undefined ? position : target(focus);
    let best = -Infinity;
    let choice = focus;
    for (let i = 0; i <= spots.length; i++) {
      if (!available(i) || i === focus) continue;
      const p = target(i);
      const x = p.x - origin.x,
        z = p.z - origin.z;
      const distance = Math.hypot(x, z);
      const score = (x * dx + z * dz) / Math.max(0.01, distance) - 0.055 * distance;
      if (score > best) {
        best = score;
        choice = i;
      }
    }
    focus = choice;
    hintAt = -1;
  }
  function go(index: number) {
    if (arrival || finished || !available(index)) return;
    hintAt = -1;
    focus = undefined;
    if (chapter === 3 && index !== collected.size) {
      effect("wrong");
      shake = 0.55;
      wrong = index;
      return;
    }
    selected = index;
    destination.copy(target(index));
  }
  function guide() {
    if (arrival || finished || selected !== undefined) return;
    focus = undefined;
    if (hintAt < 0) hintAt = elapsed;
    else if (elapsed - hintAt >= 1.2) go(next());
  }
  function confirm() {
    if (focus !== undefined) go(focus);
    else if (hintAt < 0) guide();
  }
  function point(x: number, y: number) {
    if (arrival || finished) return;
    const rect = canvas.getBoundingClientRect();
    const u = (x - rect.left) / rect.width,
      v = (y - rect.top) / rect.height;
    function distanceToTap(world: Vector3, height = world.y) {
      screenPoint.set(world.x, height, world.z).project(camera);
      return Math.hypot((u - (screenPoint.x + 1) / 2) * rect.width, (v - (1 - screenPoint.y) / 2) * rect.height);
    }
    if (beacon.visible && distanceToTap(beacon.position) < Math.max(21, rect.height * 0.06)) return go(next());
    let nearest = Infinity;
    selected = focus = undefined;
    hintAt = -1;
    for (let i = 0; i <= spots.length; i++) {
      if (!available(i)) continue;
      const end = i === spots.length;
      const height = end ? 0.93 : chapter === 3 ? 0.86 : chapter === 2 ? 0.48 : 0.19;
      const distance = Math.min(distanceToTap(target(i), height), distanceToTap(target(i)));
      if (distance < nearest && distance < Math.max(26, rect.height * (end ? 0.155 : 0.091))) {
        nearest = distance;
        selected = i;
      }
    }
    if (selected !== undefined) {
      const index = selected;
      selected = undefined;
      destination.copy(position);
      return go(index);
    }
    raycaster.setFromCamera(new Vector2(2 * u - 1, 1 - 2 * v), camera);
    if (raycaster.ray.intersectPlane(floor, destination)) bound(destination);
  }
  function bound(p: Vector3) {
    p.z = Math.max(route ? target(next()).z : door.z, Math.min(p.z, route ? cameraOffset + 3.15 : 3.22));
    // Keep both children between the bridge rails.
    const side = chapter === 1 ? Math.min(3.7, 0.74 + Math.max(0, Math.abs(p.z - bridge) - 2)) : 3.7;
    p.x = Math.max(-side, Math.min(p.x, side));
  }
  function reach(index: number) {
    selected = focus = undefined;
    hintAt = -1;
    const spot = target(index);
    destination.copy(spot);
    sinceStone = 0;
    burst.copy(spot);
    if (index !== spots.length) {
      collected.add(index);
      if (chapter === 2) birds.drop(index, elapsed);
      else effect("pebble");
      onStone(collected.size);
      if (chapter !== 0 || collected.size < spots.length) return;
    }
    arrival = 0.001;
  }
  function update(dt: number, controls = true) {
    if (finished) return;
    elapsed += dt;
    sinceStone += dt;
    shake = Math.max(0, shake - dt);
    const speed = route ? 1.95 : 2.1;
    if (!arrival && controls) {
      const dx = Number(keyboard.wasPressed("ArrowRight")) - Number(keyboard.wasPressed("ArrowLeft"));
      const dz = Number(keyboard.wasPressed("ArrowDown")) - Number(keyboard.wasPressed("ArrowUp"));
      if (dx || dz) choose(dx, dz);
      const x = keyboard.axis(["KeyA"], ["KeyD"]);
      const z = keyboard.axis(["KeyW"], ["KeyS"]);
      if (x || z) {
        selected = focus = undefined;
        hintAt = -1;
        destination.copy(position).addScaledVector(direction.set(x, 0, z).normalize(), speed * dt);
        bound(destination);
      }
    }
    const leavingGarden = chapter === 0 && arrival > 0.6;
    if (leavingGarden) destination.set(0, 0, -5.3);
    direction.subVectors(destination, position);
    const distance = direction.length();
    const walking = distance > 0.001;
    position.addScaledVector(direction.normalize(), Math.min(distance, speed * dt));
    if (chapter === 1) bound(position);
    if (walking) {
      footstep -= dt;
      if (footstep <= 0) {
        effect("step");
        footstep = 0.46;
      }
    }
    if (arrival) {
      arrival += dt;
      if (chapter === 0 ? leavingGarden && !walking : arrival > 1.3) {
        finished = true;
        finish();
        return;
      }
    } else if (selected !== undefined) {
      if (position.distanceTo(target(selected)) < 0.16) reach(selected);
    } else if (walking && chapter !== 3) {
      for (let i = 0; i <= spots.length; i++) {
        if (available(i) && position.distanceTo(target(i)) < 0.39) {
          reach(i);
          break;
        }
      }
    }
    if (route) cameraOffset = Math.max(-journey, Math.min(cameraOffset, position.z - 2.45));
    camera.position.set(0, 5.4, 8.5 + cameraOffset);
    camera.updateMatrixWorld();
    forest.update(dt, cameraOffset);
    const current = target(next());
    siblings.forEach(({ root, update }, i) => {
      const side = i === 0 ? -1 : 1;
      root.position.copy(position);
      if (chapter === 1 && Math.abs(position.z - bridge) < 2) root.position.y = 0.06;
      root.position.x += side * 0.34;
      root.position.z += side * 0.08;
      const angle = walking ? Math.atan2(direction.x, direction.z) : Math.atan2(current.x - root.position.x, current.z - root.position.z);
      const turn = angle - root.rotation.y;
      root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 12));
      update(dt * (walking ? 1.55 : 1), walking);
    });
    if (chapter === 2 && !arrival && sinceStone >= 0.76 && sinceStone - dt < 0.76) effect("birds");
    birds.update(chapter === 2, elapsed, collected.size === spots.length, arrival);
    if (chapter === 3) forest.knock(arrival);
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
    beacon.visible = !arrival && hintAt >= 0 && selected === undefined;
    ring.visible = !arrival && (focus !== undefined || beacon.visible);
    bread.visible = chapter === 2 && current !== door && !beacon.visible;
    bread.position.copy(current);
    bread.position.y = 0.56 + pulse * 0.095;
    bread.scale.setScalar(0.82);
    glint.visible = chapter === 1 && current !== door && !beacon.visible;
    glint.position.copy(current);
    glint.position.y = 0.27;
    glint.scale.setScalar(0.7 + pulse * 0.55);
    beacon.position.copy(current);
    beacon.position.y = (current === door ? (chapter === 2 ? 1.77 : 1) : chapter === 3 ? 1.49 : 0.53) + pulse * 0.13;
    beacon.scale.setScalar((current === door && chapter !== 2 ? 1.7 : 1.04) + pulse * 0.25);
    ring.position.copy(focus === undefined ? current : target(focus));
    ring.position.y = 0.054;
    ring.scale.setScalar(1 + pulse * 0.26);
    ring.material.opacity = focus !== undefined ? 1 : 0.88 - 0.54 * pulse;
    ring.material.color.setHex(focus !== undefined ? 0x83ffdd : 0xffdf83);
    candies.forEach((candy, i) => {
      candy.visible = chapter === 3 && !collected.has(i);
      if (!candy.visible) return;
      candy.position.copy(targets[i]!);
      candy.position.y = 0.86 + 0.07 * Math.sin(elapsed * 3 + i);
      candy.rotation.z = Math.sin(elapsed * 2 + i) * 0.1;
      if (i === wrong && shake > 0) candy.position.x += shake * 0.56 * Math.sin(elapsed * 31);
    });
    stones.forEach((stone, i) => {
      const done = collected.has(i);
      stone.visible = (chapter === 1 && i <= collected.size) || (chapter === 0 && !done);
      if (!stone.visible) return;
      stone.material.color.setHex(done ? 0xffbf43 : 0xfffaff);
      stone.material.emissive.setHex(chapter === 0 ? 0x343646 : done ? 0xc97119 : 0xfffbc3);
    });
    stars.forEach((star, i) => {
      star.visible = sinceStone < 1;
      if (!star.visible) return;
      const radius = 0.27 + 0.56 * sinceStone;
      star.position.set(
        burst.x + radius * Math.cos(i * 2.4),
        0.18 + sinceStone * (1 + (i % 3) * 0.45),
        burst.z + radius * Math.sin(i * 2.4),
      );
      star.scale.setScalar(0.41 * (1 - sinceStone));
    });
  }
  return { scene, camera, point, guide, confirm, reset, update };
}
