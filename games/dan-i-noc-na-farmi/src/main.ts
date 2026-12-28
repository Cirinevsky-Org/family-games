import { shuffled } from "#shared/engine/shuffle";
import { setupPlay } from "#shared/ui/play";
import { icon } from "#shared/ui/icons";
import { animals, Day, meals, type Animal, type Food } from "./day";
import { egg, food, friend, heart, moon, straw } from "./friends";
import { landscape } from "./landscape";
import "./farm.css";

const herd = document.querySelector<HTMLElement>("#animals")!;
const nests = document.querySelector<HTMLElement>("#nests")!;
const tray = document.querySelector<HTMLElement>("#tray")!;
const heading = document.querySelector("h1")!;
document.querySelector("#landscape")!.innerHTML = landscape;
document.querySelector("a")!.innerHTML = icon("home");
const sound = setupPlay();
const names = { cow: "Kravica", hen: "Koka", rabbit: "Zeko", hay: "Sijeno", carrot: "Mrkva", corn: "Kukuruz" };
const prompts = { feed: "Nahrani životinje", eggs: "Skupi jaja", sleep: "Ušuškaj životinje", night: "Laku noć!" };

let day: Day;
let menu: Food[];

function start() {
  day = new Day();
  menu = shuffled(animals.map((animal) => meals[animal]));
  render();
}

function control(parent: HTMLElement, label: string, drawing: string) {
  const button = document.createElement("button");
  button.setAttribute("aria-label", label);
  button.innerHTML = drawing;
  parent.append(button);
  return button;
}

function advance() {
  const changed = document.body.dataset.phase !== day.phase;
  render();
  sound.cue(day.phase === "night" ? "win" : "good");
  if (changed && day.phase === "sleep") sound.speak("Tri jaja! Ušuškaj životinje.");
  else if (changed) sound.speak(prompts[day.phase]);
  else if (day.phase === "eggs") sound.speak(day.collected.size === 1 ? "Jedno jaje" : "Dva jaja");
}

function feed(pick: Animal | Food, button: HTMLButtonElement) {
  const result = day.feed(pick);
  if (!result) return;
  if (result === "good") {
    advance();
    return;
  }
  for (const item of document.querySelectorAll("main [aria-pressed]"))
    item.setAttribute("aria-pressed", String(item === button && !!day.choice));
  if (result === "retry") {
    sound.cue("retry");
    sound.speak("Pokušaj ponovno");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      button.animate([{ translate: "0" }, { translate: "-6px" }, { translate: "6px" }, { translate: "0" }], 220);
    return;
  }
  sound.cue("tap");
  if (day.choice) sound.speak(names[pick]);
}

function addFriend(animal: Animal) {
  const hungry = day.phase === "feed" && !day.fed.has(animal);
  const tired = day.phase === "sleep" && !day.asleep.has(animal);
  const bubble = hungry ? food[meals[animal]] : tired ? moon : "";
  let picture = friend(animal, day.asleep.has(animal));
  if (bubble) picture += `<span class="wish">${bubble}</span>`;
  else if (day.phase === "feed") picture += `<span class="happy">${heart}</span>`;
  else if (day.asleep.has(animal)) picture += '<span class="snore">Z z z</span>';
  const label = hungry ? `${names[animal]} · ${names[meals[animal]]}` : names[animal];
  const button = control(herd, label, picture);
  button.disabled = !hungry && !tired;
  if (hungry) button.setAttribute("aria-pressed", "false");
  button.onclick = () => {
    if (hungry) feed(animal, button);
    else if (day.tuckIn(animal)) advance();
  };
}

function addMeal(item: Food) {
  const button = control(tray, names[item], food[item]);
  button.disabled = animals.some((animal) => day.fed.has(animal) && meals[animal] === item);
  button.setAttribute("aria-pressed", "false");
  button.onclick = () => feed(item, button);
}

function addNests() {
  for (const [index] of animals.entries()) {
    const taken = day.collected.has(index);
    const button = control(nests, `Jaje ${index + 1}`, (taken ? "" : egg) + straw);
    button.disabled = taken;
    button.onclick = () => {
      if (day.collect(index)) advance();
    };
  }
  tray.innerHTML = `<div class="basket">${egg.repeat(day.collected.size)}</div>`;
}

function render() {
  document.body.dataset.phase = day.phase;
  document.body.style.setProperty("--dark", String(day.phase === "sleep" || day.phase === "night" ? 0.2 + day.asleep.size * 0.11 : 0));
  heading.textContent = prompts[day.phase];
  herd.replaceChildren();
  tray.replaceChildren();
  nests.replaceChildren();
  animals.forEach(addFriend);
  if (day.phase === "feed") menu.forEach(addMeal);
  if (day.phase === "eggs") addNests();
  if (day.phase === "night") {
    const again = control(tray, "Novi dan", icon("reset") + "Novi dan");
    again.onclick = () => {
      start();
      sound.cue("tap");
      sound.speak(prompts.feed);
    };
  }
  document.querySelector<HTMLButtonElement>("main button:enabled")?.focus({ preventScroll: true });
}

start();
