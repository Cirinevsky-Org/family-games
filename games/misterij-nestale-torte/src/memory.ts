import { shuffled } from "#shared/engine/shuffle";
import { names } from "./case";
import { button, cue, describe, itemNames, next, panel, portrait, retry, scene, sprite, type Finish } from "./ui";

// Ordinary silhouettes, with distinct ear and tail shapes even on a small screen.
const silhouettes = [
  "M31 91Q26 84 34 61Q14 53 24 33L22 11L43 24H57L78 11L76 35Q85 54 65 61L70 78Q83 81 82 66Q82 55 91 61C99 79 86 91 69 90L65 95H33Z",
  "M26 94Q20 88 34 80L36 68Q11 56 33 37Q15 6 29 3Q41 0 46 32L54 31C55 8 67 0 73 4Q84 11 67 37Q90 57 64 68L68 78Q90 94 67 95Z",
  "M16 88C-5 72 8 43 23 43Q15 67 36 62L27 51L14 44L25 37L24 9L46 24H60L83 9L80 37L92 44L79 51L63 64L69 81Q89 90 68 94H29Z",
  "M24 89Q18 76 31 64Q14 52 23 35C6 17 33 4 41 22H59C68 4 94 17 77 35Q86 52 69 64Q85 77 75 91Q68 98 57 93H42Q29 98 24 89",
];
export function theater(finish: Finish) {
  scene("theater", 5, "Čija je sjena?");
  const stage = panel("theatre");
  const rounds = shuffled([0, 1, 2, 3]);
  const order = shuffled(rounds);
  let index = 0,
    misses = 0;
  function play() {
    const id = rounds[index]!;
    stage.innerHTML = `<svg class="shadow" viewBox="0 0 100 100" aria-label="Sjena"><path d="${silhouettes[id]}"/></svg><div class="actors"></div>`;
    const line = stage.querySelector<HTMLElement>(".actors")!;
    const buttons = order.map((n) =>
      button(
        line,
        names[n]!,
        portrait(n),
        () => {
          if (n !== id) {
            retry(buttons[order.indexOf(n)]!, "Pogledaj uši i rep.");
            if (++misses >= 2) buttons[order.indexOf(id)]!.classList.add("hint");
            return;
          }
          if (++index === rounds.length) finish("Bravo, detektive!", "Svi gosti čuli su duhove. Poslušaj njihov tajni znak!", 14);
          else {
            cue("good");
            misses = 0;
            play();
          }
        },
        "actor tile",
      ),
    );
    buttons[1]!.focus();
  }
  play();
  describe("Tko je iza zastora? Pogledaj sjenu i pronađi životinju.");
}

export function shelf(finish: Finish) {
  scene("shelf", 4, "Što nedostaje?");
  const lost = panel("lost");
  let round = 0;
  function play() {
    const items = shuffled([2, 4, 8, 12, 13, 14, 0]).slice(0, 3 + round);
    const answer = shuffled(items)[0]!;
    let misses = 0;
    lost.innerHTML = `<div class="things">${items.map((i) => sprite(i)).join("")}</div>`;
    describe("Zapamti predmete na polici. Kad želiš nastaviti, pritisni O K.");
    next(lost, "Sakrij", () => {
      lost.querySelector("button")!.remove();
      const index = items.indexOf(answer);
      const spot = lost.querySelector(".things")!.children[index]!;
      spot.className = "missing";
      spot.removeAttribute("aria-label");
      spot.removeAttribute("role");
      spot.textContent = "?";
      const line = document.createElement("div");
      line.className = "choices";
      lost.append(line);
      const order = shuffled([answer, ...shuffled(items.filter((n) => n !== answer)).slice(0, 2)]);
      const buttons = order.map((n) =>
        button(
          line,
          itemNames[n]!,
          sprite(n),
          () => {
            if (n !== answer) {
              retry(buttons[order.indexOf(n)]!, "Taj je predmet na polici.");
              if (++misses >= 2) buttons[order.indexOf(answer)]!.classList.add("hint");
              return;
            }
            if (++round === 3) finish("Sve je na mjestu!", "Iza zastora se netko miče. Prepoznaješ li goste po sjenama?", 13);
            else {
              cue("good");
              play();
            }
          },
          "tile",
        ),
      );
      buttons[1]!.focus();
      describe("Koji je predmet nestao?");
    });
  }
  play();
}
