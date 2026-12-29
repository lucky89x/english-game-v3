// (30/11, review bugs 1 and 7) The two small decisions of a monster's frame that went wrong, kept here as pure rules so node can test them.
//
// 1. A question about a dropped word opens in the middle of a fight. While any panel or question is open the game is "frozen"; the
//    monster used to fall into the "go home" branch then: it walked back, healed 12 a second and forgot who it was after, so answering
//    a question undid the fight. Now a frozen monster WAITS: it stands where it is, does not heal and keeps its anger.
// 2. A stun was counted down below zero (a tiny negative number) while the shot test asked "is it exactly zero": after one stun a
//    ranged monster or a boss never fired again until it died. The count now stops at zero.

export const HEAL_PER_S = 12;

// (30/11, review step 2.3) A monster far from the hero that stands at home, unhurt and calm, has nothing to work out: it is neither
// drawn nor animated until the hero comes near (every monster of a land used to be drawn, with its shadow, wherever the hero stood).
// Two distances, so one at the edge does not blink. Bosses are never put away (few, and seen from far).
export const SLEEP_FAR = 50, WAKE_NEAR = 46;
export function asleep({ d, far, was, boss, busy }) { return !boss && !busy && far <= 0.6 && d > (was ? WAKE_NEAR : SLEEP_FAR); }

/** (29/12) Hides the parts of a monster that goes to sleep and remembers each part ITSELF with what it showed. Remembered by place
 *  in the list, a body swapped meanwhile took the hidden health bar's answer and was never seen again. */
export function putAway(parts) { const kept = parts.map((c) => [c, c.visible]); for (const c of parts) c.visible = false; return kept; }
export function bringBack(kept) { for (const [c, visible] of kept) c.visible = visible; }

/** What a monster does this frame: 'chase' the hero, walk 'home' (and heal on the way), or 'wait' where it stands. */
export function mobIntent({ frozen, safe, d, far, aggro, ranged }) {
  if (frozen) return 'wait';
  if (!safe && (d < (ranged ? 10 : 8) || aggro > 0) && far < (aggro > 0 ? 30 : 13)) return 'chase';
  return far > 0.6 ? 'home' : 'wait';
}

/** Anger after this frame: it does not cool down while the game is frozen. */
export function tickAggro(aggro, dt, frozen) { return aggro > 0 && !frozen ? aggro - dt : aggro || 0; }

/** Health after a frame of walking home: only more than 2 m from home, never above the maximum. */
export function homeHeal(hp, max, far, dt) { return far > 2 ? Math.min(max, hp + dt * HEAL_PER_S) : hp; }

/** A stun after this frame: never below zero. */
export function tickStun(stun, dt) { return Math.max(0, (stun || 0) - dt); }

/** May a ranged monster or a boss fire now? */
export function canShoot({ frozen, safe, dead, stun, shooter, cool, d, aggro, boss }) {
  return !frozen && !safe && !dead && !(stun > 0) && !!shooter && cool <= 0 && d > 2.6 && d < (aggro > 0 ? 22 : boss ? 14 : 11);
}
/** (23/12) How near a guard comes to the hero: its own front away (metres from its middle), so that a dragon does not stand ON the child. Never so far
 *  that her sword (2.6 m) or her leap (2.0 m) does not reach it. */
export const standOff = (front) => Math.min(2.05, Math.max(0.9, front + 0.35));
