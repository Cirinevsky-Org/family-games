import { icon } from "#shared/ui/icons";
import type { Activity } from "./activity";
import { album, type Move } from "./album";
import { craterGame } from "./crater";
import { games } from "./games";
import { interaction } from "./interaction";
import { explanations, instructions } from "./prompts";
import { star, tick } from "./art";
import type { Item, Stop } from "./expedition";
import { earthScenes } from "./earthScenes";
import { orbitScenes } from "./orbitScenes";
import { surfaceScenes } from "./surfaceScenes";
import { PicturePuzzle } from "./puzzle";
import type { sound } from "./sound";
import "./discovery.css";

const scenes: Record<Item, () => string> = { ...surfaceScenes, ...earthScenes, ...orbitScenes };
const compliments = [
  ["bravo", "Bravo! Slika je opet cijela!"],
  ["super", "Sjajno! Sve je na svom mjestu!"],
  ["great", "Odlično! Slika je ponovno oživjela!"],
] as const;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const stillTimes: Partial<Record<Item, number>> = {
  crater: 2.2,
  rays: 2.2,
  lander: 2.25,
  australia: 2,
  dawn: 2.95,
  fragments: 2.8,
  hexagon: 4.15,
  loop: 2.8,
  flowers: 2.5,
  atlantic: 2,
  foot: 4,
  heat: 2.5,
};

// SVG use elements have independent animation clocks. Bake one frame for all three pieces and their reference.
function freezeDrawing(scene: SVGSVGElement) {
  const frame = Array.from(scene.querySelectorAll("animate, animateTransform"), (animation) => {
    const shape = animation.parentElement!;
    const attribute = animation.getAttribute("attributeName")!;
    return { animation, shape, attribute, value: getComputedStyle(shape).getPropertyValue(attribute) };
  });
  for (const { animation, shape, attribute, value } of frame) {
    shape.setAttribute(attribute, value);
    animation.remove();
  }
}

export function discovery(play: HTMLElement, audio: ReturnType<typeof sound>, onContinue: () => void) {
  const panel = play.querySelector<HTMLElement>("#discovery")!;
  const title = panel.querySelector("h2")!;
  const fact = panel.querySelector<HTMLElement>("#fact")!;
  const scene = panel.querySelector<SVGSVGElement>("#scene")!;
  const example = panel.querySelector<SVGSVGElement>(".example")!;
  const parts = panel.querySelector<HTMLElement>("#parts")!;
  const playButton = panel.querySelector<HTMLButtonElement>("#activity")!;
  const book = album(
    (item) => scenes[item](),
    (item) => stillTimes[item] ?? 3.2,
  );
  const controls = interaction(panel, chooseAction);
  const craters = craterGame(panel, audio, onContinue, (marks) => book.record("crater", undefined, marks));
  const replay = panel.querySelector<HTMLButtonElement>("#replay")!;
  const next = panel.querySelector<HTMLButtonElement>("#continue")!;
  let current: Stop | undefined;
  let puzzle: PicturePuzzle | undefined;
  let game: Activity | undefined;
  let moves: Move[] = [];
  let paused = false;
  let wins = 0;

  function setMotion() {
    if (!current) return;
    if (paused || reduced.matches || puzzle) scene.pauseAnimations();
    else scene.unpauseAnimations();
    if (reduced.matches || puzzle) scene.setCurrentTime(game ? 3.6 : (stillTimes[current.item] ?? 3.2));
  }
  reduced.addEventListener("change", setMotion);

  function watch(stop: Stop, solved = false) {
    next.classList.toggle("primary", solved);
    playButton.classList.toggle("primary", !solved);
    controls.clear();
    example.replaceChildren();
    if (game || puzzle || current !== stop) scene.innerHTML = `<g id="drawing">${scenes[stop.item]()}</g>`;
    game = undefined;
    current = stop;
    puzzle = undefined;
    parts.hidden = true;
    parts.replaceChildren();
    const compliment = compliments[wins % compliments.length]!;
    title.innerHTML = star + (solved ? compliment[1].split(" ")[0] : stop.name);
    fact.textContent = stop.fact;
    playButton.hidden = false;
    playButton.textContent = stop.item === "dawn" ? "Složi sliku" : "Igraj";
    scene.setCurrentTime(0);
    setMotion();
    (solved ? next : playButton).focus();
    if (solved) {
      book.record(stop.item, []);
      wins++;
      audio.cue("win");
      audio.narrate(compliment[0], compliment[1]);
    } else audio.narrate(stop.item, stop.fact);
  }

  function show(stop: Stop) {
    book.record(stop.item);
    play.classList.add("discovering");
    panel.hidden = false;
    watch(stop);
  }

  function close() {
    if (!current) return;
    if (craters.open) craters.close();
    audio.dismiss();
    controls.clear();
    game = undefined;
    moves = [];
    current = puzzle = undefined;
    play.classList.remove("discovering");
    panel.hidden = true;
    example.replaceChildren();
    scene.replaceChildren();
    parts.replaceChildren();
  }

  function updatePuzzle(game: PicturePuzzle) {
    const buttons = parts.querySelectorAll("button");
    game.pieces.forEach((piece, i) => {
      const button = buttons[i]!;
      const correct = piece === i;
      button.disabled = correct;
      button.setAttribute("aria-pressed", String(game.selected === i));
      button.innerHTML = `<svg viewBox="${piece * 120} 0 120 216" aria-hidden="true"><use href="#drawing"/></svg>` + (correct ? tick : "");
    });
    if (game.selected === undefined) buttons[game.pieces.findIndex((piece, i) => piece !== i)]!.focus();
  }

  function choose(index: number) {
    if (!current || !puzzle) return;
    puzzle.choose(index);
    if (puzzle.solved) watch(current, true);
    else {
      audio.cue("tap");
      updatePuzzle(puzzle);
    }
  }

  function chooseAction(index: number, strength: number) {
    if (!game || paused) return;
    moves.push([index, strength]);
    game.choose(index, strength);
    displayRound();
  }

  function displayRound() {
    if (!game || !current) return;
    const round = game.round();
    scene.innerHTML = round.art;
    scene.setCurrentTime(0);
    setMotion();
    fact.textContent = round.prompt;
    if (round.done) {
      controls.clear();
      next.classList.add("primary");
      playButton.classList.remove("primary");
      book.record(current.item, moves);
      title.innerHTML = star + current.name;
      playButton.textContent = "Još jednom";
      playButton.hidden = false;
      next.focus();
      audio.cue("win");
      if (current.item === "hexagon") audio.narrate("countSides", explanations.countSides);
      else audio.narrate(current.item, current.fact);
    } else {
      controls.show(round);
      if (moves.length) audio.cue("tap");
      if (round.voice) audio.narrate(round.voice, explanations[round.voice]);
    }
  }

  playButton.onclick = () => {
    if (!current) return;
    audio.cue("tap");
    next.classList.remove("primary");
    playButton.hidden = true;
    if (current.item === "crater") {
      audio.dismiss();
      scene.replaceChildren();
      craters.start();
      return;
    }
    if (current.item !== "dawn") {
      title.textContent = current.name;
      game = games[current.item]();
      moves = [];
      displayRound();
      audio.narrate(`play-${current.item}`, instructions[current.item]);
      return;
    }
    puzzle = new PicturePuzzle();
    title.textContent = "Složi sliku";
    fact.textContent = "Odaberi dva dijela da zamijene mjesta.";
    audio.narrate("puzzle", instructions.dawn);
    parts.hidden = false;
    setMotion();
    freezeDrawing(scene);
    example.innerHTML = '<use href="#drawing"/>';
    puzzle.pieces.forEach((_, i) => {
      const button = document.createElement("button");
      button.setAttribute("aria-label", "Dio " + (i + 1));
      button.onclick = () => choose(i);
      parts.append(button);
    });
    updatePuzzle(puzzle);
  };
  replay.innerHTML = icon("reset");
  replay.onclick = () => {
    if (current) watch(current);
  };
  next.insertAdjacentHTML("beforeend", icon("next"));
  next.onclick = onContinue;

  return {
    show,
    close,
    album: book,
    steer: (dx: number, dy: number) => craters.open && craters.steer(dx, dy),
    frame: craters.frame,
    charge: controls.charge,
    release: controls.release,
    get open() {
      return !!current;
    },
    pause(value: boolean) {
      paused = value;
      if (craters.open) return craters.pause(value);
      controls.cancel();
      setMotion();
      if (!paused && current) {
        if (puzzle) parts.querySelector<HTMLButtonElement>("button:enabled")!.focus();
        else if (game && playButton.hidden) controls.resume();
        else next.focus();
      }
    },
  };
}
