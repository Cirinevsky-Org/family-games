export const levels = ["Prva vožnja", "Skretnica", "Jesen u šumi", "Snježna dolina", "Nemoj pogaziti kravu", "Božićna vožnja"];
export const farmLevel = 4;
export const holidayLevel = 5;
const engines = [
  { speed: 225, acceleration: 140 },
  { speed: 260, acceleration: 190 },
  { speed: 290, acceleration: 240 },
];
export const villages = [
  "Medenjaci",
  "Ledeni dvorac",
  "Radionica igračaka",
  "Šuma sobova",
  "Klizalište",
  "Božićni sajam",
  "Snjegovići",
  "Čarobne jelke",
] as const;
export type Village = (typeof villages)[number];
export type Cow = Point & { id: number; leaving: boolean; progress: number };
export const cowClearance = 370;
const platformSpeed = (257 + 155) / 3.12;
const switchSpeed = (590 - 232) / 4.04;
export const gap = 149;
export const exchangeTime = 3.6;
export const tilt = 0.81;
export type Point = { x: number; y: number };
export type Pose = Point & { angle: number };
export type Kind = "pickup" | "delivery";
export type Place = Pose & { name: (typeof towns)[number]; job: number; kind: Kind };
export type Road = { points: Point[]; length: number; station?: Place; cow?: Cow; village?: Village; drift?: boolean; tunnel?: boolean };
export type Section = { ways: Road[]; selected: number };
export type Bell = "start" | "stop" | "switch" | "done" | "win" | "pass" | "whistle" | "tick" | "arrival" | "horn";

function path(point: (t: number) => Point, steps: number, station?: Place): Road {
  const points = [point(0)];
  let d = 0;
  // Resample at one world unit so that curves and straights use the same speed.
  for (let i = 1; i <= steps; i++) {
    const a = point((i - 1) / steps),
      b = point(i / steps);
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    while (points.length <= d + len) {
      const t = (points.length - d) / len;
      points.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
    d += len;
  }
  points.push(point(1));
  return { points, length: points.length - 1, station };
}
export function at(road: Road, dist: number): Point {
  const d = Math.min(road.length, Math.max(0, dist));
  const i = Math.min(Math.floor(d), road.length - 1),
    a = road.points[i]!,
    b = road.points[i + 1]!;
  return { x: a.x + (b.x - a.x) * (d - i), y: a.y + (b.y - a.y) * (d - i) };
}
export function along(road: Road, dist: number): Pose {
  const a = at(road, dist - 4),
    b = at(road, dist + 4);
  return { ...at(road, dist), angle: Math.atan2(b.y - a.y, b.x - a.x) };
}
export function shift(p: Pose, f: number, lateral = 0): Point {
  const c = Math.cos(p.angle),
    s = Math.sin(p.angle);
  return { x: p.x + f * c - lateral * s, y: p.y + f * s + lateral * c };
}

const radius = 450;
const forkLength = 2020;
const straight = 1700;
const towns = ["VINKOVCI", "VUKOVAR", "BELI MANASTIR", "OSIJEK"] as const;
function makeRoute(level: number) {
  const sections: Section[] = [],
    stops: Place[] = [];
  const farm = level === farmLevel,
    holiday = level === holidayLevel;
  const cows: Cow[] = [];
  const first = 1960,
    second = 1900,
    link = 1060;
  const snow = level === 3 ? 1800 : 0;
  const length = straight + (level > 0 ? forkLength : 0) + snow + (farm ? first + second : 0) + (holiday ? link + forkLength : 0);
  const add = (...ways: Road[]) => sections.push({ ways, selected: 0 });
  const station = (x: number, y: number, right: boolean): Place => {
    const job = stops.length;
    const place = { x, y, angle: right ? 0 : Math.PI, name: towns[job]!, job, kind: job === 0 ? "pickup" : "delivery" } as const;
    stops.push(place);
    return place;
  };
  function meadow(start: number, span: number, right: boolean, occupied: boolean) {
    const y = right ? 0 : radius * 2;
    const dx = right ? span : -span;
    const field = path((t) => ({ x: start + t * dx, y }), 1);
    if (occupied) {
      const cow = { x: start + dx / 2, y, id: cows.length, leaving: false, progress: 0 };
      cows.push(cow);
      field.cow = cow;
    }
    add(field);
    return field;
  }
  if (farm) {
    meadow(0, straight, true, true);
    add(path((t) => ({ x: straight + t * first, y: 0 }), 1, station(straight + first / 2, 0, true)));
  } else add(path((t) => ({ x: t * straight, y: 0 }), 1, holiday ? undefined : station(straight / 2, 0, true)));
  function fork(start: number, right: boolean, theme = 0) {
    const dx = right ? 1 : -1,
      y = right ? 0 : radius * 2;
    const make = (offset: number) => {
      const height = right ? -offset : offset;
      const place = offset && !holiday ? station(start + (dx * forkLength) / 2, y + height, right) : undefined;
      return path(
        (t) => {
          const q = Math.min(1, (Math.min(t, 1 - t) * forkLength) / 660);
          return { x: start + dx * t * forkLength, y: y + (height * (1 - Math.cos(q * Math.PI))) / 2 };
        },
        400,
        place,
      );
    };
    const main = make(0),
      branch = make(holiday ? 635 : 490);
    if (holiday) {
      main.village = villages[theme]!;
      branch.village = villages[theme + 1]!;
    }
    add(main, branch);
  }

  if (snow) meadow(straight, snow, true, false).drift = true;
  if (level > 0) fork(straight + snow + (farm ? first : 0), true);
  if (farm) meadow(length - second, second, true, true);
  if (holiday) {
    meadow(straight + forkLength, link, true, false).tunnel = true;
    fork(length - forkLength, true, 2);
  }
  add(path((t) => ({ x: length + radius * Math.sin(t * Math.PI), y: radius - radius * Math.cos(t * Math.PI) }), 240));
  if (farm) meadow(length, second, false, false);
  if (level > 1) fork(length - (farm ? second : 0), false, 4);
  if (holiday) {
    meadow(length - forkLength, link, false, false);
    fork(straight + forkLength, false, 6);
  }
  if (farm) meadow(straight + first, first, false, true);
  if (snow) meadow(straight + snow, snow, false, false);
  const b = level > 1 ? straight : length;
  add(path((t) => ({ x: b * (1 - t), y: radius * 2 }), 1, holiday ? undefined : station(b / 2, radius * 2, false)));
  add(path((t) => ({ x: -radius * Math.sin(t * Math.PI), y: radius + radius * Math.cos(t * Math.PI) }), 240));
  return { sections, stops, cows, length };
}

export class Trip {
  readonly map: ReturnType<typeof makeRoute>;
  readonly level: number;
  readonly freight: boolean;
  readonly engine: number;
  private readonly sound: (note: Bell) => void;
  index = 0;
  distance = 247;
  job = 0;
  readonly visited = new Set<number>();
  readonly villagesSeen = new Set<Village>();
  ploughDown = false;
  ploughProgress = 0;
  driftCleared = false;
  velocity = 0;
  clock = 0;
  travel = 0;
  loading = 0;
  hornTime = 0;
  phase: "waiting" | "idle" | "run" | "missed" | "reverse" | "align" | "exchange" | "won" = "idle";
  notice = "";
  noticeTime = 0;
  private target = 0;
  private whistled = false;
  laps = 0;
  constructor(level: number, freight: boolean, engine: number, sound: (note: Bell) => void) {
    this.level = level;
    this.freight = freight;
    this.engine = engine;
    this.sound = sound;
    this.map = makeRoute(level);
  }
  get free() {
    return this.level === holidayLevel;
  }
  get winter() {
    return this.level === 3 || this.free;
  }
  get destination() {
    if (!this.free) return this.goal.name;
    const choice = this.junction;
    return (choice ? choice.ways[choice.selected]!.village : this.road.village) ?? levels[holidayLevel]!;
  }
  get goal() {
    return this.map.stops[this.job]!;
  }
  get section() {
    return this.map.sections[this.index]!;
  }
  get road() {
    return this.section.ways[this.section.selected]!;
  }
  get remaining() {
    return this.road.length - this.distance;
  }
  get next() {
    return this.map.sections[(this.index + 1) % this.map.sections.length]!;
  }
  get approachingSwitch() {
    return this.next.ways.length === 2 && (this.free || this.next.ways.some((r) => r.station?.job === this.job));
  }
  get junction() {
    return this.approachingSwitch && this.remaining < 590 && this.remaining > 232 ? this.next : undefined;
  }
  get needsSwitch() {
    const fork = this.junction;
    return !this.free && !!fork && fork.ways[fork.selected]!.station?.job !== this.job;
  }
  get snowAhead() {
    return !!this.road.drift && !this.ploughDown && this.delta <= 760;
  }
  lowerPlough() {
    if (!this.snowAhead || !this.active) return;
    this.ploughDown = true;
    this.sound("switch");
  }
  get cowAhead() {
    const cow = this.road.cow;
    return cow && cow.progress < 1 && this.delta <= 744 ? cow : undefined;
  }
  honk() {
    if (this.phase === "won") return;
    const cow = this.cowAhead;
    if (cow) cow.leaving = true;
    if (this.hornTime > 0.42) return;
    this.hornTime = 0.76;
    this.sound("horn");
  }
  get required() {
    return this.road.station?.job === this.job;
  }
  get delta() {
    return this.road.length / 2 - this.distance;
  }
  get prepareStop() {
    return this.required && this.delta > 257 && this.delta < 580;
  }
  get canStop() {
    return this.required && this.delta <= 257 && this.delta >= -155;
  }

  get service() {
    if (!this.freight) return this.job === 0 && this.progress >= 0.32 ? "Ukrcaj putnika" : "Iskrcaj putnika";
    const goods = ["jabuka", "jabuka", "bundeva", "darova", "jabuka"][this.level]!;
    return (this.job === 0 ? "Utovar " : "Istovar ") + goods;
  }
  get progress() {
    return this.phase === "exchange" ? this.loading / exchangeTime : 0;
  }
  get total() {
    return this.freight ? 6 : 8;
  }
  // Two people arrive in Vinkovci. The six seats then fill for the other destinations.
  get portion() {
    return 6 / (this.map.stops.length - 1);
  }
  get groupSize() {
    return this.job === 0 ? (this.freight ? 0 : 2) : this.portion;
  }
  get alighting() {
    const t = this.job === 0 ? this.progress / 0.32 : this.progress;
    return Math.min(this.groupSize, Math.floor(t * (this.groupSize + 1)));
  }
  get delivered() {
    if (!this.visited.has(0)) return this.alighting;
    return this.total - 6 + (this.visited.size - 1) * this.portion + this.alighting;
  }
  get onboard() {
    if (this.free) return 6;
    if (this.visited.has(0)) return this.total - this.delivered;
    if (this.freight) return Math.floor(this.progress * 6 + 0.5);
    if (this.progress < 0.32) return 2 - this.alighting;
    return Math.floor(((this.progress - 0.32) / 0.68) * 6 + 0.5);
  }

  // Skipping a station only changes the target, never the number of completed stops.
  private nextStop() {
    if (!this.visited.has(0) || this.visited.size === this.map.stops.length) return;
    do {
      this.job = (this.job + 1) % this.map.stops.length;
    } while (this.visited.has(this.job));
  }
  get active() {
    return this.phase === "run" || this.phase === "idle";
  }
  point(offset: number): Point {
    let i = this.index,
      d = this.distance + offset;
    const steps = this.map.sections;
    for (;;) {
      const s = steps[i]!,
        r = s.ways[s.selected]!;
      if (d < 0) {
        i = (i + steps.length - 1) % steps.length;
        const back = steps[i]!;
        d += back.ways[back.selected]!.length;
      } else if (d > r.length) {
        d -= r.length;
        i = (i + 1) % steps.length;
      } else return at(r, d);
    }
  }
  pose(offset: number, base = 42): Pose {
    const p = this.point(offset - base),
      q = this.point(offset + base);
    return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, angle: Math.atan2(q.y - p.y, q.x - p.x) };
  }
  private tell(text: string) {
    this.notice = text;
    this.noticeTime = 3.1;
  }
  toggleSwitch() {
    const s = this.junction;
    if (!s || !this.active) return;
    s.selected = 1 - s.selected;
    this.sound("switch");
  }
  command() {
    if (this.phase === "missed") {
      this.phase = "reverse";
      this.target = this.road.length / 2;
      this.sound("start");
    } else if (this.phase === "idle") {
      this.noticeTime = 0;
      this.phase = "run";
      this.sound("start");
    } else if (this.phase === "run") {
      this.sound("stop");
      if (this.canStop) {
        this.target = Math.max(this.distance, Math.min(this.road.length / 2, this.distance + 155));
        this.phase = "align";
      } else {
        this.phase = "idle";
        this.velocity = 0;
        if (this.cowAhead) {
          this.phase = "waiting";
          return;
        }
        if (this.free) return;
        this.tell(this.road.station && Math.abs(this.delta) < 280 ? "Ovdje ne stajemo. Kreni dalje!" : "Kreni dalje do žute oznake.");
      }
    }
  }
  private move(amount: number) {
    const old = this.delta;
    this.distance += amount;
    this.travel += amount;
    if (this.road.drift && this.delta <= -30) this.driftCleared = true;
    if (this.road.village && old > 0 && this.delta <= 0) this.villagesSeen.add(this.road.village);
    if (this.required && !this.whistled && this.delta < 393) {
      this.whistled = true;
      this.sound("whistle");
    }
    if (this.required && old >= -155 && this.delta < -155) {
      this.phase = "missed";
      this.velocity = 0;
      this.sound("stop");
    }
    if (this.remaining < 0) {
      this.distance = -this.remaining;
      this.index = (this.index + 1) % this.map.sections.length;
      if (this.index === 0) this.laps++;
      this.whistled = false;
      if (this.section.ways.length > 1 && !this.required && this.section.ways.some((w) => w.station?.job === this.job)) {
        this.tell(this.goal.name + " čeka sljedeći krug.");
        this.nextStop();
        this.sound("pass");
      }
    }
  }
  private drivingSpeed() {
    if (this.cowAhead) return Math.min(115, Math.sqrt(Math.max(0, 360 * (this.delta - cowClearance))));
    if (this.road.drift && !this.driftCleared) return 115;
    if (this.required && this.delta < 580) {
      if (this.level === 0) return this.canStop ? 52 : 100;
      return this.delta < -100 ? Math.max(30, (155 + this.delta) * 2.4) : platformSpeed;
    }
    if (this.approachingSwitch && this.remaining < 732 && this.remaining > 230) return switchSpeed;
    const engine = engines[this.engine]!;
    return this.free ? engine.speed * 0.72 : engine.speed;
  }
  update(dt: number) {
    this.clock += dt;
    this.noticeTime -= dt;
    this.hornTime = Math.max(0, this.hornTime - dt);
    if (this.ploughDown) this.ploughProgress = Math.min(1, this.ploughProgress + dt / 0.55);
    const animal = this.road.cow;
    if (animal?.leaving && animal.progress < 1) {
      animal.progress = Math.min(1, animal.progress + dt / 1.65);
      if (animal.progress === 1 && this.phase === "waiting") this.phase = "run";
    }
    if (this.phase === "run") {
      const speed = this.drivingSpeed();
      this.velocity += Math.max(-315 * dt, Math.min(engines[this.engine]!.acceleration * dt, speed - this.velocity));
      const distance = this.velocity * dt;
      if (this.cowAhead && distance + 1 >= this.delta - cowClearance) {
        this.move(Math.max(0, this.delta - cowClearance));
        this.velocity = 0;
        this.phase = "waiting";
        this.sound("stop");
      } else {
        let limit = Infinity;
        if (this.level === 0 && this.required) limit = this.delta;
        if (this.level === 1 && this.needsSwitch) limit = this.remaining - 270;
        if (this.road.drift && this.ploughProgress < 1) limit = this.delta - 320;
        if (distance >= limit) {
          this.move(Math.max(0, limit));
          this.velocity = 0;
        } else this.move(distance);
      }
    } else if (this.phase === "align" || this.phase === "reverse") {
      const direction = this.phase === "reverse" ? -1 : 1;
      const left = direction * (this.target - this.distance);
      this.velocity = Math.min(155, Math.sqrt(Math.max(0, 2 * 165 * left)));
      if (left < 1 || left <= this.velocity * dt) {
        this.move(direction * left);
        this.phase = "exchange";
        this.velocity = 0;
        this.loading = 0;
        this.sound("arrival");
      } else this.move(direction * this.velocity * dt);
    } else if (this.phase === "exchange") {
      this.loading += dt;
      if (this.loading >= exchangeTime) {
        this.loading = 0;
        this.visited.add(this.job);
        if (this.visited.size === this.map.stops.length) {
          this.phase = "won";
          this.sound("win");
        } else {
          this.nextStop();
          this.phase = "idle";
          this.sound("done");
        }
      }
    }
  }
}
