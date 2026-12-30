import { icon } from "#shared/ui/icons";
import type { Mystery } from "./case";
import { follow, newMap, nextTurn, rotate, type Tile } from "./map";
import { button, cue, describe, itemNames, panel, playTone, retry, scene, sprite, type Activity, type Finish } from "./ui";

export function memory(mystery: Mystery, finish: Finish): Activity {
  scene("sequence", 6, "Ponovi redoslijed");
  const hall = panel("hall", '<div id="listen"></div><div class="ghosts"></div>');
  const row = hall.querySelector<HTMLElement>(".ghosts")!;
  const info = hall.querySelector<HTMLElement>("#listen")!;
  let round = 0,
    step = 0,
    misses = 0;
  let playing = false;
  const timers: number[] = [];
  const ghosts = [8, 9, 10, 11].map((n) => button(row, itemNames[n]!, sprite(n), () => choose(n), "ghost"));
  const replay = button(hall, "Ponovi prikaz", icon("reset") + " Ponovi", show, "replay");
  function later(action: () => void, delay: number) {
    timers.push(window.setTimeout(action, delay));
  }
  function clear() {
    timers.forEach((t) => clearTimeout(t));
    timers.length = 0;
    ghosts.forEach((b) => b.classList.remove("lit", "hint"));
  }
  function glow(n: number) {
    const b = ghosts[n - 8]!;
    b.classList.add("lit");
    const pitch = [360, 525, 730, 950][n - 8]!;
    playTone(pitch, pitch * 1.14, 0.42);
    later(() => b.classList.remove("lit"), 500);
  }
  function progress() {
    const count = mystery.ghosts[round]!.length;
    info.innerHTML = `<b>${playing ? "Gledaj" : "Sad ti!"}</b><span>${"●".repeat(step) + "○".repeat(count - step)}</span>`;
  }
  function show() {
    clear();
    playing = true;
    step = 0;
    progress();
    ghosts.forEach((b) => b.setAttribute("aria-disabled", "true"));
    replay.focus({ preventScroll: true });
    const steps = mystery.ghosts[round]!;
    steps.forEach((n, i) => later(() => glow(n), 700 + 880 * i));
    later(
      () => {
        playing = false;
        ghosts.forEach((b) => b.removeAttribute("aria-disabled"));
        progress();
        if (document.activeElement === replay) ghosts[0]!.focus();
        if (misses >= 2) ghosts[steps[0]! - 8]!.classList.add("hint");
      },
      700 + 880 * steps.length,
    );
  }
  function choose(n: number) {
    if (playing) return;
    const steps = mystery.ghosts[round]!;
    if (steps[step] !== n) {
      retry(ghosts[n - 8]!, "Pogledaj još jednom.");
      misses++;
      show();
      return;
    }
    ghosts[n - 8]!.classList.remove("hint");
    glow(n);
    step++;
    progress();
    if (step === steps.length) {
      misses = 0;
      if (++round === mystery.ghosts.length) {
        clear();
        finish("Vrata su otvorena!", "Duhovi su nam dali kartu. Spoji put do krova.", 9);
      } else show();
    } else if (misses >= 2) ghosts[steps[step]! - 8]!.classList.add("hint");
  }
  describe("Gledaj koji duhovi svijetle. Zatim ih odaberi istim redom.");
  show();
  return { dispose: clear, pause: clear, resume: show };
}

function road([a, b]: Tile) {
  const end = ["50 0", "100 50", "50 100", "0 50"];
  const d = `M${end[a]} Q50 50 ${end[b]}`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none">
 <path d="${d}" stroke="#100f22" stroke-width="37"/>
 <path d="${d}" stroke="currentColor" stroke-width="26"/>
 <path d="${d}" stroke="#322334" stroke-opacity=".6" stroke-dasharray="6 8" stroke-width="4"/></svg>`;
}

export function passage(finish: Finish): Activity {
  scene("passage", 7, "Spoji put do torte");
  const map = newMap();
  const grid = panel("map");
  const marker = (n: number, at: number, side: string) => {
    const item = document.createElement("span");
    item.className = side;
    item.innerHTML = sprite(n);
    item.style.top = `${((Math.floor(at / 3) + 0.5) * 100) / 3}%`;
    grid.append(item);
  };
  marker(14, map.start, "start");
  marker(15, map.end, "end");
  let timer = 0,
    done = false;
  const cells = map.tiles.map((tile, i) =>
    button(
      grid,
      `Okreni polje ${i + 1}`,
      road(tile),
      () => {
        map.tiles[i] = rotate(map.tiles[i]!);
        cells[i]!.innerHTML = road(map.tiles[i]!);
        cue("tap");
        update();
      },
      "road",
    ),
  );
  function update() {
    clearTimeout(timer);
    const result = follow(map);
    done = result.done;
    cells.forEach((cell, i) => {
      cell.classList.toggle("connected", result.path.has(i));
      cell.classList.remove("hint");
    });
    if (done) {
      finish("Našli smo put!", "Usporedi tragove sa stvarima gostiju. Tko je odnio tortu na krov?", 14);
    } else {
      timer = window.setTimeout(() => {
        const n = nextTurn(map);
        if (!done && n !== undefined) cells[n]!.classList.add("hint");
      }, 5500);
    }
  }
  cells[map.start]!.focus();
  describe("Spoji put od duha do torte. Odaberi polje i okreni ga tipkom O K. Prati zlatni put.");
  update();
  return { dispose: () => clearTimeout(timer), pause: () => clearTimeout(timer), resume: update };
}
