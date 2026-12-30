import { names } from "#shared/ui/animals";
import { icon } from "#shared/ui/icons";
import { setupPlay } from "#shared/ui/play";
import musicUrl from "../assets/kuhinja.mp3";
import { bell, customer, ingredient, plate, shelf, star } from "./art";
import { describe, newOrders, remaining, type Topping } from "./orders";
import "./kitchen.css";

const { speak, cue, playTone } = setupPlay(musicUrl);
const guest = document.querySelector<HTMLElement>("#guest")!;
const order = document.querySelector<HTMLButtonElement>("#order")!;
const dish = document.querySelector<HTMLElement>("#dish")!;
const tray = document.querySelector<HTMLElement>("#tray")!;
const stars = document.querySelector<HTMLElement>("#stars")!;
document.querySelector("header a")!.innerHTML = icon("home");
document.querySelector("#shelf")!.innerHTML = shelf;

let orders = newOrders();
let round = 0;
let placed: Topping[] = [];
let served = false;

function progress(count: number) {
  stars.innerHTML = orders.map((_, i) => `<span class="${i < count ? "won" : ""}">${star}</span>`).join("");
  stars.setAttribute("aria-label", `Posluženo ${count} od ${orders.length}`);
}

function showOrder() {
  const { request } = orders[round]!;
  const missing = remaining(orders[round]!, placed);
  const title = missing.length ? describe(missing) : "Pozvoni!";
  const checked = placed.slice();
  const pieces = request.map((food) => {
    const i = checked.indexOf(food);
    if (i >= 0) checked.splice(i, 1);
    return `<span class="${i >= 0 ? "done" : ""}">${ingredient(food)}</span>`;
  });
  order.innerHTML = `<div>${pieces.join("")}</div>${title}`;
  order.setAttribute("aria-label", `Ponovi narudžbu. ${title}`);
  order.onclick = () => {
    cue("tap");
    speak(title);
  };
  return title;
}

function showButton(symbol: string, label: string, action: () => void) {
  tray.innerHTML = `<button class="action">${symbol}${label}</button>`;
  const button = tray.querySelector("button")!;
  button.onclick = action;
  button.focus({ preventScroll: true });
}

function serve() {
  if (served) return;
  served = true;
  progress(round + 1);
  playTone(1260, 1255, 0.68);
  playTone(1910, 1900, 0.52, 0.03);
  const final = round === orders.length - 1;
  const title = final ? "Svi su siti!" : "Mljac! Hvala!";
  speak(title);
  order.innerHTML = `<div>${`<span>${star}</span>`.repeat(final ? 3 : 1)}</div>${title}`;
  order.setAttribute("aria-label", title);
  order.onclick = () => speak(title);
  document.body.classList.add("served");
  if (final) cue("win");
  showButton(icon(final ? "reset" : "next"), final ? "Igraj opet" : "Sljedeći gost", () => {
    if (final) {
      round = 0;
      orders = newOrders();
    } else round++;
    start();
    speak(describe(orders[round]!.request));
  });
}

function add(food: Topping, button: HTMLButtonElement) {
  const current = orders[round]!;
  if (served) return;
  const missing = remaining(current, placed);
  if (!missing.includes(food)) {
    cue("retry");
    speak(describe(missing));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      button.animate([{ transform: "rotate(-8deg)" }, { transform: "rotate(8deg)" }, { transform: "rotate(0)" }], { duration: 210 });
    }
    return;
  }
  const n = placed.length;
  const angle = (n * 2 * Math.PI) / current.request.length - Math.PI / 2 + (current.request.length === 2 ? Math.PI / 2 : 0);
  const piece = document.createElement("span");
  piece.innerHTML = ingredient(food);
  piece.style.left = 50 + 17 * Math.cos(angle) + "%";
  piece.style.top = 50 + 17 * Math.sin(angle) + "%";
  dish.append(piece);
  placed.push(food);
  const title = showOrder();
  if (placed.length === current.request.length) {
    cue("good");
    showButton(bell, "Posluži", serve);
  } else cue("tap");
  speak(title);
}

function start() {
  served = false;
  placed = [];
  document.body.classList.remove("served");
  progress(round);
  guest.innerHTML = customer(round);
  guest.setAttribute("aria-label", names[round]!);
  const current = orders[round]!;
  showOrder();
  dish.innerHTML = plate(current.pizza);
  dish.setAttribute("aria-label", current.pizza ? "Pizza" : "Palačinka");
  tray.replaceChildren();
  for (const food of current.choices) {
    const button = document.createElement("button");
    button.setAttribute("aria-label", food);
    button.innerHTML = ingredient(food);
    button.onclick = () => add(food, button);
    tray.append(button);
  }
  tray.querySelector("button")!.focus({ preventScroll: true });
}
start();
