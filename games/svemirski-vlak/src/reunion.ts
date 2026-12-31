import { ids, names, motherOrder } from "./activities";
import { $, say, show, pop, button, burst, chirp, type Pictures, type Later } from "./ui";
export function reunite(pics: Pictures, later: Later) {
  const ghost = document.querySelector<HTMLImageElement>("#ghost")!;
  let chosen = -1;
  const matched = new Set<number>(),
    tiles: HTMLButtonElement[] = [],
    moms: HTMLButtonElement[] = [];
  let grab: { id: number; x: number; y: number; moved: boolean } | null = null;
  function choose(i: number) {
    if (matched.has(i)) return;
    chosen = i;
    pop();
    tiles.forEach((b, k) => b.classList.toggle("chosen", i === k));
    say("feedback", "Pronađi mamu za " + ["Zelenka", "Plavka", "Ružicu"][i] + ".");
  }
  function pair(j: number) {
    if (chosen < 0) {
      say("feedback", "Prvo odaberi mališana.");
      return;
    }
    if (matched.has(j)) return;
    const b = moms[j]!;
    if (chosen !== j) {
      chirp(320, 130, 0.32, 0.073, "triangle");
      say("feedback", "Pogledaj oči, rogove i uši!");
      b.animate([{ translate: 0 }, { translate: "-9px" }, { translate: "9px" }, { translate: 0 }], { duration: 350 });
      return;
    }
    const baby = tiles[j]!;
    matched.add(j);
    baby.disabled = b.disabled = true;
    baby.className = "tile done";
    b.classList.add("paired");
    const img = new Image();
    img.src = pics.kid[j]!;
    img.alt = "";
    img.className = "small";
    b.append(img);
    const r = b.getBoundingClientRect();
    burst(r.left + r.width * 0.5, r.top + r.height * 0.43, "♥");
    pop();
    say("feedback", "Mama!");
    chosen = -1;
    tiles.find((tile) => !tile.disabled)?.focus({ preventScroll: true });
    if (matched.size === 3) {
      say("pairtitle", "Svi su kod svojih mama!");
      show("feedback", false);
      show("kids", false);
      show("reward");
      say("spell", "🧑‍✈️");
      say("finish", "Vještice su začarale strojovođu…");
      show("again", false);
      later(1350, () => {
        say("spell", "🐸");
        say("finish", "Kre-kre! Sad vlak vozi žabac!");
        show("again");
        $("again").focus({ preventScroll: true });
        burst();
        chirp(194, 74, 0.48, 0.12, "square");
        chirp(195, 70, 0.35, 0.1, "square", 0.28);
      });
    }
  }
  $("parents").replaceChildren();
  $("kids").replaceChildren();
  show("reward", false);
  show("feedback");
  show("kids");
  say("pairtitle", "Gdje je moja mama?");
  say("feedback", "Odaberi mališana pa njegovu mamu.");
  const sequence = motherOrder();
  for (const j of sequence) {
    moms[j] = button("parents", "tile", "Mama za " + ["Zelenka", "Plavka", "Ružicu"][j], pics.mom[j]!, () => pair(j));
    moms[j]!.dataset.num = String(j);
  }
  for (const i of ids) {
    const b = (tiles[i] = button("kids", "tile", names[i], pics.kid[i]!, () => choose(i)));
    b.onpointerdown = (e) => {
      if (b.disabled) return;
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove = (e) => {
      if (e.pointerId !== grab?.id) return;
      if (!grab.moved && Math.hypot(grab.x - e.clientX, grab.y - e.clientY) > 9) {
        grab.moved = true;
        choose(i);
        ghost.src = pics.kid[i]!;
        show("ghost");
      }
      if (grab.moved) {
        $("ghost").style.left = e.clientX + "px";
        $("ghost").style.top = e.clientY + "px";
      }
    };
    b.onpointerup = (e) => {
      if (grab?.moved) {
        const mama = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-num]");
        if (mama) pair(Number(mama.dataset.num));
      }
      grab = null;
      show("ghost", false);
    };
    b.onlostpointercapture = () => {
      grab = null;
      show("ghost", false);
    };
  }

  tiles[0]?.focus({ preventScroll: true });
}
