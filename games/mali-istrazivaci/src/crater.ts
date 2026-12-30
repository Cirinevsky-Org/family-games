import { shuffled } from "#shared/engine/shuffle";
import { icon } from "#shared/ui/icons";
import { bowl, horizon, landscape, radii, position, type Mark } from "./craterArt";
import { oval, path, repeat, sparkle, symbol } from "./sceneArt";
import { instructions } from "./prompts";
import type { sound } from "./sound";
import "./crater.css";

export class MoonSurface {
  readonly marks: Mark[] = [];
  private sizes: number[] = [];
  private last = -1;
  private compared = false;
  private landedSizes = new Set<number>();

  clear() {
    this.landedSizes.clear();
    this.marks.length = 0;
  }

  nextSize() {
    if (!this.sizes.length) {
      this.sizes = shuffled([0, 1, 2]);
      if (this.sizes[0] === this.last) this.sizes.push(this.sizes.shift()!);
    }
    this.last = this.sizes.shift()!;
    return this.last;
  }

  land(mark: Mark, removeCovered?: (index: number) => void) {
    // Keep isolated craters forever. Merge repeated hits under the new rim, even in a long session.
    const [x, y, size] = mark;
    this.landedSizes.add(size);
    const compare = !this.compared && this.landedSizes.has(0) && this.landedSizes.has(2);
    for (let i = this.marks.length - 1; i >= 0; i--) {
      const [oldX, oldY, oldSize] = this.marks[i]!;
      if (oldSize > size || Math.hypot((x - oldX) * 2, (y - oldY) * 1.5) > radii[size]! * 0.72) continue;
      this.marks.splice(i, 1);
      removeCovered?.(i);
    }
    this.marks.push(mark);
    if (compare) this.compared = true;
    return compare;
  }
}

interface Shot {
  mark: Mark;
  effect: SVGGElement;
  age: number;
}

const trail = path("M-12 1L0 -145 13 1Z", "#ff8438") + path("M-8 0L0 -98 8 0Z", "#ffe974") + symbol("stones", 0, 0, 39);
function burst(size: number) {
  return (
    `<g>${sparkle}</g>` +
    repeat(6 + size * 5, (i) => (i % 2 ? oval(0, 0, 12, 10, "#f7f3ff") : path("M-3 1 -2 -3 2 -4 4 0 2 3Z", i % 4 ? "#6678ac" : "#ffcb66")))
  );
}

export function craterGame(panel: HTMLElement, audio: ReturnType<typeof sound>, leave: () => void, save: (marks: Mark[]) => void) {
  const root = panel.querySelector<HTMLElement>("#moon-play")!;
  const field = root.querySelector<HTMLButtonElement>("#moon-field")!;
  const scene = field.querySelector("svg")!;
  const help = field.querySelector<HTMLElement>("#moon-help")!;
  const clear = root.querySelector<HTMLButtonElement>("#moon-clear")!;
  const next = root.querySelector<HTMLButtonElement>("#moon-leave")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const shots: Shot[] = [];
  let surface = new MoonSurface();
  let w = 0,
    h = 0;
  let x = 0.5,
    y = 0.4;
  let dirty = false;
  let marks: SVGGElement, aim: SVGGElement, effects: SVGGElement;
  clear.insertAdjacentHTML("afterbegin", icon("reset"));
  next.insertAdjacentHTML("beforeend", icon("next"));
  next.onclick = leave;

  function moveAim() {
    const target = position([x, y, 0], w, h);
    aim.setAttribute("transform", `translate(${target.x} ${target.y}) scale(${Math.min(w, h) / 420})`);
  }

  function draw() {
    w = field.clientWidth;
    h = field.clientHeight;
    if (!w || !h) return;
    scene.innerHTML =
      landscape(w, h) +
      `
      <g class="marks">${surface.marks.map((m) => bowl(m, w, h)).join("")}</g>
      <g class="effects"></g>
      <g class="aim" fill="none" stroke="#1b2b5a" stroke-width="6">
        <circle r="19"/><path d="M-26 0H-14 M14 0H26 M0 -26V-14 M0 14V26"/>
        <g stroke="#ffdf53" stroke-width="3"><circle r="19"/><path d="M-26 0H-14 M14 0H26 M0 -26V-14 M0 14V26"/></g>
        <circle r="3" fill="white" stroke-width="2"/>
      </g>`;
    marks = scene.querySelector(".marks")!;
    effects = scene.querySelector(".effects")!;
    aim = scene.querySelector(".aim")!;
    for (const shot of shots) effects.append(shot.effect);
    moveAim();
  }

  const resize = new ResizeObserver(() => {
    if (!root.hidden && field.clientWidth && field.clientHeight && (w !== field.clientWidth || h !== field.clientHeight)) draw();
  });

  function land(mark: Mark) {
    const compare = surface.land(mark, (i) => marks.children[i]!.remove());
    marks.insertAdjacentHTML("beforeend", bowl(mark, w, h));
    dirty = true;
    audio.impact(mark[2]);
    if (compare) audio.narrate("play-crater", instructions.crater);
  }

  function shoot() {
    help.hidden = true;
    const mark: Mark = [x, y, surface.nextSize()];
    if (reduced.matches) {
      land(mark);
      return;
    }
    const effect = document.createElementNS("http://www.w3.org/2000/svg", "g");
    effect.innerHTML = trail;
    effect.setAttribute("visibility", "hidden");
    effects.append(effect);
    shots.push({ mark, effect, age: -0.39 });
    audio.flyby();
  }

  field.onclick = (event) => {
    if (event.detail) {
      x = Math.max(0, Math.min(1, event.clientX / w));
      y = Math.max(0, Math.min(1, (event.clientY / h - horizon) / (1 - horizon)));
      moveAim();
    }
    shoot();
  };

  function reset() {
    surface.clear();
    shots.length = 0;
    marks.replaceChildren();
    effects.replaceChildren();
    scene.style.transform = "";
    x = 0.5;
    y = 0.4;
    moveAim();
    help.hidden = false;
    field.focus();
  }
  clear.onclick = () => {
    savePicture();
    reset();
  };

  function frame(dt: number) {
    if (!shots.length) return;
    let shake = 0;
    for (const shot of shots) {
      const { mark, effect } = shot;
      const flying = shot.age < 0;
      shot.age = reduced.matches ? 1 : shot.age + dt;
      const { x: tx, y: ty, r } = position(mark, w, h);
      const t = shot.age;
      if (t < 0) {
        const distance = (-t / 0.39) * (ty + 25);
        const slope = (tx > w / 2 ? 1 : -1) * Math.min(0.57, (w * 0.45) / (ty + 25));
        effect.removeAttribute("visibility");
        effect.setAttribute(
          "transform",
          `translate(${tx - slope * distance} ${ty - distance}) rotate(${(-Math.atan(slope) * 180) / Math.PI}) scale(${r / 50})`,
        );
        continue;
      }
      if (flying) {
        land(mark);
        effect.innerHTML = burst(mark[2]);
      }
      if (t >= 0.74) {
        effect.remove();
        continue;
      }
      if (mark[2] === 2) shake = Math.max(shake, Math.max(0, 1 - t / 0.24));
      effect.setAttribute("transform", `translate(${tx} ${ty}) scale(${r / 50})`);
      const p = t / 0.74;
      effect.setAttribute("opacity", String(1 - p * p));
      const bits = effect.children;
      bits[0]!.setAttribute("transform", `scale(${Math.max(0, 6 - 24 * p)})`);
      for (let i = 1; i < bits.length; i++) {
        const angle = (Math.PI * (i - 0.5)) / (bits.length - 1);
        const dx = Math.cos(angle) * (32 + 58 * p);
        const dy = Math.sin(angle) * 4 * p * (1 - p) * (i % 2 ? 34 : 88);
        bits[i]!.setAttribute("transform", `translate(${dx} ${-dy}) scale(${i % 2 ? 0.3 + p : 1})`);
      }
    }
    while (shots[0] && shots[0].age >= 0.74) shots.shift();
    scene.style.transform = shake ? `translateY(${Math.sin(shake * 22) * shake * 4}px)` : "";
  }

  function savePicture() {
    if (!dirty) return;
    save(surface.marks.slice());
    dirty = false;
  }

  return {
    get open() {
      return !root.hidden;
    },
    start() {
      root.hidden = false;
      surface = new MoonSurface();
      const touch = matchMedia("(pointer: coarse)").matches;
      help.textContent = touch ? "Dodirni Mjesec!" : "Ciljaj i baci kamen!";
      if (touch) help.append(document.querySelector("#gesture .glove")!.cloneNode(true));
      draw();
      reset();
      resize.observe(field);
    },
    close() {
      savePicture();
      resize.disconnect();
      surface.clear();
      shots.length = 0;
      marks.replaceChildren();
      effects.replaceChildren();
      root.hidden = true;
      scene.replaceChildren();
      scene.style.transform = "";
    },
    pause(value: boolean) {
      if (value) savePicture();
      else field.focus();
    },
    steer(dx: number, dy: number) {
      if (dy < 0 && (document.activeElement === clear || document.activeElement === next)) {
        field.focus();
        return true;
      }
      if (document.activeElement !== field) return false;
      help.hidden = true;
      const margin = Math.min(w, h) * 0.07;
      x = Math.max(margin / w, Math.min(1 - margin / w, x + dx * 0.08));
      const left = clear.getBoundingClientRect();
      const right = next.getBoundingClientRect();
      const bottom = x * w < left.right + margin || x * w > right.left - margin ? left.top : h;
      const limit = 1 - (h - bottom + margin) / (h * (1 - horizon));
      if (dy > 0 && y >= limit) {
        (x < 0.5 ? clear : next).focus();
        return true;
      }
      if (dy < 0 && y <= 0.01) return false;
      y = Math.max(0, Math.min(limit, y + dy * 0.14));
      moveAim();
      return true;
    },
    frame,
  };
}
