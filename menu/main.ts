import { navigateFocus } from "#shared/input/focus";
import { createKeyboard } from "#shared/input/keyboard";
import { fpsEnabled, saveFpsSetting } from "#shared/ui/fps";
import { isFullscreen, setupFullscreen, toggleFullscreen } from "#shared/ui/fullscreen";
import { siteVersion } from "#shared/ui/version";
import { setupGameFrame } from "./game-frame";
import "./menu.css";

interface GameInfo {
  order?: number;
  authors: string[];
  description: string;
  title: string;
}

const gameInfoByPath = import.meta.glob<GameInfo>("../games/*/game.json", {
  eager: true,
  import: "default",
});

const previews = import.meta.glob<string>("./previews/*.webp", { eager: true, import: "default" });

const games = Object.entries(gameInfoByPath)
  .map(([path, info]) => ({ id: path.split("/")[2] ?? "", ...info }))
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.title.localeCompare(b.title));

const list = document.querySelector<HTMLUListElement>("#games");
const menu = document.querySelector<HTMLElement>(".menu")!;
const fps = document.querySelector<HTMLButtonElement>("#fps")!;
const fullscreen = document.querySelector<HTMLButtonElement>("#fullscreen")!;

if (!list) throw new Error("The menu page has no #games list.");

document.querySelector("#version")?.append(siteVersion);

if (games.length === 0) {
  list.innerHTML = `<li class="menu-empty">No games yet. Run <code>npm run new-game &lt;id&gt;</code> to start one.</li>`;
}

for (const game of games) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.className = "menu-card";
  link.href = new URL(`games/${game.id}/`, location.href).href;

  const preview = previews[`./previews/${game.id}.webp`];
  if (preview) {
    const image = document.createElement("img");
    image.src = preview;
    image.alt = "";
    link.append(image);
  }

  const details = document.createElement("div");
  details.className = "menu-details";
  const title = document.createElement("h2");
  title.textContent = game.title;

  const play = document.createElement("span");
  play.className = "menu-play";
  play.textContent = "Play";
  play.setAttribute("aria-hidden", "true");

  const description = document.createElement("p");
  description.textContent = game.description;

  details.append(title, play, description);
  link.append(details);

  if (game.authors.length > 0) {
    const authors = document.createElement("p");
    authors.className = "menu-card-authors";
    authors.textContent = `by ${game.authors.join(", ")}`;
    details.append(authors);
  }

  item.append(link);
  list.append(item);
}

let temporaryFps: boolean | undefined;
function showFpsSetting() {
  fps.setAttribute("aria-checked", String(temporaryFps ?? fpsEnabled()));
}
showFpsSetting();
window.addEventListener("pageshow", showFpsSetting);
window.addEventListener("storage", showFpsSetting);
fps.onclick = () => {
  const enabled = fps.getAttribute("aria-checked") !== "true";
  fps.setAttribute("aria-checked", String(enabled));
  // Some TV browsers block storage. In that case carry the choice in the game links.
  temporaryFps = saveFpsSetting(enabled) ? undefined : enabled;
  for (const link of list.querySelectorAll("a")) link.search = temporaryFps === undefined ? "" : `?fps=${Number(enabled)}`;
};

fullscreen.hidden = !document.fullscreenEnabled;
setupGameFrame(menu, list);
setupFullscreen(() => {
  fullscreen.querySelector("span")!.textContent = isFullscreen() ? "Exit full screen" : "Full screen";
});
fullscreen.onclick = async () => {
  try {
    await toggleFullscreen();
  } catch {
    fullscreen.hidden = true;
    fps.focus();
  }
};

const keyboard = createKeyboard();
list.querySelector("a")?.focus({ preventScroll: true });
window.addEventListener("keydown", (event) => {
  if (menu.hidden) return;
  const dx = Number(keyboard.wasPressed("ArrowRight")) - Number(keyboard.wasPressed("ArrowLeft"));
  const dy = Number(keyboard.wasPressed("ArrowDown")) - Number(keyboard.wasPressed("ArrowUp"));
  if (!dx && !dy) return;
  event.preventDefault();
  navigateFocus(menu, dx, dy);
});
