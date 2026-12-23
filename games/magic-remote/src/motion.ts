const idleMs = 250;
const rateWindowMs = 500;
const speedWindowMs = 64;

/** Coordinates use a 1920 × 1080 reference screen. All times must use the same monotonic clock. */
export function createMotion() {
  const history = Array.from({ length: 128 }, () => ({ x: 0, y: 0, time: 0, distance: 0 }));
  const at = (index: number) => history[index % history.length]!;
  let latest = -1;
  let rateStart = 0;
  let speedStart = 0;
  let events = 0;
  let gap = 0;
  let distance = 0;
  let speed = 0;
  let peak = 0;

  function reset() {
    latest = -1;
    events = gap = distance = speed = peak = 0;
  }

  function sample(x: number, y: number, timeMs: number) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(timeMs)) return;
    const previous = latest < 0 ? undefined : at(latest);
    if (previous && timeMs < previous.time) return;

    events++;
    latest++;
    if (!previous || timeMs - previous.time > idleMs) {
      rateStart = speedStart = latest;
      speed = 0;
    } else {
      gap = Math.max(gap, timeMs - previous.time);
      distance += Math.hypot(x - previous.x, y - previous.y);

      rateStart = Math.max(rateStart, latest - history.length + 1);
      while (rateStart < latest - 1 && timeMs - at(rateStart).time > rateWindowMs) rateStart++;
      speedStart = Math.max(speedStart, rateStart);
      while (speedStart < latest - 1 && timeMs - at(speedStart + 1).time >= speedWindowMs) speedStart++;

      // Short bursts can share a timestamp. Give them a minimum measuring interval to avoid false speed peaks.
      const start = at(speedStart);
      speed = ((distance - start.distance) * 1000) / Math.max(32, timeMs - start.time);
      peak = Math.max(peak, speed);
    }

    const point = at(latest);
    point.x = x;
    point.y = y;
    point.time = timeMs;
    point.distance = distance;
  }

  function stats(nowMs: number) {
    const last = at(Math.max(0, latest));
    const age = nowMs - last.time;
    const moving = latest > rateStart && age <= idleMs;
    const duration = last.time - at(rateStart).time;
    const hz = moving && duration >= 32 ? ((latest - rateStart) * 1000) / duration : 0;
    const fade = moving ? Math.min(1, (idleMs - age) / (idleMs - speedWindowMs)) : 0;
    const dx = moving ? last.x - at(speedStart).x : 0;
    const dy = moving ? last.y - at(speedStart).y : 0;
    return { hz, speed: speed * fade, peak, distance, events, gap, dx, dy };
  }

  return { sample, reset, stats };
}
