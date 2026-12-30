import { icon } from "#shared/ui/icons";
import { star } from "./art";
import { worlds, total, type Item } from "./expedition";
import { games } from "./games";
import { craterPhoto, type Mark } from "./craterArt";
import { symbol } from "./sceneArt";
import { moon } from "./surfaceScenes";

export type Move = [index: number, strength: number];
interface Memory {
  item: Item;
  moves?: Move[];
  marks?: Mark[];
}

const key = "family-games.mali-istrazivaci.album.v1";
const stops = worlds.flatMap((world) => world.stops.map((stop) => ({ ...stop, world: world.name })));
const limit = 64;

function readAlbum(): Memory[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.slice(-total).filter((entry) => stops.some((stop) => stop.item === entry?.item));
  } catch {
    return [];
  }
}

// Replaying a short list of choices preserves a child's own drawing without saving images or markup.
function picture({ item, moves, marks }: Memory) {
  if (item === "crater") {
    if (Array.isArray(marks)) return craterPhoto(marks);
    // Albums from the two-stone activity stored the first size and two site indices.
    if (!Array.isArray(moves) || moves.length !== 3 || !moves.every((move) => Array.isArray(move) && Number.isInteger(move[0]))) return;
    const [large, first, second] = moves.map((move) => move[0]);
    const sites = [64, 180, 296];
    const a = sites[first!],
      b = sites.filter((x) => x !== a)[second!];
    if (a && b) return moon() + symbol("crater", a, 156, large ? 108 : 58) + symbol("crater", b, 156, large ? 58 : 108);
    return;
  }
  if (item === "dawn" || !Array.isArray(moves) || moves.length > limit) return;
  const game = games[item]();
  let round = game.round();
  for (const move of moves) {
    if (!Array.isArray(move)) return;
    const [index, strength] = move;
    if (round.done || !Number.isInteger(index) || !round.choices[index] || !Number.isFinite(strength) || strength < 0 || strength > 1)
      return;
    game.choose(index, strength);
    round = game.round();
  }
  return round.done ? round.art : undefined;
}

export function album(illustrate: (item: Item) => string, stillTime: (item: Item) => number) {
  const entries = readAlbum();
  const openButton = document.querySelector<HTMLButtonElement>("#open-album")!;
  const menu = document.querySelector<HTMLElement>("#menu")!;
  const book = document.querySelector<HTMLElement>("#album")!;
  const image = book.querySelector<SVGSVGElement>("#photo")!;
  const title = book.querySelector("h2")!;
  const fact = book.querySelector("p")!;
  const counter = book.querySelector("strong")!;
  const [back, close, next] = book.querySelectorAll("button");
  let page = 0;
  function refresh() {
    openButton.hidden = !entries.length;
    openButton.textContent = "Album · " + entries.length;
  }
  function record(item: Item, moves?: Move[], marks?: Mark[]) {
    const old = entries.findIndex((entry) => entry.item === item);
    if (old >= 0) {
      if (!moves && !marks) return;
      entries.splice(old, 1);
    }
    entries.push({ item, moves: moves && moves.length <= limit ? moves : undefined, marks });
    refresh();
    try {
      localStorage.setItem(key, JSON.stringify(entries));
    } catch {
      /* Keep this trip in memory when storage is disabled. */
    }
  }
  function turn(delta: number) {
    page = (page + delta + entries.length) % entries.length;
    const entry = entries[page]!;
    const stop = stops.find((stop) => stop.item === entry.item)!;
    title.innerHTML = (entry.moves || entry.marks ? star : "") + stop.name;
    fact.textContent = stop.fact;
    counter.textContent = stop.world + " · " + (page + 1) + " / " + entries.length;
    const result = picture(entry);
    const art = result ?? illustrate(stop.item);
    image.innerHTML = art.replaceAll('id="', 'id="album-').replaceAll("url(#", "url(#album-").replaceAll('href="#', 'href="#album-');
    image.pauseAnimations();
    image.setCurrentTime(result ? 3.6 : stillTime(entry.item));
  }
  function hide() {
    menu.classList.remove("reading");
    book.hidden = true;
    image.replaceChildren();
    openButton.focus();
  }
  openButton.onclick = () => {
    menu.classList.add("reading");
    book.hidden = false;
    page = entries.length - 1;
    back!.hidden = next!.hidden = entries.length === 1;
    turn(0);
    close!.focus();
  };
  back!.innerHTML = icon("back");
  next!.innerHTML = icon("next");
  back!.onclick = () => turn(-1);
  next!.onclick = () => turn(1);
  close!.onclick = hide;
  refresh();
  return {
    record,
    hide,
    get open() {
      return !book.hidden;
    },
  };
}
