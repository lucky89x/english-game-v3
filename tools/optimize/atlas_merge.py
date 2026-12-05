"""(05/12, lượt 99) Join a static model made of many textured parts into ONE part with ONE texture (pure python + Pillow, no Blender).
Run: python3 tools/optimize/atlas_merge.py <in.glb> <out.glb> [atlas=2048] [pad=6] [quality=88]

Why: a Tripo model can come as 18 parts, each with its own small JPEG (mob_golem_ice.glb). The game clones the material of every part
for every monster, so one golem cost 18 draw calls (and 18 more for each shadow pass); after this it costs one.

How: every part's image goes into a square slot of the atlas (slot side = the image side, packed largest first on a grid of the
smallest slot), shrunk by `pad` pixels on each side and the border pixels copied outwards into the pad (so mipmaps do not bleed
the next part's colour in); its UVs are moved into that slot; then positions, normals and UVs are joined into one primitive.
Only handles what Tripo exports: one mesh, triangles, POSITION/NORMAL/TEXCOORD_0, base-colour textures, UVs inside 0..1, no skin,
no morph targets. Anything else stops with a message instead of writing a wrong file."""
import sys, io, struct, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glblib import read_glb, write_glb, view_bytes
from PIL import Image

a = sys.argv[1:]
if len(a) < 2: sys.exit(__doc__)
SRC, OUT = a[0], a[1]
ATLAS = int(a[2]) if len(a) > 2 else 2048
PAD = int(a[3]) if len(a) > 3 else 6
QUAL = int(a[4]) if len(a) > 4 else 88
js, binc = read_glb(SRC)
if js.get('skins') or js.get('animations'): sys.exit('stop: the model has bones or clips')
if len(js['meshes']) != 1: sys.exit('stop: more than one mesh')
prims = js['meshes'][0]['primitives']
NUM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}; FMT = {5126: 'f', 5123: 'H', 5125: 'I', 5121: 'B'}

def read(i):
    acc = js['accessors'][i]; v = js['bufferViews'][acc['bufferView']]; n = NUM[acc['type']]; f = FMT[acc['componentType']]
    size = struct.calcsize(f) * n; stride = v.get('byteStride') or size; off = v.get('byteOffset', 0) + acc.get('byteOffset', 0)
    return [struct.unpack_from('<' + f * n, binc, off + k * stride) for k in range(acc['count'])]

parts = []
for p in prims:
    if p.get('mode', 4) != 4 or p.get('targets'): sys.exit('stop: a part is not plain triangles')
    if set(p['attributes']) - {'POSITION', 'NORMAL', 'TEXCOORD_0'}: sys.exit('stop: extra attributes ' + str(sorted(p['attributes'])))
    mat = js['materials'][p['material']]; tex = mat.get('pbrMetallicRoughness', {}).get('baseColorTexture')
    if not tex or tex.get('texCoord', 0): sys.exit('stop: a part has no base-colour texture on UV 0')
    img = js['images'][js['textures'][tex['index']]['source']]
    im = Image.open(io.BytesIO(view_bytes(js, binc, img['bufferView']))).convert('RGB')
    uv = read(p['attributes']['TEXCOORD_0'])
    if min(min(t) for t in uv) < -0.001 or max(max(t) for t in uv) > 1.001: sys.exit('stop: UVs outside 0..1 (a repeating texture cannot go into an atlas)')
    parts.append({ 'pos': read(p['attributes']['POSITION']), 'nor': read(p['attributes']['NORMAL']), 'uv': uv, 'idx': [t[0] for t in read(p['indices'])], 'im': im, 'mat': mat })

# slots: square, side = the image's longer side (rounded to a power of two); pack largest first on a grid of the smallest side
for q in parts: q['side'] = 1 << math.ceil(math.log2(max(q['im'].size)))
cell = min(q['side'] for q in parts); grid = ATLAS // cell; used = [[False] * grid for _ in range(grid)]
for q in sorted(parts, key=lambda q: -q['side']):
    k = q['side'] // cell; spot = None
    for gy in range(0, grid - k + 1):
        for gx in range(0, grid - k + 1):
            if all(not used[gy + j][gx + i] for j in range(k) for i in range(k)): spot = (gx, gy); break
        if spot: break
    if not spot: sys.exit(f'stop: the parts do not fit a {ATLAS} atlas; pass a bigger size')
    for j in range(k):
        for i in range(k): used[spot[1] + j][spot[0] + i] = True
    q['x'], q['y'] = spot[0] * cell, spot[1] * cell
atlas = Image.new('RGB', (ATLAS, ATLAS), (128, 128, 128))
for q in parts:
    s, inner = q['side'], q['side'] - 2 * PAD
    if inner < 8: sys.exit('stop: pad too big for a slot of ' + str(s))
    tile = q['im'].resize((inner, inner), Image.LANCZOS)
    big = Image.new('RGB', (s, s)); big.paste(tile, (PAD, PAD))
    # copy the border pixels outwards into the pad (edges, then corners)
    big.paste(tile.crop((0, 0, inner, 1)).resize((inner, PAD)), (PAD, 0)); big.paste(tile.crop((0, inner - 1, inner, inner)).resize((inner, PAD)), (PAD, PAD + inner))
    big.paste(tile.crop((0, 0, 1, inner)).resize((PAD, inner)), (0, PAD)); big.paste(tile.crop((inner - 1, 0, inner, inner)).resize((PAD, inner)), (PAD + inner, PAD))
    for cx, cy, px, py in ((0, 0, 0, 0), (inner - 1, 0, PAD + inner, 0), (0, inner - 1, 0, PAD + inner), (inner - 1, inner - 1, PAD + inner, PAD + inner)):
        big.paste(tile.getpixel((cx, cy)), (px, py, px + PAD, py + PAD))
    atlas.paste(big, (q['x'], q['y']))
    q['uv'] = [((q['x'] + PAD + u * inner) / ATLAS, (q['y'] + PAD + v * inner) / ATLAS) for u, v in q['uv']]

pos, nor, uv, idx = [], [], [], []
for q in parts:
    base = len(pos); pos += q['pos']; nor += q['nor']; uv += q['uv']; idx += [base + i for i in q['idx']]
big_idx = len(pos) > 65535
buf = io.BytesIO()
jpg = io.BytesIO(); atlas.save(jpg, 'JPEG', quality=QUAL, optimize=True); jpg = jpg.getvalue()

views, accs = [], []
def add(data, target=None):
    while buf.tell() % 4: buf.write(b'\0')
    off = buf.tell(); buf.write(data); v = { 'buffer': 0, 'byteOffset': off, 'byteLength': len(data) }
    if target: v['target'] = target
    views.append(v); return len(views) - 1
def vec(rows, typ, target=34962):
    data = b''.join(struct.pack('<' + 'f' * len(r), *r) for r in rows); n = len(rows[0])
    acc = { 'bufferView': add(data, target), 'componentType': 5126, 'count': len(rows), 'type': typ,
            'min': [min(r[i] for r in rows) for i in range(n)], 'max': [max(r[i] for r in rows) for i in range(n)] }
    accs.append(acc); return len(accs) - 1
P, N, T = vec(pos, 'VEC3'), vec(nor, 'VEC3'), vec(uv, 'VEC2')
ib = struct.pack('<' + ('I' if big_idx else 'H') * len(idx), *idx)
accs.append({ 'bufferView': add(ib, 34963), 'componentType': 5125 if big_idx else 5123, 'count': len(idx), 'type': 'SCALAR' }); I = len(accs) - 1
img_view = add(jpg)
m0 = parts[0]['mat']; pbr = dict(m0.get('pbrMetallicRoughness', {})); pbr['baseColorTexture'] = { 'index': 0 }
mat = { 'name': 'Atlas', 'pbrMetallicRoughness': pbr }
if m0.get('doubleSided'): mat['doubleSided'] = True
out = { 'asset': { 'version': '2.0', 'generator': 'english-quest atlas_merge.py' }, 'scene': 0, 'scenes': [{ 'nodes': [0] }],
        'nodes': [dict(js['nodes'][js['scenes'][js.get('scene', 0)]['nodes'][0]], mesh=0)] if len(js['nodes']) == 1 else sys.exit('stop: more than one node'),
        'meshes': [{ 'name': js['meshes'][0].get('name', 'Body'), 'primitives': [{ 'attributes': { 'POSITION': P, 'NORMAL': N, 'TEXCOORD_0': T }, 'indices': I, 'material': 0, 'mode': 4 }] }],
        'materials': [mat], 'textures': [{ 'sampler': 0, 'source': 0 }], 'images': [{ 'bufferView': img_view, 'mimeType': 'image/jpeg' }],
        'samplers': js.get('samplers') or [{ 'magFilter': 9729, 'minFilter': 9987 }],
        'accessors': accs, 'bufferViews': views, 'buffers': [{ 'byteLength': 0 }] }
data = buf.getvalue(); out['buffers'][0]['byteLength'] = len(data) + (-len(data) % 4)
write_glb(OUT, out, data)
print(f'{SRC}: {len(parts)} parts -> 1, {len(pos)} vertices, {len(idx) // 3} triangles, atlas {ATLAS} (pad {PAD}), {os.path.getsize(SRC)} -> {os.path.getsize(OUT)} bytes')
