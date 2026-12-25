// (25/12) The merchants' own stalls (tools/lands/build_stalls.py): five lands stood behind the leaf stall of the Forest before.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as L from '../src/core/layout.js';
import { LAND } from '../src/core/regions/lands.js';
import { FRIENDS } from '../src/game/content.js';

const LANDS = ['mountain', 'ruins', 'sky', 'volcano', 'crystal'];
const CHIN = { npc_star_godmother_v01: 0.78, npc_desert_smith_v01: 0.88, npc_desert_merchant_v01: 0.97, npc_mia_tailor_v01: 0.93 };      // how high the chin (or the beard) is over the feet, measured at the size in core/sizes.js
const merchant = (land) => Object.values(FRIENDS).find((f) => f.region === land && f.role === 'merchant');
/** The triangles of a .glb file: [[material, [x, y, z] x 3], …], and its parsed JSON. */
function read(file) {
  const b = fs.readFileSync(new URL(`../assets/models/${file}.glb`, import.meta.url)), n = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + n)), bin = b.subarray(28 + n), out = [];
  const view = (a) => { const v = j.bufferViews[a.bufferView]; return (v.byteOffset || 0) + (a.byteOffset || 0); };
  for (const m of j.meshes) for (const p of m.primitives) {
    const P = j.accessors[p.attributes.POSITION], I = j.accessors[p.indices], po = view(P), io = view(I), at = (i) => [0, 4, 8].map((k) => bin.readFloatLE(po + i * 12 + k)), ix = (i) => (I.componentType === 5125 ? bin.readUInt32LE(io + i * 4) : bin.readUInt16LE(io + i * 2));
    for (let i = 0; i < I.count; i += 3) out.push([j.materials[p.material].name, at(ix(i)), at(ix(i + 1)), at(ix(i + 2))]);
  }
  return { j, tris: out, kb: b.length / 1024 };
}

test('five lands have a merchant\'s stall of their own, where the old one stood; the Forest\'s leaf stall is in none of them', () => {
  for (const land of LANDS) {
    const d = L.REGIONS[land].decor, own = d.filter((q) => q.f === land + '_stall_v01'), [mx, mz] = LAND[land].merchant, [sx, sz] = LAND[land].shopAt;
    assert.equal(own.length, 1, land); assert.ok(!d.some((q) => q.f === 'for_stall_willow_v01'), land + ': no leaf stall');
    assert.deepEqual([own[0].x, +(own[0].z + 0.4).toFixed(2), own[0].rot, own[0].r, own[0].s], [mx, mz, 0, 1.8, 1], land + ': the merchant stands 0.4 m in front of the middle of the stall');
    assert.equal(sx, mx); assert.ok(sz - own[0].z >= 2.4 && sz - own[0].z <= 3.2, land + ': one talks from the front');
  }
});

test('the stalls are light, and leave the merchant room: a floor under the feet, nothing through them, nothing in front of the face, the chin well over the counter', () => {
  for (const land of LANDS) {
    const { j, tris, kb } = read(land + '_stall_v01'); assert.ok(kb < 250, `${land}: ${kb | 0} KB`); assert.ok(tris.length < 3100, `${land}: ${tris.length} triangles`); assert.ok(j.materials.length <= 2 && j.materials.every((m) => (m.pbrMetallicRoughness.metallicFactor ?? 1) === 0), land + ': two materials, no metal');
    const who = merchant(land), up = who.at[3] + 0.05, chin = up + CHIN[who.file]; assert.deepEqual(who.at.slice(0, 2), LAND[land].merchant.slice(0, 2)); let floor = 0, top = 0;      // the stall stands 5 cm in the ground (world/lands.js)
    for (const [, a, b, c] of tris) {
      const far = Math.max(...[[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(...p.map((v, k) => v - q[k])))), n = Math.max(1, Math.ceil(far / 0.06));
      for (let i = 0; i <= n; i++) for (let q = 0; q <= n - i; q++) {      // points all over the triangle, 6 cm apart
        const [x, y, z] = a.map((v, k) => v + (b[k] - v) * i / n + (c[k] - v) * q / n), say = `${land}: a part at ${[x, y, z].map((v) => v.toFixed(2))}`;
        assert.ok(!((x / 0.55) ** 2 + ((z - 0.4) / 0.43) ** 2 < 1 && y > up + 0.03 && y < up + 1.78), say + ' stands where the merchant stands');
        if (Math.hypot(x, z - 0.4) < 0.3 && y < up + 0.03) floor = Math.max(floor, y); if (Math.abs(x) < 0.35 && z > 0.8 && z < 1.4 && y < 1.4) top = Math.max(top, y);
        assert.ok(!(Math.abs(x) < 0.35 && y > 1.08 && y < 2.1 && z >= 0.8), say + ' is in front of the face');
        assert.ok(Math.abs(x) < 2.2 && z > -1.6 && z < 1.65, say + ' reaches out of the solid circle');
      }
    }
    assert.ok(Math.abs(floor - up) < 0.03, `${land}: the floor is at ${floor.toFixed(2)}, the feet at ${up}`); assert.ok(chin - top > 0.02, `${land}: goods and counter up to ${top.toFixed(2)} m, the chin at ${chin.toFixed(2)}`);
  }
});
