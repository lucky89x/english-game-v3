// Fishing at the pier (19/11, "câu cá + album biển"): five casts. Click to cast, wait for BITE!, then click when the
// sliding marker is inside the green zone. Rarer fish have a smaller zone. Every catch shows its English name with the
// Vietnamese meaning and is read aloud; the fish go in the bucket (sold at the fish market) and into the Sea Dex.
import { speak } from './speech.js';
import { drawPier } from './art/pier.js';
import { rollFish, RARITY, RARITY_VI, dexImage, FISH as FISH_ALL } from '../core/sea.js';

const PICS = {};
/** The Blender picture of a catch once it has loaded (null while loading, in node, or for junk). */
function picture(item) {
  const src = dexImage(item); if (!src || typeof Image === 'undefined') return null;
  if (!PICS[item.id]) { const im = new Image(); im.src = src; PICS[item.id] = im; }
  const im = PICS[item.id]; return im.complete && im.naturalWidth ? im : null;
}
export function fishGame(rnd = Math.random, tier = 1) {
  for (const f of [...FISH_ALL]) picture(f);      // warm the pictures up so the result card never flashes an emoji
  const CASTS = 5, base = [0, 150, 125, 105][tier] || 150, speed = 0.8 + 0.18 * tier;
  const g = { title: '🎣 Fishing', help: 'Bấm chuột (hoặc Space) để thả câu. Khi thấy "BITE!", bấm đúng lúc thanh trượt nằm trong vùng xanh để kéo cá lên. Cá hiếm có vùng xanh nhỏ hơn.',
    n: 0, phase: 'ready', t: 0, wait: 1.5, caught: [], score: 0, item: null, zone: [0, 0], marker: 0, msg: '', endT: 0, ok: false };
  g.info = () => `Lần ${Math.min(g.n + 1, CASTS)}/${CASTS} · ${g.caught.filter((x) => !x.junk).length} con cá · ${g.score} điểm`;
  const next = () => { g.phase = g.n >= CASTS ? 'end' : 'ready'; g.t = 0; };
  const miss = (msg) => { g.n += 1; g.item = null; g.ok = false; g.msg = msg; g.phase = 'result'; g.t = 0; };
  const act = () => {
    if (g.phase === 'ready') { g.phase = 'wait'; g.t = 0; g.wait = 1 + rnd() * 1.8; return; }
    if (g.phase === 'wait') { miss('Too early! The fish swam away.'); return; }
    if (g.phase === 'bite') {
      if (g.marker >= g.zone[0] && g.marker <= g.zone[1]) { g.n += 1; g.ok = true; g.caught.push(g.item); g.score += g.item.price; g.msg = g.item.junk ? 'Oh! Just rubbish.' : 'You caught it!'; g.phase = 'result'; g.t = 0; speak(g.item.en, false, 0.85); }
      else miss('It got away!');
      return;
    }
    if (g.phase === 'result' && g.t > 0.7) next();
  };
  g.click = () => act(); g.key = (code) => { if (code === 'Space' || code === 'KeyE') act(); };
  g.update = (dt) => {
    g.t += dt;
    if (g.phase === 'wait' && g.t > g.wait) {
      g.item = rollFish(rnd, tier); const w = Math.max(40, base - 24 * (g.item.r || 0)), s = 100 + rnd() * (360 - w); g.zone = [s, s + w]; g.phase = 'bite'; g.t = 0;
    } else if (g.phase === 'bite') { const k = (g.t * speed) % 2; g.marker = (k < 1 ? k : 2 - k) * 360; if (g.t > 4.5) miss('Too slow! It got away.'); }
    else if (g.phase === 'result' && g.t > 2.6) next();
    else if (g.phase === 'end') g.endT += dt;
  };
  g.done = () => (g.phase === 'end' && g.endT > 1.4 ? { id: 'fish', score: g.score, gold: Math.min(25, Math.floor(g.score / 3)), exp: Math.min(40, g.caught.length * 7), fish: g.caught.map((c) => c.id), text: `Fishing: ${g.caught.length} catches!` } : null);
  g.rare = (item) => (item.junk ? 'rubbish · rác' : `${RARITY[item.r]} · ${RARITY_VI[item.r]}`);
  g.draw = (c, w, h, t) => drawPier(c, g, t, picture);
  return g;
}
