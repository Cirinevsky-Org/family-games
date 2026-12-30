export function controlMode(userAgent: string, coarse: boolean) {
  if (/\bweb[0o]s\b/i.test(userAgent)) return "remote";
  return coarse ? "touch" : "desktop";
}

// Keep small hand movements around the centre from turning the rocket.
export function aimAxis(offset: number) {
  return Math.sign(offset) * Math.min(1, Math.max(0, (Math.abs(offset) - 0.13) / 0.72));
}

// Give the Magic Remote room for small corrections, with stronger steering near the screen edges.
export function remoteFlightAxis(offset: number) {
  const deadZone = 0.18;
  const distance = Math.min(1, Math.abs(offset));
  if (distance <= deadZone) return 0;
  const travel = (distance - deadZone) / (1 - deadZone);
  return Math.sign(offset) * 0.8 * travel * (0.6 + 0.4 * travel);
}

export class TouchSteering {
  readonly pointer: number;
  readonly destination: number;
  private readonly x: number;
  private readonly y: number;
  private readonly range: number;
  private readonly holdAt: number;
  private dragged = false;
  turn = 0;
  vertical = 0;

  constructor(event: PointerEvent, destination: number, shortSide: number) {
    this.pointer = event.pointerId;
    this.destination = destination;
    this.x = event.clientX;
    this.y = event.clientY;
    // Give a child a little longer to tap a destination without starting a flight.
    this.holdAt = event.timeStamp + (destination < 0 ? 120 : 260);
    this.range = Math.min(112, Math.max(70, shortSide * 0.22));
  }

  isSteering(now: number) {
    return this.dragged || now >= this.holdAt;
  }

  drag(x: number, y: number) {
    this.turn = aimAxis((x - this.x) / this.range);
    this.vertical = aimAxis((this.y - y) / this.range);
    if (this.turn || this.vertical) this.dragged = true;
  }

  thrust(onSurface: boolean) {
    // Slow down before reversing, so a slight downward drift still drives forward.
    const power = onSurface ? Math.max(-1, Math.min(1, 1 + this.vertical * 3)) : 1;
    return power * (1 - 0.6 * Math.abs(this.turn));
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
