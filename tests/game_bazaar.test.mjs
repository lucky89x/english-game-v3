// The deeper bazaar (core/deep/bazaar.js, ui/deep/bazaar.js): node --test tests/game_bazaar.test.mjs   Helpers: tests/deep_help.mjs.
// 1 the texts; 2 a second reader who knows only the English finds the same tray, the same coins, the same news; 3 what the customer says to a mistake;
// 4 players made of rules on the real board; 5 keys only, a finger only, the first try, mending, leaving. VISITS=2000 plays the full number of visits.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/bazaar.js';
import { deepGame, MAP } from '../src/ui/deep/bazaar.js';
import { AT } from '../src/ui/deep/bazaar_art.js';
import { AT4, AT5, PAGE_GO } from '../src/ui/deep/bazaar_art2.js';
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

test('bazaar: rows, helper, help text, names of the shop', () => { goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 6); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length < 160); for (const l of [...S.THANKS, ...S.SORRY, ...S.TIP, ...S.MENDED]) goodLine(l, 60); for (let l = 1; l <= 3; l++) assert.ok(deepGame(prng(1), lvl(l)).help.length < 330); });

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

// ================================================================ levels 4 to 6 (23/12, turn 144)
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50 }, TEEN = [...NUM, 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const value = (w) => { const [a, b] = w.toLowerCase().split('-'); return a in TENS ? TENS[a] + (b ? TEEN.indexOf(b) : 0) : TEEN.indexOf(a); }, NW = `((?:twenty|thirty|forty|fifty)(?:-\\w+)?|${TEEN.slice(1).reverse().join('|')})`;
/** The most he can pay, from his words alone. tag: the price; said: his offer before. */
function most(text, tag, said = 0) {
  const s = text.toLowerCase(), all = (s.match(new RegExp(`\\b${NW}\\b`, 'g')) || []).map(value), [a, b, c] = all, re = (t) => new RegExp(t).test(s);
  if (re('half of that')) return tag / 2; if (re('halfway')) { assert.equal(a, tag); return (a + b) / 2; } if (re('cheaper|off\\b|your price, less')) return tag - all[all.length - 1]; if (re('and three twos|and two twos|and four twos')) return a + 2 * b;
  if (re('each of us')) return a * b; if (re('i said|to the .* i offered you')) { assert.ok(all.includes(said), s); return said + (a === said ? b : a); }
  if (re("won't give me any|if my friend had paid")) return a; if (re('my mum gave me .* more\. but i must keep')) return a + b - c; if (re("i've got the same|we've each got")) return 2 * a - b; if (re('twice as much')) return 3 * a; if (re('i was given .* birthday')) return a - b - c;
  if (re('i need|we need|spent|lost|at least|lower than that|i\'ll keep')) return a - b; if (re('can give me|more than that|lent me another|higher|in that one|so with these')) return a + b; assert.equal(all.length, 1, s); return a;
}
const FACT = { food: 'apple egg carrot bread fish melon cake orange lemon', tree: 'apple orange lemon', fruit: 'apple melon orange lemon', baker: 'bread cake', orange: 'orange carrot', breaks: 'egg teapot', cook: 'fish egg', round: 'apple orange melon', again: 'basket teapot' }, inFact = (k, g) => FACT[k].split(' ').includes(g.en === 'loaf of bread' ? 'bread' : g.en);
/** One clue in English: a test for a good. */
function clue(w, stall) {
  const s = w.toLowerCase().replace(/^(it|they) /, ''), priceOf = (n) => stall.find((g) => g.en === n || (n === 'bread' && g.en === 'loaf of bread')).price; let m;
  if ((m = /(?:cheaper than|less than) the ([a-z]+),? but more (?:expensive )?than the ([a-z]+)/.exec(s))) { const [a, b] = [priceOf(m[1]), priceOf(m[2])]; return (g) => g.price < a && g.price > b; }
  if ((m = /(?:costs?) twice as much as the ([a-z]+)/.exec(s))) { const p = priceOf(m[1]); return (g) => g.price === 2 * p; } if ((m = /costs? (\w+) gold more than the ([a-z]+)/.exec(s))) { const p = priceOf(m[2]) + value(m[1]); return (g) => g.price === p; } if ((m = /costs? less than (\w+) gold/.exec(s))) { const p = value(m[1]); return (g) => g.price < p; }
  if ((m = /(?:costs? the same as|costs? exactly as much as) the ([a-z]+)/.exec(s))) { const p = priceOf(m[1]); return (g) => g.price === p && g.en !== m[1]; } if ((m = /(?:cheaper than|as expensive as) the ([a-z]+)/.exec(s))) { const p = priceOf(m[1]); return (g) => g.price < p; } if ((m = /(?:more expensive than|costs? more than) the ([a-z]+)/.exec(s))) { const p = priceOf(m[1]); return (g) => g.price > p; }
  const no = /n't/.test(s) && !/if you aren't/.test(s), k = /before you eat|cooked/.test(s) ? 'cook' : /tree/.test(s) ? 'tree' : /fruit/.test(s) ? 'fruit' : /baker/.test(s) ? 'baker' : /colour/.test(s) ? 'orange' : /break/.test(s) ? 'breaks' : /round/.test(s) ? 'round' : /again|many years/.test(s) ? 'again' : /eat/.test(s) ? 'food' : ''; assert.ok(k, w); return (g) => inFact(k, g) !== no;
}
/** All clues of a riddle, found in the text itself. */
function clues(text) { return text.replace(/^(What's the word\?|I don't know the English word\.|I've forgotten the name!|What do you call it\?|I can't think of the word\.|I'm sorry, I don't know what it's called\.) */, '').split(/(?<=[.])\s+/).flatMap((t) => t.replace(/\.$/, '').split(/,? (?:and|but) (?=it|they|you|a baker|people|its|their)/i)); }
const allOffers = function* (n = 25, r = prng(12)) { for (const f of S.HAG) for (const grade of GR) for (const low of f.low ? [false, true] : [false]) for (let i = 0; i < n; i++) { if (f.bands !== (grade === 6 ? 'A' : 'B')) continue; const feast = /feast/.test(f.part), m = f.part === 'back' ? 5 + i % 9 : f.part === 'feast2' ? 18 + i % 6 : 0, q = S.makeOffer({ ids: [f.id], low, tags: feast ? [36, 49] : [12, 20], paid: m ? m + 2 : 0, m, rnd: r }); if (q) yield { q, m, f, low }; } };

test('bazaar 4: every haggler can pay one most, and the second reader finds it; the answers to a wrong price', () => {
  const seen = new Set();
  for (const { q, m, f, low } of allOffers()) {
    seen.add(f.id + low); goodLine(q.text, 125); assert.equal(most(q.text, q.tag, m), q.max, `${q.text} ${q.tag} ${m}`); assert.ok(Number.isInteger(q.max) && q.max < q.tag && q.max >= S.lowest(q.tag) || low); assert.equal(q.low, q.max < q.paid); assert.ok(q.paid !== q.max && q.paid < q.tag); for (const k of q.marks) assert.ok(q.text.includes(k), k);
    for (const p of [0, q.max, q.max + 1, q.tag, Math.max(1, q.max - 1), q.paid, Math.max(1, q.paid - 1)]) { const c = S.checkPrice(q, p); assert.equal(c.ok, low ? p === 0 : p === q.max, `${q.text} ${p}`); if (!c.ok) { goodLine(c.line, 70); assert.ok(!/\d|\b(two|three|four|five|six|seven|eight|nine|ten)\b/.test(c.line), c.line); } }
  }
  for (const f of S.HAG) { assert.ok(seen.has(f.id + false) || /^q[1256]$/.test(f.id), f.id); if (f.low) assert.ok(seen.has(f.id + true), f.id); } for (const l of [...S.DEALS, ...S.LEAVE, ...S.AWAY, ...S.FOUND, ...S.CART_FULL, S.NOTHING]) goodLine(l, 60);
});
test('bazaar 4: the auction has one best bidder', () => {
  const r = prng(4), who = new Set(); for (const grade of GR) for (let i = 0; i < 400; i++) {
    const q = S.makeAuction(grade, r), v = {}, name = (id) => S.BIDDERS[id], read = (b) => { const s = b.text.toLowerCase(), n = (s.match(new RegExp(`\\b${NW}\\b`, 'g')) || []).map(value), o = q.bids.find((x) => x !== b && s.includes(name(x.who))); return o ? read(o) + (/less|below/.test(s) ? -n[0] : n[0]) : n.length > 1 ? n[0] - n[1] : n[0]; };
    for (const b of q.bids) { goodLine(b.text, 90); v[b.who] = read(b); assert.equal(v[b.who], b.v, b.text); who.add(b.who); } const top = Math.max(...Object.values(v)); assert.equal(Object.values(v).filter((x) => x === top).length, 1); assert.equal(q.max, top); assert.equal(v[q.bids[q.best].who], top); assert.ok(top <= S.CELLS);
    for (let k = 0; k < 3; k++) for (const p of [top, top - 1, top + 1, q.bids[k].v]) { const c = S.checkAuction(q, k, p); assert.equal(c.ok, k === q.best && p === top); goodLine(c.line, 90); }
  } assert.equal(who.size, Object.keys(S.BIDDERS).length);
});
test('bazaar 5: the words fit one good, or two or three and one question tells them apart', () => {
  const r = prng(9), ids = new Set(), qs = new Set(); for (const grade of GR) for (let i = 0; i < 900; i++) {
    const stall = S.newStall(r), left = 1 + i % 3, three = i % 5 === 4 && left === 1, q = S.makeRiddle({ goods: stall, left, three, rnd: r, grade, use: S.TRUTHS[i % S.TRUTHS.length].id }); if (!q) continue; ids.add(q.id); goodLine(q.text, 125); assert.equal(new Set(stall.map((x) => x.en)).size, 8);
    const c = clues(q.text).map((w) => clue(w, stall)), fit = stall.filter((g) => c.every((t) => t(g))).map((g) => g.en).sort(); assert.deepEqual(fit, [...q.fits].sort(), `${q.text} ${stall.map((g) => g.en + g.price)}`); assert.ok(fit.includes(q.want)); assert.equal(fit.length, left);
    assert.equal(q.asks.length, left > 1 ? 3 : 0); assert.equal(q.asks.filter((e) => e.good).length, left > 1 ? 1 : 0); for (const e of q.asks) { goodLine(e.q, 60); goodLine(e.a, 60); qs.add(e.id); assert.equal(new Set(e.answers).size, e.good ? left : 1); }
    for (const g of stall) { const a = S.checkRiddle(q, g.en, []); if (!fit.includes(g.en)) { assert.ok(!a.ok && !a.more); goodLine(a.line, 100); assert.ok(q.text.toLowerCase().includes(a.mark.toLowerCase()), a.mark); } else assert.equal(!!a.ok, left === 1); if (left > 1) { const k = q.asks.findIndex((e) => e.good), b = S.checkRiddle(q, g.en, [k]); assert.equal(b.ok, g.en === q.want); if (!b.ok) goodLine(b.line, 90); } }
  } assert.equal(ids.size, S.TRUTHS.length, [...ids].join()); assert.ok(qs.size >= 9, String(qs.size));
});
test('bazaar 5: one pair of cards tells the brother the right thing', () => {
  const r = prng(19); for (const grade of GR) for (let i = 0; i < 300; i++) {
    const stall = S.newStall(r), q = S.makeTell({ goods: stall, rnd: r, grade }), c = q.cards.map((k) => { goodLine(k.words, 60); return clue(k.words.slice(0, -1), stall); }), good = []; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const f = stall.filter((g) => c[a](g) && c[b](g)); if (f.length === 1 && f[0].en === q.want) good.push([a, b]); const k = S.checkTell(q, [b, a]); goodLine(k.line, 60); assert.equal(k.ok, a === q.right[0] && b === q.right[1]); if (!k.ok) goodLine(k.why, 60); }
    assert.deepEqual(good, [q.right], `${q.want} ${q.cards.map((k) => k.words)}`);
  }
});
/** The feast: what the cook and the old man want. */
function feastReads(text, left, shelf) {
  const s = text.toLowerCase(), f = (t) => new RegExp(t.replace(/@/g, THING).replace(/#/g, `\\b${N}`)).exec(s), out = {}, add = (g, n) => { if (n) out[idOf(g)] = (out[idOf(g)] || 0) + n; }; let q;
  if ((q = f('# @ and the same number of @'))) { add(q[2], num(q[1])); add(q[3], num(q[1])); } else if ((q = f("i need # @, but i've already got # in my bag\\. and # @"))) { add(q[2], num(q[1]) - num(q[3])); add(q[5], num(q[4])); } else if ((q = f('for # people! everybody gets an? @\\. the pot needs # @'))) { add(q[2], num(q[1])); add(q[4], num(q[3])); }
  else if ((q = f('as many @ as @, and # @ will do'))) { add(q[1], num(q[3])); add(q[2], num(q[3])); } else if ((q = f('last year i took # @ and # @'))) { add(q[2], 2 * num(q[1])); add(q[4], 2 * num(q[3])); } else if ((q = f('i usually take # @, but tonight i need # more than usual\\. and # @'))) { add(q[2], num(q[1]) + num(q[3])); add(q[5], num(q[4])); }
  else if ((q = f("# @, please\\. if you haven't got enough, give me # @"))) { if (left[idOf(q[2])] >= num(q[1])) add(q[2], num(q[1])); else add(q[4], num(q[3])); } else if ((q = f("i'd like # @, but only if you haven't got # @")) || (q = f('# @ will do for the big plate, but the sultan would rather have # @'))) { if (left[idOf(q[4])] >= num(q[3])) add(q[4], num(q[3])); else add(q[2], num(q[1])); }
  else if ((q = f("i'd like # @, unless you've got fewer than that\\. in that case, # @"))) { if (left[idOf(q[2])] >= num(q[1])) add(q[2], num(q[1])); else add(q[4], num(q[3])); }
  else if ((q = f('# of those things'))) { const w = text.split(/what's the word\? |what do you call them\? /i)[1], c = clues(w).map((x) => clue(x, shelf)), l = shelf.filter((g) => c.every((t) => t(g))); assert.equal(l.length, 1, text); add(l[0].en, num(q[1])); }
  else if ((q = f('# guests are coming, and every two guests need a candle')) || (q = f('expecting # guests, and one candle'))) { const n = value(q[0].match(new RegExp(`\\b${NW} guests`))[1]); add('candle', /every two/.test(s) ? n / 2 : n / 3); add('teapot', 1); } else if ((q = f('expecting (\\w+) guests, and one candle'))) { add('candle', value(q[1]) / 3); add('teapot', 1); }
  else if ((q = f('there are # tables')) || (q = f('each of the # tables'))) add('candle', 2 * num(q[1]) + 1); else if ((q = f("i'd love # @, but .* just #,"))) add(q[2], num(q[3])); else if ((q = f("i'd have taken # @ if .*old\\. # will"))) add(q[2], num(q[3])); else if ((q = f('i only want # @')) || (q = f('says no\\. # @ will be plenty'))) add(q[2], num(q[1])); else assert.fail(text); return out;
}
test('bazaar 6: every part of the feast has one right tray; the price; the bill; the secret', () => {
  const r = prng(31), ids = new Set(), secret = { orange: /nothing makes him happier than a fresh orange|asks for one simple orange/, melon: /he loved melons|no cake has ever tasted as good/, candle: /afraid of the dark|needs more light/, basket: /carries his food in|put his shopping in/, apple: /small red fruit|except apples/, teapot: /make his tea in a flower pot|made it in/ };
  for (const grade of GR) for (let i = 0; i < 260; i++) {
    const f = S.makeFeast({ grade, rnd: r, only: [S.FEAST_IDS[i % S.FEAST_IDS.length], S.SECRETS[i % S.SECRETS.length].id] }), left = { ...f.left }; assert.ok(Object.values(left).every((v) => v <= S.FULL));
    for (const [k, q] of [[0, f.courses[0]], [1, f.courses[1]], ['old', f.old], [2, f.courses[2]], [3, f.courses[3]]]) {
      ids.add(q.id); goodLine(q.text.replace('... Oh', '. Oh'), 170); const shelf = f.shelves[k === 2 || k === 3 ? 1 : 0]; assert.deepEqual(feastReads(q.text, left, shelf), q.want, `${q.text} ${JSON.stringify(left)}`); assert.equal(q.total, S.totalOf(q.want)); for (const [id, n] of Object.entries(q.want)) { assert.ok(shelf.some((x) => x.en === id) && n <= S.MOST); if (shelf === f.shelves[0]) { assert.ok(left[id] >= n, 'enough'); left[id] -= n; } } for (const p of q.parts) { assert.ok(q.text.includes(p.mark), p.mark); goodLine(p.line, 90); }
    }
    const [a, b] = f.offers; assert.equal(f.total, f.courses.reduce((x, y) => x + y.total, 0)); assert.ok(a.paid > S.lowest(f.total), 'a red number is on the board'); assert.ok(a.low && !b.low && a.paid === b.paid && a.max < a.paid && b.max > b.paid && b.max >= S.lowest(f.total) && b.max < 50); assert.equal(most(a.text, f.total), a.max); assert.equal(most(b.text, f.total, a.max), b.max); goodLine(b.text, 125);
    goodLine(f.secret.text, 190); assert.ok(f.secret.text.includes(f.secret.mark)); assert.ok(f.shelves[1].some((x) => x.en === f.secret.want)); assert.deepEqual(Object.keys(secret).filter((k) => secret[k].test(f.secret.text)), [f.secret.want]);
  } assert.equal(ids.size, S.FEAST_IDS.length, S.FEAST_IDS.filter((x) => !ids.has(x)).join());
});

// ---------------------------------------------------------------- players on the board of levels 4 to 6
const say2 = (g, v) => { for (const d of String(v)) g.key(`Digit${d}`); }, rnd1 = (r, n) => Math.floor(r() * n), ZXC = ['KeyZ', 'KeyX', 'KeyC'];
const LATE = {
  still: () => null,
  random: (g, r) => ({ price: rnd1(r, 5) ? S.lowest(g.q.tag || 20) + rnd1(r, 20) : 0, who: rnd1(r, 3), good: rnd1(r, 8), ask: rnd1(r, 3), cards: [rnd1(r, 2), 2 + rnd1(r, 2)], want: MIND.random(g, r).want, coins: MIND.random(g, r).coins, gift: rnd1(r, 6) }),
  /** Does not read: a price that wins something, a good at random, the money counted right. */
  blind: (g, r) => ({ ...LATE.random(g, r), price: g.phase === 'price' ? (rnd1(r, 4) ? g.q.paid + 1 + rnd1(r, g.q.tag - g.q.paid - 1) : 0) : 10 + rnd1(r, 8), want: MIND.blind(g, r).want, coins: g.pay && coinsFor(g.pay.change) }),
  /** Reads names and numbers: takes a number of the sentence for the price; the first clue only; no question. */
  half: (g, r) => { const m = LATE.blind(g, r); if (g.phase === 'price') { const l = (g.q.text.toLowerCase().match(new RegExp(`\\b${NW}\\b`, 'g')) || []).map(value).filter((v) => v < g.q.tag), v = l.length ? Math.max(...l) : g.q.tag - 1; m.price = v < g.q.paid ? 0 : v; } else if (g.phase === 'auction') { const l = g.q.bids.map((b) => Math.max(...(b.text.toLowerCase().match(new RegExp(`\\b${NW}\\b`, 'g')) || ['one']).map(value))); m.price = Math.max(...l); m.who = l.indexOf(m.price); } else if (g.phase === 'riddle') { const c = clue(clues(g.q.text)[0], g.shelf), l = g.shelf.map((x, i) => (c(x) ? i : -1)).filter((i) => i >= 0); m.good = l[rnd1(r, l.length)]; } else if (g.phase === 'tell') { const l = g.q.cards.map((x, i) => (x.clue.test(S.good(g.q.want)) ? i : -1)).filter((i) => i >= 0); m.cards = S.mixed(l, r).slice(0, 2); } else if (g.phase === 'sale') { const n = nouns(g.q.text, g.left); m.want = Object.fromEntries(Object.entries(n).filter(([k]) => at(g, k) >= 0)); } return m; },
  sure: (g) => ({ price: g.q.low ? 0 : g.q.max, who: g.q.best, good: at(g, g.q.want), ask: (g.q.asks || []).findIndex((e) => e.good), cards: g.q.right, want: g.q.want, coins: g.pay && coinsFor(g.pay.due, g.pay.rule), gift: g.phase === 'gift' ? at(g, g.feast.secret.want) : 0 }),
  /** Reads well but never says "Sorry!". */
  greedy: (g, r) => { const m = LATE.sure(g, r); if (g.phase === 'price' && g.q.low) m.price = g.q.paid + 1; return m; },
  reader: (g, r) => (r() < 0.05 ? LATE.half(g, r) : LATE.sure(g, r)),
  /** A child of eleven: one step in nine is read carelessly, and she often gives before she asks. */
  child: (g, r) => { if (g.phase === 'riddle' && g.q.asks.length && !g.asked.length && r() < 0.4) { const fits = g.q.fits.map((k) => at(g, k)); return { ...LATE.sure(g, r), good: fits[rnd1(r, fits.length)], ask: -1 }; } return r() < 0.11 ? LATE.half(g, r) : LATE.sure(g, r); },
};
function late(g, name, r, { max = 900, dt = 0.1, sleep = 0, slow = false } = {}) {
  let t = 0, told = null; const phases = new Set(); while (!g.over && t < max) {
    g.update(dt, new Set()); t += dt; phases.add(g.phase); if (name === 'still') continue; if (g.shown) { if (!slow) { g.shown.min = 0; g.shown.t = Math.min(g.shown.t, 0.05); } continue; } if (g.calm > 0 || g.over || g.phase === 'start') continue;
    if (g.phase === 'secret' || g.phase === 'palace') { if (slow && g.pageT < 7) continue; g.key('Enter'); continue; } const m = LATE[name](g, r); t += sleep;
    if (g.phase === 'price') { if (!m.price) g.key('KeyS'); else { g.price = 0; g.fresh = true; say2(g, m.price); g.key('Enter'); } } else if (g.phase === 'auction') { g.key(ZXC[m.who]); say2(g, m.price); g.key('Enter'); if (!g.shown) { say2(g, 9); g.key('Enter'); } }
    else if (g.phase === 'riddle') { if (g.q.asks.length && m.ask >= 0 && told !== g.q) { g.key(ZXC[m.ask]); told = g.q; } press(g, m.good); g.key('Enter'); if (!g.shown && g.q.asks.length && name !== 'sure') { const k = [0, 1, 2].find((i) => !g.asked.includes(i)); if (name === 'child' || name === 'reader') g.key(ZXC[g.q.asks.findIndex((e) => e.good)]); else if (k !== undefined) g.key(ZXC[k]); } }
    else if (g.phase === 'tell') { while (g.picks.length) g.key('Backspace'); for (const i of m.cards) press(g, i); g.key('Enter'); }
    else if (g.phase === 'sale') { while (g.tray.length) g.key('Backspace'); for (const [k, n] of Object.entries(m.want || {})) for (let i = 0; i < n && at(g, k) >= 0; i++) press(g, at(g, k)); if (!g.tray.length) for (let i = 0; i < 6 && !g.tray.length; i++) press(g, i); g.key('Enter'); }
    else if (g.phase === 'pay') { while (g.coins.length) g.key('Backspace'); for (const v of m.coins || []) press(g, S.COINS.indexOf(v)); g.key('Enter'); } else if (g.phase === 'gift') { press(g, m.gift); g.key('Enter'); }
  } return { t, phases };
}
test('bazaar 4-6: players made of rules: only a reader wins, and a child with a slip now and then nearly always', () => {
  const n = Math.max(20, Math.round((+process.env.VISITS || 240) / 6)), table = [];
  for (let l = 4; l <= 6; l++) for (const grade of GR) {
    const rates = bots((name, rnd) => { const g = deepGame(rnd, lvl(l, grade)); late(g, name, rnd, { max: name === 'still' ? 60 : 900 }); return g.result || { goal: false, clean: false, skill: false }; }, n, ['still', 'random', 'blind', 'half', 'reader', 'greedy', 'child'], 5);
    table.push(`${l}/${grade} ${Object.entries(rates).map(([k, v]) => `${k} ${(v.goal * 100).toFixed(1)}/${(v.skill * 100).toFixed(0)}`).join('  ')}`); assert.deepEqual(botFaults(rates), [], table.join('\n')); assert.ok(rates.child.goal >= 0.85, table.join('\n')); if (l === 4) assert.ok(rates.greedy.goal < 0.03, 'saying sorry counts');
  } if (process.env.SHOW) console.log(table.join('\n'));
});
test('bazaar 4-6: a whole visit with the keys, every frame readable; the stars; the length; an old save opens level 4', () => {
  for (let l = 4; l <= 6; l++) for (const grade of GR) for (const first of [false, true]) {
    const g = deepGame(prng(l * 10 + grade), lvl(l, grade, { first })), r = prng(2); let k = 0; const upd = g.update; g.update = (dt, h) => { upd(dt, h); if (k++ % 4 === 0) frame(g, k / 10); }; const s = late(g, 'sure', r); assert.equal(g.right, 8); assert.deepEqual([g.result.goal, g.result.clean, g.result.skill], [true, true, true]);
    assert.deepEqual([...s.phases].sort(), { 4: ['auction', 'over', 'price'], 5: ['over', 'riddle', 'tell'], 6: ['gift', 'palace', 'pay', 'price', 'sale', 'secret'] }[l]); assert.equal(g.done(), null); run(g, l === 6 ? 4.7 : 3.4); frame(g, 99); const d = g.done(); assert.deepEqual([d.id, d.score, d.right, d.asked], ['bazaar', 8, 8, 8]); assert.ok(d.pts >= 90 && d.seen.length >= 6 && !d.miss.length, `${d.pts} ${d.seen}`); assert.ok(!d.seen.includes('')); goodLine(d.text);
  }
  for (let l = 4; l <= 6; l++) for (const grade of GR) { const s = late(deepGame(prng(l), lvl(l, grade)), 'child', prng(l + grade), { sleep: 22, slow: true }); if (process.env.SHOW) console.log(`length ${l}/${grade}: ${(s.t / 60).toFixed(1)} min`); assert.ok(s.t > 170 && s.t < 480, `${l}: ${s.t}`); }
  const p = { mini: { lv: { bazaar: { top: 3, stars: [3, 2, 1], got: [7, 3, 1], pts: [120, 80, 70], seen: ['a1'], miss: [], tries: 0 } } } }, st = lvOf(p, 'bazaar', 6); assert.equal(st.top, 4, 'a star in level 3 opens level 4'); for (let l = 4; l <= 6; l++) { const g = deepGame(prng(l), lvl(l, 6, { st: lvOf(p, 'bazaar', 6) })); late(g, 'sure', prng(1)); run(g, 5); finish(p, 'bazaar', 6, l, g.done()); } const now = lvOf(p, 'bazaar', 6); assert.deepEqual(now.got, [7, 3, 1, 7, 7, 7]); assert.deepEqual(now.pts.slice(0, 3), [120, 80, 70]); assert.ok(now.seen.includes('a1'));
});
test('bazaar 4-6: a finger alone can do everything', () => {
  const tap = (g, b) => { assert.ok(b.x >= 0 && b.x + b.w <= 560.5 && b.y >= 0 && b.y + b.h <= 560 && b.w >= 44 && b.h >= 44, JSON.stringify(b)); g.click(b.x + b.w / 2, b.y + b.h / 2); }, cell = (g, v) => AT4.cell(v - Math.max(1, (g.q.tag || 20) - S.CELLS + 1));
  for (let l = 4; l <= 6; l++) for (const grade of GR) {
    const g = deepGame(prng(l + 40), lvl(l, grade, { first: true })); let n = 0; while (!g.over && n++ < 9000) {
      g.update(0.1, new Set()); if (g.shown) { g.click(300, 180); continue; } if (g.calm > 0 || g.over || !g.q) continue; const m = LATE.sure(g), q = g.q;
      if (g.phase === 'price') { if (q.low) { tap(g, AT4.sorry); continue; } tap(g, cell(g, q.tag)); assert.equal(g.price, q.tag); tap(g, AT4.pencil); assert.equal(g.from, q.tag); tap(g, cell(g, q.max)); assert.equal(g.price, q.max); frame(g, n); tap(g, AT4.go); }
      else if (g.phase === 'auction') { tap(g, AT4.go); assert.ok(!g.shown && g.tip, 'nobody is chosen yet'); tap(g, AT4.bid(q.best)); assert.equal(g.who, q.best); tap(g, cell(g, q.max)); tap(g, AT4.go); assert.ok(g.shown.ok); }
      else if (g.phase === 'riddle') { tap(g, AT5.go); assert.ok(!g.shown, 'no thing is chosen'); tap(g, AT5.good(0)); tap(g, AT5.cover); assert.equal(g.covers.length, 1); tap(g, AT5.cover); assert.equal(g.covers.length, 0); if (q.asks.length) { tap(g, AT5.good(m.good)); tap(g, AT5.go); assert.ok(!g.shown && g.tip, 'ask first'); goodLine(g.tip.line, 80); tap(g, AT5.ask(m.ask)); } tap(g, AT5.good(m.good)); tap(g, AT5.go); assert.ok(g.shown.ok); }
      else if (g.phase === 'tell') { tap(g, AT5.card(0)); tap(g, AT5.card(1)); tap(g, AT5.card(2)); assert.equal(g.picks.length, 2); tap(g, AT5.card(0)); tap(g, AT5.card(1)); assert.equal(g.picks.length, 0); m.cards.forEach((i) => tap(g, AT5.card(i))); tap(g, AT.go); assert.ok(g.shown.ok); }
      else if (g.phase === 'sale') { for (const [k, c] of Object.entries(q.want)) for (let i = 0; i < c; i++) tap(g, AT.good(at(g, k))); tap(g, AT.go); } else if (g.phase === 'pay') { tap(g, AT.pencil); for (const v of m.coins) tap(g, AT.coin(S.COINS.indexOf(v))); tap(g, AT.go); } else if (g.phase === 'gift') { tap(g, AT.good(m.gift)); tap(g, AT.go); } else if (g.phase === 'secret') tap(g, PAGE_GO); else g.click(280, 300);
    } assert.ok(g.over && g.right === 8 && g.result.skill, `${l}: ${g.right}`);
  }
});
test('bazaar 4-6: mistakes: once to mend, then Layla shows it and says why; the messages keep the keys away', () => {
  const go = (g, s) => run(g, s); let g = deepGame(prng(3), lvl(4)); go(g, 1); g.key('Enter'); assert.ok(!g.shown && g.tip && g.tries === 0, 'no number is no mistake'); const bad = () => { g.price = 0; g.fresh = true; say2(g, g.q.tag); g.key('Enter'); }; bad(); assert.ok(g.shown && !g.shown.ok && !g.shown.last); assert.equal(g.marks[0], 'wrong'); frame(g); g.key('Enter'); assert.ok(g.shown, 'too quick'); go(g, 2.8); g.key('Enter'); go(g, 0.1); assert.equal(g.shown, null); assert.equal(g.n, 0); go(g, 1); const right = g.q.max; bad(); assert.ok(g.shown.last); go(g, 2); assert.ok(frame(g).some((s) => s.includes(String(right)))); go(g, 9); assert.equal(g.n, 1); assert.deepEqual([g.right, g.pts, g.jar], [0, 0, 0]);
  bad(); go(g, 8); g.fresh = true; say2(g, g.q.max); g.key('Enter'); assert.ok(g.shown.ok); assert.equal(g.pts, S.PAY.mended); assert.equal(g.right, 0);
  // two numbers typed one after the other; too large a number starts again; arrows and Backspace
  g = deepGame(prng(8), lvl(4)); go(g, 1); say2(g, 11); assert.equal(g.price, g.q.tag >= 11 ? 11 : 1); g.key('Backspace'); assert.equal(g.price, 1); g.key('ArrowRight'); assert.equal(g.price, 2); g.key('ArrowDown'); assert.equal(g.price, Math.min(12, g.q.tag)); g.key('ArrowUp'); g.key('KeyP'); assert.equal(g.from, g.price); say2(g, 7); assert.equal(g.price, 7); say2(g, 7); assert.equal(g.price, 7);
  // the feast: his number may be below the board: typed, it counts (and Layla would lose); A and D do nothing next to S; the secret cannot be skipped by hammering
  g = deepGame(prng(8), lvl(6)); let waited = 0; const u6 = g.update; g.update = (dt, h) => { u6(dt, h); if (g.phase === 'secret') { g.key('Enter'); waited = Math.max(waited, g.pageT); } if (g.step && g.step.kind === 'feastlow' && !g.shown && !(g.calm > 0) && !g.price) { g.key('KeyA'); g.key('KeyD'); assert.equal(g.price, 0); g.fresh = true; say2(g, 3); assert.equal(g.price, 0); g.fresh = true; say2(g, 12); assert.equal(g.price, 12); frame(g); g.key('KeyP'); g.key('Backspace'); assert.equal(g.price, 0); frame(g); g.from = 0; } }; late(g, 'sure', prng(1)); assert.ok(waited > 3 && g.right === 8, `${waited} ${g.right}`);
  // he comes back: two offers, one point
  g = deepGame(prng(5), lvl(4)); let turns = 0; const upd = g.update; g.update = (dt, h) => { upd(dt, h); turns = Math.max(turns, g.turn); if (g.turn) assert.ok(g.q.max > g.talk[0].max && g.q.max > g.q.paid); }; late(g, 'sure', prng(1)); assert.equal(turns, 1); assert.equal(g.marks.length, 8);
  // riddle: a good that fits but is not the only one is no mistake; after the answer it is
  g = deepGame(prng(6), lvl(5)); while (!(g.q && g.q.asks && g.q.asks.length)) { if (!g.shown && !(g.calm > 0) && g.phase === 'riddle') { press(g, at(g, g.q.want)); g.key('Enter'); } if (g.shown) g.shown.t = Math.min(g.shown.t, 0.05), g.shown.min = 0; g.update(0.1); } go(g, 1); press(g, at(g, g.q.want)); g.key('Enter'); assert.ok(!g.shown && g.tries === 0 && g.tip); g.key(ZXC[g.q.asks.findIndex((e) => e.good)]); const other = g.q.fits.find((x) => x !== g.q.want); press(g, at(g, other)); g.key('Enter'); assert.ok(!g.shown.ok); assert.match(g.shown.line, /I told you/); go(g, 7); press(g, at(g, other)); g.key('Enter'); assert.ok(g.shown.last); for (const t of [0.5, 1, 1, 1, 1]) { go(g, t); frame(g, 50 + t); } go(g, 9); assert.notEqual(g.q.want, null);
  // the wrong present, the wrong pair, the wrong bidder: no star, and the right thing is shown
  for (const [l, p] of [[4, 'auction'], [5, 'tell'], [6, 'gift']]) { const h = deepGame(prng(l), lvl(l)), r = prng(1), fine = LATE.sure; h.update = ((u) => (dt, k) => { u(dt, k); if (h.phase === p && !h.shown && !(h.calm > 0)) { if (p === 'auction') { h.key(ZXC[(h.q.best + 1) % 3]); say2(h, 5); h.key('Enter'); } else if (p === 'tell') { for (const i of [0, 1, 2, 3].filter((x) => x !== h.q.right[0]).slice(0, 2)) press(h, i); h.key('Enter'); } else { press(h, h.shelf.findIndex((x) => x.en !== h.feast.secret.want)); h.key('Enter'); } for (let i = 0; i < 5; i++) { frame(h, 200 + i); u(0.6); frame(h, 201 + i); } } })(h.update); assert.ok(fine); late(h, 'sure', r); assert.deepEqual([h.result.goal, h.result.clean, h.result.skill], [true, true, false], p); }
});
test('bazaar 4-6: what was missed comes back once in levels 4 and 5; first tries; helper; idea cards; aloud; leaving', () => {
  let back = 0; for (let s = 0; s < 8; s++) for (const l of [4, 5]) { const g = deepGame(prng(s * 5 + l), lvl(l, GR[s % 2])), upd = g.update; let last = null, n = 0; g.update = (dt, h) => { upd(dt, h); if (g.step && g.step.extra && g.step !== last) { n += 1; assert.ok(['price', 'riddle'].includes(g.phase)); } last = g.step; }; late(g, 'half', prng(s)); back += n; assert.equal(g.marks.length, 8); assert.ok(n <= 2); } assert.ok(back >= 8, String(back));
  for (let l = 4; l <= 6; l++) for (const grade of GR) { const g = deepGame(prng(l), lvl(l, grade, { first: true })); run(g, 1); assert.match(g.info(), /Làm thử/); goodLine(g.q.text); frame(g); while (g.step.trial) { if (!g.shown && !(g.calm > 0)) { if (g.phase === 'price') { say2(g, most(g.q.text, g.q.tag)); g.key('Enter'); } else if (g.phase === 'riddle') { press(g, at(g, 'candle')); g.key('Enter'); } else { for (const [k, n] of Object.entries(reads(g.q.text))) for (let i = 0; i < n; i++) press(g, at(g, k)); g.key('Enter'); } } g.update(0.1); } assert.deepEqual([g.n, g.right, g.pts, g.marks.length, g.jar, g.cart.length], [0, 0, 0, 0, 0, 0]); }
  for (let l = 4; l <= 6; l++) { const g = deepGame(prng(l), lvl(l, 8, { helper: true })), upd = g.update; let k = 0; g.update = (dt, h) => { upd(dt, h); if (k++ % 9 === 0) frame(g, k); }; late(g, 'sure', prng(1)); assert.ok(g.result.goal && g.result.clean && !g.result.skill); assert.ok(deepGame(prng(1), lvl(l, 6, { guest: true })).help !== g.help); }
  for (let l = 4; l <= 6; l++) { const g = withLevel(deepGame(prng(l), lvl(l, 6, { first: true })), 'bazaar', lvl(l, 6, { first: true })); frame(g, 0); g.update(0.1, new Set()); frame(g, 4); g.key('Enter'); run(g, 1); frame(g, 2); for (const t of [0.5, 2.5, 4.6]) { const f = fakeCanvas(); g.ideaPic(f.ctx, t); } }
  const g = deepGame(prng(5), lvl(4)); run(g, 1); assert.equal(lastSaid(), clean(g.q.text)); g.click(HEAR_HIT.x + 5, HEAR_HIT.y + 20); assert.equal(g.price, 0); assert.equal(g.done(), null, 'leaving in the middle gives nothing');
});

test('bazaar, grades 6 and 7: the money of a sentence never hangs on "have spent" or "had" against "have got"', () => {
  const n = (a, b) => a + Math.floor((b - a) / 2); n.rnd = prng(3); const said = (id) => { const f = S.HAG.find((x) => x.id === id), r = f.make({ T: 20, m: 9, n }) || f.make({ T: 20, m: 9, n: Object.assign((a) => a, { rnd: prng(1) }) }); return r; };
  for (const f of S.HAG.filter((x) => x.bands === 'A')) { const r = said(f.id); assert.ok(r, f.id); assert.ok(!/\b(have|has|'ve|'s) (just |already )?(spent|found|given|lost|paid|taken)\b/.test(r[0]), r[0]); assert.ok(r[0].includes(r[2]), `${f.id}: the mark stands in the line`); goodLine(r[0], 110); }
  assert.match(said('g16')[0], /^I had .* and then my mum gave me \w+ more\. But I must keep/); assert.match(said('g7')[0], /this morning, but I spent/);
});
