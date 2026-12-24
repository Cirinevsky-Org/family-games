import { festive, glow } from "./christmas";
import { gap, tilt, type Point, type Trip } from "./route";
import { oval, round } from "./scenery";

type Brush = CanvasRenderingContext2D;
const bulbs = ["#ff5547", "#ffd571", "#4affcf"];

function snowbank(c: Brush, fx: Brush, trip: Trip, x: number, y: number) {
  const blade = trip.point(gap + 120);
  const cleared = trip.driftCleared ? 300 : trip.ploughDown ? Math.max(0, Math.min(300, blade.x - x)) : 0;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const px = x + 15 + i * 30;
      const py = y + side * (55 + Math.cos(i * 5) * 6);
      const size = i * 30 < cleared ? 24 : 14;
      oval(c, px, py + 4, 28, size, "#709bd1");
      oval(c, px - 2, py, 28, size, "#e5f7ff");
      oval(c, px - 4, py - 5, 23, size * 0.75, "#ffffff");
    }
  }
  if (cleared < 300) {
    c.save();
    c.beginPath();
    c.roundRect(x + cleared, y - 80, 300 - cleared, 160, 55);
    c.clip();
    for (let row = -1; row <= 1; row++) {
      for (let i = 0; i < 6; i++) {
        const px = x + 22 + i * 50 + Math.sin(i * 3 + row) * 10;
        const py = y + row * 35 + Math.sin(i * 5 + row * 3) * 6;
        oval(c, px, py + 6, 38, 28, "#76a6d9");
        oval(c, px, py, 37, 28, "#c7e9fd");
        oval(c, px - 4, py - 7, 32, 18, "#fff");
      }
    }
    c.restore();
  }
  if (!trip.ploughDown || trip.velocity <= 0 || !trip.road.drift || trip.laps) return;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 28; i++) {
      const t = (trip.clock * 1.8 + i * 0.618) % 1;
      const origin = blade.x - t * trip.velocity * 0.55;
      if (origin < x || origin > x + 300) continue;
      const px = origin - 16 + t * (i % 5) * 19;
      const py = y + side * (35 + t * (106 + (i % 7) * 10)) - (114 + (i % 3) * 45) * t * (1 - t);
      const size = (1 - t * t) * (4 + (i % 8));
      oval(fx, px, py + 2, size, size, "#679dd7ad");
      oval(fx, px, py, size, size, "#fff");
    }
  }
}

function portal(c: Brush, x: number, side: number) {
  c.save();
  c.translate(x, 0);
  c.scale(side, 1);
  c.beginPath();
  c.moveTo(-26, -105);
  c.bezierCurveTo(-26, -187, 25, -127, 25, -7);
  c.lineTo(25, 67);
  c.lineCap = "round";
  c.strokeStyle = "#1f3252";
  c.lineWidth = 34;
  c.stroke();
  c.strokeStyle = "#fff4d6";
  c.lineWidth = 26;
  c.stroke();
  c.lineCap = "butt";
  c.strokeStyle = "#d5293c";
  c.setLineDash([23, 23]);
  c.stroke();
  round(c, 4, 55, 42, 27, 5, "#4b5a78");
  round(c, 2, 50, 46, 11, 5, "#dfebfe");
  round(c, 12, 0, 26, 34, 6, "#192443");
  round(c, 17, 6, 16, 21, 4, "#ffe675");
  glow(c, 25, 16, 48, "#ffb640ca");
  c.restore();
}

function tunnel(c: Brush, fx: Brush, trip: Trip, x: number, y: number) {
  c.save();
  fx.save();
  c.translate(x, y);
  fx.translate(x, y);
  // Keep the tunnel walls and track visible when the train passes under the roof.
  const train = trip.point(0).x - x;
  const open = Math.max(0, Math.min(1, (train + 440) / 170, (800 - train) / 170));
  round(c, 0, -180, 400, 257, 36, "#071637c2");
  for (let i = 0; i < 5; i++) {
    const px = 44 + i * 77;
    const h = 52 + 27 * Math.sin(i * 0.92);
    oval(c, px, -174, 64, h, "#567092");
    oval(c, px, -181, 66, h, "#c2defd");
    oval(c, px - 5, -196, 60, h - 10, "#f5fbff");
  }
  for (const px of [44, 198, 352]) festive(c, 0, px, -177, 104);
  for (let i = 0; i < 8; i++) {
    round(c, 1 + i * 50, -139, 48, 47, 6, "#465e84");
    round(c, 1 + i * 50, -152, 49, 18, 8, "#f5fbff");
  }
  for (let i = 0; i < 11; i++) {
    const px = 25 + i * 35;
    glow(c, px, -116, 22, bulbs[i % bulbs.length]!);
    oval(c, px, -116, 5, 6, "#fff4c2");
  }
  // Leave the rails in the ground layer, with the train's beam on top of the shadow.
  fx.fillStyle = "#10245246";
  fx.fillRect(0, -94, 400, 150);
  if (train > -300 && train < 210) {
    const lamp = train + gap + 78;
    glow(fx, lamp, -29, 68, "#ffcd48ba");
    oval(fx, lamp, -29, 6, 6, "#fffbe1");
  }
  if (open < 1) {
    fx.globalAlpha = 1 - open;
    round(fx, 0, -148, 400, 207, 32, "#889cbe");
    round(fx, 0, -148, 400, 188, 36, "#d4ebff");
    round(fx, 7, -149, 386, 141, 35, "#f2fbff");
    for (let i = 0; i < 9; i++) {
      const px = 40 + i * 40;
      const py = -18 - Math.cos((i * Math.PI) / 2) * 12;
      oval(fx, px, py + 2, 10, 10, "#263e60");
      oval(fx, px, py, 8, 8, bulbs[i % bulbs.length]!);
      oval(fx, px - 2, py - 2, 3, 3, "#fffde6");
    }
    fx.globalAlpha = 1;
  }
  round(fx, 0, 44, 400, 41, 12, "#314260");
  for (let i = 0; i < 8; i++) {
    round(fx, 1 + i * 50, 48, 48, 34, 6, "#687e9a");
    round(fx, 1 + i * 50, 41, 49, 12, 6, "#e0f6ff");
  }
  portal(fx, 0, -1);
  portal(fx, 400, 1);
  fx.restore();
  c.restore();
}

export function winterTrack(trip: Trip) {
  const road = trip.map.sections.flatMap((section) => section.ways).find((way) => way.drift || way.tunnel);
  if (!road) return;
  const start = road.points[0]!;
  const x = start.x + (road.drift ? road.length / 2 : 30);
  const y = start.y * tilt;
  return (ground: Brush, fx: Brush, view: Point) => {
    if (Math.abs(view.x - x - 200) > 960 || Math.abs(view.y * tilt - y) > 750) return;
    if (road.drift) snowbank(ground, fx, trip, x, y);
    else tunnel(ground, fx, trip, x, y);
  };
}
