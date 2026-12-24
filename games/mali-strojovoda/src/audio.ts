import type { Bell } from "./route";
import diesel from "../assets/engines/diesel.mp3";
import electric from "../assets/engines/electric.mp3";
import steam from "../assets/engines/steam.mp3";
import toot from "../assets/engines/toot.mp3";
import whistle from "../assets/engines/whistle.mp3";
import hornUrl from "../assets/truba.mp3";
import musicUrl from "../assets/pruga.mp3";
let music: HTMLAudioElement | undefined;
let musicGain: GainNode | undefined;
let musicEnabled = true;
export function musicOn() {
  return musicEnabled;
}
export function toggleMusic() {
  musicEnabled = !musicEnabled;
}
export function playMusic(playing: boolean) {
  if (!playing || !enabled || !context || !musicEnabled || document.hidden) {
    music?.pause();
    return;
  }
  if (!music) {
    music = new Audio(musicUrl);
    music.loop = true;
    musicGain = context.createGain();
    musicGain.gain.value = 0.26;
    context.createMediaElementSource(music).connect(musicGain).connect(context.destination);
  }
  if (music.paused) void music.play().catch(() => {});
}
let context: AudioContext | undefined;
let enabled = true;
let effects: GainNode | undefined;
let speaking = false;
export function speechContext() {
  return enabled ? context : undefined;
}
export function lowerEffects(active: boolean) {
  if (speaking === active) return;
  speaking = active;
  if (effects && context) effects.gain.setTargetAtTime(active ? 0.45 : 1, context.currentTime, 0.035);
  if (musicGain && context) musicGain.gain.setTargetAtTime(active ? 0.1 : 0.26, context.currentTime, 0.12);
}
export function unlock() {
  if (!enabled || !window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    effects = context.createGain();
    effects.connect(context.destination);
  }
  if (context.state === "suspended") void context.resume().catch(() => {});
}
export function audioOn() {
  return enabled;
}
export function toggleAudio() {
  enabled = !enabled;
  if (enabled) {
    unlock();
    if (selected !== undefined) loadHorn(selected);
    sound("tick");
  } else {
    stopMotor();
    void context?.suspend().catch(() => {});
  }
}
function note(freq: number, seconds: number, volume: number, type: OscillatorType, delay = 0, to = freq) {
  if (!enabled || !context) return;
  const osc = context.createOscillator(),
    gain = context.createGain();
  const t = context.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.03, seconds * 0.3));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain);
  gain.connect(effects!);
  osc.start(t);
  osc.stop(t + seconds);
}
function stationChime() {
  for (const [f, delay] of [
    [830.61, 0],
    [622.25, 0.41],
  ] as const) {
    note(f, 1.36, 0.19, "sine", delay);
    note(f * 2.01, 0.78, 0.055, "sine", delay);
    note(f * 3.94, 0.3, 0.026, "sine", delay);
  }
}
const engines = [
  { loop: steam, horn: whistle, idleRate: 0.35, fullRate: 0.93 },
  { loop: diesel, horn: hornUrl, idleRate: 0.72, fullRate: 1.12 },
  { loop: electric, horn: toot, idleRate: 0.46, fullRate: 0.92 },
];
let selected: number | undefined;
let hornSample: Promise<AudioBuffer | undefined> | undefined;
let motorSample: AudioBuffer | undefined;
let loadingMotor: Promise<AudioBuffer | undefined> | undefined;
let running: { source: AudioBufferSourceNode; gain: GainNode; speed: number } | undefined;

async function sample(ctx: AudioContext, url: string) {
  try {
    const response = await fetch(url);
    if (response.ok) return await ctx.decodeAudioData(await response.arrayBuffer());
  } catch {
    // Missing audio should never interrupt a trip.
  }
}
export function loadHorn(engine: number) {
  if (engine !== selected) {
    stopMotor();
    stopHorn();
    selected = engine;
    hornSample = undefined;
    motorSample = undefined;
    loadingMotor = undefined;
  }
  if (!enabled || !context) return;
  const sounds = engines[engine]!;
  hornSample ??= sample(context, sounds.horn);
  if (!motorSample && !loadingMotor) {
    const request = sample(context, sounds.loop);
    loadingMotor = request;
    void request.then((buffer) => {
      if (request !== loadingMotor) return;
      loadingMotor = undefined;
      motorSample = buffer;
    });
  }
}
function stopMotor() {
  if (!running || !context) return;
  const { source, gain } = running;
  running = undefined;
  const now = context.currentTime;
  gain.gain.setTargetAtTime(0, now, 0.014);
  source.stop(now + 0.08);
  if (!enabled) gain.disconnect();
}
export function motor(engine: number, speed: number) {
  if (!enabled || !context || !effects || !motorSample || engine !== selected || speed <= 0 || document.hidden) {
    stopMotor();
    return;
  }
  if (running?.speed === speed) return;
  const sounds = engines[engine]!;
  const throttle = Math.min(1, speed / 260);
  const rate = sounds.idleRate + (sounds.fullRate - sounds.idleRate) * throttle;
  if (!running) {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = motorSample;
    source.loop = true;
    source.playbackRate.value = rate;
    gain.gain.value = 0;
    source.connect(gain).connect(effects);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start();
    running = { source, gain, speed };
  }
  running.speed = speed;
  running.source.playbackRate.setTargetAtTime(rate, context.currentTime, 0.05);
  running.gain.gain.setTargetAtTime(0.06 + 0.12 * throttle, context.currentTime, 0.05);
}
let playingHorn: AudioBufferSourceNode | undefined;
let hornRevision = 0;
export function stopHorn() {
  hornRevision++;
  playingHorn?.stop();
  playingHorn = undefined;
}
async function horn() {
  if (!enabled || !context || !effects || playingHorn || selected === undefined) return;
  const rev = ++hornRevision;
  hornSample ??= sample(context, engines[selected]!.horn);
  const buffer = await hornSample;
  if (!buffer && rev === hornRevision) hornSample = undefined;
  if (!buffer || rev !== hornRevision || !enabled) return;
  const node = context.createBufferSource(),
    gain = context.createGain();
  gain.gain.value = 0.65;
  node.buffer = buffer;
  node.connect(gain).connect(effects);
  node.onended = () => {
    node.disconnect();
    gain.disconnect();
    if (playingHorn === node) playingHorn = undefined;
  };
  node.start();
  playingHorn = node;
}
export function sound(event: Bell) {
  if (event === "arrival") stationChime();
  else if (event === "horn") void horn();
  else if (event === "start" || event === "whistle") {
    const f = event === "start" ? 523 : 660;
    for (const d of [0, 0.24]) {
      note(f, d ? 0.63 : 0.26, 0.085, "sine", d, f * 1.03);
      note(f * 1.26, d ? 0.6 : 0.24, 0.049, "sine", d, f * 1.29);
    }
  } else if (event === "stop") note(360, 0.3, 0.042, "triangle", 0, 95);
  else if (event === "switch") {
    note(240, 0.12, 0.08, "triangle");
    note(510, 0.18, 0.09, "triangle", 0.09);
  } else if (event === "tick") note(720, 0.15, 0.07, "sine", 0, 1010);
  else {
    const notes = event === "win" ? [523, 659, 784, 1047, 784, 1047] : event === "done" ? [659, 880, 1047] : [494, 392];
    notes.forEach((f, i) => note(f, 0.52, 0.085, "sine", 0.14 * i));
  }
}
export function railBeat(engine: number) {
  note(engine === 0 ? 102 : 82, 0.125, 0.038, "triangle", 0, 45);
  note(265, 0.04, 0.013, "triangle", 0.075, 108);
}
