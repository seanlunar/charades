export type TiltAction = 'correct' | 'pass';
export type Gravity = { x: number; y: number; z: number };

const TRIGGER = 42; // degrees away from the resting position that count as a tilt
const REARM = 20; // degrees from rest the phone must return to before the next tilt counts
const MAX_REST = 25; // how far from upright a resting position may be
const UPRIGHT = 20; // close to vertical, so that reading the phone in your hand does not start a round
const SMOOTHING = 0.45;

/**
 * Turns gravity readings into correct (screen towards the floor) and pass (screen towards the
 * ceiling). z must be positive when the screen faces the ceiling.
 */
export class TiltDetector {
  private angle: number | null = null;
  private rest = 0;
  private armed = false;

  /** Remembers how this player is holding the phone, then waits for it to be steady there. */
  calibrate() {
    this.rest = Math.max(-MAX_REST, Math.min(MAX_REST, this.angle ?? 0));
    this.armed = false;
  }

  get upright() {
    return this.angle !== null && Math.abs(this.angle) < UPRIGHT;
  }

  feed({ x, y, z }: Gravity): TiltAction | null {
    const size = Math.hypot(x, y, z);
    if (size < 0.3) return null; // free fall or a sensor glitch: no usable direction
    const raw = (Math.asin(z / size) * 180) / Math.PI;
    this.angle = this.angle === null ? raw : this.angle + SMOOTHING * (raw - this.angle);
    const tilt = this.angle - this.rest;
    if (!this.armed) {
      if (Math.abs(tilt) < REARM) this.armed = true;
      return null;
    }
    if (Math.abs(tilt) < TRIGGER) return null;
    this.armed = false;
    return tilt < 0 ? 'correct' : 'pass';
  }
}
