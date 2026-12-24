import { lowerEffects, speechContext } from "./audio";
import type { Cue } from "./guidance";
import vinkovci from "../assets/voice/vinkovci.mp3";
import vukovar from "../assets/voice/vukovar.mp3";
import beli from "../assets/voice/beli.mp3";
import osijek from "../assets/voice/osijek.mp3";
import driveClip from "../assets/voice/drive.mp3";
import readyClip from "../assets/voice/ready.mp3";
import stopClip from "../assets/voice/stop.mp3";
import switchClip from "../assets/voice/switch.mp3";
import rightClip from "../assets/voice/right.mp3";
import cowClip from "../assets/voice/cow.mp3";
import snowClip from "../assets/voice/snow.mp3";
import reverseClip from "../assets/voice/reverse.mp3";
import againClip from "../assets/voice/again.mp3";
import loadClip from "../assets/voice/load.mp3";
import unloadClip from "../assets/voice/unload.mp3";
import peopleClip from "../assets/voice/people.mp3";
import exitClip from "../assets/voice/exit.mp3";
import continueClip from "../assets/voice/continue.mp3";
import bravoClip from "../assets/voice/bravo.mp3";
const recordings: Record<Cue, string> = {
  vinkovci,
  vukovar,
  beli,
  osijek,
  drive: driveClip,
  ready: readyClip,
  stop: stopClip,
  switch: switchClip,
  right: rightClip,
  cow: cowClip,
  snow: snowClip,
  reverse: reverseClip,
  again: againClip,
  load: loadClip,
  unload: unloadClip,
  people: peopleClip,
  exit: exitClip,
  continue: continueClip,
  bravo: bravoClip,
};
const clips = new Map<Cue, Promise<AudioBuffer | undefined>>();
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

function clip(ctx: AudioContext, cue: Cue) {
  const cached = clips.get(cue);
  if (cached) return cached;
  const pending = fetch(recordings[cue])
    .then((response) => response.arrayBuffer())
    .then((bytes) => ctx.decodeAudioData(bytes))
    .catch(() => {
      clips.delete(cue);
      return undefined;
    });
  clips.set(cue, pending);
  return pending;
}

export function announce(cues: Cue[]) {
  silence();
  const ctx = speechContext(),
    token = revision;
  if (!ctx || document.hidden || !cues.length) return;
  // Decode the service message while the station name plays.
  const sequence = cues.map((cue) => clip(ctx, cue));
  const play = async (index: number) => {
    if (index >= sequence.length) {
      lowerEffects(false);
      return;
    }
    const buffer = await sequence[index];
    if (token !== revision) return;
    if (!buffer) return void play(index + 1);
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(ctx.destination);
    node.onended = () => {
      node.disconnect();
      if (token !== revision) return;
      source = undefined;
      void play(index + 1);
    };
    source = node;
    node.start();
    lowerEffects(true);
  };
  void play(0);
}
