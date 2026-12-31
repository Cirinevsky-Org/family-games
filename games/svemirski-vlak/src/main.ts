import { createKeyboard } from "#shared/input/keyboard";
import { navigateFocus } from "#shared/input/focus";
import { createFpsCounter } from "#shared/ui/fps";
import { setupFullscreen, returnToMenu } from "#shared/ui/fullscreen";
import coverUrl from "../assets/cover.webp";
import "./style.css";
import { createWorld } from "./world";
import { hues } from "./models";
import { drivingControls } from "./controls";
import { names, dest } from "./activities";
import { station } from "./station";
import { reunite } from "./reunion";
import { $, show, say, button, enableAudio, toggleSound, pop, chirp, burst } from "./ui";
type Page = "intro" | "hud" | "station" | "pairs";
const canvas = document.querySelector<HTMLCanvasElement>("#space")!;
document.querySelector<HTMLImageElement>("#hero")!.src = coverUrl;
setupFullscreen(() => {});
document.querySelectorAll<HTMLButtonElement>(".menu").forEach((button) => (button.onclick = returnToMenu));
const keyboard = createKeyboard(),
  fps = createFpsCounter($("hud"));
let world: ReturnType<typeof createWorld>,
  mode: Page = "intro",
  paused = false,
  raf = 0,
  last = 0;
let trip = 0,
  lock = false,
  notes = "",
  noteTime = 0,
  lastChug = 0;
const pins: HTMLButtonElement[] = [],
  portraits: HTMLButtonElement[] = [];
const { control, resetPad } = drivingControls(
  canvas,
  keyboard,
  () => world,
  () => mode === "hud" && !paused,
  aim,
);
function toot() {
  if (world) world.honk();
  for (const t of [0, 0.28]) {
    chirp(610, 801, 0.42, 0.12, "sine", t);
    chirp(775, 1001, 0.43, 0.065, "sine", t);
  }
}
function page(name: Page) {
  mode = name;
  resetPad();
  fps.reset();
  for (const id of ["intro", "hud", "station", "pairs", "corner"]) $(id).inert = false;
  for (const id of ["intro", "hud", "station", "pairs"]) show(id, id === name);
  show("corner", name === "hud");
}
function note(text: string, t = 2.3) {
  notes = text;
  noteTime = t;
}
function aim(i: number) {
  if (mode !== "hud" || paused) return;
  resetPad();
  world.select(i);
  note(dest[i]!);
  pop();
}
function start() {
  if (lock) return;
  lock = true;
  enableAudio();
  if (!world) $("playLabel").textContent = "Krećemo…";
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      try {
        if (!world) {
          world = createWorld(canvas);
          const pics = world.pics;
          for (let i = 0; i < 4; i++) {
            const pin = button("markers", i === 3 ? "pin castle" : "pin", dest[i]!, i === 3 ? pics.hat : pics.kid[i]!, () => aim(i));
            pins.push(pin);
            pin.style.setProperty("--t", hues[i]!);
            if (i !== 3) portraits.push(button("crew", "empty", names[i]!, pics.kid[i]!, () => aim(i)));
          }
        }
        world.reset();
        lastChug = 0;
        trip++;
        paused = false;
        show("pause", false);
        page("hud");
        noteTime = 0;
        toot();
        last = performance.now();
        portraits.forEach((p) => {
          p.className = "empty";
          p.disabled = false;
        });
        if (!raf) raf = requestAnimationFrame(loop);
      } catch (e) {
        console.error(e);
        $("playLabel").textContent = "Pokušaj ponovno";
        $("intro").querySelector("h1")!.textContent = "Otvori u pregledniku koji podržava WebGL 2.";
      }
      lock = false;
    }),
  );
}
$("play").onclick = start;
$("again").onclick = start;
$("horn").onclick = toot;
$("sound").onclick = toggleSound;
function pause() {
  if (mode === "intro" || lock) return;
  paused = !paused;
  resetPad();
  show("pause", paused);
  last = performance.now();
  $(mode).inert = paused;
  $("corner").inert = paused;
  fps.reset();
  if (paused) $("resume").focus();
  else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
$("stop").onclick = $("resume").onclick = pause;
$("restart").onclick = start;
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "hud" && !paused) pause();
});
function markers() {
  const w = innerWidth,
    h = innerHeight,
    margin = Math.max(34, Math.min(w, h) * 0.062);
  const tall = w <= h,
    items: { x: number; y: number }[] = [];
  for (const a of world.worlds) {
    const b = pins[a.id]!;
    b.hidden = !a.body.visible;
    if (b.hidden) continue;
    const pt = world.project(a);
    let x = Math.max(margin, Math.min(w - margin, pt.x)),
      y = Math.max(tall ? Math.min(h * 0.29, 177) : Math.min(h * 0.18, 116), Math.min(h * 0.64, pt.y - pt.r - margin * 0.78));
    const edge = pt.r === 0 || Math.abs(x - pt.x) > margin || pt.y < 0 || pt.y > h;
    if (edge) y = h * 0.39;
    else if (a.id === 3) {
      x = pt.x;
      y = Math.max(margin, pt.y - pt.r * 1.27);
    }
    while (items.some((item) => Math.abs(item.x - x) < margin * 1.78 && Math.abs(item.y - y) < margin * 1.85)) y += margin * 2.12;
    items.push({ x, y });
    b.classList.toggle("edge", edge);
    b.classList.toggle("active", a.id === world.target);
    b.style.left = Math.round(x) + "px";
    b.style.top = Math.round(y) + "px";
  }
}
function loop(t: number) {
  raf = requestAnimationFrame(loop);
  const dt = Math.max(0, Math.min(0.09, (t - last) / 1000));
  last = t;
  if (paused || mode !== "hud" || document.hidden) return;
  fps.frame(t);
  noteTime -= dt;
  lastChug -= dt;
  const input = control(dt);
  let hit = -1;
  const gettingIn = world.boarding;
  const steps = Math.ceil(dt / 0.02);
  for (let i = 0; i < steps && hit === -1; i++) hit = world.drive(dt / steps, input);
  const moving = Math.abs(world.speed) > 1;
  if (moving && lastChug <= 0) {
    chirp(96, 42, 0.13, 0.021, "triangle");
    lastChug = 0.27 - Math.abs(world.speed) * 0.013;
  }

  const hiding = world.target >= 0 && world.target < 3 && !world.boarding && noteTime <= 0;
  const text = hiding
    ? names[world.target] + " se skriva i još ne želi kući!"
    : noteTime > 0
      ? notes
      : world.target >= 0
        ? dest[world.target]!
        : world.order.length === 3
          ? "Pronađi mame vještice!"
          : navigator.maxTouchPoints
            ? "Drži i povuci ili dodirni planet"
            : "Vozi strelicama ili odaberi planet";
  show("bottom", !moving || noteTime > 0 || world.target !== -1);
  if ($("tip").textContent !== text) say("tip", text);
  world.frame(dt);
  markers();
  if (gettingIn && !world.boarding) {
    const k = world.order.length - 1,
      portrait = portraits[world.order[k]!]!,
      r = portrait.getBoundingClientRect();
    burst(r.left + r.width * 0.5, r.top + r.height * 0.5);
    pop();
  }
  if (hit === 3) {
    page("pairs");
    reunite(world.pics, later);
  } else if (hit !== -1) {
    page("station");
    station(hit, world.pics, later, () => {
      if (world.order.includes(hit) || mode !== "station") return;
      world.board(hit);
      const portrait = portraits[hit]!;
      portrait.className = "got";
      portrait.disabled = true;
      page("hud");
      note(names[hit] + " skače u vagon!", 1.7);
      toot();
    });
  }
}

function later(t: number, cb: () => void) {
  const token = trip;
  setTimeout(() => {
    if (trip === token) {
      if (paused) later(150, cb);
      else cb();
    }
  }, t);
}

window.addEventListener("keydown", (e) => {
  const dx = Number(keyboard.wasPressed("ArrowRight")) - Number(keyboard.wasPressed("ArrowLeft"));
  const dy = Number(keyboard.wasPressed("ArrowDown")) - Number(keyboard.wasPressed("ArrowUp"));
  const ok = keyboard.wasPressed("Enter"),
    space = keyboard.wasPressed("Space");
  if (keyboard.wasPressed("Escape") || keyboard.wasPressed("KeyP")) {
    e.preventDefault();
    pause();
    return;
  }
  if (!dx && !dy && !ok && !space) return;
  e.preventDefault();
  if (paused || mode !== "hud") {
    const root = $(paused ? "pause" : mode);
    if (dx || dy) {
      navigateFocus(root, dx, dy);
      return;
    }
    const active = document.activeElement;
    if (active instanceof HTMLButtonElement && root.contains(active) && !active.disabled && active.getClientRects().length) active.click();
    else
      Array.from(root.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"))
        .find((b) => b.getClientRects().length)
        ?.click();
    return;
  }
  if (space) {
    toot();
    return;
  }
  if (!ok) return;
  if (document.activeElement instanceof HTMLButtonElement && document.activeElement.matches(":focus-visible")) {
    const active = document.activeElement;
    active.blur();
    active.click();
    return;
  }
  if (world.target >= 0) {
    pause();
    return;
  }
  const next = world.worlds.find((w) => w.body.visible);
  if (next) aim(next.id);
});
