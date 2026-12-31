import { ids, names, dest, doughnuts, lollipops, candyPairs } from "./activities";
import { $, say, show, pop, button, wobble, burst, chirp, imageOf, type Pictures, type Later } from "./ui";
export function station(i: number, pics: Pictures, later: Later, onBoard: () => void) {
  pop();
  const stage = $("station"),
    board = $("board");
  function focusBoard() {
    board.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
  }
  stage.dataset.game = String(i);
  stage.classList.remove("won");
  board.replaceChildren();
  $("stars").replaceChildren();
  $("trail").replaceChildren();
  show("act", false);
  show("visitor", false);
  show("board");
  show("trail", i === 1);
  show("stars", i !== 1);
  say("place", dest[i]!);
  say("story", ["Pronađi Zelenka!", "Ponovi niz lizalica!", "Spoji iste bombone!"][i]!);
  say("clue", ["Vire mu ticala…", "Prati zlatni okvir.", "Okreni dvije kartice."][i]!);
  const marks = ids.map(() => {
    const s = document.createElement("span");
    s.textContent = "★";
    $("stars").append(s);
    return s;
  });
  let busy = false,
    points = 0,
    finished = false;
  function win() {
    if (finished) return;
    finished = true;
    later(500, () => {
      stage.classList.add("won");
      show("board", false);
      show("trail", false);
      show("stars", false);
      show("visitor");
      const face = document.querySelector<HTMLImageElement>("#face")!;
      face.src = pics.kid[i]!;
      face.alt = names[i]!;
      say("place", names[i]!);
      say("story", "Idem s tobom!");
      say("clue", "");
      show("act");
      burst();
      pop();
      $("act").onclick = onBoard;
      $("act").focus({ preventScroll: true });
    });
  }
  function badge(b: HTMLElement) {
    const r = b.getBoundingClientRect();
    burst(r.x + r.width * 0.5, r.y + r.height * 0.5);
    pop();
    marks[points++]?.classList.add("lit");
  }
  if (i === 0) {
    // Three different hiding places. A missed doughnut turns over and stays out of the way.
    const spots = doughnuts();
    function hide() {
      board.replaceChildren();
      busy = false;
      const hiding = spots[points];
      doughnuts().forEach((flavour, k) => {
        const b = button("board", "donut", "Krafna " + (k + 1), pics.sweet[0]![flavour]!, () => {
          if (busy || b.disabled) return;
          if (k !== hiding) {
            chirp(400, 220, 0.21, 0.04);
            b.classList.add("gone");
            b.disabled = true;
            focusBoard();
            return;
          }
          busy = true;
          b.classList.add("found");
          badge(b);
          if (points === 3) win();
          else later(880, hide);
        });
        if (k === hiding) {
          b.classList.add("peek");
          b.prepend(imageOf(pics.kid[0]!, "hider"));
          b.ariaLabel = "Krafna iza koje vire ticala";
        }
      });
      focusBoard();
    }
    hide();
  } else if (i === 1) {
    const symbols = ["spiralom", "zvijezdom", "cvijetom"];
    const seq = lollipops();
    const slots = seq.map((j, k) => {
      const s = document.createElement("div");
      s.className = "slot";
      s.append(imageOf(pics.sweet[1]![j]!, "sample"));
      if (k === 0) s.classList.add("next");
      $("trail").append(s);
      return s;
    });
    $("trail").append(imageOf(pics.kid[1]!, "spy"));
    let index = 0,
      misses = 0;
    const options = ids.map((j) =>
      button("board", "popstick", (j === 0 ? "Lizalica sa " : "Lizalica s ") + symbols[j], pics.sweet[1]![j]!, () => {
        if (busy) return;
        if (j !== seq[index]) {
          wobble(options[j]!);
          chirp(344, 219, 0.26, 0.055);
          if (++misses >= 2) options[seq[index]!]!.classList.add("hintpop");
          return;
        }
        misses = 0;
        const slot = slots[index]!;
        slot.className = "slot filled";
        options[j]!.classList.remove("hintpop");
        const a = options[j]!.getBoundingClientRect(),
          b = slot.getBoundingClientRect();
        const flying = imageOf(pics.sweet[1]![j]!, "flying");
        flying.style.cssText = "width:" + a.width + "px;height:" + a.height + "px;left:" + a.x + "px;top:" + a.y + "px";
        stage.append(flying);
        flying.animate(
          [
            { transform: "scale(1)" },
            {
              transform:
                "translate(" +
                (b.x + b.width / 2 - a.x - a.width / 2) +
                "px," +
                (b.y + b.height / 2 - a.y - a.height / 2) +
                "px) scale(.5)",
            },
          ],
          { duration: 300, easing: "ease-out" },
        ).onfinish = () => flying.remove();
        pop();
        index++;
        if (index === seq.length) {
          busy = true;
          win();
        } else slots[index]!.classList.add("next");
      }),
    );
    focusBoard();
  } else {
    let first: HTMLButtonElement | null = null;
    const deck = candyPairs();
    const cards = deck.map((flavour, k) => {
      const b = button("board", "sugarcard", "Kartica " + (k + 1), pics.sweet[2]![flavour]!, () => {
        if (busy || b === first || b.disabled) return;
        b.classList.add("open");
        pop();
        if (!first) {
          first = b;
          return;
        }
        const prev = first;
        first = null;
        if (prev.dataset.kind === b.dataset.kind) {
          prev.classList.add("paired");
          b.classList.add("paired");
          prev.disabled = b.disabled = true;
          badge(b);
          if (points === 3) {
            busy = true;
            win();
          } else focusBoard();
        } else {
          busy = true;
          later(1100, () => {
            prev.classList.remove("open");
            b.classList.remove("open");
            busy = false;
          });
        }
      });
      b.dataset.kind = String(flavour);
      return b;
    });
    const spy = imageOf(pics.kid[2]!, "spy");
    board.append(spy);
    focusBoard();
    // A brief look at all the sweets before the cards turn over.
    busy = true;
    cards.forEach((c) => c.classList.add("preview"));
    later(1750, () => {
      cards.forEach((c) => c.classList.remove("preview"));
      busy = false;
    });
  }
}
