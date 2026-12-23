import { createKeyboard } from "#shared/input/keyboard";
import { face, icon, names, poster } from "./art";
import { unlock, sound, say, silence, toggle } from "./audio";
import { bowling } from "./bowling";
import { keeper } from "./keeper";
import { archery } from "./archery";
import { createTrail } from "./trail";
import type { Sport } from "./sport";
import "./sports.css";

const sports = [
  { name: "Kuglanje", voice: "Bowl", help: "Naciljaj pa zamahni prema gore ili pritisni OK.", make: bowling },
  { name: "Golman", voice: "Save", help: "Pomakni rukavice do kruga i obrani udarac.", make: keeper },
  { name: "Streličarstvo", voice: "Bow", help: "Naciljaj sredinu mete i pritisni OK.", make: archery },
];
const animal = ["Fox", "Panda", "Cat", "Bear"];
const element = (id: string) => document.getElementById(id)!;
const stage = element("stage");
const shell = element("shell");
const field = element("field") as HTMLCanvasElement;
const brush = field.getContext("2d", { alpha: false })!;
const keyboard = createKeyboard();
let players = 1;
let easy = true;
let order = [0];
let round = 0;
let player = 0;
let points: number[][] = [];
let previous = "";
let playing: Sport | undefined;
let test: ReturnType<typeof createTrail> | undefined;
let held = false;
let paused = false;
let mode = "menu";
let x = 640,
  y = 360;
let lastTime = 0;
let timer = 0;
const selected = () => order[round]!;
const eventInfo = () => sports[selected()]!;
const roster = () => Array.from({ length: players }, (_, i) => i);
const total = (i: number) => points[i]!.reduce((sum, n) => sum + n, 0);

document.addEventListener("pointerdown", unlock, { once: true });
document.addEventListener("keydown", unlock, { once: true });
// Some touch browsers suppress the click immediately following a swipe.
stage.addEventListener(
  "touchend",
  (event) => {
    const control = event.target instanceof Element ? event.target.closest("button") : null;
    const finger = event.changedTouches[0];
    if (!control || !finger || event.touches.length || !event.cancelable) return;
    if (!control.contains(document.elementFromPoint(finger.clientX, finger.clientY))) return;
    event.preventDefault();
    control.click();
  },
  { passive: false },
);
element("audio").innerHTML = icon("sound");
element("audio").onclick = () => {
  const on = toggle();
  element("audio").innerHTML = icon(on ? "sound" : "silent");
  element("audio").setAttribute("aria-label", on ? "Isključi zvuk" : "Uključi zvuk");
  if (on) sound("tick");
  if (mode === "play" && !paused) field.focus();
};
element("full").hidden = !document.fullscreenEnabled;
element("full").innerHTML = icon("full");
element("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    if (mode === "play" && !paused) field.focus();
  } catch {
    element("full").hidden = true;
  }
};
function screen(name: string, html: string, focus: string) {
  cancelAnimationFrame(timer);
  playing = undefined;
  test = undefined;
  paused = false;
  silence();
  mode = name;
  stage.dataset.mode = mode;
  field.hidden = mode !== "play" && mode !== "test";
  shell.innerHTML = html;
  element(focus).focus({ preventScroll: true });
}
function back() {
  return `<button id="leave" aria-label="Početna">${icon("back")}</button>`;
}
function home(focus = "sport0") {
  screen(
    "menu",
    `<header>
      <a id="hub" href="../../" aria-label="Sve igre">${icon("back")}</a>
      <h1>Obiteljski <em>sportovi</em></h1>
      <button id="test">${icon("trail")}<span>Test pokreta</span></button>
    </header>
    <div class="cards">
      ${sports.map((sport, i) => `<button class="card s${i}" id="sport${i}">${poster(i)}<strong>${sport.name}${icon("play")}</strong></button>`).join("")}
    </div>
    <div class="options">
      <div class="players">
        <button id="minus" aria-label="Manje igrača">${icon("minus")}</button>
        <div><div class="team" id="team"></div><span id="number"></span></div>
        <button id="plus" aria-label="Više igrača">${icon("plus")}</button>
      </div>
      <button id="difficulty"></button>
      <button id="cup" class="gold">${icon("cup")}Turnir${icon("next")}</button>
    </div>
    <p class="voice-credit">Glas u igri stvorila je umjetna inteligencija.</p>`,
    focus,
  );
  sports.forEach((_, i) => (element("sport" + i).onclick = () => start([i])));
  element("cup").onclick = () => start([0, 1, 2]);
  element("test").onclick = openTest;
  element("minus").onclick = () => settings(-1);
  element("plus").onclick = () => settings(1);
  element("difficulty").onclick = () => {
    easy = !easy;
    settings(0);
    sound("tick");
  };
  settings(0);
}
function settings(change: number) {
  players = Math.max(1, Math.min(4, players + change));
  element("team").innerHTML = roster().map(face).join("");
  element("number").textContent = players + (players === 1 ? " igrač" : " igrača");
  element("minus").setAttribute("aria-disabled", String(players === 1));
  element("plus").setAttribute("aria-disabled", String(players === 4));
  element("difficulty").innerHTML = icon(easy ? "feather" : "bolt") + (easy ? "Lagano" : "Normalno");
  element("difficulty").setAttribute("aria-label", "Težina igre, " + (easy ? "lagano" : "normalno"));
  if (change) sound("tick");
}
function start(events: number[]) {
  order = events;
  round = player = 0;
  points = roster().map(() => []);
  previous = "";
  ready();
}
function ready() {
  const sport = eventInfo();
  screen(
    "ready",
    `<header>${back()}<h2>${order.length > 1 ? `Turnir · ${round + 1} / 3` : sport.name}</h2></header>
    <section class="pane ready">
      <div class="illustration s${selected()}">${poster(selected())}</div>
      <div class="details">
      ${previous ? `<div class="previous">${previous}</div>` : ""}
      <div class="who">${face(player)}${names[player]} <small>· ${total(player)} b.</small></div>
      <h2>${sport.name}</h2><p>${sport.help}</p>
      <button id="go" class="gold">${icon("play")}Kreni</button>
      </div>
    </section>`,
    "go",
  );
  element("go").onclick = play;
  element("leave").onclick = () => home("sport" + selected());
  say(...(players > 1 ? [animal[player]!] : []), sport.voice);
}
function report(score: number, message: string) {
  if (!playing) return;
  points[player]!.push(score);
  previous = names[player] + " · " + score + " / 30 · " + message;
  if (++player === players) {
    player = 0;
    round++;
  }
  if (round === order.length) results();
  else ready();
}
function results() {
  const ranking = roster().sort((a, b) => total(b) - total(a));
  const lead = total(ranking[0]!);
  const title = order.length > 1 ? "Turnir" : sports[order[0]!]!.name;
  screen(
    "results",
    `<header>${back()}<h2>${title}</h2></header>
    <section class="pane finish">
      <h2>${icon("cup")}${players === 1 ? "Bravo!" : "Rezultati"}</h2>
      <div class="ranks">
      ${ranking
        .map(
          (i) => `<div class="rank ${total(i) === lead ? "winner" : ""}">${face(i)}<b>${names[i]}</b>
       <small>${order.length > 1 ? points[i]!.join(" + ") : ""}</small>
       <strong>${total(i)} / ${order.length * 30}</strong>${total(i) === lead ? icon("cup") : ""}</div>`,
        )
        .join("")}
      </div>
      <div class="actions"><button id="menu">${icon("home")}Sportovi</button><button id="again" class="gold">${icon("reset")}Igraj opet</button></div>
    </section>`,
    "again",
  );
  element("menu").onclick = element("leave").onclick = () => home(order.length > 1 ? "cup" : "sport" + order[0]);
  element("again").onclick = () => start(order);
  sound("win");
  say("Finish");
}
function play() {
  screen(
    "play",
    `<header class="hud">
    <button id="pause" aria-label="Pauza">${icon("pause")}</button>
    <div class="who">${face(player)}${names[player]}</div><h2>${eventInfo().name}</h2></header>
    <div id="hint"></div><div id="break" hidden>
      <section class="pane"><h2>Pauza</h2><div class="actions">
      <button id="quit">${icon("home")}Sportovi</button>
      <button id="continue" class="gold">${icon("play")}Nastavi</button></div></section>
    </div>`,
    "field",
  );
  element("pause").onclick = element("continue").onclick = pause;
  element("quit").onclick = () => home("sport" + selected());
  x = 640;
  y = 360;
  playing = eventInfo().make({
    easy,
    report,
    hint: (text) => {
      element("hint").textContent = text;
    },
    sound,
  });
  beginFrame();
}
function pause() {
  if (!playing) return;
  paused = !paused;
  element("break").hidden = !paused;
  if (paused) {
    cancelAnimationFrame(timer);
    element("continue").focus();
  } else {
    field.focus();
    beginFrame();
  }
}
function openTest() {
  screen(
    "test",
    `<header class="hud">${back()}<h2>Test pokreta</h2>
    <button id="hold" aria-label="Zaustavi">${icon("pause")}</button>
    <button id="reset" aria-label="Ponovi">${icon("reset")}</button></header>
    <div id="stats">
      ${[
        ["hz", "Frekvencija", "Hz"],
        ["speed", "Brzina", "px/s"],
        ["peak", "Najbrže", "px/s"],
        ["gap", "Najveći razmak", "ms"],
        ["events", "Uzorci", ""],
      ]
        .map(([id, label, unit]) => `<div>${label}<b><span id="${id}">0</span> <small>${unit}</small></b></div>`)
        .join("")}
    </div>`,
    "field",
  );
  held = false;
  test = createTrail();
  element("leave").onclick = () => home("test");
  element("hold").onclick = () => {
    test?.hold();
    held = !held;
    element("hold").innerHTML = icon(held ? "play" : "pause");
    element("hold").setAttribute("aria-label", held ? "Nastavi" : "Zaustavi");
    field.focus();
  };
  element("reset").onclick = () => {
    test?.reset();
    held = false;
    element("hold").innerHTML = icon("pause");
    element("hold").setAttribute("aria-label", "Zaustavi");
    field.focus();
  };
  say("Test");
  beginFrame();
}
function beginFrame() {
  lastTime = performance.now();
  timer = requestAnimationFrame(frame);
}
function frame(now: number) {
  const dt = Math.max(0, Math.min(0.06, (now - lastTime) / 1000));
  lastTime = now;
  if (paused || (!playing && !test)) return;
  if (playing && document.activeElement === field) {
    const dx = keyboard.axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]);
    const dy = keyboard.axis(["ArrowUp", "KeyW"], ["ArrowDown", "KeyS"]);
    if (dx || dy) aim(x + dx * dt * 860, y + dy * dt * 680);
  }
  brush.save();
  playing?.draw(brush, dt);
  test?.draw(brush, dt);
  brush.restore();
  if ((playing || test) && !paused) timer = requestAnimationFrame(frame);
}
function aim(ax: number, ay: number) {
  x = Math.max(0, Math.min(1280, ax));
  y = Math.max(0, Math.min(720, ay));
  playing?.move(x, y);
  test?.move(x, y);
}
function input(event: MouseEvent, kind: "move" | "down" | "up") {
  if (paused || !(playing || test)) return;
  if ("isPrimary" in event && !event.isPrimary) return;
  const r = field.getBoundingClientRect();
  const ax = (1280 * (event.clientX - r.left)) / r.width;
  const ay = (720 * (event.clientY - r.top)) / r.height;
  if (kind === "move") aim(ax, ay);
  else if (kind === "down") {
    field.focus({ preventScroll: true });
    x = ax;
    y = ay;
    playing?.down(x, y);
  } else {
    x = ax;
    y = ay;
    playing?.up(x, y);
  }
}
let lastUp = -Infinity;
let lastPointer = -Infinity;
const pointer = "PointerEvent" in window ? "pointer" : "mouse";
field.addEventListener(pointer + "move", (e) => {
  lastPointer = performance.now();
  input(e as MouseEvent, "move");
});
if (pointer === "pointer")
  field.addEventListener("mousemove", (e) => {
    if (performance.now() - lastPointer > 250 && performance.now() - lastUp > 350) input(e, "move");
  });
field.addEventListener(pointer + "down", (e) => {
  if ((e as MouseEvent).button !== 0) return;
  if (e.isTrusted && "pointerId" in e && typeof e.pointerId === "number" && field.setPointerCapture) field.setPointerCapture(e.pointerId);
  input(e as MouseEvent, "down");
});
field.addEventListener(pointer + "up", (e) => {
  lastUp = performance.now();
  input(e as MouseEvent, "up");
});
field.onclick = (e) => {
  if (performance.now() - lastUp > 400 && playing && !paused) {
    input(e, "down");
    input(e, "up");
  }
};
function navigate(dx: number, dy: number) {
  const control = document.activeElement;
  const rect = control?.getBoundingClientRect();
  const fromX = rect ? rect.left + rect.width / 2 : 0,
    fromY = rect ? rect.top + rect.height / 2 : 0;
  let best = Infinity,
    choice: HTMLElement | undefined;
  const root = paused ? element("break") : stage;
  for (const node of root.querySelectorAll<HTMLElement>("button,a")) {
    if (node === control || !node.getClientRects().length) continue;
    const r = node.getBoundingClientRect();
    const cx = r.x + r.width / 2 - fromX,
      cy = r.y + r.height / 2 - fromY;
    const ahead = cx * dx + cy * dy;
    if (ahead < 4) continue;
    const cost = ahead + Math.abs(cx * dy - cy * dx) * 2.6;
    if (cost < best) {
      best = cost;
      choice = node;
    }
  }
  choice?.focus();
}
window.addEventListener("keydown", (e) => {
  const dx = Number(keyboard.wasPressed("ArrowRight")) - Number(keyboard.wasPressed("ArrowLeft"));
  const dy = Number(keyboard.wasPressed("ArrowDown")) - Number(keyboard.wasPressed("ArrowUp"));
  const ok = keyboard.wasPressed("Enter") || keyboard.wasPressed("Space");
  if (keyboard.wasPressed("Escape")) {
    if (playing) pause();
    else if (mode !== "menu") home();
    else location.assign("../../");
  }
  if (document.activeElement === field && (playing || test) && !paused) {
    if (ok) {
      e.preventDefault();
      if (test) element("hold").click();
      else playing?.ok();
    }
    if (dx || dy) {
      e.preventDefault();
      if (playing) aim(x + dx * 32, y + dy * 32);
      else navigate(dx, dy);
    }
  } else if (dx || dy) {
    e.preventDefault();
    navigate(dx, dy);
  }
  if (e.repeat && (e.code === "Enter" || e.code === "Space")) e.preventDefault();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (playing && !paused) pause();
    silence();
  }
});
home();
