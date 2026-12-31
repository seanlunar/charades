export type TiltAction = 'correct' | 'pass';
export type Gravity = { x: number; y: number; z: number };

const TRIGGER = 32; // degrees away from the resting position that count as a tilt
const REARM = 22; // degrees from rest the phone must return to before the next tilt counts
const MAX_REST = 30; // how far from upright a resting position may be; below TRIGGER, so standing up straight never scores
const UPRIGHT = 28; // close to vertical, so that reading the phone in your hand does not start a round
const SMOOTHING_MS = 80;
const STEADY = 5; // degrees the phone may wobble and still count as held still
const STEADY_MS = 250;

/**
 * Turns gravity readings into correct (screen towards the floor) and pass (screen towards the
 * ceiling). z must be positive when the screen faces the ceiling.
 *
 * Players rarely come back to exactly where they started, so a phone held still near its resting
 * position makes that the new resting position. Without this, a small slump blocks every later tilt.
 */
export class TiltDetector {
  private angle: number | null = null;
  private rest = 0;
  private armed = false;
  private past = 0; // readings in a row past TRIGGER; one alone may be a jolt
  private steadyAt = 0;
  private steadyMs = 0;

  /** Remembers how this player is holding the phone, then waits for it to be steady there. */
  calibrate() {
    this.settle(this.angle ?? 0);
    this.armed = false;
  }

  get upright() {
    return this.angle !== null && Math.abs(this.angle) < UPRIGHT;
  }

  /** `ms` is the time since the last reading. Cheap phones can be much slower than asked. */
  feed({ x, y, z }: Gravity, ms = 50): TiltAction | null {
    const size = Math.hypot(x, y, z);
    if (size < 0.3) return null; // free fall or a sensor glitch: no usable direction
    const raw = (Math.asin(z / size) * 180) / Math.PI;
    this.angle = this.angle === null ? raw : this.angle + (1 - Math.exp(-ms / SMOOTHING_MS)) * (raw - this.angle);

    if (Math.abs(this.angle - this.steadyAt) > STEADY) {
      this.steadyAt = this.angle;
      this.steadyMs = 0;
    } else this.steadyMs += ms;

    const tilt = this.angle - this.rest;
    if (Math.abs(tilt) < TRIGGER) {
      this.past = 0;
      if (Math.abs(tilt) < REARM) this.armed = true;
      if (this.steadyMs >= STEADY_MS) {
        this.settle(this.angle);
        this.armed = true;
      }
      return null;
    }
    this.past++;
    if (!this.armed || this.past < 2) return null;
    this.armed = false;
    return tilt < 0 ? 'correct' : 'pass';
  }

  private settle(angle: number) {
    this.rest = Math.max(-MAX_REST, Math.min(MAX_REST, angle));
  }
}
