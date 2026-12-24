import { along, gap, tilt, shift, type Trip, type Point, type Section, type Place } from "./route";
import { landscape, oval, round, routeLine } from "./scenery";
import { glow, routeIcon, villagesAlong } from "./christmas";
import { crossing } from "./cow";
import { winterTrack } from "./winter";
type Brush = CanvasRenderingContext2D;
function person(c: Brush, x: number, y: number, i: number, wave?: number) {
  const shirt = ["#ed4a39", "#3b8bd7", "#7f42ac", "#ffb614", "#20a075", "#f77332"][i]!;
  oval(c, x + 3, y + 1, 14, 5, "#5e422c62");
  for (const s of [-1, 1]) {
    round(c, x + s * 5 - 3, y - 10, 7, 10, 3, "#3d3947");
    if (wave !== undefined && s === (i % 2 ? 1 : -1)) {
      c.save();
      c.translate(x + s * 8, y - 21);
      c.scale(s, 1);
      c.rotate(-0.88 + 0.39 * Math.sin(wave * 10 + i * 1.8));
      round(c, -2, -4, 20, 8, 4, shirt);
      oval(c, 19, 0, 5, 4, "#ffbf90");
      c.restore();
    } else round(c, x + s * 10 - 3, y - 22, 7, 13, 3, shirt);
  }
  round(c, x - 9, y - 27, 18, 19, 6, shirt);
  oval(c, x, y - 29, 11, 11, "#ffbf90");
  oval(c, x, y - 35, 12, 7, i === 2 ? "#dbdfde" : "#69391d");
  if (i === 1 || i === 4) {
    oval(c, x, y - 35, 15, 7, "#ffdf76");
    oval(c, x, y - 39, 10, 6, "#d69423");
  }
  for (const sign of [-1, 1]) oval(c, x + sign * 4, y - 26, 1.5, 1.7, "#46332c");
  if (wave !== undefined) {
    c.beginPath();
    c.arc(x, y - 25, 4, 0.5, Math.PI - 0.5);
    c.strokeStyle = "#923e24";
    c.lineWidth = 1.7;
    c.stroke();
  }
}
function crate(c: Brush, x: number, y: number, level: number) {
  if (level === 3) {
    round(c, x - 19, y - 22, 38, 34, 4, "#e53522");
    round(c, x - 4, y - 22, 8, 34, 2, "#ffe646");
    round(c, x - 19, y - 13, 38, 5, 2, "#ffdb34");
    oval(c, x, y - 24, 9, 5, "#ffdb34");
  } else {
    round(c, x - 20, y - 12, 40, 27, 3, "#99532c");
    for (let i = 0; i < 3; i++) round(c, x - 19, y - 9 + i * 8, 38, 6, 1, "#e2a353");
    for (let i = -1; i <= 1; i++) {
      const xx = x + i * 11;
      oval(c, xx, y - 13, level === 2 ? 9 : 6, 8, level === 2 ? "#ff7909" : "#df2519");
      oval(c, xx + 2, y - 21, 4, 2, "#437629");
    }
  }
}
function activity(c: Brush, fx: Brush, trip: Trip, goal: Place) {
  const served = trip.visited.has(goal.job);
  const current = trip.goal === goal;
  const x = goal.x,
    y = goal.y * tilt;
  const moving = current && trip.phase === "exchange";
  const first = goal.job === 0,
    t = served ? 1 : current ? trip.progress : 0;
  const group = first ? 2 : trip.portion;
  if (trip.freight) {
    const dock = trip.level === 3 ? "#3064ac" : "#eda524";
    const side = goal.angle === 0 ? 1 : -1;
    const arm = x + side * 188;
    const n = served ? (first ? 0 : group) : first ? 6 - trip.onboard : current ? trip.alighting : 0;
    for (let i = 0; i < n; i++) crate(c, x + (i - (n - 1) / 2) * 44, y - 84, trip.level);
    round(c, arm - 25, y - 142, 50, 45, 6, "#62462e");
    round(c, arm - 12, y - 246, 24, 130, 4, dock);
    for (let i = 0; i < 6; i++) round(c, arm - 12, y - 226 + i * 18, 24, 5, 1, "#553625");
    if (moving) {
      const step = t * (first ? 6 : trip.groupSize);
      const part = step % 1,
        i = first ? Math.floor(step) : 6 - trip.delivered + trip.alighting - 1 - Math.floor(step);
      const onTrain = trip.pose(i >= 3 ? -gap : 0);
      const f = first ? part : 1 - part;
      const position = (1 - Math.cos(f * Math.PI)) / 2;
      const dx = x + (onTrain.x + side * ((i % 3) - 1) * 39 - x) * position;
      const yy = y - 95 + position * 70 - Math.sin(f * Math.PI) * 94;
      round(fx, Math.min(arm, dx) - 9, y - 248, Math.abs(arm - dx) + 18, 14, 4, dock);
      round(fx, dx - 3, y - 240, 6, yy - y + 222, 2, "#303a3e");
      round(fx, dx - 12, y - 252, 24, 22, 4, "#574131");
      crate(fx, dx, yy, trip.level);
    } else {
      round(c, arm - 34, y - 165, 49, 31, 5, dock);
      round(c, arm - 29, y - 160, 22, 17, 3, "#253d5b");
    }
  } else {
    // Both directions use the same platform edge. Passengers leave the train before boarding starts.
    function passenger(i: number, count: number, board: boolean, fraction: number) {
      const f = Math.min(1, Math.max(0, fraction * (count + 1) - i));
      const q = board ? f : 1 - f;
      if (q === 1) return;
      const start = x + (i - (count - 1) / 2) * 56;
      const seat = board ? i : first ? 1 - i : (served ? group : trip.onboard + trip.alighting) - 1 - i;
      const dest = trip.pose(seat >= 3 ? -gap : 0);
      c.globalAlpha = Math.min(1, (1 - q) * 4.5);
      const py = y - (board ? 89 : 127) + q * (board ? 55 : 93) + 2 * Math.sin(i + trip.clock * 4);
      const waving = q === 0 && (served || moving || (current && trip.canStop));
      person(c, start + (dest.x - start) * q, py, Math.max(0, seat), waving ? trip.clock : undefined);
      c.globalAlpha = 1;
    }
    for (let i = 0; i < group; i++) passenger(i, group, false, first ? t / 0.32 : t);
    if (first) for (let i = 0; i < 6; i++) passenger(i, 6, true, (t - 0.32) / 0.68);
  }
}
function weather(fx: Brush, trip: Trip) {
  if (!trip.winter && trip.level !== 2) return;
  const winter = trip.winter,
    t = trip.clock;
  for (let i = 1; i <= (winter ? 102 : 22); i++) {
    const x = ((i * 173.7 + t * (20 + (i % 15)) + 25 * Math.sin(t + i)) % 1312) - 15;
    const y = ((i * 519 + t * (43 + (i % 23))) % 750) - 15;
    if (winter) oval(fx, x, y, (i % 3) + 1, (i % 3) + 1, "#ffffffd6");
    else {
      fx.save();
      fx.translate(x, y);
      fx.rotate(t * 2 + i);
      oval(fx, 0, 0, 7, 3.8, i % 2 ? "#f07a0bdb" : "#ffdc23d3");
      fx.restore();
    }
  }
}
function effects(c: Brush, fx: Brush, trip: Trip) {
  const head = trip.pose(gap),
    front = shift(head, 81);
  for (const d of [gap, 0, -gap]) {
    const p = trip.pose(d);
    c.save();
    c.translate(p.x + 5, p.y * tilt + 7);
    c.scale(1, tilt);
    c.rotate(p.angle);
    round(c, -74, -36, 153, 73, 23, "#321c1970");
    c.restore();
  }
  if (trip.hornTime > 0) {
    fx.save();
    fx.translate(front.x, front.y * tilt - 46);
    fx.rotate(head.angle);
    fx.lineCap = "round";
    fx.globalAlpha = Math.min(1, trip.hornTime * 4);
    for (let i = 0; i < 3; i++) {
      fx.beginPath();
      fx.arc(0, 0, 20 + i * 14 + (0.76 - trip.hornTime) * 22, -0.73, 0.73);
      fx.strokeStyle = "#89421b";
      fx.lineWidth = 9;
      fx.stroke();
      fx.strokeStyle = "#ffe051";
      fx.lineWidth = 6;
      fx.stroke();
    }
    fx.restore();
  }
  if (trip.winter) {
    c.save();
    c.translate(front.x, front.y * tilt - 26);
    c.scale(1, tilt);
    c.rotate(head.angle);
    const g = c.createLinearGradient(0, 0, 178, 0);
    g.addColorStop(0, "#fff196d7");
    g.addColorStop(1, "#fff3b100");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -12);
    c.lineTo(180, -75);
    c.lineTo(180, 75);
    c.lineTo(0, 12);
    c.fill();
    c.restore();
  }
  if (trip.engine === 0) {
    const source = shift(head, 42);
    for (let i = 0; i < 7; i++) {
      const f = (i / 7 + trip.clock * 0.66) % 1;
      const p = trip.pose(gap + 42 - f * Math.min(152, trip.velocity * 0.77), 10);
      const size = 6 + 20 * f;
      const x = p.x - f * 25 + Math.sin(i * 2.1) * f * 14,
        y = source.y * tilt + (p.y - source.y) * tilt - 60 - f * 98;
      fx.globalAlpha = (1 - f) * 0.94;
      oval(fx, x, y, size, size * 0.94, "#fff4d6");
      oval(fx, x - 2, y - size * 0.19, size * 0.86, size * 0.79, "#fffdf4");
    }
    fx.globalAlpha = 1;
  }
}
function camera(trip: Trip) {
  const car = trip.pose(0);
  // Look into the bend soon enough to keep the approaching turnout above the controls.
  const turn = trip.next.ways.length === 2;
  const approach = turn ? Math.min(1, Math.max(0, (1090 - trip.remaining) / 500), trip.remaining / 400) : 0;
  const lead = 182 + 91 * approach;
  const lower = turn && trip.next.ways[0]!.points[0]!.y > 0;
  const lookDown = lower ? Math.max(0, Math.min(1, (1040 - trip.remaining) / 450, trip.remaining / 600)) * 245 : 0;
  return { x: car.x + Math.cos(car.angle) * lead, y: car.y - 87 + Math.sin(car.angle) * 111 + lookDown };
}
function switchPosition(s: Section) {
  const a = s.ways[0]!.points[0]!,
    dir = a.y === 0 ? 1 : -1;
  return { x: a.x - 46 * dir, y: a.y * tilt + 87 * dir, dir };
}
export function switchHit(trip: Trip, x: number, y: number) {
  const s = trip.junction;
  if (!s) return false;
  const lever = switchPosition(s),
    view = camera(trip);
  return Math.hypot(x + view.x - 640 - lever.x, y + view.y * tilt - 360 - lever.y) < 63;
}
function drawJunction(c: Brush, trip: Trip, s: Section, lines: Path2D[]) {
  const active = s.ways[s.selected]!,
    target = s.ways.findIndex((r) => r.station?.job === trip.job);
  const lever = switchPosition(s);
  const correct = target === s.selected;
  c.save();
  c.lineCap = "round";
  // The destination is fixed for this stop. Only the blue arrows follow the points.
  if (target !== -1) {
    const goal = lines[target]!;
    c.strokeStyle = "#ac6b0585";
    c.lineWidth = 44;
    c.stroke(goal);
    c.strokeStyle = "#ffd01b";
    c.lineWidth = 37;
    c.stroke(goal);
    c.setLineDash([12, 18]);
    c.strokeStyle = "#fff6bb";
    c.lineWidth = 6;
    c.stroke(goal);
    c.setLineDash([]);
  }
  for (let i = 0; i < 8; i++) {
    const d = 23 + 67 * i;
    const a = along(active, d);
    c.save();
    c.translate(a.x, a.y * tilt);
    c.rotate(Math.atan2(tilt * Math.sin(a.angle), Math.cos(a.angle)));
    c.beginPath();
    c.moveTo(-14, -13);
    c.lineTo(1, -13);
    c.lineTo(15, 0);
    c.lineTo(1, 13);
    c.lineTo(-14, 13);
    c.lineTo(-3, 0);
    c.closePath();
    c.strokeStyle = "#fff";
    c.lineWidth = 5;
    c.lineJoin = "round";
    c.stroke();
    c.fillStyle = "#095ccb";
    c.fill();
    c.restore();
  }
  if (trip.junction === s) {
    if (trip.free) {
      s.ways.forEach((road, i) => {
        const pt = along(road, 211);
        routeIcon(c, road.village!, pt.x, pt.y * tilt + (i === 0 ? 90 : -91) * lever.dir, s.selected === i);
      });
    }
    c.translate(lever.x, lever.y);
    c.save();
    c.scale(lever.dir, lever.dir);
    oval(c, 0, 0, 38, 38, "#fff8df");
    oval(c, 0, 0, 33, 33, "#064999");
    c.rotate(s.selected ? -0.78 : 0);
    c.strokeStyle = "white";
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(-17, 0);
    c.lineTo(17, 0);
    c.moveTo(5, -13);
    c.lineTo(18, 0);
    c.lineTo(5, 13);
    c.stroke();
    c.restore();
    if (correct) {
      c.strokeStyle = "white";
      c.lineCap = "round";
      oval(c, 24, 24, 17, 17, "#078848");
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(15, 24);
      c.lineTo(22, 31);
      c.lineTo(33, 18);
      c.stroke();
    }
  }
  c.restore();
}
export function createScene(trip: Trip, ground: Brush, fx: Brush) {
  const drawGround = landscape(trip);
  const winterDetails = trip.winter ? winterTrack(trip) : undefined;
  const villages = trip.free ? villagesAlong(trip.map.sections.flatMap((s) => s.ways)) : [];
  const goalLines = trip.map.stops.map((g) => {
    const p = new Path2D();
    p.roundRect(g.x - 312, g.y * tilt - 37, 624, 83, 20);
    return p;
  });
  const forks = trip.map.sections
    .filter((s) => s.ways.length > 1)
    .map((s) => ({
      section: s,
      lines: s.ways.map((r) => routeLine(r, 0, r.length / 2 - 312)),
    }));
  return function render(): Point {
    const view = camera(trip);
    drawGround(ground, view);
    fx.clearRect(0, 0, 1280, 720);
    for (const c of [ground, fx]) {
      c.save();
      c.translate(640 - view.x, 360 - view.y * tilt);
    }
    for (const v of villages) {
      if (Math.abs(view.x - v.x) > 1160 || Math.abs(view.y * tilt - v.y) > 690) continue;
      if (v.theme === "Klizalište") {
        for (let i = 0; i < 5; i++) {
          const a = trip.clock * 0.83 + i * 1.257;
          person(ground, v.x + Math.cos(a) * 176, v.y - 172 + Math.sin(a) * 58, i);
        }
      }
      for (let k = 0; k < 20; k++) {
        const f = Math.pow(Math.max(0, Math.sin(trip.clock * 2.35 + k * 1.3)), 5);
        if (f < 0.08) continue;
        const x = v.x - 355 + ((k * 89) % 720),
          y = v.y - 100 - ((k * 53) % 213);
        glow(ground, x, y, 24 * f, "#ffdf6e");
        oval(ground, x, y, f * 2, 9 * f, "#fffde4");
        oval(ground, x, y, f * 8, 2 * f, "#fffde4");
      }
    }
    for (const f of forks) {
      const road = f.section.ways[0]!,
        a = road.points[0]!;
      if (Math.abs(view.x - a.x) > 1600 || Math.abs(view.y - a.y) > 1080) continue;
      drawJunction(ground, trip, f.section, f.lines);
    }
    const p = goalLines[trip.job]!;
    if (!trip.free && trip.active) {
      ground.save();
      ground.fillStyle = trip.canStop ? "#ffcf008e" : "#ffcc005e";
      ground.fill(p);
      ground.setLineDash([16, 10]);
      ground.lineWidth = 6;
      ground.strokeStyle = "#fffcdd";
      ground.shadowBlur = 10;
      ground.shadowColor = "#ffba00";
      ground.stroke(p);
      ground.restore();
    }
    for (const place of trip.map.stops) {
      if (Math.abs(place.x - view.x) < 1050 && Math.abs(place.y - view.y) < 900) activity(ground, fx, trip, place);
    }
    for (const cow of trip.map.cows) {
      if (Math.abs(cow.x - view.x) > 850 || Math.abs(cow.y - view.y) > 800) continue;
      ground.save();
      ground.translate(cow.x, cow.y * tilt);
      crossing(ground, cow, trip.clock, trip.cowAhead === cow && !cow.leaving);
      ground.restore();
    }
    winterDetails?.(ground, fx, view);
    effects(ground, fx, trip);
    ground.restore();
    fx.restore();
    weather(fx, trip);
    return view;
  };
}
