import { createKeyboard } from "#shared/input/keyboard";
import { icon } from "#shared/ui/icons";
import { globe, objects, rocket, star, tick } from "./art";
import { Expedition, worlds, type Stop } from "./expedition";
import { sound } from "./sound";
import { createView } from "./view";
import "../../../shared/ui/base.css";
import "./space.css";

const element = (id: string) => document.getElementById(id)!;
const intro = element("intro"),
  play = element("play"),
  menu = element("menu");
const progress = element("progress"),
  hint = element("hint"),
  fact = element("fact");
const stick = element("stick"),
  knob = stick.querySelector("span")!,
  lift = element("lift");
const action = element("action"),
  takeoff = element("takeoff");
const trip = new Expedition();
const view = createView(document.querySelector("main")!, trip);
const keyboard = createKeyboard();
let near = -1;
let steer = 0,
  thrust = 0,
  rise = 0;
let messageTime = 0;
let current: Stop | undefined;
let celebrated = false;
let transition = 0;
let stickPointer: number | undefined;

function playing() {
  return !play.hidden && !transition;
}

window.addEventListener("keydown", (event) => {
  const pauseKey = keyboard.wasPressed("Escape") || keyboard.wasPressed("KeyP");
  const enter = keyboard.wasPressed("Enter");
  const ok = keyboard.wasPressed("Space") || enter;
  const launch = keyboard.wasPressed("KeyR");
  if (pauseKey && !menu.hidden) resume();
  else if (playing()) {
    if (pauseKey || ok || launch || ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].some(keyboard.isDown)) event.preventDefault();
    if (pauseKey) pause();
    else if (ok) {
      if (near >= 0 && !trip.world) activate();
      else pause();
    } else if (launch && trip.world) depart();
  } else if (transition) event.preventDefault();
});

const audio = sound();
document.querySelector("header a")!.innerHTML = icon("home");
element("pause").innerHTML = icon("pause");
element("start").insertAdjacentHTML("afterbegin", icon("play"));
element("resume").insertAdjacentHTML("afterbegin", icon("play"));
element("restart").insertAdjacentHTML("afterbegin", icon("reset"));
takeoff.innerHTML = rocket;
view.stage.renderer.domElement.onpointerdown = (e) => {
  if (!playing() || trip.world) return;
  const planet = view.hit(e.clientX, e.clientY);
  if (planet !== -1) select(planet);
};
const markers = worlds.map((_, i) => {
  const button = document.createElement("button");
  button.onclick = () => select(i);
  element("markers").append(button);
  return button;
});

function resetPad() {
  steer = thrust = rise = 0;
  stickPointer = undefined;
  knob.style.translate = "0 0";
}

function movePad(e: PointerEvent) {
  if (e.pointerId !== stickPointer) return;
  const rect = stick.getBoundingClientRect();
  const x = (e.clientX - rect.left - rect.width / 2) / (rect.width * 0.34);
  const y = (e.clientY - rect.top - rect.height / 2) / (rect.height * 0.34);
  const scale = Math.max(1, Math.hypot(x, y));
  steer = Math.abs(x / scale) < 0.12 ? 0 : x / scale;
  thrust = Math.abs(y / scale) < 0.12 ? 0 : -y / scale;
  knob.style.translate = steer * rect.width * 0.29 + "px " + -thrust * rect.height * 0.29 + "px";
}
stick.onpointerdown = (e) => {
  stickPointer = e.pointerId;
  stick.setPointerCapture(e.pointerId);
  movePad(e);
};
stick.onpointermove = movePad;
stick.onlostpointercapture = (e) => {
  if (e.pointerId === stickPointer) resetPad();
};
lift.querySelectorAll("button").forEach((button, i) => {
  button.onpointerdown = (e) => {
    button.setPointerCapture(e.pointerId);
    rise = i === 0 ? 1 : -1;
  };
  button.onlostpointercapture = () => {
    rise = 0;
  };
});

function updateLabels() {
  const world = trip.world;
  const count = world ? world.stops.filter((s) => trip.found.has(s.item)).length : trip.found.size;
  progress.innerHTML = (world?.name ?? "Svemir") + " " + star + count + "/" + (world ? 3 : 9);
  takeoff.hidden = !world;
  lift.hidden = !!world;
  markers.forEach((button, i) => {
    const stop = world?.stops[i];
    const planet = worlds[i]!;
    const found = stop ? trip.found.has(stop.item) : planet.stops.every((s) => trip.found.has(s.item));
    button.className = stop ? "site" : "planet";
    button.innerHTML = (found ? tick : stop ? star : "") + "<span>" + (stop?.name ?? planet.name) + "</span>";
    button.setAttribute("aria-label", stop?.name ?? planet.name);
    button.style.setProperty("--color", planet.color);
  });
}

function showHint(message: string, duration = 6) {
  fact.hidden = true;
  current = undefined;
  hint.textContent = message;
  hint.hidden = !message;
  messageTime = duration;
}

function resume() {
  intro.hidden = menu.hidden = true;
  play.hidden = false;
  element("pause").hidden = progress.hidden = false;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  audio.pause(false);
}

function start() {
  resume();
  updateLabels();
  audio.launch();
  audio.narrate("start");
  showHint(
    matchMedia("(pointer: coarse)").matches ? "Dodirni planet ili pomakni palicu" : "Strelice za let · Q i E za visinu · OK za izbornik",
  );
}

function pause() {
  if (play.hidden) return;
  resetPad();
  audio.pause(true);
  play.hidden = element("pause").hidden = progress.hidden = true;
  menu.hidden = false;
  element("leave").hidden = !trip.world;
  const choices = element("choices");
  choices.replaceChildren();
  worlds.forEach((planet, i) => {
    const stop = trip.world?.stops[i];
    const button = document.createElement("button");
    button.innerHTML = (stop ? objects[stop.item] : globe(planet)) + (stop?.name ?? planet.name);
    button.onclick = () => {
      resume();
      select(i);
    };
    choices.append(button);
  });
  if (trip.world && near >= 0) choices.querySelectorAll("button")[near]!.focus();
  else element("resume").focus();
}

function select(index: number) {
  if (!playing()) return;
  if (near === index) {
    activate();
    return;
  }
  trip.target = index;
  audio.cue("tap");
  showHint("");
}

function switchScene() {
  transition = 1;
  element("fade").classList.add("active");
  audio.motor(0, false);
  resetPad();
  audio.launch();
  showHint("");
}

function depart() {
  if (playing() && trip.world) switchScene();
}

function explain(stop: Stop) {
  current = stop;
  messageTime = 8;
  fact.hidden = false;
  hint.hidden = true;
  fact.innerHTML = objects[stop.item] + "<span>" + stop.fact + "</span>" + icon("sound");
  audio.narrate(stop.item, stop.fact);
}

function activate() {
  if (!playing() || near < 0) return;
  if (!trip.world) {
    switchScene();
    return;
  }
  const count = trip.found.size;
  const stop = trip.discover();
  if (!stop) return;
  if (count !== trip.found.size) audio.cue(trip.world.stops.every((s) => trip.found.has(s.item)) ? "win" : "good");
  explain(stop);
  updateLabels();
}

function proximity(index: number) {
  near = index;
  action.hidden = index < 0;
  if (index < 0) return;
  const stop = trip.world?.stops[index];
  action.innerHTML = stop ? objects[stop.item] + stop.name : icon("trail") + "Sleti · " + worlds[index]!.name;
  action.setAttribute("aria-label", stop?.name ?? "Sleti • " + worlds[index]!.name);
  if (stop) hint.hidden = true;
  if (!stop) {
    audio.narrate("near");
    showHint("");
  } else if (!trip.found.has(stop.item)) activate();
}

element("start").onclick = start;
element("start").focus();
element("pause").onclick = pause;
element("resume").onclick = resume;
element("restart").onclick = () => location.reload();
element("leave").onclick = () => {
  resume();
  depart();
};
takeoff.onclick = depart;
action.onclick = activate;
fact.onclick = () => {
  if (current) explain(current);
};
window.addEventListener("blur", resetPad);
function background() {
  if (play.hidden) return;
  if (transition) {
    element("fade").classList.remove("active");
    transition = 0;
  }
  pause();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) background();
});
window.addEventListener("pagehide", background);

function drawMarkers() {
  const w = document.documentElement.clientWidth,
    h = document.documentElement.clientHeight;
  const rows = [0, 0];
  for (const [i, button] of markers.entries()) {
    const cue = view.cues[i]!;
    button.hidden = near === i;
    if (button.hidden) continue;
    let x = (w * (1 + cue.x)) / 2,
      y = (h * (1 - cue.y)) / 2;
    const edge = cue.edge || x < 53 || x > w - 53 || y < 76 || y > h - 75 || (!fact.hidden && y < 140);
    button.classList.toggle("edge", edge);
    button.classList.toggle("selected", trip.target === i);
    if (edge) {
      const side = x < w / 2 ? 0 : 1;
      x = side ? w - 37 : 37;
      y = Math.max(h * 0.29, 70) + rows[side]! * 46;
      rows[side]!++;
    }
    const transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px) translate(-50%,-50%)";
    if (button.style.transform !== transform) button.style.transform = transform;
  }
}

let resized = true;
view.stage.onResize(() => {
  resized = true;
});
view.stage.start(
  (dt) => {
    if (!menu.hidden || document.hidden) return;
    if (transition) {
      const was = transition;
      transition = Math.max(0, transition - dt * 1.35);
      if (was > 0.5 && transition <= 0.5) {
        if (trip.world) trip.launch();
        else trip.land();
        proximity(-1);
        updateLabels();
        element("fade").classList.remove("active");
        if (trip.world) {
          audio.narrate("land");
          showHint("Provozaj se do zvijezda!");
        }
      }
    } else if (playing()) {
      const turn = steer || keyboard.axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]);
      const gas = thrust || keyboard.axis(["ArrowDown", "KeyS"], ["ArrowUp", "KeyW"]);
      const altitude = rise || keyboard.axis(["KeyQ"], ["KeyE"]);
      trip.move(dt, gas, turn, altitude);
      audio.motor(trip.speed, !!trip.world);
      const index = trip.near;
      if (near !== index) proximity(index);
      if (messageTime > 0 && (messageTime -= dt) <= 0) {
        if (current && trip.found.size === 9 && !celebrated) {
          celebrated = true;
          audio.narrate("done");
          showHint("Bravo! Sve smo otkrili!", 4);
        } else showHint("");
      }
    }
    view.frame(dt, transition);
    if (!play.hidden) drawMarkers();
  },
  () => {
    if ((menu.hidden || resized) && !document.hidden) {
      if (resized && !menu.hidden) view.frame(0);
      view.stage.renderer.render(view.stage.scene, view.stage.camera);
      resized = false;
    }
  },
);
