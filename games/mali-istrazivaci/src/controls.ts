export function controlMode(userAgent: string, coarse: boolean) {
  if (/\bweb[0o]s\b/i.test(userAgent)) return "remote";
  return coarse ? "touch" : "desktop";
}

// Keep small hand movements around the centre from turning the rocket.
export function aimAxis(offset: number) {
  return Math.sign(offset) * Math.min(1, Math.max(0, (Math.abs(offset) - 0.13) / 0.72));
}

export class TouchFlight {
  readonly pointer: number;
  readonly planet: number;
  private readonly x: number;
  private readonly y: number;
  private readonly range: number;
  private readonly holdAt: number;
  private dragged = false;
  turn = 0;
  lift = 0;

  constructor(event: PointerEvent, planet: number, shortSide: number) {
    this.pointer = event.pointerId;
    this.planet = planet;
    this.x = event.clientX;
    this.y = event.clientY;
    // Give a child a little longer to tap a destination without starting a flight.
    this.holdAt = event.timeStamp + (planet < 0 ? 120 : 260);
    this.range = Math.min(112, Math.max(70, shortSide * 0.22));
  }

  isFlying(now: number) {
    return this.dragged || now >= this.holdAt;
  }

  drag(x: number, y: number) {
    this.turn = aimAxis((x - this.x) / this.range);
    this.lift = aimAxis((this.y - y) / this.range);
    if (this.turn || this.lift) this.dragged = true;
  }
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
