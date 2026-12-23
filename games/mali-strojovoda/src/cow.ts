import { oval, round } from "./scenery";
import type { Cow } from "./route";

type Brush = CanvasRenderingContext2D;
const spots = ["#342f38", "#a55226", "#534052"];
const collars = ["#d83328", "#2986cd", "#bc4370"];
export function drawCow(c: Brush, id: number, time: number, walking = false) {
  const spot = spots[id]!,
    cream = "#fff8e4",
    ink = "#43283a";
  const step = walking ? time * 14 : 0;
  const bob = walking ? 4 * Math.abs(Math.sin(step)) : Math.sin(time * 2.7) * 1.3;
  c.save();
  oval(c, 0, 1, 62, 11, "#42233448");
  c.translate(0, -bob);
  // Tail and rear legs sit behind the flank.
  c.save();
  c.translate(-43, -52);
  c.rotate(0.35 + 0.38 * Math.sin(time * 4));
  c.strokeStyle = cream;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(-14, 0, -13, 28);
  c.stroke();
  oval(c, -13, 28, 5, 8, spot);
  c.restore();
  for (let i = 0; i < 4; i++) {
    const near = i % 2;
    const gait = i === 0 || i === 3 ? 1 : -1;
    const lift = walking ? Math.max(0, Math.cos(step) * gait) * 7 : 0;
    c.save();
    c.translate(i < 2 ? -37 + near * 14 : 9 + near * 14, -31 - lift);
    c.rotate(gait * 0.36 * Math.sin(step));
    round(c, -6, 0, 13, 28, 6, near ? cream : "#d6c6b3");
    round(c, -7, 19 + near * 3, 16, 10, 4, spot);
    c.restore();
  }
  oval(c, -21, -22, 13, 7, "#ff9da0");
  const coat = c.createLinearGradient(0, -71, 0, -10);
  coat.addColorStop(0, "#ffffff");
  coat.addColorStop(0.75, "#fff4dc");
  coat.addColorStop(1, "#d4b8ac");
  c.beginPath();
  c.ellipse(-8, -43, 49, 32, 0, 0, Math.PI * 2);
  c.fillStyle = coat;
  c.fill();
  c.strokeStyle = "#9f6947";
  c.lineWidth = 1.6;
  c.stroke();
  c.save();
  c.clip();
  oval(c, -45, -56, 19, 23, spot);
  oval(c, -34, -63, 16, 17, spot);
  oval(c, -12, -23, 14, 13, spot);
  oval(c, -4, -27, 11, 11, spot);
  oval(c, 12, -70, 16, 19, spot);
  oval(c, -36, -58, 9, 5, "#ffffff21");
  c.restore();
  round(c, 13, -59, 13, 41, 6, collars[id]!);
  oval(c, 21, -21, 8, 8, "#a85e06");
  oval(c, 21, -23, 7, 7, "#ffca24");
  oval(c, 19, -26, 2, 2, "#fff3b1");
  c.translate(39, -60 + 2 * Math.sin(time * 2));
  c.rotate(Math.sin(time * 1.6) * 0.07);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.beginPath();
    c.moveTo(9, -24);
    c.quadraticCurveTo(23, -22, 22, -40);
    c.quadraticCurveTo(34, -17, 17, -15);
    c.closePath();
    c.fillStyle = "#ffdf92";
    c.fill();
    c.strokeStyle = "#955528";
    c.lineWidth = 1.6;
    c.stroke();
    c.translate(28, -13);
    c.rotate(-0.2 + 0.12 * Math.sin(time * 4 + s));
    oval(c, 3, 0, 16, 10, spot);
    oval(c, 5, 2, 10, 5, "#ffb3a5");
    c.restore();
  }
  oval(c, 0, 0, 32, 30, "#8c5945");
  oval(c, 0, -1, 31, 29, cream);
  oval(c, -14, -9, 14, 17, spot);
  oval(c, -3, -26, 10, 7, spot);
  oval(c, 7, -24, 8, 6, spot);
  for (const s of [-1, 1]) {
    const x = s * 13;
    if ((time + id) % 4.4 < 0.13) round(c, x - 5, -4, 11, 3, 1.5, ink);
    else {
      oval(c, x, -4, 7.8, 9.3, "white");
      oval(c, x + 1, -3, 5.6, 7.4, "#261d2a");
      oval(c, x - 0.8, -6.5, 2.4, 2.7, "#fff");
    }
    oval(c, s * 23, 6, 6, 3, "#f7968a");
  }
  oval(c, 2, 18, 26, 16, "#ae605e");
  oval(c, 2, 16, 25, 15, "#ffaba3");
  oval(c, 1, 12, 22, 10, "#ffc5b0");
  for (const s of [-1, 1]) oval(c, 2 + 11 * s, 14, 3.8, 4.2, "#813e43");
  c.strokeStyle = "#943f49";
  c.lineWidth = 2.2;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-3, 22);
  c.quadraticCurveTo(2, 27, 8, 22);
  c.stroke();
  c.restore();
}

export function crossing(c: Brush, cow: Cow, time: number, call: boolean) {
  const t = cow.progress,
    f = t * t * (3 - 2 * t);
  c.save();
  const direction = cow.y === 0 ? -1 : 1;
  c.translate(direction * 90 * f, 32 - 167 * f);
  c.scale(direction, 1);
  drawCow(c, cow.id, time, t > 0 && t < 1);
  c.translate(0, -132 + 4 * Math.sin(time * 5));
  if (call) {
    oval(c, 0, 0, 24, 24, "#9d5322");
    oval(c, 0, -2, 23, 23, "#fff");
    oval(c, 0, -2, 19, 19, "#ffd83d");
    round(c, -3, -15, 6, 17, 3, "#512711");
    oval(c, 0, 10, 3.5, 3.5, "#512711");
  } else if (t > 0.6) {
    c.fillStyle = "#ec314b";
    c.beginPath();
    c.moveTo(0, 12);
    c.bezierCurveTo(-33, -9, -10, -24, 0, -12);
    c.bezierCurveTo(10, -24, 33, -9, 0, 12);
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#fff";
    c.stroke();
  }
  c.restore();
}
