// Style Studio with levels (core/deep/style.js, ui/deep/style.js): node --test tests/game_style.test.mjs
// 1 the briefs, read by a second reader who knows only the English and the price cards; 2 players made of rules; 3 the board with keys and with a
// finger; 4 leaving, helper, the old game. VISITS=2000 plays the full number of visits of the plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/core/deep/style.js';
import { deepGame, MAP } from '../src/ui/deep/style.js';
import { AT, IDEAS } from '../src/ui/deep/style_art.js';
import { withLevel, HEAR_HIT } from '../src/ui/levels.js';
import { bots, botFaults, lvOf } from '../src/core/levels.js';
import { Arcade } from '../src/ui/arcade.js';
import { styleGame } from '../src/ui/style.js';
import { lastSaid, clean } from '../src/ui/speech.js';
import { prng, frame, run, fakeCanvas, goodLine, goodLevels } from './deep_help.mjs';

const BAND = [6, 8], CW = S.COLOURS.join('|'), IT = Object.keys(S.SLOT), IW = IT.map((x) => x.toLowerCase()).sort((a, b) => b.length - a.length).join('|'), named = (w) => IT.find((x) => x.toLowerCase() === w), list = (w) => Object.keys(w), pick = (l, r) => l[Math.floor(r() * l.length) % l.length];
/** A second reader, written from the English alone. Returns { need: [[item, …one of these]], ban: Set, tests: [(worn, q) => bool] }. */
function reads(text) {
  let s = text.toLowerCase(); const need = [], ban = new Set(), tests = [], re = (t) => new RegExp(t.replace(/#/g, '(\\d+)').replace(/@/g, `(${CW})`).replace(/%/g, `(${IW})`));
  const cut = (t) => { const m = re(t).exec(s); if (m) s = (s.slice(0, m.index) + ' ~ ' + s.slice(m.index + m[0].length)).replace(/ +/g, ' '); return m; }, on = (t, f) => { const m = cut(t); if (m) f(...m.slice(1).map((x) => (/^\d+$/.test(x) ? +x : named(x) || x))); return m; };
  const must = (...l) => need.push(l), col = (it, c) => { must(it); tests.push((w) => w[it] === c); }, unlike = (it, c) => tests.push((w) => w[it] !== c), twin = (a, b) => tests.push((w) => w[a] === w[b]), other = (a, b) => tests.push((w) => !w[a] || !w[b] || w[a] !== w[b]), none = (c) => tests.push((w) => !Object.values(w).includes(c)), one = (c, n = 1) => tests.push((w) => Object.values(w).filter((x) => x === c).length >= n), only = (...l) => tests.push((w) => Object.values(w).every((c) => l.includes(c))), pay = (n) => tests.push((w, q) => q.total(w) <= n), away = (...l) => l.forEach((x) => ban.add(x)), hot = () => away('coat', 'raincoat', 'scarf', 'boots');
  // another person, another time, another colour
  on('my friend has an? @ hat\\. i want a hat too, but not the same colour as hers', (c) => { must('hat'); unlike('hat', c); }); on("just bought an? @ hat\\. i need a hat as well, but i don't want people to think it's his", (c) => { must('hat'); unlike('hat', c); });
  on('the last shop gave me an? @ dress, although i had asked for an? @ one', (c, d) => col('dress', d)); on("i need shoes that aren't @", (c) => { must('shoes'); unlike('shoes', c); }); on('my dog always eats my shoes, so no shoes', () => away('shoes')); on('i used to love @', () => {}); on('i only wear @ and @', (c, d) => only(c, d));
  on('i want an? @ dress', () => assert.fail()); on('an? @ dress and a hat\\. the hat can be any colour, but not @', (c, d) => { col('dress', c); must('hat'); unlike('hat', d); }); on('in my favourite colour\\. i love @', (c) => col('scarf', c)); on('but i love @', () => {}); on('two @ things', (c) => one(c, 2));
  on('i like @ and i like @, but not together! choose one of them for my t-shirt', (c, d) => { must('T-shirt'); tests.push((w) => [c, d].includes(w['T-shirt']) && !(Object.values(w).includes(c) && Object.values(w).includes(d))); }); on("my new bag, but it isn't here! it is @", (c) => col('bag', c)); on('my legs are hot: no trousers', () => away('trousers'));
  on('my sister is wearing @\\. choose any colour except hers for my t-shirt', (c) => { must('T-shirt'); unlike('T-shirt', c); }); on('shoes which match it', () => { must('shoes'); twin('shoes', 'T-shirt'); }); on("lost my glasses, so i need new ones\\. any colour will do, as long as it isn't @", (c) => { must('glasses'); unlike('glasses', c); }); on('nothing around my neck', () => away('scarf'));
  on('neither hats nor scarves', () => away('hat', 'scarf')); on('crazy about @', () => {}); on('i want to look like last year: i wore @ then', () => assert.fail()); on("i don't want to look like last year: i wore @ then", (c) => none(c));
  on('if the t-shirt is @, the trousers must be @\\. if not, both must be the same colour', (c, d) => tests.push((w) => (w['T-shirt'] === c ? w.trousers === d : w['T-shirt'] === w.trousers))); on('a t-shirt and trousers in one colour, but my glasses should be different', () => { must('T-shirt'); must('trousers'); must('glasses'); twin('T-shirt', 'trousers'); other('glasses', 'T-shirt'); });
  on('@ is unlucky', none); on("can't sing in a scarf", () => away('scarf')); on("don't put me in @", none); on('my bag matches my shoes', () => { must('bag'); must('shoes'); twin('bag', 'shoes'); }); on("i'd rather have shorts than trousers", () => must('shorts')); on("rather not wear a skirt or a dress", () => away('skirt', 'dress'));
  on('my shoes must be the same colour as my bag', () => { must('bag'); must('shoes'); twin('bag', 'shoes'); }); on('shoes that match my bag', () => { must('bag'); must('shoes'); twin('bag', 'shoes'); }); on('an? @ coat, and boots in the same colour', (c) => { col('coat', c); col('boots', c); }); on('hate dresses', () => away('dress')); on("don't like hats|hate hats", () => away('hat')); on('always wear glasses', () => must('glasses'));
  // the weather
  on('my arms and my legs must be warm', () => { must('coat'); must('trousers'); }); on("my feet mustn't get wet|to my toes|my feet must stay dry|my feet stay dry|a lot of water on the road|dry feet|full of water: think of my feet", () => must('boots')); on("i don't want bare legs|so no bare legs|warm legs", () => must('trousers')); on('warm arms', () => must('coat')); on('a warm neck|something for my neck', () => must('scarf')); on('the sun hurts my eyes', () => must('glasses'));
  if (/dry from head to toe/.test(s)) must('boots'); on('raining cats and dogs|dry from my shoulders|dry from head to toe|going to rain this afternoon|i must stay dry|keep me dry|i don.t want to get wet|something against the rain', () => must('raincoat')); on('something on my feet, but not boots', () => { must('shoes', 'sandals'); away('boots'); }); on("help my head|the sun mustn't burn my face", () => must('hat'));
  on("can't walk far in sandals", () => { must('shoes', 'boots'); away('sandals'); }); on("isn't going to rain", () => away('raincoat')); on('my hat always flies away, so no hat', () => away('hat')); on('look like a banana', () => none('yellow')); on("too hot in a coat", () => away('coat')); on('my toes to get some fresh air', () => must('sandals')); on('i\'d wear boots, but it\'s only cold and dry', () => away('boots')); on('something else for my feet', () => must('shoes'));
  on("won't need boots, just shoes", () => { must('shoes'); }); on('it must match my boots', () => { must('boots'); twin('boots', 'coat'); }); on('shoes, please: boots are too heavy', () => must('shoes')); on('their two colours', () => only('black', 'white')); on("already got a warm scarf, so don't give me another", () => away('scarf')); on('my raincoat and my hat are both @', (c) => { col('raincoat', c); col('hat', c); }); on('never have anything @ on my feet', (c) => ['shoes', 'boots', 'sandals'].forEach((x) => unlike(x, c)));
  on("i'll put on sandals when i arrive", () => {}); on('something for my arms and my neck, but not in the same colour', () => { must('coat'); must('scarf'); other('coat', 'scarf'); }); on('a coat and boots, but not in the same colour', () => { must('coat'); must('boots'); other('coat', 'boots'); }); if (/very hot|so hot today|boiling hot|the sand is hot/.test(s)) hot();
  // the money
  const dear = (it, q) => Math.max(...S.COLOURS.map((c) => q.price(it, c))), cheap = (it, q) => Math.min(...S.COLOURS.map((c) => q.price(it, c))), cost = (w, q, it) => q.price(it, w[it]);
  on('have # coins, but i need # of them for the bus', (a, b) => pay(a - b)); on('gave me # coins and my uncle gave me # more', (a, b) => pay(a + b)); on('have # coins and i want to spend them all', (a) => tests.push((w, q) => q.total(w) === a)); on('got # coins on me, but i\'d like to have at least # left', (a, b) => pay(a - b)); on("earned # coins by washing cars, but i've already spent # on", (a, b) => pay(a - b)); on('i have # coins\\. mum says i can spend half of them', (a) => pay(a / 2)); on('gave me # coins, but she wants # back', (a, b) => pay(a - b)); on('saved # coins, but i owe my brother # of them', (a, b) => pay(a - b)); on("got # coins, but # are for my teacher", (a, b) => pay(a - b));
  on('a dress is too expensive for me', () => away('dress')); on('a skirt for less than # coins', (n) => { must('skirt'); tests.push((w, q) => cost(w, q, 'skirt') < n); }); on('the coat should cost less than # coins', (n) => { must('coat'); tests.push((w, q) => cost(w, q, 'coat') < n); }); on("they mustn't be more expensive than the coat", () => tests.push((w, q) => cost(w, q, 'boots') <= cost(w, q, 'coat')));
  on('my friend paid # coins for her bag\\. mine should be cheaper than hers, but not the cheapest', (n) => { must('bag'); tests.push((w, q) => cost(w, q, 'bag') < n && cost(w, q, 'bag') > cheap('bag', q)); }); on('the cheapest bag', () => { must('bag'); tests.push((w, q) => cost(w, q, 'bag') === cheap('bag', q)); }); on('a hat that costs more than the bag', () => { must('hat'); tests.push((w, q) => cost(w, q, 'hat') > cost(w, q, 'bag')); });
  on('the most expensive hat', () => { must('hat'); tests.push((w, q) => cost(w, q, 'hat') === dear('hat', q)); }); on("everything else together mustn't cost more than # coins", (n) => tests.push((w, q) => q.total(w) - cost(w, q, 'hat') <= n)); on("the cheapest raincoat here\\. it was awful! i'll pay a bit more for mine, but no more than # coins", (n) => { must('raincoat'); tests.push((w, q) => cost(w, q, 'raincoat') > cheap('raincoat', q) && cost(w, q, 'raincoat') <= n); });
  on("i'd prefer trousers to a skirt", () => { must('trousers'); away('skirt'); }); on('i need shoes that match them', () => { must('shoes'); twin('shoes', 'trousers'); }); on('# coins', pay);
  // plain words: no …, nothing …, something …, a colour with a piece, a piece alone
  for (let m; (m = cut("(?:so )?(?:but )?(?:no|don't want an?|don't need an?|\\bor an?|can't sing in a) %"));) away(named(m[1])); on('no @ %', (c, it) => unlike(it, c)); on('nothing @', none); on("(?:don't like|never wear) @", none); on("don't like @", none); on('something @', (c) => one(c)); for (let m; (m = cut('@ %'));) col(named(m[2]), m[1]); if (cut('nothing else')) { const l = need.flat(); tests.push((w) => list(w).every((x) => l.includes(x))); }
  for (let m; (m = cut("(?<!-)\\b%"));) must(named(m[1])); assert.ok(!re('\\b@\\b').test(s.replace(/bees love yellow|penguins are black and white|my cat is white/, '')), `a colour nobody read: ${text} | ${s}`); return { need, ban, tests };
}
const fine = (o, w, q) => o.need.every((l) => l.some((it) => w[it])) && !list(w).some((it) => o.ban.has(it)) && o.tests.every((t) => t(w, q));
/** An outfit the second reader is happy with. */
function wearFor(o, q, r) { for (let i = 0; i < 60000; i++) { let w = {}; for (const l of o.need) if (!l.some((it) => w[it])) w = S.dress(w, pick(l, r), pick(S.COLOURS, r)); for (let k = 0; k < 3 && r() < 0.4; k++) { const it = pick(S.itemsOf(q.level), r); if (!w[it]) w = S.dress(w, it, pick(S.COLOURS, r)); } if (fine(o, w, q)) return w; } return null; }

test('style: the rows of the levels, the helper, the thanks', () => { goodLevels(S.LEVELS); assert.equal(S.LEVELS.length, 3); goodLine(S.HELPER.en); assert.ok(S.HELPER.vi.length < 130); for (const l of S.THANKS) goodLine(l, 60); assert.equal(MAP.title, 'Style Studio'); assert.equal(IDEAS.length, 3); });
for (const level of [1, 2, 3]) test(`style level ${level}: a second reader agrees about every outfit; every wish has its words`, () => {
  const rnd = prng(level * 71), pieces = S.itemsOf(level); let longest = '', yes = 0, no = 0;
  for (const f of [...S.FRAMES.filter((x) => x.level === level), S.TRIALS[level - 1]]) for (let i = 0; i < 24; i++) {
    const q = S.makeBrief(f, rnd), o = reads(q.text); if (q.text.length > longest.length) longest = q.text; goodLine(q.text, 170); assert.ok(q.reqs.length <= 4);
    for (const r of q.reqs) { assert.ok(q.text.includes(r.mark), `"${r.mark}" is not in: ${q.text}`); goodLine(r.ok, 40); goodLine(r.why, 80); }
    const w = wearFor(o, q, rnd); assert.ok(w, 'nothing fits: ' + q.text); assert.ok(S.right(q, w), `${q.id} ${q.text}\n${JSON.stringify(w)} ${JSON.stringify(S.judge(q, w).lines)}`); const m = S.solve(q); assert.ok(m.length, q.text); if (!f.exact) assert.ok(m.length >= (level === 3 ? 3 : 1), `${m.length}: ${q.text}`);
    for (let k = 0; k < 60; k++) {      // one or two steps away from a right outfit
      let v = { ...pick([w, pick(m, rnd)], rnd) }; for (let n = 0; n < 1 + (k & 1); n++) v = S.dress(v, pick(rnd() < 0.6 ? [...q.wear, ...q.bait, ...list(v)] : pieces, rnd), pick(S.COLOURS, rnd)); if (!list(v).length) continue; const x = S.right(q, v); assert.equal(x, fine(o, v, q), `${q.id} ${q.text}\n${JSON.stringify(v)} ${JSON.stringify(S.judge(q, v).lines)}`); if (x) yes += 1; else no += 1;
      const j = S.judge(q, v); assert.equal(j.ok, x); for (const l of j.lines) goodLine(l.line, 42); if (!x && k < 6) { const g = S.mend(q, v, rnd); assert.ok(S.right(q, g), 'mended: ' + q.text); }
    }
    if (i < 4 && !f.exact) { const l = S.lureOf(q, q.trap, rnd); assert.ok(l, 'no trap: ' + q.text); assert.equal(S.check(q, l).filter((x) => !x).length, 1); }
  }
  assert.ok(yes > 1000 && no > 1000, `${yes} ${no}`); if (process.env.VISITS) console.log(longest.length, longest);
});
test('style: enough customers for both bands, a price for every colour, how clothes go together', () => {
  for (const level of [1, 2, 3]) for (const grade of BAND) { const p = S.plan(level, grade); assert.equal(p.length, S.ROUNDS); assert.ok(p.every((x) => x.length >= 3), `${level} ${grade} ${p.map((x) => x.length)}`); assert.ok(new Set(p.flat().map((f) => f.id)).size >= 10); }
  for (let i = 0; i < 50; i++) { const p = S.newPrices(prng(i)); for (const it of IT) { const v = S.COLOURS.map((c) => p[it][c]), lo = Math.min(...v), hi = Math.max(...v); assert.ok(v.every((x) => Number.isInteger(x) && x > 0)); assert.equal(v.filter((x) => x === lo).length, 1, 'one cheapest'); assert.equal(v.filter((x) => x === hi).length, 1, 'one dearest'); } }
  let w = S.dress(S.dress({}, 'T-shirt', 'red'), 'trousers', 'blue'); w = S.dress(w, 'coat', 'red'); w = S.dress(w, 'dress', 'pink'); assert.deepEqual(w, { coat: 'red', dress: 'pink' }); w = S.dress(w, 'raincoat', 'green'); assert.deepEqual(w, { dress: 'pink', raincoat: 'green' }); assert.deepEqual(S.dress(w, 'dress', 'pink'), { raincoat: 'green' }); assert.deepEqual(S.dress(w, 'skirt', 'red'), { raincoat: 'green', skirt: 'red' });
  for (let i = 0; i < 40; i++) { const p = S.presents([{ hat: 'red', shoes: 'blue', coat: 'red' }, { hat: 'red', dress: 'pink' }], prng(i)); assert.ok(p.length <= 2 && p.length > 0); assert.equal(new Set(p.map((x) => x.kind + x.color)).size, p.length); } assert.deepEqual(S.presents([]), []);
});

// ---------------------------------------------------------------- players
const someOf = (g, r, n = 1 + Math.floor(r() * 3)) => { let w = {}; for (let i = 0; i < n; i++) { const it = pick(g.items, r); if (!w[it]) w = S.dress(w, it, pick(S.COLOURS, r)); } return w; };
/** Knows the words for clothes, colours and weather, but no "no", no "not", no "yesterday"; of the money only the first number. */
function keywords(g, r) {
  const s = g.q.text.toLowerCase(); let w = {}; const lim = +(/(\d+)/.exec(s) || [0, 99])[1], tries = () => { w = {}; for (const m of s.matchAll(new RegExp(`(?:(${CW}) )?(?<!-)\\b(${IW})\\b`, 'g'))) if (!w[named(m[2])]) w = S.dress(w, named(m[2]), m[1] || pick(S.COLOURS, r)); if (g.level > 1) for (const [t, it] of [[/rain|pour/, 'raincoat'], [/snow|cold|freez/, 'coat'], [/feet|toes/, 'shoes'], [/neck/, 'scarf'], [/head|face/, 'hat'], [/legs/, 'trousers'], [/eyes/, 'glasses']]) if (t.test(s) && !w[it] && g.items.includes(it)) w = S.dress(w, it, pick(S.COLOURS, r));
    const loose = [...s.matchAll(new RegExp(`\\b(${CW})\\b(?! (?:${IW}))`, 'g'))].map((m) => m[1]); if (loose.length && list(w).length) w = { ...w, [pick(list(w), r)]: pick(loose, r) }; return g.money ? list(w).reduce((n, it) => n + g.q.price(it, w[it]), 0) <= lim : true; };
  for (let i = 0; i < 200 && !tries(); i++); return list(w).length ? w : someOf(g, r, 2);
}
const other = (g, r) => { if (!list(g.worn).length) return someOf(g, r); const w = { ...g.worn }, it = pick(list(w), r); return r() < 0.35 && list(w).length > 1 ? S.dress(w, it, w[it]) : S.dress(w, r() < 0.5 ? it : pick(g.items, r), pick(S.COLOURS, r)); };
const HANDS = {
  random: { wear: someOf, again: other, sure: (r) => r() < 0.4 }, still: { wear: () => ({ hat: 'red' }), again: (g) => ({ hat: g.worn.hat === 'red' ? 'blue' : 'red' }), sure: () => false },
  blind: { wear: (g, r) => someOf(g, r, 2), again: other, sure: () => false }, half: { wear: keywords, again: other, sure: (r) => r() < 0.3 }, reader: { wear: (g, r) => wearFor(reads(g.q.text), g.q, r), again: () => assert.fail('a reader needs no second try'), sure: () => true },
};
function visit(hand, rnd, o, each = null) {
  const g = deepGame(rnd, o); let guard = 0;
  while (!g.over && guard++ < 400) { if (!g.q || g.shown || g.calm > 0) { g.update(g.shown ? 9 : 0.6); continue; } const n = g.notes; if (each) each(g); for (let t = 0; t < 9 && (!n || g.notes === n) && g.phase === 'dress'; t++) { g.worn = (n ? hand.again : hand.wear)(g, rnd); if (!list(g.worn).length) continue; g.key(!n && hand.sure(rnd) ? 'Space' : 'Enter'); if (!n) break; g.calm = 0; } }
  assert.ok(g.over, 'the visit ends'); g.update(4); return g.done();
}
const VISITS = +process.env.VISITS || 200;
for (const level of [1, 2, 3]) test(`style level ${level}: guessing and half reading do not win, reading does (${VISITS} visits each)`, () => {
  const rates = bots((name, rnd) => visit(HANDS[name], rnd, { grade: rnd() < 0.5 ? 6 : 8, level }), VISITS); if (process.env.VISITS) console.log(level, JSON.stringify(rates));
  assert.deepEqual(botFaults(rates, VISITS < 1000 ? { random: [0, 0.03], blind: [0, 0.05], reader: [0.95, 1] } : {}), []); assert.equal(rates.reader.clean, 1); assert.equal(rates.reader.skill, 1); assert.equal(rates.still.goal, 0); assert.ok(rates.half.skill < 0.12 && rates.random.skill < 0.02);
});

// ---------------------------------------------------------------- the board
const lvl = (level, o = {}) => ({ level, rows: S.LEVELS, st: lvOf({}, 'style', 3), ...o }), mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], tap = (g, b) => g.click(...mid(b));
/** Puts an outfit on with real keys or with a finger. */
function put(g, want, how) {
  const n = g.items.length, w = n > 10 ? 7 : 5, go = (it) => { const i = g.items.indexOf(it); if (how === 'finger') { tap(g, AT.tab(i, n)); return; } while (Math.floor(g.items.indexOf(g.sel) / w) !== Math.floor(i / w)) g.key('ArrowDown'); while (g.sel !== it) g.key(g.items.indexOf(g.sel) < i ? 'ArrowRight' : 'ArrowLeft'); };
  const col = (c) => { const k = S.COLOURS.indexOf(c); if (how === 'finger') tap(g, AT.card(k)); else g.key('Digit' + (k + 1) % 10); };
  for (const it of list(g.worn)) if (!want[it]) { go(it); if (how === 'finger') col(g.worn[it]); else g.key('Backspace'); } for (const it of list(want)) if (g.worn[it] !== want[it]) { go(it); assert.equal(g.sel, it); col(want[it]); } assert.deepEqual(Object.entries(g.worn).sort(), Object.entries(want).sort());
}
for (const how of ['keys', 'finger']) test(`style: a whole first visit with ${how} only, every picture drawn`, () => {
  for (const level of [1, 2, 3]) for (const grade of BAND) {
    const rnd = prng(level * 10 + grade), lv = lvl(level, { first: true }), g = withLevel(deepGame(rnd, { ...lv, grade }), 'style', lv), press = (k, b) => (how === 'keys' ? g.key(k) : tap(g, b)), said = (t) => frame(g, t).join(' '); let guard = 0, at = 900; const film = (sec) => { let x = ''; for (let i = 0; i < sec * 10; i++) { run(g, 0.1); x = said(at += 0.1); } return x; }; const saw = new Set();
    said(0); run(g, 0.8); assert.ok(said(1).includes(S.LEVELS[level - 1].en)); if (how === 'keys') g.key('Enter'); else g.click(280, 470); assert.ok(!g.card.open); run(g, 0.2); assert.equal(g.phase, 'dress'); assert.ok(g.trial); saw.add('trial');
    run(g, 0.6); assert.ok(said(2).includes('Just a try!')); press('Space', AT.sure); assert.equal(g.phase, 'dress', 'no I AM SURE in the try'); press('Enter', AT.show); assert.equal(g.phase, 'dress'); assert.equal(g.notes, null); assert.ok(said(2.2).includes('Choose some clothes first!'));
    for (let i = 0; i < 12 && g.phase === 'dress'; i++) { const b = g.guide(); assert.ok(b, 'the hand always shows a place'); tap(g, b); } assert.equal(g.phase, 'trip'); assert.ok(g.trip.ok); assert.equal(g.pts, 0); assert.equal(g.n, 0); said(3); press('Enter', AT.show); assert.equal(g.phase, 'trip', 'the message stays for a moment');
    while (!g.over && guard++ < 400) {
      if (g.shown || g.calm > 0) { said(guard * 0.31); run(g, 0.3); continue; }
      const words = said(guard); for (const w of g.q.text.split(' ')) assert.ok(words.includes(w), `"${w}" is not in the picture`); assert.equal(lastSaid(), clean(g.q.text)); assert.ok(!/undefined/.test(g.info())); if (level === 3) assert.ok(words.includes('Total:'));
      const o = reads(g.q.text), good = wearFor(o, g.q, rnd), n = g.extra ? 9 : g.n, bad = S.lureOf(g.q, g.q.trap, rnd);
      if (n === 1 || n === 2) {      // a mistake first: the notes, then a change (customer 2) or the same again (customer 3)
        put(g, bad, how); press('Enter', AT.show); assert.ok(g.notes, 'notes'); assert.equal(lastSaid(), clean(g.notes.lines.find((l) => !l.ok).line)); press('Enter', AT.ready); assert.equal(g.phase, 'dress', 'a double press does nothing'); run(g, 0.6); const t = said(guard); for (const l of g.notes.lines) for (const w of l.line.split(' ')) assert.ok(t.includes(w), l.line);
        press('Enter', AT.ready); assert.equal(g.phase, 'dress'); assert.ok(said(guard).includes('Change something first!')); run(g, 0.6); if (how === 'keys') { g.key('Space'); assert.equal(g.phase, 'dress'); } if (n === 1) put(g, good, how); else { const it = list(bad)[0], v = S.dress(S.dress(bad, it, bad[it]), 'glasses', S.COLOURS.find((c) => c !== bad.glasses)); put(g, list(v).length ? v : { hat: 'red' }, how); }
        press('Enter', AT.ready); assert.equal(g.phase, 'trip'); if (n === 1) assert.ok(g.trip.ok && g.trip.points === S.PAY.after); else { saw.add('wrong'); assert.ok(!g.trip.ok); assert.ok(S.right(g.q, g.trip.mended)); assert.ok(film(1).includes(g.trip.line.split(' ')[0])); assert.ok(film(1.7).includes('Like this!')); }
      } else { put(g, good, how); if (n === 9) saw.add('extra'); press(n === 0 ? 'Space' : 'Enter', n === 0 ? AT.sure : AT.show); assert.ok(g.trip && g.trip.ok); assert.equal(g.trip.points, n === 9 ? S.PAY.extra : n === 0 ? S.PAY.sure : S.PAY.once); }
    }
    assert.ok(g.over, 'it ends'); assert.deepEqual([...saw].sort(), ['extra', 'trial', 'wrong']); assert.equal(g.right, 3); assert.equal(g.album.length, S.ROUNDS); run(g, 1); assert.equal(g.done(), null); said(1); run(g, 2.4); said(3); const r = g.done(); assert.equal(r.level, level); assert.deepEqual([r.id, r.right, r.asked, r.goal, r.clean, r.skill, r.study], ['style', 3, 4, true, false, false, 'reading']);
    assert.equal(r.seen.length, 4); assert.deepEqual(r.miss, []); assert.ok(r.unlock.length <= 2); for (const u of r.unlock) assert.ok(u.kind && u.color); assert.ok(r.pts >= 400); goodLine(r.text);
  }
});
test('style: every place to press is big enough for a finger and apart from the others', () => {
  for (const n of [10, 14]) for (const last of [[AT.show, AT.sure], [AT.ready]]) { const all = [HEAR_HIT, AT.body, ...last]; for (let i = 0; i < n; i++) all.push(AT.tab(i, n)); for (let k = 0; k < 10; k++) all.push(AT.card(k)); for (const [i, b] of all.entries()) { assert.ok(b.w >= 44 && b.h >= 44 && b.x >= 0 && b.x + b.w <= 560 && b.y >= 0 && b.y + b.h <= 560, JSON.stringify(b)); for (const d of all.slice(i + 1)) assert.ok(b.x + b.w <= d.x || d.x + d.w <= b.x || b.y + b.h <= d.y || d.y + d.h <= b.y, JSON.stringify([b, d])); } }
  const g = deepGame(prng(4), { level: 2, grade: 6 }); run(g, 0.8); g.worn = { hat: 'red', coat: 'blue', boots: 'green', bag: 'pink' }; const at = (y, x = 116) => { g.click(x, y); return g.sel; }; assert.equal(at(484 - 325 * 0.9), 'hat'); assert.equal(at(484 - 200 * 0.9), 'coat'); assert.equal(at(476), 'boots'); assert.equal(at(484 - 125 * 0.9, 162), 'bag');
});
test('style: helper, other customers next time, an unhappy one comes back once', () => {
  const h = visit(HANDS.reader, prng(3), { level: 1, grade: 6, helper: true }); assert.ok(h.goal && h.clean && !h.skill && h.helper); let same = 0;
  for (let i = 0; i < 20; i++) { const a = visit(HANDS.reader, prng(i), { level: 3, grade: 8 }), b = visit(HANDS.reader, prng(i + 60), { level: 3, grade: 8, st: { seen: a.seen, miss: [], pts: [], stars: [] } }); assert.equal(new Set(a.seen).size, 4); same += b.seen.filter((x) => a.seen.includes(x)).length; } assert.ok(same < 30, `${same} of 80 again`);
  let extra = 0, looks = 0; const m = visit(HANDS.still, prng(5), { level: 1 }, (g) => { extra += +(g.extra && !g.notes); if (g.q.girl) { looks += 1; assert.ok(g.who.girl); } }); assert.ok(!m.goal && m.miss.length > 0); assert.ok(extra >= 1 && extra <= 4); assert.equal(m.right, 0); assert.deepEqual(m.unlock, []);
});
test('style: leaving with Escape, R reads the customer again, the old game for scripts', () => {
  const out = [], ar = Object.create(Arcade.prototype), lv = lvl(1); ar.el = { classList: { add() {} } }; ar.onFinish = (x, r) => out.push(r); const g = withLevel(deepGame(prng(1), lv), 'style', lv); run(g, 1); ar.game = g; g.key('Enter'); ar.key('KeyR'); assert.equal(lastSaid(), clean(g.q.text)); ar.key('Escape'); assert.equal(out[0], null);
  const old = styleGame(prng(2), 1); old.click(475, 510); assert.equal(typeof old.draw, 'function');
});
test('style: the map and the pictures of the ideas; a visit lasts three to eight minutes', () => {
  MAP.scene(fakeCanvas().ctx, 1, ''); for (const level of [1, 2, 3]) for (const t of [0.1, 1.4, 2.6]) { const f = fakeCanvas(); deepGame(prng(1), { level }).ideaPic(f.ctx, t); for (const x of f.said) assert.ok(x.px >= 15 && !/undefined|NaN/.test(x.s)); }
  for (const level of [1, 2, 3]) { let sum = 0; for (let i = 0; i < 16; i++) { const g = deepGame(prng(100 + i), { level, grade: i % 2 ? 6 : 8, first: i < 4 }), rnd = prng(i); let sec = 0; const pass = (t) => { sec += t; g.update(t); }; while (!g.over) { if (!g.q || g.shown || g.calm > 0) { pass(0.2); continue; } const w = wearFor(reads(g.q.text), g.q, rnd), slip = i % 3 === 0 && g.n % 2 && !g.notes && S.lureOf(g.q, g.q.trap, rnd); pass(g.q.text.split(' ').length * (g.notes ? 0.2 : 0.75) + list(w).length * (level === 3 ? 7 : 4.5) + 5); g.worn = slip || w; g.key('Enter'); } sum += sec; } const min = sum / 16 / 60; if (process.env.VISITS) console.log(level, min.toFixed(1), 'minutes'); assert.ok(min > 2 && min < 8, String(min)); }
});
test('style: the hand of the first try always knows a next step, also when too much is worn', () => {
  for (const level of [1, 2, 3]) for (let i = 0; i < 12; i++) {
    const r = prng(i + 40), g = deepGame(r, { level, grade: 6, first: true }); run(g, 1); assert.ok(g.trial); for (let k = 0; k < 5; k++) { const p = AT.tab(Math.floor(r() * g.items.length), g.items.length); g.click(p.x + 8, p.y + 8); const c = AT.card(Math.floor(r() * 10)); g.click(c.x + 8, c.y + 8); }
    for (let k = 0; k < 24 && g.trial && g.phase === 'dress'; k++) { const p = g.guide(); assert.ok(p, 'no hand: ' + JSON.stringify(g.worn)); g.click(p.x + p.w / 2, p.y + p.h / 2); run(g, 0.7); } assert.equal(g.phase, 'trip');
  }
});
test('style: a wrong pair of shoes is not called "socks"', () => { const q = S.makeBrief('h6', prng(2)); assert.match(S.judge(q, { raincoat: 'red', boots: 'red' }).bad.no({ raincoat: 'red', boots: 'red' }), /heavy/); assert.match(S.judge(q, { raincoat: 'red' }).bad.no({ raincoat: 'red' }), /socks/); });
