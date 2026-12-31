import { ids } from "./activities";
import * as T from "three";
import { PI, V, UP, lights, train, planet, alien, sweet, witchHat, ball } from "./models";
import { skyTexture, path } from "./scenery";
export interface Pose {
  p: T.Vector3;
  yaw: number;
  tilt: number;
}
interface Controls {
  thrust: number;
  steer: number;
  lift: number;
  assist: boolean;
}

const { clamp, damp, lerp } = T.MathUtils;
const v = new V(),
  temp = new V(),
  side = new V();
const forward = (a: number, p = 0) => new V(Math.sin(a) * Math.cos(p), Math.sin(p), -Math.cos(a) * Math.cos(p));
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export function createWorld(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(50, 1, 0.1, 420);
  const sky = new T.Mesh(
    new T.SphereGeometry(310, 54, 30),
    new T.MeshBasicMaterial({ map: skyTexture(), side: T.BackSide, depthWrite: false }),
  );
  scene.add(sky);
  lights(scene);
  const studio = new T.Scene(),
    photoCam = new T.OrthographicCamera(-1.6, 1.6, 1.6, -1.6, 0.01, 24);
  photoCam.position.set(0, 0.15, 9);
  photoCam.lookAt(0, 0, 0);
  lights(studio);
  renderer.setSize(360, 360, false);
  function snap(m: T.Group, sz = 1.6, y = 0) {
    studio.add(m);
    m.position.y = y;
    m.rotation.y = -0.095;
    photoCam.left = photoCam.bottom = -sz;
    photoCam.right = photoCam.top = sz;
    photoCam.updateProjectionMatrix();
    renderer.render(studio, photoCam);
    const url = canvas.toDataURL();
    studio.remove(m);
    m.traverse((c) => {
      if (c instanceof T.Mesh) {
        c.geometry.dispose();
        c.material.dispose();
      }
    });
    return url;
  }
  const pics = {
    kid: ids.map((i) => snap(alien(i), i === 2 ? 1.57 : 1.46, -0.105)),
    mom: ids.map((i) => snap(alien(i, true), 1.718, -0.446)),
    sweet: ids.map((type) => Array.from({ length: type === 0 ? 6 : 3 }, (_, k) => snap(sweet(type, k), 1.35))),
    hat: snap(witchHat(), 1.19, -0.37),
  };
  const cars = [train(), ...ids.map(() => train(true))];
  for (const c of cars) scene.add(c.g);
  const kids = ids.map((i) => {
    const a = alien(i);
    a.scale.setScalar(0.81);
    a.position.y = 2.06;
    a.visible = false;
    return a;
  });
  const worlds = [0, 1, 2, 3].map((i) => {
    const body = planet(i);
    const radius = i === 3 ? 11.2 : 10.4;
    scene.add(body);
    body.scale.setScalar(radius);
    return { id: i, body, center: body.position, radius };
  });
  const rails = path(scene),
    pos = new V(),
    cameraOffset = new V();
  const puffs: { m: ReturnType<typeof ball>; t: number; size: number; up: number }[] = [];
  for (let i = 0; i < 19; i++) {
    const m = ball(scene, new T.MeshLambertMaterial({ color: "#fff2ff", transparent: true, opacity: 0.8, depthWrite: false }), 0, 0, 0, 1);
    m.visible = false;
    puffs.push({ m, t: 10, size: 0, up: 0 });
  }
  let boarding: { passenger: T.Group; t: number } | null = null,
    lastPuff = 0,
    whistle = 0,
    time = 0;
  const history: (Pose & { s: number })[] = [],
    order: number[] = [];
  let yaw = 0,
    tilt = 0,
    turn = 0,
    speed = 0,
    dist = 0,
    target = -1,
    viewYaw = 0,
    viewPitch = 0,
    timer = 0,
    preTurn = 0;
  const carCount = cars.length - 1;
  function resize() {
    cam.aspect = innerWidth / innerHeight;
    cam.fov = cam.aspect < 1 ? 68 : 51;
    cam.updateProjectionMatrix();
    renderer.setDrawingBufferSize(
      innerWidth,
      innerHeight,
      Math.min(devicePixelRatio, 1.65, Math.sqrt(2350000 / (innerWidth * innerHeight))),
    );
  }
  resize();
  window.addEventListener("resize", resize);
  function reset() {
    pos.set(0, 0, 0);
    speed = turn = tilt = yaw = viewYaw = viewPitch = timer = dist = preTurn = 0;
    target = -1;
    history.length = order.length = 0;
    const w = clamp(cam.aspect, 0.6, 1.92);
    worlds[0]!.center.set(w < 1 ? -32 : -49 * w, 6, -86);
    worlds[1]!.center.set(0, 1.5, -129);
    worlds[2]!.center.set(w < 1 ? 10 : Math.max(13, 24 * w - 20), w < 1 ? -23 : -15, -73);
    boarding = null;
    whistle = lastPuff = 0;
    for (const kid of kids) {
      kid.visible = false;
      kid.removeFromParent();
    } // Retain passengers and their meshes for the next trip.
    for (const world of worlds) {
      world.body.visible = world.id !== 3;
      world.body.scale.setScalar(world.radius * (w < 1 ? 0.665 : 1));
    }
    for (const puff of puffs) {
      puff.m.visible = false;
      puff.t = 10;
    }
    for (let i = 0; i < cars.length; i++) cars[i]!.g.visible = true;
  }
  reset();
  function stop() {
    speed = turn = 0;
    target = -1;
  }
  function board(i: number) {
    if (order.includes(i)) return;
    order.push(i);
    worlds[i]!.body.visible = false;
    // Each boarding platform is straight and level, including after a steep approach.
    history.length = 0;
    tilt = viewPitch = preTurn = 0;
    viewYaw = yaw;
    for (const puff of puffs) {
      puff.m.visible = false;
      puff.t = 10;
    }
    const seat = cars[order.length]!.g,
      passenger = kids[i]!;
    seat.add(passenger);
    passenger.visible = true;
    boarding = { passenger, t: 0 };
    if (order.length === 3) {
      const dest = worlds[3]!;
      dest.center.copy(pos).addScaledVector(forward(yaw), 108);
      dest.center.y = pos.y * 0.92;
      dest.body.visible = true;
    }
  }
  function select(i: number) {
    if (worlds[i]?.body.visible) target = i;
  }
  function drive(dt: number, { thrust, steer, lift, assist }: Controls) {
    if (boarding) return -1;
    if (steer || thrust || lift) target = -1;
    let climb = lift * 0.43;
    if (target >= 0) {
      const d = temp.subVectors(worlds[target]!.center, pos),
        ang = angle(Math.atan2(d.x, -d.z) - yaw);
      steer = clamp(ang * 2.85, -1, 1);
      thrust = Math.max(0, Math.cos(ang)) ** 2;
      climb = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -1.31, 1.31);
      if (Math.hypot(d.x, d.z) < 3) thrust = 1;
    } else if (assist && Math.abs(steer) < 0.06 && !lift) {
      for (const w of worlds)
        if (w.body.visible) {
          const d = temp.subVectors(w.center, pos);
          if (d.dot(forward(yaw)) > 0 && Math.abs(d.dot(side.set(Math.cos(yaw), 0, Math.sin(yaw)))) < 6)
            climb = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.34, 0.34);
        }
    }
    turn = damp(turn, steer, 9, dt);
    speed = damp(speed, thrust * (thrust < 0 ? 6 : 10), thrust ? 4 : 6, dt);
    const dy = turn * dt * (target >= 0 ? 1.77 : 1.42);
    yaw += dy;
    tilt = damp(tilt, climb, 6, dt);
    const ds = speed * dt;
    if (Math.abs(speed) < 1.9 && Math.abs(dy) > 0.00001)
      for (const h of history) {
        h.p.sub(pos).applyAxisAngle(UP, -dy).add(pos);
        h.yaw += dy;
      }
    if (ds > 0.00001) {
      if (!history.length || history.at(-1)!.s < dist - 0.16) history.push({ p: pos.clone(), s: dist, yaw, tilt });
      pos.addScaledVector(forward(yaw, tilt), ds);
      dist += ds;
      while (history.length && history[0]!.s < dist - 21) history.shift();
    } else if (ds < -0.00001) {
      const h = sample(ds);
      pos.copy(h.p);
      dist += ds;
      yaw = h.yaw;
      tilt = h.tilt;
      while (history.length && history.at(-1)!.s >= dist) history.pop();
    }
    if (Math.abs(speed) < 1 && !thrust && lift) {
      const rise = dt * lift * 4.5;
      pos.y += rise;
      for (const h of history) h.p.y += rise;
    }
    if (pos.length() > 286 && target < 0) {
      const active = worlds.filter((w) => w.body.visible);
      active.sort((a, b) => a.center.distanceToSquared(pos) - b.center.distanceToSquared(pos));
      if (active.length) target = active[0]!.id;
    }
    for (const w of worlds)
      if (w.body.visible && pos.distanceTo(w.center) < w.body.scale.x + 5.9 && (target === -1 || w.id === target)) {
        stop();
        return w.id;
      }
    return -1;
  }
  function sample(s: number): Pose {
    if (s >= 0) {
      const a = preTurn * s * 0.041;
      return { p: pos.clone().addScaledVector(forward(yaw + a, tilt), s), yaw: yaw + 2 * a, tilt };
    }
    let idx = history.length - 1;
    while (idx >= 0 && history[idx]!.s > dist + s) idx--;
    if (idx < 0) {
      const h = history[0] || { p: pos, s: dist, yaw, tilt };
      return { p: h.p.clone().addScaledVector(forward(h.yaw, h.tilt), dist + s - h.s), yaw: h.yaw, tilt: h.tilt };
    }
    const a = history[idx]!,
      b = history[idx + 1] || { p: pos, s: dist, yaw, tilt },
      u = clamp((dist + s - a.s) / (b.s - a.s || 1), 0, 1);
    return { p: a.p.clone().lerp(b.p, u), yaw: lerp(a.yaw, b.yaw, u), tilt: lerp(a.tilt, b.tilt, u) };
  }
  function frame(dt: number) {
    time += dt;
    timer += dt;
    whistle -= dt;
    preTurn = damp(preTurn, turn, 7, dt);
    cars.forEach((c, k) => {
      const id = order[k - 1],
        a = sample(k === 0 ? 0 : -4.02 - (k - 1) * 3.02);
      c.g.position.copy(a.p);
      c.g.rotation.set(a.tilt, -a.yaw, 0, "YXZ");
      c.spin(dist);
      if (k && id !== undefined) {
        const kid = kids[id]!;
        kid.position.set(0, 2.05 + Math.sin(time * 3 + k) * 0.067, 0);
        kid.rotation.set(0, 0.35 + 0.23 * Math.sin(time * 2 + k), 0);
        if (boarding?.passenger === kid) {
          boarding.t += dt;
          const u = Math.min(1, boarding.t / 1.26),
            r = 1 - u;
          kid.position.x = 4.3 * r;
          kid.position.y += r * 0.74 + Math.sin(u * PI) * 2.65;
          kid.rotation.z = -0.42 * Math.sin(2 * u * PI);
          kid.scale.setScalar(0.81 * (1 - 0.66 * r * r + 0.14 * Math.sin(u * PI)));
          if (u >= 1) boarding = null;
        }
      }
    });
    rails(sample, dist, Math.min(1, timer * 1.7) * (13.8 + Math.abs(speed) * 0.48 + Math.sin(time * 1.95) * 0.36), time);
    if ((lastPuff -= dt) < 0) {
      const puff = puffs.find((b) => b.t > 1.34);
      if (puff) {
        puff.m.position.set(0, 3.54, -1.65).applyQuaternion(cars[0]!.g.quaternion).add(pos);
        puff.t = 0;
        puff.m.visible = true;
        puff.size = whistle > 0 ? 0.49 : 0.416;
        puff.up = whistle > 0 ? 2.45 : 1.28;
      }
      lastPuff = whistle > 0 ? 0.042 : 0.235 - Math.abs(speed) * 0.011;
    }
    for (const p of puffs)
      if (p.m.visible) {
        p.t += dt;
        p.m.position.y += dt * p.up;
        p.m.position.x -= dt * 0.41;
        p.m.position.z += dt * 0.32;
        p.m.material.opacity = Math.max(0, 0.85 - p.t * 0.62);
        p.m.scale.setScalar((p.t + 0.52) * p.size);
        if (p.t > 1.35) p.m.visible = false;
      }
    for (const w of worlds) {
      w.body.rotation.y = w.id === 3 ? Math.atan2(cam.position.x - w.center.x, cam.position.z - w.center.z) : time * 0.095 + w.id * 2.9;
      w.body.rotation.z = 0.162 * Math.sin(time * 0.7 + w.id);
    }
    const tall = clamp(1.3 - cam.aspect, 0, 1),
      f = 1 - tall * 0.74;
    viewYaw += angle(yaw - viewYaw) * (1 - Math.exp(-dt * 5.7));
    const tail = sample(-10.06).p;
    const slope = Math.atan2(pos.y - tail.y, Math.hypot(pos.x - tail.x, pos.z - tail.z));
    viewPitch = damp(viewPitch, tilt * 0.57 + slope * 0.43, 5, dt);

    const following = clamp(Math.abs(speed) / 10 + 0.5 * Math.abs(turn), 0, 1);
    const x = (6.3 - 2.7 * following + carCount * 1.1) * f,
      z = 11.42 + carCount * 2.82 + following * 0.5 + tall * 2.43;
    const y = 5.28 + carCount * 1.18 + tall * 1.2;
    cameraOffset
      .set(x, y, z)
      .applyAxisAngle(new V(1, 0, 0), viewPitch * 0.86)
      .applyAxisAngle(UP, -viewYaw);
    cam.position.copy(pos).add(cameraOffset);
    const pan = Math.atan2(x, z) * (0.42 + 0.118 * carCount + 0.113 * tall);
    cam.rotation.set(-0.184 - 0.017 * carCount - 0.04 * tall + viewPitch * 0.86, -viewYaw + pan, 0, "YXZ");
    sky.position.copy(cam.position);
    cam.updateMatrixWorld();
    renderer.render(scene, cam);
  }
  function project(w: (typeof worlds)[number]) {
    const d = v.copy(w.center).applyMatrix4(cam.matrixWorldInverse);
    const behind = d.z > -0.01;
    const r = (w.body.scale.x * innerHeight) / (2 * Math.tan((cam.fov * PI) / 360) * Math.max(-d.z, 1));
    const q = temp.copy(w.center).project(cam);
    const x = behind ? (d.x > 0 ? innerWidth + 20 : -20) : (0.5 + 0.5 * q.x) * innerWidth;
    const y = behind ? innerHeight * 0.45 : (0.5 - 0.5 * q.y) * innerHeight;
    return { x, y, r: behind ? 0 : r };
  }
  return {
    get boarding() {
      return !!boarding;
    },
    pics,
    reset,
    order,
    select,
    board,
    drive,
    frame,
    project,
    worlds,
    honk() {
      whistle = 0.56;
    },
    get target() {
      return target;
    },
    get speed() {
      return speed;
    },
  };
}
