import theme from "../assets/forest.mp3";

type Effect = "step" | "pebble" | "birds" | "unlock" | "wrong" | "water" | "wood";
const clips = import.meta.glob<string>("../assets/effects/*.mp3", { eager: true, import: "default" });

// Keep the media element available for dialogue on TVs with a single decoder.
export function createSound() {
  let context: AudioContext | undefined;
  let volume: GainNode | undefined;
  let enabled = false;
  let score = true;
  let speaking = false;
  const effects = new Map<string, AudioBuffer>();

  function level() {
    return !score ? 0 : speaking ? 0.15 : 0.34;
  }
  function balance(talking: boolean) {
    speaking = talking;
    if (context && volume) volume.gain.setTargetAtTime(level(), context.currentTime, 0.12);
  }
  function toggleMusic() {
    score = !score;
    balance(speaking);
    return score;
  }
  async function load(ctx: AudioContext, name: string, url: string) {
    try {
      const response = await fetch(url);
      if (!response.ok) return;
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (name !== "theme") {
        effects.set(name, buffer);
        return;
      }
      const music = ctx.createBufferSource();
      music.buffer = buffer;
      music.loop = true;
      volume = ctx.createGain();
      volume.gain.value = level();
      music.connect(volume).connect(ctx.destination);
      music.start();
    } catch {
      // The book remains playable if optional audio cannot be decoded.
    }
  }
  function enable(active: boolean) {
    enabled = active;
    if (!active) {
      void context?.suspend().catch(() => {});
      return;
    }
    if (!context) {
      try {
        context = new AudioContext({ sampleRate: 24000 });
      } catch {
        return;
      }
      for (const [path, url] of Object.entries(clips)) void load(context, path.slice(path.lastIndexOf("/") + 1, -4), url);
      void load(context, "theme", theme);
    }
    void context.resume().catch(() => {});
  }
  function effect(name: Effect) {
    const buffer = effects.get(name);
    if (!context || !enabled || !buffer) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    const gain = context.createGain();
    gain.gain.value = name === "step" ? 0.24 : speaking ? 0.5 : 0.8;
    source.connect(gain).connect(context.destination);
    source.start();
  }
  return { enable, effect, toggleMusic, balance };
}
