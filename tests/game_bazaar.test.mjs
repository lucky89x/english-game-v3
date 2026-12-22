// The deeper bazaar (core/deep/bazaar.js, ui/deep/bazaar.js): node --test tests/game_bazaar.test.mjs   Helpers: tests/deep_help.mjs.
// 1 the texts; 2 a second reader who knows only the English finds the same tray, the same coins, the same news; 3 what the customer says to a mistake;
// 4 players made of rules on the real board; 5 keys only, a finger only, the first try, mending, leaving. VISITS=2000 plays the full number of visits.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/bazaar.js';
import { deepGame, MAP } from '../src/ui/deep/bazaar.js';
import { AT } from '../src/ui/deep/bazaar_art.js';
import { GOODS } from '../src/core/landgames.js';
import { withLevel, HEAR_HIT } from '../src/ui/levels.js';
import { bots, botFaults, lvOf, finish } from '../src/core/levels.js';
import { Arcade } from '../src/ui/arcade.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const GR = [6, 8], NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const lvl = (level, grade = 6, more = {}) => ({ id: 'bazaar', level, grade, rows: S.LEVELS, row: S.LEVELS[level - 1], st: lvOf({}, 'bazaar'), helper: false, first: false, cards: [], theme: '', guest: false, ...more });

// ---------------------------------------------------------------- the second reader
const FORMS = GOODS.flatMap((g) => [[g.pl, g.en], [g.en, g.en]]).concat([['bread', 'loaf of bread']]).sort((a, b) => b[0].length - a[0].length), THING = `(${FORMS.map((f) => f[0]).join('|')})`, N = `(an?|${NUM.slice(1).join('|')})`;
const idOf = (w) => FORMS.find((f) => f[0] === w)[1], num = (w) => (/^an?$/.test(w) ? 1 : NUM.indexOf(w));
/** Reads an order: { good: number }. left: what is in the baskets (level 3). Written from the sentences alone. */
function reads(text, left = null) {
  let s = text.toLowerCase(), q; const out = {}, re = (t) => new RegExp(t.replace(/@/g, THING).replace(/#/g, `\\b${N}`)), cut = (t) => { const m = re(t).exec(s); if (m) s = `${s.slice(0, m.index)} ~ ${s.slice(m.index + m[0].length)}`; return m; }, add = (g, n) => { const k = idOf(g); out[k] = (out[k] || 0) + n; };
  const rest = () => { let m; while ((m = cut('# @'))) add(m[2], num(m[1])); for (const k of Object.keys(out)) if (!out[k]) delete out[k]; return out; }, has = (g) => left[idOf(g)] || 0;
  if (left) {
    if ((q = cut("i'd like # @\\. if you haven't got any @, give me # @")) || (q = cut("^# @, please\\. if they are (sold) out, i'll take # @"))) { if (has(q[2])) add(q[2], num(q[1])); else add(q[5], num(q[4])); return out; }
    if ((q = cut("give me # @, but only if you haven't got any @\\. if you have, i want # @"))) { if (has(q[3])) add(q[5], num(q[4])); else add(q[2], num(q[1])); return out; }
    if ((q = cut('how many @ have you got\\? i\'ll take all'))) { add(q[1], has(q[1])); return out; }
    if ((q = cut('have you got # @\\? if not'))) { if (has(q[2]) >= num(q[1])) add(q[2], num(q[1])); return out; }
    if ((q = cut("if you've got more than # @, i'd like # *\\. if not, just #,"))) { add(q[2], has(q[2]) > num(q[1]) ? num(q[3]) : num(q[4])); return out; }
    if ((q = cut('give me all your @, please, but leave # for')) || (q = cut("i'll take all the @ except #\\."))) { add(q[1], has(q[1]) - num(q[2])); return out; }
    if ((q = cut('are there more @ or more @ in your baskets\\? give me # from the fuller'))) { assert.notEqual(has(q[1]), has(q[2])); add(has(q[1]) > has(q[2]) ? q[1] : q[2], num(q[3])); return out; }
    if ((q = cut('have you got any @\\? if you have, i want #\\. if you haven\'t, # @'))) { if (has(q[1])) add(q[1], num(q[2])); else add(q[4], num(q[3])); return rest(); }
    if ((q = cut("unless the @ are sold out, i'd like #\\. if they are, # @"))) { if (has(q[1])) add(q[1], num(q[2])); else add(q[4], num(q[3])); return out; }
    if ((q = cut("as long as you've got at least # @ left, i'll take #\\."))) { if (has(q[2]) >= num(q[1])) add(q[2], num(q[3])); return out; }
    if ((q = cut("only want @ if you can give me #\\. if you can't, i'd rather have # @"))) { if (has(q[1]) >= num(q[2])) add(q[1], num(q[2])); else add(q[4], num(q[3])); return out; }
    if ((q = cut("i'd like # @ or # @, whichever you've got more of"))) { assert.notEqual(has(q[2]), has(q[4])); const a = has(q[2]) > has(q[4]); add(a ? q[2] : q[4], num(a ? q[1] : q[3])); return out; }
    if ((q = cut("i'll take # @, or however many you've got left"))) { add(q[2], Math.min(num(q[1]), has(q[2]))); return out; }
    if ((q = cut("# @ will only do if the @ are sold out\\. if they aren't, i'd much rather have # of"))) { if (has(q[3])) add(q[3], num(q[4])); else add(q[2], num(q[1])); return out; }
    if ((q = cut("i'd also like # @, unless they are sold out\\. in that case, # @"))) { if (has(q[2])) add(q[2], num(q[1])); else add(q[4], num(q[3])); return rest(); }
  }
  // what other people bought, what is not wanted, what is at home
  for (const t of ["i don't need an? @", "i've got (?:lots|plenty) of @( at home)?", 'the @ looks? lovely, but not today', 'how much is # @\\?', 'but no @', 'going to buy # @', 'try the @, but', 'neither @ nor @', "doesn't want any @!", 'no @, though', 'used to buy @', 'if i had a bigger bag, i\'d take # @']) cut(t);
  if ((q = cut('my sister bought # @ here, but i only want #'))) add(q[2], num(q[3])); if ((q = cut('my sister bought # @ here\\. i need one (more|fewer) than she did'))) add(q[2], num(q[1]) + (q[3] === 'more' ? 1 : -1));
  if ((q = re('i\'d take # @\\. i haven\'t, so # will').exec(text.toLowerCase()))) { add(q[2], num(q[3])); s = s.replace(/i haven't, so \w+ will/, ''); }
  if ((q = cut('there are # of us, and everybody wants # @'))) add(q[3], num(q[1]) * num(q[2])); if ((q = cut("i've got # grandchildren\\. # @ for each"))) add(q[3], num(q[1]) * num(q[2]));
  if ((q = cut("i need # @(?: altogether)?, but i've already got #"))) add(q[2], num(q[1]) - num(q[3])); if ((q = cut('# @ for me, please, and # for my'))) add(q[2], num(q[1]) + num(q[3]));
  if ((q = cut('# @(?:,| and)(?: please,)?(?: and)? ?the same number of @(?: and twice as many @)?'))) { add(q[2], num(q[1])); add(q[3], num(q[1])); if (q[4]) add(q[4], 2 * num(q[1])); }
  if ((q = cut("doesn't want any @, but i do: #,"))) add(q[1], num(q[2])); if ((q = cut('my mum wants # @, my dad wants #,'))) add(q[2], num(q[1]) + num(q[3]));
  if ((q = cut('as many @ as @, and # @'))) { assert.equal(q[2], q[4]); add(q[1], num(q[3])); add(q[4], num(q[3])); } if ((q = cut('# @, please, and twice as many @'))) { add(q[2], num(q[1])); add(q[3], 2 * num(q[1])); }
  if ((q = cut("my recipe says # @, but i'm cooking for twice as many"))) add(q[2], num(q[1]) * 2); if ((q = cut('one needs # @ and # @\\. the other one needs the same, but without the @'))) { assert.equal(idOf(q[4]), idOf(q[5])); add(q[2], 2 * num(q[1])); add(q[4], num(q[3])); }
  if ((q = cut("i'd like # more @ for myself"))) add(q[2], num(q[1])); if ((q = cut('my son is # today\\. his @ is ready, but i need a @ for every year'))) add(q[3], num(q[1]));
  if ((q = cut('i need # @ today and # more for tomorrow'))) add(q[2], num(q[1]) + num(q[3])); if ((q = cut("away for # days, and i'll eat # @ a day"))) add(q[3], num(q[1]) * num(q[2])); if ((q = cut("these days i prefer @\\. i'll have #,"))) add(q[1], num(q[2]));
  return rest();
}
/** All orders of a level, many times. */
function* orders(l, n = 60, r = prng(l * 7)) {
  for (const grade of GR) for (const part of ['warm', 'twist', 'final']) for (const id of S.idsFor(l, part, grade)) for (let i = 0; i < n; i++) {
    const shelf = S.newShelf(r), left = l === 3 ? S.openStock(shelf, r) : null, q = left ? S.makeStockOrder({ ids: [id], left, hit: i % 2 === 0, rnd: r, grade }) : S.makeOrder({ id, shelf, rnd: r, grade }); if (q) yield { q, shelf, left, grade, i };
  }
}
/** All ways to pay for many prices. */
function* pays(r = prng(3)) { for (const grade of GR) for (const wish of [true, false]) for (let i = 0; i < 1500; i++) { let total = 0; while (!total || !S.fairPrice(total, grade)) total = 1 + Math.floor(r() * 47); const p = S.makePay({ total, wish, grade, rnd: r }); if (p) yield { p, total, grade, wish }; } }

test('bazaar: rows, helper, help text, names of the shop', () => { goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length < 160); for (const l of [...S.THANKS, ...S.SORRY, ...S.TIP, ...S.MENDED]) goodLine(l, 60); for (let l = 1; l <= 3; l++) assert.ok(deepGame(prng(1), lvl(l)).help.length < 330); });

test('bazaar: every order has one right tray, and the second reader finds it', () => {
  let long = ''; const ids = new Set();
  for (let l = 1; l <= 3; l++) for (const { q, shelf, left, grade, i } of orders(l)) {
    ids.add(q.id); const t = `${q.id}: ${q.text} ${left ? JSON.stringify(left) : ''}`; assert.deepEqual(reads(q.text, left), q.want, t); if (i < 12) goodLine(q.text, 145); if (q.text.length > long.length) long = q.text;
    const tray = Object.entries(q.want).flatMap(([k, n]) => new Array(n).fill(k)); assert.deepEqual(S.check(q, tray), [], t); assert.equal(q.total, S.totalOf(q.want)); assert.ok(q.total === 0 || S.fairPrice(q.total, grade), t); assert.ok(Object.keys(q.want).every((k) => shelf.some((x) => x.en === k)), t);
    if (left) for (const [k, n] of Object.entries(q.want)) assert.ok(n <= left[k], t); for (const p of q.parts) { assert.ok(q.text.includes(p.mark), `${q.id}: ${p.mark}`); if (i < 6) goodLine(p.line, 80); }
    // a child who talks of five teapots does not exist
    assert.ok(!/(three|four|five|six|seven) (teapots|baskets)/.test(q.text), t);
  }
  assert.equal(ids.size, S.FRAMES.length + S.STOCK.length, [...S.FRAMES, ...S.STOCK].filter((f) => !ids.has(f.id)).map((f) => f.id).join()); assert.ok(long.length < 146, long);
});

test('bazaar: the money: one sum, a wish that can be granted, and the coins of the wish', () => {
  const seen = new Set();
  for (const { p, total, grade, wish } of pays()) {
    seen.add(p.id); goodLine(p.text, 95); assert.ok(p.note > total); if (p.line) goodLine(p.line, 80); if (p.mark) assert.ok(p.text.includes(p.mark)); assert.ok(p.text.toLowerCase().includes({ 5: 'five', 10: 'ten', 20: 'twenty', 50: 'fifty' }[p.note])); if (grade === 6) assert.ok(p.note <= 20);
    // the second reader
    const s = p.text.toLowerCase(), c = p.note - total, due = /keep the change/.test(s) ? 0 : /one gold is for you/.test(s) ? c - 1 : /keep two for yourself|owe you two/.test(s) ? c - 2 : c, ok = (l) => l.reduce((a, b) => a + b, 0) === due && (!/only ones and twos|nothing bigger than a two/.test(s) || l.every((v) => v <= 2)) && (!/no ones|except ones/.test(s) || !l.includes(1)) && (!/exactly three/.test(s) || l.length === 3);
    assert.equal(p.due, due, s); const all = S.waysOf(due), good = all.filter(ok); assert.ok(good.length, s + total); for (const w of all.slice(0, 60)) assert.equal(S.checkCoins(p, w).ok, ok(w), `${s} ${total} ${w}`);
    assert.equal(S.fewest(p.due, p.rule), Math.min(...good.map((w) => w.length))); if (wish) { const plain = [...all].sort((a, b) => a.length - b.length)[0], r = S.checkCoins(p, p.keep ? S.waysOf(c)[0] : plain); if (!r.ok) assert.equal(r.kind, 'wish', s); }
    if (due) { assert.equal(S.checkCoins(p, []).kind, 'less'); assert.equal(S.checkCoins(p, [...good[0], 20]).kind, 'more'); } else assert.ok(S.checkCoins(p, []).ok);
  }
  assert.equal(seen.size, S.PAYS.length);
});

test('bazaar: the news: three goods, a best one, one good that nobody wants, two that are not named', () => {
  for (const q of S.NEWS) {
    goodLine(q.text, 240); assert.equal(q.goods.length, 6); assert.equal(q.want.length, 3); assert.ok(q.want.includes(q.star)); const said = GOODS.filter((g) => new RegExp(`\\b(${g.en}|${g.pl}|${S.kind(g)})\\b`, 'i').test(q.text)).map((g) => g.en).sort();
    assert.deepEqual(said, Object.keys(q.why).sort(), q.id); assert.equal(said.length, 4); for (const m of Object.values(q.why)) assert.ok(q.text.includes(m), `${q.id}: ${m}`); assert.ok(S.checkNews(q, q.want).ok);
    for (const g of q.goods) if (!q.want.includes(g)) { const r = S.checkNews(q, [q.want[0], q.want[1], g]); assert.equal(r.ok, false); goodLine(r.line); assert.ok(!q.want.some((w) => r.line.includes(S.kind(S.good(w)))), r.line); }
    for (let i = 0; i < 5; i++) { const s = S.shelfOf(q, prng(i)); assert.equal(new Set(s).size, 6); assert.ok(q.want.every((w) => s.some((x) => x.en === w)) && !s.some((x) => Object.keys(q.why).includes(x.en) && !q.want.includes(x.en))); }
  }
  for (const g of GR) { const l = S.newsOf(g); assert.equal(l.length, 8); const first = l.filter((q) => { const at = Object.keys(q.why).sort((a, b) => q.text.indexOf(q.why[a]) - q.text.indexOf(q.why[b])); return at[0] === q.star; }); assert.ok(first.length <= 5, 'the best good is not always the first'); }
});

test('bazaar: the notes at noon: two goods are missing, and only two', () => {
  const r = prng(8); for (const g of GR) for (let i = 0; i < 400; i++) {
    const n = S.makeNoon(S.newShelf(r), g, r), need = []; assert.equal(n.notes.length, 4); assert.equal(new Set(n.notes.map((x) => x.who)).size, 4);
    for (const x of n.notes) { goodLine(x.text, 80); const m = new RegExp(`\\b${N} ${THING}`).exec(x.text.toLowerCase()); if (m && !/don't|needn't|enough/i.test(x.text)) { if (num(m[1]) > n.left[idOf(m[2])]) need.push(idOf(m[2])); } else assert.ok(/don't|needn't|enough|after all/i.test(x.text), x.text); }
    assert.deepEqual(need.sort(), [...n.right].sort()); assert.ok(S.checkNoon(n, n.right).ok); const zero = Object.values(n.left).filter((v) => !v).length; assert.ok(zero >= 2); for (const k of Object.keys(n.left)) if (!n.right.includes(k)) { const c = S.checkNoon(n, [n.right[0], k]); assert.equal(c.ok, false); goodLine(c.line, 80); }
  }
});

test('bazaar: a wrong tray is answered with the words of the order, never with the number', () => {
  for (let l = 1; l <= 3; l++) for (const { q, shelf } of orders(l, 12)) {
    const tray = Object.entries(q.want).flatMap(([k, n]) => new Array(n).fill(k)), no = shelf.find((x) => !q.want[x.en]); let b = S.check(q, [...tray, no.en]); assert.equal(b[0].kind, 'extra'); goodLine(b[0].line, 80); if (!tray.length) continue;
    b = S.check(q, tray.slice(1)); assert.ok(['few', 'none'].includes(b[0].kind)); b = S.check(q, [...tray, tray[0]]); assert.equal(b[0].kind, 'many'); assert.ok(q.text.includes(b[0].mark)); assert.equal(S.check(q, [])[0].kind, 'none');
  }
});

// ---------------------------------------------------------------- players made of rules, on the real board
const press = (g, i) => g.key(`Digit${i + 1}`), at = (g, id) => g.shelf.findIndex((x) => x.en === id), coinsFor = (n, rule) => (S.waysOf(n, rule).sort((a, b) => a.length - b.length)[0] || []);
/** Nouns and numbers only: every good that is named, with the number in front of it; in level 3 what is not in the baskets is left out. */
function nouns(text, left) { const out = {}, re = new RegExp(`(?:\\b${N} )?\\b${THING}\\b`, 'g'); let m; while ((m = re.exec(text.toLowerCase()))) { const k = idOf(m[2]); if (left && !left[k]) continue; if (!out[k] && (!left || !Object.keys(out).length)) out[k] = Math.min(left ? left[k] : 8, m[1] ? num(m[1]) : 1); } return out; }
const MIND = {
  still: () => null,
  random: (g, r) => ({ want: Object.fromEntries(S.mixed(g.shelf, r).slice(0, 1 + Math.floor(r() * 3)).map((x) => [x.en, 1 + Math.floor(r() * 4)])), coins: Array.from({ length: Math.floor(r() * 5) }, () => S.COINS[Math.floor(r() * 5)]), picks: S.mixed(g.shelf, r).map((x) => x.en), star: 0 }),
  /** Does not read, but plays well: gives two sorts, counts the money right. */
  blind: (g, r) => ({ ...MIND.random(g, r), want: Object.fromEntries(S.mixed(g.shelf, r).slice(0, 2).map((x) => [x.en, 1 + Math.floor(r() * 3)])), coins: g.pay && coinsFor(g.pay.change), picks: S.mixed(g.shelf.filter((x) => g.phase !== 'noon' || !g.left[x.en]), r).map((x) => x.en) }),
  /** Reads the names and the numbers and nothing else. */
  half: (g, r) => ({ want: nouns(g.q.text, g.left), coins: g.pay && coinsFor(g.pay.change), picks: g.phase === 'noon' ? S.mixed(g.noon.notes.map((x) => x.id).filter((k) => !g.left[k]), r) : g.phase === 'news' ? Object.keys(nouns(g.q.text)) : g.picks, star: 0 }),
  /** Reads well, but not the wishes about the change. */
  careless: (g, r) => ({ ...MIND.sure(g, r), coins: g.pay && coinsFor(g.pay.change) }),
  sure: (g) => ({ want: g.q.want || {}, coins: g.pay && coinsFor(g.pay.due, g.pay.rule), picks: g.phase === 'noon' ? g.noon.right : g.q.want, star: g.q.star }),
  /** Reads well, but always sells something. */
  greedy: (g, r) => { const m = MIND.sure(g, r), x = g.shelf.find((y) => !g.left || g.left[y.en]); return g.phase === 'sale' && !g.q.total && x ? { ...m, want: { [x.en]: 1 } } : m; },
  /** Reads well, a slip in every twenty. */
  reader: (g, r) => (r() < 0.05 ? MIND.half(g, r) : MIND.sure(g, r)),
};
function play(g, name, r, { max = 900, dt = 0.1, sleep = 0 } = {}) {
  let t = 0; const seen = { t: 0, phases: new Set() };
  while (!g.over && t < max) {
    g.update(dt, new Set()); t += dt; seen.phases.add(g.phase); if (g.shown || g.calm > 0 || g.over || g.phase === 'start') { if (g.shown && name !== 'still') { const c = g.shown; g.shown.min = 0; g.key('Enter'); if (g.shown === c) g.shown.t = Math.min(g.shown.t, 0.05); } continue; }
    const m = MIND[name](g, r); if (!m) { continue; } t += sleep;
    if (g.phase === 'sale') { while (g.tray.length) g.key('Backspace'); for (const [k, n] of Object.entries(m.want)) for (let i = 0; i < n && at(g, k) >= 0; i++) press(g, at(g, k)); if (!g.tray.length && g.level < 3) press(g, 0); g.key(g.tray.length ? 'Enter' : 'Digit0'); }
    else if (g.phase === 'pay') { while (g.coins.length) g.key('Backspace'); for (const v of m.coins || []) press(g, S.COINS.indexOf(v)); g.key('Enter'); }
    else if (g.phase === 'star') { press(g, at(g, m.star || g.picks[0])); g.key('Enter'); }
    else { while (g.picks.length) g.key('Backspace'); for (const k of m.picks || []) if (at(g, k) >= 0 && !g.picks.includes(k) && g.picks.length < (g.phase === 'noon' ? 2 : 3)) press(g, at(g, k)); for (const x of g.shelf) if (g.picks.length < (g.phase === 'noon' ? 2 : 3) && !g.picks.includes(x.en)) press(g, at(g, x.en)); g.key('Enter'); }
  }
  seen.t = t; return seen;
}
test('bazaar: players made of rules: only a reader wins', () => {
  const n = Math.max(20, Math.round((+process.env.VISITS || 240) / 6)); const table = [];
  for (let l = 1; l <= 3; l++) for (const grade of GR) {
    const rates = bots((name, rnd) => { const g = deepGame(rnd, lvl(l, grade)); play(g, name, rnd, { max: name === 'still' ? 60 : 900 }); return g.result || { goal: false, clean: false, skill: false }; }, n, ['still', 'random', 'blind', 'half', 'careless', 'reader'], 5);
    table.push(`${l}/${grade} ${Object.entries(rates).map(([k, v]) => `${k} ${(v.goal * 100).toFixed(1)}/${(v.skill * 100).toFixed(0)}`).join('  ')}`); assert.deepEqual(botFaults(rates), [], table.join('\n'));
    if (l === 1) assert.ok(rates.careless.goal === 0, 'the wishes count'); assert.ok(rates.half.skill <= 0.25, 'the skill star needs reading');
  }
  if (process.env.SHOW) console.log(table.join('\n'));
});

// ---------------------------------------------------------------- the board
test('bazaar: a whole visit with the keys, every frame readable; the third star; the length', () => {
  for (let l = 1; l <= 3; l++) for (const grade of GR) {
    const g = deepGame(prng(l * 10 + grade), lvl(l, grade)), r = prng(2); let k = 0; const upd = g.update; g.update = (dt, h) => { upd(dt, h); if (k++ % 9 === 0) frame(g, k / 10); }; const s = play(g, 'sure', r);
    assert.equal(g.right, 8); assert.deepEqual([g.result.goal, g.result.clean, g.result.skill], [true, true, true]); assert.deepEqual([...s.phases].sort(), { 1: ['over', 'pay', 'sale'], 2: ['news', 'over', 'pay', 'sale', 'star'], 3: ['noon', 'over', 'pay', 'sale'] }[l]); assert.equal(g.done(), null); run(g, 3.4); frame(g, 99);
    const d = g.done(); assert.deepEqual([d.id, d.score, d.right, d.asked], ['bazaar', 8, 8, 8]); assert.ok(d.pts >= 100 && d.seen.length >= 8 && !d.miss.length); goodLine(d.text); const p = {}; const f = finish(p, 'bazaar', l, d, S.LEVELS); assert.ok(f, 'saved');
  }
  // a child needs about twelve seconds for an order and eight for the change
  for (let l = 1; l <= 3; l++) { const s = play(deepGame(prng(l), lvl(l, 6)), 'sure', prng(1), { sleep: 12 }); assert.ok(s.t > 150 && s.t < 480, `${l}: ${s.t}`); }
});

test('bazaar: a finger alone can do everything', () => {
  const tap = (g, b) => g.click(b.x + b.w / 2, b.y + b.h / 2);
  for (let l = 1; l <= 3; l++) {
    const g = deepGame(prng(l + 40), lvl(l, 8, { first: true })); let n = 0;
    while (!g.over && n++ < 9000) {
      g.update(0.1, new Set()); if (g.shown) { g.click(300, 180); continue; } if (g.calm > 0 || g.over || !g.q) continue; const m = MIND.sure(g);
      if (g.phase === 'sale') { const w = Object.entries(m.want); if (!w.length) { tap(g, AT.sorry); continue; } tap(g, AT.good(at(g, w[0][0]))); tap(g, AT.tray(0)); assert.equal(g.tray.length, 0, 'a tap takes it off the tray'); for (const [k, q] of w) for (let i = 0; i < q; i++) tap(g, AT.good(at(g, k))); tap(g, AT.go); }
      else if (g.phase === 'pay') { tap(g, AT.coin(0)); tap(g, AT.coin(1)); assert.deepEqual(g.coins, [1, 2]); tap(g, AT.hand(0)); assert.deepEqual(g.coins, [2]); tap(g, AT.undo); if (!g.pencil) { const p = g.tips; tap(g, AT.pencil); assert.ok(g.pencil && g.tips === Math.max(0, p - 1)); } for (const v of m.coins) tap(g, AT.coin(S.COINS.indexOf(v))); tap(g, AT.go); }
      else if (g.phase === 'star') { tap(g, AT.slot(g.picks.indexOf(g.q.star))); assert.equal(g.star, g.q.star); tap(g, AT.go); }
      else { tap(g, AT.good(at(g, m.picks[0]))); tap(g, AT.slot(0)); assert.equal(g.picks.length, 0); for (const k of m.picks) tap(g, AT.good(at(g, k))); tap(g, AT.go); }
    }
    assert.ok(g.over && g.right === 8, `${l}: ${g.right}`);
  }
  const all = { ...AT }; for (const [k, n] of [['good', 6], ['tray', 6], ['slot', 3], ['coin', 5], ['hand', 12]]) for (let i = 0; i < n; i++) { const b = all[k](i); assert.ok(b.x >= 0 && b.x + b.w <= 560 && b.y + b.h <= 560 && b.w >= 44 && b.h >= 44, k + i); }
});

test('bazaar: a mistake can be mended once, then Layla shows it; Enter never gives the next thing away', () => {
  const g = deepGame(prng(3), lvl(1)), go = (sec) => run(g, sec); go(1); const lure = g.shelf.find((x) => !g.q.want[x.en]).en, bad = () => { while (g.tray.length) g.key('Backspace'); press(g, at(g, lure)); g.key('Enter'); };
  g.key('Enter'); assert.ok(!g.shown && g.tip && g.tries === 0, 'an empty tray is no mistake'); bad(); assert.ok(g.shown && !g.shown.ok && !g.shown.last); assert.equal(g.marks[0], 'wrong'); frame(g); const f = fakeCanvas(); g.draw(f.ctx, 560, 560, 3); assert.ok(f.texts().some((s) => s.includes("didn't ask")));
  const before = [...g.tray]; g.key('Enter'); go(0.2); assert.ok(g.shown, 'too quick'); assert.deepEqual(g.tray, before, 'the tray stays'); go(1.6); g.key('Enter'); go(0.1); if (g.shown) go(1); assert.equal(g.shown, null); g.key('Enter'); assert.equal(g.shown, null, 'the key that closes does not hand over'); go(1); bad(); assert.ok(g.shown.last); go(1.6); frame(g); go(9); assert.equal(g.n, 1); assert.equal(g.right, 0);
  // mended: points, no change to count, no point
  bad(); go(9); for (const [k, n] of Object.entries(g.q.want)) { while (g.tray.includes(lure)) g.key('Backspace'); for (let i = 0; i < n; i++) press(g, at(g, k)); } g.key('Enter'); assert.ok(g.shown && g.shown.ok); assert.equal(g.phase, 'sale'); assert.equal(g.right, 0); go(4); assert.equal(g.n, 2); assert.equal(g.pts, S.PAY.mended);
  // the change: wrong once, then right
  while (g.phase !== 'pay') { for (const [k, n] of Object.entries(g.q.want)) for (let i = 0; i < n; i++) press(g, at(g, k)); g.key('Enter'); go(1); } press(g, 4); press(g, 4); press(g, 4); g.key('Enter'); assert.equal(g.shown.kind, g.pay.due ? 'more' : 'wish'); go(7); assert.equal(g.coins.length, 3); while (g.coins.length) g.key('Backspace'); for (const v of coinsFor(g.pay.due, g.pay.rule)) press(g, S.COINS.indexOf(v)); g.key('Enter'); assert.ok(g.shown.ok); assert.equal(g.right, 0); assert.ok(g.step);
});

test('bazaar: a missed idea comes back once, for points only', () => { let back = 0; for (let s = 0; s < 6; s++) for (let l = 1; l <= 3; l++) { const g = deepGame(prng(s * 5 + l), lvl(l, 8)), r = prng(s), upd = g.update; let last = null, n = 0; g.update = (dt, h) => { upd(dt, h); if (g.step && g.step.extra && g.step !== last) n += 1; last = g.step; }; play(g, 'half', r); back += n; assert.equal(g.marks.length, 8); assert.ok(n <= 2); } assert.ok(back >= 6, String(back)); });

test('bazaar: the first try of each level is easy and does not count; the helper; the guest', () => {
  for (let l = 1; l <= 3; l++) { const g = deepGame(prng(l), lvl(l, 6, { first: true })); run(g, 1); assert.match(g.info(), /Làm thử/); goodLine(g.q.text); if (l !== 2) assert.deepEqual(reads(g.q.text, l === 3 ? g.left : null), g.q.want); frame(g); while (g.step.trial) { const m = MIND.sure(g); if (!g.shown && !(g.calm > 0)) { if (g.phase === 'sale') { for (const [k, n] of Object.entries(m.want)) for (let i = 0; i < n; i++) press(g, at(g, k)); g.key('Enter'); } else if (g.phase === 'pay') { for (const v of m.coins) press(g, S.COINS.indexOf(v)); g.key('Enter'); } else if (g.phase === 'star') { press(g, at(g, m.star)); g.key('Enter'); } else { for (const k of m.picks) press(g, at(g, k)); g.key('Enter'); } } g.update(0.1); } assert.deepEqual([g.n, g.right, g.pts, g.marks.length], [0, 0, 0, 0]); }
  for (let l = 1; l <= 3; l++) { const g = deepGame(prng(l), lvl(l, 8, { helper: true })), upd = g.update; let k = 0; g.update = (dt, h) => { upd(dt, h); if (k++ % 15 === 0) frame(g, k); }; play(g, 'sure', prng(1)); assert.ok(g.result.goal && g.result.clean && !g.result.skill); } assert.ok(deepGame(prng(1), lvl(1, 6, { guest: true })).help !== deepGame(prng(1), lvl(1)).help);
});

test('bazaar: in the frame of the levels: idea card, level map, aloud with R, leaving', () => {
  for (let l = 1; l <= 3; l++) { const g = withLevel(deepGame(prng(l), lvl(l, 6, { first: true })), 'bazaar', lvl(l, 6, { first: true })); frame(g, 0); g.update(0.1, new Set()); frame(g, 4); g.key('Enter'); run(g, 1); frame(g, 2); const f = fakeCanvas(); g.ideaPic(f.ctx, 4.5); }
  const g = deepGame(prng(5), lvl(1)); run(g, 1); assert.equal(lastSaid(), clean(g.q.text)); g.click(HEAR_HIT.x + 5, HEAR_HIT.y + 20); assert.equal(g.tray.length, 0); const c = fakeCanvas(); MAP.scene(c.ctx, 1); assert.equal(MAP.title, 'Bazaar Bargain'); assert.ok(Arcade);
});

test('bazaar: an empty hand is asked about once, so a double Enter costs nothing; the last answer shows the words', () => {
  let n = 0; for (let s = 1; s < 9; s++) { const g = deepGame(prng(s), lvl(1)); run(g, 1); for (const [k, m] of Object.entries(g.q.want)) for (let i = 0; i < m; i++) press(g, at(g, k)); g.key('Enter'); assert.equal(g.phase, 'pay'); run(g, 0.7); g.key('Enter'); assert.ok(!g.shown && g.tip && g.tries === 0, 'asked first'); goodLine(g.tip.line, 60); g.key('Enter'); assert.ok(g.shown); assert.equal(g.shown.ok, !g.pay.due); n++; } assert.equal(n, 8);
  const g = deepGame(prng(3), lvl(1)); run(g, 1); for (let i = 0; i < 2; i++) { while (g.tray.length) g.key('Backspace'); press(g, g.shelf.findIndex((x) => !g.q.parts.some((p) => p.id === x.en))); g.key('Enter'); assert.equal(!!g.shown.mark, i === 1); assert.ok(g.q.text.includes(g.shown.mark)); run(g, 8); }
  let none = 0; for (let s = 1; s < 12; s++) { const h = deepGame(prng(s), lvl(3)), up = h.update; h.update = (dt, k) => { const x = h.shown; if (x && x.last && !x.ok && h.phase === 'sale' && !h.q.total) { none++; assert.ok(x.mark && h.q.text.includes(x.mark), h.q.text); } up(dt, k); }; play(h, 'greedy', prng(s)); } assert.ok(none > 5, String(none));
});
