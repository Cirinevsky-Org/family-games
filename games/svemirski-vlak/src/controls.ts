import type { Keyboard } from "#shared/input/keyboard";
import type { createWorld } from "./world";
import { $ } from "./ui";
export function drivingControls(
  canvas: HTMLCanvasElement,
  keyboard: Keyboard,
  getWorld: () => ReturnType<typeof createWorld>,
  isDriving: () => boolean,
  aim: (id: number) => void,
) {
  let drag: { id: number; planet: number; t: number; x: number; y: number; u: number; v: number; held: boolean } | null = null,
    pad: { id: number; x: number; y: number } | null = null,
    vertical = 0,
    wheel = 0;
  function resetPad() {
    drag = pad = null;
    vertical = wheel = 0;
    $("knob").style.transform = "none";
  }

  window.addEventListener("blur", resetPad);
  for (let i = 0; i < 4; i++) {
    const dot = document.createElement("div");
    dot.innerHTML = '<svg><use href="#up"/></svg>';
    const svg = dot.querySelector("svg")!;
    const a = (i * Math.PI) / 2;
    svg.style.transform = "translate(" + Math.sin(a) * 210 + "%," + -Math.cos(a) * 210 + "%) rotate(" + i * 90 + "deg)";
    $("pad").append(svg);
  }

  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  function movePad(e: PointerEvent) {
    if (!pad || e.pointerId !== pad.id) return;
    const r = $("pad").getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) / (0.32 * r.width),
      y = (e.clientY - r.top - r.height / 2) / (0.32 * r.height);
    const f = 1 / Math.max(1, Math.hypot(x, y));
    pad.x = x * f;
    pad.y = -y * f;
    $("knob").style.transform = "translate(" + x * f * 63 + "%," + y * f * 63 + "%)";
  }
  $("pad").onpointerdown = (e) => {
    pad = { id: e.pointerId, x: 0, y: 0 };
    $("pad").setPointerCapture(e.pointerId);
    movePad(e);
  };
  $("pad").onpointermove = movePad;
  $("pad").onlostpointercapture = () => {
    pad = null;
    $("knob").style.transform = "none";
  };
  for (const [id, n] of [
    ["rise", 1],
    ["sink", -1],
  ] as const) {
    $(id).onpointerdown = (e) => {
      $(id).setPointerCapture(e.pointerId);
      vertical = n;
    };
    $(id).onlostpointercapture = () => (vertical = 0);
  }
  canvas.onpointerdown = (e) => {
    if (!isDriving() || e.button !== 0) return;
    let planet = -1;
    const world = getWorld();
    for (const w of world.worlds)
      if (w.body.visible) {
        const { x, y, r } = world.project(w);
        if (
          r &&
          (Math.hypot(x - e.clientX, y - e.clientY) < r * 1.18 || (w.id === 3 && Math.hypot(x - e.clientX, y - r * 1.27 - e.clientY) < r))
        )
          planet = w.id;
      }
    drag = { id: e.pointerId, planet, t: performance.now(), x: e.clientX, y: e.clientY, u: 0, v: 0, held: false };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const range = Math.max(70, Math.min(111, Math.min(innerWidth, innerHeight) * 0.22));
    const axis = (x: number) => Math.sign(x) * Math.max(0, Math.min(1, (Math.abs(x) / range - 0.13) / 0.72));
    drag.u = axis(e.clientX - drag.x);
    drag.v = axis(drag.y - e.clientY);
    if (drag.u || drag.v) drag.held = true;
  };
  canvas.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag;
    drag = null;
    if (!d.held && d.planet !== -1) aim(d.planet);
  };
  canvas.onlostpointercapture = () => (drag = null);
  window.onwheel = (e) => {
    if (isDriving() && !e.ctrlKey) wheel = clamp(wheel - 0.33 * Math.sign(e.deltaY));
  };
  function control(dt: number) {
    let thrust = keyboard.axis(["ArrowDown", "KeyS"], ["ArrowUp", "KeyW"]),
      steer = keyboard.axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]),
      lift = keyboard.axis(["KeyQ"], ["KeyE"]) || vertical || Math.sign(wheel);
    wheel = Math.sign(wheel) * Math.max(0, Math.abs(wheel) - dt);
    if (pad) {
      steer = Math.abs(pad.x) < 0.11 ? 0 : pad.x;
      thrust = Math.abs(pad.y) < 0.11 ? 0 : pad.y;
    }
    if (drag && (drag.held || performance.now() - drag.t > (drag.planet === -1 ? 125 : 265))) {
      drag.held = true;
      steer = drag.u;
      lift = drag.v;
      thrust = 1 - Math.abs(steer) * 0.6;
    }
    return { thrust, steer, lift, assist: true };
  }

  return { control, resetPad };
}
