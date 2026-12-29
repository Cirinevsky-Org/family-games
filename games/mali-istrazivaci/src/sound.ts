import { setupPlay } from "#shared/ui/play";
import { cruise, drive, type Item } from "./expedition";
import orbit from "../assets/orbit.mp3";

type Line = Item | "start" | "near" | "land" | "done";
const clips = import.meta.glob<string>("../assets/*.mp3", { eager: true, query: "?url", import: "default" });

export function sound() {
  const { cue, playTone, speak } = setupPlay();
  const music = new Audio(orbit);
  const voice = new Audio();
  music.loop = true;
  music.volume = 0.36;
  let enabled = true;
  let paused = true;
  let pending: Line | undefined;
  let text = "";
  let queued: Line | undefined;
  let context: AudioContext | undefined;
  let engine: OscillatorNode | undefined;
  let gain: GainNode | undefined;
  let lastPower = -1;
  let driving = false;
  function startEngine() {
    if (context || !window.AudioContext) return;
    try {
      context = new AudioContext();
      engine = context.createOscillator();
      gain = context.createGain();
      gain.gain.value = 0;
      engine.type = "triangle";
      engine.connect(gain).connect(context.destination);
      const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const wind = context.createBufferSource();
      wind.buffer = noise;
      wind.loop = true;
      const filter = context.createBiquadFilter();
      filter.frequency.value = 720;
      wind.connect(filter).connect(gain);
      wind.start();
      engine.start();
    } catch {
      // The prerecorded tracks can still play without Web Audio.
    }
  }
  function narrate(line: Line, fallback = "") {
    if (line === "near" && pending === "start" && !voice.paused) {
      queued = line;
      return;
    }
    queued = undefined;
    pending = line;
    text = fallback;
    if (!enabled || paused) return;
    voice.pause();
    window.speechSynthesis?.cancel();
    const clip = clips["../assets/" + line + ".mp3"];
    if (!clip) {
      music.volume = 0.36;
      speak(fallback);
      return;
    }
    music.volume = 0.105;
    voice.src = clip;
    void voice.play().catch((error) => {
      if (error.name === "AbortError") return;
      music.volume = 0.36;
      if (fallback && enabled && !paused) speak(fallback);
    });
  }
  voice.onended = () => {
    pending = undefined;
    music.volume = 0.36;
    if (queued) narrate(queued);
  };
  function update() {
    if (paused || !enabled) {
      music.pause();
      voice.pause();
      window.speechSynthesis?.cancel();
      if (context) void context.suspend().catch(() => {});
      return;
    }
    startEngine();
    if (context) void context.resume().catch(() => {});
    void music.play().catch(() => {});
    if (pending) {
      const clip = clips["../assets/" + pending + ".mp3"];
      if (clip && voice.src.endsWith(clip)) void voice.play().catch(() => {});
      else narrate(pending, text);
    }
  }
  document.querySelector("[data-sound]")!.addEventListener("click", () => {
    enabled = !enabled;
    update();
  });
  function motor(speed: number, ground: boolean) {
    if (!engine || !gain || !context || paused || !enabled) return;
    const power = Math.abs(speed) / (ground ? drive : cruise);
    if (driving === ground && Math.abs(lastPower - power) < 0.002) return;
    driving = ground;
    lastPower = power;
    const now = context.currentTime;
    engine.frequency.setTargetAtTime(ground ? 58 + power * 29 : 75 + power * 78, now, 0.07);
    gain.gain.setTargetAtTime(power * (ground ? 0.048 : 0.065), now, 0.05);
  }
  return {
    narrate,
    dismiss(item: Item) {
      if (pending !== item) return;
      pending = undefined;
      voice.pause();
      window.speechSynthesis?.cancel();
      music.volume = 0.36;
    },
    cue,
    motor,
    launch: () => playTone(87, 410, 0.65, 0, "triangle"),
    pause(value: boolean) {
      paused = value;
      update();
    },
  };
}
