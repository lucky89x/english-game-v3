// (29/12) The eight key spells change their picture at rank 5 and rank 10: the picture only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as SK from '../src/core/skills.js';

const src = (p) => fs.readFileSync(new URL('../src/' + p, import.meta.url), 'utf8').replace(/\r/g, '');

test('looks: the close and the single-target spell of every element has one, nothing else', () => {
  assert.deepEqual(Object.keys(SK.LOOKS).sort(), SK.SPELLS.filter((n) => n.type === 'melee' || n.type === 'single').map((n) => n.id).sort());
  assert.deepEqual([0, 1, 4, 5, 9, 10].map(SK.lookOf), [0, 0, 0, 1, 1, 2]);
});

test('looks: the skill window names the next change and tells when it arrives', () => {
  assert.equal(SK.lookLine('fireball', 1), '✨ Từ bậc 5: bay thêm một quả cầu lửa nhỏ.');
  assert.match(SK.lookLine('fireball', 7), /Giờ bay thêm .* Bậc 10: toé thêm tia vàng/);
  assert.match(SK.lookLine('lightning', 10), /toả thêm một nhánh điện sang bên, toé tia tím/);
  assert.equal(SK.lookLine('meteor', 10), '');
  assert.match(SK.lookNews('fireball', 5), /Quả Cầu Lửa đổi hình/);
  assert.match(SK.lookNews('fireball', 10), /bậc tối đa/);
  for (const r of [1, 4, 6, 9]) assert.equal(SK.lookNews('fireball', r), '');
  assert.equal(SK.lookNews('meteor', 5), '');
});

test('looks: what is added never hurts a monster, and damage, mana and waiting never read the look', () => {
  const spells = src('game/spells.js'), at = spells.indexOf('  dress(id, look, c) {'), dress = spells.slice(at, spells.indexOf('  gilt(here', at));
  assert.ok(at > 0 && dress.length > 300);
  assert.doesNotMatch(dress, /\bhit\(|damage|stun|slow|burn|knock/);
  const skills = src('core/skills.js');
  for (const name of ['spellDamage', 'spellCost', 'spellCool']) { const i = skills.indexOf(name), body = skills.slice(i, skills.indexOf('\n\n', i) < 0 ? i + 400 : i + 300); assert.doesNotMatch(body.split('/**')[0], /lookOf|LOOK/); }
  // a twin flies and ends: it never reaches the part of the missile that reports a hit on a monster
  assert.match(spells, /if \(o\.twin\) \{[^\n]*finish\(null\); \} return; \}\n\s*if \(m && !m\.dead && hitTest\(m\)\)/);
});
