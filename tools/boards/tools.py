"""Treasures, tools and things of the house for the mini game boards.   python tools/boards/tools.py <folder> [name,...]
A name with a state is its own picture (chest~open); src/ui/art/live/tools.js puts them together and draws flames, clock hands and glints.
Zones: col is the colour the game asks for; lite, pale and deep are made from it in live/tools.js (facets of a gem, second panel of the umbrella)."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import b3d as B
from math import pi, sin, cos, radians as rad
from mathutils import Vector, noise

FACE = (pi / 2, 0, 0)                       # a wheel shape or a ring that looks at the child


# ---------------------------------------------------------------- materials
def gold(c='#ffbf2c'): return B.mat(c, .26, coat=.8, metal=.16)
def gold2(): return B.mat('#ffd968', .3, coat=.6, metal=.1)
def steel(c='#a9b7cc'): return B.mat(c, .28, coat=.5, metal=.45)
def tint(zone, default, rough=.5, glow=0., **k):
    """B.tint, but a middle grey: so there is room above it for the glints (shine_out makes the grey bright again)."""
    m = B.tint(zone, default, rough + glow * 1e-4, **k); I = m.node_tree.nodes['Principled BSDF'].inputs; I['Base Color'].default_value = B.lin('#a2a2a2')
    if glow: I['Emission Color'].default_value = (1, 1, 1, 1); I['Emission Strength'].default_value = glow
    return m
def dark(): return B.mat('#3a2118', .5)


def grain(col, axis='X', k=.3, rough=.55, bump=.35, coat=.15):
    """Painted wood: long soft veins along the axis."""
    m = B.mat(col, rough + len(B._mats) * 1e-6, coat=coat); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); s = [.16, .16, .16]; s['XYZ'.index(axis)] = .014; mp.inputs['Scale'].default_value = s; nt.links.new(co.outputs['Object'], mp.inputs[0])
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.; n.inputs['Detail'].default_value = 3; nt.links.new(mp.outputs[0], n.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .4; r.inputs['From Max'].default_value = .62; nt.links.new(n.outputs['Fac'], r.inputs['Value'])
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = B.lin(B.lighter(col, .1)); x.inputs[7].default_value = B.lin(B.darker(col, k)); nt.links.new(r.outputs[0], x.inputs[0]); nt.links.new(x.outputs[2], b.inputs['Base Color'])
    q = nt.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = 1.; nt.links.new(n.outputs['Fac'], q.inputs['Height']); nt.links.new(q.outputs[0], b.inputs['Normal']); return m


# ---------------------------------------------------------------- shapes
def mesh(vs, fs, m, smooth=True):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in vs], [], fs); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return B._add(me, m, smooth)


def rounded(pts, r, n=6):
    """The corners of a polygon made round."""
    out = []; N = len(pts)
    for i in range(N):
        p = Vector(pts[i]); a = Vector(pts[i - 1]) - p; b = Vector(pts[(i + 1) % N]) - p; q = min(r, a.length / 2.05, b.length / 2.05); A, C = p + a.normalized() * q, p + b.normalized() * q
        for k in range(n + 1): t = k / n; out.append(tuple(A * (1 - t) ** 2 + p * 2 * t * (1 - t) + C * t * t))
    return out


def dense(pts, step=1.5):
    out = []
    for i, p in enumerate(pts):
        a, b = Vector(p), Vector(pts[(i + 1) % len(pts)]); k = max(1, int((b - a).length / step)); out += [tuple(a.lerp(b, j / k)) for j in range(k)]
    return out


def pillow(pts, h, m, x=0, y=0, z=0, mid=(0, 0), p=2.4, q=.55, rot=(0, 0, 0), back=.6, K=16):
    """A puffy shape: the outline (x, z) grows towards the child in the middle, like a cushion. p, q: how full."""
    pts = dense(pts); n = len(pts); vs, fs = [], []
    ss = [cos(pi / 2 * k / K) for k in range(K)]
    for side in (-1, 1):
        o = len(vs)
        for s in ss:
            d = h * (1 - s ** p) ** q * (1 if side < 0 else back)
            for a, b in pts: vs.append((mid[0] + (a - mid[0]) * s, side * d, mid[1] + (b - mid[1]) * s))
        vs.append((mid[0], side * h * (1 if side < 0 else back), mid[1])); c = len(vs) - 1
        for k in range(K - 1):
            for i in range(n): j = (i + 1) % n; fs.append((o + k * n + i, o + k * n + j, o + (k + 1) * n + j, o + (k + 1) * n + i))
        for i in range(n): fs.append((o + (K - 1) * n + i, o + (K - 1) * n + (i + 1) % n, c))
    ob = mesh(vs, fs, m); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.01); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free(); ob.location = (x, y, z); ob.rotation_euler = rot; return ob


def star_pts(r, dip=.5, n=5, turn=0): return [(sin(pi * i / n + turn) * r * (dip if i % 2 else 1), cos(pi * i / n + turn) * r * (dip if i % 2 else 1)) for i in range(2 * n)]


def heart_pts(s):
    """The heart of the kit; s = 10 is about 23 wide."""
    seg = [((0, -9), (-15, 1), (-11, 11), (-5, 10.4)), ((-5, 10.4), (-2, 10), (-.6, 7.6), (0, 6)), ((0, 6), (.6, 7.6), (2, 10), (5, 10.4)), ((5, 10.4), (11, 11), (15, 1), (0, -9))]; out = []
    for a, b, c, d in seg:
        for k in range(14): t = k / 14; u = 1 - t; out.append(tuple(s / 10 * (u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]) for i in (0, 1)))
    return out


def facets(vs, faces, edge=None, er=.6):
    """Flat faces, each with its own material: faces [((i, j, k…), material), …]. edge: a material for thin rounded lines on the edges."""
    by = {}
    for f, m in faces: by.setdefault(m, []).append(f)
    for m, fs in by.items(): mesh(vs, fs, m, False)
    if edge:
        seen = set()
        for f, _ in faces:
            for i in range(len(f)):
                a, b = sorted((f[i], f[(i + 1) % len(f)]))
                if (a, b) not in seen: seen.add((a, b)); B.tube([tuple(vs[a]), tuple(vs[b])], er, edge, smooth=False)


def boulder(pts, m, bevel=1.6):
    """A rock with flat faces: the hull round the points."""
    bm = bmesh.new()
    for p in pts: bm.verts.new(p)
    r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[g for g in r['geom_interior'] if isinstance(g, bmesh.types.BMVert)], context='VERTS'); bmesh.ops.dissolve_limit(bm, angle_limit=.12, verts=bm.verts, edges=bm.edges)
    me = bpy.data.meshes.new('r'); bm.to_mesh(me); bm.free(); o = B._add(me, m, False); return B._bevel(o, bevel, 3, rad(8))


def rocky(seed, n, rx, ry, rz, x=0, y=0, z=0, flat=None):
    R = random.Random(seed); out = []
    for i in range(n):
        a = 2.39996 * i + R.random() * .5; w = 1 - 2 * (i + .5) / n; q = math.sqrt(1 - w * w); k = .9 + R.random() * .14; p = (x + cos(a) * q * rx * k, y + sin(a) * q * ry * k, z + w * rz * k); out.append(p if flat is None else (p[0], p[1], max(flat, p[2])))
    return out


def sheet(fn, nu, nv, m):
    """A surface fn(u, v) -> point, u and v from 0 to 1."""
    vs = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; return mesh(vs, [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)], m)


def disc(x, y, z, r, h, m, bevel=1.4): return B.cyl(x, y, z, r, h, m, bevel=bevel, rot=FACE, n=72)


# ---------------------------------------------------------------- prizes
def medal():
    c, l = tint('col', '#ffc02e', .26, coat=.8), tint('lite', '#ffe9a6', .3, coat=.6); blue, red, w = B.mat('#2f7fdc', .55), B.mat('#ea4334', .55), B.mat('#fff6e4', .55)
    for k, m, y in ((-1, blue, 2), (1, red, -1)):
        a = k * .33; B.box(k * 12.5, y, 28, 16, 3, 40, m, 1, rot=(0, k * .36, 0)); B.box(k * 12.5, y - 1, 28, 4, 2.4, 39.6, w, .6, rot=(0, k * .36, 0))
    B.ring(0, -2, 13, 5.4, 1.9, gold('#f0a624'), rot=FACE)
    B.flat(rounded(star_pts(31, .87, 12), 3.4), 8, c, z=-16, bevel=2.4); B.ring(0, -4.4, -16, 21.5, 2.3, l, rot=FACE); disc(0, -3, -16, 20.4, 5, c); pillow(rounded(star_pts(14.5, .5), 2.4), 5, l, z=-16, y=-5, p=1.6, q=.8)


def trophy():
    g, g2 = gold(), gold2(); wood = grain('#8a4a28', 'X', .35)
    B.lathe([(0, -12), (7, -11.5), (15, -7), (22, 3), (26.5, 17), (28.4, 33), (29.6, 37), (28, 39), (26, 37), (24, 22), (0, 8)], g); B.ring(0, 0, 36.6, 28.4, 2.2, g2)
    B.ring(0, 0, 14, 26.4, 1.5, g2)
    for k in (-1, 1): B.tube([(k * 26, 0, 31), (k * 38, 0, 33), (k * 43, 0, 20), (k * 36, 0, 6), (k * 21, 0, 0)], [3.2, 3.6, 3.8, 3.4, 2.8], g); B.ball(k * 42.6, 0, 27, 4.6, g2)
    B.lathe([(8, -29), (6, -26), (3.8, -20), (5, -13), (7, -11)], g); B.ball(0, 0, -18, 6.4, g2, 1, 1, .62); B.lathe([(0, -31), (15, -31), (15, -28.6), (9, -26.6), (0, -26)], g)
    B.box(0, 0, -34, 36, 30, 7, wood, 1.8); B.box(0, 0, -41, 46, 36, 8, wood, 2); B.box(0, -15.4, -34, 20, 2.4, 5, g2, .8)
    pillow(rounded(star_pts(11.5, .5), 1.8), 4.4, B.mat('#fff3c0', .3, coat=.6), y=-26.6, z=17, p=1.6, q=.8, rot=(-.12, 0, 0))


def star():
    pillow(rounded(star_pts(48, .53), 9), 15, B.mat('#ffb71c', .3, coat=.8, soft=.05), p=2, q=.62, z=-2); pillow(rounded(star_pts(34, .53), 6.5), 6.4, B.mat('#ffdc4e', .28, coat=1), y=-11.4, z=-2, p=1.9, q=.7)


def gift():
    c, l, y = tint('col', '#ee5340', .42, coat=.45), tint('lite', '#ff7d66', .42, coat=.45), B.mat('#ffcb3a', .35, coat=.5)
    def f():
        B.box(0, 0, -20, 62, 50, 44, c, 2.4); B.box(0, 0, 5, 70, 58, 14, l, 2.6)
        B.box(0, -24.6, -20, 14, 4, 44, y, 1); B.box(0, -28, 5, 14, 5, 14.8, y, 1.4); B.box(-30.6, 0, -20, 4, 13, 44, y, 1); B.box(-34, 0, 5, 5, 13, 14.8, y, 1.4)
        B.box(0, 0, 11.6, 14, 58, 3, y, 1.2); B.box(0, 0, 11.6, 70, 13, 3, y, 1.2)
        for k in (-1, 1):
            def loop(k=k):
                P = []
                for i in range(30): t = i / 29; a = pi * 2 * t; r = 25 * sin(a / 2) ** .9; b = -.62 * cos(a / 2) * 1.0 + .46; P.append((k * r * cos(b), r * sin(b) * 1.12))
                sheet(lambda u, v: (P[round(u * 29)][0], (v - .5) * (9 + 8 * sin(pi * u)), P[round(u * 29)][1]), 29, 6, y).modifiers.new('s', 'SOLIDIFY').thickness = 2.4
            B.group(loop, 0, -3, 14)
        for k in (-1, 1): o = B.flat([(0, 0), (k * 9, 3), (k * 19, -7), (k * 13, -9), (k * 13, -14), (k * 4, -6)], 2.6, y, y=-20, z=14, bevel=1, rot=(-1.2, 0, 0))
        B.ball(0, -3, 17, 6.4, y, 1.1, 1, .95)
    B.group(f, 0, 0, 2.4, s=.96, rot=(0, 0, .4))


def key():
    c, l = tint('col', '#ffbe2e', .24, coat=.9), tint('lite', '#ffe08a', .26, coat=.9)
    def f():
        for x, z in ((-36, 0), (-20, 12.4), (-20, -12.4)): B.ring(x, 0, z, 11.4, 4.1, c, rot=FACE)
        B.ball(-24.6, -1, 0, 5.4, l, 1, .9, 1)
        B.tube([(-14, 0, 0), (45, 0, 0)], 4.8, c, smooth=False); B.lathe([(0, -4), (8, -4), (8.6, 0), (8, 4), (0, 4)], l, x=-6, rot=(0, pi / 2, 0)); B.lathe([(0, -2.4), (6.8, -2.4), (6.8, 2.4), (0, 2.4)], l, x=4, rot=(0, pi / 2, 0))
        B.box(26, 0, -10, 8.4, 7, 17, c, 1.8); B.box(40, 0, -9, 8.4, 7, 14, c, 1.8); B.box(33, 0, -7, 7, 6.4, 5, c, 1.6)
    B.group(f, 0, 0, 0, rot=(0, -.6, 0))


def _lock(op):
    c, l, s = tint('col', '#ffbb2c', .27, coat=.8), tint('lite', '#ffdf8a', .3, coat=.7), steel()
    U = [(-18, 0, -4), (-18, 0, 14)] + [(-18 * cos(a), 0, 14 + 18 * sin(a)) for a in [pi * i / 8 for i in range(1, 8)]] + [(18, 0, 14), (18, 0, -4 if not op else -14)]
    B.group(lambda: B.tube(U, 5.6, s), 5 if op else 0, 0, 13 if op else 1, rot=(0, .3 if op else 0, 0))
    B.box(0, 0, -21, 65, 24, 47, c, 7); B.box(0, -10.6, -21, 53, 6, 36, l, 3.4); B.box(0, -12.4, -21, 47, 5.4, 30, c, 2.8)
    for k in (-1, 1): B.lathe([(8.6, 0), (8.8, 3), (6, 4)], l, x=k * 18, z=1.6)
    disc(0, -15.4, -20.6, 12, 2.4, l, .9); B.ball(0, -16.6, -17.6, 5.4, dark(), 1, .3, 1); B.flat([(-2.6, 0), (2.6, 0), (4.4, -12), (-4.4, -12)], 2, dark(), y=-16.8, z=-18, bevel=.6)


def lock(): _lock(False)
def lock_open(): _lock(True)


def _chest(op):
    w1, w2, g, g2 = grain('#b5692e'), grain('#a05a26'), gold('#fbb32c'), gold2()
    def lid():
        n = 7; R, H = 24.5, 25                                    # planks bent over the lid; hinge at y = 24
        for i in range(n): a = pi * (i + .5) / n; B.box(0, cos(a) * (R - 2.6), sin(a) * (H - 2.6), 84, pi * R / n * 1.1, 5.6, w1 if i % 2 else w2, 1.5, rot=(math.atan2(-cos(a) * R, sin(a) * H), 0, 0))
        half = [(cos(pi * i / 20) * (R - 2.4), sin(pi * i / 20) * (H - 2.4)) for i in range(21)]
        for k in (-1, 1): B.group(lambda: B.flat(half, 4, w2, bevel=1), k * 39.6, 0, 0, rot=(0, 0, pi / 2)); 
        for x, q in ((-30, 9), (30, 9)):
            sheet(lambda u, v: (x + (v - .5) * q, cos(pi * u) * (R + 1.1), sin(pi * u) * (H + 1.1)), 24, 2, g).modifiers.new('s', 'SOLIDIFY').thickness = 2.6
            for t in (.3, .5, .72, .9): B.ball(x, cos(pi * t) * (R + 1.8), sin(pi * t) * (H + 1.8), 2, g2)
        for y in (-R, R): B.box(0, y, 1, 88, 4.4, 5, g, 1.4)
        for k in (-1, 1): B.box(k * 42, 0, 1, 4, 2 * R, 5, g, 1.4)
    def body():
        if op:
            for y in (-22, 22): 
                for i, z in enumerate((-39, -27, -15)): B.box(0, y, z, 84, 5, 11.6, w1 if i % 2 else w2, 1.4)
            for k in (-1, 1): B.box(k * 39.6, 0, -27, 5, 46, 36, w2, 1.4)
            B.box(0, 0, -41, 80, 44, 6, w2, 1); top = -8
        else:
            for i, z in enumerate((-39, -27, -15)): B.box(0, 0, z, 84, 48, 11.8, w1 if i % 2 else w2, 1.6)
            top = -8
        for x in (-30, 30):
            B.box(x, -24.4, -26.6, 9, 3, 37, g, 1.1)
            for z in (-38, -21): B.ball(x, -26.2, z, 2, g2)
        for y in (-24, 24): B.box(0, y, top - 1.6, 88, 4.4, 5, g, 1.4); B.box(0, y, -43, 88, 4, 4.6, g, 1.2)
        for k in (-1, 1): B.box(k * 42, 0, top - 1.6, 4, 48, 5, g, 1.4); B.box(k * 42, 0, -43, 4, 48, 4.6, g, 1.2)
        z = -10 if not op else -15
        B.box(0, -26.4, z, 19, 5, 20, g2, 2.6); B.ball(0, -29, z + 2.4, 3.7, dark(), 1, .3, 1); B.flat([(-1.8, 0), (1.8, 0), (2.8, -7), (-2.8, -7)], 1.6, dark(), y=-29, z=z + 2, bevel=.5)
    def f():
        body(); L = B.group(lid, 0, 0, -5.5)
        if op:
            L.location = (0, 24, -7); L.rotation_euler = (-1.92, 0, 0)
            for o in L.children: o.location.y -= 24.5
            coin = gold('#ffc02e'); R = random.Random(5); B.blob([(x, y, -14 + 5 * cos(x / 17), 13) for x in (-28, -14, 0, 14, 28) for y in (-8, 8)], coin, res=2.4)
            for i in range(46): x, y = R.uniform(-34, 34), R.uniform(-17, 15); z = -4.4 + 7 * cos(x / 21) * cos(y / 22) + R.random() * 2; B.cyl(x, y, z, 6.6, 2.4, coin if i % 3 else g2, bevel=.8, rot=(R.uniform(-.9, .5), R.uniform(-.7, .7), 0), n=28)
            for x, y, z, q, m in ((-19, -12, 5, 6, '#ea3b4e'), (15, -14, 4.6, 6.4, '#2f9bea'), (28, -6, 3, 5, '#3cc07a')): boulder([(x + cos(a) * q * w, y + sin(a) * q * w, z + h) for a in [pi / 3 * i for i in range(6)] for w, h in ((1, 0), (.6, q * .6), (.2, -q))], B.mat(m, .12, coat=1), .4)
    B.group(f, 0, 0, 1.6, s=.93, rot=(0, 0, .26))


def chest(): _chest(False)
def chest_open(): _chest(True)


# ---------------------------------------------------------------- stones
def stone(zone, default, dark=.1, light=.68):
    """A tint for stone: every flat face gets its own clear step of light (left and top light, right dark), the bevelled edges are light, small dark grains."""
    m = tint(zone, default, .82, bump=.35, bump_size=9); nt = m.node_tree; b = nt.nodes['Principled BSDF']; N = nt.nodes; L = nt.links
    if N.get('Face'): return m
    g = N.new('ShaderNodeNewGeometry'); g.name = 'Face'; d = N.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = Vector((-.62, -.3, .72)).normalized(); L.new(g.outputs['Normal'], d.inputs[0])
    r = N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = -.3; r.inputs['From Max'].default_value = 1.; r.inputs['To Min'].default_value = dark; r.inputs['To Max'].default_value = light; L.new(d.outputs['Value'], r.inputs['Value'])
    co = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .3; n.inputs['Detail'].default_value = 3; L.new(co.outputs['Object'], n.inputs['Vector']); q = N.new('ShaderNodeMapRange'); q.inputs['From Min'].default_value = .36; q.inputs['From Max'].default_value = .5; q.inputs['To Min'].default_value = .7; L.new(n.outputs['Fac'], q.inputs['Value'])
    k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L.new(r.outputs[0], k.inputs[0]); L.new(q.outputs[0], k.inputs[1]); L.new(k.outputs[0], b.inputs['Base Color']); return m


def crag(pts, z3, er=.75):
    """The hull round the points, its flat faces in three tones by the way they look (lite: to the lamp, deep: to the right and down), a light worn line on the edges of the light faces."""
    bm = bmesh.new()
    for p in pts: bm.verts.new(p)
    r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[g for g in r['geom_interior'] if isinstance(g, bmesh.types.BMVert)], context='VERTS'); bmesh.ops.dissolve_limit(bm, angle_limit=.1, verts=bm.verts, edges=bm.edges); bm.normal_update()
    sun = Vector((-.52, -.34, .78)).normalized(); tone = {}
    for f in bm.faces: q = f.normal.dot(sun); tone[f] = 'lite' if q > .74 else 'col' if q > .22 else 'deep'
    for k in ('lite', 'col', 'deep'):
        fs = [f for f in bm.faces if tone[f] == k]
        if fs: vs = sorted({v for f in fs for v in f.verts}, key=lambda v: v.index); mesh([tuple(v.co) for v in vs], [[vs.index(v) for v in f.verts] for f in fs], z3[k], False)
    for e in bm.edges:
        t = {tone[f] for f in e.link_faces}
        if len(t) > 1 and all(f.normal.y < .1 for f in e.link_faces): B.tube([tuple(v.co) for v in e.verts], er, z3['lite' if 'lite' in t else 'col'], smooth=False)
    bm.free()


def rock():
    B.group(_rock, 0, 0, 3.6, s=.95)


def _rock():
    z3 = {'col': stone('col', '#a3a7bd', .42, .5), 'lite': stone('lite', '#cfd2de', .5, .62), 'deep': stone('deep', '#747890', .34, .5)}
    crag([(-43, 0, -45), (-45, -3, -22), (-39, 3, 4), (-25, 8, 22), (-8, 10, 31), (12, 8, 29), (26, 6, 15), (36, 4, -8), (38, 0, -45), (-28, -20, -6), (-12, -20, 13), (9, -17, 16), (-31, -32, -45), (-22, -35, -20), (3, -36, -10), (17, -24, -8), (10, -42, -45), (-20, 26, -45), (20, 26, -45), (0, 26, 16)], z3)
    crag([(12, -26, -45), (11, -26, -28), (18, -22, -12), (30, -18, -7), (41, -18, -17), (46, -20, -36), (45, -20, -45), (18, -42, -45), (19, -41, -29), (30, -40, -22), (39, -36, -30), (37, -44, -45), (28, 0, -45), (28, -4, -14)], z3)
    crag(rocky(6, 12, 11, 10, 9.6, -33, -40, -39, -45), z3, .5)
    B.tube([(-8, -27.6, 5), (-12, -31, -2.6), (-6, -35.4, -10), (-10, -37.2, -18), (-7.4, -39, -25)], [.5, 1.3, 1.3, 1.1, .4], z3['deep'], smooth=False)


def gem():
    z4 = {k: tint(k, d, .12, glow=.3, coat=1) for k, d in (('col', '#2ea6ee'), ('lite', '#7fd2fa'), ('pale', '#c4edff'), ('deep', '#1672c0'))}
    n = 8; vs = [(cos(2 * pi * (i + .5) / n - pi / 2) * 25, sin(2 * pi * (i + .5) / n - pi / 2) * 25, 32) for i in range(n)] + [(cos(2 * pi * i / n - pi / 2) * 45, sin(2 * pi * i / n - pi / 2) * 45, 8) for i in range(n)] + [(cos(2 * pi * i / n - pi / 2) * 43.4, sin(2 * pi * i / n - pi / 2) * 43.4, 4.4) for i in range(n)] + [(0, 0, -43)]; F = []
    F.append((tuple(range(n)), z4['pale'])); up = ['col', 'deep', 'col', 'col', 'col', 'col', 'col', 'pale']; dn = ['lite', 'col', 'deep', 'col', 'col', 'col', 'lite', 'lite']; pv = ['col', 'deep', 'deep', 'col', 'col', 'col', 'col', 'lite']
    for i in range(n):
        j = (i + 1) % n; F.append(((i, n + i, n + j), z4[up[i]])); F.append(((i - 1 if i else n - 1, i, n + i), z4[dn[i]])); F.append(((n + i, n + j, 2 * n + j, 2 * n + i), z4['pale'])); F.append(((2 * n + i, 2 * n + j, 3 * n), z4[pv[i]]))
    facets(vs, F, None)


def _crystal(x, y, z, r, h, tilt, z3, tip=.34, turn=.35, lean=0):
    n = 6; ang = [2 * pi * i / n + turn for i in range(n)]; vs = [(cos(a) * r * .9, sin(a) * r * .9, 0) for a in ang] + [(cos(a) * r, sin(a) * r, h * (1 - tip) + r * .22 * sin(i * 2.1)) for i, a in enumerate(ang)] + [(r * .12, 0, h)]; F = []
    for i in range(n):
        j = (i + 1) % n; a = ang[i] + pi / n; nx = cos(a); k = 'lite' if nx < -.45 else 'deep' if nx > .5 else 'col'; F.append(((i, j, n + j, n + i), z3[k])); k = 'pale' if nx < -.1 else 'col' if nx > .5 else 'lite'; F.append(((n + i, n + j, 2 * n), z3[k]))
    B.group(lambda: facets(vs, F), x, y, z, rot=(lean, tilt, 0))


def crystals():
    z3 = {k: tint(k, d, .16, glow=.08, coat=1) for k, d in (('col', '#a46cf0'), ('lite', '#cfaeff'), ('pale', '#ecdfff'), ('deep', '#7440c4'))}
    _crystal(1, 0, -42, 14.5, 88, .03, z3); _crystal(-14, 4, -42, 9.5, 66, -.3, z3, turn=.6); _crystal(16, 5, -42, 10, 70, .32, z3, turn=.2)
    _crystal(-20, -9, -42, 8.6, 45, -.55, z3, turn=.2); _crystal(21, -9, -42, 8.4, 44, .58, z3, turn=.5); _crystal(-5, -17, -42, 6.4, 32, -.16, z3, turn=.4); _crystal(10, -17, -42, 5.4, 24, .3, z3, turn=.1)
    m, q = B.mat('#746c8e', .8, bump=.3), B.mat('#877fa2', .8, bump=.3)
    for i, (x, y, rx, rz) in enumerate(((-27, -4, 15, 9), (-9, -14, 14, 8), (9, -15, 14, 8.6), (28, -4, 14, 9), (0, 8, 26, 10))): boulder(rocky(i + 2, 14, rx, rx * .8, rz, x, y, -40, -45), q if i % 2 else m, 1.4)


# ---------------------------------------------------------------- tools
def pickaxe():
    s, s2, wood = steel('#8fa3c0'), steel('#dbe6f4'), grain('#c07a3c', 'Z')
    def f():
        B.tube([(0, 0, -44), (0, 0, -36), (0, 0, 20), (0, 0, 43)], [5.6, 4.8, 4.4, 5], wood)
        for z in (-38, -33.6, -29.2, -24.8): B.ring(0, 0, z, 5, 2.1, B.mat('#c8452e', .6), rot=(.18, 0, 0))
        top = [(-47, 10), (-36, 25), (-20, 35.4), (0, 39), (20, 35.4), (36, 25), (47, 10)]; low = [(33, 17), (17, 23.4), (0, 25), (-17, 23.4), (-33, 17)]
        o = B.flat(top + low, 11, s, bevel=2.6)
        for k in (-1, 1): B.tube([(k * 45.4, 0, 11.4), (k * 38, 0, 21.4), (k * 28, 0, 29), (k * 14, 0, 34)], [1.2, 3, 4, 4.4], s2)
        B.box(0, 0, 32, 17, 17, 21, B.mat('#56637c', .35, coat=.5, metal=.3), 3); B.ball(0, -8.4, 32, 3.4, gold())
    B.group(f, 1, 0, -1, s=.98, rot=(0, .7, 0))


def sledge():
    red, w1, w2 = B.mat('#e8402f', .3, coat=.8), grain('#eba95a', 'Y', .28), grain('#dd9444', 'Y', .28); st = steel('#c3cfe0')
    def f():
        for y in (-19, 19):
            B.tube([(44, y, -40), (20, y, -41), (-22, y, -41), (-38, y, -35), (-49, y, -20), (-49, y, -3), (-40, y, 4), (-33, y, -2)], 3.4, red); B.tube([(45, y, -44), (20, y, -45), (-22, y, -45), (-39, y, -39)], 1.7, st)
            for x in (30, 4, -21): B.tube([(x, y, -40), (x, y * .92, -20)], 2.8, red)
            B.tube([(43, y, -17), (-34, y, -17)], 3, red)
        for i in range(6): B.box(38 - i * 13.6, 0, -11.6, 11.4, 52, 5, w1 if i % 2 else w2, 2)
        for i in range(6):
            for y in (-19, 19): B.ball(38 - i * 13.6, y, -9, 1.7, st)
        B.tube([(-49, -19, -8), (-49, 19, -8)], 3, w2); B.tube([(-49, -14, -8), (-60, -10, -20), (-64, 0, -28), (-60, 9, -20), (-49, 14, -8)], 1.4, B.mat('#fff0cf', .7))
    B.group(f, 4, 0, 7, s=.94, rot=(0, 0, .55))


def ring():
    c, l = tint('col', '#ffc02e', .2, coat=1), tint('lite', '#ffe08c', .22, coat=1)
    def f():
        B.lathe([(23.6, -4.6), (28, -6), (31.4, -3.6), (32.6, 0), (31.4, 3.6), (28, 6), (23.6, 4.6), (22.4, 0), (23.6, -4.6)], c, rot=FACE, n=80); B.flat([(-12, 0), (12, 0), (16, 9), (-16, 9)], 10, c, z=27, bevel=2)
        for x in (-14, 0, 14): B.tube([(x * .62, -6 if x else -8, 29), (x * .9, -8 if x else -12, 38), (x * .86, -7 if x else -11, 43)], [2.4, 2, 1.8], l)
    B.group(f, 0, 0, -13, s=.98, rot=(0, 0, .5))
    n = 8; P = lambda r, z, o: [(cos(2 * pi * (i + o) / n - pi / 2) * r, sin(2 * pi * (i + o) / n - pi / 2) * r, z) for i in range(n)]; vs = P(11, 46, .5) + P(18.5, 37, 0) + [(0, 0, 13)]; M = [B.mat(q, .3, coat=.35) for q in ('#de1f3e', '#f5516a', '#f98a98', '#a80f33')]; F = [(tuple(range(8)), M[2])]
    for i in range(8): j = (i + 1) % 8; F += [((i, 8 + i, 8 + j), M[[1, 3, 0, 0, 0, 0, 2, 2][i]]), (((i - 1) % 8, i, 8 + i), M[[2, 0, 1, 0, 0, 0, 1, 1][i]]), ((8 + i, 8 + j, 16), M[[0, 3, 3, 0, 0, 0, 0, 1][i]])]
    facets(vs, F)


def rope():
    r1, r2 = B.mat('#f3d08a', .75, bump=.2, bump_size=12), B.mat('#dcae62', .75, bump=.2, bump_size=12); wood, red = grain('#b8733a', 'Z'), B.mat('#ea4636', .28, coat=1)
    for k in (-1, 1):
        B.lathe([(0, -45), (8, -45), (8, -40.6), (5.4, -38.6), (4.9, -20), (5.2, 17), (6.4, 19), (6.4, 21.6), (4, 22.6), (0, 23)], wood, x=k * 39); B.ball(k * 39, 0, 28, 7.4, red); B.ring(k * 39, 0, 10, 5.4, 2.5, r2); B.ring(k * 39, 0, 6, 5.4, 2.5, r1)
    def line(t): x = -36 + 72 * t; return Vector((x, -6, 8 - 25 * 4 * t * (1 - t) * .8))
    for s in range(3):
        P = []
        for i in range(97):
            t = i / 96; p, d = line(t), (line(min(1, t + .01)) - line(max(0, t - .01))).normalized(); n = Vector((-d.z, 0, d.x)); a = t * 2 * pi * 6 + s * 2 * pi / 3; P.append(tuple(p + n * cos(a) * 2.3 + Vector((0, 1, 0)) * sin(a) * 2.3))
        B.tube(P, 2.5, r1 if s else r2, smooth=False)
    for k in (-1, 1): B.tube([(k * 39, -6, 8), (k * 41, -8, 0), (k * 40, -8, -9)], [2.4, 2.6, 3.4], r1)


def log():
    B.group(_log, 0, 0, 7)


def _log():
    bark, bark2, cream, rg = grain('#8f5528', 'X', .5, .8, 1., 0), B.mat('#6d3d1c', .85), B.mat('#f2c988', .6), B.mat('#c68a48', .65); L, R = 37, 20.5
    def f():
        def side(u, v): a = 2 * pi * v; x = -L + 2 * L * u; q = R * (1 + .055 * abs(sin(a * 7 + .8 * sin(x * .11))) - .02 + .05 * noise.noise(Vector((x * .05, cos(a) * 1.6, sin(a) * 1.6)))); return (x, cos(a) * q, sin(a) * q)
        sheet(side, 60, 120, bark)
        for k in (-1, 1): B.cyl(k * (L - .4), 0, 0, R * 1.0, 3, cream, bevel=1, rot=(0, pi / 2, 0)); B.ring(k * (L - 1.4 if k > 0 else L - .2), 0, 0, R - (.6 if k > 0 else -.2), 2, bark2, rot=(0, pi / 2, 0))
        for r in (5, 10, 15): B.ring(-L - 1, 0, 0, r, .75, rg, rot=(0, pi / 2, 0))
        B.ball(-L - 1, 0, 0, 1.9, rg)
        B.tube([(12, -2, 17), (15, -3, 27), (19, -4, 33)], [6.6, 5.2, 4.6], bark); B.cyl(19.8, -4.2, 34.6, 4.4, 2, cream, bevel=.6, rot=(0, .5, 0))
        B.lathe([(0, 0), (4.6, 0), (5.4, 1.4), (4, 1.6), (0, .6)], bark2, x=2, y=-20.6, z=2, rot=(pi / 2, 0, 0))
    B.group(f, 2, 0, -13, s=.98, rot=(0, 0, .55))
    lf = B.mat('#5dba48', .4, coat=.5)
    for x, z, r, s in ((23, 19, .5, 1), (17, 21, -.5, .74)): pillow(rounded([(0, 0), (5, 5), (6.4, 11), (0, 21), (-6.4, 11), (-5, 5)], 3), 2.6, lf, x=x, y=-10, z=z, rot=(0, r, 0), mid=(0, 9)).scale = (s, s, s)
    moss, moss2 = B.mat('#7cc142', .9, bump=.7, bump_size=22), B.mat('#5da63a', .9, bump=.7, bump_size=22)
    # a cushion of moss that hangs over the top of the log, two little toadstools on it, grass at its foot
    top = lambda t, a, r: (2 + .853 * t + .52 * sin(a) * (R + 1) * -1, .52 * t - .853 * (R + 1) * sin(a) * 1, -13 + (R + 1) * cos(a), r)
    B.blob([top(-22, .15, 5.5), top(-15, .35, 6), top(-8, .2, 6), top(-14, .75, 5), top(-6, .6, 5), top(-22, .55, 4.4), top(-14, 1.05, 3.6)], moss, res=1.5)
    for t, a, h, q in ((-19, .3, 11, 6.4), (-10, .42, 7.6, 4.8)):
        x, y, z, _ = top(t, a, 0); B.tube([(x, y - 2, z), (x + .6, y - 2.6, z + h)], [q * .36, q * .3], B.mat('#fff0d6', .6)); B.lathe([(q * .3, -.6), (q * .95, -.4), (q, .8), (q * .8, q * .5), (q * .4, q * .78), (0, q * .84)], B.mat('#e8402f', .3, coat=.8), x=x + .6, y=y - 2.6, z=z + h - 1)
        for u, v in ((-.5, .52), (.1, .74), (.52, .42)): B.ball(x + .6 + u * q, y - 2.6 - q * math.sqrt(max(0, .72 - u * u - v * v * .4)), z + h - 1 + v * q * .8, q * .17, B.mat('#fff6e4', .5))
    for x, y, h, r in ((4, -24, 12, -.45), (9, -25, 17, -.12), (14, -25, 14, .25), (19, -24, 10, .6), (30, -8, 11, .1), (35, -7, 14, .45)): B.tube([(x, y, -36), (x + sin(r) * h * .5, y - 1, -36 + h * .6), (x + sin(r) * h * 1.2, y - 2, -36 + h)], [2, 1.7, .5], moss2 if h < 14 else moss)


def target():
    """A round board of straw rope with painted rings: every ring lies a step nearer to the child."""
    paint = lambda q: grain(q, 'X', .07, .5, .5, .4); straw, straw2 = B.mat('#e0a94e', .8, bump=.5, bump_size=20), B.mat('#a8642e', .7)
    disc(0, 1, 0, 41, 9, straw2, 2)
    for k in range(2):                                   # two strands of rope round the edge
        P = [(cos(a) * (41 + 1.5 * cos(a * 30 + k * pi)), -2 + 1.9 * sin(a * 30 + k * pi), sin(a) * (41 + 1.5 * cos(a * 30 + k * pi))) for a in [2 * pi * i / 480 for i in range(480)]]; B.tube(P, 2.1, straw if k else B.mat('#f0c676', .8, bump=.5, bump_size=20), closed=True, smooth=False)
    for r, q, y in ((37.4, '#efe4d2', -1), (29.6, '#e23a2c', -3.4), (21.6, '#efe4d2', -5.8), (14, '#2a7fdc', -8.2), (6.6, '#ffc92e', -10.6)): disc(0, y, 0, r, 7, paint(q), 1.7)


# ---------------------------------------------------------------- costume
def crown():
    g, g2 = gold(), gold2(); n = 5; N = 120
    def wall(u, v):
        a = 2 * pi * u - pi / 2; k = (u * n) % 1; peak = abs(k - .5) * 2; top = 0 + 29 * peak ** 1.25; z = -26 + (26 + top) * v; r = 36 + (z + 26) * .17; return (cos(a) * r, sin(a) * r * .86, z)
    o = sheet(wall, N, 14, g); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 3.4; s.offset = 0; o.modifiers.new('b', 'BEVEL').width = .8
    for i in range(n): a = 2 * pi * i / n - pi / 2; r = 36 + 55 * .17; B.ball(cos(a) * r, sin(a) * r * .86, 32, 5.6, B.mat(('#ea3b4e', '#2f9bea', '#ea3b4e', '#ea3b4e', '#2f9bea')[i], .12, coat=1)); B.ring(cos(a) * r, sin(a) * r * .86, 27.4, 2.6, 1.5, g2)
    def band(z, q): o = B.ring(0, 0, z, 36.6, q, g2); o.scale = (1, .86, 1)
    band(-14, 2.4); band(-31, 3.4); o = B.cyl(0, 0, -23, 36.4, 15, g, bevel=1); o.scale = (1, .86, 1)
    for i, a in enumerate((-60, -30, 0, 30, 60)): a = rad(a); m = B.mat(('#2f9bea', '#ea3b4e')[i % 2] if i != 2 else '#37b978', .12, coat=1); q = 5.4 if i == 2 else 4.2; B.ball(sin(a) * 37, -cos(a) * 37 * .86, -22.6, q, m, 1, 1, 1.1)
    B.blob([(cos(a) * 19, sin(a) * 16, -4, 17) for a in [pi / 3 * i for i in range(6)]] + [(0, 0, 4, 17)], B.mat('#c22348', .8, soft=.1), res=2)


def umbrella():
    c, l, wood = tint('col', '#ee4f3c', .42, coat=.5), tint('lite', '#ffb59f', .42, coat=.5), grain('#9a5a2c', 'Z'); n = 8
    def panel(i):
        def f(u, v):
            a = 2 * pi * (i + u) / n - pi / 2 + pi / n; t = v * pi / 2 * 1.0; m = sin(pi * u); r = 46.5 * sin(t) ** .96 * (1 - .085 * m * (.35 + .65 * v)); z = -5 + 44 * cos(t) ** 1.0 + 7.4 * m * v ** 5; return (cos(a) * r, sin(a) * r * .8, z)
        o = sheet(f, 14, 24, l if i % 2 else c); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 1.4; s.offset = 1
    for i in range(n): panel(i); a = 2 * pi * i / n - pi / 2 + pi / n; B.ball(cos(a) * 46.6, sin(a) * 46.6 * .8, -5, 2.2, gold2())
    B.lathe([(0, 36), (6, 36.4), (4, 40), (2.6, 42), (2.2, 47), (0, 48)], wood)
    B.tube([(0, 0, 10), (0, 0, -20), (0, 0, -34), (2.6, 0, -41), (8.5, 0, -42.6), (13.6, 0, -39), (14.4, 0, -33)], [2.6, 2.6, 3.4, 3.6, 3.6, 3.6, 3.8], wood); B.ring(0, 0, -25, 3.2, 1.5, gold2())


def _curve(x):
    """The height of an open page over the cover, x from the spine: a full arch that falls to the edge."""
    x = abs(x); return 1.6 + 15.4 * sin(min(1, x / 15) * pi / 2) ** .9 * (1 - .66 * max(0, (x - 13) / 29) ** 1.15)


def book():
    c, d, paper, paper2 = tint('col', '#2f86e0', .4, coat=.6), tint('deep', '#1f62ac', .4, coat=.6), B.mat('#ebe3d6', .75), B.mat('#c9b691', .8); ink, red = B.mat('#8d8a86', .8), B.mat('#e6473a', .5)
    def f():
        B.box(-23.4, 0, -1.6, 46, 61, 3, c, 1.2, rot=(0, .06, 0)); B.box(23.4, 0, -1.6, 46, 61, 3, c, 1.2, rot=(0, -.06, 0)); B.box(0, 0, -2.4, 7, 61, 3.4, d, 1.4)
        for k in (-1, 1):
            xs = [i * 1.4 for i in range(31)]; P = [(k * x, _curve(x)) for x in xs] + [(k * 42, .4), (0, .4)]; B.flat(P if k > 0 else P[::-1], 54, paper, bevel=.4)
            for q in (.3, .55, .78): B.tube([(k * x, -27.1, .4 + (_curve(x) - .4) * q) for x in xs[1::4] + [42]], .42, paper2, smooth=False)
            def row(y, a, b, m, r=.95): B.tube([(k * (a + (b - a) * i / 8), y, _curve(a + (b - a) * i / 8) + .25) for i in range(9)], r, m)
            if k < 0:
                row(17, 10, 33, red, 1.7)
                for i, b in enumerate((35, 36, 34, 36, 22)): row(9 - i * 7, 8, b, ink)
            else:
                sheet(lambda u, v: (9 + 26 * u, 2 + 19 * v, _curve(9 + 26 * u) + .35), 12, 1, B.mat('#8fd4f2', .6)); sheet(lambda u, v: (9 + 26 * u, 2 + (4 + 5 * sin(pi * u)) * v, _curve(9 + 26 * u) + .6), 12, 1, B.mat('#63bb4c', .6)); B.ball(27, 15, _curve(27) + .5, 3.1, B.mat('#ffcb35', .5), 1, 1, .2)
                for i, b in enumerate((35, 36, 24)): row(-5 - i * 7, 8, b, ink)
        B.tube([(1.5, 27, 2.6), (1, 5, 2.6), (-1, -22, 2.8), (-2, -29, 1), (-3, -36, -5)], 1.7, red)
    B.group(f, 0, 0, 1, s=(1, 1.14, 1), rot=(rad(43), 0, 0))


def book_closed():
    c, d, paper, g = tint('col', '#2f86e0', .4, coat=.6), tint('deep', '#1f62ac', .4, coat=.6), B.mat('#fff4d8', .7, stripes=('#e6d3a6', .32, 'Y')), gold2()
    def f():
        B.box(2, 0, 0, 56, 15, 74, paper, 1.5)
        for y in (-9, 9): B.box(1.6, y, 0, 62, 3.6, 81, c, 1.6)
        B.box(-29, 0, 0, 7, 21, 81, d, 3)
        for z in (-26, 26): B.box(-29.4, 0, z, 8, 22, 4, g, 1.2)
        for x, z, w, h in ((4, 34, 46, 2), (4, -34, 46, 2), (-19, 0, 2, 70), (27, 0, 2, 70)): B.box(x, -11, z, w, 1.6, h, g, .7)
        B.box(4, -11.2, 16, 32, 2, 14, B.mat('#fff1cc', .6), 1); B.box(4, -12.4, 16, 21, 1, 2.6, B.mat('#8a6a48', .7), .4); pillow(rounded(star_pts(12.5, .5), 2), 4, g, x=4, y=-10.6, z=-12, p=1.6, q=.8)
        B.tube([(14, 0, -36), (15, -1, -43), (13, -2, -47)], 1.8, B.mat('#e6473a', .5))
    B.group(f, 0, 0, 1, s=.98, rot=(0, -.12, .42))


def scroll():
    p, p2, ink, wood = B.mat('#ecd0a0', .75, second='#e2be84'), B.mat('#d8aa66', .75, second='#c8934a'), B.mat('#9a6a34', .8), grain('#a75f2c', 'X')
    edge = lambda z: 1.3 * noise.noise(Vector((z * .11, 3.3, 0))) + .7 * noise.noise(Vector((z * .3, 9.3, 0)))
    o = sheet(lambda u, v: ((u - .5) * 60 + (edge(v * 60) if u < .5 else -edge(v * 60 + 90)) * (abs(u - .5) * 2) ** 8, -3 - 3.4 * sin(pi * v) * 0 - 2.4 * cos(2 * pi * v) * .8, -31 + 62 * v), 24, 40, p); o.modifiers.new('s', 'SOLIDIFY').thickness = 1.6
    for k in (-1, 1):
        z = k * 33.4
        B.lathe([(0, -33), (7.4, -33), (7.8, -31), (7.8, 31), (7.4, 33), (0, 33)], p2, y=-1, z=z, rot=(0, pi / 2, 0), curve=False)
        o = B.cyl(0, -1, z, 8.2, 61, p, bevel=1.4, rot=(0, pi / 2, 0))
        for q in (-1, 1): B.lathe([(0, 0), (5.4, 0), (5.6, 2.6), (3.4, 3.6), (5.2, 6), (5, 9), (2.4, 11), (0, 11.4)], wood, x=q * 32.6, y=-1, z=z, rot=(0, q * pi / 2, 0))
    for i, z in enumerate((17, 7, -3, -13)): B.tube([(x, -6.2 - (0 if abs(z) < 12 else -1.6), z + .5 * sin(x * .5 + i)) for x in range(-20, (5 if i == 3 else 21), 5)], 1.35, ink)
    B.lathe([(0, 0), (6.4, 0), (6.8, 1.4), (5, 2.8), (0, 2.4)], B.mat('#d8362e', .35, coat=.7), x=15.5, y=-4, z=-15, rot=FACE); B.ball(15.5, -6.8, -15, 2.6, B.mat('#f2655a', .35, coat=.7), 1, .4, 1)


def letter():
    a, b, s = B.mat('#dcb98a', .7), B.mat('#ecdcc4', .65), B.mat('#dc342e', .3, coat=.8)
    B.box(0, 1, -2, 89, 7, 61, a, 2.4)
    for k in (-1, 1): B.flat(rounded([(k * 43.6, 27), (k * 43.6, -31), (k * 3, -3)][::k], 3), 2.6, B.mat('#e2c69c', .7), y=-3, bevel=.9)
    B.flat(rounded([(-43, -31.6), (43, -31.6), (5, 2), (-5, 2)], 4), 3, b, y=-4.4, bevel=1.1); B.flat(rounded([(-44, 28.2), (44, 28.2), (5, -9), (-5, -9)], 4), 3.6, b, y=-6.6, bevel=1.3)
    B.lathe([(0, 0), (9.6, 0), (10.8, 1.6), (9.8, 3.6), (7.8, 3.4), (7, 2.6), (0, 2.4)], s, y=-8, z=-7, rot=FACE); pillow(heart_pts(4.9), 2.4, B.mat('#ff8276', .3, coat=.7), y=-10, z=-7)


# ---------------------------------------------------------------- the house
def _lantern(lit):
    c, d, g = tint('col', '#e4473a', .3, coat=.8), tint('deep', '#b62f28', .3, coat=.8), gold2()
    B.cyl(0, 0, -11.5, 17.6, 44.8, B.mat('#ffbe45', .35, coat=.6, glow=.42) if lit else B.mat('#9fb7c6', .12, coat=1), bevel=1)
    B.lathe([(0, -45), (23, -45), (25, -42.6), (24.4, -38), (20.6, -35), (19, -33.6), (0, -33)], c)
    B.ring(0, 0, -33.6, 19.4, 2, g); B.lathe([(0, 9), (23.6, 9), (24.8, 11.4), (23.6, 14), (15, 21), (10, 28), (5.6, 30), (0, 30.4)], c); B.ring(0, 0, 11.4, 23.6, 2.2, d)
    for a in (-122, -58, 58, 122): a = rad(a); B.tube([(cos(a) * 18.6, sin(a) * 18.6, -34), (cos(a) * 18.6, sin(a) * 18.6, 10)], 1.7, d)
    B.ball(0, 0, 31, 4.4, g); B.ring(0, 0, 36, 10.4, 2.1, g, rot=FACE)


def lantern(): _lantern(False)
def lantern_lit(): _lantern(True)


def table():
    """Seen from the front with a lot of room under it (in Fairy Games the runner crawls under it). The far side is a little narrower, as in the old drawing, so the back legs can be seen."""
    c, l, d = [tint(z, q, .6, bump=.16, bump_size=4, coat=.25) for z, q in (('col', '#c98544'), ('lite', '#dfa364'), ('deep', '#95592a'))]; back = .8
    for i in range(5):                                    # five boards from the front to the back
        p = lambda k: -46 + 92 * k / 5; a, b = p(i) + (.5 if i else 0), p(i + 1) - (.5 if i < 4 else 0); B.flat(rounded([(a, -31), (b, -31), (b * back, 31), (a * back, 31)], 1.6), 7, l if i % 2 else c, bevel=1.7, z=13.5, rot=(-pi / 2, 0, 0))
    B.flat([(-44, -29), (44, -29), (35, 29), (-35, 29)], 4, d, z=11.6, rot=(-pi / 2, 0, 0), bevel=1)     # dark in the gaps between the boards
    B.box(0, -25, 5, 72, 4, 9, l, 1.6); B.box(0, 22, 5, 56, 4, 10, d, 1.4)
    for x, y, m, s in ((-37, -24, c, 1), (37, -24, c, 1), (-27, 24, d, .86), (27, 24, d, .86)): B.group(lambda: B.lathe([(0, -43), (4.6, -43), (5.6, -41.4), (5.8, -37), (4.5, -34.4), (5.2, -22), (7, -6), (7, 2), (6, 5), (6, 12)], m), x, y, 0, s=(s, s, 1))


def clock():
    wood, br = grain('#bf7a3c'), gold('#f7b433'); face = B.mat('#eee2cc', .7); ink = B.mat('#4a2c1a', .5)
    disc(0, 2, 0, 43.6, 8, wood, 2.5); B.ring(0, -1.6, 0, 38.6, 5, wood, rot=FACE); B.ring(0, -3.4, 0, 33.6, 1.9, br, rot=FACE); disc(0, -1.6, 0, 33, 2.4, face, .5)
    for i in range(12):
        a = i * pi / 6
        if i % 3: B.ball(sin(a) * 28.4, -3, cos(a) * 28.4, 1.6, ink, 1, .4, 1)
        else:
            t = bpy.data.curves.new('t', 'FONT'); t.body = str(i or 12); t.size = 13.5; t.align_x = 'CENTER'; t.align_y = 'CENTER'; t.extrude = .4; t.bevel_depth = .42; o = bpy.data.objects.new('t', t); bpy.context.scene.collection.objects.link(o); t.materials.append(ink); q = 25.6 if i else 25.4; o.location = (sin(a) * q, -3.2, cos(a) * q); o.rotation_euler = FACE


def heart(): pillow(heart_pts(39), 19, B.mat('#ee3a4c', .26, coat=1, soft=.06), z=2, mid=(0, 4), p=2.2, q=.56)


def flower():
    c, l, st, y = tint('col', '#f77fb0', .5, coat=.25, soft=.1), tint('deep', '#dd5590', .5, soft=.1), B.mat('#4a9c3c', .5, coat=.2), B.mat('#ffc62c', .7, bump=1., bump_size=26)
    B.tube([(0, 2, -45), (2.4, 2, -30), (1.6, 2, -12), (0, 2, 12)], 2.7, st)
    leaf = [(0, 0), (5, 5), (7, 12), (5, 20), (0, 27), (-5, 20), (-7, 12), (-5, 5)]; lf = B.mat('#5cba48', .4, coat=.4)
    pillow(rounded(leaf, 2), 2.4, lf, x=1.6, y=0, z=-34, rot=(0, .95, 0), mid=(0, 13)); pillow(rounded(leaf, 2), 2.4, lf, x=2, y=1, z=-24, rot=(0, -.95, 0), mid=(0, 13)).scale = (.76, .8, .76)
    P = [(0, 0), (7.6, 5), (12, 13), (10.4, 21), (4, 25.4), (0, 24), (-4, 25.4), (-10.4, 21), (-12, 13), (-7.6, 5)]
    for i in range(5):
        a = i * 2 * pi / 5; pillow(rounded(P, 5), 5, c, x=sin(a) * 4, y=-2 - (i % 2) * .8, z=17 + cos(a) * 4, rot=(0, a, 0), mid=(0, 14)); B.ball(sin(a) * 12, -6.2, 17 + cos(a) * 12, 4.6, l, .55, .35, 1.2, rot=(0, a, 0))
    B.ball(0, -6, 17, 9.4, y, 1, .62, 1)


def _speaker(off):
    b, w, k, k2 = B.mat('#2f74e0', .3, coat=.8), B.mat('#ffc62c', .3, coat=.6), B.mat('#2a3f86', .55), B.mat('#5d7fd6', .5)
    def f():
        B.box(-20, 0, 0, 20, 27, 29, b, 7); B.lathe([(12, -13), (13, -8), (18, 1), (28, 10), (32, 14), (30, 15), (0, 6)], b, rot=(0, pi / 2, 0)); B.lathe([(28, 0), (33, .4), (34.4, 3), (32, 5.4), (27, 3.4)], w, x=12, rot=(0, pi / 2, 0)); B.lathe([(28.6, 3.6), (18, -2), (9, -4), (0, -4)], k, x=12, rot=(0, pi / 2, 0))
        for R, x in ((24.4, 13.8), (17.4, 10.6)): B.ring(x, 0, 0, R, 1.5, k2, rot=(0, pi / 2, 0))
        B.ball(8.6, 0, 0, 10.4, w, .75, 1, 1)
    B.group(f, -11, 0, 0, s=(1, 1, 1), rot=(0, 0, -.62))
    if off:
        r = B.mat('#e8392c', .3, coat=.8)
        for q in (-1, 1): B.box(30, -20 - q * .5, 0, 35, 7, 8.4, r, 3, rot=(0, q * pi / 4, 0))
    else:
        o = B.mat('#ff8a2a', .3, coat=.7)
        for R, q in ((13, 3), (24, 3.4)): B.tube([(16 + cos(a) * R, -20, sin(a) * R) for a in [-.85 + 1.7 * i / 10 for i in range(11)]], q, o)


def speaker(): _speaker(False)
def speaker_off(): _speaker(True)


def drop():
    """Water: no mirror of the square lamps, but a long bent light on the left and a small one, like a painter would do it."""
    c, l = tint('col', '#34a4f0', .55), B.mat('#ffffff', .4, glow=.7)
    P = [(0, -45), (12, -43), (25, -34), (31, -18), (29, -4), (20, 12), (9, 28), (3, 39), (0, 45)]; B.lathe(P, c, n=72)
    def at(a, z, out=.3):
        r = next(p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]) for p, q in zip(P[1:], P[2:]) if p[1] <= z <= q[1]) + out; return (sin(a) * r, -cos(a) * r, z)
    B.tube([at(-.74, 16), at(-.78, 8), at(-.8, -1), at(-.8, -10)], [1, 2.5, 3, 2.2], l); B.ball(*at(-.76, -18.5), 2.6, l); B.tube([at(.62, -34), at(.86, -28), at(1.02, -20)], [.6, 1.5, .6], l)


# ---------------------------------------------------------------- photographing
CAM = {'gift': 18, 'chest': 14, 'chest~open': 20, 'gem': 13, 'crystals': 12, 'sledge': 24, 'table': 21, 'target': 0, 'clock': 0, 'crown': 9, 'log': 14, 'trophy': 12, 'rock': 14, 'star': 4, 'heart': 4, 'letter': 6, 'key': 6, 'book': 12, 'book~closed': 16, 'medal': 5, 'pickaxe': 6, 'ring': 14, 'umbrella': 8, 'flower': 5}
SHINE = {'gift': .4, 'table': 0, 'rock': 0, 'gem': .4, 'crystals': .6, 'flower': .5}          # how white the glints of a painted part may be (.85 for the rest)
FULL = {'rock': .8, 'table': .84, 'gem': .8}
ALL = {'medal': medal, 'trophy': trophy, 'star': star, 'gift': gift, 'key': key, 'lock': lock, 'lock~open': lock_open, 'chest': chest, 'chest~open': chest_open, 'rock': rock, 'gem': gem, 'crystals': crystals, 'pickaxe': pickaxe, 'sledge': sledge, 'ring': ring, 'rope': rope, 'log': log, 'target': target, 'crown': crown, 'umbrella': umbrella, 'book': book, 'book~closed': book_closed, 'scroll': scroll, 'letter': letter, 'lantern': lantern, 'lantern~lit': lantern_lit, 'table': table, 'clock': clock, 'heart': heart, 'flower': flower, 'speaker': speaker, 'speaker~off': speaker_off, 'drop': drop}


def shine_out(folder, name, top=.9, most=.85, full=.8):
    """The game multiplies a grey part with its colour, so a white glint would get that colour too. Here the glints go from the grey part to the picture
    that is not painted (at most `most`), and a grey of `full` gets the whole colour: the colour stays full and the shine stays white. The shade is a little warm (else a pale gold looks green)."""
    import json
    import numpy as np
    from PIL import Image
    j = json.load(open(os.path.join(folder, name + '.json'))); p = os.path.join(folder, name + '.png'); A = np.asarray(Image.open(p).convert('RGBA'), float) / 255; al = A[..., 3:]; pre = A[..., :3] * al
    for z in j['zones']:
        f = os.path.join(folder, f'{name}@{z}.png'); Z = np.asarray(Image.open(f).convert('RGBA'), float) / 255; g, a = Z[..., :1], Z[..., 3:]; h = np.clip((g - top) / (1 - top), 0, 1) ** 1.3 * most; n = np.clip(g / full, 0, 1) ** .78; q = a * h
        pre = pre + q; al = al + q; Image.fromarray((np.dstack([n ** .8, n, n ** 1.12, a - q]) * 255).round().astype('uint8'), 'RGBA').save(f)
    al = np.clip(al, 0, 1); Image.fromarray((np.dstack([np.clip(pre / np.maximum(al, 1e-6), 0, 1), al]) * 255).round().astype('uint8'), 'RGBA').save(p)


if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(ALL)
    for n in names: B.render(n, ALL[n], out, pitch=CAM.get(n, 10)); shine_out(out, n, most=SHINE.get(n, .85), full=FULL.get(n, .8))
    if os.environ.get('LOOK'): B.look(out, names, os.environ['LOOK'], cols=int(os.environ.get('COLS', '6')))
