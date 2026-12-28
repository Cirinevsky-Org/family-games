import { navigateFocus } from "#shared/input/focus";
import { createKeyboard } from "#shared/input/keyboard";
import { createFpsCounter } from "#shared/ui/fps";
import { resumeFullscreenOnClick, toggleFullscreen } from "#shared/ui/fullscreen";
import engines from "../assets/lokomotive.webp";
import wagons from "../assets/vagoni.webp";
import { icon, vignette, type Icon } from "./art";
import { unlock, sound, audioOn, toggleAudio, railBeat, playMusic, toggleMusic, musicOn, loadHorn, stopHorn, motor } from "./audio";
import { Trip, exchangeTime, levels, villages } from "./route";
import { Guidance } from "./guidance";
import { album, prize, sticker } from "./album";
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
const fps = createFpsCounter(stage);
resumeFullscreenOnClick();
const landscapeCanvas = canvas("land"),
  effectsCanvas = canvas("effects");
const names = ["Parna", "Dizelska", "Električna"];
const badges = "mali-strojovoda.completed.v1";
const discoveries = "mali-strojovoda.villages.v1";
let guidance = new Guidance();
let villageCount = 0;
let sessionVillages = 0;
let sessionBadges = 0;
let engine = 0,
  freight = false,
  currentLevel = 0;
let trip: Trip | undefined, view: ReturnType<typeof createScene> | undefined;
let models: ReturnType<typeof createVehicles> | undefined;
let paused = false,
  timer = 0,
  last = 0,
  beat = 0;
let page: "engine" | "wagons" | "levels" | "album" | "play" | "loading" | "finish" = "engine";
let generation = 0;
const focus = (id: string) => el(id)?.focus({ preventScroll: true });
function isFull() {
  return !!document.fullscreenElement;
}
function control(id: string, label: string, key: Icon) {
  return `<button class="tool" aria-label="${label}" id="${id}" title="${label}">${icon(key)}</button>`;
}
function updateTools() {
  const selected = tools.contains(document.activeElement) && document.activeElement?.id;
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
    if (trip && page === "play" && !paused && audioOn()) refresh(trip, true);
    playMusic(page === "play" && !paused);
  };
  if (el("full"))
    btn("full").onclick = async () => {
      try {
        await toggleFullscreen();
      } catch {
        btn("full").hidden = true;
      }
    };
  if (selected) focus(selected);
}
function resize() {
  // The previous rotated stage can temporarily inflate innerWidth during a phone rotation.
  const { clientWidth, clientHeight } = document.documentElement;
  const short = Math.min(clientWidth, clientHeight),
    long = Math.max(clientWidth, clientHeight);
  const width = Math.min(long, (short * 16) / 9);
  stage.style.width = width + "px";
  stage.classList.toggle("portrait", clientHeight > clientWidth);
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
  fps.reset();
  motor(engine, 0);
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
function saved(key: string) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}
function save(key: string, value: number) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // The album still works for this session when storage is disabled.
  }
}
function completed() {
  return sessionBadges | saved(badges);
}
function collect() {
  sessionBadges = completed() | (1 << currentLevel);
  save(badges, sessionBadges);
}
function showAlbum() {
  reset("album");
  screen.innerHTML = control("back", "Natrag", "back") + album(completed());
  btn("back").onclick = selectLevel;
  focus("back");
}
function selectLevel() {
  reset("levels");
  const rev = generation;
  const earned = completed();
  screen.innerHTML = `${control("back", "Natrag", "back")}
  <button id="album" class="gold">${icon("star")}Album</button><h1 class="sign">Odaberi razinu</h1>
  <div class="routes">${levels
    .map(
      (name, i) => `
    <button id="level${i}" class="route" aria-label="Razina ${i + 1}, ${name}">
      <canvas width="600" height="300" id="art${i}" aria-hidden="true"></canvas>
      <span class="rank">${i + 1}</span>
      ${earned & (1 << i) ? sticker(i) : ""}
      <strong>${name}</strong>
    </button>`,
    )
    .join("")}</div>
    <div class="ticket">${names[engine]} lokomotiva <b>•</b> ${freight ? "Teretni" : "Putnički"} vlak</div>`;
  btn("back").onclick = leave;
  btn("album").onclick = showAlbum;
  void sceneryReady.then(() => {
    if (generation === rev) levels.forEach((_, i) => vignette(canvas("art" + i), i));
  });
  levels.forEach((_, i) => (btn("level" + i).onclick = () => void start(i)));
  focus("level" + currentLevel);
}
async function start(level: number) {
  reset("loading");
  loadHorn(engine);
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
    guidance = new Guidance();
    trip = new Trip(level, freight, engine, sound);
    if (trip.free) {
      sessionVillages |= saved(discoveries);
      for (const [i, village] of villages.entries()) {
        if (sessionVillages & (1 << i)) trip.villagesSeen.add(village);
      }
      villageCount = trip.villagesSeen.size;
    }
    models.prepare(trip);
    view = createScene(trip, landscapeCanvas.getContext("2d", { alpha: false })!, effectsCanvas.getContext("2d")!);
  } catch (error) {
    playMusic(false);
    console.error(error);
    screen.innerHTML =
      '<div class="panel"><h2>Vlak se nije učitao</h2><p>Provjeri podržava li preglednik WebGL.</p><button class="gold" id="again">Pokušaj ponovno</button><button class="navy" id="return">Natrag</button></div>';
    btn("again").onclick = () => void start(level);
    btn("return").onclick = selectLevel;
    focus("again");
    return;
  }
  page = "play";
  stage.dataset.page = page;
  stage.classList.add("inGame");
  screen.innerHTML = `
    <div class="levelBadge">${icon("star")} Razina ${level + 1}</div>
    <div id="target" aria-live="polite"></div><div id="count" aria-live="polite"></div>
    <div id="souvenir" role="status" hidden></div>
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
    if (trip.snowAhead) trip.lowerPlough();
    else trip.command();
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
function refresh(t: Trip, replay = false) {
  const cues = guidance.update(t, replay);
  if (cues) announce(cues);
  const j = t.junction;
  const switching = !!j && t.active;
  const highlighted = t.canStop && t.phase === "run";
  setContent("target", icon(t.free ? "snow" : "pin") + t.destination);
  if (t.free) {
    if (villageCount !== t.villagesSeen.size) {
      villageCount = t.villagesSeen.size;
      sessionVillages = villages.reduce((mask, village, i) => (t.villagesSeen.has(village) ? mask | (1 << i) : mask), 0);
      save(discoveries, sessionVillages);
      if (villageCount === villages.length) {
        collect();
        sound("win");
        announce(["bravo"]);
        const souvenir = el("souvenir");
        souvenir.innerHTML = prize(currentLevel);
        souvenir.hidden = false;
        window.setTimeout(() => {
          souvenir.hidden = true;
        }, 4000);
      }
    }
    setContent("count", icon("home") + `<span class="sr">Posjećena sela</span>${villageCount} / ${villages.length}`);
  } else {
    const unit = t.freight ? "Isporučeni sanduci" : "Putnici na odredištu";
    setContent("count", icon(t.freight ? "box" : "person") + `<span class="sr">${unit}</span>${t.delivered} / ${t.total}`);
    el("count").title = unit;
  }
  const cow = t.cowAhead;
  btn("horn").classList.toggle("ready", !!cow && !cow.leaving);
  btn("horn").classList.toggle("sounding", t.hornTime > 0.24);
  const motion = t.phase === "run";
  const missed = t.phase === "missed";
  const action = missed ? "Natrag" : t.snowAhead ? "Spusti ralicu" : motion ? "Stani" : "Kreni";
  const symbol = missed ? "back" : t.snowAhead ? "snow" : motion ? "stop" : "play";
  const driveButton = btn("drive");
  const driveWasVisible = !driveButton.hidden;
  const controllingTrain = document.activeElement === document.body || el("buttons").contains(document.activeElement);
  const lostJunction = document.activeElement === btn("junction") && !switching;
  setContent("drive", icon(symbol) + action);
  const appearance = missed || t.snowAhead ? "gold ready" : (motion ? "red" : "green") + (highlighted ? " ready" : "");
  if (driveButton.className !== appearance) driveButton.className = appearance;
  driveButton.hidden = !t.active && !missed;
  btn("junction").hidden = !switching;
  btn("junction").classList.toggle("ready", t.needsSwitch);
  el("service").hidden = !driveButton.hidden || t.phase === "waiting";
  if (controllingTrain && driveWasVisible && t.phase === "waiting") focus("horn");
  else if (controllingTrain && t.active && (!driveWasVisible || lostJunction)) focus("drive");
  let hint = "";
  if (missed) hint = "Vrati se do stanice!";
  else if (t.snowAhead) hint = "Snijeg na pruzi!";
  else if (cow) {
    hint = cow.leaving ? "Krava se miče…" : "Krava na pruzi! Potrubi!";
  } else if (t.free) {
    if (j) {
      const other = j.ways[1 - j.selected]!.village!;
      setContent("junction", icon(t.villagesSeen.has(other) ? "check" : "switch") + "Skretnica · " + other);
    }
    if (t.phase === "idle") hint = t.travel ? "Kreni kad želiš." : "Vozi kamo želiš!";
  } else if (switching && j) {
    const dest = j.ways[j.selected]!.station;
    const ok = !t.needsSwitch;
    setContent("junction", icon(ok ? "check" : "switch") + "Skretnica · " + (dest?.name ?? "Ravno"));
    btn("junction").classList.toggle("correct", ok);
    hint = ok ? "Put je postavljen!" : "Prebaci skretnicu na žutu prugu.";
  } else if (!t.active) {
    const time = Math.max(1, Math.ceil(exchangeTime - t.loading));
    setContent(
      "service",
      t.phase === "reverse"
        ? "Povratak na stanicu…"
        : t.phase === "align"
          ? "Zaustavljanje…"
          : `<span class="timer"><b>${time} s</b></span>${t.service}`,
    );
    el("service").style.setProperty("--time", (t.loading / exchangeTime) * 360 + "deg");
  } else if (highlighted) hint = "Sada stani!";
  else if (t.noticeTime > 0) hint = t.notice;
  else if (t.phase === "idle") hint = t.job === 0 ? "Kreni i stani na žutoj oznaci." : "Sljedeća stanica · " + t.goal.name;
  else if (t.prepareStop) hint = "Pripremi se za stajanje.";
  const info = el("info");
  info.classList.toggle("switchHint", switching);
  info.hidden = !hint;
  if (info.textContent !== hint) info.textContent = hint;
}
function frame(now: number) {
  if (!trip || !view || !models || paused || page !== "play") return;
  fps.frame(now);
  const dt = last ? Math.min(0.075, (now - last) / 1000) : 0;
  last = now;
  trip.update(dt);
  motor(engine, trip.velocity);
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
  fps.reset();
  el("buttons").hidden = true;
  el("info").hidden = true;
  el("modal").innerHTML = `<section class="veil" role="dialog" aria-modal="true" aria-label="${title}">
  <div class="panel">${won ? prize(currentLevel) : ""}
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
  motor(engine, 0);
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
  if (trip) refresh(trip, true);
  focus(btn("drive").hidden ? "horn" : "drive");
  last = 0;
  timer = requestAnimationFrame(frame);
}
function finish() {
  if (!trip) return;
  page = "finish";
  playMusic(false);
  collect();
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
    "Bravo, strojovođo!",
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
  motor(engine, 0);
  silence();
  playMusic(false);
});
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
  if (e.repeat) return;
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
      if (enter && trip?.phase === "waiting") honk();
      else drive();
      return;
    }
    if ((s || (dx && document.activeElement === btn("drive"))) && !btn("junction").hidden) {
      e.preventDefault();
      change();
      focus("drive");
      return;
    }
  }
  if (dx || dy) {
    e.preventDefault();
    navigateFocus(paused || page === "finish" ? el("modal") : stage, dx, dy, stage.classList.contains("portrait"));
  }
});
choose(false);
