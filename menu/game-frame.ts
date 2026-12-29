import { wantsFullscreen } from "#shared/ui/fullscreen";

// The browser exits fullscreen when the top-level document navigates.
// Keep that document and replace only the game, preserving its own JS, CSS and audio lifetime.
export function setupGameFrame(menu: HTMLElement, list: HTMLUListElement) {
  const menuTitle = document.title;
  let active: HTMLAnchorElement | undefined;
  let frame: HTMLIFrameElement | undefined;

  function open(link: HTMLAnchorElement) {
    active = link;
    const game = document.createElement("iframe");
    game.id = "family-game";
    game.title = link.querySelector("h2")!.textContent!;
    game.src = link.href;
    game.allowFullscreen = true;
    game.onload = () => game.contentWindow?.focus();
    document.title = game.title;
    menu.hidden = true;
    document.body.append(game);
    frame = game;
  }

  list.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a.menu-card") : null;
    if (!link || !document.fullscreenEnabled || !wantsFullscreen()) return;
    event.preventDefault();
    history.pushState({ familyGame: link.href }, "", link.href);
    open(link);
  });

  window.addEventListener("popstate", (event) => {
    frame?.remove();
    frame = undefined;
    const next = Array.from(list.querySelectorAll("a")).find((link) => link.href === event.state?.familyGame);
    if (next) {
      open(next);
      return;
    }
    document.title = menuTitle;
    menu.hidden = false;
    active?.focus();
    active = undefined;
  });
}
