import { createKeyboard } from "#shared/input/keyboard";
import { icon } from "#shared/ui/icons";
import { globe, illustration, rocket, star, tick } from "./art";
import { aimAxis, controlMode, TouchSteering, WheelLift } from "./controls";
import { destinations, Expedition, total, worlds, type Stop } from "./expedition";
import { gestureGuide } from "./gesture";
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
const mode = controlMode(navigator.userAgent, matchMedia("(pointer: coarse)").matches);
const wheel = new WheelLift();
const guide = gestureGuide(element("gesture"));
let touch: TouchSteering | undefined;
stick.hidden = mode !== "desktop";
let near = -1;
let steer = 0,
  thrust = 0,
  rise = 0;
let messageTime = 0;
let current: Stop | undefined;
let celebrated = false;
let transition = 0;
let stickPointer: number | undefined;
let remotePointer: number | undefined;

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
const canvas = view.stage.renderer.domElement;
function beginTouch(e: PointerEvent, destination: number) {
  if (!e.isPrimary || touch) return;
  touch = new TouchSteering(e, destination, Math.min(innerWidth, innerHeight));
  canvas.setPointerCapture(e.pointerId);
  guide.touch(e.clientX, e.clientY);
}
function endTouch() {
  touch = undefined;
  guide.hide();
}
function aimRemote(e: PointerEvent) {
  if (remotePointer !== e.pointerId) return;
  steer = aimAxis((2 * e.clientX) / innerWidth - 1);
  thrust = 1 - 0.6 * Math.abs(steer);
  rise = trip.world ? 0 : aimAxis(1 - (2 * e.clientY) / innerHeight);
}
canvas.onpointerdown = (e) => {
  if (!playing() || e.button !== 0) return;
  const planet = trip.world ? -1 : view.hit(e.clientX, e.clientY);
  if (mode === "touch") beginTouch(e, planet);
  else if (planet !== -1) select(planet);
  else if (mode === "remote") {
    remotePointer = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    aimRemote(e);
  }
};
canvas.onpointermove = (e) => {
  if (touch?.pointer === e.pointerId) touch.drag(e.clientX, e.clientY);
  else aimRemote(e);
};
canvas.onpointerup = (e) => {
  if (touch?.pointer !== e.pointerId) return;
  const gesture = touch;
  endTouch();
  if (!gesture.isSteering(e.timeStamp) && gesture.destination >= 0) select(gesture.destination);
};
canvas.onlostpointercapture = (e) => {
  if (touch?.pointer === e.pointerId) endTouch();
  if (remotePointer !== e.pointerId) return;
  remotePointer = undefined;
  steer = thrust = rise = 0;
};
window.addEventListener(
  "wheel",
  (e) => {
    if (!playing() || trip.world || e.ctrlKey || !e.deltaY) return;
    e.preventDefault();
    wheel.scroll(e.deltaY);
  },
  { passive: false },
);
const markers = worlds.map((_, i) => {
  const button = document.createElement("button");
  button.onpointerdown = (e) => {
    if (mode === "touch" && playing() && e.button === 0) beginTouch(e, i);
  };
  button.onclick = () => select(i);
  element("markers").append(button);
  return button;
});

function resetPad() {
  endTouch();
  steer = thrust = rise = 0;
  stickPointer = remotePointer = undefined;
  wheel.reset();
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
  if (e.pointerId !== stickPointer) return;
  steer = thrust = 0;
  stickPointer = undefined;
  knob.style.translate = "0 0";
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
  progress.innerHTML = (world?.name ?? "Svemir") + " " + star + count + "/" + (world?.stops.length ?? total) + " ▾";
  progress.setAttribute("aria-label", (world?.name ?? "Svemir") + " · Odaberi odredište");
  takeoff.setAttribute("aria-label", world?.orbit ? "Natrag u svemir" : "Poleti");
  takeoff.hidden = !world;
  const touchFlight = mode === "touch" && !world;
  play.classList.toggle("touch-flight", touchFlight);
  play.classList.toggle("touch-surface", mode === "touch" && !!world);
  lift.hidden = !!world || mode !== "desktop";
  markers.forEach((button, i) => {
    if (world && i >= world.stops.length) {
      button.hidden = true;
      return;
    }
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
  if (current) audio.dismiss(current.item);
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
  const hints = {
    remote: "Drži OK na nebu i usmjeri daljinski · Kotačić za visinu · Klikni na planet",
    touch: "Drži za let · Povuci za smjer i visinu · Dodirni planet za automatski let",
    desktop: "Strelice za let · Kotačić ili Q i E za visinu · OK za odredišta",
  };
  showHint(hints[mode], mode === "remote" ? 10 : 6);
  if (mode === "touch") guide.demo("rocket");
}

function pause() {
  if (play.hidden) return;
  resetPad();
  audio.pause(true);
  play.hidden = element("pause").hidden = progress.hidden = true;
  menu.hidden = false;
  element("leave").hidden = !trip.world;
  element("leave").textContent = trip.world?.orbit ? "Natrag u svemir" : "Poleti";
  menu.querySelector("h2")!.textContent = trip.world?.name ?? "Sunčev sustav";
  const choices = element("choices");
  choices.replaceChildren();
  choices.classList.toggle("system", !trip.world);
  const world = trip.world;
  (world?.stops ?? destinations).forEach((choice, index) => {
    const i = "item" in choice ? index : worlds.indexOf(choice);
    const button = document.createElement("button");
    const complete = "item" in choice ? trip.found.has(choice.item) : choice.stops.every((stop) => trip.found.has(stop.item));
    button.innerHTML =
      ("item" in choice ? illustration(choice.item) : globe(choice)) + "<span>" + choice.name + "</span>" + (complete ? tick : "");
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
  wheel.reset();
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
  fact.innerHTML = illustration(stop.item) + "<span>" + stop.fact + "</span>" + icon("sound");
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
  const body = worlds[index]!;
  const label = (body.orbit ? "Istraži" : "Sleti") + " · " + body.name;
  action.innerHTML = stop ? illustration(stop.item) + stop.name : icon("trail") + label;
  action.setAttribute("aria-label", stop?.name ?? label);
  if (stop) hint.hidden = true;
  if (!stop) {
    if (body.orbit) audio.cue("good");
    else audio.narrate("near");
    showHint("");
  } else if (!trip.found.has(stop.item)) activate();
}

element("start").onclick = start;
element("start").focus();
element("pause").onclick = pause;
progress.onclick = pause;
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

const occupied = markers.map(() => ({ x: 0, y: 0 }));
function drawMarkers() {
  const w = document.documentElement.clientWidth,
    h = document.documentElement.clientHeight;
  const top = w <= h ? 137 : Math.max(86, h * 0.13);
  const bottom = h - Math.max(146, Math.min(w, h) * 0.26);
  const gap = Math.max(trip.world ? 112 : 86, Math.min(w, h) * 0.15);
  function overlaps(x: number, y: number) {
    for (let j = 0; j < placed; j++) {
      const other = occupied[j]!;
      if (Math.abs(x - other.x) < gap && Math.abs(y - other.y) < Math.max(46, h * 0.057)) return true;
    }
    return false;
  }
  const count = trip.world?.stops.length ?? worlds.length;
  let placed = 0;
  for (let n = 0; n < count; n++) {
    const i = trip.target === undefined ? n : (n + trip.target) % count;
    const button = markers[i]!;
    const cue = view.cues[i]!;
    if (near === i) {
      button.hidden = true;
      continue;
    }
    let x = (w * (1 + cue.x)) / 2,
      y = (h * (1 - cue.y)) / 2;
    if (trip.world?.orbit && Math.abs(x - w / 2) < w * 0.1) y = Math.min(y, h * 0.28);
    const edge = cue.edge || x < 65 || x > w - 65 || y < top || y > bottom || (!fact.hidden && y < top + 100) || overlaps(x, y);
    if (edge) {
      if (!trip.world && trip.target !== i) {
        button.hidden = true;
        continue;
      }
      x = x < w / 2 ? 49 : w - 49;
      y = top + (w <= h && !fact.hidden ? 120 : 0);
      while (overlaps(x, y) && y <= bottom) y += Math.max(48, h * 0.06);
      if (y > bottom) {
        button.hidden = true;
        continue;
      }
    }
    button.hidden = false;
    button.classList.toggle("edge", edge);
    button.classList.toggle("selected", trip.target === i);
    occupied[placed]!.x = x;
    occupied[placed++]!.y = y;
    const transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px) translate(-50%,-50%)";
    if (button.style.transform !== transform) button.style.transform = transform;
  }
}

let resized = true;
view.stage.onResize(() => {
  endTouch();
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
          if (!trip.world.orbit) audio.narrate("land");
          if (mode === "touch") showHint("Drži prst i kreni. Povuci dolje za vožnju unatrag.");
          else showHint(trip.world.orbit ? "Leti iznad površine i pronađi zvijezde!" : "Provozaj se do zvijezda!");
        }
      }
      if (!transition && mode === "touch" && trip.world && !trip.world.orbit) guide.demo("rover");
    } else if (playing()) {
      if (touch?.isSteering(performance.now())) {
        const { turn, vertical } = touch;
        const gas = touch.thrust(!!trip.world);
        const lift = trip.world ? 0 : vertical || (Math.abs(turn) < 0.08 ? trip.approachLift() : 0);
        guide.point(turn, trip.world ? gas : vertical);
        trip.move(dt, gas, turn, lift);
      } else {
        const turn = steer || keyboard.axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]);
        const gas = thrust || keyboard.axis(["ArrowDown", "KeyS"], ["ArrowUp", "KeyW"]);
        const altitude = trip.world ? 0 : wheel.step(dt) || rise || keyboard.axis(["KeyQ"], ["KeyE"]);
        trip.move(dt, gas, turn, altitude);
      }
      audio.motor(trip.speed, !!trip.world);
      const index = trip.near;
      const active = trip.target !== undefined && trip.target !== index ? -1 : index;
      if (near !== active) proximity(active);
      if (messageTime > 0 && (messageTime -= dt) <= 0) {
        if (current && audio.speaking(current.item)) messageTime = 0.5;
        else if (current && trip.found.size === total && !celebrated) {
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
