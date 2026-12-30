import { setupPlay } from "#shared/ui/play";
import { playTone as tone } from "#shared/audio/tone";
import { type Item } from "./expedition";
import type { explanations } from "./prompts";
import orbit from "../assets/orbit.mp3";

type Line =
  | Item
  | `play-${Exclude<Item, "dawn">}`
  | keyof typeof explanations
  | "start"
  | "near"
  | "land"
  | "done"
  | "puzzle"
  | "bravo"
  | "super"
  | "great";
const clips = import.meta.glob<string>("../assets/*.mp3", { eager: true, query: "?url", import: "default" });
const musicLevel = 0.65;
const underVoice = 0.24;

export function sound() {
  const { cue, playTone, speak } = setupPlay();
  const music = new Audio(orbit);
  // webOS has one media decoder. Stream the long loop and decode only the current line in Web Audio.
  music.loop = true;
  music.volume = musicLevel;
  let enabled = true;
  let paused = true;
  let pending: { line: Line; text: string; request?: AbortController } | undefined;
  let voice: AudioBufferSourceNode | undefined;
  let fallback: HTMLAudioElement | undefined;
  let queued: Line | undefined;
  let context: AudioContext | undefined;
  let engine: OscillatorNode | undefined;
  let noise: AudioBuffer | undefined;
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
      noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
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
  function stopVoice() {
    pending?.request?.abort();
    pending = undefined;
    if (voice) {
      voice.onended = null;
      voice.stop();
      voice.disconnect();
      voice = undefined;
    }
    if (fallback) {
      fallback.onended = fallback.onerror = null;
      fallback.pause();
      fallback = undefined;
      if (enabled && !paused) void music.play().catch(() => {});
    }
    window.speechSynthesis?.cancel();
    music.volume = musicLevel;
  }
  function finished() {
    stopVoice();
    if (queued) narrate(queued);
  }
  function playFallback(player: HTMLAudioElement) {
    function failed() {
      if (player !== fallback || paused || !enabled) return;
      const text = pending?.text;
      finished();
      if (text) speak(text);
    }
    player.onerror = failed;
    void player.play().catch(failed);
  }
  async function playLine() {
    if (!pending || pending.request || !enabled || paused) return;
    const current = pending;
    const request = new AbortController();
    current.request = request;
    const clip = clips["../assets/" + current.line + ".mp3"];
    if (context && clip) {
      try {
        const response = await fetch(clip, { signal: request.signal });
        if (!response.ok) throw new Error("Missing narration");
        const buffer = await context.decodeAudioData(await response.arrayBuffer());
        if (pending !== current) return;
        voice = context.createBufferSource();
        voice.buffer = buffer;
        voice.connect(context.destination);
        voice.onended = finished;
        music.volume = underVoice;
        voice.start();
        return;
      } catch {
        if (pending !== current) return;
      }
    }
    if (clip) {
      music.pause();
      fallback = new Audio(clip);
      fallback.onended = finished;
      if (!paused && enabled) playFallback(fallback);
      return;
    }
    finished();
    if (current.text) speak(current.text);
  }
  function narrate(line: Line, text = "") {
    if (line === "near" && pending?.line === "start" && enabled) {
      queued = line;
      return;
    }
    queued = undefined;
    stopVoice();
    pending = { line, text };
    void playLine();
  }
  function update() {
    if (paused || !enabled) {
      music.pause();
      fallback?.pause();
      window.speechSynthesis?.cancel();
      if (context) void context.suspend().catch(() => {});
      return;
    }
    startEngine();
    if (context) void context.resume().catch(() => {});
    if (fallback) playFallback(fallback);
    else void music.play().catch(() => {});
    void playLine();
  }
  document.querySelector("[data-sound]")!.addEventListener("click", () => {
    enabled = !enabled;
    update();
  });
  function motor(throttle: number, ground: boolean) {
    if (!engine || !gain || !context || paused || !enabled) return;
    const power = Math.abs(throttle);
    if (driving === ground && Math.abs(lastPower - power) < 0.002) return;
    driving = ground;
    lastPower = power;
    const now = context.currentTime;
    engine.frequency.setTargetAtTime(ground ? 58 + power * 29 : 75 + power * 78, now, 0.07);
    gain.gain.setTargetAtTime(power * (ground ? 0.048 : 0.065), now, 0.05);
  }
  function impact(size: number) {
    if (!enabled || paused || !context || !noise) return;
    const now = context.currentTime;
    const duration = 0.19 + size * 0.13;
    tone(context, 195 - size * 31, 65 - size * 17, duration, 0, 0.12 + size * 0.035, "sine");
    const dust = context.createBufferSource();
    dust.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(270, now + duration);
    const volume = context.createGain();
    volume.gain.setValueAtTime(0.085 + size * 0.022, now);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    dust.connect(filter).connect(volume).connect(context.destination);
    dust.start(now, 0, duration);
  }
  return {
    impact,
    flyby() {
      if (context && enabled && !paused) tone(context, 940, 140, 0.43, 0, 0.046, "triangle");
    },
    narrate,
    dismiss: stopVoice,
    cue,
    motor,
    launch: () => playTone(87, 410, 0.65, 0, "triangle"),
    pause(value: boolean) {
      paused = value;
      update();
    },
  };
}
