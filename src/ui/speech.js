// Reading aloud (feedback 17/11: "children don't like reading long lines"). Uses the browser's own English voice
// (Windows has Microsoft Zira/David, Chrome adds Google US English), slowed down a little for learners. No network
// needed. Turned on or off with the "Đọc to" button; the choice is kept in this browser.
let on = true;
try { on = localStorage.getItem('eq-voice') !== '0'; } catch { /* private window */ }
const synth = () => (typeof speechSynthesis !== 'undefined' && !navigator.webdriver ? speechSynthesis : null);   // tests stay silent
let voice = null;
function pickVoice() {
  const s = synth(); if (!s) return null;
  const all = s.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  return all.find((v) => /Google US English/i.test(v.name)) || all.find((v) => /Zira|Aria|Jenny|Samantha/i.test(v.name)) || all.find((v) => /en[-_]US/i.test(v.lang)) || all[0] || null;
}
if (synth()) synth().addEventListener?.('voiceschanged', () => { voice = pickVoice(); });

/** (21/11) "the English voice reads a bit fast for the children": every line is read at this share of its rate. Set in ⚙. */
export const PACES = [{ id: 'slow', vi: 'chậm', k: 0.78 }, { id: 'mid', vi: 'vừa', k: 0.9 }, { id: 'normal', vi: 'thường', k: 1.05 }];
let pace = 'slow';
try { pace = localStorage.getItem('eq-pace') || 'slow'; } catch { /* private window */ }
export const paceOf = () => PACES.find((p) => p.id === pace) || PACES[0];
export function nextPace() { pace = PACES[(PACES.indexOf(paceOf()) + 1) % PACES.length].id; try { localStorage.setItem('eq-pace', pace); } catch { /* ignore */ } return paceOf(); }
export const voiceOn = () => on;
export function setVoice(v) { on = !!v; try { localStorage.setItem('eq-voice', on ? '1' : '0'); } catch { /* ignore */ } if (!on) stop(); }
export function stop() { const s = synth(); if (s) s.cancel(); }
/** (29/11) "the blank in 'Anna ___ like yoga' is read out as underscore, twice": a gap is read as a short pause; signs are dropped. */
export const clean = (text) => String(text).replace(/_+/g, ', ').replace(/[★✉●▸…]/g, ' ').replace(/\s*,\s*,/g, ',').replace(/\s+/g, ' ').trim();
/** (29/11) Reads a line and calls next() when it has been read (or at once when reading aloud is off), so the next question does not
 *  cut the line off half way ("the sentence is read again too fast"). A timer stands in when the browser never says it has finished. */
/** (13/12, turn 116) The last line the game asked to read aloud (also when the browser stays silent, as in the automatic tests). */
let said = '';
export const lastSaid = () => said;
export function speakThen(text, next, force = true) {
  if ((on || force) && text) said = clean(text);
  const s = synth(); if (!s || (!on && !force) || !text) { next(); return; }
  let done = false; const go = () => { if (done) return; done = true; clearTimeout(timer); next(); };
  const timer = setTimeout(go, Math.min(7000, 900 + clean(text).length * 85 / paceOf().k));
  s.cancel(); voice = voice || pickVoice();
  const u = new SpeechSynthesisUtterance(clean(text)); u.lang = 'en-US'; u.rate = Math.max(0.5, 0.85 * paceOf().k); if (voice) u.voice = voice;
  u.onend = () => setTimeout(go, 250); u.onerror = go; s.speak(u);
}
/** Reads English text aloud. force: read even when reading aloud is off (the 🔊 buttons). */
export function speak(text, force = false, rate = 0.85) {
  if ((on || force) && text) said = clean(text);
  const s = synth(); if (!s || (!on && !force) || !text) return;
  s.cancel(); voice = voice || pickVoice();
  const u = new SpeechSynthesisUtterance(clean(text)); u.lang = 'en-US'; u.rate = Math.max(0.5, rate * paceOf().k); if (voice) u.voice = voice;
  s.speak(u);
}
