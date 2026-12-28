import "./fps.css";

const key = "family-games.fps";

export function fpsEnabled() {
  const override = new URLSearchParams(location.search).get("fps");
  if (override !== null) return override === "1";
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function saveFpsSetting(enabled: boolean) {
  try {
    localStorage.setItem(key, enabled ? "1" : "0");
    return true;
  } catch {
    return false;
  }
}

export function createFpsCounter(stage: HTMLElement) {
  const badge = document.createElement("span");
  badge.className = "fps-counter";
  badge.hidden = true;
  stage.append(badge);
  let enabled = fpsEnabled();
  let start: number | undefined;
  let frames = 0;

  function reset() {
    badge.hidden = true;
    start = undefined;
    frames = 0;
  }

  function frame(timestamp?: number) {
    if (!enabled || document.hidden) return;
    const now = timestamp ?? performance.now();
    if (start === undefined) {
      start = now;
      badge.textContent = "– FPS";
      badge.hidden = false;
      return;
    }
    frames++;
    const elapsed = now - start;
    if (elapsed < 1000) return;
    const label = `${Math.round((frames * 1000) / elapsed)} FPS`;
    if (badge.textContent !== label) badge.textContent = label;
    start = now;
    frames = 0;
  }

  document.addEventListener("visibilitychange", reset);
  window.addEventListener("pageshow", () => {
    enabled = fpsEnabled();
    reset();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      enabled = fpsEnabled();
      reset();
    }
  });
  return { frame, reset };
}
