"""The twelve animals of the mini games, as glossy big-eyed toys. Each one is a few pictures (an_dog, an_dog~head, an_dog~leg, …) that src/ui/art/live/animals.js
puts together, so that it can breathe, walk, wag and blink. Everything stands in its place in the box of 100 (feet on z = -45), so all parts are drawn at (0, 0).

  python tools/boards/animals.py <folder> [an_dog,an_dog~head,… or dog,cat for all parts of an animal]

Eyes: one shared picture (an_eye) that the game lays on the head; `spot` prints where a point of a turned head is seen. Colours: zone col (the coat), dark (ears, back
legs: the game gives darker(col)), light, col2.
"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, b3d as B
from mathutils import Vector, Matrix, Euler
pi, sin, cos = math.pi, math.sin, math.cos
PITCH = math.radians(10); T = B.tint; M = B.mat
CREAM = '#ffe9cb'


# ---------------------------------------------------------------- helpers
def bend(P, n=6):
    """A soft curve through the points (x, y, z, r) of a limb: no corners in ears and tails."""
    if len(P) < 3: return P
    P = [tuple(p) for p in P]; out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(n): t = k / n; out.append([.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3) for p, q, r, s in zip(a, b, c, d)])
    out.append(list(P[-1])); lo = min(p[3] for p in P)
    for p in out: p[3] = max(p[3], lo * .8)
    return out


_shapes = {}
def clay(parts, m, voxel=.9, smooth=8):
    """Balls and limbs melted into one soft body. parts: (x, y, z, r[, sx, sy, sz]) is a ball; [(x, y, z, r), (x, y, z, r), …] a limb through these points."""
    key = repr((parts, voxel, smooth))      # the same shape is wanted three times (frame, picture, shine): made once
    if key in _shapes: me = bpy.data.meshes.new('clay'); me.from_pydata(_shapes[key][0], [], _shapes[key][1]); me.update(); return B._add(me, m)
    bm = bmesh.new()
    def one(x, y, z, r, sx=1, sy=1, sz=1): bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=r, matrix=Matrix.Translation((x, y, z)) @ Matrix.Diagonal((sx, sy, sz, 1)))
    for p in parts:
        if isinstance(p, tuple): one(*p); continue
        p = bend(p)
        for a, b in zip(p, p[1:]):
            d = (Vector(a[:3]) - Vector(b[:3])).length; k = 0.
            while k < 1: one(*[u + (v - u) * k for u, v in zip(a, b)]); k += .26 * (a[3] + (b[3] - a[3]) * k) / max(.01, d)
            one(*b)
    me = bpy.data.meshes.new('clay'); bm.to_mesh(me); bm.free(); o = B._add(me, m)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = smooth; bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = e.to_mesh()
    _shapes[key] = ([tuple(v.co) for v in q.vertices], [tuple(p.vertices) for p in q.polygons]); e.to_mesh_clear(); bpy.data.objects.remove(o); return clay(parts, m, voxel, smooth)


def ghost(*obs):
    """Only their shadow is seen: the head over the body."""
    for o in obs:
        o['ghost'] = 1
        for c in o.children: ghost(c)


def on(c, rad, d, lift=0.):
    """A point on an oval ball (middle c, radii rad) in the direction d, and the turn that lays a flat ball on it."""
    d = Vector(d).normalized(); k = 1 / math.sqrt(sum((a / b) ** 2 for a, b in zip(d, rad))); p = Vector(c) + d * (k + lift)
    n = Vector([d[i] * k / rad[i] ** 2 for i in range(3)]).normalized(); return p, n.to_track_quat('Z', 'Y').to_euler()


def patch(c, rad, d, r, m, thick=.22, sx=1, sy=1, lift=0.):
    """A flat round patch on an oval ball: a spot, a cheek."""
    p, e = on(c, rad, d, lift); return B.ball(*p, r, m, sx, sy, thick, rot=e)


def ribbon(c, rad, dirs, w, m, lift=.45):
    """A painted stripe that lies on an oval ball: a soft line through the directions dirs, w: half its width (or a list), round ends."""
    W = w if isinstance(w, (list, tuple)) else [w] * len(dirs); D = [Vector(d).normalized() for d in dirs]; L = bend([(*d, q) for d, q in zip(D, W)], 12) if len(D) > 2 else [[*(D[0].lerp(D[1], i / 12)), W[0] + (W[1] - W[0]) * i / 12] for i in range(13)]
    P = [on(c, rad, p[:3])[0] for p in L]; S = [0.]
    for a, b in zip(P, P[1:]): S.append(S[-1] + (b - a).length)
    vs, fs, k = [], [], 8; n = len(P)
    for i, p in enumerate(P):
        e = min(S[i], S[-1] - S[i]) + .02; q = L[i][3]; q *= math.sqrt(max(.0004, 1 - max(0, 1 - e / q) ** 2)); d = p - Vector(c); up = Vector([d[j] / rad[j] ** 2 for j in range(3)]).normalized(); side = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).cross(up).normalized()
        for j in range(k + 1): u = 2 * j / k - 1; vs.append(tuple(on(c, rad, p + side * q * u - Vector(c))[0] + up * (lift * (1 - u * u) - .3 * u * u)))
    for i in range(n - 1):
        for j in range(k): a = i * (k + 1) + j; fs.append((a, a + k + 1, a + k + 2, a + 1))
    me = bpy.data.meshes.new('ribbon'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m); y = o.modifiers.new('y', 'SOLIDIFY'); y.thickness = .5; y.offset = -1; return o


def feather(P, m, y, flat=.42, voxel=.7, smooth=6):
    """A flat soft feather: a limb through (x, z, r) pressed thin, its middle at depth y."""
    o = clay([[(x, 0, z, r) for x, z, r in P]], m, voxel=voxel, smooth=smooth); o.scale = (1, flat, 1); o.location = (0, y, 0); return o


def spot(label, p, turn=(0, 0, 0), at=(0, 0, 0)):
    """Says where a point of a turned and moved head is seen in the picture: x, y (down) for the game."""
    q = Euler(turn).to_matrix() @ Vector(p) + Vector(at); print('  spot', label, round(q.x, 1), round(-(q.z * cos(PITCH) + q.y * sin(PITCH)), 1))


BLUSH = '#f58a7c'
def nose(x, y, z, r, col='#2c1a16'): B.ball(x, y, z, r, M(col, .18, coat=1), 1.25, .8, .85)


# ---------------------------------------------------------------- the shared eye: a black shining ball with a warm glow low inside
def eye():
    B.ball(0, 0, 0, 20, M('#1d1010', .12, coat=1), .86, .35, 1); g = M('#7a4326', .4, glow=.25); B.ball(0, -3.6, -8.5, 10.5, g, 1, .4, .68)
    w = M('#ffffff', .5, glow=1.); B.ball(6, -8, 8, 5.4, w, 1, .3, 1.1); B.ball(-6.4, -8, -7.5, 2.7, w, 1, .3, 1)
def eye_white(): B.ball(0, 0, 0, 20, M('#fff9ec', .2, coat=.6), 1, .4, 1.05)
def eye_amber(): B.ball(0, 0, 0, 20, M('#f6a21c', .25, coat=.9), 1, .4, 1); B.ring(0, -7, 0, 15.5, 2.4, M('#ffd05a', .4, glow=.15), rot=(pi / 2, 0, 0))


# ---------------------------------------------------------------- dog
DOG = (22, -9, 17); DOG_TURN = (0, 0, .5)
def dog_skull(m): B.group(lambda: clay([(0, 0, 2, 20.5, 1.05, .95, .95), (0, -9, -6, 13, 1.1, 1, .85)], m), *DOG, rot=DOG_TURN)
def dog():
    c = T('col', '#d8904a', .55, coat=.22, bump=.04, bump_size=9)
    clay([[(-17, 0, -11, 14.5), (0, 0, -11.5, 13.5), (13, -1, -7, 15)], [(13, -1, -4, 13), (18, -4, 4, 11)]], c, smooth=10)
    B.ball(17.5, -7, -11, 11.5, M(CREAM, .6), .9, .8, 1.15, rot=(0, 0, .5))
    B.ring(18.5, -4.5, 1.2, 12.4, 2.5, M('#e23b3b', .35, coat=.8), rot=(.1, .42, 0)); B.ball(25, -16.5, -5.8, 3.8, M('#ffc83c', .25, coat=1, metal=.35), 1, .55, 1)
    ghost(B.ball(*DOG, 20, M('#d8904a')))
def dog_head():
    c = T('col', '#d8904a', .55, coat=.22, bump=.04, bump_size=9); d = T('dark', '#b37543', .5, coat=.2)
    def f():
        clay([(0, 0, 2, 20.5, 1.05, .95, .95), (0, -9, -6, 12, 1.15, 1, .85)], c); m = M(CREAM, .55, soft=.05)
        clay([(-5, -17.5, -7, 8.2), (5, -17.5, -7, 8.2), (0, -17, -10, 7), (0, -17, 3, 5, .75, 1, 1.9)], m, smooth=6); nose(0, -26.4, -2.8, 4.3)
        for k in (-1, 1): clay([[(k * 15, 1, 16, 6), (k * 21.5, 0, 10, 7.5), (k * 23.5, -2, 0, 8), (k * 23, -3, -6, 6.6)]], d).scale = (1, 1, 1)
        for k in (-1, 1): B.ball(k * 14.5, -14, -6.5, 3.6, M(BLUSH, .7), 1, .35, .7, rot=(0, 0, k * .7))
    B.group(f, *DOG, rot=DOG_TURN); [spot(n, p, DOG_TURN, DOG) for n, p in (('eye L', (-8.5, -20, 4.5)), ('eye R', (8.5, -20, 4.5)), ('mouth', (0, -25, -10)), ('neck', (0, 6, -14)))]
def dog_mouth():
    def f():
        D = lambda w, h, z: [(-w, z), (-w * .5, z - .9), (0, z - 1.3), (w * .5, z - .9), (w, z), (w * .8, z - h * .55), (w * .4, z - h * .93), (0, z - h), (-w * .4, z - h * .93), (-w * .8, z - h * .55)]
        B.flat(D(6.4, 9.4, -9.6), 3, M('#8a2420', .4), y=-22.6, bevel=1, curve=True, rot=(.12, 0, 0)); B.ball(.2, -24.4, -15.4, 3.9, M('#ff8f8a', .3, coat=.8), 1, .45, .86)
    B.group(f, *DOG, rot=DOG_TURN)
def dog_leg():
    c = T('col', '#d8904a', .5, coat=.2); clay([[(0, 0, -20, 7.4), (0, 0, -32, 6), (0, 0, -38, 6)]], c); clay([(1.5, -1.5, -40.6, 6.2, 1.15, 1.1, .72)], M(CREAM, .55))
    for q in (0, 3.6): B.tube([(3.2 + q - 1.5, -7.6 + q * .3, -39.6), (3.4 + q - 1.5, -8.2 + q * .3, -42.4)], .55, M('#c99a72'))
def dog_tail():
    clay([[(-25, 3, -7, 4.6), (-33, 3, -1, 5), (-38, 3, 8, 5), (-38.5, 3, 15, 3.6)]], T('col', '#d8904a', .5, coat=.25)); clay([[(-38.6, 3, 12.5, 4.7), (-38.4, 3, 18, 2.6)]], M(CREAM, .55), smooth=4)


# ---------------------------------------------------------------- sheep
SHEEP = (27, -13, 9); SHEEP_TURN = (0, 0, .42); WOOL = '#f1e2c8'
def curls(c, rad, n, r, seed=0, keep=lambda p: True):
    """Little balls of wool spread evenly over an oval."""
    out = []
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; a = i * 2.39996 + seed; q = math.sqrt(1 - z * z); p, _ = on(c, rad, (q * cos(a), q * sin(a), z))
        if keep(p): out.append((*p, r * (.9 + .02 * ((i * 37) % 10))))
    return out
def sheep():
    w = M(WOOL, .8, bump=.12, bump_size=14)
    clay([(-2, 0, -4, 20, 1.35, .95, .95)] + curls((-2, 0, -4), (27, 19, 19), 66, 7.6), w, voxel=.7, smooth=1); clay([(-33, 2, -6, 6), (-37, 2, -9, 5), (-34, 1, -11, 4.6)], w, smooth=3)
    ghost(B.ball(*SHEEP, 14, w))
def sheep_head():
    w = M(WOOL, .8, bump=.12, bump_size=14); f_ = M('#6b5563', .5, coat=.3); pk = M('#e9a3a4', .6)
    def f():
        clay([(0, 0, 2, 13.5, 1, .95, 1), (0, -4, -7, 10.5, .95, 1, 1)], f_)
        for k in (-1, 1): B.group(lambda: (B.ball(0, 0, 0, 7.8, f_, 1.25, .5, .72), B.ball(1, -3, -.6, 4.6, pk, 1.3, .35, .62)), k * 18, 0, 3.4, rot=(0, k * .42, k * .1))
        clay([(0, 0, 14, 8.5), (-8, -1, 11.5, 6.8), (8, -1, 11.5, 6.8), (-4, -8, 13.5, 6.2), (4.5, -8.5, 14, 6.4), (0, -4, 18.5, 6.6), (-9, 5, 8, 7), (9, 5, 8, 7)], w, smooth=3)
        for k in (-1, 1): B.ball(k * 2.6, -14.6, -5.6, 1.1, M('#3a2630'), 1, .5, 1.3); B.ball(k * 9, -9.8, -6.6, 2.9, M('#c9737c', .7), 1, .4, .7, rot=(0, 0, k * .8))
    B.group(f, *SHEEP, rot=SHEEP_TURN); [spot(n, p, SHEEP_TURN, SHEEP) for n, p in (('eye L', (-5.4, -13, 1)), ('eye R', (5.4, -13, 1)), ('mouth', (0, -15, -9.5)), ('neck', (0, 5, -8)))]
def sheep_leg():
    B.lathe([(0, -45), (4.4, -45), (5, -43.6), (4.6, -39), (3.6, -37.4)], M('#3a2a34', .3, coat=.7)); clay([[(0, 0, -20, 4.4), (0, 0, -38, 4)]], M('#6b5563', .5, coat=.2))


# ---------------------------------------------------------------- owl
OWL = (0, -3, 11)
def owl():
    c = T('col', '#9a6e42', .55, coat=.2, bump=.05, bump_size=9); e = M('#e3b878', .6); o = M('#f7a52e', .35, coat=.8)
    clay([(0, 0, -17, 26, 1.06, .86, 1), (0, 0, 4, 22, 1.1, .85, .9)], c); C, R = (0, -8.4, -19), (19.5, 16.6, 22); B.ball(*C, 1, M('#f8e3b8', .6), *R)
    for z, n in ((-8.5, 2), (-15, 3), (-21.5, 4), (-28, 3), (-34, 2)):
        for i in range(n):
            x = (i - (n - 1) / 2) * 6.6; q = lambda u, w: (u, C[1] - .3 - R[1] * math.sqrt(max(0, 1 - (u / R[0]) ** 2 - ((w - C[2]) / R[2]) ** 2)), w); B.tube([q(x - 2.7, z + 1.5), q(x, z - 1.7), q(x + 2.7, z + 1.5)], 1.1, e)
    for k in (-1, 1): clay([[(k * 9.5 + q * .7, -7, -39.5, 3), (k * 9.5 + q, -13, -42.2, 3)] for q in (-5, 0, 5)], o, voxel=.6, smooth=3)
    ghost(B.ball(0, -3, 10, 24, c))
def owl_head():
    c = T('col', '#9a6e42', .55, coat=.2, bump=.05, bump_size=9); d = T('dark', '#885d3a', .55, coat=.2); f_ = M('#fff0cb', .55); o = M('#f7a52e', .3, coat=1)
    def f():
        clay([(0, 0, 0, 24, 1.18, .88, .95)] + [[(k * 15, 0, 14, 9), (k * 20, -1, 23, 5.4), (k * 23, -2, 31, 2)] for k in (-1, 1)], c)
        for k in (-1, 1):
            B.ball(k * 12, -15.4, 1, 14, f_, 1, .42, 1, rot=(0, 0, k * .3)); B.ring(k * 12, -16.6, 1, 13, 1.7, M('#e3b878', .6), rot=(pi / 2, 0, k * .3))
        clay([[(0, -20, -2, 4.6), (0, -25, -6, 3.4), (0, -25, -9.6, 1.5)]], o, voxel=.6, smooth=4); clay([[(k * .8, -19.6, 8.4, 2.4), (k * 9, -18, 15.6, 3.4), (k * 18, -11, 22, 3), (k * 22.6, -5, 29, 1)] for k in (-1, 1)], d, voxel=.6, smooth=5)
    B.group(f, *OWL); [spot(n, p, (0, 0, 0), OWL) for n, p in (('eye L', (-12, -22.3, 1)), ('eye R', (12, -22.3, 1)))]
def owl_wing():
    d = T('dark', '#885d3a', .55, coat=.2, bump=.04, bump_size=9); c = T('col', '#9a6e42', .5, coat=.25); clay([[(23.6, -7, -2, 5), (28.4, -8, -11, 7.6), (28, -8, -21, 6.8), (24.6, -9, -31, 3)]], d, smooth=10)
    for y, m, P in ((-13.4, d, [(29.6, -20, 3.4, 26.4, -35, 1.9), (25, -20, 3.2, 21.6, -33, 1.8), (32.6, -17, 3, 31.4, -29.4, 1.8)]), (-15.4, c, [(31, -13.6, 3.6, 30.6, -23.6, 2.6), (26, -13.6, 3.6, 24, -25, 2.6), (21.8, -13, 2.6, 19.4, -22.4, 2)]), (-17, d, [(28.8, -6, 3.8, 28.6, -14.6, 3.2), (23.6, -5.4, 3.6, 22.2, -14.6, 2.9)])):
        for x0, z0, r0, x1, z1, r1 in P: feather([(x0, z0, r0), ((x0 + x1) / 2, (z0 + z1) / 2, max(r0, r1) * 1.12), (x1, z1, r1)], m, y, flat=.5)


# ---------------------------------------------------------------- cat
CAT = (0, -4, 11)
def cat():
    c = T('col', '#f0a850', .55, coat=.22, bump=.04, bump_size=9); w = M('#fff2da', .55)
    clay([(0, 2, -22, 21, 1.02, .9, 1), (0, 0, -6, 15), (-13, -1, -33, 11, 1, 1, .95), (13, -1, -33, 11, 1, 1, .95)], c); B.ball(0, -8, -19, 12.5, w, .92, .82, 1.25)
    clay([[(k * 7.6, -11, -16, 5.6), (k * 7.6, -15, -36, 5.4)] for k in (-1, 1)], c, smooth=5); d = T('dark', '#c58044', .55, coat=.2)
    for k in (-1, 1):
        for z in (-14, -21, -28): ribbon((0, 2, -22), (21.6, 19.1, 21.2), [(k * 22, 1, z + 22), (k * 21, -7, z + 21), (k * 17, -13, z + 19.6)], [1.9, 1.9, .9], d, lift=.7)
    for k in (-1, 1):
        clay([(k * 7.8, -17, -40.4, 6.3, 1.05, 1.1, .72)], w); clay([(k * 21, -7, -41, 6.6, 1.15, 1, .6)], w)
        for q in (-2, 2): B.tube([(k * 7.8 + q, -23.4, -39.6), (k * 7.8 + q, -23.8, -42.4)], .5, M('#cfa88a'))
    ghost(B.ball(*CAT, 21, w))
def cat_head():
    c = T('col', '#f0a850', .55, coat=.22, bump=.04, bump_size=9); d = T('dark', '#c58044', .5, coat=.3); w = M('#fff2da', .55)
    def f():
        clay([(0, 0, 0, 22, 1.16, .92, .93)] + [[(k * 13, 1, 12, 9), (k * 17.4, 1, 21, 5.4), (k * 20, 1, 28.6, 1.8)] for k in (-1, 1)], c, smooth=6)
        for k in (-1, 1): clay([[(k * 14.6, -6.6, 14.5, 4.6), (k * 17.6, -3.6, 20.5, 2.9), (k * 19, -2, 24.6, 1.2)]], M('#f79aa2', .6), voxel=.6, smooth=5)
        clay([(-5, -17.4, -7, 6.6, 1.1, 1, .9), (5, -17.4, -7, 6.6, 1.1, 1, .9), (0, -15.6, -9.6, 4.6)], w, smooth=5); B.ball(0, -23.6, -3, 3.1, M('#f0707e', .2, coat=1), 1.25, .7, .8)
        R = (25.3, 20, 20.3); q = lambda x, z: (x, -R[1] * math.sqrt(max(.01, 1 - (x / R[0]) ** 2 - (z / R[2]) ** 2)), z)
        for x, z0, z1 in ((-8.4, 18.4, 10.4), (0, 19.6, 7.4), (8.4, 18.4, 10.4)): ribbon((0, 0, 0), R, [q(x, z0), q(x * .9, (z0 + z1) / 2), q(x * .72, z1)], [2.3, 2.4, 1.1], d)
        for k in (-1, 1):
            for z in (4.6, -2.4): ribbon((0, 0, 0), R, [q(k * 24.8, z), q(k * 22.4, z * .8 - .3), q(k * 18.6, z * .5 - .6)], [2.2, 2, .9], d)
            B.ball(k * 14.6, -15.4, -6.4, 3.4, M(BLUSH, .7), 1, .35, .7, rot=(0, 0, k * .75))
    B.group(f, *CAT); [spot(n, p, (0, 0, 0), CAT) for n, p in (('eye L', (-10.4, -19, 2)), ('eye R', (10.4, -19, 2)), ('mouth', (0, -24, -8)), ('whisker', (11, -20, -7)), ('neck', (0, 4, -14)))]
def cat_tail():
    c = T('col', '#f0a850', .55, coat=.22); d = T('dark', '#c58044', .5, coat=.3); P = [(12, 6, -37, 5.2), (27, 5, -40, 5.2), (39, 4, -34, 5.2), (43.5, 4, -23, 5.2), (40.5, 4, -12, 5), (37.5, 4, -6, 4)]
    clay([P], c, smooth=10); clay([[(42.4, 4, -28.6, 5.45), (43.5, 4, -24.4, 5.5)]], d, smooth=2); clay([[(43.4, 4, -18.6, 5.4), (42.2, 4, -15, 5.3)]], d, smooth=2); clay([[(39.8, 4, -9.6, 5), (37.5, 4, -5.6, 4.1)]], M('#fff2da', .55), smooth=2)


# ---------------------------------------------------------------- rabbit
RABBIT = (0, -4, 10)
def rabbit():
    c = T('col', '#fbefe0', .6, coat=.15, bump=.05, bump_size=9); w = M('#fffaf0', .7); clay(curls((-23, 7, -29), (4.6, 4.6, 4.6), 14, 4.6), w, smooth=3)
    clay([(0, 2, -21, 21, 1.05, .9, 1), (0, 0, -6, 14), (-15, -3, -30, 11), (15, -3, -30, 11)], c); B.ball(0, -8, -20, 12.6, w, 1, .82, 1.22)
    for k in (-1, 1):
        clay([[(k * 15, -9, -40, 5.6), (k * 13.4, -21, -39.6, 6.4)]], c, smooth=5)
        for q in (-2.2, 2.2): B.tube([(k * 13.4 + q, -27, -38), (k * 13.4 + q, -27.6, -41)], .55, M('#c49a86'))
        clay([[(k * 15.5, -7, -10, 5.4), (k * 12, -17, -17, 4.8), (k * 6.4, -20.5, -18.5, 5)]], c, smooth=5)
    ghost(B.ball(*RABBIT, 20, w))
def rabbit_head():
    c = T('col', '#fbefe0', .6, coat=.15, bump=.05, bump_size=9); w = M('#fffaf0', .6)
    def f():
        clay([(0, 0, 0, 20.5, 1.03, .92, .93), (-10, -4, -6, 12.2), (10, -4, -6, 12.2)], c); clay([(-3.8, -18, -6.4, 5.4, 1.1, 1, .9), (3.8, -18, -6.4, 5.4, 1.1, 1, .9)], w, voxel=.7, smooth=4)
        B.box(0, -19.6, -11.8, 5, 2, 4.4, M('#ffffff', .25, coat=.6), .8); B.box(0, -20.7, -11.8, .45, .5, 4, M('#c49a86'), .1); clay([[(-1.8, -23, -2.6, 1.7), (1.8, -23, -2.6, 1.7), (0, -22.8, -4.4, 1.3)]], M('#ee7389', .2, coat=1), voxel=.4, smooth=3)
        for k in (-1, 1): B.ball(k * 14.6, -14.2, -6.6, 4, M('#ffa3a3', .7), 1, .35, .7, rot=(0, 0, k * .75))
        clay([(-2, -8, 18.4, 4), (2.6, -8.6, 18.8, 4.4), (0, -11, 16.6, 4)], w, voxel=.7, smooth=3)
    B.group(f, *RABBIT); [spot(n, p, (0, 0, 0), RABBIT) for n, p in (('eye L', (-8.8, -18, 1.6)), ('eye R', (8.8, -18, 1.6)), ('mouth', (0, -22, -9)), ('ear', (8, 1, 15)))]
def rabbit_ear():
    clay([[(8, 0, 24, 5.4), (10.4, 0, 36, 7.2), (12.2, 0, 48, 6.4), (13, 0, 55, 3.4)]], T('col', '#fbefe0', .6, coat=.15, bump=.05, bump_size=9)).scale = (1, .8, 1); clay([[(8.8, -4.6, 26, 2.4), (10.6, -5.2, 37, 4), (12, -4.8, 47, 3.2), (12.6, -3.2, 52, 1.4)]], M('#f7a3ae', .6), voxel=.6, smooth=5).scale = (1, .85, 1)


# ---------------------------------------------------------------- frog
FROG = (0, -4, 9)
def frog():
    c = T('col', '#6cbc4a', .42, coat=.45); d = T('dark', '#639f40', .44, coat=.4)
    for k in (-1, 1): clay([[(k * 25, 3, -22, 13.4), (k * 30, 0, -31, 10.6)], [(k * 31, -2, -40, 4.6), (k * 24, -14, -41.6, 4)], [(k * 31, -2, -40, 4.6), (k * 33, -15, -41.6, 4)], [(k * 31, -2, -40, 4.6), (k * 40.6, -10, -41.6, 4)]], d, smooth=5)
    clay([(0, 0, -20, 24, 1.05, .86, 1)], c); B.ball(0, -7, -22, 17, M('#eaf6b4', .4, coat=.6), 1, .9, 1.1)
    for k in (-1, 1): clay([[(k * 19, -8, -12, 6), (k * 15.6, -17, -26, 4.8), (k * 14.6, -20, -39, 4.4)]] + [[(k * 14.6, -20, -40, 3.8), (k * 14.6 + q, -27, -42, 3.1)] for q in (-6, 0, 6)], c, voxel=.7, smooth=4)
    l = T('light', '#83c95f', .42, coat=.4)
    for k in (-1, 1):
        for x, z, r in ((27, -14, 2.7), (32.4, -19.6, 2.1), (27.6, -22.6, 1.8)): B.ball(k * x, -9.4 + (x - 25) * .62 + abs(z + 20) * .12, z, r, l, 1, .4, 1, rot=(0, 0, k * .5))
    ghost(B.ball(*FROG, 22, c, 1.4))
def frog_head():
    c = T('col', '#6cbc4a', .42, coat=.45); l = T('light', '#83c95f', .35, coat=.6)
    def f():
        clay([(0, 0, -1, 21, 1.55, .95, .96)] + [(k * 17, -2, 18, 12.4) for k in (-1, 1)], c, smooth=10)
        for k in (-1, 1): B.ball(k * 25.4, -13, -4.4, 5, M('#ff8f78', .7), 1, .3, .72, rot=(0, 0, k * .62)); B.ball(k * 3, -19.6, 6.4, 1.1, M('#33602a'), 1, .5, .8)
        for x, z, r in ((-6, 14.2, 2.6), (.6, 16.4, 2), (6.6, 13.4, 2.2)): patch((0, 0, -1), (32, 19.6, 19.8), (x, -math.sqrt(1 - (x / 32) ** 2 - ((z + 1) / 19.8) ** 2) * 19.6, z + 1), r, l, .25)
    B.group(f, *FROG); [spot(n, p, (0, 0, 0), FROG) for n, p in (('eye L', (-17, -14, 18.6)), ('eye R', (17, -14, 18.6)), ('mouth', (0, -20, -5)))]


# ---------------------------------------------------------------- snail
SKIN_ = '#f7c98b'
def snail():
    m = M(SKIN_, .3, coat=.9, bump=.05, bump_size=9); clay([[(-45, 0, -43.4, 1.4), (-28, 0, -40, 5.6), (0, 0, -37.6, 8), (20, 0, -36.8, 8.6), (31, -1, -27, 9.8), (34.6, -2, -12, 10.4), (35, -3, 0, 11.6)], (34.8, -3, 3, 11.4, 1.02, 1, .95)], m, smooth=12)
    clay([[(-46, -1, -43.6, 1.2), (-20, -3, -43, 2.4), (24, -5, -43, 2.6), (36, -4, -42.8, 2.2)]], M('#e9a968', .35, coat=.8), voxel=.7)
    for x, z in ((41.6, -20), (40, -27), (33, -32)): B.ball(x - 5, -9.6, z, 1.6, M('#e9a968', .4), 1, .4, 1)
    B.ball(30, -13.4, -5, 3.6, M(BLUSH, .7), 1, .35, .7, rot=(0, 0, -.3)); ghost(B.ball(-8, -4, -6, 26, m, 1, .5, 1))
def snail_shell():
    q = .45; P, W, S, V = [], [], [], []; n = 46; turns = 2.35
    for i in range(n):
        a = -1.05 - i / (n - 1) * turns * 2 * pi; rho = 20.4 * q ** (i / (n - 1) * turns); r = rho * (1 - q) / (1 + q) * 1.13; y = -4 - (20.4 - rho) * .42; P.append((-8 + rho * cos(a), y, -7 + rho * sin(a))); W.append(r); S.append((-8 + rho * cos(a), y - r * .74, -7 + rho * sin(a))); V.append(r * .42)
    B.ball(-8, 0, -7, 24, M('#a9562a', .4, coat=.6), 1, .5, 1); B.tube(P, W, M('#d8743a', .28, coat=1)); B.tube(S, V, M('#ffcf8a', .3, coat=.9)); B.ball(P[-1][0], P[-1][1] - 1, P[-1][2], 4, M('#ffcf8a', .3, coat=.9))
def snail_stalk():
    m = M(SKIN_, .3, coat=.9); clay([[(0, 0, -2, 3.4), (0, 0, 10, 2.5), (0, 0, 19, 2.6)], (0, 0, 22, 5.6)], m, voxel=.6, smooth=6)


# ---------------------------------------------------------------- ladybird: leaning to the child, so that the line between its wings is seen
BUG = (29, -11, -10); BUG_TURN = (0, 0, .6); BLACK = '#33283a'
def ladybird():
    k_ = M(BLACK, .3, coat=.8)
    def f():
        B.lathe([(0, -5), (30, -5), (34.6, -2), (35.6, 4), (33, 19), (24.6, 32), (12, 40), (0, 42.4)], M('#e02a22', .34, coat=.55)).scale = (1, .8, 1); C, R = (0, 0, 2), (35.4, 28.4, 40.6); B.ball(2, 0, -6, 31, k_, 1, .78, .2)
        way = lambda a, tilt: (cos(a), -sin(a) * sin(tilt), sin(a) * cos(tilt))      # along the back (a) and down to the child (tilt): the line between the wings is at .46
        ribbon(C, R, [way(.1 + i * (pi - .2) / 8, .46) for i in range(9)], 1.15, M('#4a1016', .5), lift=.5)
        for a, tilt, r in ((1.12, .92, 6.6), (1.86, .92, 6.6), (2.5, .98, 5.2), (.95, 1.38, 5.2), (1.52, 1.42, 6.2), (2.12, 1.44, 5.4), (1.3, -.02, 6), (1.95, -.02, 6)): patch(C, R, way(a, tilt), r, M('#3a1a22', .5), .16, lift=-.35)
    B.group(f, -9, 0, -22.5, s=.96, rot=(.27, 0, .12))
    B.ball(22, -7, -7, 20, M(BLACK, .5, coat=.2), .8, .85, 1); ghost(B.ball(38, -14, -12, 13, k_))
def ladybird_head():
    k_ = M(BLACK, .25, coat=1)
    def f():
        clay([(0, 0, 0, 17.4, 1, .95, .96)], k_)
        for k in (-1, 1): B.tube([(k * 5, -3, 14), (k * 6.4, -4, 24), (k * 11.6, -6, 30)], [1.7, 1.4, 1.3], k_); B.ball(k * 12, -6, 31, 3.7, k_); B.ball(k * 11.6, -11, -5.6, 3, M('#e2606a', .7), 1, .35, .7, rot=(0, 0, k * .8))
    B.group(f, *BUG, rot=BUG_TURN); [spot(n, p, BUG_TURN, BUG) for n, p in (('eye L', (-6.6, -15.2, 2.4)), ('eye R', (6.6, -15.2, 2.4)), ('mouth', (0, -16.6, -7)), ('neck', (-6, 8, -4)))]
def ladybird_leg(): B.tube([(0, -8, -24), (3, -12, -33), (-1.6, -13, -40.6)], [3, 2.8, 2.6], M(BLACK, .3, coat=.8)); B.ball(.4, -13.6, -41, 3.3, M(BLACK, .3, coat=.8), 1.4, 1, .8)


# ---------------------------------------------------------------- butterfly: the right wing (the game mirrors it) and the body
def inset(P, k): cx, cz = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P); return [(cx + (x - cx) * k - .6, cz + (z - cz) * k) for x, z in P]
def butterfly_wing():
    rim = M('#5c2c2a', .4, coat=.6); c = T('col', '#f29a3a', .32, coat=.9); d = T('dark', '#d9883a', .32, coat=.9); e = T('col2', '#ffd86a', .35, coat=.7); w = M('#fff6e2', .5)
    lo = [(3, -8), (17, -4), (32, -7), (39, -17), (37, -30), (26, -37), (13, -31), (6, -20)]; up = [(2, -4), (6, 14), (18, 31), (34, 39), (46, 35), (49, 21), (41, 5), (24, -4)]
    B.flat(lo, 5, rim, y=3, bevel=2, curve=True); B.flat(inset(lo, .8), 7, d, y=1.4, bevel=2.4, curve=True); B.flat(up, 5, rim, y=0, bevel=2, curve=True); B.flat(inset(up, .82), 7.4, c, y=-1.8, bevel=2.6, curve=True)
    B.ball(31, -6, 22, 8, e, 1, .25, 1); B.ball(17, -5.8, 8.6, 4.8, e, 1, .3, 1); B.ball(25.5, -2.4, -20, 6.2, e, 1, .25, .9)
    for P, y in (([(9, 6), (17, 19), (25, 33)], -4.9), ([(12, -1.4), (27, 4), (43, 10.6)], -4.9), ([(9, -11), (20, -11.4), (35, -12)], -1.5), ([(9, -17), (17, -26), (26, -33)], -1.5)): B.tube([(x, y, z) for x, z in P], [1.2, .95, .7], rim)
    for x, z, r in ((46.4, 29, 1.9), (45, 14.6, 1.5), (39.4, 36.6, 1.6), (36, -26, 1.5), (29, -34, 1.3)): B.ball(x, -2.8 if z > 0 else .4, z, r, w, 1, .5, 1)
def butterfly():
    b = M('#7a4630', .45, coat=.5); y = M('#ffcf5e', .45, coat=.5); clay([[(0, -6, 4, 6), (0, -6, -8, 6.4), (0, -5, -20, 4.6), (0, -4, -29, 2.4)]], b)
    for z, r in ((-6.4, 6.3), (-14, 5.4), (-21, 4.5)): B.ring(0, -5.8, z, r - .9, 1.5, y)
    for k in (-1, 1): B.tube([(k * 3, -8, 22), (k * 6, -8, 31), (k * 14, -8, 35)], [1.4, 1.2, 1.1], b); B.ball(k * 14.6, -8, 35.2, 3.2, y); B.ball(k * 7.6, -19.6, 10.4, 2.5, M(BLUSH, .7), 1, .35, .7, rot=(0, 0, k * .7))
    B.ball(0, -12, 14, 11.4, M('#ffdcae', .45, coat=.4), 1.04, .9, .98); clay([(0, -6, 17, 11), (0, -14, 25, 3.4), (-3.6, -13, 24.4, 2.8), (3.6, -13, 24.4, 2.8)], b, voxel=.6, smooth=4); spot('eye', (4.7, -21.6, 14.6)); spot('mouth', (0, -22, 9.4))


# ---------------------------------------------------------------- dragon
DRAGON = (0, -5, 21)
def dragon():
    c = T('col', '#58b89a', .36, coat=.7, bump=.04, bump_size=9); g = M('#e3a94e', .5); w = M('#fffbee', .3, coat=.6); C, R = (0, -7.5, -23), (16, 16, 20)
    clay([(0, 0, -21, 23, 1, .86, 1.02), (0, 0, -4, 15)], c); B.ball(*C, 1, M('#ffe9a8', .5, coat=.2), *R)
    for z in (-13, -21, -29): q = lambda u: (u, C[1] - .1 - R[1] * math.sqrt(max(0, 1 - (u / R[0]) ** 2 - ((z - C[2]) / R[2]) ** 2)), z - (1 - (u / 14) ** 2) * 1.4); v = 11.6 if z < -15 and z > -27 else 10; B.tube([q(-v), q(-v / 2), q(0), q(v / 2), q(v)], .85, g)
    for k in (-1, 1):
        clay([[(k * 17, -5, -37, 8), (k * 16, -17, -39, 6.4)]], c, smooth=5)
        for q in (-5, 0, 5): B.ball(k * 16 + q, -23, -40.6, 2.2, w, .85, 1.2, 1)
        clay([[(k * 17, -5, -9, 5.8), (k * 15, -15, -17, 5), (k * 8.6, -20.5, -17, 4.7)]], c, smooth=5)
    ghost(B.ball(*DRAGON, 21, c))
def dragon_head():
    c = T('col', '#58b89a', .36, coat=.7, bump=.04, bump_size=9); d = T('dark', '#53a07f', .4, coat=.6); l = T('light', '#8dcfba', .42, coat=.5); h = M('#fff0c0', .35, coat=.8); o = M('#f79a34', .35, coat=.8)
    def f():
        clay([(0, 0, 0, 22, 1.14, .92, .95)], c); clay([(-5.4, -14.6, -9, 9.4), (5.4, -14.6, -9, 9.4), (0, -13.6, -11.4, 8.6)], l)
        for k in (-1, 1):
            clay([[(k * 10.6, 2, 16, 5.8), (k * 13, 2, 24, 4.4), (k * 17.6, 1, 30, 2.8), (k * 23.4, 0, 33, 1)]], h, voxel=.6, smooth=5); E = [(-3, -5.6), (-3, 6), (5, 9), (14.4, 13), (10.6, 6), (16.4, 3), (10.2, -.8), (12, -6.6), (5, -6)]; e = lambda q, x0, z0: [(k * (x0 + (x - x0) * q), z0 + (z - z0) * q) for x, z in E][::k]; B.flat(e(1, 0, 0), 4.6, d, y=1, bevel=1.9, x=k * 24, z=4, curve=False); B.flat(e(.62, 4, 1), 4.4, o, y=-1.6, bevel=1.6, x=k * 24, z=4)
            B.ball(k * 5, -25, -4.6, 1.5, M('#2c5c4c', .5), .8, .5, 1.2); B.ball(k * 19.6, -13.4, -6.4, 4, M(BLUSH, .7), 1, .35, .7, rot=(0, 0, k * .8))
        for y, z, r in ((-6, 19.6, 4.6), (4, 21, 4)): B.cyl(0, y, z + 3, r, 11, o, r2=.8, bevel=.6)
    B.group(f, *DRAGON); [spot(n, p, (0, 0, 0), DRAGON) for n, p in (('eye L', (-11, -19.4, 4.4)), ('eye R', (11, -19.4, 4.4)), ('mouth', (0, -25.4, -11.4)))]
def dragon_wing():
    o = M('#f9ae48', .42, coat=.5); b = M('#e07a26', .35, coat=.7); top = [(0, 0), (12, 18), (24, 25), (36, 25)]
    B.flat([(10, 0), (13, 9), (19, 17), (28, 22), (38, 23.4), (48, 24), (43.6, 19), (42, 13), (45.6, 6), (39.6, 6), (35.6, 2), (36, -6), (30, -3), (25.4, -5), (22, -13), (16, -10)], 4.4, o, y=5, bevel=2)
    B.tube([(10, 3, -4), (20, 2.4, 15), (30, 2.4, 22), (47, 3, 23.6)], [3.4, 3, 2.6, 1.4], b); B.tube([(16, 2.8, 6), (30, 2.8, 8), (44, 3, 6)], [2, 1.7, 1], b); B.tube([(14, 2.8, 0), (26, 2.8, 0), (35, 3, -5)], [2, 1.7, 1], b); B.ball(27, 1.6, 21.6, 3.2, M('#fff0c0', .3, coat=.8), .8, .8, 1.3)
def dragon_tail():
    clay([[(-10, 8, -34, 9), (-26, 8, -36, 7), (-37, 8, -29, 5.4), (-41, 8, -18, 4), (-39.6, 8, -11, 3)]], T('col', '#58b89a', .36, coat=.7), smooth=10); B.flat([(-40, -15), (-47, -9), (-40, 9), (-31.6, -7)], 6, M('#f79a34', .35, coat=.8), y=7, bevel=2.4)
    for x, z in ((-32, -26), (-22, -28.4)): B.cyl(x, 6, z + 1, 3.2, 7, M('#f79a34', .35, coat=.8), r2=.6, bevel=.5, rot=(0, -.35, 0))


# ---------------------------------------------------------------- fish
# The body is drawn along x: how high it is (half) at each x; it is .7 times as thick.
FISH = [(-29, 4.4), (-22, 7.6), (-12, 15.6), (0, 22.4), (12, 25), (24, 23.6), (34, 18), (41, 11), (45, 5.4), (46.4, .6)]
def tall(x):
    for i in range(len(FISH) - 1):
        (x0, a), (x1, b) = FISH[i], FISH[i + 1]
        if x <= x1: p, q = FISH[max(0, i - 1)], FISH[min(len(FISH) - 1, i + 2)]; t = max(0, (x - x0) / (x1 - x0)); u = (b - p[1]) / (x1 - p[0]) * (x1 - x0); v = (q[1] - a) / (q[0] - x0) * (x1 - x0); return max(.4, (2 * t ** 3 - 3 * t * t + 1) * a + (t ** 3 - 2 * t * t + t) * u + (3 * t * t - 2 * t ** 3) * b + (t ** 3 - t * t) * v)
    return .4
def side(x, z, lift=0.): h = tall(x); return (x, -(.7 * h * math.sqrt(max(0, 1 - (z / h) ** 2)) + lift), z)
def skin(m, x0, x1, lo, hi, lift, n=70, k=24):
    """A coat of paint on the side of the fish, from x0 to x1, between the heights lo(x) and hi(x)."""
    vs, fs = [], []
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n; h = tall(x); a, b = [max(-h, min(h, f(x))) for f in (lo, hi)]
        for j in range(k + 1): t = -math.asin(max(-1, min(1, a / h))) + (math.asin(max(-1, min(1, a / h))) - math.asin(max(-1, min(1, b / h)))) * j / k; q = 1 + lift / h * (1 if 0 < j < k or a <= -h else -.5); vs.append((x, -.7 * h * cos(t) * q, -h * sin(t) * q))
    for i in range(n):
        for j in range(k): q = i * (k + 1) + j; fs.append((q, q + k + 1, q + k + 2, q + 1))
    me = bpy.data.meshes.new('skin'); me.from_pydata(vs, [], fs); me.update(); return B._add(me, m)


def fish():
    c = T('col', '#4a9ad8', .32, coat=.7); d = T('dark', '#4880a9', .45, coat=.4); e = T('col2', '#ffd86a', .42, coat=.5); e2 = T('dark2', '#d9ab57', .5)
    vs, fs, n, k = [], [], 60, 48
    for i in range(n + 1): x = -29 + 75.4 * i / n; h = tall(x); vs += [(x, .7 * h * cos(2 * pi * j / k), h * sin(2 * pi * j / k)) for j in range(k)]
    for i in range(n): fs += [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for j in range(k)]
    me = bpy.data.meshes.new('fish'); me.from_pydata(vs, [], fs); me.update(); B._add(me, c)
    B.flat([(-9, 14), (-9, 27), (-4, 35), (5, 38), (15, 36.4), (24, 31), (27, 18)], 5, e, bevel=2.2, curve=True); B.flat([(-4, -17), (-6, -28), (-3, -35), (6, -35), (13, -31), (15, -18)], 5, e, bevel=2.2, curve=True)
    for P in ([(-3, 21), (-4, 33)], [(5, 23), (5, 35)], [(13, 24), (14.6, 33.6)], [(1, -22), (-1, -32)], [(8, -23), (7, -32)]): B.tube([(P[0][0], -2.4, P[0][1]), ((P[0][0] + P[1][0]) / 2 + .4, -2.5, (P[0][1] + P[1][1]) / 2), (P[1][0], -2.4, P[1][1])], [.9, .9, .5], e2)
    edge = lambda x: -5.6 + 2.2 * sin((x + 8) * .115) + max(0, x - 34) * .34
    skin(T('light', '#b7d7ef', .36, coat=.6), -27, 45.4, lambda x: -99, edge, .4)
    for i, x in enumerate((-15.4, -8, -.6, 6.8)):      # scales, round to the tail
        for z in range(-2, 3):
            z = z * 8.4 + (4.2 if i % 2 else 0) + 2
            if z - 3 > edge(x) and z + 2 < tall(x - 2) - 1: B.tube([side(x + 3.4 - 4 * cos(a), z + 4 * sin(a), .2) for a in (-1.25, -.65, 0, .65, 1.25)], [.6, 1.05, 1.2, 1.05, .6], d)
    B.tube([side(19 - 5 * (1 - (q / 15) ** 2), q + 1, .1) for q in (15, 10, 4.6, -1, -5.4)], [.6, 1.1, 1.3, 1.1, .7], d)
    B.ball(28, -15.4, -5, 3.6, M(BLUSH, .7), 1, .35, .7, rot=(0, 0, .4)); spot('eye', side(30, 6)); spot('mouth', side(39, -4)); spot('fin', (6, -18, -7))
def fish_tail():
    e = T('col2', '#ffd86a', .35, coat=.8); B.flat([(-20, 0), (-32, 14), (-46, 24), (-48, 12), (-42, 0), (-48, -12), (-46, -24), (-32, -14)], 6.4, e, bevel=2.8, curve=True)
    for k in (-1, 1): [B.tube([(-27, -2.9, k * a), (-35, -3.2, k * b), (-43, -2.9, k * e_)], [.7, 1, .5], T('dark2', '#d9ab57', .5)) for a, b, e_ in ((3.4, 10, 17.6), (1.8, 4.6, 8))]
def fish_fin():
    B.flat([(13, -5), (6, -1), (-4, -4), (-8, -12), (-2, -16), (8, -13)], 5, T('col2', '#ffd86a', .35, coat=.8), y=-20, bevel=2.2, curve=True); [B.tube([(8, -22.6, -7 + q * .4), (2, -22.8, -8 + q), (-4, -22.4, -10 + q * 1.4)], [.5, .8, .5], T('dark2', '#d9ab57', .5)) for q in (-2.4, 1.4)]


# ---------------------------------------------------------------- bird
BIRD = (18, -5, 14); BIRD_TURN = (0, 0, .86)
def bird():
    c = T('col', '#5aa8e0', .5, coat=.3, bump=.03, bump_size=9); d = T('dark', '#5589b8', .5, coat=.3); o = M('#f08a2c', .4, coat=.5)
    for y, m, P in ((6, d, [(-14, 2, 6), (-30, 8, 5.4), (-45, 15, 3.4)]), (4.4, c, [(-14, -1, 6), (-32, 3, 5.6), (-48, 6.6, 3.4)]), (3, d, [(-14, -6, 6), (-30, -3, 5.4), (-44, -2.4, 3.4)])): feather(P, m, y, flat=.5)
    for x, y in ((-2, 4), (10, -4)): B.tube([(x, y, -30), (x, y, -41)], 1.9, o); clay([[(x, y, -42.6, 2), (x + 8, y + q * 1.2, -43.2, 1.7)] for q in (-4, 0)] + [[(x, y, -42.6, 2), (x - 5, y, -43.2, 1.5)]], o, voxel=.6, smooth=3)
    clay([(0, 0, -11, 25, 1.1, .9, .94), (9, -1, -7, 21.6), (14, -2, 2, 16)], c); B.ball(11.4, -5.4, -11.4, 1, M('#fff1cf', .65), 20.4, 20.6, 18.6); ghost(B.ball(*BIRD, 18, c))
def bird_beak(m, up=True): return clay([[(0, -14, -3, 6), (0, -21, -3, 4.8), (0, -28.4, -3.8, 2.7), (0, -34.6, -5.2, .9)]], m, voxel=.6, smooth=4) if up else clay([[(0, -14, -7.6, 4.2), (0, -22, -8.6, 3), (0, -29, -8.6, .9)]], m, voxel=.6, smooth=4)
def bird_head():
    c = T('col', '#5aa8e0', .5, coat=.3, bump=.03, bump_size=9); d = T('dark', '#5589b8', .5, coat=.3)
    def f():
        clay([(0, 0, 0, 19.6, 1.02, .98, .97)], c); bird_beak(M('#fda92a', .36, coat=.7))
        for P in ([(0, -3, 16, 4.6), (0, 1, 24, 4), (0, 8, 29.6, 2.4), (0, 14, 30.4, .8)], [(0, 1, 16, 4.4), (0, 7, 21.6, 3.6), (0, 14, 24, 2), (0, 19, 23, .7)]): clay([P], d, voxel=.6, smooth=6)
        for k in (-1, 1): B.ball(k * 13, -13.6, -6, 3.7, M(BLUSH, .7), 1, .35, .7, rot=(0, 0, k * .78))
    B.group(f, *BIRD, rot=BIRD_TURN); [spot(n, p, BIRD_TURN, BIRD) for n, p in (('eye L', (-8.6, -17, 4.4)), ('eye R', (8.6, -17, 5.4)), ('mouth', (0, -19, -4.6)), ('tip', (0, -36, -5)), ('neck', (-6, 4, -12)))]
def bird_bill(): B.group(lambda: bird_beak(M('#e87d1e', .42, coat=.5), False), *BIRD, rot=BIRD_TURN)      # the lower half: it opens when the bird sings
def bird_wing():
    d = T('dark', '#5589b8', .5, coat=.3); c = T('col', '#5aa8e0', .45, coat=.4)
    for y, m, P in ((-21, d, [(4, -8, 6), (-14, -4, 5.2), (-30, 3, 2.2)]), (-22, d, [(4, -11, 6), (-12, -11, 5), (-27, -6.4, 2.2)]), (-23, d, [(3, -13, 5.4), (-9, -17, 4.6), (-20, -15.6, 2)]),
                    (-25, c, [(6, -5.4, 5), (-5, -3, 5), (-15, .6, 2.8)]), (-26, c, [(6, -9, 5), (-4, -9, 4.8), (-13.6, -7, 2.6)]), (-26.6, c, [(5, -12.6, 4.4), (-3, -14.4, 4.2), (-10, -14.4, 2.4)])): feather(P, m, y, flat=.45)
    B.ball(7, -26.4, -6.6, 1, c, 7.4, 4, 9)


def frame(fn, gap=4):
    """The smallest box round what fn makes, as the camera sees it: small pictures are rendered much faster. Sides are multiples of 5 units (whole pixels)."""
    B.reset(); fn(); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); X, V = [], []
    for o in bpy.context.scene.objects:
        if o.get('ghost') or o.type == 'EMPTY': continue
        e = o.evaluated_get(dg); me = e.to_mesh(); W = e.matrix_world
        for v in me.vertices: p = W @ v.co; X.append(p.x); V.append(p.z * cos(PITCH) + p.y * sin(PITCH))
        e.to_mesh_clear()
    up = lambda v: math.ceil((v + 2 * gap) / 10) * 10; w, h = up(max(X) - min(X)), up(max(V) - min(V)); x, v = round((max(X) + min(X)) / 2), (max(V) + min(V)) / 2; z = round(v / cos(PITCH)); return (x - w // 2, z - h // 2, x + w // 2, z + h // 2)


def make(name, fn, folder):
    """The picture, its shine, and the box put right: b3d looks at the middle of the box, the game counts from the middle of the whole thing."""
    import json
    box = frame(fn); B.render(name, fn, folder, box=box); gloss(name, fn, folder, B.PX, box); f = os.path.join(folder, name + '.json'); j = json.load(open(f)); d = (box[1] + box[3]) / 2 * (1 - cos(PITCH)); j['box'] = [box[0], box[1] - d, box[2], box[3] - d]; json.dump(j, open(f, 'w'))


def gloss(name, fn, folder, px, box, k=.85):
    """The parts that the game paints are grey pictures times a colour: their white shine would get that colour too. So the shine of these parts is
    rendered alone (the same thing in black) and laid into the main picture as white: the game adds the pictures together."""
    from PIL import Image; import numpy as np
    B.reset(); fn(); zones = B._zones()
    if not any(zones): return
    for z, os_ in zones.items():
        for o in os_:
            o.is_holdout = z is None
            if o.get('ghost'): o.visible_camera = False
            if z:
                for m in o.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
    p = os.path.join(folder, '_gloss.png'); B.shoot(p, px=px, box=box, samples=min(B.SAMPLES, 16)); g = np.asarray(Image.open(p).convert('RGBA'), float); os.remove(p); s = np.clip((g[..., :3].mean(2) - 74) * 1.25, 0, 215) * (g[..., 3] / 255) * k
    f = os.path.join(folder, name + '.png'); im = np.asarray(Image.open(f), float); a = im[..., 3]; t = np.maximum(a + s, 1e-6); c = (im[..., :3] * a[..., None] + 255 * s[..., None]) / t[..., None]; Image.fromarray(np.dstack([c, np.minimum(t, 255)]).round().astype('uint8'), 'RGBA').save(f)


PICS = {'an_eye': eye, 'an_eye~white': eye_white, 'an_eye~amber': eye_amber,
        'an_dog': dog, 'an_dog~head': dog_head, 'an_dog~mouth': dog_mouth, 'an_dog~leg': dog_leg, 'an_dog~tail': dog_tail,
        'an_sheep': sheep, 'an_sheep~head': sheep_head, 'an_sheep~leg': sheep_leg,
        'an_owl': owl, 'an_owl~head': owl_head, 'an_owl~wing': owl_wing,
        'an_cat': cat, 'an_cat~head': cat_head, 'an_cat~tail': cat_tail, 'an_rabbit': rabbit, 'an_rabbit~head': rabbit_head, 'an_rabbit~ear': rabbit_ear,
        'an_frog': frog, 'an_frog~head': frog_head, 'an_snail': snail, 'an_snail~shell': snail_shell, 'an_snail~stalk': snail_stalk,
        'an_ladybird': ladybird, 'an_ladybird~head': ladybird_head, 'an_ladybird~leg': ladybird_leg, 'an_butterfly': butterfly, 'an_butterfly~wing': butterfly_wing,
        'an_dragon': dragon, 'an_dragon~head': dragon_head, 'an_dragon~wing': dragon_wing, 'an_dragon~tail': dragon_tail,
        'an_fish': fish, 'an_fish~tail': fish_tail, 'an_fish~fin': fish_fin, 'an_bird': bird, 'an_bird~head': bird_head, 'an_bird~bill': bird_bill, 'an_bird~wing': bird_wing}

if __name__ == '__main__':
    import time; out = sys.argv[1]; want = sys.argv[2].split(',') if len(sys.argv) > 2 else list(PICS); t = time.time()
    for n in PICS:
        if os.environ.get('SKIP') and os.path.exists(os.path.join(out, n + '.ok')): continue
        if n in want or n.split('~')[0][3:] in want: q = time.time(); make(n, PICS[n], out); open(os.path.join(out, n + '.ok'), 'w').close(); print('OK', n, round(time.time() - q), 's', flush=True)
    print('done', round(time.time() - t), 's')
