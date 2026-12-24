import type { Match } from "./sport";

const phrases = import.meta.glob<string>(
  ["../assets/voice/*.mp3", "!../assets/voice/sport{CheerStrike,CheerSave,CheerBullseye,Finish}.mp3"],
  {
    eager: true,
    import: "default",
  },
);
const player = new Audio();
let context: AudioContext | undefined;
let enabled = true;
export function unlock() {
  if (!enabled || !window.AudioContext) return;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
  } catch {
    /* Audio effects are optional. */
  }
}
export function silence() {
  player.onended = null;
  player.pause();
}
export function toggle() {
  enabled = !enabled;
  if (!enabled) silence();
  else unlock();
  return enabled;
}
export function say(...queue: string[]) {
  silence();
  if (!enabled || !queue.length) return;
  const src = phrases["../assets/voice/sport" + queue.shift() + ".mp3"];
  if (!src) return;
  player.src = src;
  player.onended = () => say(...queue);
  void player.play().catch(() => {});
}
export function praisePlayer() {
  if (player.paused || player.ended) say("Bravo");
  else player.onended = () => say("Bravo");
}
function tone(hz: number, end: number, seconds: number, delay = 0, level = 0.08, type: OscillatorType = "sine") {
  if (!context || !enabled) return;
  const osc = context.createOscillator(),
    gain = context.createGain();
  const t = context.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + seconds);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(level, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(context.destination);
  osc.start(t);
  osc.stop(t + seconds);
}
export const sound: Match["sound"] = (kind) => {
  switch (kind) {
    case "win":
      [523, 659, 784, 1047].forEach((n, i) => tone(n, n, 0.48, 0.115 * i, 0.09, "triangle"));
      break;
    case "hit":
      tone(180, 50, 0.18, 0, 0.24);
      tone(830, 1230, 0.21, 0.03, 0.075, "triangle");
      break;
    case "shoot":
      tone(520, 65, 0.2, 0, 0.09, "triangle");
      break;
    case "roll":
      tone(110, 45, 1.3, 0, 0.12, "triangle");
      break;
    case "miss":
      tone(246, 164, 0.35);
      break;
    case "tick":
      tone(760, 980, 0.1);
  }
};
