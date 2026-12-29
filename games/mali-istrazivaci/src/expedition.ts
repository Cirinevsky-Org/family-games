import { MathUtils, Vector3 } from "three";

export const worlds = [
  {
    name: "Mjesec",
    center: new Vector3(-32, 5, -63),
    radius: 10,
    sky: "#101635",
    color: "#b3c9e6",
    highlight: "#fffbe5",
    shadow: "#647da7",
    stops: [
      { item: "crater", name: "Krater", fact: "Kad kamen iz svemira udari u Mjesec, ostane rupa. To je krater!" },
      { item: "foot", name: "Trag", fact: "Na Mjesecu nema vjetra koji bi otpuhao tragove astronauta." },
      { item: "earth", name: "Zemlja", fact: "S Mjeseca se vidi naša Zemlja. Mjesec putuje oko nje!" },
    ],
  },
  {
    name: "Mars",
    center: new Vector3(0, 0, -112),
    radius: 18,
    sky: "#de6954",
    color: "#ff8457",
    highlight: "#ffd584",
    shadow: "#aa354a",
    stops: [
      { item: "stones", name: "Kamenje", fact: "Mars je crven zbog hrđe u prašini i kamenju." },
      { item: "mountain", name: "Vulkan", fact: "Na Marsu je vulkan Olimp. Viši je od svih planina na Zemlji!" },
      { item: "ice", name: "Led", fact: "I na Marsu ima vode. Na njegovim polovima ima leda!" },
    ],
  },
  {
    name: "Zemlja",
    center: new Vector3(33, 6, -61),
    radius: 16,
    sky: "#43c0dc",
    color: "#35cce8",
    highlight: "#bbfff4",
    shadow: "#1660b6",
    stops: [
      { item: "water", name: "More", fact: "Zemlja iz svemira izgleda plavo jer je većina njezine površine pod vodom." },
      { item: "tree", name: "Stablo", fact: "Stabla nam daju kisik koji dišemo." },
      { item: "cloud", name: "Oblak", fact: "U oblaku se skrivaju sitne kapljice vode ili kristalići leda." },
    ],
  },
] as const;

export type World = (typeof worlds)[number];
export type Item = World["stops"][number]["item"];

export type Stop = World["stops"][number];
export const radius = 48;
export const sites = [new Vector3(0, 44, -19), new Vector3(-21, 40, -15), new Vector3(23, 40, -11)].map((v) => v.normalize());
export const cruise = 22;
export const drive = 8;
const vertical = new Vector3(0, 1, 0);
const clearance: Partial<Record<Item, number>> = { stones: 4.7, ice: 4.7, tree: 1.9, earth: 1.65 };

export class Expedition {
  world: World | undefined;
  found = new Set<Item>();
  position = new Vector3();
  up = vertical.clone();
  forward = new Vector3(0, 0, -1);
  speed = 0;
  turn = 0;
  target: number | undefined;
  private direction = new Vector3();
  private right = new Vector3();
  private pitch = 0;

  distance(index: number) {
    if (this.world) return radius * this.up.angleTo(sites[index]!);
    const planet = worlds[index]!;
    return this.position.distanceTo(planet.center) - planet.radius;
  }

  get near() {
    return worlds.findIndex((_, index) => this.distance(index) < (this.world ? 6 : 13));
  }

  land() {
    const index = this.near;
    if (this.world || index < 0) return false;
    this.world = worlds[index];
    this.resetMotion();
    return true;
  }

  launch() {
    if (!this.world) return;
    const origin = this.world;
    this.world = undefined;
    this.resetMotion();
    this.position
      .copy(origin.center)
      .normalize()
      .multiplyScalar(-origin.radius - 18)
      .add(origin.center);
    this.forward.copy(this.position).negate().setY(0).normalize();
  }

  private resetMotion() {
    this.target = undefined;
    this.speed = this.turn = this.pitch = 0;
    this.up.copy(vertical);
    this.forward.set(0, 0, -1);
  }

  discover() {
    const stop = this.world?.stops[this.near];
    if (stop) this.found.add(stop.item);
    return stop;
  }

  private avoidLandmarks(world: World, dt: number) {
    for (const [index, stop] of world.stops.entries()) {
      const distance = clearance[stop.item];
      if (!distance) continue;
      const site = sites[index]!;
      if (this.up.distanceToSquared(site) >= (distance / radius) ** 2) continue;
      const outward = this.direction.copy(this.up).projectOnPlane(site).normalize();
      // Slide around the edge when a different destination is on the other side.
      if (this.target !== undefined && this.target !== index) {
        const side = this.right.crossVectors(site, outward).dot(sites[this.target]!) < 0 ? -1 : 1;
        outward.applyAxisAngle(site, (side * dt * drive) / distance);
      } else {
        this.target = undefined;
        this.speed = 0;
      }
      this.up
        .copy(site)
        .multiplyScalar(Math.cos(distance / radius))
        .addScaledVector(outward, Math.sin(distance / radius));
      this.forward.projectOnPlane(this.up).normalize();
    }
  }

  move(dt: number, thrust: number, steer: number, lift: number) {
    const limit = this.world ? drive : cruise;
    const desired = this.direction;
    if (thrust || steer || lift) this.target = undefined;
    if (this.target !== undefined) {
      const remaining = this.distance(this.target) - (this.world ? 4.5 : 10);
      if (remaining <= 0.3) {
        this.target = undefined;
      } else {
        if (this.world) desired.copy(sites[this.target]!);
        else desired.subVectors(worlds[this.target]!.center, this.position).normalize();
        const rise = desired.y;
        desired.projectOnPlane(this.up).normalize();
        const angle =
          !this.world && Math.abs(rise) > 0.98
            ? 0
            : Math.atan2(this.right.crossVectors(this.forward, this.up).dot(desired), this.forward.dot(desired));
        steer = MathUtils.clamp(angle * 2.7, -1, 1);
        thrust = Math.min(1, (remaining * 3) / limit) * Math.max(0, Math.cos(angle));
        lift = Math.asin(MathUtils.clamp(rise, -1, 1)) / 1.12;
      }
    }

    this.turn = MathUtils.damp(this.turn, steer, 10, dt);
    this.speed = MathUtils.damp(this.speed, thrust * limit, thrust ? 4 : 6, dt);
    this.forward.applyAxisAngle(this.up, -this.turn * dt * (this.world ? 2.45 : 2.1));
    this.right.crossVectors(this.forward, this.up).normalize();
    if (this.world) {
      const angle = (-this.speed * dt) / radius;
      this.up.applyAxisAngle(this.right, angle).normalize();
      this.forward.crossVectors(this.up, this.right).normalize();
      this.avoidLandmarks(this.world, dt);
      return;
    }

    this.pitch = MathUtils.damp(this.pitch, lift * 1.12, 5, dt);
    desired.copy(this.forward).applyAxisAngle(this.right, this.pitch);
    this.position.addScaledVector(desired, this.speed * dt);
    if (!thrust && lift) this.position.y += lift * dt * 12;
    this.position.clampLength(0, 165);
    for (const planet of worlds) {
      const offset = desired.subVectors(this.position, planet.center);
      if (offset.length() < planet.radius + 6) this.position.copy(planet.center).addScaledVector(offset.normalize(), planet.radius + 6);
    }
  }

  get elevation() {
    return this.pitch;
  }
}
