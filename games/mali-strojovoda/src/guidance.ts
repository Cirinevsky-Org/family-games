import type { Trip } from "./route";

const stations = { VINKOVCI: "vinkovci", VUKOVAR: "vukovar", "BELI MANASTIR": "beli", OSIJEK: "osijek" } as const;
export type Cue =
  | (typeof stations)[keyof typeof stations]
  | "drive"
  | "ready"
  | "stop"
  | "switch"
  | "right"
  | "cow"
  | "snow"
  | "reverse"
  | "again"
  | "load"
  | "unload"
  | "people"
  | "exit"
  | "continue"
  | "bravo";

function instruction(t: Trip): Cue | undefined {
  if (t.phase === "won") return "bravo";
  if (t.phase === "missed") return "reverse";
  if (t.phase === "exchange") return stations[t.goal.name];
  if (t.phase === "idle") return t.travel === 0 ? "drive" : "continue";
  if (t.cowAhead && !t.cowAhead.leaving) return "cow";
  if (t.phase !== "run" || t.free) return;
  if (t.snowAhead) return "snow";
  if (t.junction) return t.needsSwitch ? "switch" : "right";
  if (t.canStop) return "stop";
  if (t.prepareStop) return "ready";
  if (t.noticeTime > 0) return "again";
}

export class Guidance {
  private last?: Cue;
  // An empty sequence cancels an obsolete instruction. Undefined leaves the current playback alone.
  update(t: Trip, replay = false): Cue[] | undefined {
    const cue = instruction(t);
    if (!replay && cue === this.last) return;
    const confirmingSwitch = this.last === "right";
    this.last = cue;
    if (!cue) return confirmingSwitch ? undefined : [];
    if (t.phase === "exchange") {
      const service = t.freight ? (t.job === 0 ? "load" : "unload") : t.job === 0 ? "people" : "exit";
      return [cue, service];
    }
    return [cue];
  }
}
