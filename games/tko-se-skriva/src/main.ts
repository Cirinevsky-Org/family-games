import { setupPlay } from "#shared/ui/play";
import { icon } from "#shared/ui/icons";
import { bush, portrait } from "./animals";
import { names, newHunt, type Animal } from "./hunt";
import { woods } from "./woods";
import "./forest.css";

const clearing = document.querySelector<HTMLElement>("#clearing")!;
const lamp = document.querySelector<HTMLElement>("#lamp")!;
const listen = document.querySelector<HTMLButtonElement>("#listen")!;
const task = document.querySelector<HTMLElement>("#task")!;
const stars = document.querySelector<HTMLElement>("#stars")!;
const finish = document.querySelector<HTMLElement>("#finish")!;
const again = document.querySelector<HTMLButtonElement>("#again")!;
const { cue, speak, playTone } = setupPlay();
document.querySelector("a")!.innerHTML = icon("home");
again.insertAdjacentHTML("afterbegin", icon("reset"));
document.querySelector("#woods")!.innerHTML = woods;

let rounds = newHunt();
let round = 0;
let found = false;
let lit: HTMLButtonElement | undefined;
let misses = 0;
let touch = false;

function call(animal: Animal) {
  switch (animal) {
    case "owl":
      playTone(507, 466, 0.21);
      playTone(481, 364, 0.54, 0.31);
      break;
    case "fox":
      playTone(660, 431, 0.17, 0, "triangle");
      playTone(810, 347, 0.29, 0.23, "triangle");
      break;
    case "frog":
      for (const delay of [0, 0.36]) {
        playTone(220, 121, 0.18, delay, "triangle");
        playTone(121, 165, 0.15, delay + 0.14, "triangle");
      }
      break;
    case "mouse":
      for (const delay of [0, 0.13, 0.34]) playTone(1320, 1740, 0.1, delay);
      break;
    case "bird":
      for (const delay of [0, 0.28]) {
        playTone(1100, 1920, 0.13, delay);
        playTone(1920, 1000, 0.14, delay + 0.1);
      }
      break;
    case "wolf":
      playTone(291, 587, 0.37);
      playTone(587, 482, 0.76, 0.27);
  }
}

function showProgress(total: number) {
  stars.setAttribute("aria-label", `Pronađeno ${total} od ${rounds.length}`);
  stars.innerHTML = rounds
    .map(
      (_, i) => `<svg viewBox="0 0 42 42" class="${i < total ? "gold" : ""}" aria-hidden="true">
    <path d="M21 4L26 15 38 16 29 25 32 37 21 31 10 37 13 25 4 16 16 15Z" stroke-linejoin="round" stroke-width="4"/></svg>`,
    )
    .join("");
}

function illuminate(spot: HTMLButtonElement | undefined, x: number, y: number) {
  lamp.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
  if (spot === lit) return;
  lit?.classList.remove("lit");
  spot?.classList.add("lit");
  lit = spot;
}

function highlight(spot: HTMLButtonElement) {
  const box = spot.getBoundingClientRect();
  illuminate(spot, box.left + box.width / 2, box.top + box.height * 0.42);
}

function choose(spot: HTMLButtonElement, animal: Animal) {
  if (found) return;
  highlight(spot);
  if (animal !== rounds[round]!.target) {
    call(animal);
    spot.classList.add("tried");
    if (++misses >= 2) clearing.querySelector(".target")!.classList.add("hint");
    return;
  }
  found = true;
  spot.classList.add("found");
  task.textContent = names[animal][0] + "!";
  showProgress(round + 1);
  cue("good");
  speak(task.textContent);
  window.setTimeout(() => {
    round++;
    if (round < rounds.length) beginRound();
    else celebrate();
  }, 1450);
}

function beginRound() {
  const { target, spots } = rounds[round]!;
  found = false;
  misses = 0;
  clearing.replaceChildren();
  clearing.dataset.count = String(spots.length);
  for (const [index, animal] of spots.entries()) {
    const spot = document.createElement("button");
    spot.className = animal === target ? "spot target" : "spot";
    spot.style.setProperty("--index", String(index));
    spot.innerHTML = `<span class="animal">${portrait(animal)}</span>${bush}<span class="eyes"></span>`;
    spot.setAttribute("aria-label", `Grm ${index + 1}, ${names[animal][0]}`);
    spot.onfocus = () => {
      if (!found) highlight(spot);
    };
    spot.onclick = (event) => {
      // Touch releases are handled below. Keep keyboard and assistive clicks, which have no click count.
      if (!touch || event.detail === 0) choose(spot, animal);
    };
    clearing.append(spot);
  }
  document.querySelector("#portrait")!.innerHTML = portrait(target);
  task.textContent = `Pronađi ${names[target][1]}!`;
  listen.setAttribute("aria-label", task.textContent + " Poslušaj.");
  const first = clearing.querySelector("button")!;
  first.focus({ preventScroll: true });
  highlight(first);
  if (round > 0) speak(task.textContent);
}

function celebrate() {
  listen.hidden = clearing.hidden = lamp.hidden = true;
  finish.hidden = false;
  document.querySelector("#friends")!.innerHTML = rounds.map(({ target }) => portrait(target)).join("");
  again.focus();
  cue("win");
  speak("Bravo! Sve životinje su tu!");
}

listen.onclick = () => {
  if (found) return;
  call(rounds[round]!.target);
  speak(task.textContent!);
};

again.onclick = () => {
  rounds = newHunt();
  round = 0;
  finish.hidden = true;
  listen.hidden = clearing.hidden = lamp.hidden = false;
  showProgress(0);
  beginRound();
  speak(task.textContent!);
};

function shine(event: PointerEvent) {
  if (found) return;
  const { clientX: x, clientY: y } = event;
  const spot = document.elementFromPoint(x, y)?.closest<HTMLButtonElement>(".spot");
  illuminate(spot ?? undefined, x, y);
}

clearing.addEventListener("pointermove", shine);
clearing.addEventListener("pointerdown", (event) => {
  if (found) return;
  shine(event);
  // Capture on the clearing so a swipe selects the final bush, never the one under the finger at the start.
  touch = event.pointerType === "touch";
  if (touch) clearing.setPointerCapture(event.pointerId);
});
clearing.addEventListener("pointerup", (event) => {
  if (found || !clearing.hasPointerCapture(event.pointerId)) return;
  shine(event);
  lit?.focus();
  lit?.click();
});
window.addEventListener("resize", () => {
  const spot = lit ?? clearing.querySelector("button");
  if (spot) highlight(spot);
});
showProgress(0);
beginRound();
