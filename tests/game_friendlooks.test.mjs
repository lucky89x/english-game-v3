// (25/12, turn 156) The friends, the residents and the villagers on the roads: core/friendlooks.js, game/content.js, core/residents.js. node --test tests/game_friendlooks.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { FRIENDS } from '../src/game/content.js';
import { FRIEND_LOOKS, WALKER_LOOKS } from '../src/core/friendlooks.js';
import { lookKey } from '../src/core/hostlooks.js';
import { STARTS } from '../src/core/hosts.js';
import { BOTS } from '../src/core/crowd.js';
import { GUESTS } from '../src/core/guests.js';
import { all as allResidents } from '../src/core/residents.js';
import { OLD, BEARD, MAN, WOMAN, GREY } from './model_people.mjs';

const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/\r/g, ''), PEOPLE = Object.values(FRIENDS).filter((f) => f.role !== 'owl'), land = (f) => f.region || 'village';
/** What the texts call them: she, he (young or a father's age), old (ông, bác, cụ with a white or grey beard, or a professor). */
const SHE = ['Hazel', 'Poppy', 'Lily', 'Rose', 'Mia', 'Zara', 'Greta', 'Professor Ada', 'Aria', 'Flora', 'Thistle', 'Cinder', 'Opal', 'Nova', 'Luma', 'Stella', 'Ella', 'Lune', 'Anna', 'Nadia', 'Freya', 'Clio', 'Orla', 'Fern', 'Rhea', 'Juno', 'Ivy', 'Wren'];
const HE = ['Professor Finn', 'Bram', 'Milo', 'Nimbus', 'Flint', 'Bolt', 'Dozy', 'Ginger', 'Amir', 'Pell', 'Otto', 'Hugo', 'Magnus', 'Hugh'], GREYBEARD = ['Omar', 'Bjorn', 'Brann', 'Henrik', 'Theo', 'Bramble', 'Basil'];

test('friends: a woman has the body of a woman, a man the body of a man, an old man is an old man', () => {
  assert.deepEqual(PEOPLE.map((f) => f.who).filter((n) => ![...SHE, ...HE, ...GREYBEARD].includes(n)), [], 'a new person: say in this test who it is');
  for (const f of PEOPLE) { const who = `${f.who} (${land(f)}): ${f.file}`; assert.ok(existsSync(new URL(`../assets/models/${f.file}.glb`, import.meta.url)), who); assert.ok([...OLD, ...BEARD, ...MAN, ...WOMAN].includes(f.file), 'a new model: add it to tests/model_people.mjs: ' + who);
    if (SHE.includes(f.who)) assert.ok(WOMAN.includes(f.file), who); else assert.ok(!WOMAN.includes(f.file), who); if (GREYBEARD.includes(f.who)) assert.ok(OLD.includes(f.file), who); }
  // the words of the stories, so that a rewritten story brings this list along
  const own = src('core/landquests.js'); for (const w of ['chú cũng tới lều đọc sách', 'chị thấy mười một chấm trắng', 'tìm cừu về cho bác', 'anh bay chậm qua công viên']) assert.ok(own.includes(w), w); assert.ok(/Chú Magnus/.test(own) && !/[Bb]à Zara|[Cc]hú Brann/.test(src('game/content.js') + src('core/saga.js')) && /Ông Basil/.test(src('core/residents.js')) && /Cinder is the girl/.test(src('core/grammar_79.js') + src('core/grammar_units.js') + src('core/grammar_extra.js')));
});
test('friends: in one land nobody shares body and colours with anybody else, and nobody who borrows a body is left without clothes of his own', () => {
  const lands = [...new Set(PEOPLE.map(land))]; assert.equal(lands.length, 11);
  const travellers = [...BOTS.map((b) => ({ who: b.name, file: b.file })), { who: 'Kit', file: 'npc_kit_boy_v01' }, { who: 'Mai', file: 'npc_mai_girl_v01' }];
  for (const l of [...lands, 'harbor']) {
    const list = [...PEOPLE.filter((f) => land(f) === l), ...STARTS.filter((s) => s.host && !s.guest && (s.region || 'village') === l).map((s) => ({ who: s.host.name, file: s.host.file, look: s.host.look || (s.host.tint[0] === s.host.tint[2] ? undefined : s.host.tint) })), ...travellers];
    if (l === 'village') { list.push({ who: 'Tom', file: 'npc_tom_elder_v04' }, { who: 'Sam', file: 'npc_sam_fisherman_v03' }, { who: 'Ben', file: 'npc_ben_merchant_v03' }); WALKER_LOOKS.forEach(([file, look], i) => list.push({ who: 'villager ' + i, file, look })); }
    const seen = new Map(); for (const p of list) { const k = lookKey({ file: p.file, look: p.look }), q = seen.get(k); assert.ok(!q || q === p.who, `${l}: ${p.who} is the double of ${q} (${p.file})`); seen.set(k, p.who); }      // Nova is a friend and a host: one person
  }
  // over all lands: one body in the same colours is one person
  const all = new Map(); for (const p of [...PEOPLE, ...travellers]) { const k = lookKey({ file: p.file, look: p.look }); assert.ok(!all.has(k) || all.get(k) === p.who, `${p.who} looks exactly like ${all.get(k)}`); all.set(k, p.who); }
});
test('friends: every colour can be shown by the model that wears it', () => {
  const max = +/const MAX = (\d+)/.exec(src('game/hostlook.js'))[1], hex = /^#[0-9a-f]{6}$/;
  assert.deepEqual(Object.keys(FRIEND_LOOKS).filter((n) => !PEOPLE.some((f) => f.who === n)), [], 'no clothes without a friend');
  for (const [who, file, look] of [...PEOPLE.map((f) => [f.who, f.file, f.look]), ...WALKER_LOOKS.map(([f, l], i) => ['villager ' + i, f, l])]) {
    assert.ok(!GREY.includes(file) || (look && look.parts), `${who} would stand in plain grey (${file})`); if (!look) continue; assert.ok(look.parts || look.dye, who);
    if (look.parts) { assert.ok(GREY.includes(file), `${who}: ${file} has no *_tint materials, parts would do nothing`); assert.deepEqual(Object.keys(look.parts), ['hair', 'top', 'bottom'], who); for (const c of Object.values(look.parts)) assert.match(c, hex, who); }
    if (look.dye) { assert.ok(look.dye.length > 0 && look.dye.length <= max, `${who}: ${look.dye.length} rules`); for (const r of look.dye) { assert.ok(r.keep || r.cut || (hex.test(r.to) && r.mid > 0 && r.mid <= 1), who); for (const k of 'svxyz') if (r[k]) assert.ok(r[k][0] < r[k][1], `${who} ${k}`); for (const k of Object.keys(r)) assert.ok(['h', 's', 'v', 'x', 'y', 'z', 'to', 'mid', 'keep', 'cut'].includes(k), `${who} ${k}`); } }
  }
  for (const f of ['game/content.js', 'core/residents.js']) assert.ok(!/tint:/.test(src(f)), f + ': colours belong in core/friendlooks.js');
});
test('friends: a guest at home is the person of the land, in the same clothes; everybody is dressed by the same painter', () => {
  for (const g of GUESTS) if (FRIENDS[g.id]) { assert.equal(g.file, FRIENDS[g.id].file, g.who); assert.equal(g.who, FRIENDS[g.id].who); }
  for (const r of allResidents()) assert.equal(FRIENDS[r.id].look, FRIEND_LOOKS[r.who], r.who);
  const main = src('main.js'); assert.ok(main.includes('dressFriend(npc.root, f);') && main.includes('dressFriend(root, FRIENDS[gdef.id] || gdef);')); assert.ok(main.includes('if (f.look || usedScenes.has(g.scene))'), 'a dyed friend never paints the model the others are copied from');
  assert.match(src('game/hostlook.js'), /function dressFriend\(root, f\) \{[^]*raw[^]*dressHost\(root/); assert.match(src('game/walkers.js'), /dressHost\(root, \{ look \}\)/);
});
test('friends: people a child sees side by side in a town differ at a glance, and everybody answers', () => {
  // (second look, 25/12) one body in a land worn by a friend and by Kit, or two purple headscarves ten steps apart, pass the test above but not the eye
  const scarf = (l) => l.dye.find((r) => r.to && r.h && !r.keep).to, blue = (c) => parseInt(c.slice(5), 16) - parseInt(c.slice(1, 3), 16), green = (c) => parseInt(c.slice(3, 5), 16) - parseInt(c.slice(1, 3), 16);
  assert.ok(green(scarf(FRIENDS.zara.look)) > 60, 'Zara: turquoise, Layla has the purple scarf'); assert.ok(blue(FRIENDS.hugo.look.dye.at(-1).to) < -60, 'Hugo: fair hair, Kit has the brown hair');
  assert.ok(src('main.js').includes("if (!f.role) return { text: 'E \u00b7 Nói chuyện với ' + f.who"), 'Ginger, Stella, Ella and Lune answer too');
  for (const f of PEOPLE) if (!f.role && !f.resident && !f.shop) assert.ok(f.lines.length > 0, f.who + ' has something to say');
});
