import { createKeyboard } from "#shared/input/keyboard";
import { navigateFocus } from "#shared/input/focus";
import { createFpsCounter } from "#shared/ui/fps";
import { resumeFullscreenOnClick, toggleFullscreen } from "#shared/ui/fullscreen";
import { createSound } from "./sound";
import { createStage } from "#shared/engine/stage";
import { createAdventure } from "./adventure";
import { candyArt } from "./candyArt";
import { createBook } from "./popUp";
import { createEscape } from "./escape";
import { createNarration, hasNarration } from "./narration";
import pages from "./story.json";
import "./story.css";

const element = (id: string) => document.getElementById(id)!;
const button = (id: string) => element(id) as HTMLButtonElement;
const stage = element("stage");
const fps = createFpsCounter(stage);
const view = element("view");
const action = button("action");
const book = button("book");
const back = button("back");
const music = button("music");
const sound = createSound();
const voice = button("voice");
const expand = button("expand");
const guide = button("guide");
const words = element("words");
const keyboard = createKeyboard();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const icons = {
  back: "M20 12H4m7-7-7 7 7 7",
  books: "M3 4h4v16H3z M9 4h4v16H9z M15 5l4-1 3 15-4 1z",
  play: "M7 4v16l13-8z",
  replay: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  star: "M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z",
  sound: "M3 9h4l5-5v16l-5-5H3z M16 9q3 3 0 6M19 6q6 6 0 12",
  mute: "M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6",
  music: "M9 17V6l11-3v11M9 10l11-3M9 17a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0M20 14a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  exit: "M9 3v6H3m12-6v6h6m-6 12v-6h6M9 21v-6H3",
};
function icon(control: HTMLButtonElement, key: keyof typeof icons, label: string, show = false) {
  control.title = label;
  control.setAttribute("aria-label", label);
  control.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[key] +
    '"/></svg>';
  if (show) control.append(label);
}

const chapters = button("chapter");
const contents = element("contents") as HTMLDialogElement;
const choices = element("chapters");
const passages = element("passages");
const bookmark = "price.ivica.chapter";
const finalChapter = pages.length - 1;
type Page = "shelf" | "book" | "trail" | "ending";
let page: Page = "shelf";
let current = 0;
let passage = 0;
let progress = 0;
let muted = false;
let game: ReturnType<typeof createGame> | undefined;
let chapterButtons: HTMLButtonElement[] = [];
let passageButtons: HTMLButtonElement[] = [];

function savedChapter() {
  try {
    const n = Number(localStorage.getItem(bookmark));
    if (Number.isInteger(n) && n >= 0 && n < finalChapter) return n;
  } catch {
    /* Some TV browsers disable storage. */
  }
  return 0;
}
function remember() {
  try {
    localStorage.setItem(bookmark, String(current === finalChapter ? 0 : current));
  } catch {
    /* Play still works in memory. */
  }
}
const narrator = createNarration(
  (index) => {
    passage = index;
    if (current === 1 && index === 1) sound.effect("wood");
    words.textContent = pages[current]!.lines[index]!;
    passageButtons.forEach((button, i) => button.setAttribute("aria-current", String(index === i)));
  },
  () => {
    element("message").textContent = "Za zvuk ponovno pokreni čitanje.";
    element("message").hidden = false;
    window.setTimeout(() => (element("message").hidden = true), 3000);
  },
  sound.balance,
);

function setVoice() {
  icon(voice, muted ? "mute" : "sound", muted ? "Uključi zvuk" : "Isključi zvuk");
  voice.setAttribute("aria-pressed", String(!muted));
}
voice.onclick = () => {
  muted = !muted;
  setVoice();
  narrator.setMuted(muted);
  suspend();
  if (!muted && page !== "shelf") {
    if (page === "trail") narrator.instruct(current, progress);
    else narrator.read(current);
  }
  focusPrimary();
};
function showMusic(on: boolean) {
  icon(music, "music", on ? "Isključi glazbu" : "Uključi glazbu");
  music.setAttribute("aria-pressed", String(on));
}
showMusic(true);
music.onclick = () => {
  showMusic(sound.toggleMusic());
  focusPrimary();
};
function suspend() {
  const paused = document.hidden || contents.open;
  narrator.suspend(paused);
  sound.enable(!paused && !muted && page !== "shelf");
}
document.addEventListener("visibilitychange", suspend);
window.addEventListener("pagehide", () => {
  narrator.suspend(true);
  sound.enable(false);
});
window.addEventListener("pageshow", suspend);

function resizeIcon() {
  icon(expand, document.fullscreenElement ? "exit" : "full", document.fullscreenElement ? "Smanji prikaz" : "Cijeli zaslon");
}
resumeFullscreenOnClick();
if (document.fullscreenEnabled) {
  expand.hidden = false;
  resizeIcon();
  document.addEventListener("fullscreenchange", resizeIcon);
  expand.onclick = async () => {
    try {
      await toggleFullscreen();
      focusPrimary();
    } catch {
      expand.hidden = true;
    }
  };
}

const pebbles = element("pebbles");
function countSteps(count: number) {
  progress = count;
  const data = pages[current]!;
  Array.from(pebbles.children).forEach((stone, i) => stone.classList.toggle("lit", i < count));
  pebbles.setAttribute("aria-label", "Napredak: " + count + " / " + data.goal);
  const prompt =
    count === data.goal && current === 0
      ? pages[1]!.action
      : count === data.goal && data.finish
        ? data.finish
        : (data.nextHints?.[count - 1] ?? data.hint!);
  chapters.textContent = prompt;
  if (data.nextHints && count < data.goal) {
    const [color, path] = candyArt[count]!;
    const badge = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    badge.setAttribute("viewBox", "-52 -52 104 104");
    badge.setAttribute("aria-hidden", "true");
    badge.innerHTML = `<path fill="${color}" d="${path}"/>`;
    chapters.prepend(badge);
  }
  chapters.setAttribute("aria-label", prompt + " Odaberi poglavlje");
  view.setAttribute("aria-label", prompt);
  narrator.progress(current, count);
}

function focusPrimary() {
  const primary = page === "shelf" ? book : page === "trail" ? view : action;
  primary.focus({ preventScroll: true });
}

function shelf() {
  fps.reset();
  page = "shelf";
  stage.dataset.page = page;
  stage.style.removeProperty("--glow");
  element("shelf").hidden = false;
  element("story").hidden = element("path").hidden = chapters.hidden = true;
  view.inert = true;
  icon(back, "back", "Sve igre");
  const resume = savedChapter();
  element("ribbon").textContent = resume ? "Nastavi · " + (resume + 1) + " / " + pages.length : "Otvori knjigu";
  book.setAttribute("aria-label", resume ? "Nastavi priču Ivica i Marica" : "Otvori knjigu Ivica i Marica");
  narrator.stop();
  sound.enable(false);
  focusPrimary();
}

function readChapter(chapter: number) {
  current = chapter;
  remember();
  const data = pages[chapter]!;
  const end = chapter === finalChapter;
  page = end ? "ending" : "book";
  stage.dataset.page = page;
  stage.dataset.chapter = String(chapter);
  element("shelf").hidden = element("path").hidden = true;
  element("story").hidden = chapters.hidden = false;
  view.inert = true;
  const title = hasNarration(chapter) ? data.title : data.title + " · Čitajmo zajedno";
  chapters.textContent = chapter + 1 + " / " + pages.length + "   ·   " + title;
  chapters.setAttribute("aria-label", title + ". Odaberi poglavlje");
  chapters.title = "Odaberi poglavlje";
  passageButtons = data.lines.map((_, i) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", "Odlomak " + (i + 1));
    dot.onclick = () => {
      narrator.read(current, i);
      focusPrimary();
    };
    return dot;
  });
  passages.replaceChildren(...passageButtons);
  action.disabled = false;
  icon(action, end ? "replay" : "play", data.action, true);
  icon(back, "books", "Vrati se na policu");
  focusPrimary();
  suspend();
  narrator.read(chapter);
}

chapterButtons = pages.map((data, i) => {
  const choice = document.createElement("button");
  const number = document.createElement("span");
  number.textContent = String(i + 1);
  choice.append(number, data.title);
  choice.onclick = () => {
    contents.close();
    game?.open(i);
  };
  return choice;
});
choices.replaceChildren(...chapterButtons);
chapters.onclick = () => {
  fps.reset();
  chapterButtons.forEach((b, i) => b.setAttribute("aria-current", String(current === i)));
  contents.showModal();
  chapterButtons[current]!.focus();
  suspend();
};
button("close").onclick = () => contents.close();
contents.onclose = () => {
  suspend();
  focusPrimary();
};
button("again").onclick = () => {
  narrator.read(current);
  focusPrimary();
};
function moveChoice() {
  const selected = chapterButtons.indexOf(document.activeElement as HTMLButtonElement);
  const x = Number(keyboard.wasPressed("ArrowRight")) - Number(keyboard.wasPressed("ArrowLeft"));
  const y = Number(keyboard.wasPressed("ArrowDown")) - Number(keyboard.wasPressed("ArrowUp"));
  if (x || y) {
    const columns = chapterButtons[0]!.offsetTop === chapterButtons[1]!.offsetTop ? 2 : 1;
    chapterButtons[Math.max(0, Math.min(finalChapter, selected + x + columns * y))]!.focus();
  }
}

function createGame() {
  const maxPixels = 1600000;
  const pixelLimit = Math.sqrt(maxPixels / (view.clientWidth * view.clientHeight));
  const world = createStage(view, Math.min(pixelLimit, 1.6));
  const { renderer, scene, camera } = world;
  const drawBook = createBook(scene, camera);
  let forest: ReturnType<typeof createAdventure> | undefined;
  let escape: ReturnType<typeof createEscape> | undefined;
  let activity: ReturnType<typeof createAdventure> | ReturnType<typeof createEscape> | undefined;
  let openingTime = 0;
  let zoom = 0;
  let fade = 0;

  function frameBook() {
    camera.zoom = Math.min(1, camera.aspect / 1.53) * (1 + zoom * zoom * 1.6);
    camera.updateProjectionMatrix();
  }
  function frameActivity() {
    if (!activity) return;
    activity.camera.aspect = camera.aspect;
    activity.camera.updateProjectionMatrix();
  }
  function open(chapter: number) {
    zoom = 0;
    fade = page === "trail" && !reduced.matches ? 1 : 0;
    stage.style.setProperty("--glow", String(fade));
    openingTime = reduced.matches ? 1 : 0;
    frameBook();
    drawBook(0, openingTime, chapter, 0);
    readChapter(chapter);
  }
  function finish() {
    open(current + 1);
  }
  function enter() {
    if (zoom) return;
    if (page === "ending") return open(0);
    const data = pages[current]!;
    pebbles.replaceChildren(...Array.from({ length: data.goal }, () => document.createElement("i")));
    if (current === 4 || current === 5) {
      escape ??= createEscape(keyboard, renderer.domElement, countSteps, finish, sound.effect);
      activity = escape;
      escape.reset(current);
    } else if (current === 0 || current === 1 || current === 2 || current === 3) {
      forest ??= createAdventure(keyboard, renderer.domElement, countSteps, finish, sound.effect);
      activity = forest;
      forest.reset(current);
    } else return;
    frameActivity();
    zoom = 0.001;
    action.disabled = true;
    narrator.instruct(current);
  }
  function startPlaying() {
    zoom = 0;
    fade = reduced.matches ? 0 : 1;
    page = "trail";
    stage.dataset.page = page;
    element("story").hidden = true;
    element("path").hidden = false;
    view.inert = false;
    focusPrimary();
    activity?.update(0);
  }
  view.addEventListener("click", (e) => {
    if (page === "trail" && e.button === 0) {
      focusPrimary();
      activity?.point(e.clientX, e.clientY);
    }
  });
  guide.onclick = () => {
    if (page === "trail") activity?.guide();
    focusPrimary();
  };
  world.onResize((w, h) => {
    const ratio = Math.min(window.devicePixelRatio, 1.6, Math.sqrt(maxPixels / (w * h)));
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    frameBook();
    frameActivity();
  });
  world.start(
    (dt) => {
      const exit = keyboard.wasPressed("Escape");
      const enterKey = keyboard.wasPressed("Enter");
      const space = keyboard.wasPressed("Space");
      if (contents.open) {
        moveChoice();
        return;
      }

      if (page === "shelf") return;
      if (exit) return shelf();
      narrator.tick(dt);
      if (fade > 0) {
        fade = Math.max(0, fade - dt * 2.7);
        stage.style.setProperty("--glow", String(fade));
      }
      if (page === "trail" && activity) {
        const controls = document.activeElement === view;
        activity.update(dt, controls);
        if (controls && (enterKey || space) && page === "trail") activity.confirm();
        return;
      }
      openingTime = Math.min(1, openingTime + dt * 0.75);
      drawBook(dt, openingTime, current, passage);
      if (zoom > 0) {
        zoom = reduced.matches ? 1 : Math.min(1, zoom + dt * 1.5);
        frameBook();
        if (!reduced.matches) stage.style.setProperty("--glow", String(Math.max(0, zoom * 3 - 2)));
        if (zoom === 1) startPlaying();
      }
    },
    () => {
      if (page === "shelf" || contents.open) return;
      fps.frame();
      if (page === "trail" && activity) renderer.render(activity.scene, activity.camera);
      else renderer.render(scene, camera);
    },
  );
  return { open, enter };
}

window.addEventListener("keydown", (event) => {
  if (contents.open) keyboard.wasPressed("Escape");
  if (document.activeElement !== view) {
    keyboard.wasPressed("Enter");
    keyboard.wasPressed("Space");
  }
  if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
  if (!event.key.startsWith("Arrow")) return;
  event.preventDefault();
  if (contents.open || (page === "trail" && document.activeElement === view)) return;
  const dx = Number(keyboard.wasPressed("ArrowRight")) - Number(keyboard.wasPressed("ArrowLeft"));
  const dy = Number(keyboard.wasPressed("ArrowDown")) - Number(keyboard.wasPressed("ArrowUp"));
  if (dx || dy) navigateFocus(stage, dx, dy);
});

book.onclick = () => {
  try {
    game ??= createGame();
    element("message").hidden = true;
    game.open(savedChapter());
  } catch (error) {
    console.error(error);
    element("message").hidden = false;
    element("message").textContent =
      error instanceof Error && /webgl context/i.test(error.message)
        ? "Nije moguće pokrenuti WebGL 2. Pokušaj ponovno."
        : "Knjiga se nije otvorila. Osvježi stranicu i pokušaj ponovno.";
  }
};
back.onclick = () => {
  if (page === "shelf") location.assign("../../");
  else shelf();
};
action.onclick = () => game?.enter();
icon(guide, "star", "Pomozi djeci");
icon(button("again"), "replay", "Ponovi čitanje");
setVoice();
shelf();
