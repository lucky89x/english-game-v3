// (26/12, turn 164) What a finger does in the 3D world, and how a sentence is told on a screen without keys. Pure rules: node can test them.

/** Is this page for fingers? (main.js puts the class on the page) */
export const fingersOn = () => !!(globalThis.document && document.body && document.body.classList.contains('fingers'));

/** A tap in the world is short: a longer press was a finger resting on the glass, or a child who began to turn the camera. */
export const TAP_MS = 500;
/** Seconds between two strokes while the stick is pushed in deep water. */
export const STROKE_EVERY = 0.3;

const RULES = [
  [/bấm phím cách/g, 'chạm nút ⤒'], [/phím cách/g, 'nút ⤒'], [/\bK để lăn/g, 'nút ↷ để lăn'], [/lăn \(K\)/g, 'lăn (nút ↷)'],
  [/Bấm N để/g, 'Chạm nút 📜 để'], [/\(phím 5–8\)/g, '(ô ở dưới màn hình)'],
  [/ \(bản đồ kho báu: phím M\)/g, ''], [/, phím [A-Z](?=\))/g, ''], [/ \((?:phím )?[A-Z]\)/g, ''],
];
/** A Vietnamese line that names a key, told for a screen that has none. Other lines come back as they are. */
export const fingerText = (t) => RULES.reduce((s, [a, b]) => s.replace(a, b), t);
/** The same line, changed only on a screen for fingers. */
export const forHand = (t) => (fingersOn() ? fingerText(t) : t);

/** The line over the spell bar: { text, go }. go = something happens when the line is pressed; on a screen for fingers it is a button and loses its "E · ". */
export function promptOf(text, fingers = fingersOn()) {
  if (!fingers) return { text, go: false };
  const go = /^E · /.test(text); return { text: fingerText(go ? text.slice(4) : text), go };
}

/** The monster the ⚔ button hits: the one already locked while it is in reach, or else the nearest in reach, on any side of the hero. */
export function mobInReach(list, x, z, reach, locked = null) {
  let best = null, bd = Infinity;
  for (const m of list) { const d = Math.hypot(m.x - x, m.z - z); if (d > reach(m)) continue; if (m === locked) return m; if (d < bd) { bd = d; best = m; } }
  return best;
}

/** One frame of swimming with the stick. s = seconds left to the next stroke, push = { x, z } or null. Returns { s, stroke }. */
export function strokeStep(s, dt, push) {
  if (!push) return { s: 0, stroke: false };
  const left = s - dt; return left <= 0 ? { s: STROKE_EVERY, stroke: true } : { s: left, stroke: false };
}

/** A board that is drawn small on a screen for fingers (a phone: the 560 units of a board are 300-370 pixels wide): boards with small buttons lay them out again, bigger and fewer at a time. A mouse never gets this. */
export const SMALL_SCALE = 0.75;
export const smallBoard = (scale) => scale > 0 && scale < SMALL_SCALE && (fingersOn() || (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches));
