import { playTone as oscillator } from "#shared/audio/tone";
import { navigateFocus } from "#shared/input/focus";
import { createKeyboard } from "#shared/input/keyboard";
import { createFpsCounter, fpsEnabled } from "./fps";
import { isFullscreen, setupFullscreen, toggleFullscreen } from "./fullscreen";
import { icon } from "./icons";
import "./play.css";

function showFps() {
  const counter = createFpsCounter(document.body);
  let request = 0;
  function tick(now: number) {
    counter.frame(now);
    request = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(request);
    if (fpsEnabled() && !document.hidden) request = requestAnimationFrame(tick);
  }
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();
}

function controls() {
  const keyboard = createKeyboard();
  window.addEventListener("keydown", (event) => {
    const dx = Number(keyboard.wasPressed("ArrowRight")) - Number(keyboard.wasPressed("ArrowLeft"));
    const dy = Number(keyboard.wasPressed("ArrowDown")) - Number(keyboard.wasPressed("ArrowUp"));
    if (event.defaultPrevented || (!dx && !dy)) return;
    event.preventDefault();
    navigateFocus(document.body, dx, dy);
  });
  const full = document.querySelector<HTMLButtonElement>("[data-fullscreen]")!;
  full.hidden = !document.fullscreenEnabled;
  function update() {
    const active = isFullscreen();
    full.innerHTML = icon(active ? "close" : "full");
    full.setAttribute("aria-label", active ? "Izađi iz cijelog zaslona" : "Cijeli zaslon");
  }
  setupFullscreen(update);
  full.onclick = async () => {
    try {
      await toggleFullscreen();
    } catch {
      full.hidden = true;
      document.querySelector<HTMLButtonElement>("[data-sound]")?.focus();
    }
  };
}

export function setupPlay(musicUrl?: string) {
  controls();
  showFps();
  const button = document.querySelector<HTMLButtonElement>("[data-sound]")!;
  const speech = window.speechSynthesis;
  let enabled = true;
  let music: HTMLAudioElement | undefined;
  let context: AudioContext | undefined;
  function resumeMusic() {
    if (enabled && !document.hidden && music?.paused) void music.play().catch(() => {});
  }
  if (musicUrl) {
    // Wait for a user gesture before loading the track. The sound button handles mute before this click bubbles.
    window.addEventListener("click", () => {
      if (!enabled || document.hidden) return;
      if (!music) {
        music = new Audio(musicUrl);
        music.loop = true;
      }
      resumeMusic();
    });
    window.addEventListener("pageshow", resumeMusic);
  }
  function unlock() {
    if (!enabled || !window.AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state === "suspended") void context.resume().catch(() => {});
    } catch {
      // Some TV browsers expose Web Audio without a working output device.
    }
  }
  function quiet() {
    music?.pause();
    speech?.cancel();
    if (context) void context.close().catch(() => {});
    context = undefined;
  }
  function updateSound() {
    button.innerHTML = icon(enabled ? "sound" : "silent");
    button.setAttribute("aria-label", enabled ? "Isključi zvuk" : "Uključi zvuk");
  }
  updateSound();
  button.onclick = () => {
    enabled = !enabled;
    if (enabled) cue("tap");
    else quiet();
    updateSound();
  };
  window.addEventListener("click", unlock, true);
  window.addEventListener("pagehide", quiet);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) quiet();
    else resumeMusic();
  });

  // Prime the device voice list. Some browsers populate it asynchronously.
  speech?.getVoices();
  function speak(text: string) {
    if (!enabled || document.hidden || !speech || !window.SpeechSynthesisUtterance) return;
    const voice = speech.getVoices().find((v) => /^hr(?:[-_]|$)/i.test(v.lang));
    if (!voice) return;
    speech.cancel();
    const line = new SpeechSynthesisUtterance(text);
    line.voice = voice;
    line.lang = "hr-HR";
    line.rate = 0.9;
    speech.speak(line);
  }
  function playTone(startHz: number, endHz: number, durationSeconds: number, delaySeconds = 0, type: OscillatorType = "sine") {
    if (!enabled || document.hidden) return;
    if (!context) unlock();
    if (context) oscillator(context, startHz, endHz, durationSeconds, delaySeconds, 0.11, type);
  }
  function cue(kind: "tap" | "good" | "win" | "retry") {
    if (kind === "tap") playTone(370, 580, 0.13);
    if (kind === "retry") playTone(305, 195, 0.24);
    if (kind === "good" || kind === "win") {
      playTone(565, 835, 0.23);
      playTone(880, 1050, 0.36, 0.1);
      if (kind === "win") playTone(790, 1580, 0.6, 0.32, "triangle");
    }
  }
  return { speak, cue, playTone };
}
