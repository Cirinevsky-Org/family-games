import type { Mystery } from "./case";
import { button, cue, describe, itemNames, panel, portrait, retry, scene, sprite, type Finish } from "./ui";

// Coordinates are relative to the 16:9 room illustration.
const points = [
  [12, 25, "Knjige"],
  [31, 23, "Sova"],
  [61, 23, "Mjesec"],
  [87, 21, "Svijeće"],
  [12, 42, "Bočica"],
  [48, 53, "Mrvice"],
  [69, 54, "Svjećica"],
  [82, 45, "Mačak"],
  [11, 72, "Kovčeg"],
  [36, 85, "Tepih"],
  [63, 86, "Tepih"],
  [88, 72, "Fotelja"],
] as const;

export function search(mystery: Mystery, finish: Finish) {
  scene("search", 0, "Pronađi svjetiljkom");
  const loot = mystery.clues[0]!;
  const room = panel("room", '<div id="shade"></div>');
  const tray = panel("find");
  let round = 0,
    misses = 0;
  const spots = points.map(([x, y, name], i) => {
    const coin = i === mystery.targets[2];
    const b = button(room, coin ? itemNames[loot]! : name, coin ? sprite(loot) : "", () => inspect(i), "spot");
    if (coin) {
      b.classList.add(loot === 0 ? "round-button" : "star-button");
      if (name === "Tepih") b.classList.add("on-rug");
    }
    b.style.left = x + "%";
    b.style.top = y + "%";
    const light = () => {
      room.style.setProperty("--lamp-x", x + "%");
      room.style.setProperty("--lamp-y", y + "%");
    };
    b.onfocus = light;
    b.onpointerenter = () => {
      b.focus({ preventScroll: true });
    };
    return b;
  });
  function ask() {
    const target = mystery.targets[round]!;
    const what = target === 1 ? "sovu" : target === 6 ? "svjećicu" : target === 7 ? "mačka" : "gumb";
    tray.innerHTML = (target === 7 ? portrait(0) : sprite(target === 1 ? 13 : target === 6 ? 12 : loot)) + `<b>${round + 1} / 3</b>`;
    describe(
      (round === 0 ? "Torta je nestala! " : "") +
        `Pronađi ${what}.${round === 0 ? " Pomiči svjetlo strelicama i potvrdi tipkom O K." : ""}`,
    );
  }
  function inspect(index: number) {
    const spot = spots[index]!;
    const target = mystery.targets[round]!;
    if (index !== target) {
      retry(spot, "Potraži još malo.");
      if (++misses >= 2) spots[target]!.classList.add("hint");
      return;
    }
    spot.classList.remove("hint");
    spot.classList.add("found");
    misses = 0;
    if (++round === 3) {
      finish(itemNames[loot]!, "Na gumbu je krema od torte. Potražimo još tragova u garderobi!", loot);
      return;
    }
    cue("good");
    ask();
  }
  spots[5]!.focus();
  ask();
}

export function pairs(mystery: Mystery, finish: Finish) {
  scene("pairs", 1, "Spoji iste rukavice");
  const grid = panel("mittens");
  let first: number | undefined;
  let pairs = 0,
    misses = 0;
  const cards = mystery.mittens.map((n, i) => button(grid, itemNames[n]!, sprite(n), () => choose(i), "mitten tile"));
  function choose(i: number) {
    const card = cards[i]!;
    if (card.disabled) return;
    if (first === undefined) {
      first = i;
      card.setAttribute("aria-pressed", "true");
      cue("tap");
      return;
    }
    const old = cards[first]!;
    if (first === i) {
      first = undefined;
      card.setAttribute("aria-pressed", "false");
      cards.forEach((b) => b.classList.remove("hint"));
      return;
    }
    if (mystery.mittens[i] !== mystery.mittens[first]) {
      retry(card, "Ove dvije su različite.");
      if (++misses >= 2) {
        const other = cards.find((_, j) => j !== first && mystery.mittens[j] === mystery.mittens[first!]);
        if (other) other.classList.add("hint");
        else {
          old.setAttribute("aria-pressed", "false");
          first = undefined;
          const pair = mystery.mittens.findIndex((n, j) => !cards[j]!.disabled && n !== mystery.clues[1]);
          cards[pair]!.focus();
          describe("Ta rukavica nema par. Pokušaj s drugom.");
        }
      }
      return;
    }
    first = undefined;
    misses = 0;
    cards.forEach((b) => b.classList.remove("hint"));
    for (const b of [old, card]) {
      b.disabled = true;
      b.setAttribute("aria-pressed", "false");
    }
    if (++pairs === 3) {
      const glove = mystery.clues[1]!;
      finish(itemNames[glove]!, "Ova rukavica nema par! Na njoj je malo kreme. Uđimo u dizalo.", glove);
      return;
    }
    cue("good");
    cards.find((b) => !b.disabled)!.focus();
  }
  cards.find((_, i) => mystery.mittens[i] !== mystery.clues[1])!.focus();
  describe("Odaberi dvije iste rukavice. Koja će ostati bez para?");
}

export function elevator(mystery: Mystery, finish: Finish) {
  scene("math", 2, "Na koji kat idemo?");
  const lift = panel("lift");
  function floor(index: number) {
    const { a, b, choices, sum } = mystery.floors[index]!;
    let misses = 0;
    const lights = (n: number) => `<div class="number">${n}<span>${"<i></i>".repeat(n)}</span></div>`;
    lift.innerHTML = `<div class="dial">${index + 1} / 3</div><div class="sum">${lights(a)}<b>+</b>${lights(b)}<b>=</b><strong>?</strong></div><div class="floors"></div>`;
    const buttons = lift.querySelector<HTMLElement>(".floors")!;
    const answers = choices.map((n) =>
      button(
        buttons,
        "Kat " + n,
        String(n),
        () => {
          if (n !== sum) {
            retry(answers[choices.indexOf(n)]!, "Prebroji sva svjetla.");
            if (++misses >= 2) answers[choices.indexOf(sum)]!.classList.add("hint");
            return;
          }
          if (index === 2) finish("Stigli smo!", "Sova je nacrtala šal koji je vidjela. Otkrijmo njegove boje.", 13);
          else {
            cue("good");
            floor(index + 1);
          }
        },
        "floor",
      ),
    );
    answers[1]!.focus();
    describe(`Koliko je ${a} plus ${b}? Prebroji svjetla i odaberi kat.`);
  }
  floor(0);
}
