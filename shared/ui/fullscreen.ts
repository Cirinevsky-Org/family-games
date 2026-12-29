const preference = "family-games.fullscreen";
const inMenu = window.frameElement?.id === "family-game";
const owner = inMenu ? window.parent.document : document;

export function isFullscreen() {
  return !!owner.fullscreenElement;
}

export function wantsFullscreen() {
  if (isFullscreen()) return true;
  try {
    return sessionStorage.getItem(preference) === "1";
  } catch {
    return false;
  }
}

async function enterFullscreen() {
  const root = owner.documentElement;
  try {
    await root.requestFullscreen({ navigationUI: "hide" });
  } catch {
    await root.requestFullscreen();
  }
}

function remember(active: boolean) {
  try {
    if (active) sessionStorage.setItem(preference, "1");
    else sessionStorage.removeItem(preference);
  } catch {
    // Games launched inside the fullscreen menu also work when storage is disabled.
  }
}

export async function toggleFullscreen() {
  document.removeEventListener("click", resume);
  if (isFullscreen()) {
    // A reload can happen before the browser delivers fullscreenchange.
    remember(false);
    await owner.exitFullscreen();
  } else await enterFullscreen();
  remember(isFullscreen());
}

export function returnToMenu() {
  if (inMenu) window.parent.history.back();
  else location.assign("../../");
}

function resume() {
  if (!isFullscreen() && wantsFullscreen()) void enterFullscreen().catch(() => {});
}

export function setupFullscreen(update: () => void) {
  if (inMenu) {
    update();
    // A listener on the parent would otherwise keep the entire game alive after leaving.
    owner.addEventListener("fullscreenchange", update);
    window.addEventListener("pagehide", () => owner.removeEventListener("fullscreenchange", update));
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element) || !event.target.closest('a[href="../../"]')) return;
      event.preventDefault();
      returnToMenu();
    });
    return;
  }
  document.addEventListener("fullscreenchange", () => {
    remember(isFullscreen());
    update();
  });
  // A reload or direct game link creates a new document. Wait for a user gesture.
  function restore() {
    update();
    if (document.fullscreenEnabled && wantsFullscreen() && !isFullscreen()) document.addEventListener("click", resume, { once: true });
  }
  window.addEventListener("pageshow", restore);
  restore();
}
