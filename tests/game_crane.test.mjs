// Quayside Crane (turn 139): the rules, the English and whole plays through the real game object.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CRANE_ROUNDS, THINGS, FAMILY, BOATS, NET, DRIVERS, newHouse, houseOrder, houseFits, houseWhy, houseFacts, reaction, placesFor, put, newFleet, goodFor, fleetOrder, fleetFits, fleetWhy, fleetPraise, amount, height, cranePlan, comeBack, stageOf, swingOf, ROPE } from '../src/core/crane.js';
import { craneGame } from '../src/ui/crane.js';
import { PRIZES } from '../src/core/landgames.js';

const seeded = (n) => () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LOADS = ['pig', 'ducks', 'goat', 'hay', 'milk', 'eggs', 'fruit'];

// ---- a second reader, written apart from the generator: it knows only the words on the card and the picture
const kindOf = Object.fromEntries(Object.entries(THINGS).map(([k, v]) => [v.en, k]));
const N = `(${Object.keys(kindOf).sort((a, b) => b.length - a.length).join('|')})`, ROOM = "(the kitchen|the bathroom|the living room|(?:Grandma|Nam|Vy)'s bedroom)", OF = "(the|my|his|her|Grandma's|Nam's|Vy's)";
const re = (s) => new RegExp('^' + s + '$');
function readHouse(house, text, by, load) {
  const rooms = house.rooms, room = (w) => rooms.findIndex((q) => (q.owner ? `${q.owner}'s bedroom` : q.id === 'living' ? 'the living room' : `the ${q.id}`) === w), of = (w, told) => (w === 'the' ? told : w === 'my' ? rooms.findIndex((q) => q.owner === by) : w === 'his' || w === 'her' ? told : rooms.findIndex((q) => q.owner === w.slice(0, -2)));
  const has = (r, k) => house.slots.some((s) => s.room === r && (s.item === k || s.top === k));
  let told = null, m, t = text.replace(', please.', '.');
  if ((m = t.match(/^One bedroom has a picture of (.+?)\. (Put .+?) in that room\.$/))) { told = rooms.findIndex((q) => q.owner && FAMILY[q.owner].sign === m[1]); assert.ok(told >= 0, text); t = m[2] + '.'; }
  let it = null;
  if ((m = t.match(re(`There is an? ${N} in ${ROOM}\\. (.+)`)))) { told = room(m[2]); it = kindOf[m[1]]; assert.ok(has(told, it), text); t = m[3]; }
  if ((m = t.match(re(`There (?:isn't an? ${N}|aren't any (.+?)s) in ${ROOM}\\. (.+)`)))) { told = room(m[3]); assert.ok(!has(told, load), text); assert.equal(m[1] || m[2], THINGS[load].en); t = m[4]; }
  if ((m = t.match(re(`(\\w+)'s bedroom is next to ${ROOM}\\. (.+)`)))) { told = rooms.findIndex((q) => q.owner === m[1]); assert.equal(Math.abs(told - room(m[2])), 1, text); assert.equal(/ his /.test(m[3]), m[1] === 'Nam', text); t = m[3]; }
  if ((m = t.match(re(`Don't put the ${N} (?:on|next to) ${OF} ${N}\\. (.+)`)))) { told = of(m[2], null); if (m[2] === 'the') { const at = house.slots.filter((s) => s.item === kindOf[m[3]]); assert.equal(at.length, 1, text); told = at[0].room; } t = m[4].replace('Put it ', `Put the ${m[1]} `); }
  t = t.replace('Put this one ', `Put the ${THINGS[load].en} `); if (it) t = t.replace(/ it\.$/, ` the ${THINGS[it].en}.`);
  m = t.match(re(`Put the ${N} (.+)`)); assert.ok(m && m[1] === THINGS[load].en, 'load: ' + text); let rest = m[2], a = null, b = null, how = null, where = told;
  if ((m = rest.match(re(`between the ${N} and the ${N}(?: in ${ROOM})?\\.`)))) { how = 'between'; a = kindOf[m[1]]; b = kindOf[m[2]]; if (m[3]) where = room(m[3]); }
  else if ((m = rest.match(re(`(on|next to) ${OF} ${N}(?: in ${ROOM})?\\.`)))) { how = m[1]; where = m[4] ? room(m[4]) : of(m[2], told); a = kindOf[m[3]]; }
  else if ((m = rest.match(re(`in (?:${ROOM}|my bedroom)\\.`)))) { how = 'in'; where = m[1] ? room(m[1]) : of('my'); } else assert.fail('cannot read: ' + text);
  const S = house.slots, side = (s) => [S[s.i - 1], S[s.i + 1]].filter((n) => n && n.room === s.room).map((n) => n.item);
  return S.filter((s) => { const floor = !s.item, top = !!s.item && !s.top && THINGS[load].small && THINGS[s.item].seat; if (!floor && !top) return false; if (where !== null && where !== undefined && s.room !== where) return false; return how === 'in' ? true : how === 'on' ? !floor && s.item === a : floor && side(s).includes(a) && (!b || side(s).includes(b)); }).map((s) => s.i);
}
const B = '(the red boat|the blue boat|the green boat|the ferry)', G = '(?:sacks|crates)';
function readFleet(fleet, text) {
  const at = (w) => fleet.boats.find((b) => BOATS[b.id] === w.toLowerCase()), clause = (s) => {
    const all = (f) => (b) => fleet.boats.every((q) => q === b || f(b, q)), ref = (w, f) => (w === 'the others' ? all(f) : (b) => b !== at(w) && f(b, at(w))); let m; const R = '(the others|the red boat|the blue boat|the green boat|the ferry)';
    if ((m = s.match(re(`is (longer|shorter) than ${R}`)))) return ref(m[2], (x, y) => (m[1] === 'longer' ? x.len > y.len : x.len < y.len));
    if ((m = s.match(re(`is not as long as ${R}`)))) return ref(m[1], (x, y) => x.len < y.len);
    if ((m = s.match(re(`leaves (later|earlier) than ${R}`)))) return ref(m[2], (x, y) => (m[1] === 'later' ? x.time > y.time : x.time < y.time));
    if ((m = s.match(re(`has (more|fewer) ${G} than ${R}`)))) return ref(m[2], (x, y) => (m[1] === 'more' ? amount(x) > amount(y) : amount(x) < amount(y)));
    if ((m = s.match(re(`does not have as many ${G} as ${R}`)))) return ref(m[1], (x, y) => amount(x) < amount(y)); return assert.fail('clause: ' + s + ' / ' + text);
  };
  const boats = (w) => { if (at(w)) return [at(w).id]; const m = w.match(/^the boat that (.+)$/); assert.ok(m, text); const cs = m[1].split(/ and (?=is|leaves|has|does)/).map(clause); return fleet.boats.filter((b) => cs.every((f) => f(b))).map((b) => b.id); };
  let m; const g = text.match(/sacks|crates/); if (g) assert.equal(g[0], fleet.good + 's', text);
  const count = (w, f) => ({ boats: [at(w).id], n: Array.from({ length: NET }, (_, i) => i + 1).filter((n) => f(amount(at(w)) + n, height(at(w)) + n)) });
  if ((m = text.match(re(`Load ${G} onto ${B} until it has (as|twice as) many ${G} as ${B}\\.`)))) return count(m[1], (n) => n === amount(at(m[3])) * (m[2] === 'as' ? 1 : 2));
  if ((m = text.match(re(`Load ${G} onto ${B}\\. It needs more ${G} than ${B}, but not as many as ${B}\\.`))) || (m = text.match(re(`${B.replace(/the/g, '[Tt]he')} must have more ${G} than ${B}, but fewer than ${B}\\.`)))) return count(m[1], (n) => n > amount(at(m[2])) && n < amount(at(m[3])));
  if ((m = text.match(re(`Stack crates on ${B} until they are as high as the crates on ${B}\\.`)))) return count(m[1], (n, h) => h === height(at(m[2])));
  if ((m = text.match(re(`Stack crates on ${B}\\. They must be higher than those on ${B}, but not as high as those on ${B}\\.`)))) return count(m[1], (n, h) => h > height(at(m[2])) && h < height(at(m[3])));
  if ((m = text.match(/^(?:Put the \w+ on|Carry the \w+ to) (.+?)\. Don't go as fast as (.+) does\.$/))) return { boats: boats(m[1]), way: 'slower', who: m[2] };
  if ((m = text.match(/^(?:Put|Carry) the \w+ (?:down )?(?:on|to) ([^.]+?),? (?:(faster|more slowly|more gently) (?:than) (.+))\.$/)) || (m = text.match(/^Put the \w+ on (.+?)\. (?:Go|Put (?:it|them) down) (faster|more slowly|more gently) than (.+)\.$/))) {
    if (/^(on )?the boat that|^the (red|blue|green) boat$|^the ferry$/.test(m[1])) { const [who, more] = m[3].replace(/ does/g, '').split(/, but more slowly than /); assert.ok(DRIVERS[who] && (!more || DRIVERS[more]), text); return { boats: boats(m[1]), way: m[2], who, more }; }
  }
  m = text.match(/^Put the \w+ on (.+)\.$/); assert.ok(m, 'cannot read: ' + text); return { boats: boats(m[1]) };
}
const wellFormed = (s) => {
  assert.match(s, /^["A-Z].*[.!?]$/, s); assert.ok(!/undefined|null|NaN|\$|\s\s|\bthe the\b| ,|\.\./.test(s), s);
  for (const m of s.matchAll(/\b(an?) (\w)/gi)) assert.equal(m[1].toLowerCase() === 'an', /[aeiou]/i.test(m[2]), s);
  for (const part of s.split(/[.!?] /)) assert.match(part.replace(/"/g, ''), /^[A-Z]/, s); assert.ok(s.length <= 125, s.length + ' ' + s);
};

test('house: 3,200 orders, each read again from its words alone gives the same places, and a trap is there', () => {
  const kinds = {}; let inRoom = 0;
  for (let n = 0; n < 400; n++) {
    const rnd = seeded(n), grade = 6 + n % 2, house = newHouse(rnd), plan = cranePlan(grade, rnd), heard = new Set(), lines = new Set();
    for (let k = 0; k < CRANE_ROUNDS; k++) {
      const o = houseOrder(house, plan[k], k, rnd); assert.ok(o, 'an order'); kinds[o.kind] = (kinds[o.kind] || 0) + 1; wellFormed(o.text);
      const free = placesFor(house, o.load), fits = free.filter((s) => houseFits(house, o, s.i)).map((s) => s.i); assert.deepEqual(readHouse(house, o.text, o.by, o.load), fits, o.text); assert.deepEqual(fits, o.accept);
      assert.ok(fits.length >= 1 && fits.length <= (o.rel === 'in' ? 4 : o.rel === 'next' ? 2 : 1), o.text); assert.ok(o.half.length && o.half.every((i) => !fits.includes(i)), 'trap: ' + o.text);
      // the first of two sentences is needed: without its room the second one fits more than one place, or the thing stands in two rooms
      if (['there', 'byroom', 'whose'].includes(o.kind)) assert.ok(house.slots.filter((q) => q.item === o.ref || q.top === o.ref).length >= 2, o.text);
      for (const s of [null, ...free.filter((q) => !fits.includes(q.i))]) { const w = houseWhy(house, o, s && s.i); wellFormed(w); assert.ok(w.length <= 88, w); }
      put(house, o.accept[0], o.load); house.used.push(o.load); const said = reaction(house, o.load, o.accept[0], rnd, heard); wellFormed(said); assert.ok(!lines.has(said), said); lines.add(said);
    }
    const facts = houseFacts(house, rnd); assert.equal(facts.length, 3); for (const f of facts) wellFormed(f.text);
    // each walk has a "There are two …", most often about one room; the count is true
    const many = facts.filter((f) => /^There are /.test(f.text)); assert.ok(many.length, 'plural'); if (many.some((f) => !/ our house/.test(f.text))) inRoom += 1;
    for (const f of many) { const m = f.text.match(/^There are (\w+) (.+) in (.+)\.$/), k = Object.keys(THINGS).find((q) => (THINGS[q].pl || THINGS[q].en + 's') === m[2]), n = house.slots.filter((q) => (q.item === k || q.top === k) && (m[3] === 'our house' || q.room === house.slots[f.slots[0]].room)).length; assert.equal(['no', 'one', 'two', 'three', 'four'][n], m[1], f.text); }
  }
  assert.equal(Object.keys(kinds).length, 10); for (const k in kinds) assert.ok(kinds[k] > 60, `${k} ${kinds[k]}`); assert.ok(inRoom > 200, 'two things in one room: ' + inRoom);
});

test('landing: 3,200 orders, each read again from its words alone gives one boat and the same amounts', () => {
  const kinds = {}; let far = 0, all = 0, together = 0, counts = 0;
  for (let n = 0; n < 400; n++) {
    const rnd = seeded(n + 9000), plan = cranePlan(8 + n % 2, rnd); let fleet = null;
    for (let k = 0; k < CRANE_ROUNDS; k++) {
      if (k % 3 === 0) fleet = newFleet(goodFor(plan.slice(k, k + 3), rnd), rnd);
      const o = fleetOrder(fleet, plan[k], k, LOADS[k % 7], rnd); wellFormed(o.text); kinds[o.kind] = (kinds[o.kind] || 0) + 1; all += 1; if (o.count || o.m) far += 1;
      if (o.m) assert.ok(!/leaves/.test(o.text), o.text); assert.ok(!/, but not as fast/.test(o.text)); const r = readFleet(fleet, o.text); assert.deepEqual(r.boats, [o.boat], o.text);
      if (o.count) { assert.deepEqual(r.n, o.accept, o.text); for (let i = 1; i <= NET; i++) assert.equal(fleetFits(fleet, o, { boat: o.boat, n: i }), o.accept.includes(i)); assert.ok(o.accept.length < 3); }
      if (o.m) for (const v of [0.2, 0.5, 1]) for (const swing of [2, 8, 20]) {
        const over = { Grandpa: v > DRIVERS.Grandpa.speed, Dad: v > DRIVERS.Dad.speed }, d = DRIVERS[r.who], ok = r.way === 'more gently' ? swing < d.swing : (r.way === 'faster' ? v > d.speed : v < d.speed) && (!r.more || v < DRIVERS[r.more].speed);
        assert.equal(fleetFits(fleet, o, { boat: o.boat, over, swing }), ok, `${o.text} ${v} ${swing}`); if (!ok) wellFormed(fleetWhy(fleet, o, { boat: o.boat, over, swing }));
      }
      wellFormed(fleetWhy(fleet, o, null)); for (const b of fleet.boats) if (b.id !== o.boat) wellFormed(fleetWhy(fleet, o, { boat: b.id, n: 1, over: {}, swing: 0 }));
      if (o.count) { const bs = [o.boat, ...o.needs.map((c) => c.ref)].map((id) => fleet.boats.find((b) => b.id === id)); together += bs.every((b) => Math.max(b.x0 + b.len, bs[0].x0 + bs[0].len) - Math.min(b.x0, bs[0].x0) <= 540) ? 1 : 0; counts += 1; }
      if (o.count) { const t = fleet.boats.find((b) => b.id === o.boat), was = t.piles[0]; for (let i = 1; i <= NET; i++) if (!o.accept.includes(i)) { t.piles[0] = was + i; const w = fleetWhy(fleet, o, { boat: o.boat, n: i }); wellFormed(w); assert.notEqual(w, 'Well done!', o.text); } t.piles[0] = was + o.accept[0]; } wellFormed(fleetPraise(fleet, o)); if (!o.count) fleet.boats.find((b) => b.id === o.boat).loads.push({ kind: o.load });
    }
  }
  assert.ok(together / counts > 0.8, `side by side: ${together / counts}`); assert.ok(far / all >= 0.5, `amount, height and manner: ${far / all}`); assert.ok(Object.keys(kinds).length >= 7, JSON.stringify(kinds));
});

test('a missed kind comes back once, at most two of them, and a child who misses everything still meets every stage', () => {
  const plan = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], back = new Map(); assert.equal(comeBack(plan, 0, 'a', back), 5); assert.equal(comeBack(plan, 1, 'b', back), 7); assert.equal(comeBack(plan, 2, 'c', back), -1); assert.equal(comeBack(plan, 5, 'a', back), -1); assert.deepEqual(plan, ['a', 'b', 'c', 'd', 'e', 'a', 'g', 'b']);
  const twice = ['a', 'b', 'c', 'a', 'e', 'f', 'g', 'h'], b2 = new Map(); assert.equal(comeBack(twice, 0, 'a', b2), 3); assert.deepEqual(twice, ['a', 'b', 'c', 'a', 'e', 'f', 'g', 'h']); assert.equal(comeBack(twice, 7, 'h', b2), -1);
  for (const grade of [6, 8]) for (let n = 0; n < 300; n++) { const p = cranePlan(grade, seeded(n)), first = [...p], b = new Map(); for (let k = 0; k < 8; k++) comeBack(p, k, p[k], b); assert.ok(new Set(p).size >= 5, p.join(' ')); assert.ok(p.filter((q, i) => q !== first[i]).length <= 2); assert.equal(p[6], first[6]); }
});

test('who does not read hardly ever reaches the prize (1,000 plays for each way and grade)', () => {
  const need = PRIZES.crane.score; assert.equal(need, 6); const any = (a, rnd) => a[Math.floor(rnd() * a.length)];
  const house = { random: (h, o, rnd) => any(placesFor(h, o.load), rnd).i,
    natural: (h, o, rnd) => { const f = placesFor(h, o.load), a = f.filter((s) => (THINGS[o.load].home || []).includes(h.rooms[s.room].id)); return any(a.length ? a : f, rnd).i; },
    surface: (h, o, rnd) => { const f = placesFor(h, o.load), a = f.filter((s) => s.item); return any(a.length ? a : f, rnd).i; } };
  // the boat with the shortest way, or the longest one; amounts made equal to the highest heap; always slow and gentle
  const fleet = { random: (f, o, rnd) => ({ boat: any(f.boats, rnd).id, n: 1 + Math.floor(rnd() * NET), over: any([{}, { Grandpa: true }, { Grandpa: true, Dad: true }], rnd), swing: rnd() * 20 }),
    careful: (f, o, rnd) => { const b = any(f.boats, rnd); return { boat: b.id, n: Math.max(1, Math.min(NET, Math.max(...f.boats.map(amount)) - amount(b))), over: {}, swing: 0 }; },
    longest: (f) => { const b = f.boats.reduce((x, y) => (y.len > x.len ? y : x)); return { boat: b.id, n: Math.max(1, Math.min(NET, Math.max(...f.boats.map(amount)) - amount(b))), over: { Grandpa: true }, swing: 6 }; } };
  for (const [grade, ways] of [[6, house], [8, fleet]]) for (const w in ways) {
    let won = 0;
    for (let n = 0; n < 1000; n++) {
      const rnd = seeded(n * 7 + 3), plan = cranePlan(grade, rnd), back = new Map(); let right = 0, h = grade < 8 ? newHouse(rnd) : null, f = null;
      for (let k = 0; k < CRANE_ROUNDS; k++) {
        if (h) { const o = houseOrder(h, plan[k], k, rnd); if (houseFits(h, o, ways[w](h, o, rnd))) right += 1; else comeBack(plan, k, o.kind, back); put(h, o.accept[0], o.load); h.used.push(o.load); }
        else { if (!k || stageOf(k) !== stageOf(k - 1)) f = newFleet(goodFor(plan.slice(k, k + 3), rnd), rnd); const o = fleetOrder(f, plan[k], k, LOADS[k % 7], rnd); if (fleetFits(f, o, ways[w](f, o, rnd))) right += 1; else comeBack(plan, k, o.kind, back); const t = f.boats.find((b) => b.id === o.boat); if (o.count) t.piles[0] += o.accept[0]; else t.loads.push({ kind: o.load }); }
      }
      if (right >= need) won += 1;
    }
    assert.ok(won < 10, `grade ${grade}, ${w}: ${won} of 1000`);
  }
});

// ---- whole plays through the real game object
const calm = (g) => swingOf(g.s, ROPE[g.k < 0 ? 0 : stageOf(g.k)].rope) < 3 && Math.abs(g.s.v) < 14 && !g.blow && (g.k < 3 || g.gust.t > 0.3);
/** Where the trolley has to go, and how fast (share of the top speed). */
const aim = (g) => {
  if (g.k < 0) return { x: 146, v: 1 }; if (g.house) { return { x: g.house.slots[g.q.accept[0]].x, v: 1 }; }
  const b = g.fleet.boats.find((q) => q.id === g.q.boat), m = g.q.m; return { x: b.x0 + b.len / 2, v: !m || m.how === 'swing' ? 0.65 : m.over === 'Dad' ? 1 : m.over ? 0.55 : m.under === 'Dad' ? 0.55 : 0.27 };
};
const ready = (g, x) => Math.abs(g.s.x - x) < 14 && calm(g) && !g.fall && !(g.wait > 0) && g.hookT > 0.4;
function keyBot(g) {
  let pressed = null; return () => {
    const held = new Set(); if (pressed) { pressed = null; return held; } const tap = (k) => { pressed = k; held.add(k); g.key(k); return held; };
    if (g.ph !== 'drive') { if (g.ph === 'meet' && g.shown && g.shown.min <= 0) return tap('Space'); return held; }
    const to = aim(g), dx = to.x - g.s.x, top = g.house ? 390 : 330, v = g.s.v * Math.sign(dx) / top; if (g.q.count && g.n === g.q.accept[0] && !g.fall && !(g.wait > 0)) return tap('Enter');
    if (ready(g, to.x)) return tap('Space'); const stop = (g.s.v * g.s.v) / (2 * (g.q.m && g.q.m.how === 'speed' ? 330 : 640)); if (Math.abs(dx) > Math.max(6, stop + 6) && v < to.v) held.add(dx > 0 ? 'ArrowRight' : 'ArrowLeft'); return held;
  };
}
function handBot(g) {
  let on = false, off = false; const none = new Set(), tap = (x, y) => { g.down(x, y); g.up(); off = true; return none; };
  return () => {
    if (off) { off = false; return none; } if (g.ph !== 'drive') { if (on) { g.up(); on = false; } if (g.ph === 'meet' && g.shown && g.shown.min <= 0) return tap(460, 296); return none; }
    const at = g.spots, to = aim(g), dx = to.x - g.s.x, w = g.house ? g.house.width : g.fleet.width; if (g.q.count && g.n === g.q.accept[0] && !g.fall && !(g.wait > 0)) return tap(at.DONE.x + 30, at.DONE.y + 20);
    if (ready(g, to.x)) { if (on) { g.up(); on = false; } { const b = g.q.count ? at.DROP2 : at.DROP; return tap(b.x + 30, b.y + 20); } }
    if (g.q.m && g.q.m.how === 'speed' && Math.abs(g.gear - to.v) > 0.02 && g.s.x < 100) return tap(20 + to.v * 520, at.BAND.y + 20);
    if (g.goal === null && Math.abs(dx) > 3) return tap(8 + to.x * 412 / w, at.STRIP.y + 40); return none;
  };
}
/** Runs the game like the board does; gives the result and the seconds it took. */
function play(g, bot, dt, max = 500) { let t = 0; while (t < max) { const held = bot(); g.update(dt, held); t += dt; const r = g.done(); if (r) return { ...r, t, stars: g.stars }; } return { t, open: true, ph: g.ph, k: g.k }; }

for (const [name, bot] of [['keys', keyBot], ['one finger', handBot]]) test(`a full play with ${name} only gets every order right, grades 6 to 9`, () => {
  for (const grade of [6, 7, 8, 9]) for (let n = 0; n < 6; n++) {
    const g = craneGame(seeded(n * 31 + grade), grade), r = play(g, bot(g), 1 / 60);
    assert.ok(!r.open, `closes: ${r.ph} ${r.k}`); assert.equal(r.id, 'crane'); assert.equal(r.score, 8, `grade ${grade} seed ${n}: ${JSON.stringify(g.results.filter((q) => !q.ok))}`); assert.equal(r.asked, 8); assert.equal(r.right, 8); assert.ok(r.t < 240, 'seconds: ' + r.t);
  }
});

test('slow computers: the game also plays and closes at steps of a quarter of a second', () => {
  for (const grade of [6, 8]) for (let n = 0; n < 4; n++) {
    const g = craneGame(seeded(n + 77), grade), r = play(g, handBot(g), 0.25); assert.ok(!r.open, `${r.ph} ${r.k}`); assert.ok(r.score >= 5, `grade ${grade}: ${r.score}`);
    const idle = play(craneGame(seeded(n + 5), grade), () => new Set(), 0.25, 900); assert.ok(!idle.open); assert.equal(idle.score, 0);
    const fine = play(craneGame(seeded(n + 5), grade), () => new Set(), 1 / 60, 900); assert.ok(!fine.open); assert.equal(fine.score, 0);
  }
});

test('one press never answers twice', () => {
  for (const grade of [6, 8]) {
    const g = craneGame(seeded(4), grade), bot = keyBot(g), done = () => g.results.length; let guard = 0;
    while (g.k < 1 && guard++ < 9000) g.update(1 / 60, bot());
    assert.equal(done(), 1); g.ph === 'drive' || assert.fail(g.ph); const none = new Set(), space = new Set(['Space']); for (let i = 0; i < 60; i++) g.update(1 / 60, none);
    g.s.x = (g.house ? g.house.slots[0].x : g.fleet.boats[0].x); g.s.v = 0; g.s.a = 0; g.s.w = 0; const n = g.n;
    // a key held down for two seconds with the repeats of the keyboard, and a click event after the finger is up
    for (let i = 0; i < 120; i++) { g.key('Space'); g.update(1 / 60, space); } assert.ok(done() <= 2 && g.n <= n + 1, `${done()} ${g.n}`); const k = g.k, had = done(); assert.ok(k <= 1);
    const X = 490, Y = g.spots.DROP.y + 20; g.click?.(X, Y); g.down(X, Y); g.up(X, Y); g.click?.(X, Y); g.key('Space'); g.key('Space'); assert.ok(done() - had <= 1);
  }
});

test('every picture can be drawn, with numbers that are numbers, in every part of a play', () => {
  let bad = 0; const ctx = new Proxy({ measureText: (s) => ({ width: String(s).length * 8.4 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => (k in o ? o[k] : (...a) => { if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) bad += 1; }), set: (o, k, v) => { o[k] = v; return true; } });
  // nothing to read is under 13 px (the z of the sleeping pig is a picture)
  ctx.fillText = (s) => { const px = +/(\d+(?:\.\d+)?)px/.exec(ctx.font)[1]; assert.ok(px >= 13 || s === 'z', `${px} ${s}`); assert.ok(!/undefined|NaN|null/.test(s), s); };
  for (const grade of [6, 8]) for (const wrong of [false, true]) {
    const g = craneGame(seeded(12), grade), bot = keyBot(g), seen = new Set(); let t = 0;
    while (!g.done() && t < 600) { const held = wrong && g.k % 2 ? new Set() : bot(); g.update(1 / 20, held); t += 1 / 20; if (Math.round(t * 20) % 6 === 0) { g.draw(ctx, 560, 420, t); g.info(); seen.add(g.ph); } }
    assert.deepEqual([...seen].sort(), ['drive', 'end', 'finale', 'meet', 'shown']); assert.equal(bad, 0);
  }
  const h = craneGame(seeded(1), 6), guest = craneGame(seeded(1), 6, true); assert.ok(/Space/.test(h.help) && /R:/.test(h.help) && h.help !== guest.help); assert.equal(h.aspect, 560 / 420);
});

// ---- bugs that were found by a reviewer
const none = new Set(), speedOrder = (n, want) => {      // a real game that stands at the quay with an order about speed
  for (let i = n; i < n + 400; i++) { const g = craneGame(seeded(i), 8); g.update(1 / 60, none); g.update(2, none); g.key('Space'); g.update(1 / 60, none); let t = 0; while (g.k < 0 && t++ < 4000) { if (g.ph === 'drive' && !g.fall) { g.s.x = 146; g.s.v = 0; g.s.a = 0; g.s.w = 0; if (g.hookT > 0.5) { g.key('Space'); } } g.update(1 / 60, none); }
    g.plan[1] = 'speed'; g.k = 0; g.shown = { t: 0, min: 0, x: 0 }; g.ph = 'shown'; g.update(1 / 60, none); g.update(1 / 60, none); g.update(0.6, none); if (g.q.m && want(g.q.m)) return g; } return null; };
const goal = (g) => { const b = g.fleet.boats.find((q) => q.id === g.q.boat); return b.x0 + b.len / 2; };

test('one finger can drive slowly: a finger held near the trolley, or the scale and then the small map', () => {
  for (const [ahead, gear, want] of [[55, 0.28, (m) => m.under === 'Grandpa'], [105, 0.55, (m) => m.under === 'Dad'], [185, 1, (m) => m.over === 'Dad']]) for (const way of ['hold', 'scale']) for (let n = 0; n < 4; n++) {
    const g = speedOrder(n * 1000, want), to = goal(g); assert.ok(g); let t = 0;
    if (way === 'hold') { g.down(g.s.x - g.cam + ahead, 250); while (g.s.x < to - 100 && t++ < 3000) { g.drag(Math.min(g.s.x - g.cam + ahead, 552), 250); g.update(1 / 60, none); } g.up(); g.down(to - g.cam, 250); while (Math.abs(g.s.x - to) > 6 && t++ < 3000) { g.drag(to - g.cam, 250); g.update(1 / 60, none); } g.up(); }
    else { g.down(20 + gear * 520, g.spots.BAND.y + 20); g.up(); g.down(8 + to * 412 / g.fleet.width, g.spots.STRIP.y + 40); g.up(); while (Math.abs(g.s.x - to) > 6 && t++ < 3000) g.update(1 / 60, none); }
    for (let i = 0; i < 900 && (swingOf(g.s, 40) > 3 || Math.abs(g.s.v) > 8); i++) g.update(1 / 60, none); g.key('Space'); for (let i = 0; i < 90 && g.ph === 'drive'; i++) g.update(1 / 60, none);
    assert.ok(g.shown?.ok, `${way} ${g.q.text}: ${g.lineOf}`);
  }
});

test('too fast is said at once, and a new start from the quay makes the trip clean again', () => {
  const g = speedOrder(5, (m) => m.under === 'Grandpa'), right = new Set(['ArrowRight']), left = new Set(['ArrowLeft']); let t = 0;
  while (!g.broke && t++ < 600) g.update(1 / 60, right); assert.ok(g.broke && /Too fast! Go back/.test(g.tip.s)); assert.equal(g.ph, 'drive');
  while (g.broke && t++ < 2000) g.update(1 / 60, left); assert.equal(g.broke, null); assert.equal(g.over2.Grandpa, 0); assert.ok(g.left >= 26);
});

test('the practice box says which way it was wrong and comes back, three times at the most', () => {
  for (const grade of [6, 8]) {
    const start = () => { const g = craneGame(seeded(3), grade); g.update(1.5, none); g.key('Space'); g.update(0.02, none); while (g.ph !== 'drive') g.update(0.02, none); return g; }, drop = (g, x) => { while (g.ph !== 'drive' || g.hookT < 0.7) g.update(0.02, none); g.s.x = x; g.s.v = g.s.a = g.s.w = 0; g.key('Space'); while (g.ph === 'drive') g.update(0.02, none); };
    const g = start(); drop(g, 60); assert.equal(g.lineOf, 'Drive a little further!'); drop(g, 180); assert.equal(g.lineOf, 'Brake a little earlier!'); assert.equal(g.k, -1); drop(g, 150); assert.match(g.lineOf, /^Well done/); while (g.k < 0) g.update(0.02, none); assert.equal(g.right, 0);
    const h = start(); for (let i = 0; i < 3; i++) drop(h, 60); assert.match(h.lineOf, /^Good try/); while (h.k < 0) h.update(0.02, none); assert.equal(h.results.length, 0);
  }
});

test('three waves: each loaded boat is hit once, tied loads stay, the others float, and crates never "swim"', () => {
  for (let n = 0; n < 4; n++) for (const wrong of [false, true]) {
    const g = craneGame(seeded(n + 40), 8), bot = keyBot(g); let t = 0; while (!g.over && t++ < 40000) g.update(1 / 30, wrong && g.k % 2 ? none : bot()); const waves = new Set(), lines = new Set(); let top = 0;
    while (g.ph === 'finale' && t++ < 60000) { waves.add(g.f.i); lines.add(g.line); g.update(1 / 30, none); top = Math.max(top, g.f.t); } assert.equal(waves.size, 3); assert.ok(top > 4);
    for (const q of g.f.groups) for (const b of q.boats) { assert.ok(b.hit); assert.ok(b.loads.every((l) => l.ok)); } if (!wrong) assert.equal(g.f.float.length, 0); else assert.ok(g.f.float.length);
    for (const l of lines) { wellFormed(l); if (/can swim/.test(l)) assert.match(l, /The (pig|ducks|goat) can swim!/); }
  }
});

// ---- bugs that the last independent tester found
test('"next to the bed" never has a second right answer on top of what stands beside the bed', () => {
  let seen = 0; for (let n = 0; n < 250; n++) {
    const rnd = seeded(n + 1e5), h = newHouse(rnd), plan = cranePlan(6, rnd);
    for (let k = 0; k < CRANE_ROUNDS; k++) {
      const o = houseOrder(h, plan[k], k, rnd); if (o.rel === 'next' && THINGS[o.load].small) { seen += 1; for (const s of placesFor(h, o.load)) if (s.item && s.item !== o.ref && (o.room === null || s.room === o.room)) assert.ok(![s.i - 1, s.i + 1].some((i) => h.slots[i] && h.slots[i].room === s.room && h.slots[i].item === o.ref), `${o.text} (on the ${s.item})`); }
      // "on top of it" is only said to a child who put the thing beside it, on the floor
      if (o.rel === 'on') for (const s of placesFor(h, o.load)) if (/means on top/.test(houseWhy(h, o, s.i))) assert.ok(!s.item, o.text);
      put(h, o.accept[Math.floor(rnd() * o.accept.length)], o.load); h.used.push(o.load);
    }
  } assert.ok(seen > 150, 'orders: ' + seen);
});

test('praise stays long enough to be read, and a sack on the wrong boat earns no star', () => {
  for (const grade of [6, 8]) { const g = craneGame(seeded(21), grade), bot = keyBot(g); let t = 0, at = 0, line = '', seen = 0; while (!g.over && t < 400) { const before = g.ph; g.update(1 / 30, bot()); t += 1 / 30; if (g.ph === 'shown' && before !== 'shown' && g.k >= 0) { at = t; line = g.lineOf; } if (before === 'shown' && g.ph !== 'shown' && line) { seen += 1; assert.ok(t - at >= 0.9 + line.length * 0.04, `${(t - at).toFixed(1)} s: ${line}`); line = ''; } } assert.equal(seen, 8); if (grade === 6) assert.equal(g.line, '', 'the walk does not begin with an old line'); }
  let wrong = 0; for (let n = 0; n < 6; n++) { const g = craneGame(seeded(n + 60), 8), bot = keyBot(g); let t = 0; while (!g.over && t++ < 12000) {
    if (g.ph === 'drive' && g.k >= 0 && g.q.count) { const b = g.fleet.boats.find((q) => q.id !== g.q.boat), stars = g.stars; g.update(1, none); g.s.x = b.x0 + b.len / 2; g.s.v = g.s.a = g.s.w = 0; g.key('Space'); for (let i = 0; i < 90 && g.ph === 'drive'; i++) g.update(1 / 60, none); assert.equal(g.shown.ok, false); assert.equal(g.stars, stars); wrong += 1; while (g.ph === 'shown') g.update(1 / 30, none); }
    else g.update(1 / 30, bot()); } } assert.ok(wrong > 10);
});

test('a finger that comes down right after a card and stays down drives; a second quick click does nothing', () => {
  for (const grade of [6, 8]) for (const stay of [true, false]) {
    const g = craneGame(seeded(2), grade); g.update(1.5, none); g.down(460, 296); g.up(); while (g.ph !== 'drive') g.update(1 / 60, none); assert.ok(g.calm > 0);
    if (stay) { g.down(146, 240); for (let i = 0; i < 240; i++) g.update(1 / 60, none); g.up(); assert.ok(Math.abs(g.s.x - 146) < 6, 'x ' + g.s.x); }
    else { g.down(460, 240); g.update(1 / 60, none); g.up(); g.down(490, g.spots.DROP.y + 20); g.up(); for (let i = 0; i < 120; i++) g.update(1 / 60, none); assert.ok(g.s.x < 75, 'x ' + g.s.x); assert.equal(g.ph, 'drive'); assert.equal(g.tries, 0); }
  }
});
