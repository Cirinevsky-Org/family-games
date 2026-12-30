import { setupPlay } from "#shared/ui/play";
import { icon } from "#shared/ui/icons";

export const game = document.querySelector<HTMLElement>("#game")!;
export const main = document.querySelector("main")!;
export const book = document.querySelector<HTMLButtonElement>("#book")!;
export const overlay = document.querySelector<HTMLElement>("#overlay")!;
const help = document.querySelector<HTMLButtonElement>("#help")!;
const status = document.querySelector<HTMLElement>("#status")!;
const heading = document.querySelector<HTMLElement>("#heading")!;
const sound = setupPlay();
export const { cue, playTone, speak } = sound;
export const itemNames = [
  "Zlatni gumb",
  "Zvjezdasti gumb",
  "Crveni šal",
  "Plavi šal",
  "Zelena rukavica",
  "Ružičasta rukavica",
  "Žuta rukavica",
  "Ljubičasta rukavica",
  "Crveni duh",
  "Žuti duh",
  "Plavi duh",
  "Zeleni duh",
  "Svjećica",
  "Sova",
  "Detektiv",
  "Torta",
];
export const stepNames = [
  "Salon",
  "Garderoba",
  "Dizalo",
  "Atelje",
  "Izgubljene stvari",
  "Kazalište sjena",
  "Dvorana duhova",
  "Tajni prolaz",
  "Gosti hotela",
];

document.querySelector("#home")!.innerHTML = icon("home");
book.innerHTML = `<svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M5 3h15v18H5Q3 21 3 19V5Q3 3 5 3M7 3V21M10 8H17M10 12H15"/></svg>`;
help.textContent = "?";
let message = "";
let timer = 0;
help.onclick = () => {
  speak(message);
  toast(message, 6000);
};

export function describe(text: string, read = true) {
  message = text;
  if (read) speak(text);
}
export function sprite(n: number) {
  return `<span class="sprite" role="img" aria-label="${itemNames[n]}" style="--col:${n % 4};--row:${Math.floor(n / 4)}"></span>`;
}
export function portrait(id: number) {
  return `<span class="portrait" aria-hidden="true" style="--x:${(id % 2) * 100}%;--y:${Math.floor(id / 2) * 100}%"></span>`;
}
export function button(parent: HTMLElement, label: string, content: string, action: () => void, css = "") {
  const b = document.createElement("button");
  b.className = css;
  b.setAttribute("aria-label", label);
  b.innerHTML = content;
  b.onclick = action;
  parent.append(b);
  return b;
}
export function next(parent: HTMLElement, label: string, action: () => void, symbol: "next" | "play" | "reset" = "next") {
  const b = button(parent, label, icon(symbol) + label, action, "primary");
  b.focus({ preventScroll: true });
  return b;
}
export function toast(text: string, ms = 2000) {
  clearTimeout(timer);
  status.textContent = text;
  timer = window.setTimeout(() => {
    status.textContent = "";
  }, ms);
}
export function retry(node: HTMLElement, text = "Pokušaj još jednom") {
  cue("retry");
  speak(text);
  node.classList.remove("shake");
  void node.offsetWidth;
  node.classList.add("shake");
}
export function scene(name: string, step = -1, title = "") {
  game.dataset.scene = name;
  book.hidden = help.hidden = step < 0;
  heading.innerHTML = step < 0 ? "" : `<small>${step < 8 ? step + 1 + " / 8　" : ""}${stepNames[step]}</small><h2>${title}</h2>`;
  main.replaceChildren();
  toast("");
}
export function panel(id: string, html = "") {
  const item = document.createElement("div");
  item.id = id;
  item.innerHTML = html;
  main.append(item);
  return item;
}

export function sparkles(parent: HTMLElement, count: number) {
  const sky = document.createElement("div");
  sky.className = "sparkles";
  sky.setAttribute("aria-hidden", "true");
  for (let i = 0; i < count; i++) {
    const star = document.createElement("i");
    star.style.left = ((i * 67) % 97) + 1 + "%";
    star.style.top = ((i * 43) % 92) + 4 + "%";
    star.style.animationDelay = -(i * 1.73) + "s";
    sky.append(star);
  }
  parent.append(sky);
}

export function popup(title: string, html: string) {
  game.inert = true;
  overlay.hidden = false;
  overlay.innerHTML = `<div class="paper"><h2 id="dialog-title">${title}</h2>${html}</div>`;
  return overlay.firstElementChild as HTMLElement;
}

export function closePopup() {
  overlay.hidden = true;
  overlay.replaceChildren();
  game.inert = false;
}
export interface Activity {
  pause?: () => void;
  resume?: () => void;
  dispose?: () => void;
}
export type Finish = (title: string, story: string, loot: number) => void;
