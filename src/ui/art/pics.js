// (23/12, turn 150) The pictures of the mini games made in Blender (tools/boards/): atlases in assets/ui/boards/. A picture may have parts that the game
// paints in a colour of its own (zones: col, roof, hair, …). While an atlas is not there yet (or in node) has() is false and the kit draws the old flat picture.
const HERE = typeof document === 'undefined' ? null : new URL('../../../assets/ui/boards/', import.meta.url).href;
export const ATLASES = ['food', 'tools', 'nature', 'places', 'animals', 'people'];
const PICS = new Map(), MADE = new Map(), SCENES = new Map(); let turn = 0, asked = null;
/** Goes up when something has arrived: finished pictures (K.layer) that were painted before are painted again. */
export const version = () => turn;
export const has = (name) => PICS.has(name);
/** Every name that starts so: for the tests and the contact sheets. */
export const names = (start = '') => [...PICS.keys()].filter((n) => n.startsWith(start));
const picture = (src) => new Promise((ok, no) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = () => no(new Error('no picture ' + src)); im.src = src; });
async function atlas(name) { const j = await (await fetch(HERE + name + '.json')).json(), ims = await Promise.all(j.files.map((f) => picture(HERE + f))); for (const [n, parts] of Object.entries(j.pics)) PICS.set(n, parts.map(([zone, f, x, y, w, h, l, t, px]) => ({ zone: zone.split('=')[0], col: zone.split('=')[1] || '', im: ims[f], x, y, w, h, l, t, px }))); MADE.clear(); turn++; }
/** Fetches the atlases once; asked when the game is quiet and again when a board opens. A missing one is not a fault: the flat drawing stays. */
export function load() { if (!HERE) return Promise.resolve(); return asked || (asked = Promise.all(ATLASES.map((n) => atlas(n).catch((e) => console.warn('boards:', e.message))))); }
const WANTED = new Map();
/** The atlas of one board (assets/ui/boards/<name>.webp/.json), fetched when the board is first opened: want('b_cafe') at the start of its painter. */
export function want(name) { if (!HERE) return Promise.resolve(); if (!WANTED.has(name)) WANTED.set(name, atlas(name).catch((e) => console.warn('boards:', e.message))); return WANTED.get(name); }
/** When everything that was asked for so far has arrived (for the tests). */
export const quiet = () => Promise.all([load(), ...WANTED.values(), ...[...SCENES.values()].map((s) => s.wait)]);
const num = (v) => (typeof v === 'number' && v > 0 ? v : 0), density = (c) => num(c.kitScale) || (c.canvas && num(c.canvas.width) ? c.canvas.width / 560 : 1);
/** How bright a colour is, 0-1. Dark colours (black hair) get a little of the grey picture on top, otherwise they lose their shape. */
const bright = (h) => (/^#[0-9a-f]{6}$/i.test(h) ? (parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11) / 255 : 1);
/** The grey shadows of a skin part become lighter and warmer: a light face must not look tanned below the nose. */
const soften = (e, z) => { e.globalCompositeOperation = 'source-atop'; e.globalAlpha = 0.5; e.fillStyle = '#fff2ea'; e.fillRect(0, 0, z.width, z.height); e.globalAlpha = 1; };
/** The picture put together from its parts, in the colours of tints, about as many pixels wide as it is needed. */
function made(name, tints, k) {
  const parts = PICS.get(name), px = parts[0].px, step = Math.min(1, 2 ** (Math.ceil(Math.log2(Math.max(0.02, k / px)) * 2) / 2)); let id = name + '|' + step; for (const p of parts) if (p.zone) id += '|' + (tints[p.zone] || p.col);
  let m = MADE.get(id); if (m) { MADE.delete(id); MADE.set(id, m); return m; }
  const l = Math.min(...parts.map((p) => p.l)), t = Math.min(...parts.map((p) => p.t)), r = Math.max(...parts.map((p) => p.l + p.w / p.px)), b = Math.max(...parts.map((p) => p.t + p.h / p.px)), q = px * step;
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil((r - l) * q)); cv.height = Math.max(1, Math.ceil((b - t) * q)); const d = cv.getContext('2d'); d.imageSmoothingQuality = 'high';
  for (const p of parts) { const w = p.w / p.px * q, h = p.h / p.px * q, x = (p.l - l) * q, y = (p.t - t) * q; d.globalCompositeOperation = 'lighter'; if (!p.zone) { d.drawImage(p.im, p.x, p.y, p.w, p.h, x, y, w, h); continue; }
    const z = document.createElement('canvas'); z.width = Math.max(1, Math.ceil(w)); z.height = Math.max(1, Math.ceil(h)); const e = z.getContext('2d'); e.imageSmoothingQuality = 'high'; e.drawImage(p.im, p.x, p.y, p.w, p.h, 0, 0, w, h); if (p.zone === 'skin') soften(e, z); e.globalCompositeOperation = 'multiply'; e.fillStyle = tints[p.zone] || p.col; e.fillRect(0, 0, z.width, z.height); const sheen = 0.11 * Math.max(0, 1 - bright(tints[p.zone] || p.col) * 3); if (sheen > 0.01) { e.globalCompositeOperation = 'lighter'; e.globalAlpha = sheen; e.drawImage(p.im, p.x, p.y, p.w, p.h, 0, 0, w, h); e.globalAlpha = 1; } e.globalCompositeOperation = 'destination-in'; e.drawImage(p.im, p.x, p.y, p.w, p.h, 0, 0, w, h); d.drawImage(z, x, y); }
  if (MADE.size > 700) for (const old of [...MADE.keys()].slice(0, 200)) MADE.delete(old); m = { cv, l, t, w: cv.width / q, h: cv.height / q }; MADE.set(id, m); return m;
}
/** Draws a picture with its middle (0, 0 of the old drawing) at (x, y), s times as big as its units. tints: { zone: colour }. False when it is not there. */
export function pic(c, name, x = 0, y = 0, s = 1, tints = {}) {
  if (!PICS.has(name) || typeof document === 'undefined') return false; const T = c.getTransform ? c.getTransform() : null, k = T ? Math.hypot(T.a, T.b) * s : density(c) * s, m = made(name, tints, Math.abs(k)); c.drawImage(m.cv, x + m.l * s, y + m.t * s, m.w * s, m.h * s); return true;
}
/** A whole background, assets/ui/boards/scenes/<name>.webp: asked for when it is first wanted. False while it is not there. */
export function scene(c, name, x = 0, y = 0, w = 560, h = 560) {
  if (!HERE) return false; let s = SCENES.get(name); if (!s) { s = { im: null }; SCENES.set(name, s); s.wait = picture(HERE + 'scenes/' + name + '.webp').then((im) => { s.im = im; turn++; }, (e) => console.warn('boards:', e.message)); }
  if (!s.im) return false; c.drawImage(s.im, x, y, w, h); return true;
}
