import { lowerEffects, speechContext } from "./audio";
import type { Place } from "./route";
import vinkovci from "../assets/voice/vinkovci.mp3";
import vukovar from "../assets/voice/vukovar.mp3";
import beli from "../assets/voice/beli.mp3";
import osijek from "../assets/voice/osijek.mp3";

const recordings = { VINKOVCI: vinkovci, VUKOVAR: vukovar, "BELI MANASTIR": beli, OSIJEK: osijek };
const clips = new Map<string, AudioBuffer>();
let revision = 0;
let source: AudioBufferSourceNode | undefined;

export function silence() {
  revision++;
  if (source) {
    source.onended = null;
    source.stop();
    source.disconnect();
    source = undefined;
  }
  lowerEffects(false);
}

export async function announce(place: Place) {
  silence();
  const ctx = speechContext(),
    token = revision;
  if (!ctx || document.hidden) return;
  const url = recordings[place.name];
  try {
    let buffer = clips.get(url);
    if (!buffer) {
      const response = await fetch(url);
      if (!response.ok) return;
      buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      clips.set(url, buffer);
    }
    if (token !== revision) return;
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(ctx.destination);
    node.onended = () => {
      node.disconnect();
      if (token === revision) {
        source = undefined;
        lowerEffects(false);
      }
    };
    node.start();
    source = node;
    lowerEffects(true);
  } catch {
    // A missing recording should never block a trip.
    if (token === revision) silence();
  }
}
