export function gestureGuide(root: HTMLElement) {
  const arrows = root.querySelectorAll("svg:first-child path");
  const shown = new Set<string>();
  let timer: number | undefined;
  let horizontal = 0;
  let vertical = 0;

  function point(x: number, y: number) {
    if (horizontal === Math.sign(x) && vertical === Math.sign(y)) return;
    horizontal = Math.sign(x);
    vertical = Math.sign(y);
    arrows[0]!.classList.toggle("lit", y > 0);
    arrows[1]!.classList.toggle("lit", x > 0);
    arrows[2]!.classList.toggle("lit", y < 0);
    arrows[3]!.classList.toggle("lit", x < 0);
  }

  function hide() {
    clearTimeout(timer);
    root.hidden = true;
    root.removeAttribute("data-demo");
  }

  function demo(vehicle: "rocket" | "rover") {
    const key = "family-games.mali-istrazivaci." + vehicle + "-guide";
    if (shown.has(key)) return;
    shown.add(key);
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {
      // With storage blocked, show each gesture once per game.
    }
    point(0, 0);
    root.style.removeProperty("left");
    root.style.removeProperty("top");
    root.dataset.demo = vehicle;
    root.hidden = false;
    timer = window.setTimeout(hide, 3200);
  }

  function touch(x: number, y: number) {
    hide();
    point(0, 0);
    root.style.left = x + "px";
    root.style.top = y + "px";
    root.hidden = false;
  }

  return { demo, touch, point, hide };
}
