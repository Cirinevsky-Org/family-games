const pending = "family-games.fullscreen";

async function enterFullscreen() {
  const root = document.documentElement;
  try {
    await root.requestFullscreen({ navigationUI: "hide" });
  } catch {
    await root.requestFullscreen();
  }
}

export function toggleFullscreen() {
  document.removeEventListener("click", resume);
  return document.fullscreenElement ? document.exitFullscreen() : enterFullscreen();
}

// Each game is a separate document. Carry the request across just the next navigation.
export function rememberFullscreen() {
  try {
    if (document.fullscreenElement) sessionStorage.setItem(pending, "1");
    else sessionStorage.removeItem(pending);
  } catch {
    // The game's own fullscreen button still works with storage disabled.
  }
}

function resume() {
  if (!document.fullscreenElement) void enterFullscreen().catch(() => {});
}

export function resumeFullscreenOnClick() {
  try {
    if (!sessionStorage.getItem(pending)) return;
    sessionStorage.removeItem(pending);
  } catch {
    return;
  }
  if (document.fullscreenEnabled) document.addEventListener("click", resume, { once: true });
}
