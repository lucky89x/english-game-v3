// The deeper chest (core/deep/chest.js, ui/deep/chest.js, ui/deep/chest_art.js): node --test tests/game_chest.test.mjs   Helpers: tests/deep_help.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../src/core/deep/chest.js';
import * as B from '../src/ui/deep/chest.js';
import { BOARD } from '../src/ui/deep/chest_art.js';
import { letters, spellable } from '../src/core/spell.js';
import { exampleOf } from '../src/core/examples.js';
import { THING_NAMES, ANIMAL_NAMES } from '../src/ui/art/kit.js';
import { prng, frame, run, goodLine, goodLevels } from './deep_help.mjs';

const CARDS = [], UNIT = {}; for (const g of [6, 7, 8, 9]) for (let u = 1; u <= 12; u++) { const id = `g${g}_u${String(u).padStart(2, '0')}`; UNIT[id] = JSON.parse(readFileSync(new URL(`../data/learning/${id}.json`, import.meta.url))).vocabulary; for (const v of UNIT[id]) if (spellable(v.word) && v.vi.length <= 34) CARDS.push({ id: `${id}:${v.word.toLowerCase()}`, word: v.word, vi: v.vi, example: exampleOf(`${id}:${v.word.toLowerCase()}`) }); }
const BY = Object.fromEntries(CARDS.map((c) => [c.id, c])), of = (kind) => CARDS.filter((c) => G.has(kind, c, true)), pick = (a, rnd) => a[Math.floor(rnd() * a.length)], bare = (s) => letters(s).join('');

test('chest: six kinds with their texts; no map, no deep game of levels', () => {
  assert.equal(G.KINDS.length, 6); assert.equal(G.LEVELS.length, 6); goodLevels(G.LEVELS); assert.equal(B.deepGame, null); assert.deepEqual(B.MAP, {});
  for (const [name, line] of G.FINDS) { assert.ok(ANIMAL_NAMES.includes(name) || THING_NAMES.includes(name), name); goodLine(line, 48); } assert.ok(new Set(G.FINDS.map((f) => f[1])).size >= 12);
});
test('chest: how many words have each kind of lock', () => {
  const n = {}; for (const c of CARDS) { const g = c.id.slice(0, 2); n[g] = n[g] || { all: 0 }; n[g].all += 1; for (const k of G.KINDS) if (G.has(k, c, true)) n[g][k] = (n[g][k] || 0) + 1; } console.log(JSON.stringify(n));
  for (const g of ['g6', 'g8']) { assert.equal(n[g].tiles, n[g].all); for (const k of ['twins', 'sound', 'rust']) assert.ok(n[g][k] > n[g].all * 0.55, g + k); assert.ok(n[g].family >= 60 && n[g].riddle >= 120); } for (const g of ['g7', 'g9']) assert.ok(n[g].riddle >= 40 && n[g].family >= 15);
  for (const g of [6, 8]) for (let u = 1; u <= 12; u++) { const id = `g${g}_u${String(u).padStart(2, '0')}`; assert.ok(Object.keys(G.RIDDLES).filter((k) => k.startsWith(id)).length >= 7, id); assert.ok(Object.keys(G.FAMILY).filter((k) => k.startsWith(id)).length >= 3, id); }
});
test('chest: riddles: known words, never the answer in the text, each one of a word that exists', () => {
  const seen = new Set(); for (const [id, line] of Object.entries(G.RIDDLES)) { assert.ok(BY[id], id); goodLine(line, 110); assert.ok(!seen.has(line), 'twice: ' + line); if (!/coral|monk|lucky|carve|suburb/.test(id)) seen.add(line);
    const low = ' ' + line.toLowerCase().replace(/[^a-z ]/g, ' ') + ' '; for (const w of BY[id].word.toLowerCase().split(/[ -]/)) if (w.length > 3) assert.ok(!low.includes(' ' + w), `${id}: ${line}`); }
  for (const [id, list] of Object.entries(UNIT)) { const lines = Object.keys(G.RIDDLES).filter((k) => k.startsWith(id)).map((k) => G.RIDDLES[k]); assert.equal(new Set(lines).size, lines.length, id); assert.ok(list.length); }
});
test('chest: word families: one right word, the first pieces make it, the sentence is a good line', () => {
  for (const f of Object.values(G.FAMILY)) { assert.ok(BY[f.id], f.id); assert.equal((f.text.match(/___/g) || []).length, 1, f.id); goodLine(f.text.replace('___', 'good').replace(/\ban good/, 'a good'), 90); if (bare(f.answer) !== bare(BY[f.id].word)) assert.ok(f.vi, f.id + ' needs its own meaning'); assert.ok(f.vi.length <= 34); assert.ok(f.dials.length >= 2 && f.dials.length <= 3);
    if (/\ba ___/.test(f.text)) assert.ok(!/^[aeio]/.test(f.answer), f.text); if (/\ban ___/.test(f.text)) assert.match(f.answer, /^[aeiou]/);
    for (const d of f.dials) { assert.ok(d.length >= 2 && d.length <= 4, f.id); assert.equal(new Set(d).size, d.length, f.id); } const words = f.dials.reduce((l, d) => l.flatMap((a) => d.map((x) => a + x)), ['']); assert.equal(words.filter((w) => w === f.answer).length, 1, f.id); }
});
test('chest: look-alikes and rust never spell another right word and nothing rude', () => {
  const rnd = prng(3), words = new Set(CARDS.map((c) => c.word.toLowerCase())); for (const c of CARDS) for (let i = 0; i < 6; i++) { const low = c.word.toLowerCase(), t = G.twinsOf(low, rnd), r = G.rustOf(low, rnd);
    if (t) { assert.equal(t.map((p) => p.fix ?? p.opts[0]).join(''), low); assert.ok(t.filter((p) => p.opts).length <= 3); const all = t.reduce((l, p) => l.flatMap((a) => (p.opts || [p.fix]).map((x) => a + x)), ['']); assert.ok(all.length >= 8); for (const w of all) { assert.ok(w === low || !words.has(w), low + ' ' + w); assert.ok(!/fuck|shit|cunt|dick|cock/.test(w) || low.includes('cock'), w); } }
    if (r) { assert.equal(r.text.length, low.length); assert.ok(r.bad.length === 1 || (r.bad.length === 2 && bare(low).length >= 5), low + ' ' + r.text); assert.ok(!words.has(r.text), low + ' ' + r.text); const a = letters(low), b = letters(r.text); assert.deepEqual(a.map((ch, k) => (ch === b[k] ? -1 : k)).filter((k) => k >= 0), [...r.bad].sort((x, y) => x - y)); } }
});

// ---------------------------------------------------------------- the choice of the lock and the save
const saveOf = (top, n = 5, extra = {}) => ({ words: {}, mini: { lv: { chest: { top, pts: G.KINDS.map((_, i) => (i < top - 1 ? 8 : 0)), n, ...extra } } } });
test('chest: the kind follows the rank and how well the word is known; never twice the same when there is a choice', () => {
  const rnd = prng(5); for (let rank = 1; rank <= 6; rank++) for (const last of G.KINDS) for (let i = 0; i < 60; i++) { const c = pick(CARDS, rnd), p = saveOf(rank, 5, { last }); p.words[c.id] = { box: 4, right: 6, seen: 6 }; const k = G.pickKind(c, p, true, rnd); assert.ok(G.KINDS.indexOf(k) < rank || k === 'tiles', `${rank} ${k}`); assert.ok(G.has(k, c, true)); const other = G.KINDS.slice(0, rank).filter((q) => q !== last && G.has(q, c, true)); if (other.length) assert.notEqual(k, last); if (rank >= 3 && other.some((q) => q !== 'tiles')) assert.ok(k !== 'tiles' || !['twins', 'sound', 'rust', 'family', 'riddle'].slice(0, rank - 1).some((q) => G.KINDS.indexOf(q) >= 2 && q !== last && G.has(q, c, true)), 'a well-known word gets a harder lock'); }
  for (let i = 0; i < 300; i++) { const c = pick(CARDS, rnd); assert.ok(['tiles', 'twins', 'sound'].includes(G.pickKind(c, saveOf(6), true, rnd)), 'a new word is easy'); assert.notEqual(G.pickKind(c, saveOf(6), false, rnd), 'sound'); }
  // a rank without an English voice brings the next kind that needs none; a word that is due (box 0, 1) gets every kind at a high rank, so riddles and families are really met
  for (let rank = 1; rank <= 6; rank++) { assert.ok(!G.kindsOf(rank, false).includes('sound')); assert.equal(G.kindsOf(rank, true).length, rank); assert.equal(G.kindsOf(rank, false).length, Math.min(5, rank)); }
  { const n = {}; let last = ''; for (let i = 0; i < 2000; i++) { const c = pick(CARDS, rnd), p = saveOf(6, 30, { last, met: Object.fromEntries(G.KINDS.map((k) => [k, 2])) }); p.words[c.id] = { box: i % 3, right: 2, seen: 4 }; last = G.pickKind(c, p, true, rnd); n[last] = (n[last] || 0) + 1; } assert.ok(n.riddle > 200 && n.family > 100 && (n.tiles || 0) < 200, JSON.stringify(n)); }
  const c = BY['g8_u02:lighthouse'], p = saveOf(6, 9, { last: 'tiles', was: { [c.id]: 'riddle' } }); p.words[c.id] = { box: 5, right: 9 }; for (let i = 0; i < 60; i++) assert.notEqual(G.pickKind(c, p, true, rnd), 'riddle');
});
test('chest: eight clean locks open the next kind; mistakes only do not count; old and broken saves live', () => {
  const p = { words: {} }; assert.equal(G.rankOf(p).rank, 1); let lines = []; for (let i = 0; i < 60; i++) { const l = G.opened(p, { kind: 'tiles', wrong: 0, card: { id: 'x' + i } }); assert.ok(typeof l === 'string' && l.length < 110); if (l) lines.push([i, l]); } assert.deepEqual(lines.map((l) => l[0]), [7, 15, 23, 31, 39]); assert.equal(G.rankOf(p).rank, 6); assert.ok(Object.keys(p.mini.lv.chest.was).length <= 40); assert.equal(p.mini.lv.chest.n, 60); assert.match(lines[1][1], /Đọc to/); assert.ok(!/—/.test(JSON.stringify(lines)));
  const q = { words: {}, mini: { stars: [3], best: { candy: 5 }, lv: { candy: { top: 2 }, chest: { mine: 'keep' } } } }; G.opened(q, { kind: 'tiles', wrong: 2 }); assert.equal(q.mini.lv.chest.pts[0], 0); assert.equal(q.mini.best.candy, 5); assert.equal(q.mini.lv.candy.top, 2); assert.equal(q.mini.lv.chest.mine, 'keep');
  const old = { words: Object.fromEntries(Array.from({ length: 40 }, (_, i) => ['w' + i, { right: 1 }])) }; assert.equal(G.rankOf(old).rank, 2); G.opened(old, { kind: 'twins', wrong: 0 }); assert.equal(old.mini.lv.chest.top, 2); assert.equal(old.mini.lv.chest.pts[1], 1);
  for (const bad of [null, undefined, 5, {}, { mini: null }, { mini: 7, words: 3 }, { mini: { lv: [] } }, { mini: { lv: { chest: 'x' } } }, { mini: { lv: { chest: { top: 99, pts: 'no', met: 3, was: [1], last: 9, n: -4 } } } }, { mini: { lv: { chest: { top: NaN, pts: [NaN, null, 1e9], met: { tiles: 'a' }, was: { a: 'b' } } } }, words: { a: null, b: 7 } }]) { const r = G.rankOf(bad); assert.ok(r.rank >= 1 && r.rank <= 6 && r.clean >= 0 && r.clean <= 8); assert.ok(G.KINDS.includes(G.pickKind(BY['g6_u05:island'], bad, true, prng(1)))); assert.equal(typeof G.opened(bad, { kind: 'tiles', wrong: 0 }), 'string'); assert.ok(B.chestGame(prng(1), { card: BY['g6_u05:island'], profile: bad })); } assert.equal(G.opened({}, null), ''); assert.equal(G.opened({}, { wrong: 0 }), '');
});

// ---------------------------------------------------------------- bots on the rules
/** One step of a player who knows this step with the chance p, and guesses with her eyes open otherwise. */
function step(L, p, rnd) {
  const know = rnd() < p; if (L.kind === 'twins') { const q = L.holes[L.at]; return G.pickKey(L, know ? q.opts.indexOf(q.right) : pick(q.opts.map((_, i) => i).filter((i) => !q.out.includes(q.opts[i])), rnd)); }
  if (L.kind === 'rust') return L.sel < 0 ? G.tapPlate(L, know ? L.bad.find((x) => !L.fixed.includes(x)) : pick(L.need.map((_, i) => i).filter((i) => !L.fine.includes(i) && !L.fixed.includes(i)), rnd)) : G.typeLetter(L, know ? L.need[L.sel] : G.shining(L) || pick([...'aeiouyscktdjgvfnm'], rnd));
  if (L.kind === 'family') { for (const d of L.dials) if (know) d.i = d.a; else if (!d.locked) d.i = Math.floor(rnd() * d.opts.length); return G.pull(L); }
  if (know) return G.typeLetter(L, L.need[L.typed.length]); if (L.tiles && !L.glow) { const i = pick(L.tiles.map((_, k) => k).filter((k) => !L.tiles[k].used && !L.tiles[k].off), rnd); return G.typeLetter(L, L.tiles[i].ch, i); } return G.typeLetter(L, G.shining(L) || pick([...'etaoinsrhldcumfpgwybvkxjqz'], rnd));
}
test('chest: bots: a reader opens every lock clean, guessing does not, and every lock opens in the end', () => {
  const rnd = prng(11), out = {}; for (const kind of G.KINDS) { const list = of(kind), row = {}; for (const [name, p] of [['reader', 1], ['half', 0.5], ['blind', 0]]) { let clean = 0, most = 0; const N = 700; for (let i = 0; i < N; i++) { const L = G.makeLock(kind, pick(list, rnd), rnd); assert.equal(L.kind, kind, L.card.id); let n = 0; while (!L.done && n < 400) { step(L, p, rnd); n += 1; assert.ok(L.pins >= 1 && L.pins <= 5); } assert.ok(L.done, `${kind} ${L.word} never opens`); most = Math.max(most, n); if (!L.wrong) clean += 1; } row[name] = +(clean / N * 100).toFixed(1); row[name + 'Most'] = most; } out[kind] = row; assert.equal(row.reader, 100, kind); assert.ok(row.blind < 13, `${kind} ${row.blind}`); assert.ok(row.half < 65, kind); } console.log(JSON.stringify(out));
});
test('chest: clues always lead out, cost one pin each, and never hand over the last step', () => {
  const rnd = prng(13); for (const kind of G.KINDS) for (let i = 0; i < 40; i++) { const L = G.makeLock(kind, pick(of(kind), rnd), rnd); let n = 0; while (G.clueNext(L) && n < 40) { const before = L.wrong; G.clue(L); n += 1; assert.equal(L.wrong, before + 1); } assert.ok(n < 40); assert.ok(!L.done, kind + ' opened by clues alone'); assert.equal(G.clue(L).r, 'none'); let q = 0; while (!L.done && q++ < 60) step(L, 1, rnd); assert.ok(L.done); assert.deepEqual(Object.keys(G.result(L)).sort(), ['card', 'exp', 'gold', 'id', 'kind', 'text', 'voice', 'wrong']); }
});
test('chest: lines of the dragon are short and made of known words', () => {
  const rnd = prng(17), seen = new Set(); for (const kind of G.KINDS) for (let i = 0; i < 80; i++) { const L = G.makeLock(kind, pick(of(kind), rnd), rnd, { first: i % 2 === 0 }); for (let n = 0; n < 40 && !L.done; n++) { const r = i % 3 ? step(L, 0.1, rnd) : G.clue(L); if (r.line) seen.add(r.line); if (r.r === 'none') step(L, 1, rnd); } } for (const s of seen) { assert.ok(s.length <= 74, s); goodLine(s.replace(/"[^"]*"/g, 'it').replace(/^it/, 'It'), 90); } assert.ok(seen.size > 30);
});

// ---------------------------------------------------------------- the real board
const board = (kind, card, rnd, extra = {}) => B.chestGame(rnd, { card, kind, voice: kind === 'sound', profile: { ...saveOf(6, 3, { met: extra.met ? Object.fromEntries(G.KINDS.map((k) => [k, 1])) : {} }), region: extra.region || 'village' } });
const codeOf = (ch) => 'Key' + ch.toUpperCase();
/** One right action, by keys or by the mouse; bad: a wrong one. */
function act(g, how, bad, rnd) {
  const L = g.lock, click = (b) => g.click(b.x + b.w / 2, b.y + b.h / 2), letter = (ch) => { if (how === 'keys') g.key(codeOf(ch)); else if (L.tiles) { const i = L.tiles.findIndex((q) => !q.used && q.ch === ch), [x, y] = g.tileAt(i); g.click(x + g.size / 2, y + g.size / 2); } else click(BOARD.find((b) => b.ch === ch)); };
  if (L.kind === 'twins') { const p = L.holes[L.at], i = bad ? p.opts.findIndex((s) => s !== p.right && !p.out.includes(s)) : p.opts.indexOf(p.right); if (how === 'keys') { if (rnd() < 0.5) g.key('Digit' + (i + 1)); else { let n = 0; while (L.sel !== i && n++ < 5) g.key('ArrowRight'); g.key('Enter'); } } else click(g.keyAt(i)); return; }
  if (L.kind === 'rust') { if (L.sel < 0) { const i = bad ? L.need.findIndex((_, k) => !L.bad.includes(k) && !L.fine.includes(k) && !L.fixed.includes(k)) : L.bad.find((k) => !L.fixed.includes(k)); if (how === 'keys') { let n = 0; while (L.cur !== i && n++ < 20) g.key('ArrowRight'); g.key('Enter'); } else { const q = g.row.cells.find((k) => k.letter === i); g.click(q.x, 352); } } else letter(bad ? [...'zxqwp'].find((ch) => !L.tried.has(ch)) : L.need[L.sel]); return; }
  if (L.kind === 'family') { L.dials.forEach((d, k) => { let n = 0; const to = bad && !d.locked && k === L.dials.length - 1 ? (d.a + 1 + Math.floor(rnd() * (d.opts.length - 1))) % d.opts.length : d.a; while (d.i !== to && n++ < 5) { if (how === 'keys') { let m = 0; while (L.cur !== k && m++ < 4) g.key('ArrowRight'); g.key('ArrowDown'); } else { const b = g.dialAt(k); g.click(b.x + b.w / 2, b.y + b.h - 20); } } }); if (how === 'keys') g.key('Enter'); else g.click(500, 460); return; }
  if (bad) { const ch = L.tiles ? (L.tiles.find((q) => !q.used && !q.off && q.ch !== L.need[L.typed.length]) || {}).ch : [...'zxqjv'].find((q) => q !== L.need[L.typed.length] && !L.tried.has(q)); if (ch) letter(ch); return; } letter(L.need[L.typed.length]);
}
for (const how of ['keys', 'clicks']) test(`chest: every kind played on the board with ${how} only, clean and with mistakes`, () => {
  const rnd = prng(how === 'keys' ? 21 : 22); for (const kind of G.KINDS) for (let i = 0; i < 24; i++) { const g = board(kind, pick(of(kind), rnd), rnd, { met: i % 3 > 0, region: ['village', 'harbor', 'forest', 'desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream'][i % 12] }), L = g.lock; frame(g, 0.1); if (g.news) { run(g, 0.5); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.news); assert.equal(L.wrong, 0); run(g, 0.5); }
    let n = 0; while (!L.done && n++ < 90) { act(g, how, i % 2 === 1 && n % 2 === 0, rnd); run(g, 0.45); frame(g, n * 0.45); } assert.ok(L.done, `${kind} ${L.word}`); if (i % 2 === 0) assert.equal(L.wrong, 0, `${kind} ${L.word} ${how}`);
    assert.equal(g.done(), null); g.key('Enter'); assert.equal(g.done(), null, 'Enter does not skip the opening at once'); run(g, 1); frame(g, 60); if (how === 'keys') g.key('Enter'); else g.click(280, 300); const r = g.done(); assert.ok(r && r.id === 'chest' && r.kind === kind && r.wrong === L.wrong && r.gold >= 6 && r.exp >= 8 && r.card.id === g.card.id); assert.match(r.text, /^The chest is open: ".+"!$/); }
});
test('chest: whole words typed quickly open twins, rust and family too; nothing is lost and nothing costs a pin', () => {
  const rnd = prng(31); for (const kind of ['twins', 'rust', 'family', 'riddle', 'sound', 'tiles']) for (const card of of(kind)) { const g = board(kind, card, rnd, { met: true }), L = g.lock; for (const ch of letters(L.kind === 'family' ? L.answer : card.word)) { if (L.done) break; g.key(codeOf(ch)); } if (!L.done && kind !== 'rust') g.key('Enter'); assert.equal(L.wrong, 0, `${kind} ${card.word}`); assert.ok(L.done, `${kind} ${card.word}: ${L.kind === 'twins' ? JSON.stringify(L.holes) : ''}`); }
});
test('chest: the new lock is shown once, its first mistake is free, Enter only closes the card', () => {
  const g = board('riddle', BY['g8_u09:drought'], prng(1)); assert.ok(g.news); assert.ok(frame(g, 1).some((s) => s === 'New lock!')); g.key('ArrowLeft'); assert.ok(g.news); g.key('KeyD'); assert.ok(!g.news); assert.equal(g.lock.typed, 'd'); g.key('KeyZ'); assert.equal(g.lock.wrong, 0); g.key('KeyX'); assert.equal(g.lock.wrong, 1); assert.equal(g.lock.pins, 4); g.key('KeyX'); assert.equal(g.lock.wrong, 1, 'the same wrong letter costs nothing'); g.key('Slash'); assert.equal(g.lock.pins, 3); assert.ok(!board('riddle', BY['g8_u09:drought'], prng(1), { met: true }).news);
  const t = board('twins', BY['g6_u04:restaurant'], prng(2)); t.key('Enter'); t.key('Enter'); assert.equal(t.lock.wrong + t.lock.at, 0); const f = board('family', BY['g6_u03:friendly'], prng(2), { met: true }); f.key('Enter'); assert.equal(f.lock.wrong, 0, 'an unturned dial costs nothing');
});
// (two twin holes have only four wrong keys, so that lock never comes to zero)
test('chest: zero pins: the dragon helps, nothing is lost, the lock stays honest', () => {
  for (const kind of G.KINDS.filter((k) => k !== 'twins')) { const rnd = prng(41), g = board(kind, kind === 'family' ? BY['g6_u03:friendly'] : kind === 'riddle' || kind === 'sound' ? BY['g8_u02:lighthouse'] : BY['g6_u04:restaurant'], rnd, { met: true }), L = g.lock; for (let n = 0; n < 60 && !L.woken; n++) { if (rnd() < 0.5) act(g, 'keys', true, rnd); else g.key('Slash'); run(g, 0.1); if (L.done) break; } assert.ok(L.woken, kind); assert.equal(L.pins, 5); assert.ok(!L.done, kind); frame(g, 3); let q = 0; while (!L.done && q++ < 60) { act(g, 'keys', false, rnd); run(g, 0.2); } assert.ok(L.done, kind); assert.ok(L.wrong >= 5); }
});
test('chest: what main.js and e2e need: the first chest of a new child has letter plates, closes by itself, works without an example', () => {
  const g = B.chestGame(prng(9), { card: BY['g6_u01:uniform'], profile: { words: {} }, voice: false }); assert.equal(g.kind, 'tiles'); assert.equal(g.hear, undefined); assert.equal(g.card.word, 'uniform'); assert.equal(g.tiles.length, 9); const wrong = g.tiles.findIndex((q) => q.ch !== 'u'), at = (i) => { const [x, y] = g.tileAt(i); g.click(x + g.size / 2, y + g.size / 2); }; at(wrong); assert.equal(g.lock.wrong, 1); for (const ch of 'uniform') at(g.tiles.findIndex((q) => !q.used && q.ch === ch)); assert.ok(g.lock.done); run(g, 4); assert.ok(g.done().text.includes('chest is open'));
  assert.equal(B.chestGame(prng(1), {}), null); assert.equal(B.chestGame(prng(1), { card: { id: 'x', word: 'a', vi: 'một' } }), null); const n = B.chestGame(prng(1), { card: { id: 'x:zebra', word: 'zebra', vi: 'ngựa vằn' } }); assert.ok(n); frame(n, 1); for (const s of ['tiles', 'twins', 'sound', 'rust', 'family', 'riddle']) assert.ok(frame(board(s, pick(of(s), prng(2)), prng(3), { met: true }), 1).length);
  for (const kind of G.KINDS) for (const c of of(kind)) { const b = board(kind, c, prng(4), { met: true }); b.lock.vi = true; if (kind === 'tiles') { const [x, y] = b.tileAt(b.tiles.length - 1), [x0] = b.tileAt(0); assert.ok(b.size >= 44 && y + b.size <= 560 && x + b.size <= 560 && x0 >= 0, c.word); } if (kind === 'rust') assert.ok(b.row.x0 >= 10 && b.row.x1 <= 550 && b.row.unit > 33, c.word); if (kind === 'twins') { const q = b.keyAt(0); assert.ok(q.x >= 0); } }
});
