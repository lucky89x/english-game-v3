// (30/11, review bug 2) "Giảm chớp và rung": how often and how strongly a spell may light up the whole scene and shake the camera.
// The players are children. Before this, Inferno lit the scene 7 times in one second and Judgement 4 times a second for 3.8 s, and
// there was no switch. Now EVERY flash of a spell goes through one gate:
//   - in any mode, at most 3 flashes in any one second (the general limit used for flashing content);
//   - with the switch ON (the default), at most 2 a second, at half the power, the camera shake at 40 %, lightning flickers a little.
// Only pictures change: who is hit, when and for how much is decided elsewhere (game/spells.js cast) and is not touched.
export const CALM_KEY = 'eq-calm';
export const RULES = {
  calm: { gap: 0.5, power: 0.5, shake: 0.4, flicker: 0.12 },
  full: { gap: 0.34, power: 1, shake: 1, flicker: 0.45 },
};
/** The switch as saved on this machine; ON when nothing was saved. */
export function readCalm(storage) { try { return storage.getItem(CALM_KEY) !== '0'; } catch { return true; } }
export function writeCalm(storage, on) { try { storage.setItem(CALM_KEY, on ? '1' : '0'); } catch { /* private window */ } }

export class FlashGate {
  constructor(calm = true) { this.calm = !!calm; this.last = -1e9; }
  get rule() { return this.calm ? RULES.calm : RULES.full; }
  /** A flash asked for at `now` (seconds) with `power`: the power to draw it with, or 0 when it comes too soon after the last one. */
  take(now, power = 1) { const r = this.rule; if (now - this.last < r.gap) return 0; this.last = now; return power * r.power; }
  /** The camera shake to use for a shake asked at strength `a`. */
  shake(a) { return (Number(a) || 0) * this.rule.shake; }
  /** How bright a lightning bolt is this frame (it flickers): 1 = full. `u` is a random number 0..1. */
  flick(u) { return 1 - this.rule.flicker * u; }
}
