"""(25/12) The picture of the world map (key O) and the small picture of every land, made from the game's own models.
There is NO writing in the picture: number, name, levels and state are text of the page (src/ui/worldmap.js), so they always follow the data.
The places and the roads come from src/core/world.js (MAPS[].at = the foot of a land, where its plate stands; ROADS).
Run:  /workspace/.bpyenv/bin/python tools/worldmap/build_worldmap.py <out folder> [map|lands|desert,sky,...] [samples] [width]
Then: python3 tools/worldmap/paint.py <out folder> assets/ui      (the brush, the light, .webp)
The picture is 16:9; one unit of the image is 1/160 of its width. The camera is orthographic and looks down at PITCH degrees."""
import bpy, sys, os, math, json, random, subprocess
import numpy as np
from mathutils import Vector
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); MODELS = ROOT + '/assets/models/'
ARG = sys.argv[1:] if '--' not in sys.argv else sys.argv[sys.argv.index('--') + 1:]
OUT = ARG[0]; WHAT = ARG[1] if len(ARG) > 1 else 'map'; SPP = int(ARG[2]) if len(ARG) > 2 else 48; RES = int(ARG[3]) if len(ARG) > 3 else 1920
os.makedirs(OUT, exist_ok=True); random.seed(12)
DATA = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{ MAPS, ROADS, gateTo, roadCurve }} from '{ROOT}/src/core/world.js'; console.log(JSON.stringify({{ at: Object.fromEntries(MAPS.map((m) => [m.id, m.at])), roads: ROADS.filter((r) => gateTo(r.a, r.b)).map((r) => ({{ a: r.a, b: r.b, pts: roadCurve(r, 40) }})) }}))"]))
AT = DATA['at']
W, H, PITCH = 160.0, 90.0, math.radians(45); SP, CP = math.sin(PITCH), math.cos(PITCH)
def ground(u, v, z=0.0): return ((u - 0.5) * W, ((0.5 - v) * H - z * CP) / SP)          # image fractions -> the point at height z seen there
LIN = lambda c: ((c / 12.92) if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
def rgb(h): return np.array([LIN((h >> s & 255) / 255) for s in (16, 8, 0)])

# ------------------------------------------------------------------ noise and the ground
rng = np.random.RandomState(7)
_g = [rng.rand(64, 64) for _ in range(12)]
def vnoise(x, y, k):
    g = _g[k % 12]; xi = np.floor(x).astype(int); yi = np.floor(y).astype(int); fx = x - xi; fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    a, b, c, d = g[yi % 64, xi % 64], g[yi % 64, (xi + 1) % 64], g[(yi + 1) % 64, xi % 64], g[(yi + 1) % 64, (xi + 1) % 64]
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy
def fbm(x, y, f, k, o=4): return sum(vnoise(x * f * 2 ** i, y * f * 2 ** i, k + i) * 0.5 ** i for i in range(o)) / sum(0.5 ** i for i in range(o)) * 2 - 1
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def seg(X, Y, pts):
    """distance to a line of points, and how far along it (0..1)"""
    best = np.full(X.shape, 1e9); along = np.zeros(X.shape); n = len(pts) - 1
    for i in range(n):
        (ax, ay), (bx, by) = pts[i], pts[i + 1]; dx, dy = bx - ax, by - ay; t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1)
        d = np.hypot(X - ax - dx * t, Y - ay - dy * t); m = d < best; best = np.where(m, d, best); along = np.where(m, (i + t) / n, along)
    return best, along

C = {k: ground(a[0], a[1] - 0.075) for k, a in AT.items()}          # the middle of a land: behind its plate
FOOT = {k: ground(*a) for k, a in AT.items()}
NX, NY = 1100, 880
xs = np.linspace(-W / 2 - 10, W / 2 + 10, NX); ys = np.linspace(-H / SP / 2 - 12, H / SP / 2 + 26, NY); X, Y = np.meshgrid(xs, ys)
n1, n2, n3 = fbm(X, Y, 0.09, 0), fbm(X, Y, 0.22, 3), fbm(X, Y, 0.7, 6)
# where the land is: circles round the lands of the continent, melted into one another
LANDS = {'village': (0, -1, 19), 'forest': (0, -2, 20), 'desert': (3, -3, 24), 'mountain': (0, 0, 21), 'ruins': (0, -1, 18.5), 'volcano': (0, 1, 18), 'crystal': (0, 1, 18.5), 'city': (0, 0, 20)}
def blob(cx, cy, r): return np.hypot(X - cx, Y - cy) - r
land = None
for k, (dx, dy, r) in LANDS.items():
    d = blob(C[k][0] + dx, C[k][1] + dy, r); land = d if land is None else -np.logaddexp(-land / 2.2, -d / 2.2) * 2.2
for (u, v, r) in [(0.62, 0.45, 10), (0.45, 0.30, 9), (0.76, 0.72, 12), (0.66, 0.30, 9)]: x, y = ground(u, v); land = -np.logaddexp(-land / 2.2, -blob(x, y, r) / 2.2) * 2.2
harbor = blob(C['harbor'][0] + 1, C['harbor'][1] + 1, 14.5); fairy = blob(C['fairy'][0], C['fairy'][1] + 0.5, 14.5)
sea = np.minimum(np.minimum(land, harbor), fairy) + n1 * 3.4 + n2 * 1.5          # < 0: land
RIVER = [ground(*p) for p in [(0.575, 0.40), (0.55, 0.50), (0.53, 0.60), (0.50, 0.70), (0.492, 0.78), (0.498, 0.88), (0.475, 0.97), (0.47, 1.1)]]
rd, ra = seg(X, Y, RIVER); river = rd - (1.3 + 1.5 * ra) - n2 * 0.5
shore = np.maximum(sea, -river)          # the river is sea that runs into the land
Z = np.where(shore < 0, 1.5 * ss(0, -1.4, shore) + 0.9 * ss(-1, -9, shore), -1.6 * ss(0, 5, shore) - 0.05) + np.where(shore < 0, (n1 * 0.7 + 0.35) * ss(-1.5, -7, shore), 0)

# which land a spot belongs to (soft edges)
dist = {k: np.hypot(X - C[k][0], (Y - C[k][1])) + n1 * 5 + n2 * 2 for k in C if k not in ('sky', 'dream')}
dist['desert'] = dist['desert'] - 5; dist['mountain'] = dist['mountain'] - 1.5
sm = sum(np.exp(-d / 1.6) for d in dist.values()); WGT = {k: np.exp(-d / 1.6) / sm for k, d in dist.items()}
def peak(cx, cy, h, r, sharp=1.0, k=2):
    d = np.hypot(X - cx, Y - cy); a = np.arctan2(Y - cy, X - cx); rid = 1 + 0.16 * np.sin(a * 5 + cx) + 0.1 * np.sin(a * 9 + cy) + 0.24 * n2; return h * np.clip(1 - d / (r * rid), 0, 1) ** sharp
mx, my = C['mountain']; M = np.zeros_like(X)
for dx, dy, h, r in [(-1, 12, 18, 10), (-11, 10, 12.5, 9), (10, 10.5, 14, 9.5), (-18, 5.5, 7, 7), (18, 7, 8, 7.5), (4.5, 17, 13, 9), (-7, 17, 11, 9)]: M = np.maximum(M, peak(mx + dx, my + dy, h, r, 1.12))
M += np.where(M > 0.6, n3 * 0.9 + np.abs(n2) * 1.6, 0) * ss(0.5, 4, M); vx, vy = C['volcano']; VX, VY = vx - 1.5, vy + 7.5
dv = np.hypot(X - VX, Y - VY); av = np.arctan2(Y - VY, X - VX); V = 17 * np.clip(1 - dv / (15.5 * (1 + 0.07 * np.sin(av * 7) + 0.12 * n2)), 0, 1) ** 1.35; TOP = 10; V = np.where(V > TOP, TOP - (V - TOP) * 1.3, V)
V = np.maximum(V, np.maximum(peak(vx + 13, vy + 8, 7, 8), peak(vx - 14, vy + 7, 6, 7))) + np.where(V > 1, n3 * 0.5, 0)
kx, ky = C['crystal']; K = np.zeros_like(X)
for dx, dy, h, r in [(-11, 10, 9, 9), (0, 13, 13, 12), (11, 10, 10, 10), (-15, 3, 5, 6), (15, 3, 6, 6)]: K = np.maximum(K, peak(kx + dx, ky + dy, h, r, 0.8))
K += np.where(K > 0.5, n3 * 0.7, 0); dun = np.abs(np.sin(X * 0.16 + Y * 0.30 + n1 * 2.2)) ** 1.6 * 1.7 + 0.4 * n1
inland = ss(-0.6, -5, shore)
Z += (M + V + K) * inland + dun * WGT['desert'] ** 2 * inland
for k in ('volcano', 'crystal', 'mountain'): pass
SLOPE = np.hypot(np.gradient(Z, xs, axis=1), np.gradient(Z, ys, axis=0))
# --- roads (from the data)
ROADS = {(r['a'], r['b']): [ground(*p) for p in r['pts']] for r in DATA['roads']}; road = np.full(X.shape, 1e9)
for (a, b), pts in ROADS.items():
    if 'sky' in (a, b) or 'dream' in (a, b) or (a, b) == ('village', 'harbor'): continue
    road = np.minimum(road, seg(X, Y, pts)[0])
for k in ('village', 'forest', 'desert', 'mountain', 'ruins', 'volcano', 'crystal', 'city', 'fairy', 'harbor'):          # from the foot of a land to its middle
    (ax, ay), (bx, by) = FOOT[k], C[k]; road = np.minimum(road, seg(X, Y, [(ax, ay), (ax + 1.6, (ay * 2 + by) / 3), (bx + 0.6, by - 1.5)])[0] + 0.25)
road = road + n2 * 0.35
# --- colours
def mixc(c, col, w): w = np.clip(w, 0, 1)[..., None]; return c * (1 - w) + (np.asarray(col) if np.asarray(col).ndim > 1 else rgb(int(col)))* w
G = {'village': (0x86cf45, 0xa9dd5c), 'harbor': (0x9fd860, 0xf3dfa2), 'forest': (0x4fa83c, 0x77c24a), 'desert': (0xf3cc78, 0xfbe0a2), 'mountain': (0xc9dcf2, 0xeaf3fc), 'ruins': (0x93b556, 0xb7c878), 'fairy': (0x86dd9a, 0xf5b9dc), 'volcano': (0x64505a, 0x86626a), 'crystal': (0x8f78cc, 0xb39ce4), 'city': (0x9be0b4, 0xd8f0e0)}
col = np.zeros(X.shape + (3,)); blot = ss(-0.25, 0.35, fbm(X, Y, 0.13, 9))
for k, (a, b) in G.items(): col += WGT[k][..., None] * (rgb(a) * (1 - blot[..., None]) + rgb(b) * blot[..., None])
rock = WGT['mountain'][..., None] * rgb(0x6f7f9c) + WGT['volcano'][..., None] * rgb(0x4a3a44) + WGT['crystal'][..., None] * rgb(0x6a55a8) + WGT['desert'][..., None] * rgb(0xe0ac5c) + (1 - WGT['mountain'] - WGT['volcano'] - WGT['crystal'] - WGT['desert'])[..., None] * rgb(0xa89a86)
col = mixc(col, rock, ss(0.9, 1.7, SLOPE + n2 * 0.35) * np.where(M * WGT['mountain'] > 9 + n2 * 4, 0.35, 0.95)); snowy = WGT['mountain'] * ss(3, 8, M + n2 * 5) * ss(2.4, 1.0, SLOPE); col = mixc(col, 0xffffff, snowy)
col = mixc(col, 0x54b04a, WGT['mountain'] * ss(0.55, 0.3, WGT['mountain']) * 0.6)
fx, fy = C['village']          # the fields of the village: strips of corn, cabbage, flowers
F = (np.abs((X - fx - 11) * 0.95 + (Y - fy + 6) * 0.3) < 5) & (np.abs((Y - fy + 6.5) * 0.95 - (X - fx - 11) * 0.3) < 4); st = np.floor(((Y - fy + 7) * 0.95 - (X - fx - 11) * 0.3) / 1.15).astype(int) % 4
for i, h in enumerate((0xf2c94a, 0x7fbf3f, 0xe9a83a, 0xb0d850)): col = mixc(col, h, F & (st == i))
col = mixc(col, 0xf6e6b4, ss(-2.6, -1.2, sea) * (sea < 0) * (1 - 0.85 * WGT['volcano']) * (1 - 0.8 * WGT['crystal']))          # beaches
speck = vnoise(X * 1.7, Y * 1.7, 4) * vnoise(X * 2.3 + 9, Y * 2.3, 8); green = (1 - WGT['desert'] - WGT['mountain'] - WGT['volcano'] - WGT['crystal']) * (sea < -3)
col = mixc(col, 0x4f9f36, ss(0.50, 0.62, vnoise(X * 0.9, Y * 1.6, 2) * 0.62 + vnoise(X * 2.1, Y * 3.4, 1) * 0.38) * green * 0.30)          # tufts
for h, k in ((0xffffff, 0), (0xffd84a, 3), (0xff8fc0, 7)): q = vnoise(X * 1.9 + k * 7, Y * 1.9 + k * 3, k); col = mixc(col, h, ss(0.93, 0.97, q) * (vnoise(X * 0.2 + k, Y * 0.2, k + 1) > 0.45) * green * 0.9)          # flowers
way = ss(1.45, 1.0, road) * (shore < -0.2); pav = 0xf4e2b4; col = mixc(col, mixc(np.ones(X.shape + (3,)) * rgb(pav), 0xffd9a0, WGT['desert']), way * 0.95); col = mixc(col, 0xb98d55, ss(0.35, 0.0, np.abs(road - 1.5)) * (shore < -0.2) * 0.75)
# --- lava: a lake in the crater and streams down the cone
LAVA = [[(VX, VY - 3), (VX + 0.8, VY - 7), (VX - 1.5, VY - 11), (VX + 0.5, VY - 14.5)], [(VX + 2, VY - 2), (VX + 6, VY - 5), (VX + 8, VY - 9), (VX + 12, VY - 11)], [(VX - 2, VY - 2), (VX - 6, VY - 5.5), (VX - 9, VY - 8)]]
hot = np.where(dv < 4.6, 1.0, 0)
for l in LAVA: d, a = seg(X, Y, l); hot = np.maximum(hot, ss(1.5, 0.55, d + n2 * 0.6 - a * 0.3))
hot = hot * (shore < -0.3); Z -= 0.35 * hot * (dv > 4.6); glow = np.zeros_like(col); glow += (hot[..., None]) * (rgb(0xff5a10) * (1 - blot[..., None] * 0.7) + rgb(0xffc040) * blot[..., None] * 0.7) * 1.5; col = mixc(col, 0xff7a20, hot)
kglow = WGT['crystal'] * ss(0.35, 0.75, fbm(X, Y, 0.35, 5)) * (K < 3) * (shore < -1.5); glow += kglow[..., None] * rgb(0x8a5cff) * 0.5
def height(x, y):
    i = np.clip((x - xs[0]) / (xs[1] - xs[0]), 0, NX - 1.001); j = np.clip((y - ys[0]) / (ys[1] - ys[0]), 0, NY - 1.001); a, b = int(i), int(j); s, t = i - a, j - b
    return float((Z[b, a] * (1 - s) + Z[b, a + 1] * s) * (1 - t) + (Z[b + 1, a] * (1 - s) + Z[b + 1, a + 1] * s) * t)
def at_grid(A, x, y): return A[int(np.clip(round((y - ys[0]) / (ys[1] - ys[0])), 0, NY - 1)), int(np.clip(round((x - xs[0]) / (xs[1] - xs[0])), 0, NX - 1))]

# ------------------------------------------------------------------ Blender
bpy.ops.wm.read_factory_settings(use_empty=True); SC = bpy.context.scene
def link(o): SC.collection.objects.link(o); return o
def mat(name, color=None, rough=0.85, emit=None, e=1.0, attr=None, glow=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = 0.25
    if color is not None: b.inputs['Base Color'].default_value = (*rgb(color), 1)
    if emit is not None: b.inputs['Emission Color'].default_value = (*rgb(emit), 1); b.inputs['Emission Strength'].default_value = e
    for a, sock in ((attr, 'Base Color'), (glow, 'Emission Color')):
        if a: n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = a; m.node_tree.links.new(n.outputs['Color'], b.inputs[sock])
    if glow: b.inputs['Emission Strength'].default_value = 1.0
    return m
def gridmesh(name, z, layers, material):
    v = np.stack([X, Y, z], -1).reshape(-1, 3); q = np.arange(NX * NY).reshape(NY, NX); f = np.stack([q[:-1, :-1], q[:-1, 1:], q[1:, 1:], q[1:, :-1]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 4)); me.polygons.foreach_set('loop_total', np.full(len(f), 4)); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.update(calc_edges=True)
    for n, c in layers: a = me.color_attributes.new(n, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([np.clip(c, 0, None), np.ones(X.shape + (1,))], -1).reshape(-1).astype(np.float32))
    me.materials.append(material); return link(bpy.data.objects.new(name, me))
gridmesh('ground', Z, [('Col', np.clip(col * (1 + 0.10 * n3 + 0.05 * n2)[..., None], 0, 1)), ('Glow', glow)], mat('ground', attr='Col', glow='Glow', rough=0.95))
deep = ss(0, 9, shore + n1 * 2); wc = (rgb(0x4fd2d2) * (1 - deep[..., None]) + rgb(0x1f8ad0) * deep[..., None]); wc = mixc(wc, 0x1c74bd, ss(12, 40, sea)); foam = ss(0.55, 0.2, np.abs(shore - 0.35 + n2 * 0.3)) + 0.45 * ss(0.32, 0.1, np.abs(shore - 2.1 + n2 * 0.8)) * ss(-0.25, 0, n3)
swell = np.abs(np.sin(Y * 1.05 + X * 0.12 + n1 * 5)); wc = mixc(wc, 0xffffff, np.clip(foam, 0, 1) * 0.85 + 0.16 * ss(0.90, 0.99, swell) * ss(2, 6, shore) * (n2 > 0.02))
gridmesh('sea', np.full(X.shape, 0.0) + n2 * 0.05, [('Col', wc)], mat('sea', attr='Col', rough=0.32))

CACHE = {}
def model(name):
    if name in CACHE: return CACHE[name]
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=MODELS + name + '.glb'); new = [o for o in bpy.data.objects if o not in old]; bpy.context.view_layer.update()
    ms = [o for o in new if o.type == 'MESH' and not o.name.startswith('Icosphere')]
    for o in ms:
        me = o.data.copy(); mw = o.matrix_world.copy(); o.parent = None; o.modifiers.clear(); o.data = me; me.transform(mw); o.matrix_world.identity()
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; me = o.data; co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); lo, hi = co.min(0), co.max(0)
    co -= [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, max(lo[2], -0.3)]; me.vertices.foreach_set('co', co.ravel()); me.update()
    for m in me.materials:
        if m and m.use_nodes:
            for b in m.node_tree.nodes:
                if b.type == 'BSDF_PRINCIPLED':
                    for s, val in (('Metallic', 0.0), ('Roughness', 0.8)):
                        for l in list(b.inputs[s].links): m.node_tree.links.remove(l)
                        b.inputs[s].default_value = val
                    b.inputs['Specular IOR Level'].default_value = 0.2
    for q in [q for q in bpy.data.objects if q not in old]: bpy.data.objects.remove(q)
    CACHE[name] = (me, hi - lo); return CACHE[name]
BUSY = []          # (x, y, r): nothing is scattered there
def put(name, x, y, h=None, ry=0.0, z=None, w=None, dz=0.0, keep=None):
    """one model: h = its height, or w = its width, in units; ry in degrees (0 = its front looks at us)"""
    me, size = model(name); s = h / size[2] if h else w / size[0]; o = link(bpy.data.objects.new(name, me)); o.scale = (s, s, s); o.rotation_euler = (0, 0, math.radians(ry)); g = height(x, y) if z is None else z; o.location = (x, y, g + dz)
    if z is None: BUSY.append((x, y, keep if keep is not None else max(size[0], size[1]) * s * 0.55))
    return o
def on(land_, name, dx, dy, h=None, ry=0.0, **k): return put(name, C[land_][0] + dx, C[land_][1] + dy, h, ry, **k)
def ball(m, x, y, z, r, sq=1.0, seg_=20):
    if ('ball', seg_) not in CACHE:
        me = bpy.data.meshes.new('ball'); import bmesh; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg_, v_segments=seg_ // 2 + 2, radius=1)
        for f in bm.faces: f.smooth = True
        bm.to_mesh(me); CACHE[('ball', seg_)] = me
    me = CACHE[('ball', seg_)].copy(); me.materials.append(m); o = link(bpy.data.objects.new('ball', me)); o.location = (x, y, z); o.scale = (r, r, r * sq); return o
CLOUD = mat('cloud', 0xffffff, 1.0, 0xdfeaff, 0.22); PINK = mat('cloudpink', 0xffe3f4, 1.0, 0xffd2ee, 0.25)
def cloud(x, y, z, r, m=CLOUD, n=9, flat=0.62):
    R = random.Random(int(x * 91 + y * 37 + r * 11))
    for i in range(n): a = R.random() * 6.283; d = r * (0.15 + 0.95 * R.random()); ball(m, x + math.cos(a) * d * 1.5, y + math.sin(a) * d * 0.75, z + R.random() * r * 0.35, r * (0.62 - 0.3 * d / r) * (0.8 + R.random() * 0.4), flat)
ROCKM = mat('islerock', 0x9d92b8, 0.95); GRASSM = mat('islegrass', 0x9be27a, 0.95); SUGAR = mat('islesugar', 0xf6c9ee, 0.95); DREAMR = mat('dreamrock', 0xa98be0, 0.95)
def meadow(m, a, b):          # soft patches of a second colour
    t = m.node_tree; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 0.55; n.inputs['Detail'].default_value = 5; c = t.nodes.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = 0.42; c.color_ramp.elements[1].position = 0.6
    c.color_ramp.elements[0].color = (*rgb(a), 1); c.color_ramp.elements[1].color = (*rgb(b), 1); g = t.nodes.new('ShaderNodeNewGeometry'); t.links.new(g.outputs['Position'], n.inputs['Vector']); t.links.new(n.outputs['Fac'], c.inputs[0]); t.links.new(c.outputs[0], t.nodes['Principled BSDF'].inputs['Base Color'])
meadow(GRASSM, 0x72c85a, 0xa9e77f); meadow(SUGAR, 0xf0b2e2, 0xfbd9f4); meadow(ROCKM, 0x83789f, 0xaaa0c4); meadow(DREAMR, 0x8d6fcc, 0xb79aec)
def isle(x, y, z, r, top=GRASSM, under=ROCKM, depth=1.0):
    """a floating island: a round green lid on a cone of rock"""
    import bmesh; bm = bmesh.new(); R = random.Random(int(x * 7 + y * 13)); N = 28; prof = [(0.0, 0.10), (0.7, 0.10), (0.97, 0.03), (1.0, -0.08), (0.93, -0.4), (0.8, -0.85), (0.5, -1.3), (0.16, -1.7), (0.0, -1.75)]; rings = []
    wob = [1 + 0.10 * math.sin(3 * a / N * 6.283 + x) + 0.07 * math.sin(5 * a / N * 6.283 + y) for a in range(N)]
    for i, (pr, pz) in enumerate(prof): rings.append([bm.verts.new((math.cos(a / N * 6.283) * pr * r * wob[a] * (1 + (R.random() - 0.5) * 0.16 * (i > 3)), math.sin(a / N * 6.283) * pr * r * wob[a], pz * r * depth * (1 + (R.random() - 0.5) * 0.12 * (i > 3)))) for a in range(N)])
    for i in range(len(prof) - 1):
        for a in range(N): f = bm.faces.new((rings[i][a], rings[i + 1][a], rings[i + 1][(a + 1) % N], rings[i][(a + 1) % N])); f.material_index = 0 if i < 3 else 1; f.smooth = i < 3
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('isle'); bm.to_mesh(me); me.materials.append(top); me.materials.append(under); o = link(bpy.data.objects.new('isle', me)); o.location = (x, y, z); return o, z + 0.10 * r * depth
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'camera.py')).read())
