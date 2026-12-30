import { createKeyboard } from "#shared/input/keyboard";
import { icon } from "#shared/ui/icons";
import { atlasPin, globe, illustration, rocket, star, tick } from "./art";
import { aimAxis, controlMode, remoteFlightAxis, TouchSteering, WheelLift } from "./controls";
import { discovery } from "./discovery";
import { destinations, earth, geography, markerCount, Expedition, total, worlds } from "./expedition";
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
  hint = element("hint");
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
let touchWorld: typeof trip.world;
stick.hidden = mode !== "desktop";
let near = -1;
let steer = 0,
  thrust = 0,
  rise = 0;
let messageTime = 0;
let celebrated = false;
let transition = 0;
let stickPointer: number | undefined;
let remotePointer: number | undefined;

function playing() {
  return !play.hidden && !transition && !story.open;
}

window.addEventListener("keydown", (event) => {
  const pauseKey = keyboard.wasPressed("Escape") || keyboard.wasPressed("KeyP");
  const enter = keyboard.wasPressed("Enter");
  const ok = keyboard.wasPressed("Space") || enter;
  const launch = keyboard.wasPressed("KeyR");
  const dx = Number(keyboard.wasPressed("ArrowRight")) - Number(keyboard.wasPressed("ArrowLeft"));
  const dy = Number(keyboard.wasPressed("ArrowDown")) - Number(keyboard.wasPressed("ArrowUp"));
  if (pauseKey && story.album.open) story.album.hide();
  else if (pauseKey && !menu.hidden) resume();
  else if (story.open && menu.hidden) {
    if (pauseKey) pause();
    else if ((dx || dy) && story.steer(dx, dy)) event.preventDefault();
    else if (ok && story.charge()) event.preventDefault();
    else if (launch) {
      finishStory();
      depart();
    }
  } else if (playing()) {
    if (pauseKey || ok || launch || ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].some(keyboard.isDown)) event.preventDefault();
    if (pauseKey) pause();
    else if (ok) {
      if (near >= 0 && !trip.world) activate();
      else pause();
    } else if (launch && trip.world) depart();
  } else if (transition) event.preventDefault();
});

const audio = sound();
const story = discovery(play, audio, finishStory);
window.addEventListener("keyup", () => {
  if (!keyboard.isDown("Enter") && !keyboard.isDown("Space")) story.release();
});
function finishStory() {
  if (!story.open) return;
  story.close();
  if (trip.found.size === total && !celebrated) {
    celebrated = true;
    audio.narrate("done");
    showHint("Bravo! Sve smo otkrili!", 4);
  }
}
document.querySelector("header a")!.innerHTML = icon("home");
element("pause").innerHTML = icon("pause");
element("start").insertAdjacentHTML("afterbegin", icon("play"));
element("resume").insertAdjacentHTML("afterbegin", icon("play"));
element("restart").insertAdjacentHTML("afterbegin", icon("reset"));
takeoff.innerHTML = rocket;
const canvas = view.stage.renderer.domElement;
function beginTouch(e: PointerEvent, destination: number) {
  if (!e.isPrimary || touch) return;
  touchWorld = trip.world;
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
  const horizontal = (2 * e.clientX) / innerWidth - 1;
  const deflection = aimAxis(horizontal);
  steer = trip.flying || trip.world?.orbit ? remoteFlightAxis(horizontal) : deflection;
  thrust = 1 - 0.6 * Math.abs(deflection);
  rise = trip.flying ? remoteFlightAxis(1 - (2 * e.clientY) / innerHeight) : 0;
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
  if (touchWorld === trip.world && !gesture.isSteering(e.timeStamp) && gesture.destination >= 0) select(gesture.destination);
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
    if (!playing() || !trip.flying || e.ctrlKey || !e.deltaY) return;
    e.preventDefault();
    wheel.scroll(e.deltaY);
  },
  { passive: false },
);
const markers = Array.from({ length: markerCount }, (_, i) => {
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
  lift.hidden = !trip.flying || mode !== "desktop";
  play.classList.toggle("globe", world === earth);
  markers.forEach((button, i) => {
    if (i >= (world?.stops.length ?? worlds.length)) {
      button.hidden = true;
      return;
    }
    const choice = world ? world.stops[i]! : worlds[i]!;
    const site = "item" in choice;
    const found = site ? trip.found.has(choice.item) : choice.stops.every((stop) => trip.found.has(stop.item));
    button.className = site ? "site" : "planet";
    button.innerHTML = (found ? tick : site ? star : "") + "<span>" + choice.name + "</span>";
    button.setAttribute("aria-label", choice.name);
    if (!site) button.style.setProperty("--color", choice.color);
  });
}

function showHint(message: string, duration = 6) {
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
  story.pause(false);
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
  story.pause(true);
  play.hidden = element("pause").hidden = progress.hidden = true;
  menu.hidden = false;
  element("leave").hidden = !trip.world;
  element("leave").textContent = trip.world?.orbit ? "Natrag u svemir" : "Poleti";
  menu.querySelector("h2")!.textContent = trip.world?.name ?? "Sunčev sustav";
  const choices = element("choices");
  choices.replaceChildren();
  choices.classList.toggle("system", !trip.world);
  choices.classList.toggle("atlas", trip.world === earth);
  const world = trip.world;
  (world?.stops ?? destinations).forEach((choice, index) => {
    const i = "item" in choice ? index : worlds.indexOf(choice);
    const button = document.createElement("button");
    const complete = "item" in choice ? trip.found.has(choice.item) : choice.stops.every((stop) => trip.found.has(stop.item));
    const place = world === earth ? geography[index] : undefined;
    const art = place ? atlasPin(place.latitude, place.longitude) : "item" in choice ? illustration(choice.item) : globe(choice);
    button.innerHTML = art + "<span>" + choice.name + "</span>" + (complete ? tick : "");
    button.onclick = () => {
      finishStory();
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
  if (!playing() || !trip.world) return;
  if (trip.world === earth) {
    trip.climbToSpace();
    resetPad();
    audio.launch();
    showHint("");
  } else switchScene();
}

function enterEarth() {
  trip.land();
  wheel.reset();
  proximity(-1);
  updateLabels();
  audio.cue("good");
  showHint(
    mode === "touch" ? "Povuci gore za uspon · Dodirni zvijezdu za let" : "Leti iznad kontinenata · Podigni se za povratak u svemir",
  );
}

function activate() {
  if (!playing() || near < 0) return;
  if (!trip.world) {
    if (worlds[near] === earth) enterEarth();
    else switchScene();
    return;
  }
  const count = trip.found.size;
  const stop = trip.discover();
  if (!stop) return;
  if (count !== trip.found.size) audio.cue(trip.world.stops.every((s) => trip.found.has(s.item)) ? "win" : "good");
  resetPad();
  showHint("");
  audio.motor(0, false);
  story.show(stop);
  updateLabels();
}

function proximity(index: number) {
  near = index;
  action.hidden = index < 0;
  if (index < 0) return;
  if (trip.world) {
    const stop = trip.world.stops[index]!;
    action.innerHTML = illustration(stop.item) + stop.name;
    action.setAttribute("aria-label", stop.name);
    hint.hidden = true;
    if (!trip.found.has(stop.item) || trip.target === index) activate();
    return;
  }
  const body = worlds[index]!;
  const label = (body.orbit ? "Istraži" : "Sleti") + " · " + body.name;
  action.innerHTML = icon("trail") + label;
  action.setAttribute("aria-label", label);
  if (body.orbit) audio.cue("good");
  else audio.narrate("near");
  showHint("");
}

element("start").onclick = start;
element("start").focus();
element("pause").onclick = pause;
progress.onclick = pause;
element("resume").onclick = resume;
element("restart").onclick = () => location.reload();
element("leave").onclick = () => {
  finishStory();
  resume();
  depart();
};
takeoff.onclick = depart;
action.onclick = activate;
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
  const onEarth = trip.world === earth;
  const bottom = h - (onEarth && mode !== "desktop" ? 94 : Math.max(146, Math.min(w, h) * 0.26));
  const gap = onEarth ? 168 : Math.max(trip.world ? 112 : 86, Math.min(w, h) * 0.15);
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
    if (near === i || (cue.occluded && trip.target !== i)) {
      button.hidden = true;
      continue;
    }
    let x = (w * (1 + cue.x)) / 2,
      y = (h * (1 - cue.y)) / 2;
    if (trip.world?.orbit && !onEarth && Math.abs(x - w / 2) < w * 0.1) y = Math.min(y, h * 0.28);
    const margin = onEarth ? 90 : 65;
    if (onEarth && Math.abs(x - w / 2) < Math.min(w, h) * 0.16 + 72 && Math.abs(y - h * 0.62) < h * 0.2) {
      y = h * 0.35;
    }
    const edge = cue.occluded || cue.edge || x < margin || x > w - margin || y < top || y > bottom || overlaps(x, y);
    if (edge) {
      if (trip.flying && trip.target !== i) {
        button.hidden = true;
        continue;
      }
      const inset = onEarth ? 71 : 49;
      x = x < w / 2 ? inset : w - inset;
      y = top;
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
    if (story.open) return story.frame(dt);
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
      const before = trip.world;
      if (touch?.isSteering(performance.now())) {
        const { turn, vertical } = touch;
        const gas = touch.thrust(!trip.flying);
        const lift = !trip.flying ? 0 : vertical || (!trip.world && Math.abs(turn) < 0.08 ? trip.approachLift() : 0);
        guide.point(turn, trip.flying ? vertical : gas);
        trip.move(dt, gas, turn, lift);
      } else {
        const turn = steer || keyboard.axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]);
        const gas = thrust || keyboard.axis(["ArrowDown", "KeyS"], ["ArrowUp", "KeyW"]);
        const altitude = !trip.flying ? 0 : wheel.step(dt) || rise || keyboard.axis(["KeyQ"], ["KeyE"]);
        trip.move(dt, gas, turn, altitude);
      }
      if (before === earth && !trip.world) {
        proximity(-1);
        updateLabels();
        showHint("Ponovno smo u svemiru!", 2);
      } else if (!before && trip.enteringEarth) {
        enterEarth();
      }
      audio.motor(trip.speed / trip.speedLimit, !trip.flying);
      const index = trip.near;
      const active = trip.target !== undefined && trip.target !== index ? -1 : index;
      if (near !== active) proximity(active);
      if (messageTime > 0 && (messageTime -= dt) <= 0) showHint("");
    }
    view.frame(dt, transition);
    if (!play.hidden) drawMarkers();
  },
  () => {
    if (((menu.hidden && !story.open) || resized) && !document.hidden) {
      if (resized && (!menu.hidden || story.open)) view.frame(0);
      view.stage.renderer.render(view.stage.scene, view.stage.camera);
      resized = false;
    }
  },
);
