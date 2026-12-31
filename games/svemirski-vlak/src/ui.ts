import { playTone } from "#shared/audio/tone";
import type { createWorld } from "./world";
export type Pictures = ReturnType<typeof createWorld>["pics"];
export type Later = (t: number, cb: () => void) => void;
export const $ = (id: string) => document.getElementById(id)!;
export function show(id: string, on = true) {
  $(id).hidden = !on;
}
export function say(id: string, text: string) {
  $(id).textContent = text;
}
let sound: AudioContext | undefined,
  mute = false;
export function enableAudio() {
  try {
    sound ??= new AudioContext();
    void sound.resume().catch(() => {});
  } catch {
    /* Allow silent play if audio is unavailable. */
  }
}
export function toggleSound() {
  mute = !mute;
  $("sound")
    .querySelector("use")!
    .setAttribute("href", mute ? "#quiet" : "#audio");
  $("sound").ariaLabel = mute ? "Uključi zvuk" : "Isključi zvuk";
  pop();
}
window.addEventListener("pagehide", () => {
  void sound?.close();
  sound = undefined;
});
export function button(parent: string, cls: string, label: string, url: string, fn: () => void) {
  const b = document.createElement("button");
  b.className = cls;
  b.ariaLabel = label;
  if (url) {
    const img = new Image();
    img.src = url;
    img.alt = "";
    b.append(img);
  }
  b.onclick = fn;
  $(parent).append(b);
  return b;
}
export function chirp(start: number, end: number, duration: number, vol = 0.09, type: OscillatorType = "sine", delay = 0) {
  if (!sound || mute || document.hidden) return;
  playTone(sound, start, end, duration, delay, vol, type);
}
export function pop() {
  chirp(280, 1260, 0.28, 0.11);
}

export function burst(x = innerWidth * 0.5, y = innerHeight * 0.44, char = "✦") {
  for (let j = 0; j < 20; j++) {
    const el = document.createElement("b"),
      a = j * 2.39,
      r = Math.min(innerHeight, innerWidth) * (0.15 + Math.random() * 0.27);
    el.className = "spark";
    el.textContent = char;
    el.style.cssText = "left:" + x + "px;top:" + y + "px;color:" + ["#ff6ea5", "#ffdb52", "#80edff", "#b7fd70"][j % 4];
    document.body.appendChild(el);
    const anim = el.animate(
      [
        { transform: "scale(.25)" },
        { transform: "translate(" + Math.sin(a) * r + "px," + Math.cos(a) * r + "px) rotate(45deg)", opacity: 1, offset: 0.71 },
        { transform: "translate(" + Math.sin(a) * r * 1.14 + "px," + (Math.cos(a) * r * 1.14 + 57) + "px) scale(.3)", opacity: 0 },
      ],
      { duration: 880 + Math.random() * 240, easing: "ease-out" },
    );
    anim.onfinish = () => el.remove();
  }
}
export function wobble(el: HTMLElement) {
  el.animate([{ rotate: "0deg" }, { rotate: "-10deg" }, { rotate: "8deg" }, { rotate: "0deg" }], { duration: 280 });
}
export function imageOf(url: string, cls: string) {
  const a = new Image();
  a.src = url;
  a.alt = "";
  a.className = cls;
  return a;
}
