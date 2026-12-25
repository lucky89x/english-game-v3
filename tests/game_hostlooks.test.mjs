// (25/12, turn 155) The host in the land is the person drawn on the board: core/hostlooks.js, core/hosts.js. node --test tests/game_hostlooks.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { STARTS, GUEST, setGuest } from '../src/core/hosts.js';
import { HOST_LOOKS, lookKey } from '../src/core/hostlooks.js';
import { GUESTS } from '../src/core/landgames.js';
import { all as allResidents } from '../src/core/residents.js';
import { BOTS } from '../src/core/crowd.js';
import { BOARDS } from '../src/ui/deep/index.js';
import * as K from '../src/ui/art/kit.js';
import { HOST_FACES } from '../src/ui/art/hosts.js';
import { WRITERS } from '../src/core/deep/style.js';
import { lookOf } from '../src/ui/deep/style_art2.js';

const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/\r/g, ''), HOSTS = STARTS.filter((s) => s.host && !s.guest), region = (s) => s.region || 'village';
/** The models of the game by what a child sees. OLD: a white beard; BEARD: a dark one; MAN: a man without a beard; the rest are women, girls and fairies. */
const OLD = ['npc_ben_merchant_v02', 'npc_sam_fisherman_v02', 'npc_forge_blacksmith_v01', 'npc_forest_herbalist', 'npc_brann_firewatcher_v01', 'npc_desert_elder_v02', 'npc_tom_elder_v03', 'npc_tom_elder_v04', 'npc_village_professor'];
const BEARD = ['npc_bram_blacksmith_v01', 'npc_desert_smith_v01', 'npc_desert_merchant_v01'], MAN = ['npc_sam_fisherman_v03', 'npc_professor_v02', 'npc_ben_merchant_v03', 'npc_kit_boy_v01', 'npc_minh_boy_v01', 'npc_tin_knight_v01'];
const WOMAN = ['npc_hana_orchard_v01', 'npc_nova_inventor_v01', 'npc_anna_bard_v03', 'npc_flora_fairy_v01', 'npc_little_red_hood_v01', 'npc_lily_druid_v03', 'npc_mia_tailor_v01', 'npc_mia_tailor_v02', 'npc_rose_baker_v03', 'npc_luma_dreamweaver_v01', 'npc_opal_miner_v01', 'npc_herbalist_v02', 'npc_bella_girl_v01', 'npc_sora_girl_v01', 'npc_mai_girl_v01', 'npc_star_godmother_v01', 'npc_desert_merchant_v02', 'npc_desert_guide_v01'];
const LADIES = ['Hana', 'Mimi', 'Marina', 'Clover', 'Robin', 'Layla', 'Iris', 'Nova', 'Ingrid', 'Skye', 'Twinkle', 'Bluebell', 'Mira', 'Jade', 'Pixel', 'Nell', 'Sandy'];
const wordOf = (s) => (new RegExp(`(cô|chị|bà|bé|tiên|chú|bác|anh|ông|bạn|kỹ sư|giáo sư) ${s.host.name}`).exec(s.text) || [])[1];

test('hosts: a woman, a girl or a fairy never has the body of a man, and the word before the name fits the model', () => {
  for (const s of HOSTS) { const { name, file } = s.host, word = wordOf(s), who = `${name} (${word}, ${region(s)}): ${file}`; assert.ok(word, who); assert.ok(existsSync(new URL(`../assets/models/${file}.glb`, import.meta.url)), who); assert.ok([...OLD, ...BEARD, ...MAN, ...WOMAN].includes(file), 'a new model: say in this test who it is: ' + who);
    if (/^(cô|chị|bà|bé|tiên)$/.test(word) || LADIES.includes(name)) assert.ok(WOMAN.includes(file), who); else assert.ok(!WOMAN.includes(file), who);
    if (word === 'anh') assert.ok(MAN.includes(file), 'a young man has no beard: ' + who); if (word === 'chú') assert.ok(!OLD.includes(file), 'white hair is "bác": ' + who); }
  for (const f of ['main.js', ...['crane', 'slide', 'fishing'].map((g) => `core/deep/${g}.js`)]) assert.ok(!/([Cc]hú Gus|[Aa]nh Olaf)/.test(src(f)), f);
});
test('hosts: in one land nobody looks like another host, a friend, a resident or a walking explorer', () => {
  const people = [...src('game/content.js').matchAll(/^ {2}\w+: \{ who: '([^']+)', file: '(\w+)'(.*)$/gm)].map((m) => ({ who: m[1], file: m[2], region: (/region: '(\w+)'/.exec(m[3]) || [0, 'village'])[1] })); assert.ok(people.length >= 35 && people.some((p) => p.who === 'Zara'), String(people.length));
  for (const r of allResidents()) people.push({ who: r.who, file: r.file, region: r.land }); for (const b of BOTS) for (const s of HOSTS) people.push({ who: b.name, file: b.file, region: region(s) }); people.push({ who: 'Tom', file: 'npc_tom_elder_v04', region: 'village' }, { who: 'Sam', file: 'npc_sam_fisherman_v03', region: 'village' }, { who: 'Ben', file: 'npc_ben_merchant_v03', region: 'village' });
  const walkers = [...(/^const MODELS = \[(.*)\];/m.exec(src('game/walkers.js')) || [0, ''])[1].matchAll(/'(\w+)'/g)].map((m) => m[1]); assert.ok(walkers.length >= 5); for (const f of walkers) people.push({ who: 'a villager on the road', file: f, region: 'village' });
  for (const land of new Set(HOSTS.map(region))) { const list = HOSTS.filter((s) => region(s) === land), keys = list.map((s) => lookKey(s.host)); assert.equal(new Set(keys).size, keys.length, land + ': ' + keys); assert.equal(new Set(list.map((s) => s.host.file)).size, list.length, `${land}: every host has a body of his own`);
    for (const s of list) for (const p of people) if (p.region === land && p.file === s.host.file && p.who !== s.host.name) assert.ok(s.host.look, `${s.host.name} looks like ${p.who} in ${land} (${p.file}): give other colours`); }
  for (const g of GUESTS) { setGuest(GUESTS.indexOf(g)); const own = HOSTS.find((s) => s.game === g).host; assert.equal(GUEST.host.look, own.look, g + ': the guest wears the same clothes'); assert.ok(!HOSTS.some((s) => region(s) === 'village' && lookKey(s.host) === lookKey(GUEST.host)), g); } setGuest();
});
test('hosts: the colours are written so that the painter can use them', () => {
  assert.deepEqual(Object.keys(HOST_LOOKS).filter((n) => !HOSTS.some((s) => s.host.name === n)), [], 'no clothes without a host');
  const TINT = /_v01$/, max = +/const MAX = (\d+)/.exec(src('game/hostlook.js'))[1], hex = /^#[0-9a-f]{6}$/;
  for (const s of HOSTS) { const { name, file, look, tint } = s.host; assert.ok(Array.isArray(tint) && tint.length === 3, name); if (!look) continue; assert.equal(look, HOST_LOOKS[name], name); assert.ok(tint[0] === tint[1] && tint[1] === tint[2], `${name}: a coloured tint would colour the skin`);
    if (look.parts) { assert.ok(TINT.test(file) && /mia_tailor_v01|desert_/.test(file), `${name}: ${file} has no *_tint materials`); assert.deepEqual(Object.keys(look.parts), ['hair', 'top', 'bottom']); for (const c of Object.values(look.parts)) assert.match(c, hex); continue; }
    assert.ok(look.dye.length > 0 && look.dye.length <= max, name); for (const r of look.dye) { assert.ok(r.keep || r.cut || (hex.test(r.to) && r.mid > 0 && r.mid <= 1), name); for (const k of 'svxyz') if (r[k]) assert.ok(r[k][0] < r[k][1], `${name} ${k}`); for (const k of Object.keys(r)) assert.ok(['h', 's', 'v', 'x', 'y', 'z', 'to', 'mid', 'keep', 'cut'].includes(k), k); } }
  assert.match(src('game/minigames.js'), /dressHost\(root, s\.host\)/); assert.match(src('game/hostlook.js'), /customProgramCacheKey/);
});
test('hosts: the board and the level map draw the host of the land, a woman as a woman, a beard where he has one', () => {
  const drawn = {}; for (const s of HOSTS) { const id = s.id.startsWith('race2') || s.game === 'race2' ? 'race' : s.game || s.id, M = (BOARDS[id] || {}).MAP; if (!M || !M.look) continue; const f = M.faceOf ? M.faceOf(s.region || '') : { name: s.host.name, look: M.look }, l = typeof f.look === 'string' ? K.LOOKS[f.look] : f.look;
    assert.equal(f.name, s.host.name, s.id); assert.ok(l && l.skin, s.id); if (WOMAN.includes(s.host.file)) assert.ok(!l.beard && !l.tash && (/^(long|bun|pony|plaits|bob|curly)$/.test(l.cut) || l.hat === 'scarf'), s.host.name + ' is drawn as a woman'); if (BEARD.includes(s.host.file)) assert.ok(l.beard, s.host.name + ' has a beard');
    if (OLD.includes(s.host.file)) assert.ok(l.beard === 'full' && l.hair === K.HAIR.white, s.host.name + ' has a white beard'); if (MAN.includes(s.host.file)) assert.ok(!l.beard && !l.tash, s.host.name + ' has no beard in the land'); (drawn[region(s)] ||= []).push([s.host.name, JSON.stringify(l)]); }
  for (const [land, list] of Object.entries(drawn)) assert.equal(new Set(list.map((x) => x[1])).size, list.length, `${land}: two hosts are drawn as one person: ${list.map((x) => x[0])}`);
});
test('hosts: a letter in the Style Studio shows the same face as the game of that host', () => {
  for (const [id, w] of Object.entries(WRITERS)) if (HOST_FACES[w.name]) { const { id: _, ...l } = lookOf(id); assert.deepEqual(l, { ...HOST_FACES[w.name] }, w.name); }
});
