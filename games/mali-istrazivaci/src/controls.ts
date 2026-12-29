export function controlMode(userAgent: string, coarse: boolean) {
  if (/\bweb[0o]s\b/i.test(userAgent)) return "remote";
  return coarse ? "touch" : "desktop";
}

// Keep small hand movements around the centre from turning the rocket.
export function aimAxis(offset: number) {
  return Math.sign(offset) * Math.min(1, Math.max(0, (Math.abs(offset) - 0.13) / 0.72));
}

export class WheelLift {
  private remaining = 0;

  scroll(deltaY: number) {
    const direction = -Math.sign(deltaY);
    if (direction !== Math.sign(this.remaining)) this.reset();
    this.remaining = direction * Math.min(0.65, Math.abs(this.remaining) + 0.26);
  }

  step(dt: number) {
    if (!dt || !this.remaining) return 0;
    const duration = Math.sign(this.remaining) * Math.min(dt, Math.abs(this.remaining));
    this.remaining -= duration;
    return duration / dt;
  }

  reset() {
    this.remaining = 0;
  }
}
