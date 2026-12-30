import { createKeyboard } from "#shared/input/keyboard";
import { icon } from "#shared/ui/icons";
import { matches, names, newCase, type Mystery, type RecordOfCase } from "./case";
import { paint } from "./atelier";
import { theater, shelf } from "./memory";
import { elevator, pairs, search } from "./search";
import { memory, passage } from "./tower";
import {
  book,
  button,
  closePopup,
  cue,
  describe,
  itemNames,
  next,
  overlay,
  panel,
  popup,
  portrait,
  retry,
  scene,
  sparkles,
  speak,
  sprite,
  type Activity,
  type Finish,
} from "./ui";
import "./style.css";

const lastKey = "family-games.misterij.last";
let previous: RecordOfCase | undefined;
try {
  const values = (localStorage.getItem(lastKey) ?? "").split(",").map(Number);
  if (values.length === 2) previous = { culprit: values[0]!, code: values[1]! };
} catch {
  /* The in-memory record is enough to vary replays on a TV without storage. */
}

let mystery: Mystery;
let stage = 0;
let activity: Activity | undefined;
let resume: (() => void) | undefined;
const tasks: ((game: Mystery, finish: Finish) => Activity | void)[] = [
  search,
  pairs,
  elevator,
  paint,
  (_, finish) => shelf(finish),
  (_, finish) => theater(finish),
  memory,
  (_, finish) => passage(finish),
];

function home() {
  activity?.dispose?.();
  activity = undefined;
  scene("home");
  const title = panel("cover", "<h1><span>Misterij</span>nestale torte</h1>");
  sparkles(title, 20);
  next(title, "Istraži", start, "play");
}
function start() {
  mystery = newCase(previous);
  previous = { culprit: mystery.culprit, code: mystery.code };
  try {
    localStorage.setItem(lastKey, previous.culprit + "," + previous.code);
  } catch {
    /* Optional on TVs. */
  }
  stage = 0;
  cue("tap");
  const story = "Ja sam duh Bubi. Pomozi mi pronaći tri traga i otkriti tko je odnio rođendansku tortu!";
  const intro = popup("Torta je nestala!", sprite(14) + `<p>${story}</p>`);
  speak(story);
  next(intro, "Kreni", advance);
}

function advance() {
  closePopup();
  activity?.dispose?.();
  activity = undefined;
  if (stage === tasks.length) {
    accuse();
    return;
  }
  activity = tasks[stage]!(mystery, finish) ?? undefined;
}
const finish: Finish = (title, story, loot) => {
  activity?.dispose?.();
  activity = undefined;
  stage++;
  cue("win");
  const content = popup(title, sprite(loot) + `<p>${story}</p>`);
  sparkles(overlay, 18);
  speak(title + " " + story);
  next(content, stage === tasks.length ? "Usporedi" : "Dalje", advance);
};

function collection() {
  return `<div class="evidence">${mystery.clues.map((n, i) => (stage > [0, 1, 3][i]! ? sprite(n) : '<span class="unknown">?</span>')).join("")}</div>`;
}

function notebook() {
  if (!overlay.hidden || book.hidden) return;
  const active = document.activeElement;
  activity?.pause?.();
  const item = popup("Moji tragovi", collection());
  resume = () => {
    resume = undefined;
    closePopup();
    if (active instanceof HTMLElement) active.focus({ preventScroll: true });
    activity?.resume?.();
  };
  next(item, "Nastavi", resume, "play");
  button(
    item,
    "Na početak",
    icon("home") + " Na početak",
    () => {
      resume = undefined;
      closePopup();
      home();
    },
    "replay",
  );
}
book.onclick = notebook;
const keyboard = createKeyboard();
window.addEventListener("keydown", (event) => {
  if (keyboard.wasPressed("Escape") || keyboard.wasPressed("KeyP")) {
    event.preventDefault();
    if (resume) resume();
    else notebook();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) notebook();
});

function accuse() {
  scene("final", 8, "Tko je odnio tortu?");
  const board = panel("deduction", collection() + '<div class="suspects"></div>');
  const row = board.querySelector<HTMLElement>(".suspects")!;
  let misses = 0;
  const cards = mystery.guests.map(({ id, items }, index) => {
    const card = button(
      row,
      names[id] + ", " + items.map((n) => itemNames[n]).join(", "),
      portrait(id) + `<strong>${names[id]}</strong><div class="kit">${items.map(sprite).join("")}</div>`,
      () => {
        if (matches(items, mystery.clues)) {
          celebrate();
          return;
        }
        const wrong = items.findIndex((v, i) => v !== mystery.clues[i]);
        row.querySelectorAll(".different").forEach((el) => el.classList.remove("different"));
        board.querySelectorAll(".compare").forEach((el) => el.classList.remove("compare"));
        card.querySelector(".kit")!.children[wrong]!.classList.add("different");
        board.querySelector(".evidence")!.children[wrong]!.classList.add("compare");
        retry(card, ["Provjeri gumb.", "Pogledaj rukavicu.", "Usporedi šal."][wrong]);
        if (++misses >= 3) cards[mystery.guests.findIndex((guest) => guest.id === mystery.culprit)]!.classList.add("hint");
      },
      "guest tile",
    );
    if (index === 0) card.focus();
    return card;
  });
  describe("Tko ima isti gumb, rukavicu i šal kao u bilježnici?");
}
function celebrate() {
  scene("party");
  const name = names[mystery.culprit]!;
  const text = "Torta je na krovu! Mali zmaj slavi rođendan.";
  const ending = panel("ending", `<h2>Bravo! To je ${name}!</h2><p>${text}</p>`);
  sparkles(ending, 36);
  cue("win");
  speak(`Bravo! To je ${name}! ${text} Svi smo pozvani na zabavu!`);
  next(ending, "Novi slučaj", start, "reset");
}
const homeLink = document.querySelector<HTMLAnchorElement>("#home")!;
if (location.protocol === "file:") {
  homeLink.href = "#";
  homeLink.setAttribute("aria-label", "Naslovnica");
  homeLink.onclick = (event) => {
    event.preventDefault();
    home();
  };
}
home();
