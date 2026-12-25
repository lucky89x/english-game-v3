// (25/12) Every thing a shop sells or the bag shows has a picture of its own, every merchant a portrait, and all of it stays small (core/icons.js, tools/icons).
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { ITEMS, shopList } from '../src/core/rules.js';
import { GOODS } from '../src/core/goods.js';
import { FISH, RIVER, JUNK } from '../src/core/sea.js';
import { iconIds, iconOf, iconPath, fileOf, FACES, facePath } from '../src/core/icons.js';
import { lookOf, wearOf } from '../src/core/gearlooks.js';
import { BODY } from '../src/core/bodyfit.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (f) => path.join(root, f), src = (f) => fs.readFileSync(at(f), 'utf8').replace(/\r/g, '');
const LANDS = ['desert', 'mountain', 'ruins', 'sky', 'fairy', 'volcano', 'crystal', 'city', 'dream'];

test('every thing in every shop and in the bag has a picture file', () => {
  const sold = new Set(['forge', 'rose', 'home', 'garden', 'produce', 'healer', 'music', 'forest', 'harbor', ...LANDS].flatMap((k) => { const l = shopList(k); assert.ok(l.length, `${k} sells something`); return l; }));
  for (const id of [...sold, ...Object.keys(ITEMS), ...Object.keys(GOODS), ...RIVER.map((f) => f.id), ...JUNK.map((f) => f.id), ...FISH.map((f) => f.id)]) { const f = iconOf(id); assert.ok(f && fs.existsSync(at(f)), `${id}: ${f}`); }
  assert.equal(iconOf('no_such_thing'), null, 'an unknown thing has no picture: the window falls back to the emoji');
  const dir = fs.readdirSync(at('assets/ui/icons')).sort(); assert.deepEqual(dir, iconIds().map((id) => path.basename(iconPath(id))).sort(), 'no picture is left over (node tools/icons/make_icons.mjs)');
});
test('no two things share a picture (the trophies of the guards are one cup, as in the house)', () => {
  const seen = new Map(); for (const id of iconIds()) { const h = createHash('md5').update(fs.readFileSync(at(iconPath(id)))).digest('hex'); assert.ok(!seen.has(h), `${id} = ${seen.get(h)}`); seen.set(h, id); }
  for (const id of Object.keys(ITEMS)) if (fileOf(id) !== id) assert.ok(ITEMS[id].trophy, id);
});
test('no two pieces of gear have the same look in the hand', () => {
  const seen = new Map(); let n = 0; for (const [id, it] of Object.entries(ITEMS)) { if (!['weapon', 'armor', 'charm'].includes(it.slot)) continue; const l = lookOf(id); if (!l) continue; n += 1; const k = JSON.stringify(l); assert.ok(!seen.has(k), `${id} = ${seen.get(k)}`); seen.set(k, id);
    if (l.kind === 'paint') continue; assert.equal(l.kind, it.slot === 'weapon' ? (it.kind === 'staff' ? 'staff' : /greatblade/.test(id) ? 'greatblade' : 'blade') : it.slot, `${id} is drawn as what it is`); }
  assert.ok(n > 130, `${n} pieces`);
});
test('every merchant of maps 4-12 has a portrait and all pictures together are small', () => {
  const who = [...src('src/game/content.js').matchAll(/^\s+(\w+): \{ who: '(\w+)'[^\n]*role: 'merchant'/gm)].map((m) => [m[1], m[2]]);
  assert.deepEqual([...who.map((m) => m[0]), 'poppy'].sort(), [...FACES].sort()); assert.match(src('src/ui/shop.js'), /produce: \{ name: 'Poppy', img: 'assets\/ui\/keeper_poppy\.webp'/, 'the greengrocer of the village has her own face'); for (const [id, name] of who) { assert.equal(name.toLowerCase(), id, 'main.js landShop finds the portrait by the name'); assert.ok(fs.existsSync(at(facePath(id))), id); }
  for (const m of src('src/ui/shop.js').matchAll(/img: '(assets\/ui\/[^']+)'/g)) assert.ok(fs.existsSync(at(m[1])), m[1]);
  const size = [...iconIds().map(iconPath), ...FACES.map(facePath)].reduce((a, f) => a + fs.statSync(at(f)).size, 0); assert.ok(size < 1100 * 1024, `${size} bytes`);
});
test('the shop, the bag, the quick slots and the house use the one helper', () => {
  for (const f of ['shop', 'pack', 'skills', 'home']) assert.match(src(`src/ui/${f}.js`), /import \{ itemIcon \} from '\.\/icon\.js'/, f);
  assert.match(src('src/ui/icon.js'), /onerror="this\.replaceWith\(this\.dataset\.fb\)"/, 'a picture that does not load becomes the emoji');
});
test('buying keeps the place on the shelf and the answer in sight; a fish on the line is the fish of the bag', () => {
  const shop = src('src/ui/shop.js'); assert.match(shop, /if \(at\) this\.el\.firstElementChild\.scrollTop = at;/); assert.match(shop, /#shopwin \.msg\.say \{ position:sticky;/);
  assert.match(src('src/game/fishing.js'), /this\.emojiCard\(item\.icon, item\.id\)/);
});
test('what a painted Blender piece leaves out is replaced by something', () => {
  for (const id of Object.keys(ITEMS)) { const l = lookOf(id); if (l && l.drop) assert.ok(l.head ? l.ring && l.el : l.mark, id); }
});
test('every armour is cut for the body: colours, a cut, an emblem of the land, and a measured body for every hero', () => {
  const cuts = new Set(), seen = new Set(); for (const [id, it] of Object.entries(ITEMS)) { const w = wearOf(id); if (it.slot !== 'armor') { assert.equal(w, null, id); continue; }
    assert.ok(w, id); cuts.add(w.cut); for (const c of ['main', 'second', 'trim', 'dark', 'glow']) assert.match(w[c] || '', /^#[0-9a-f]{6}$/, `${id} ${c}`); const k = JSON.stringify(w); assert.ok(!seen.has(k), id); seen.add(k); if (/_(mail|plate)$/.test(id) || /heartwood/.test(id)) assert.ok(w.mark, `${id} has an emblem`); }
  assert.deepEqual([...cuts].sort(), ['bark', 'cloak', 'cloakmail', 'mail', 'plate', 'vest']);
  const main = src('src/main.js'), kinds = [...main.match(/const AVATAR_FILES = \{([^}]*)\}/)[1].matchAll(/(\w+): '/g)].map((m) => m[1]).concat('ngoc'), wear = src('src/game/gearwear.js'), hold = src('src/game/carry.js');
  for (const k of kinds) { assert.ok(BODY[k] && BODY[k].rows.length > 15 && BODY[k].rows.every((r) => r[1].length === 32), `${k} is measured (tools/gear/measure_bodies.mjs)`); assert.match(wear, new RegExp(`\\n  ${k}: \\{ hem:`), `FIT.${k}`); assert.match(hold, new RegExp(`${k}: \\{ palm:`), `HOLD.${k}`); }
});
