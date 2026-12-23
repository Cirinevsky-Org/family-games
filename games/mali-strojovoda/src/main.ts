import { createKeyboard } from "#shared/input/keyboard";
import engines from "../assets/lokomotive.webp";
import wagons from "../assets/vagoni.webp";
import { icon, vignette, type Icon } from "./art";
import { unlock, sound, audioOn, toggleAudio, railBeat, playMusic, toggleMusic, musicOn, loadHorn, stopHorn } from "./audio";
import { Trip, exchangeTime, levels } from "./route";
import { announce, silence } from "./voice";
import { sceneryReady } from "./scenery";
import { createScene, switchHit } from "./scene";
import type { createVehicles } from "./vehicles";
import "./style.css";

const el = (id: string) => document.getElementById(id)!;
const btn = (id: string) => el(id) as HTMLButtonElement;
const canvas = (id: string) => el(id) as HTMLCanvasElement;
const stage = el("stage"),
  screen = el("screen"),
  tools = el("utilities");
const keyboard = createKeyboard();
const landscapeCanvas = canvas("land"),
  effectsCanvas = canvas("effects");
const names = ["Parna", "Dizelska", "Električna"];
const badges = "mali-strojovoda.completed.v1";
let engine = 0,
  freight = false,
  currentLevel = 0;
let trip: Trip | undefined, view: ReturnType<typeof createScene> | undefined;
let models: ReturnType<typeof createVehicles> | undefined;
let paused = false,
  timer = 0,
  last = 0,
  beat = 0;
let page: "engine" | "wagons" | "levels" | "play" | "loading" | "finish" = "engine";
let generation = 0;
const focus = (id: string) => el(id)?.focus({ preventScroll: true });
function isFull() {
  return !!document.fullscreenElement;
}
function control(id: string, label: string, key: Icon) {
  return `<button class="tool" aria-label="${label}" id="${id}" title="${label}">${icon(key)}</button>`;
}
function updateTools() {
  tools.innerHTML =
    control("music", musicOn() ? "Isključi glazbu" : "Uključi glazbu", musicOn() ? "music" : "quiet") +
    control("sound", audioOn() ? "Isključi zvuk" : "Uključi zvuk", audioOn() ? "audio" : "mute") +
    (document.fullscreenEnabled ? control("full", isFull() ? "Smanji prikaz" : "Cijeli zaslon", isFull() ? "exit" : "full") : "");
  btn("music").onclick = () => {
    toggleMusic();
    updateTools();
    playMusic(page === "play" && !paused);
  };
  btn("sound").onclick = () => {
    silence();
    stopHorn();
    toggleAudio();
    updateTools();

    playMusic(page === "play" && !paused);
  };
  if (el("full"))
    btn("full").onclick = async () => {
      try {
        if (isFull()) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        btn("full").hidden = true;
      }
    };
}
function resize() {
  const short = Math.min(innerWidth, innerHeight),
    long = Math.max(innerWidth, innerHeight);
  const width = Math.min(long, (short * 16) / 9);
  stage.style.width = width + "px";
  stage.classList.toggle("portrait", innerHeight > innerWidth);
  if (models) models.resize(Math.min(1536, Math.round(width * Math.min(devicePixelRatio, 1.5))));
}
resize();
window.addEventListener("resize", resize);
document.addEventListener("fullscreenchange", updateTools);
document.addEventListener("pointerdown", () => {
  stage.classList.remove("keys");
  unlock();
});
document.addEventListener("keydown", unlock);
function leave() {
  if (page === "engine") location.assign("../../");
  else if (page === "wagons") choose(false);
  else if (page === "levels") choose(true);
  else if (page === "play") {
    if (paused) resume();
    else pause();
  } else selectLevel();
}
function reset(p: typeof page) {
  cancelAnimationFrame(timer);
  silence();
  stopHorn();
  playMusic(false);
  generation++;
  page = p;
  paused = false;
  trip = undefined;
  view = undefined;
  models?.reset();
  stage.dataset.page = p;
  stage.classList.remove("inGame");
  updateTools();
}
function choose(second: boolean) {
  reset(second ? "wagons" : "engine");
  const choices = second ? ["Putnički", "Teretni"] : names;
  screen.innerHTML = `
    <img class="choiceArt" src="${second ? wagons : engines}" alt="" draggable="false">
    <h1 class="sr">${second ? "Odaberi vlak" : "Odaberi lokomotivu"}</h1>
    ${control("back", "Natrag", "back")}
    <div class="choices">${choices.map((name, i) => `<button id="pick${i}" aria-label="${name}" class="pick"></button>`).join("")}</div>`;
  btn("back").onclick = leave;
  choices.forEach(
    (_, i) =>
      (btn("pick" + i).onclick = () => {
        sound("tick");
        if (second) {
          freight = i === 1;
          selectLevel();
        } else {
          engine = i;
          choose(true);
        }
      }),
  );
  focus("pick" + (second ? Number(freight) : engine));
}
function completed() {
  try {
    return Number(localStorage.getItem(badges)) || 0;
  } catch {
    return 0;
  }
}
function selectLevel() {
  reset("levels");
  const rev = generation;
  screen.innerHTML = `${control("back", "Natrag", "back")}
  <h1 class="sign">Odaberi razinu</h1>
  <div class="routes">${levels
    .map(
      (name, i) => `
    <button id="level${i}" class="route" aria-label="Razina ${i + 1}, ${name}">
      <canvas width="600" height="300" id="art${i}" aria-hidden="true"></canvas>
      <span class="rank">${i + 1}</span>
      ${completed() & (1 << i) ? `<span class="cleared">${icon("star")}</span>` : ""}
      <strong>${name}</strong>
    </button>`,
    )
    .join("")}</div>
    <div class="ticket">${names[engine]} lokomotiva <b>•</b> ${freight ? "Teretni" : "Putnički"} vlak</div>`;
  btn("back").onclick = leave;
  void sceneryReady.then(() => {
    if (generation === rev) levels.forEach((_, i) => vignette(canvas("art" + i), i));
  });
  levels.forEach((_, i) => (btn("level" + i).onclick = () => void start(i)));
  focus("level" + currentLevel);
}
async function start(level: number) {
  reset("loading");
  void loadHorn();
  playMusic(true);
  sound("tick");
  currentLevel = level;
  const rev = generation;
  screen.innerHTML = '<div class="sign">Pripremam vlak…</div>';
  try {
    const [{ createVehicles }] = await Promise.all([import("./vehicles"), sceneryReady]);
    if (generation !== rev) return;
    if (!models) {
      for (const field of [landscapeCanvas, effectsCanvas]) {
        field.width = 1280;
        field.height = 720;
      }
      models = createVehicles(canvas("train"));
      resize();
    }
    trip = new Trip(level, freight, engine, (bell) => {
      if (bell === "station") {
        if (trip) void announce(trip.goal);
      } else sound(bell);
    });
    models.prepare(trip);
    view = createScene(trip, landscapeCanvas.getContext("2d", { alpha: false })!, effectsCanvas.getContext("2d")!);
  } catch (error) {
    playMusic(false);
    console.error(error);
    screen.innerHTML =
      '<div class="panel"><h2>Vlak se nije učitao</h2><p>Provjeri podržava li preglednik WebGL.</p><button class="gold" id="again">Pokušaj ponovno</button><button class="navy" id="return">Natrag</button></div>';
    btn("again").onclick = () => void start(level);
    btn("return").onclick = selectLevel;
    return;
  }
  page = "play";
  stage.dataset.page = page;
  stage.classList.add("inGame");
  screen.innerHTML = `
    <div class="levelBadge">${icon("star")} Razina ${level + 1}</div>
    <div id="target" aria-live="polite"></div><div id="count" aria-live="polite" ${trip.free ? "hidden" : ""}></div>
    ${control("pause", "Pauza", "pause")}
    <div id="info" role="status"></div>
    <div id="buttons">
      <button id="junction" class="navy" hidden></button>
      <button id="drive" class="green"></button>
      <div id="service" class="navy" hidden></div>
      <button id="horn" class="gold" title="Potrubi (H)">${icon("horn")}Truba</button>
    </div>
    <div id="modal"></div>`;
  el("target").classList.toggle("free", trip.free);
  btn("pause").onclick = pause;
  btn("drive").onclick = drive;
  btn("horn").onclick = honk;
  btn("junction").onclick = change;
  beat = 0;
  last = 0;
  refresh(trip);
  focus("drive");
  timer = requestAnimationFrame(frame);
}
function honk() {
  if (!trip || paused || page !== "play") return;
  trip.honk();
  refresh(trip);
}
function drive() {
  if (trip && !paused && page === "play") {
    trip.command();
    refresh(trip);
  }
}
screen.addEventListener("click", (event) => {
  if (!trip || paused || !trip.active || event.target !== screen) return;
  const box = stage.getBoundingClientRect();
  const u = (event.clientX - box.left) / box.width,
    v = (event.clientY - box.top) / box.height;
  const portrait = stage.classList.contains("portrait");
  if (switchHit(trip, (portrait ? v : u) * 1280, (portrait ? 1 - u : v) * 720)) change();
});
function change() {
  if (trip && !paused && page === "play") {
    trip.toggleSwitch();
    refresh(trip);
  }
}
function setContent(id: string, html: string) {
  const node = el(id);
  if (node.dataset.mark !== html) {
    node.innerHTML = html;
    node.dataset.mark = html;
  }
}
function refresh(t: Trip) {
  const j = t.junction;
  const switching = !!j && t.active;
  const highlighted = t.canStop && t.phase === "run";
  setContent("target", icon(t.free ? "snow" : "pin") + t.destination);
  if (!t.free) {
    const unit = t.freight ? "Isporučeni sanduci" : "Putnici na odredištu";
    setContent("count", icon(t.freight ? "box" : "person") + `<span class="sr">${unit}</span>${t.delivered} / ${t.total}`);
    el("count").title = unit;
  }
  const cow = t.cowAhead;
  btn("horn").classList.toggle("ready", !!cow && !cow.leaving);
  btn("horn").classList.toggle("sounding", t.hornTime > 0.24);
  const motion = t.phase === "run";
  const action = motion ? "Stani" : "Kreni";
  const driveButton = btn("drive");
  setContent("drive", icon(motion ? "stop" : "play") + action);
  driveButton.className = (motion ? "red" : "green") + (highlighted ? " ready" : "");
  driveButton.hidden = !t.active;
  btn("junction").hidden = !switching;
  el("service").hidden = t.active || t.phase === "waiting";
  let hint = "";
  if (cow) {
    hint = cow.leaving ? "Krava se miče…" : "Krava na pruzi! Potrubi!";
  } else if (t.free) {
    if (j) {
      const other = j.ways[1 - j.selected]!.village!;
      setContent("junction", icon("switch") + "Skretnica · " + other);
    }
    if (t.phase === "idle") hint = t.travel ? "Kreni kad želiš." : "Vozi kamo želiš!";
  } else if (switching && j) {
    const dest = j.ways[j.selected]!.station;
    const ok = dest?.job === t.job;
    setContent("junction", icon(ok ? "check" : "switch") + "Skretnica · " + (dest?.name ?? "Ravno"));
    btn("junction").classList.toggle("correct", ok);
    hint = ok ? "Put je postavljen!" : "Prebaci skretnicu na žutu prugu.";
  } else if (!t.active) {
    const time = Math.max(1, Math.ceil(exchangeTime - t.loading));
    setContent("service", t.phase === "align" ? "Zaustavljanje…" : `<span class="timer"><b>${time} s</b></span>${t.service}`);
    el("service").style.setProperty("--time", (t.loading / exchangeTime) * 360 + "deg");
  } else if (highlighted) hint = "Sada stani!";
  else if (t.noticeTime > 0) hint = t.notice;
  else if (t.phase === "idle") hint = t.job === 0 ? "Kreni i stani na žutoj oznaci." : "Sljedeća stanica · " + t.goal.name;
  else if (t.prepareStop) hint = "Pripremi se za stajanje.";
  const info = el("info");
  info.hidden = !hint;
  if (info.textContent !== hint) info.textContent = hint;
}
function frame(now: number) {
  if (!trip || !view || !models || paused || page !== "play") return;
  const dt = last ? Math.min(0.075, (now - last) / 1000) : 0;
  last = now;
  trip.update(dt);
  if (trip.travel > beat) {
    railBeat(engine);
    beat = trip.travel + 91;
  }
  const camera = view();
  models.draw(trip, camera);
  if (trip.phase === "won") {
    refresh(trip);
    finish();
    return;
  }
  refresh(trip);
  timer = requestAnimationFrame(frame);
}
function modal(title: string, sub: string, buttons: string, won = false) {
  el("buttons").hidden = true;
  el("info").hidden = true;
  el("modal").innerHTML = `<section class="veil" role="dialog" aria-modal="true" aria-label="${title}">
  <div class="panel">${won ? `<div class="trophy">${icon("star")}</div>` : ""}
  <h2>${title}</h2><p>${sub}</p>${buttons}
  <div class="more"><button id="routes" class="navy">${icon("menu")}Razine</button><button id="garage" class="navy">${icon("home")}Vlakovi</button></div>
  </div></section>`;
  btn("routes").onclick = selectLevel;
  btn("garage").onclick = () => choose(false);
  for (const node of screen.querySelectorAll<HTMLElement>("#buttons,#pause,#target")) node.inert = true;
  focus("primary");
}
function pause() {
  if (page !== "play" || paused) return;
  paused = true;
  stopHorn();
  playMusic(false);
  silence();
  cancelAnimationFrame(timer);
  modal(
    "Pauza",
    levels[currentLevel]!,
    `<button class="gold" id="primary">${icon("play")}Nastavi</button><button id="restart" class="navy">${icon("retry")}Ispočetka</button>`,
  );
  btn("primary").onclick = resume;
  btn("restart").onclick = () => void start(currentLevel);
}
function resume() {
  if (!paused) return;
  paused = false;
  el("modal").innerHTML = "";
  el("buttons").hidden = false;
  for (const node of screen.querySelectorAll<HTMLElement>("#buttons,#pause,#target")) node.inert = false;
  playMusic(true);
  focus("drive");
  last = 0;
  timer = requestAnimationFrame(frame);
}
function finish() {
  if (!trip) return;
  page = "finish";
  playMusic(false);
  try {
    localStorage.setItem(badges, String(completed() | (1 << currentLevel)));
  } catch {
    /* Completion does not depend on storage. */
  }
  const next = currentLevel < levels.length - 1;
  const message = freight
    ? [
        "Sve su jabuke isporučene!",
        "Sve su jabuke isporučene!",
        "Sve su bundeve isporučene!",
        "Svi su darovi stigli na odredište!",
        "Sve su jabuke isporučene!",
      ][currentLevel]!
    : "Svih 8 putnika stiglo je na odredište!";
  modal(
    "Bravo!",
    message,
    `<button id="primary" class="gold">${icon(next ? "next" : "retry")}${next ? "Sljedeća razina" : "Igraj opet"}</button>${next ? '<button id="repeat" class="navy">' + icon("retry") + "Ponovi vožnju</button>" : ""}`,
    true,
  );
  btn("primary").onclick = () => void start(next ? currentLevel + 1 : currentLevel);
  if (next) btn("repeat").onclick = () => void start(currentLevel);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    silence();
    pause();
  }
});
window.addEventListener("pagehide", () => {
  silence();
  playMusic(false);
});
function navigate(dx: number, dy: number) {
  const from = document.activeElement?.getBoundingClientRect();
  if (!from) return;
  let best: HTMLButtonElement | undefined,
    cost = Infinity;
  const root = paused || page === "finish" ? el("modal") : stage;
  for (const node of root.querySelectorAll<HTMLButtonElement>("button")) {
    if (node.disabled || node.closest("[inert]") || !node.getClientRects().length) continue;
    const box = node.getBoundingClientRect();
    let x = box.x + box.width / 2 - from.x - from.width / 2,
      y = box.y + box.height / 2 - from.y - from.height / 2;
    if (stage.classList.contains("portrait")) [x, y] = [y, -x];
    const ahead = dx * x + dy * y;
    if (ahead < 4) continue;
    const score = ahead + 2.7 * Math.abs(x * dy - y * dx);
    if (score < cost) {
      best = node;
      cost = score;
    }
  }
  best?.focus();
}
window.addEventListener("keydown", (e) => {
  stage.classList.add("keys");
  const dx = Number(keyboard.wasPressed("ArrowRight")) - Number(keyboard.wasPressed("ArrowLeft"));
  const dy = Number(keyboard.wasPressed("ArrowDown")) - Number(keyboard.wasPressed("ArrowUp"));
  const esc = keyboard.wasPressed("Escape"),
    space = keyboard.wasPressed("Space"),
    enter = keyboard.wasPressed("Enter"),
    s = keyboard.wasPressed("KeyS"),
    h = keyboard.wasPressed("KeyH"),
    p = keyboard.wasPressed("KeyP");
  if (e.repeat) {
    if (e.code === "Enter" || e.code === "Space") e.preventDefault();
    return;
  }
  if (esc) {
    e.preventDefault();
    leave();
    return;
  }
  if (page === "play" && !paused) {
    if (h) {
      e.preventDefault();
      honk();
      return;
    }
    if (p) {
      pause();
      return;
    }
    if (space || (enter && !(document.activeElement instanceof HTMLButtonElement))) {
      e.preventDefault();
      drive();
      return;
    }
    if ((s || dx) && !btn("junction").hidden) {
      e.preventDefault();
      change();
      focus("drive");
      return;
    }
  }
  if (dx || dy) {
    e.preventDefault();
    navigate(dx, dy);
  }
});
choose(false);
