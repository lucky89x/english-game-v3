"""Trees, flowers, snow, sky, balloons and boats for the mini game boards.
  python tools/boards/nature.py <folder> [name,…]      then: python tools/boards/pack.py <folder> nature
The numbers are those of the old flat drawing (src/ui/art/kit.js), z = -y. Names that start with 'scene~' are for the scenery functions of the kit
(tree, pine, bush, cloud…), which draw them in any size.
Colours of the game: Z('col', '#default') here in place of B.tint: the grey picture is taken apart into colour and shine (split), so a red balloon keeps a white gloss."""
import sys, os, math, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B
import bpy, bmesh
from mathutils import Vector, Matrix
pi, sin, cos = math.pi, math.sin, math.cos
GREY, SHINE = .72, .80      # the light at which the colour of the game is full; what is lighter than SHINE is gloss


def Z(zone, default, rough=.45, coat=0., k=1., soft=0., bump=0., bump_size=6.):
    """The material of a part that the game paints. k: lighter or darker than the colour of the game (leaves of one tree)."""
    v = max(0, min(255, round(150 * k))); m = B.mat('#%02x%02x%02x' % (v, v, v), rough=rough, coat=coat, soft=soft, bump=bump, bump_size=bump_size + (sum(map(ord, zone)) % 97) * 1e-5 + 1e-6); m['zone'] = zone; m['default'] = default; return m


def dull(m, spec=.12):
    """Leaves, snow, cloth: less mirror, or the lamp behind burns their edges to white."""
    I = m.node_tree.nodes['Principled BSDF'].inputs; I['Specular IOR Level'].default_value = spec; return m


def silky(m, k=.32):
    """A shiny coat that shows the lamps as soft spots, not as sharp windows."""
    m.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value = k; return m


def split(folder, name, grey=GREY, gloss=.92, hi=None):
    """Colour and shine apart: the shine of every zone goes into the first picture as white. grey: the light at which the colour of the game is full; gloss: how strong the white is.
    hi: leaves do not shine white: their light side becomes one more zone, 'hi', of this colour."""
    import numpy as np
    from PIL import Image
    p = os.path.join(folder, name); j = json.load(open(p + '.json')); b = np.asarray(Image.open(p + '.png').convert('RGBA'), float) / 255; pre, al = b[..., :3] * b[..., 3:], b[..., 3]
    for z in j['zones']:
        q = np.asarray(Image.open(f'{p}@{z}.png').convert('RGBA'), float) / 255; L, a = q[..., 0], q[..., 3]; body = np.clip(L / grey, 0, 1); g = np.clip((L - max(grey, SHINE) if hi is None else L - grey) / (1 - grey), 0, 1) ** 1.25 * gloss
        Image.fromarray((np.dstack([body] * 3 + [a * (1 - g)]) * 255).round().astype('uint8'), 'RGBA').save(f'{p}@{z}.png')
        if hi: Image.fromarray((np.dstack([np.ones_like(g)] * 3 + [a * g]) * 255).round().astype('uint8'), 'RGBA').save(p + '@hi.png'); j['zones'].append('hi'); j['tints']['hi'] = hi; json.dump(j, open(p + '.json', 'w')); break
        pre = pre + (g * a)[..., None]; al = al + g * a
    al = np.clip(al, 0, 1); Image.fromarray((np.dstack([np.clip(pre / np.maximum(al, 1e-6)[..., None], 0, 1), al]) * 255).round().astype('uint8'), 'RGBA').save(p + '.png')


def two_tones(folder, name, lo, hi, dark, light):
    """A grey picture becomes two zones: light parts take 'col', shadows take 'low' (the clouds of the kit have both colours)."""
    import numpy as np
    from PIL import Image
    p = os.path.join(folder, name); j = json.load(open(p + '.json')); q = np.asarray(Image.open(f'{p}@col.png').convert('RGBA'), float) / 255; k = np.clip((q[..., 0] - lo) / (hi - lo), 0, 1); k = k * k * (3 - 2 * k)
    for z, w in (('col', k), ('low', 1 - k)): Image.fromarray((np.dstack([np.ones_like(k)] * 3 + [q[..., 3] * w]) * 255).round().astype('uint8'), 'RGBA').save(f'{p}@{z}.png')
    j['zones'] = ['col', 'low']; j['tints'] = {'col': light, 'low': dark}; json.dump(j, open(p + '.json', 'w'))


# ---------------------------------------------------------------- helpers for shapes
def stalk(pts, r, m):
    """B.tube without the round end at the foot (a tree stands flat on the ground)."""
    before = set(bpy.data.objects); o = B.tube(pts, r, m)
    for b in [b for b in bpy.data.objects if b not in before and b is not o and (b.location - Vector(pts[0])).length < .01]: bpy.data.objects.remove(b)
    return o


def mesh(vs, fs, m, smooth=True):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in vs], [], fs); me.update(); return B._add(me, m, smooth)


def solid(o, t=1.2, bevel=0):
    s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = t; s.offset = 0
    if bevel: B._bevel(o, bevel, 2)
    return o


def leaf_rows(L, W, bend=.25, fold=.22):
    """One leaf along +x, its upper side looks to +z: (points, faces)."""
    vs, fs = [(0, 0, 0)], []; T = (.16, .38, .62, .84); H = (.62, 1, .86, .46)
    for t, h in zip(T, H):
        z = -bend * L * t * t
        for s in (-1, -.5, 0, .5, 1): vs.append((t * L, s * W / 2 * h, z + (abs(s) ** 1.4) * fold * W * h * .5))
    vs.append((L, 0, -bend * L))
    for s in range(4): fs.append((0, 1 + s + 1, 1 + s)); fs.append((len(vs) - 1, 16 + s, 16 + s + 1))
    for r in range(3):
        for s in range(4): a = 1 + r * 5 + s; fs.append((a, a + 1, a + 6, a + 5))
    return vs, fs


def leaves(balls, mats, size=8, seed=1, dense=1., back=.45, tilt=.5, wide=.72, lift=.2, light=(-.5, -.45, .75), floor=None):
    """Covers balls [(x, y, z, r)…] with small leaves. mats: dark → light; the lamp side takes the light ones."""
    R = random.Random(seed); out = [([], []) for _ in mats]; Li = Vector(light).normalized(); cz = [b[2] for b in balls]; z0, z1 = min(cz) - 14, max(cz) + 14
    for bi, (x, y, z, r) in enumerate(balls):
        n = int(dense * 9.5 * r * r / (size * size * wide)); C = Vector((x, y, z))
        for i in range(n):
            h = 1 - 2 * (i + .5) / n; a = i * 2.39996 + bi; N = Vector((math.sqrt(1 - h * h) * cos(a), math.sqrt(1 - h * h) * sin(a), h)); N = (N + Vector([R.uniform(-.1, .1) for _ in range(3)])).normalized()
            if N.y > back: continue
            p = C + N * r * R.uniform(.97, 1.03)
            if floor is not None and p.z < floor: continue
            if any(k != bi and (p - Vector(q[:3])).length < q[3] * .95 for k, q in enumerate(balls)): continue
            d = Vector((N.x + R.uniform(-.7, .7), N.y * .4, -.75 + N.z * .2 + R.uniform(-.35, .35))); d = d - N * d.dot(N)
            if d.length < .05: d = Vector((1, 0, 0)) - N * N.x
            d.normalize(); s = N.cross(d).normalized(); up = (N * cos(tilt) - d * sin(tilt)).normalized(); d2 = (d * cos(tilt) + N * sin(tilt)).normalized(); L = size * R.uniform(.85, 1.2)
            q = (N.dot(Li) * .55 + (p.z - z0) / (z1 - z0) * .75 + R.uniform(-.2, .2)) * len(mats) * .78; k = max(0, min(len(mats) - 1, int(q))); vs, fs = leaf_rows(L, L * wide); o = len(out[k][0])
            for v in vs: out[k][0].append(p + d2 * (v[0] - L * .35) + s * v[1] + up * (v[2] + lift * L * .3))
            out[k][1].extend(tuple(o + g for g in f) for f in fs)
    for (vs, fs), m in zip(out, mats):
        if vs: mesh(vs, fs, m)


def no_ends(fn, *a):
    """B.tube without its two round ends (they do not come along when the tube is moved afterwards)."""
    before = set(bpy.data.objects); o = fn(*a)
    for b in [b for b in bpy.data.objects if b not in before and b is not o]: bpy.data.objects.remove(b)
    return o


def one_leaf(x, y, z, L, W, m, rot=(0, 0, 0), t=1., rib=None):
    """A big single leaf that lies towards the child: grows along +x, turned by rot (y = the turn in the picture, minus = up)."""
    vs, fs = leaf_rows(L, W, .12, .34); o = mesh([(a, -c, b) for a, b, c in vs], [f[::-1] for f in fs], m); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; so = solid(o, t); o.location = (x, y, z); o.rotation_euler = rot
    if rib: r = no_ends(B.tube, [(L * .04, -.4, 0), (L * .5, -.35 + .03 * L, 0), (L * .9, -.4 + .1 * L, 0)], [.8, .6, .25], rib); r.location = (x, y - t * .5, z); r.rotation_euler = rot
    return o


# ---------------------------------------------------------------- trees (foot at z = 0, 100 units high: the kit moves and sizes them)
LEAF = {'green': ('#25692f', '#348a38', '#4fa53e', '#7cbd48'), 'dark': ('#175538', '#226c42', '#30844c', '#4fa05a'), 'autumn': ('#b1481a', '#d9701f', '#ee9327', '#f9b83c'), 'pink': ('#c8527f', '#e4739c', '#f294b4', '#fbb8cd')}
CROWN = [(-22, 1, 55, 15), (22, 2, 54, 14.6), (-1, -7, 50, 14.5), (-15, -5, 71, 15), (15.5, -3, 72, 14.6), (0, 0, 81.5, 13.4), (0, 4, 64, 20), (3, -9, 64, 11)]


def trunk(h=46, w=1.):
    m = B.mat('#8a5832', .8, second='#6e4022', bump=.7, bump_size=9)
    stalk([(0, 0, -.5), (-1, 0, 12), (.5, 0, 28), (0, 0, h + 6)], [10.5 * w, 7.4 * w, 6.4 * w, 6 * w], m)
    for x, y, r in ((-13, -2, 3.4), (13, -1, 3.4), (-4, -8, 3.6), (6, -7, 3)): B.tube([(x * .35, y * .35, 11), (x * .8, y * .8, 3.4), (x, y, 1.2)], [4.2, r, 1.4], m)
    B.tube([(3, 0, 26), (11, -2, 36), (16, -1, 46)], [4, 3.2, 2.6], m); B.tube([(-3, 0, 30), (-10, -1, 38), (-15, 0, 48)], [3.8, 3, 2.4], m)
    B.ball(-1, -6.6, 21, 2.7, B.mat('#4c2a14', .9), .8, .35, 1.15)


FRUIT = [(-23, 49, 1), (-8, 60, 0), (9, 51, 0), (24, 52, 1), (-6, 77, 0), (14, 73, 0), (-20, 68, 1)]
def tree(kind='green'):
    def f():
        trunk(); P = LEAF[kind]
        for x, y, z, r in CROWN: B.ball(x, y, z, r * .97, B.mat(P[0], .8))
        leaves(CROWN, [dull(B.mat(c, .6, soft=.12)) for c in P], 8.6, seed=3)
    return f


def fruits(m):
    st = B.mat('#5a3418', .7)
    for x, z, s in FRUIT:
        y = -max(math.sqrt((b[3] + 2.4) ** 2 - (x - b[0]) ** 2 - (z - b[2]) ** 2) - b[1] for b in CROWN if (x - b[0]) ** 2 + (z - b[2]) ** 2 < (b[3] + 2.4) ** 2)
        B.lathe([(0, -4.4), (2.6, -4.6), (4.7, -1.6), (4.7, 1.8), (2.6, 4.4), (.8, 3.8), (0, 3)], m, x, y, z); B.tube([(x, y, z + 3), (x + .8, y, z + 7)], .7, st)


TIERS = [(38, 9, 30, 9), (62, 30, 25.5, 8), (82, 52, 20, 7), (99, 72, 13.5, 6)]      # top, foot, radius, number of points
def tier(top, foot, R, n, m, seed, cover=1., out=0., drip=None, thick=3.):
    """One skirt of a fir tree: a cone with drooping points. cover < 1: only the upper part (snow), out: how far it lies over the green."""
    N, K, vs, fs = n * 12, 9, [], []; rnd = random.Random(seed); ph = rnd.uniform(0, 1); amp = [rnd.uniform(.8, 1.15) for _ in range(n)]
    for i in range(N):
        a = 2 * pi * i / N; u = (a / (2 * pi) * n + ph) % n; w = abs(sin(pi * (u % 1))) ** .75 * amp[int(u)]      # 0 between two points, 1 on a point
        end = cover * (1 if drip is None else .74 + .3 * (.5 + .5 * sin(u * 2 * pi * .5 + seed)) + .1 * sin(u * 5.3 + seed * 2))
        for k in range(K):
            t = k / (K - 1) * end; r = R * (t ** (.82 if foot < 60 else 1.02)) * (1 - .16 * (1 - w) * t * t * 1.6) + out * (.5 + .5 * min(1, 3 * t)); z = top + out * .8 - (top - foot) * (t ** 1.12) - 3.2 * w * t ** 3 + 2.2 * (1 - w) * t ** 4
            if drip is not None and k == K - 1: r -= out * .8; z -= .6
            vs.append((r * cos(a), r * sin(a), z))
    for i in range(N):
        j = (i + 1) % N
        for k in range(K - 1): fs.append((i * K + k, i * K + k + 1, j * K + k + 1, j * K + k))
    if drip is None:      # the under side, a little hollow
        c = len(vs); vs.append((0, 0, foot + 5)); fs += [(i * K + K - 1, c, (i + 1) % N * K + K - 1) for i in range(N)]
    o = mesh(vs, fs, m); return o


def pine(snow=False):
    def f():
        stalk([(0, 0, -.5), (0, 0, 9), (0, 0, 24)], [7.6, 6, 5], B.mat('#835230', .8, second='#6a3f22', bump=.6, bump_size=9)); D = '#2f8050'
        for x, y in ((-7, -2), (7, -2), (0, -7)): B.tube([(x * .4, y * .4, 7), (x, y, .6)], [3.4, 1.8], B.mat('#835230', .8, second='#6a3f22', bump=.6, bump_size=9))
        white = dull(B.mat('#a9bbdb', .8, soft=.2, bump=.5, bump_size=9, second='#b9c8e2'), .1)
        for i, (top, foot, R, n) in enumerate(TIERS):
            tier(top, foot, R, n, Z('col', D, .55, .15, (.8, .88, .97, 1.08)[i], bump=.5, bump_size=7), i + 1)
            if snow: tier(top, foot, R, n, white, i + 1, .74, 2.4, True)
        if snow: B.ball(0, 0, 97.6, 3.4, white, 1, 1, .9)
    return f


def frond(a, L, m, droop=.55, y=-2, w=1., pitch=0., lean=0.):
    """A palm leaf: a rib with thick fingers on both sides, seen from the front; a: its direction in the picture."""
    n = 8; vs, fs = [], []; ribs = []
    def P(t): return Vector((L * (t - .1 * t * t), 0, L * (.30 * sin(pi * t * .62) - droop * t ** 2.2)))
    for i in range(n * 2 + 1): ribs.append(P(i / (2 * n)))
    for i in range(n):
        t0, t1 = .1 + i * .9 / n, .1 + (i + .86) * .9 / n; A, C = P(t0), P(t1); h = sin(pi * min(1, .16 + .84 * (i + .5) / n)) ** .8 * L * .36 * w + 1.6
        for s in (-1, 1):
            o = len(vs); tip = (A + C) / 2 + Vector((h * .75, 0, 0)); e = Vector((0, s * h * .72, -h * .52)); vs += [A, C, C * .45 + (tip + e) * .55 + Vector((0, 0, 1.0)), A * .45 + (tip + e) * .55 + Vector((0, 0, 1.0)) - Vector((h * .16, 0, 0)), tip + e]; fs += [(o, o + 1, o + 2, o + 3), (o + 3, o + 2, o + 4)]
    o = mesh(vs, fs, m); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; solid(o, 1.5); r = B.tube([tuple(p) for p in ribs[::4]], [1.7, 1.5, 1.2, .9, .5], B.mat('#5f9c3c', .5)); return o, r


def palm():
    m = B.mat('#b5814a', .75, second='#99683a', bump=.4); d = B.mat('#94623a', .8)
    def T(t): return Vector((-1 + 10.5 * t ** 1.4, 0, 70 * t))
    for i in range(9):
        t = i / 9; p, q = T(t), T((i + 1) / 9); r = 7.4 - 3.2 * t; o = B.lathe([(r * .82, -.6), (r * .9, 0), (r * 1.14, 7.2), (r * 1.1, 8.2), (0, 8.3)], m if i % 2 else d, p.x, 0, p.z, curve=False); o.rotation_euler = (0, math.atan2(q.x - p.x, q.z - p.z), 0); B._bevel(o, .8, 2)
    G = [dull(B.mat(q, .55), .2) for q in ('#1f6b38', '#2f8a3c', '#4fa63f')]
    c = (9.5, 0, 71)
    for az, up, L, k in ((95, 12, 30, 0), (60, 10, 36, 0), (122, 12, 36, 0), (4, -8, 41, 1), (178, -6, 41, 1), (-24, -30, 37, 0), (206, -30, 38, 0), (28, 34, 38, 2), (150, 36, 38, 2), (92, 66, 30, 1), (-48, -16, 35, 2), (228, -14, 35, 1)):
        before = set(bpy.data.objects); frond(0, L, G[k], w=1.0); e = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
        for o in [o for o in bpy.data.objects if o not in before and o is not e and not o.parent]: o.parent = e
        e.location = c; e.rotation_euler = (0, -math.radians(up), math.radians(az)); 
    for x, y, z in ((-5.6, -9, 65), (5.6, -9.4, 64.6), (.4, -11.6, 60.6)): B.ball(c[0] + x - 1, y, z, 4.9, B.mat('#6e4324', .5, coat=.35, second='#8a5a30'), 1, 1, 1.08)


BUSH = [(-34, 1, 15, 15.5), (-11, 0, 29, 19.5), (15, 1, 22, 17.5), (34, 2, 15, 14.5), (-22, -8, 11, 12), (2, -10, 11, 14), (25, -8, 9, 12), (-44, 0, 7, 8), (45, 0, 6.5, 8), (0, 3, 19, 17)]
def bush():
    D = '#5aae50'
    for x, y, z, r in BUSH: B.ball(x, y, z, r * .97, Z('col', D, .8, k=.68))
    leaves(BUSH, [Z('col', D, .5, .12, k) for k in (.76, .92, 1.08, 1.24)], 9, seed=5, floor=4)


BERRY = [(-34, 15), (-18, 36), (3, 21), (18, 34), (35, 20), (-7, 7), (-24, 6), (25, 8)]
def berries():
    for x, z in BERRY:
        y = -max(math.sqrt((r + 2) ** 2 - (x - a) ** 2 - (z - c) ** 2) - b for a, b, c, r in BUSH if (x - a) ** 2 + (z - c) ** 2 < (r + 2) ** 2)
        for i in range(5): a = i * 2 * pi / 5 + x; B.ball(x + cos(a) * 3.1, y - .6, z + sin(a) * 3.1, 2.7, Z('dots', '#f28ab0', .45, .2), 1, .5, 1)
        B.ball(x, y - 1.6, z, 1.9, B.mat('#ffd65a', .5), 1, .6, 1)


def tuft():      # 80 units wide for the 10 of the kit
    for x, y, h, b, k, r in ((-20, 0, 50, -24, .84, 6.5), (18, 0, 52, 24, .8, 6.5), (-8, -4, 70, -9, .98, 7.5), (8, -5, 76, 9, 1.1, 7.5), (24, -7, 34, 22, 1., 5.4), (-26, -7, 32, -20, 1.06, 5.4)):
        o = B.tube([(x * .5, y, -1), (x * .7 + b * .12, y, h * .5), (x * .8 + b, y - 2, h)], [r, r * .8, .5], Z('col', '#4f9a3e', .5, .1, k)); o.scale.y = .55


def flower():      # 100 units high for the 22.5 of the kit; petals: zone col
    g = B.mat('#3f9440', .5, soft=.1); y = B.mat('#ffc93a', .6, bump=.5, bump_size=24)
    B.tube([(0, 0, -1), (3, 0, 30), (0, 0, 70)], [4.2, 3.6, 3.2], g); one_leaf(2, -1, 14, 30, 15, B.mat('#58b048', .45, coat=.2), (0, -.55, 0), 1.6, B.mat('#8acb5c')); one_leaf(1, -1, 8, 25, 13, B.mat('#4aa244', .45, coat=.2), (0, -pi + .62, 0), 1.6, B.mat('#8acb5c')).scale.z = 1
    def head():
        for i in range(6): a = i * pi / 3 + pi / 6; o = B.ball(cos(a) * 15.5, 1, sin(a) * 15.5, 12.6, Z('col', '#f28ab0', .5, .12), 1.02, .42, .86, rot=(0, -a, 0))
        B.ball(0, -4, 0, 10, y, 1, .62, 1)
    B.group(head, 0, -3, 76, rot=(-.12, 0, 0))


def post():      # a picket: 30 wide, 100 high
    B.flat([(-14.5, 0), (-14.5, 83), (0, 100), (14.5, 83), (14.5, 0)], 9, Z('col', '#e0b478', .6, bump=.25, bump_size=5), bevel=2.6)
    for z in (28, 66): B.ball(0, -5, z, 2.3, Z('col', '#e0b478', .4, k=.62), 1, .6, 1)
def rail(): B.box(0, 0, 0, 240, 7, 16, Z('col', '#e0b478', .6, k=.9, bump=.25, bump_size=5), 3)


# ---------------------------------------------------------------- sky
def cloud(): B.blob([(-24, 0, -7, 15), (-6, -1, 6, 20), (17, 0, -1, 16), (33, 0, -13, 11), (-10, -9, -13, 12), (7, -10, -12, 12.5), (22, -7, -16, 10), (-28, -5, -16, 10)], B.mat('#c6d6ef', .9, soft=.3), 1.2, 4)
def scene_cloud():      # twice the size of the kit
    B.blob([(-40, 0, 0, 20), (-10, 0, 10, 29), (26, 0, 5, 24), (52, 0, -7, 15), (-57, 0, -8, 12), (-26, -8, -8, 17), (4, -9, -8, 19), (34, -7, -9, 15), (-46, -5, 4, 10), (12, -12, 6, 13), (43, -9, 0, 10)], dull(Z('col', '#ffffff', .9, soft=.2, k=1.22), 0), 1.4, 3)


def face(x, z, y, s, eyes=True, col='#3a1c10', cheek='#ee6430', gap=10, up=0):
    d = B.mat(col, .2, coat=1); w = B.mat('#ffffff', .3, glow=.6)
    for k in (-1, 1):
        B.ball(x + k * gap * s, y(k * gap * s, 3 * s) - .6, z + 3 * s, 3.9 * s, d, 1, .5, 1.25); B.ball(x + k * gap * s - 1.3 * s, y(k * gap * s, 3 * s) - 2.6 * s, z + 5 * s, 1.25 * s, w, 1, .5, 1)
        B.ball(x + k * gap * 1.75 * s, y(k * gap * 1.75 * s, -4 * s) + .9, z - 4.6 * s, 4.2 * s, B.mat(cheek, .6), 1.15, .4, .8)
    q = [(-7, -4.5), (-4, -8), (0, -9.2), (4, -8), (7, -4.5)]; B.tube([(x + a * s, y(a * s, b * s) - .5, z + b * s) for a, b in q], 1.35 * s, d)


def sun():
    a_, b_ = B.mat('#f29412', .4, coat=.5), B.mat('#ec6d14', .4, coat=.5)
    for i in range(12):
        a = pi / 2 - i * pi / 6; long = i % 2 == 0; R = 47 if long else 41.5; w = 8.6 if long else 6.6; o = B.lathe([(0, -4), (w, -3), (w * .98, 1), (w * .56, 9), (2.1, R - 28.6), (0, R - 27)], a_ if long else b_); o.scale.y = .75; o.location = (cos(a) * 27, 2, sin(a) * 27); o.rotation_euler = (0, pi / 2 - a, 0)
    B.ring(0, -1, 0, 28.6, 2.6, B.mat('#ee8612', .4, coat=.5), rot=(pi / 2, 0, 0)); B.ball(0, 0, 0, 29, B.mat('#f5b21e', .4, coat=.55, soft=.12), 1, .55, 1)
    face(0, 1, lambda x, z: -16 * math.sqrt(max(.05, 1 - (x * x + (z + 1) ** 2) / 841)), 1.05)
def scene_sun(): B.ball(0, 0, 0, 40, B.mat('#f4c23a', .5, coat=.3, soft=.3, glow=.2), 1, .8, 1)


def crescent(R, c0, r, c1, a0, a1, depth, m, n=60, fat=.8):
    """A fat sickle between an outer ring (radius R, middle c0) and an inner one (r, c1), from angle a0 to a1; returns (outer, inner, half thickness) for a place on it."""
    def at(a):
        u = Vector((cos(a), sin(a))); o = Vector(c0) + u * R; q = Vector(c0) - Vector(c1); b = q.dot(u); d = b * b - q.dot(q) + r * r; i = Vector(c0) + u * max(0, -b + math.sqrt(max(0, d))) if d > 0 else o
        if (Vector(c0) - Vector(c1)).length > r: i = Vector(c0) + u * max(0, -b - math.sqrt(max(0, d)))
        w = max(.02, (o - i).length / 2); return o, i, min(depth, w * fat)
    vs, fs, K = [], [], 28
    for k in range(n + 1):
        t = k / n; t = .5 - .5 * cos(pi * t); o, i, d = at(a0 + (a1 - a0) * t); mid = (o + i) / 2; w = (o - i) / 2
        for j in range(K): q = 2 * pi * j / K; e = cos(q); g = sin(q); p = mid + w * (abs(e) ** .9 * (1 if e > 0 else -1)); vs.append((p.x, d * abs(g) ** .9 * (1 if g > 0 else -1), p.y))
    for k in range(n):
        for j in range(K): fs.append((k * K + j, k * K + (j + 1) % K, (k + 1) * K + (j + 1) % K, (k + 1) * K + j))
    fs += [tuple(range(K)), tuple(range(n * K, n * K + K))]; mesh(vs, fs, m); return at


def moon():
    m = B.mat('#e3cb86', .5, coat=.3, soft=.2, second='#dcbf72'); crescent(42, (0, 0), 35, (23, 0), math.radians(57), math.radians(303), 13, m)
    for q in (57, 303): B.ball(cos(math.radians(q)) * 41.6, 0, sin(math.radians(q)) * 41.6, 1., m)      # round tips
    for x, z, r in ((-29.5, 17, 4.6), (-24, -25, 5.6), (-10, 31.5, 3.6), (-3, -34.5, 3.2), (-36.5, -8, 2.8), (-36, 6, 1.8)): B.ball(x, -10.6, z, r, B.mat('#b8964a', .85), 1, .3, 1); B.ball(x + .5, -10.95, z - .5, r * .8, B.mat('#c9aa60', .85), 1, .3, 1)
    ink = B.mat('#5a3416', .4); B.tube([(-25.4, -12.2, 8.4), (-23.4, -12.9, 5.4), (-20, -13.4, 4), (-16.6, -13, 5.2), (-14.4, -12, 8)], 1.45, ink)      # a sleeping eye: one round line, two lashes at its outer end
    for x, z, dx, dz in ((-24.4, 6.6, -3.6, -1.2), (-22.4, 4.6, -2.4, -3.2)): B.tube([(x, -12.8, z), (x + dx, -12.8, z + dz)], [1.1, .6], ink)
    B.tube([(-22.4, -12.6, -9.4), (-20.6, -13, -12), (-17.4, -13, -13.2), (-14.4, -12.2, -12.2), (-12.8, -11.2, -10.4)], 1.45, ink); B.ball(-28.2, -11.2, -2.6, 4.2, B.mat('#ea7a4c', .7), 1.15, .3, .85)
def scene_moon():
    B.ball(0, 0, 0, 40, B.mat('#ddd2ae', .8, second='#d3c596', bump=.2), 1, .8, 1)
    for x, z, r in ((-14, 9, 8), (12, -12, 10.4), (14, 16, 5.2), (-10, -19, 5.2), (-26, -6, 3.4), (2, 28, 3.6)): y = -32 * math.sqrt(1 - (x * x + z * z) / 1600); B.ball(x, y + r * .05, z, r, B.mat('#bfae7c', .9), 1, .2, 1)


# ---------------------------------------------------------------- snow
def snowman():
    s = B.mat('#cbd8ec', .7, soft=.3, bump=.12, bump_size=10); coal = B.mat('#2a2430', .35, coat=.6); red = B.mat('#d8352e', .8, bump=.4, bump_size=22); red2 = B.mat('#f2ead8', .8, bump=.4, bump_size=22); hat = B.mat('#3c3f66', .45, coat=.25); wood = B.mat('#7a4a28', .8, bump=.4)
    B.ball(0, 0, -23, 28, s, 1.03, .95, .84); B.ball(0, -1, 9, 20, s, 1, .95, .92); [B.ball(x, y, -46, q, s, 1, .55, h) for x, y, q, h in ((-13, 2, 19, .26), (12, 3, 20, .24), (0, -4, 20, .2))]
    hatp = lambda: (B.lathe([(0, 0), (19, 0), (21.5, 1), (21.5, 3), (19.5, 4), (14.5, 4), (13.4, 7), (13.8, 21), (13, 23), (0, 23)], hat, curve=False), B.lathe([(14, 4.2), (14.9, 4.6), (14.9, 9.4), (13.9, 9.8)], B.mat('#e2402f', .5, coat=.3), curve=False), B.ball(9, -12.4, 7.2, 2.7, B.mat('#ffd04a', .35, coat=.8), 1, .5, 1))
    B.group(hatp, 0, 0, 22.4, rot=(0, .05, 0))
    for k in (-1, 1): B.ball(k * 7, -18.4, 13.4, 2.7, coal, 1, .6, 1.2); B.ball(k * 7 - .8, -20, 14.6, .8, B.mat('#ffffff', glow=.5))
    for a in (-2, -1, 0, 1, 2): B.ball(a * 3.6, -19.4 + abs(a) * .5, 2.6 + abs(a) ** 1.6 * .9, 1.15, coal)
    B.lathe([(3.4, 0), (3.2, 3), (1.8, 10), (.6, 16), (0, 16.6)], B.mat('#f5822a', .5, coat=.4), 0, -18, 8.4, rot=(pi / 2 + .1, .95, 0))
    B.ring(0, -.5, -6.4, 17, 4.4, red, sx=1.03).scale.z = .85
    B.box(11.6, -25.4, -16.5, 8.4, 4, 19, red, 1.8, rot=(-.2, -.16, 0)); [B.box(11.6 + d * .16, -26.2 - d * .15, -16.5 - d, 8.9, 4.2, 2.4, red2, .8, rot=(-.2, -.16, 0)) for d in (3, 7)]; B.box(5.2, -23.6, -14, 7.6, 3.6, 14, B.mat('#b92a28', .8, bump=.4, bump_size=22), 1.7, rot=(-.2, .2, 0)); B.ball(8.4, -21.4, -6.4, 5.4, red, 1, .8, .9)
    for x in (10.4, 12.9, 15.4): B.tube([(x, -27.4, -25), (x + .5, -28, -29)], .9, red)
    for z in (-19, -30): B.ball(-2, -26.4 + abs(z + 23) * .14, z, 2.7, coal, 1, .6, 1)
    B.tube([(-23, -4, -13), (-34, -6, -5), (-44, -7, 1)], [2, 1.8, 1.3], wood); B.tube([(-38, -6.6, -2), (-42, -7, -5.6)], [1.3, .9], wood); B.tube([(-39, -6.6, -1.6), (-40, -7, 5)], [1.3, .9], wood)
    B.tube([(23, -4, -13), (34, -6, -6), (43, -7, 3)], [2, 1.8, 1.3], wood); B.tube([(37, -6.6, -3), (43, -7, -4)], [1.3, .9], wood); B.tube([(39, -6.6, -1), (38, -7, 6)], [1.3, .9], wood)


# ---------------------------------------------------------------- balloons and boats
def gores(prof, n, mats, puff=.055):
    """A balloon sewn from n strips, every strip a little fat. mats in turn."""
    pts = []
    for i in range(len(prof) - 1):
        p0, p1, p2, p3 = [Vector(prof[max(0, min(len(prof) - 1, i + q))]) for q in (-1, 0, 1, 2)]
        for k in range(6): t = k / 6; pts.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    pts.append(Vector(prof[-1])); out = {}
    for g in range(n):
        m = mats[g % len(mats)]; vs, fs = out.setdefault(m, ([], [])); o = len(vs); S = 9
        for p in pts:
            for s in range(S): a = 2 * pi * (g + .5 + s / (S - 1)) / n - pi / 2 - 2 * pi / n; r = max(.01, p.x) * (1 + puff * (sin(pi * s / (S - 1)) ** .7 - 1)); vs.append((r * cos(a), r * sin(a), p.y))
        for i in range(len(pts) - 1):
            for s in range(S - 1): q = o + i * S + s; fs.append((q, q + 1, q + S + 1, q + S))
    for m, (vs, fs) in out.items(): mesh(vs, fs, m)


def sack(x, y, z):
    """A bag of sand on the side of the basket."""
    m = B.mat('#a5663a', .9, bump=.5, bump_size=16); B.lathe([(0, -5), (2.6, -4.8), (3.6, -2.4), (3, 1), (1.3, 2.8), (1.9, 4.6), (0, 4.4)], m, x, y, z); B.ring(x, y, z + 2.7, 1.5, .55, B.mat('#f0cf8c', .7)); B.tube([(x, y, z + 3.6), (x, y + 1, z + 7.6)], .6, B.mat('#f0cf8c', .7))
def basket():
    w, d = B.mat('#c98a45', .7), B.mat('#9a5e2a', .8)
    B.box(0, 0, -38.4, 21, 18, 14.4, d, 3)
    for r in range(4):
        for i in range(6): B.box(-9 + i * 3.6, -9.2, -33.4 - r * 3.5, 3.9, 2.2 if (i + r) % 2 else 1.2, 3.2, w if (i + r) % 2 else B.mat('#dba158', .7), 1.05)
    B.box(0, 0, -29.4, 26.5, 22, 5, B.mat('#e2a95c', .6, coat=.2), 2.4); B.box(0, 0, -45, 23, 19.5, 2.8, B.mat('#7c4a22', .7), 1.3)
    for k in (-1, 1): sack(k * 12.4, -9.4, -37)
def balloon():
    a, b = silky(Z('col', '#e8503a', .5, .6)), silky(Z('col2', '#ffd15a', .5, .6))
    gores([(10, -15), (16, -8), (28, 5), (35.4, 19), (35.6, 28), (30.5, 40.5), (19, 48.4), (7, 51), (0, 51.2)], 10, [a, b]); B.lathe([(0, 50), (6, 50.4), (5, 52), (0, 52.6)], B.mat('#c98a45', .5))
    B.lathe([(8.6, -20), (9.6, -19.4), (10.6, -14.6), (9.6, -14), (8, -14.6)], B.mat('#b5733a', .6), curve=False); ro = B.mat('#7a4c28', .8)
    for k in (-1, 1):
        for y in (-7, 7): B.tube([(k * 9, y * .8, -17), (k * 11.6, y * 1.2, -29)], .95, ro)
    B.lathe([(2.6, -22), (3.2, -21), (2.6, -18), (0, -17.6)], B.mat('#a8aebc', .3, metal=.7), curve=False); basket()
def toyballoon():
    m = silky(Z('col', '#e8503a', .4, 1.), .24); B.lathe([(0, -13.4), (4, -12.8), (13, -8), (22, 4), (25, 17), (23, 30), (15, 41), (6, 44.8), (0, 45.2)], m); B.lathe([(5.4, -20), (4.6, -18.4), (2, -15.6), (3, -12.6), (4, -12)], m); B.ring(0, 0, -15.4, 2.4, 1.1, m)


def hull(prof, m, x0, x1, n=30, y=1.):
    """A boat: prof(t) → (half width, z of the rim, z of the keel) for t 0…1 from the left end to the right."""
    vs, fs, K = [], [], 12
    for i in range(n + 1):
        t = i / n; x = x0 + (x1 - x0) * t; w, top, low = prof(t)
        for k in range(K + 1): a = pi * k / K; vs.append((x, -cos(a) * w * y, top - (top - low) * sin(a) ** .72))
    for i in range(n):
        for k in range(K): q = i * (K + 1) + k; fs.append((q, q + 1, q + K + 2, q + K + 1))
    return mesh(vs, fs, m)


def boat():
    c = Z('col', '#e0583e', .4, .6, 1.16); w = B.mat('#dcd3c4', .75, bump=.12, bump_size=10); w2 = B.mat('#eeb044', .75, bump=.12, bump_size=10); wood = B.mat('#94602f', .6, coat=.2); deck = B.mat('#d9a35e', .6)
    def pr(t): e = min(1, 1.22 * sin(pi * (.045 + .91 * t)) ** .62); u = abs(2 * t - 1); return 15 * e, -27 + 5 * u ** 2.4, -27 - 19.5 * min(1, 1.25 * (1 - u ** 3.4)) - .2
    hull(pr, c, -44, 45); N = 26
    rim = lambda dz, dy: [(-44 + 89 * i / N, -(pr(i / N)[0] + dy), pr(i / N)[1] + dz) for i in range(N + 1)]
    back = lambda dz, dy: [(-44 + 89 * i / N, (pr(i / N)[0] + dy), pr(i / N)[1] + dz) for i in range(N, -1, -1)]
    B.tube(rim(0, .2) + back(0, .2), 1.9, wood, closed=True); vs = [(x, y, z - 1.2) for x, y, z in rim(0, 0)] + [(x, y, z - 1.2) for x, y, z in back(0, 0)]; mesh(vs, [tuple(range(len(vs)))], deck, False)
    q = [p for p in [(-44 + 89 * i / N, -(pr(i / N)[0] * .985 + .1), pr(i / N)[1] - 5.6 + 1.6 * abs(2 * i / N - 1) ** 2) for i in range(1, N)]]; B.tube(q, 1.7, B.mat('#fff4dd', .5, coat=.3)).scale = (1, 1, 1)
    B.tube([(-3, 0, -30), (-3, 0, 45)], [2.5, 1.7], wood); B.ball(-3, 0, 46.4, 2.5, B.mat('#f3bf45', .35, metal=.5))
    def sail(P, m, belly, stripe=None):
        """P: mast foot, mast top, outer corner; the cloth is blown towards the child."""
        A, T, O = [Vector(p) for p in P]; K = 14; vs, fs = [], []
        for i in range(K + 1):
            u = i / K; L = A.lerp(T, u); e = O.lerp(T, u) + (O - A) * (.20 * sin(pi * u))
            for j in range(K + 1): v = j / K; p = L.lerp(e, v); vs.append((p.x, p.y - belly * sin(pi * v) * (1 - u) ** .5 * (.35 + .65 * sin(pi * min(1, u + .3))), p.z))
        fs = [(i * (K + 1) + j, i * (K + 1) + j + 1, (i + 1) * (K + 1) + j + 1, (i + 1) * (K + 1) + j) for i in range(K) for j in range(K) if stripe is None or not (stripe[0] <= i < stripe[1])]; o = mesh(vs, fs, m); solid(o, 1.3)
        if stripe: solid(mesh(vs, [(i * (K + 1) + j, i * (K + 1) + j + 1, (i + 1) * (K + 1) + j + 1, (i + 1) * (K + 1) + j) for i in range(stripe[0], stripe[1]) for j in range(K)], stripe[2]), 1.4)
    sail([(0, -1, -18), (0, -1, 39), (35, -1, -18)], w, 9, (4, 6, c)); sail([(-6.4, -1, -18), (-6.4, -1, 29), (-31, -1, -18)], w2, 8)
    B.tube([(-3, -1.5, -20.5), (36, -2, -20.5)], [1.6, 1.2], wood); B.flat([(-4.5, 44.6), (-4.5, 35.4), (-12, 37.8), (-20, 36.4), (-16, 40.8), (-20, 45.4)], 2.4, dull(Z('col', '#e0583e', .8, 0, .86), .05), bevel=1, y=-.4)
    for x in (-27, -17, 14, 25): B.ball(x, -pr((x + 44) / 89)[0] * .93, -38.4 + .004 * x * x, 2.5, B.mat('#ffd76a', .3, coat=.6), 1, .5, 1)


def sea():
    """The water in front of the boat: two rows of round waves with foam on their backs."""
    def row(x0, n, w, top, low, y, m, foam):
        P = []; F = []
        for i in range(n):
            for q in range(13): u = q / 12; P.append((x0 + (i + u) * w, top + 4.6 * abs(sin(pi * u)) ** .8))
        L_ = len(P) - 1; ends = lambda x: min(1, min(x - x0, x0 + n * w - x) / 9) ** .5 if min(x - x0, x0 + n * w - x) > 0 else 0
        P = [(x, low + 1.6 + (z - low - 1.6) * ends(x)) for x, z in P]; under = [(x, low + 2.4 * (abs(2 * i / L_ - 1) ** 4)) for i, (x, z) in enumerate(P)][::-1]
        B.flat(P + under[1:-1], 7, m, y=y, bevel=1.4)
        for i in range(n): B.tube([(x0 + (i + u) * w, y - 3.4, P[i * 13 + round(u * 12)][1] - 1.7) for u in ((.3, .5, .7, .86) if 0 < i else (.55, .7, .86))], [.5, 1.3, 1.5, .6][-(4 if i else 3):], foam)
    foam = B.mat('#eef9ff', .5); row(-41, 5, 16.6, -38.5, -46, -16, B.mat('#1b78c0', .5, coat=.2), foam); row(-34, 4, 17, -43, -49, -22, B.mat('#2f9adc', .5, coat=.2), foam)


def moonboat():
    m = B.mat('#a9b0e4', .3, coat=.7, second='#bdbcee', soft=.1); g = B.mat('#efb02e', .3, metal=.35, coat=.5); q = crescent(47.6, (0, 12.4), 54.4, (0, 45.4), pi - .11, 2 * pi + .11, 14, m, fat=1.2)
    A = [pi - .08 + (pi + .16) * i / 14 for i in range(15)]; B.tube([(q(a)[1].x, -q(a)[2] * .62, q(a)[1].y + .4) for a in A], [1.2] + [2.1] * 13 + [1.2], g)
    P = [(q(a), .72) for a in A[3:-3]]; B.tube([(o.x * k + i.x * (1 - k), -d * .82 - .3, o.y * k + i.y * (1 - k)) for (o, i, d), k in P], 1.05, B.mat('#eef0ff', .4))
    for x in (-21, 0, 21): z = -20 + abs(x) * .16; B.ring(x, -14.2, z, 3.5, 1.2, g, rot=(pi / 2, 0, 0)); B.ball(x, -13.6, z, 3.4, B.mat('#ffe9a0', .25, coat=1, glow=.25), 1, .4, 1)
    for k in (-1, 1): B.ball(k * 47, 0, 18.6, 3, g)
    B.tube([(0, 0, -14), (0, 0, 32)], [2.7, 2], B.mat('#9a6636', .6, coat=.2)); B.star(0, -1, 38.6, 11.6, B.mat('#f3b428', .3, coat=.7), 7, .52, bevel=2.6); ro = B.mat('#a87a4a', .7)
    for k in (-1, 1): B.tube([(0, -.5, 30), (k * 22, -.5, 22), (k * 46, -.5, 18.6)], .85, ro); lantern_small(k * 21)
def lantern_small(x):
    r, gl = B.mat('#d8402f', .4, coat=.5), B.mat('#ffd15c', .3, coat=.5, glow=.55)
    B.tube([(x, -.6, 22), (x, -.6, 19)], .8, B.mat('#7a4c28')); B.lathe([(0, 0), (5, 0), (5.4, 1.4), (4, 2.4), (3.9, 2.6), (4.5, 7), (3.9, 11.4)], gl, x, -1, 4.4); B.lathe([(0, 11), (6.4, 11), (6.4, 12.2), (3.4, 14.8), (0, 15.4)], r, x, -1, 4.4, curve=False); B.lathe([(0, -.6), (5.8, -.6), (5.8, 1.4), (4, 1.8)], r, x, -1, 4.4, curve=False)
    for a in range(4): t = a * pi / 2 + pi / 4; B.tube([(x + cos(t) * 4.7, -1 + sin(t) * 4.7, 5.4), (x + cos(t) * 4.7, -1 + sin(t) * 4.7, 15.6)], .7, r)


# ---------------------------------------------------------------- small things
def branch():
    m = B.mat('#7f4f2a', .8, second='#66391c', bump=.8, bump_size=8); B.tube([(-45, 0, -14), (-30, 0, -8), (-14, 0, -4), (4, 0, -4.6), (18, 0, -5), (32, 0, 1), (46, 0, 8.4)], [5.4, 5, 4.7, 4.4, 4, 3.4, 2.8], m); B.tube([(-18, -1, -5), (-11, -2, 4), (-6, -2, 15)], [3.4, 2.7, 2], m); B.tube([(12, -1, -5), (19, -2, -13), (25, -2, -23)], [3.2, 2.6, 1.9], m)
    B.cyl(-46.5, -1, -14.6, 5, 2.4, B.mat('#e8c08a', .7), rot=(0, pi / 2 - .35, .35)); B.ring(-47.6, -1.5, -15, 2.6, .5, B.mat('#b98450'), rot=(0, pi / 2 - .35, .35)); B.ball(6, -4, -4, 2, B.mat('#4c2a14', .9), 1.2, .4, .9)
    G = (B.mat('#3d9440', .4, coat=.35, soft=.1), B.mat('#6cbd48', .4, coat=.35, soft=.1)); rb = (B.mat('#7cc25a'), B.mat('#a9db74'))
    for x, z, a, L, k in ((-6, 14, 1.75, 23, 0), (-5, 12, .55, 23, 1), (-27, -7, 1.95, 21, 1), (25, -22, -.45, 21, 0), (24, -21, -1.75, 20, 1), (33, 2, 1.2, 23, 0), (44, 8, .5, 9, 1), (3, -3, 1.05, 20, 1), (-33, -11, -1.35, 19, 0)): one_leaf(x, -5, z, L, L * .56, G[k], (0, -a, 0), 1.3, rb[k])


def puddle():
    """Lies on the ground, so the camera looks down more (see SHOTS)."""
    P = [(-43, -2), (-37, 17), (-20, 23), (-6, 27), (8, 38), (27, 36), (40, 23), (43, 3), (35, -19), (19, -27), (-2, -23), (-18, -31), (-35, -23)]
    def pool(k, t, m, z, bev, q=P, dx=0, dy=0):
        o = B.flat([(a * k + dx, b * k + dy) for a, b in q], t, m, bevel=bev, curve=True); o.rotation_euler = (0, 0, 0); o.location = (0, 0, z); return o
    wet = [(a * 1.09 + 1.6 * sin(i * 2.4), b * 1.13 + 1.8 * cos(i * 3.1)) for i, (a, b) in enumerate(P)]
    pool(1, 3, dull(B.mat('#7c5232', .9, second='#6a4326', bump=.6, bump_size=9), .1), 0, 1.4, wet); pool(.96, 1.4, B.mat('#124a86', .6), 1.5, .6); pool(.86, 1, B.mat('#1c69b2', .6), 2, .45, dy=-.4); pool(.62, .8, B.mat('#2f8bd0', .6), 2.4, .35, dx=2, dy=2)
    sky = B.mat('#a4dcf6', .6)      # the clouds that look back out of the water
    for x, y, k in ((-20, 6, 1.), (21, 17, .8)):
        for a, b, r in ((-7, 0, 4.2), (0, 1.6, 6), (7, 0, 4.4)): B.cyl(x + a * k * 1.2, y + b * k, 2.7 + a * .01, r * k, .8 + r * .05, sky, bevel=.1).scale.x = 1.35
    for x, y, r in ((-50, -21, 2.6), (-44, -30, 1.7), (50, -17, 2.7), (45, -27, 1.8), (-47, 25, 1.9), (47, 30, 2.3)): B.ball(x, y, .4, r, B.mat('#3b9fe0', .3, coat=.6), 1.25, 1.1, .6)      # drops that jumped out


def fountain(): B.group(fountain_parts, 0, 0, 3.8, (1, 1, .88))
def fountain_parts():
    s = B.mat('#9099b2', .6, bump=.3, bump_size=10, second='#828ba6'); l = B.mat('#b4bbcf', .5, bump=.2); w = B.mat('#1f7cc0', .5)
    B.lathe([(0, -45.5), (40, -45.5), (43, -44), (42, -41.6), (45.4, -38.6), (45.6, -35), (43.6, -33.6), (40, -34), (38.6, -37), (0, -37)], s, curve=False).modifiers.new('b', 'BEVEL').width = 1; B.lathe([(0, -35.4), (39.6, -35.4)], w, curve=False)
    B.ring(0, 0, -34.6, 42.6, 2.4, l)
    for i in range(14): a = 2 * pi * i / 14; B.ball(cos(a) * 43.4, sin(a) * 43.4, -40, 2.2, l, 1, 1, 1.2)
    B.lathe([(11, -36), (11, -33), (7, -29), (4.6, -20), (5, -12), (8, -6), (7, -3)], l); B.ring(0, 0, -18, 4.8, 1.4, s)
    B.lathe([(0, -5), (9, -5), (18, -1), (23.6, 4), (24.6, 6), (22.6, 7), (20, 5), (0, 4)], s, curve=False).modifiers.new('b', 'BEVEL').width = .8; B.ring(0, 0, 6, 23, 1.7, l); B.lathe([(0, 5.4), (21.4, 5.4)], w, curve=False)
    B.lathe([(6, 5), (5, 8), (2.8, 11), (2.6, 18), (4.6, 21), (4, 23.4), (0, 24)], l)


def toadstool():
    c = dull(silky(Z('col', '#e5402e', .5, .3), .36), .2); w = B.mat('#fdf3e0', .6, soft=.12); st = B.mat('#f3e2c2', .65, soft=.2, bump=.15)
    B.lathe([(0, -45.6), (13, -45.4), (16, -41), (14, -33), (10.4, -22), (9, -10), (9.4, 0), (0, 2)], st)
    B.lathe([(39, -5.4), (30, -2.4), (9, 1), (0, 1)], B.mat('#e8cf9f', .8), curve=False)
    for i in range(44): a = 2 * pi * i / 44; B.tube([(cos(a) * 9.4, sin(a) * 9.4, -1), (cos(a) * 37.6, sin(a) * 37.6, -5.6)], .7, B.mat('#f6e4bf', .8), smooth=False) if sin(a) < .2 else None
    B.lathe([(37.6, -7.6), (41.6, -7), (43, -3.6), (41, 6), (34, 18.5), (22, 28), (9, 32), (0, 32.6)], c)
    B.lathe([(9.4, -13), (15.6, -18.6), (16.6, -18), (14.6, -12.6), (9.6, -9.6)], w)
    prof = [(43, -3.6), (41, 6), (34, 18.5), (22, 28), (9, 32), (0, 32.6)]
    def on(x, z):      # a point on the front of the cap, and which way it looks
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            if z0 <= z <= z1: r = r0 + (r1 - r0) * (z - z0) / (z1 - z0); y = -math.sqrt(max(0, r * r - x * x)); n = Vector((x / r * (z1 - z0), y / r * (z1 - z0), r0 - r1)).normalized(); return y, n
    for x, z, r in ((-24, 8.6, 7.4), (1, 17, 8.6), (25, 6.6, 6.8), (-5, 1.4, 4.6), (-14, 25, 4.4), (15, 25.4, 4.6), (11, -.4, 3.2), (-37, .6, 3.6), (38, -.5, 2.8)):
        y, n = on(x, z); o = B.ball(x, y, z, r, w, 1, 1, .3); o.rotation_euler = n.to_track_quat('Z', 'Y').to_euler()
    g = (B.mat('#4a9a3e', .5), B.mat('#68b84a', .5))
    for x, h, b, k in ((-15, 13, -5, 0), (-11, 9, 1, 1), (14, 11, 5, 1), (17.5, 8, 5, 0), (10, 7, 0, 0)): B.tube([(x, -13, -46), (x + b * .3, -13, -46 + h * .5), (x + b, -13.5, -46 + h)], [1.9, 1.5, .3], g[k])


# ---------------------------------------------------------------- the list: name: (function, box, more for render)
T100, SMALL, BIG = (-52, -8, 52, 104), (-54, -54, 54, 58), 3.0
SHOTS = {
    'snowman': (lambda: B.group(snowman, 0, 0, 2.4), SMALL, {}), 'snowpine': (pine(True), T100, dict(px=BIG)), 'pine': (pine(), T100, dict(px=BIG)), 'tree': (tree(), T100, dict(px=BIG)), 'tree~dark': (tree('dark'), T100, dict(px=BIG)), 'tree~autumn': (tree('autumn'), T100, dict(px=BIG)), 'tree~pink': (tree('pink'), T100, dict(px=BIG)),
    'appletree': (None, T100, dict(px=BIG)), 'tree~fruit': (lambda: fruits(Z('fruit', '#e5482f', .3, .9)), T100, dict(px=BIG)), 'palm': (palm, (-56, -8, 66, 108), dict(px=BIG)), 'bush': (bush, (-62, -8, 62, 56), dict(px=BIG)), 'bush~dots': (berries, (-62, -8, 62, 56), dict(px=BIG, outline=.7)),
    'balloon': (balloon, SMALL, {}), 'balloon~basket': (basket, (-30, -52, 30, -20), {}), 'toyballoon': (toyballoon, SMALL, {}), 'boat': (boat, SMALL, {}), 'boat~sea': (sea, SMALL, {}), 'moonboat': (moonboat, SMALL, {}), 'moon': (moon, SMALL, {}), 'sun': (sun, SMALL, {}), 'cloud': (cloud, SMALL, {}), 'branch': (branch, SMALL, {}),
    'puddle': (puddle, (-58, -48, 58, 48), dict(pitch=30)), 'fountain': (fountain, SMALL, dict(pitch=14)), 'toadstool': (lambda: B.group(toadstool, 0, 0, 2), SMALL, dict(pitch=6)),
    'scene~cloud': (scene_cloud, (-76, -30, 76, 50), dict(px=2.4, outline=0)), 'scene~sun': (scene_sun, (-44, -44, 44, 44), dict(px=2, outline=0)), 'scene~moon': (scene_moon, (-44, -44, 44, 44), dict(px=2, outline=0)), 'scene~flower': (flower, (-40, -6, 40, 112), dict(px=2, outline=1)),
    'scene~grass': (tuft, (-56, -8, 56, 84), dict(px=1.1, outline=0)), 'scene~post': (post, (-20, -6, 20, 106), dict(px=1.5, pitch=6)), 'scene~rail': (rail, (-126, -14, 126, 14), dict(px=1.5, pitch=6)),
}


def make(name, folder):
    fn, box, more = SHOTS[name]; more = dict(more); scale = B.PX / 2.6; px = more.pop('px', 2.6) * scale
    if name == 'appletree': fn0 = tree(); fn = lambda: (fn0(), fruits(B.mat('#e0332a', .3, coat=.9)))
    B.render(name, fn, folder, box=box, px=px, **more)
    if name == 'scene~cloud': two_tones(folder, name, .50, .97, '#c9dff0', '#ffffff')
    else: split(folder, name, *{'bush': (.58, 1, '#95dc5c'), 'pine': (.58, 1, '#54a35c'), 'snowpine': (.58, 1, '#54a35c'), 'scene~grass': (.44, .12), 'scene~post': (.74, .5), 'scene~rail': (.74, .5)}.get(name, ()))


if __name__ == '__main__':
    import time
    folder = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(SHOTS)
    for n in names: t = time.time(); make(n, folder); print('done', n, round(time.time() - t, 1), flush=True)
