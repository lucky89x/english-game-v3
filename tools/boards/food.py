"""Food, market things and money for the mini game boards (group "food").

  python tools/boards/food.py <folder> [name,…]        all pictures, or only these
  python tools/boards/pack.py <folder> food

Most shapes are a painted skin: a function (u, v) -> place and colour, so stripes, freckles, dents and lobes are one thing with the shape.
Parts in a colour chosen by the game (zone()) are made in two pictures: the colour without any shine (painted by the game) and the shine alone, which goes
into the plain picture and is added on top. So a blue cup has white highlights and not blue ones.
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B
import bpy, numpy as np
from math import pi, sin, cos, exp, sqrt
from mathutils import Vector, noise

TAU = 2 * pi
SHINE = [False]           # True while the picture of the shine alone is made
rgb = lambda h: np.array([int(h.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)])
clamp = lambda v, a=0., b=1.: max(a, min(b, v))
def step(a, b, x): t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)
def blend(a, b, k): return a + (b - a) * clamp(k)
def bell(x, w): return exp(-(x / w) ** 2)
def nz(x, y, z, seed=0): return noise.noise(Vector((x + seed * 13.7, y + seed * 5.1, z + seed * 9.3)))


# ---------------------------------------------------------------- materials
def painted(rough=.5, coat=0., soft=0., bump=0., bump_size=6., metal=0.):
    """A material that takes its colour from the points of a skin."""
    m = B.mat('#fefefe', rough=rough, coat=coat, soft=soft, bump=bump, bump_size=bump_size, metal=metal); nt = m.node_tree
    if not nt.nodes.get('Pts'): a = nt.nodes.new('ShaderNodeAttribute'); a.name = 'Pts'; a.attribute_name = 'Col'; nt.links.new(a.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return m


def zone(name, default, rough=.4, coat=.8, k=1., points=False, bump=0., bump_size=6.):
    """A part in a colour of the game. k: how light it is (a darker part of the same colour); points: lightness from the points of a skin."""
    key = ('zone', name, default, rough, coat, k, points, bump, SHINE[0])
    if key in B._mats: return B._mats[key]
    n = len(B._mats); m = B.mat('#010101' if SHINE[0] else '#f4f4f4', rough=rough if SHINE[0] else 1., coat=coat if SHINE[0] else 0., bump=bump, bump_size=bump_size + (n + 1) * 1e-6)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    if not SHINE[0]:
        b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Base Color'].default_value = (.84 * k, .84 * k, .84 * k, 1)
        if points: a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    m['zone'] = name; m['default'] = default; B._mats[key] = m; return m


def dull(m, k=.12):
    """Less shine: for flat tops, which would else mirror the lamp behind and go white."""
    m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = k; return m


def fade(m, axis, lo, hi, other):
    """Mixes another colour into a material along an axis of the object, from lo (nothing) to hi (all)."""
    nt = m.node_tree; b = nt.nodes['Principled BSDF'].inputs['Base Color']; co = nt.nodes.new('ShaderNodeTexCoord'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Object'], s.inputs[0])
    r = nt.nodes.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Min'].default_value = lo; r.inputs['From Max'].default_value = hi; nt.links.new(s.outputs[axis], r.inputs['Value'])
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = b.default_value; x.inputs[7].default_value = B.lin(other)
    if b.links: nt.links.new(b.links[0].from_socket, x.inputs[6])
    nt.links.new(r.outputs[0], x.inputs[0]); nt.links.new(x.outputs[2], b); return m


# ---------------------------------------------------------------- shapes
def skin(fn, m, nu=160, nv=90, u=(0, 1), v=(0, 1), wrap=True, thick=0.):
    """fn(u, v) -> ((x, y, z), colour): a net of nu x nv points. wrap: u goes round and meets itself."""
    us = [u[0] + (u[1] - u[0]) * i / (nu if wrap else nu - 1) for i in range(nu)]; vs = [v[0] + (v[1] - v[0]) * j / (nv - 1) for j in range(nv)]; P, C = [], []
    for b in vs:
        for a in us: p, c = fn(a, b); P.append(p); C.append(c)
    F = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu if wrap else nu - 1)]
    me = bpy.data.meshes.new('s'); me.from_pydata([tuple(p) for p in P], [], F); me.update(); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); c = np.array(C, float)
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); at.data.foreach_set('color', np.hstack([c, np.ones((len(c), 1))]).ravel()); o = B._add(me, m)
    if thick: s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = thick; s.offset = 0; b = o.modifiers.new('b', 'BEVEL'); b.width = thick * .3; b.segments = 2; b.limit_method = 'ANGLE'
    return o


def line_of(pts):
    """A smooth line through (r, z) points: f(t), t from 0 to 1 by length."""
    p = [Vector(q) for q in pts]; d = []
    for i in range(len(p) - 1):
        a, b, c, e = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for k in range(12): t = k / 12; d.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3))
    d.append(p[-1]); s = [0.]
    for a, b in zip(d, d[1:]): s.append(s[-1] + (b - a).length)
    s = np.array(s) / s[-1]; X, Y = np.array([q[0] for q in d]), np.array([q[1] for q in d]); return lambda t: (float(np.interp(t, s, X)), float(np.interp(t, s, Y)))


def leaf(x, y, z, L, W, ang, tilt=0., col='#58b045', turn=0., curl=.25, lobes=0):
    """A leaf with a rib, from its foot (x, y, z), pointing up to the right by ang (radians from the x axis)."""
    A, D, R = rgb(col), rgb(B.darker(col, .28)), rgb(B.lighter(col, .45))
    def f(a, b):
        q = b * 2 - 1; w = W * max(0., sin(pi * a ** .82)) ** .8 * (1 if a < 1 else 0) * (1 if not lobes else .62 + .46 * abs(sin(pi * lobes * a ** .9)) ** .7); rib = bell(q * w, .75 + .5 * (1 - a)); side = bell(((a * 6.5 - abs(q) * 1.3) % 1) - .5, .14) * step(.1, .3, abs(q)) * .45
        c = blend(D, A, step(-.05, .5, a)); c = blend(c, D, (1 if q < 0 else 0) * .28); c = blend(c, R, max(rib, side) * (1 - a * .4)); return (a * L, -abs(q) * w * .38 + a * a * L * -curl, q * w + sin(a * pi) * L * .1), c
    o = skin(f, painted(.42, coat=.45), 90 if lobes else 60, 41, v=(0, 1), wrap=False, thick=1.5); o.location = (x, y, z); o.rotation_euler = (tilt, -ang, turn); return o


def capsule(p, q, r, m):
    return B.tube([p, q], r, m, smooth=False)


# ---------------------------------------------------------------- fruit
def apple():
    f = line_of([(0, -33), (7, -37), (15, -41), (24, -37), (33, -23), (39.5, -3), (38.5, 11), (31, 21), (20, 25), (10, 22), (3, 15), (0, 13)]); RED, DEEP, SUN, TOP = rgb('#e2262b'), rgb('#b31226'), rgb('#f4663a'), rgb('#e9c851')
    def g(u, v):
        a = u * TAU; r, z = f(v); lob = cos(5 * a + .6); r *= 1 + .05 * lob * step(-5, -36, z) + .03 * lob * step(5, 25, z); z += 1.6 * lob * step(12, 25, z)
        s = nz(cos(a) * 7, sin(a) * 7, z * .035); c = blend(RED, SUN, step(.05, .6, s) * .65); c = blend(c, DEEP, step(0, -38, z) * .55); c = blend(c, TOP, step(24, 7, r) * step(8, 14, z) * .95); c = blend(c, TOP, step(.25, .5, nz(cos(a) * 11, sin(a) * 11, z * .02, 3)) * step(6, 24, z) * .55); return (r * cos(a), r * sin(a), z), c
    skin(g, painted(.32, coat=.9, soft=.08), 200, 120); B.tube([(0, 0, 12), (1, -1, 26), (6, -2, 37)], [2.3, 2.1, 3.1], fade(B.mat('#6d4124', .7, bump=.3), 'Z', 20, 38, '#a8713c')); leaf(3, -3, 24, 31, 8.6, .34, tilt=.12)


def orange():
    A, D, L = rgb('#fb9414'), rgb('#e56a08'), rgb('#ffb63e')
    def g(u, v):
        a, b = u * TAU, (v - .5) * pi; r = 38.5 * (1 - .13 * bell(pi / 2 - b, .2) - .02 * bell(pi / 2 + b, .3)); x, y, z = r * cos(b) * cos(a), r * cos(b) * sin(a), r * .97 * sin(b); c = blend(A, D, step(5, -38, z) * .8); c = blend(c, L, step(8, 34, z) * .6)
        k = nz(x * .42, y * .42, z * .42); c = blend(c, D, step(.28, .5, k) * .55); return (x, y, z - 6), c
    skin(g, painted(.4, coat=.6, soft=.12, bump=.38, bump_size=13), 180, 110)
    m = B.mat('#4d9a3a', .5, coat=.3)
    for i in range(5): t = i * TAU / 5 + .3; B.ball(cos(t) * 5, sin(t) * 5 - 1, 29.2, 4.4, m, 1.3, .62, .5, rot=(0, .12, t))
    B.tube([(0, -1, 28), (.5, -1, 34)], [2.4, 2.9], B.mat('#7a5a2c', .7)); leaf(2, -3, 30.5, 33, 9, .22, tilt=.1, col='#4fae3e')


def lemon():
    f = line_of([(0, -48), (4.2, -46.5), (6.4, -42), (10, -37), (20, -28), (28, -12), (29.5, 3), (25, 20), (15, 32), (9, 37), (7.6, 41), (5, 44.5), (0, 45.5)]); A, D, G = rgb('#ffdc1f'), rgb('#eda90c'), rgb('#b9cc35')
    def g(u, v):
        a = u * TAU; r, z = f(v); x, y = r * cos(a), r * sin(a); r2 = r * (1 + .018 * nz(cos(a) * 2, sin(a) * 2, z * .06)); low = step(-.1, 1, -cos(a)); c = blend(A, D, low * .55 * step(4, 20, r)); c = blend(c, D, step(.3, .5, nz(x * .4, y * .4, z * .4)) * .4); c = blend(c, G, step(34, 45, abs(z)) * .6); return (r2 * cos(a), r2 * sin(a), z), c
    def all_():
        skin(g, painted(.36, coat=.7, soft=.1, bump=.42, bump_size=11), 170, 130); B.tube([(0, 0, 44), (0, 0, 49)], [3, 3.4], B.mat('#6f8f34', .6))
    B.group(all_, 0, 0, -7, rot=(0, pi / 2 - .42, 0)); leaf(37, -4, 14, 27, 8, 1.75, tilt=.1, col='#4fae3e')


def tomato():
    f = line_of([(0, -40), (12, -43), (28, -38), (39, -22), (42, -4), (37, 13), (24, 23), (12, 23), (4, 18), (0, 16)]); A, D, S = rgb('#e8301c'), rgb('#b5150f'), rgb('#f7743a')
    def g(u, v):
        a = u * TAU + .25; r, z = f(v); q = abs(cos(3 * a)) ** .55; k = step(-34, 22, z); r *= .925 + .085 * q * (.35 + .65 * k) + .03 * (1 - k); c = blend(A, D, step(-2, -42, z) * .65); c = blend(c, S, step(34, 10, r) * step(8, 20, z) * .85); c = blend(c, D, (1 - q) * .35 * k); return (r * cos(a - .25), r * sin(a - .25), z), c
    skin(g, painted(.25, coat=1, soft=.1), 220, 110); m = B.mat('#4a9c36', .5, coat=.35)
    for i in range(6):
        t = i * TAU / 6 - .52; w = 26 if i % 2 else 22; P = [(0, 0, 21), (cos(t) * w * .42, sin(t) * w * .42, 28), (cos(t) * w * .8, sin(t) * w * .8, 24), (cos(t) * w * 1.08, sin(t) * w * 1.08, 24 if i % 2 else 19)]; o = B.tube(P, [5, 5.2, 3.4, .7], m)
    B.ball(0, 0, 25, 7, m, 1, 1, .6); B.tube([(0, 0, 25), (1, 0, 33), (5, -1, 40)], [3.4, 2.8, 3.6], fade(B.mat('#4a9c36', .55), 'Z', 32, 40, '#8fbf55'))


def melon():
    A, D, L = rgb('#7cc24a'), rgb('#1d6b34'), rgb('#a9d862')
    def g(u, v):
        a, b = u * TAU, (v - .5) * pi; x, y, z = 40 * cos(b) * cos(a), 36 * cos(b) * sin(a), 36.5 * sin(b); w = .34 * sin(b * 13) * .5 + nz(cos(a) * 3, sin(a) * 3, b * 4.5) * .75; s = sin(9 * a + w * 1.7); c = blend(L, A, .5 + .5 * nz(x * .1, y * .1, z * .1)); c = blend(c, D, step(-.12, .22, s)); c = blend(c, rgb('#2f8a41'), step(.75, 1, s) * .6); return (x, y, z), c
    def ball():
        skin(g, painted(.3, coat=.85), 300, 130); B.tube([(0, 0, 34), (1, -2, 40), (7, -3, 43), (10, -4, 39)], [2.8, 2.2, 1.9, 1.6], B.mat('#7d9a3a', .6))
    B.group(ball, -7, 8, -1, rot=(.18, .22, 0))
    def half(r, y=0, n=40): return [(cos(pi * i / n) * r, -sin(pi * i / n) * r + y) for i in range(n + 1)]
    def slice_():
        B.flat(half(31), 15, B.mat('#1f7a38', .35, coat=.7), bevel=2.4); B.flat(half(28), 16.4, B.mat('#dcecae', .5), bevel=1); B.flat(half(25.4, -.3), 17.8, fade(B.mat('#ef3340', .42, coat=.35, soft=.15), 'Y', -14, -26, '#f8776b'), bevel=1.6)
        for x, z in [(-15, -6.5), (-5, -6), (5, -6), (15, -6.5), (-10, -14), (0, -14.5), (10, -14), (-4.5, -20.5), (5, -20.5)]: B.ball(x, -9, z, 2, B.mat('#2b1512', .25, coat=.6), .78, .5, 1.3, rot=(0, x * .02, 0))
    B.group(slice_, 17, -34, -9, rot=(0, .1, .12))


def carrot():
    f = line_of([(0, -49), (2.2, -47.5), (5, -38), (10, -20), (15.5, 0), (19, 15), (18.4, 23), (12, 27.5), (4, 26), (0, 25)]); A, D, S = rgb('#fb8218'), rgb('#d2500c'), rgb('#ffa63c'); cut = [(17, -1.9, .8), (9, -.9, .75), (1, -2.1, .7), (-8, -1.1, .75), (-17, -1.9, .8), (-26, -1.3, 1), (-35, -1.7, 1.2)]
    def g(u, v):
        a = u * TAU - pi; r, z = f(v); k = 0
        for q, t, w in cut: d = abs((a - t + pi) % TAU - pi); k = max(k, bell(z - q - .8 * sin(d * 2), 1.15) * step(w, w * .7, d))
        c = blend(A, S, step(-.1, .5, nz(cos(a) * 1.5, sin(a) * 1.5, z * .12)) * .6); c = blend(c, D, k * .95); c = blend(c, D, step(20, 27, z) * step(16, 4, r) * .7); r *= 1 - .09 * k + .015 * sin(z * .7); return (r * cos(a), r * sin(a), z), c
    def all_():
        skin(g, painted(.4, coat=.55, soft=.08), 150, 200)
        B.ball(0, 0, 26, 7, B.mat('#4f9a3c', .5), 1, 1, .8)
        for x, y, a, L, W, c in [(-5, 5, .72, 25, 8.5, '#3c8a38'), (5, 5, -.72, 26, 8.5, '#3c8a38'), (-2, 1, .3, 31, 9.5, '#4fa53e'), (3, 0, -.28, 32, 9.5, '#4a9c3a'), (0, -5, .02, 27, 9, '#77c44e')]: leaf(x, y, 24, L, W, pi / 2 + a, tilt=.05, col=c, lobes=4.5, curl=.12)
    B.group(all_, 2, 0, -5, rot=(0, .62, 0))


# ---------------------------------------------------------------- breakfast
def egg():
    f = line_of([(0, -45), (14, -43.5), (28, -34), (34.5, -16), (33, 3), (25, 23), (14, 37), (6, 41.6), (0, 42.6)]); A, D, L, S = rgb('#efc391'), rgb('#d99a63'), rgb('#f9dcb4'), rgb('#a8683a')
    def g(u, v):
        a = u * TAU; r, z = f(v); x, y = r * cos(a), r * sin(a); c = blend(A, L, step(-10, 36, z) * .75); c = blend(c, D, step(-8, -44, z) * .7); k = nz(x * .17, y * .17, z * .17, 2); d = nz(x * .36, y * .36, z * .36, 1); c = blend(c, S, step(.44, .52, d) * step(-.35, .2, k) * .7); return (x, y, z), c
    skin(g, painted(.42, coat=.3, soft=.12, bump=.06, bump_size=16), 260, 190)


def bread():
    sp = lambda t, e: math.copysign(abs(t) ** e, t); A, D, P, W, T = rgb('#dd8626'), rgb('#98480f'), rgb('#ecb263'), rgb('#fbe4b2'), rgb('#bf6318'); CUT = [(-23, 7), (0, 11), (23, 8)]
    def g(u, v):
        a, b = u * TAU, (v - .5) * pi; cb, sb = sp(cos(b), .74 if b > 0 else .5), sp(sin(b), .92 if b > 0 else .7); x, y, z = 45.5 * cb * sp(cos(a), .8), 26 * cb * sp(sin(a), .9), (37 if sb > 0 else 25) * sb; z *= 1 - .16 * (x / 45) ** 2 * (1 if z > 0 else 0)
        n = nz(x * .06, y * .06, z * .06); h = 1 + .03 * n; c = blend(A, T, step(-8, 24, z + n * 14) * .85); c = blend(c, D, step(.1, .55, nz(x * .11, y * .11, z * .11, 4)) * .35 * step(-8, 10, z)); c = blend(c, P, step(-12, -26, z) * .5)
        if z > -14:
            q = z + y * .32                                             # as seen from the front, a little from above
            for k, m in CUT:
                dx, dz = x - k, q - m; t = (dx * .55 + dz * .835) / 19; d = abs(dx * .835 - dz * .55); w = 5.6 * sqrt(max(0, 1 - t * t)) if abs(t) < 1 else 0
                if w > 0:
                    if d < w: i = step(1, .55, d / w); h -= .085 * i; c = blend(c, W, step(1, .7, d / w)); c = blend(c, P, step(.2, .5, nz(x * .5, y * .5, z * .5, 7)) * .6)
                    h += .075 * bell(d - w - 1.3, 2.2) * step(0, 3, w); c = blend(c, D, bell(d - w - 1.2, 1.1) * .6 * step(0, 3, w))
        return (x * h, y * h, z * h - 15), c
    skin(g, painted(.52, coat=.22, soft=.05, bump=.22, bump_size=9), 420, 210)


def milk():
    """A glass bottle, white milk up to the shoulder, the face of a cow on the label: so nobody takes it for ink."""
    W = '#f4f2ea'; F = line_of([(0, -45), (21, -45), (26, -41), (26.5, -20), (26, -6), (21, 6), (13, 14), (11.5, 20), (11.5, 26)]); A, L, G = rgb(W), rgb('#cdd8ea'), rgb('#bfe0ee')
    def body(u, v):
        a = u * TAU - pi; r, z = F(v); c = blend(A, L, step(-14, -46, z)); c = blend(c, G, step(15.4, 16.2, z)); return (r * cos(a), r * sin(a), z), c
    skin(body, painted(.16, coat=1, soft=.05), 160, 160); B.lathe([(0, -44.9), (21, -44.9)], B.mat(W), curve=False); B.lathe([(11.4, 24), (13.2, 25), (13.6, 27.5), (12.4, 29.5), (0, 29.5)], B.mat('#cfe6f0', .12, coat=1))
    b = rgb('#2f7fd6'); d = rgb('#1c5cae')
    def cap(u, v):
        a = u * TAU; t = v; r, z = [(15.2, 28.5), (15.4, 30), (15, 38), (12.6, 41), (0, 41.6)][0], 0; r, z = CAP(t); k = cos(22 * a); r += .55 * k * step(41, 38, z) * step(3, 12, r); return (r * cos(a), r * sin(a), z), blend(b, d, .4 * step(.2, -.8, k) * step(41, 38, z))
    CAP = line_of([(13.6, 28.2), (15.4, 29), (15.2, 37.5), (13, 40.6), (8, 41.2), (0, 41.2)]); skin(cap, painted(.3, coat=.8), 220, 60)
    blue, pale = B.mat('#3d9be6', .4, coat=.4), B.mat('#e8f4fb', .4)
    B.lathe([(26.2, -37), (27.5, -37.4), (27.7, -36), (27.5, -7), (27, -5.4), (25.6, -6)], blue, curve=False)
    for z in (-34, -8.4): B.lathe([(27.5, z - 1), (28, z - .8), (28, z + .8), (27.5, z + 1)], pale, curve=False)
    # the cow
    y = -27; skin_, dark_, pink = B.mat('#fbf6ec', .5, coat=.3), B.mat('#4a3630', .5, coat=.3), B.mat('#f59aa0', .5, coat=.3)
    for k in (-1, 1): B.ball(k * 13.4, y + 1.6, -14.4, 5.4, dark_ if k < 0 else skin_, 1.15, .5, .62, rot=(0, k * .3, 0)); B.tube([(k * 5, y - .4, -10.4), (k * 6.6, y - .6, -7.4)], [2, 1.2], B.mat('#f0c46a', .5))
    B.ball(0, y, -17, 10.4, skin_, .98, .42, .98); B.ball(-5, y - 1.9, -15, 5.2, dark_, .92, .5, 1.1, rot=(0, .3, 0)); B.ball(0, y - 3, -24, 8.2, pink, 1.16, .44, .72)
    for k in (-1, 1): B.ball(k * 4.2, y - 5.6, -14.6, 2, B.mat('#fffdf6', .3) if k < 0 else B.mat('#2a1a16', .2, coat=1), 1, .6, 1.15); B.ball(k * 3.4, y - 6.4, -23.4, 1.3, B.mat('#b04a58', .6), 1, .5, 1.2)
    B.ball(-4.2, y - 6.6, -14.6, 1.3, B.mat('#2a1a16', .2, coat=1), 1, .6, 1.15)


def cheese():
    top, low = 2, -44; R, D = dull(fade(B.mat('#ffc22a', .6, soft=.15), 'Z', -2, 2, '#f8c038'), .2), dull(B.mat('#ee9b12', .6, soft=.12))
    P = [(-46, -18), (33, -25)] + [(33 + 11 * sin(pi * k / 8 * .5) + 2 * sin(pi * k / 8), -25 + 45 * k / 8) for k in range(1, 9)]
    import bmesh
    bm = bmesh.new(); vs = [bm.verts.new((x, y, low)) for x, y in P]; f = bm.faces.new(vs); bm.faces.ensure_lookup_table(); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, top - low), verts=[q for q in e['geom'] if isinstance(q, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('ch'); bm.to_mesh(me); bm.free(); o = B._add(me, R); me.materials.append(D); B._bevel(o, 2.4, 4, .6); holes = []
    for x, y, z, r in [(-27, -20, -31, 6.6), (-8, -21, -14, 5), (5, -23, -34, 7.4), (21, -24, -13, 6), (27, -25, -36, 3.8), (-13, -20, -41, 3.4), (3, -9, 4, 6.4), (24, 2, 3.4, 7.8), (-17, -14, 3, 4)]:
        h = B.ball(x, y, z, r, D); holes.append(h); k = o.modifiers.new('h', 'BOOLEAN'); k.operation = 'DIFFERENCE'; k.object = h; k.solver = 'EXACT'
    w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.show_viewport = False; me2 = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me2.set_sharp_from_angle(angle=math.radians(38)); o.modifiers.clear(); o.data = me2; w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    for h in holes: bpy.data.objects.remove(h)
    # the rind round the back
    Q = P[1:]; n = len(Q)
    def rind(u, v): i = min(n - 2, int(u * (n - 1))); t = u * (n - 1) - i; x, y = Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t; return (x + .9, y, low + .6 + (top - low - .4) * v), rgb('#d9731a')
    skin(rind, painted(.4, coat=.6), 40, 12, wrap=False, thick=3)


def cake():
    top = 4; R = 33; A, D = rgb('#eeb765'), rgb('#cf8a3c'); N = [(.2, 9), (1.05, 6), (1.75, 11), (2.5, 7), (3.3, 10), (4.0, 7), (4.45, 11), (4.95, 6), (5.45, 12), (5.95, 7)]
    B.lathe([(0, -44), (24, -44), (30, -42), (44, -38.5), (46.5, -36.8), (45.5, -35.6), (40, -37), (30, -39), (0, -39.4)], B.mat('#e9f1f7', .2, coat=1)); B.ring(0, 0, -36.9, 45, 1, B.mat('#5aa6dc', .3, coat=.7), sz=.7)
    def body(u, v):
        a = u * TAU; z = -39 + 41 * v; r = R - 1.6 * bell(v, .05) + .5 * nz(cos(a) * 6, sin(a) * 6, z * .4); c = blend(A, D, step(.1, .6, nz(cos(a) * 9, sin(a) * 9, z * .5, 2)) * .6 + bell(v, .08) * .6); return (r * cos(a), r * sin(a), z), c
    skin(body, painted(.7, soft=.1, bump=.35, bump_size=16), 200, 50); B.lathe([(R - 2, -24), (R + 1.4, -23.4), (R + 2.2, -20.8), (R + 1.4, -18.2), (R - 2, -17.6)], B.mat('#fff3dc', .4, coat=.3)); B.lathe([(R - 2, -25.6), (R + 1, -25.2), (R + 1.2, -23.8), (R - 1, -23)], B.mat('#d92f45', .3, coat=.8))
    PINK, DK = rgb('#f9739f'), rgb('#de4a80')
    def ice(u, v):
        a = u * TAU; d = 0
        for t, l in N: q = abs((a - t + pi) % TAU - pi); d = max(d, l * step(.34, .06, q))
        e = top - 9 - d; r1 = R + 3.2
        if v < .35: r, z = (r1 - 6) * v / .35, top + 4.6
        elif v < .55: t = (v - .35) / .2 * pi / 2; r, z = r1 - 6 + 6 * sin(t), top - 1.4 + 6 * cos(t)
        elif v < .85: t = (v - .55) / .3; r, z = r1 + .7 * step(.5, 1, t) * step(2, 8, d), top - 1.4 + (e - top + 1.4) * t
        else: t = (v - .85) / .15 * pi / 2; q = .7 * step(2, 8, d); r, z = r1 + q - (3.4 + q) * (1 - cos(t)), e - 3 * sin(t)
        return (r * cos(a), r * sin(a), z), blend(PINK, DK, step(top - 6, top - 20, z) * .5)
    skin(ice, dull(painted(.4, coat=.28, soft=.12), .25), 320, 80); W = fade(B.mat('#f3dcc0', .55, soft=.1), 'Z', 0, 9, '#fdf3e4')
    for i in range(8):
        t = i * TAU / 8 + .39; x, y = cos(t) * 26.5, sin(t) * 26.5
        B.lathe([(0, 0), (5.6, 0), (6.3, 1.8), (5.2, 3.6), (4.7, 3.8), (4.5, 5.4), (3.2, 6.6), (2.7, 7), (2, 9), (0, 10.6)], W, x, y, top + 4)
    for i, (x, y) in enumerate([(-16, -9), (14, -11), (-7, -19), (5, -17), (-14, 3), (18, -1), (-5, -12), (12, 7)]): t = i * 1.9; capsule((x - cos(t) * 1.7, y - sin(t) * 1.7, top + 5.4), (x + cos(t) * 1.7, y + sin(t) * 1.7, top + 5.4), 1.3, B.mat(['#ffd23e', '#4fb7e8', '#7ccb52', '#8a5cd0'][i % 4], .3, coat=.6))
    B.lathe([(0, 0), (9, 0), (10, 2.4), (7, 5), (0, 6)], W, 0, 0, top + 4); B.ball(0, -1, top + 15.5, 9, B.mat('#d3142c', .15, coat=1, soft=.1), 1.04, 1, .96); B.tube([(0, -1, top + 23), (2, -1, top + 32), (10, -1, top + 37)], [1.3, 1.1, 1.6], B.mat('#5f8a34', .5))


# ---------------------------------------------------------------- kitchen
def teapot():
    m = zone('col', '#3aa39a', .22, 1); d = zone('col', '#3aa39a', .22, 1, k=.72); g = B.mat('#f2b32c', .24, coat=.7, metal=.35); W = B.mat('#fff4dd', .3, coat=.6)
    B.lathe([(0, -44), (17, -44), (18.4, -42.6), (17.4, -40.6), (24, -36), (32.5, -24), (35, -9), (31, 4), (22, 12), (17, 14), (0, 14)], m); B.ring(0, 0, 13.6, 18.2, 1.9, g); B.ring(0, 0, -42.6, 17.8, 1.5, g)
    B.lathe([(17, 14), (16.4, 16.6), (12, 20.4), (5, 22.6), (0, 23)], d); B.ball(0, 0, 25.4, 4.9, g); B.cyl(0, 0, 21.8, 3, 3, g)
    B.tube([(-25, 0, -20), (-37, 0, -11), (-41, 0, 4), (-47, 0, 15)], [9, 7, 5, 4.6], m); o = B.ring(-47.4, 0, 15.6, 4.6, 1.5, g, rot=(0, -.6, 0)); B.ball(-47.2, 0, 15.4, 4.1, B.mat('#1c4744', .7), 1, 1, .5, rot=(0, -.6, 0))
    B.tube([(27, 0, 4), (36, 0, 10), (46, 0, 6), (47, 0, -8), (40, 0, -19), (29, 0, -24)], [3.6, 3.8, 4, 4, 3.8, 3.6], m)
    # a flower on the belly
    s = lambda x, z: -sqrt(max(0, 1 - (x / 35) ** 2 - ((z + 11) / 34) ** 2)) * 35
    for i in range(6): a = i * pi / 3 + .3; x, z = sin(a) * 8 - 1, cos(a) * 8 - 13; B.ball(x, s(x, z) + .4, z, 5.1, W, 1, .36, 1)
    B.ball(-1, -35.8, -13, 4.3, B.mat('#ffb71c', .35, coat=.6), 1, .5, 1)
    for x, z, a in [(12.4, -21.6, .5), (-14.4, -21.4, 2.64)]: B.ball(x, s(x, z) + .3, z, 5.8, B.mat('#8fd46a', .35, coat=.6), 1.3, .3, .6, rot=(0, a, x * .025))


def cup():
    m = zone('col', '#5ab0c8', .2, 1); W = B.mat('#fbf4e6', .25, coat=.9)
    B.lathe([(0, -40), (14, -40), (15.6, -38.8), (15, -37), (22, -33), (28.4, -20), (29.4, -6), (27.8, 7), (27.2, 13), (26.6, 14.4)], m); B.lathe([(27.2, 12.6), (27.7, 14.4), (26.5, 16), (24.6, 15), (24.4, 8), (22, -14), (0, -20)], W)
    B.lathe([(24.8, 7.4), (23.2, 8.2), (0, 8.2)], fade(dull(B.mat('#6b3516', .7)), 'X', -14, 26, '#8a4a20'), curve=False); B.tube([(-9, -4, 8.4), (0, -11, 8.4), (9, -5, 8.4), (3, 3, 8.4), (-5, 1, 8.4)], [.5, 1.3, 1.5, 1.2, .5], dull(B.mat('#e0ac74', .7)))
    B.tube([(25.4, 0, 7.4), (34, 0, 9.5), (41, 0, 2), (39, 0, -12), (31, 0, -20), (25, 0, -21)], [3.4, 3.8, 4, 4, 3.8, 3.4], m)
    H = [(9.6 * sin(q) ** 3, 7.8 * cos(q) - 3 * cos(2 * q) - 1.2 * cos(3 * q) - .5 * cos(4 * q)) for q in [TAU * i / 60 for i in range(60)]]; B.flat(H, 3.4, W, y=-28.6, x=0, z=-10, bevel=1.2)
    B.lathe([(15.9, -38.6), (16.6, -38), (16.4, -36.6), (15.4, -36.2)], W)


def pot():
    m = B.mat('#d9402f', .22, coat=1); m = fade(m, 'Z', -18, -46, '#a02222'); S = B.mat('#c9d2dc', .22, coat=.6, metal=.55); C = B.mat('#fbf0dc', .3, coat=.6)
    B.lathe([(0, -44), (24, -44), (32, -40), (37, -28), (38.4, -14), (36.6, 0), (36, 6)], m); B.lathe([(35.6, 5), (38, 5.4), (39, 7.4), (37.6, 9.4), (34.6, 9), (33.6, 4), (32, -20), (0, -30)], S); B.lathe([(35.6, 6), (35.4, 7.6)], S)
    soup = fade(dull(B.mat('#ee7a12', .75, bump=.12, bump_size=4)), 'Y', -10, 26, '#ee8a1c'); B.lathe([(34.4, 3.6), (32, 4.6), (0, 4.8)], soup, curve=False)
    for x, y, r in [(-15, -8, 6.6), (10, -14, 6), (17, 6, 6.4), (-4, 9, 6)]: B.cyl(x, y, 5, r, 3, dull(B.mat('#d8430c', .6)), bevel=1, rot=(.12, .1, 0)); B.cyl(x, y - .2, 6.4, r * .45, .8, dull(B.mat('#ff9a3a', .7)), bevel=.3, rot=(.12, .1, 0))
    for x, y in [(-2, -19), (-24, 3), (2, -5), (22, -9), (-13, -19), (6, 15), (-14, 15), (26, 2)]: B.ball(x, y, 5.4, 2.7, B.mat('#6fbf38', .5, coat=.2))
    for k in (-1, 1): B.tube([(k * 34, 0, 1), (k * 43, 0, 2.6), (k * 47, 0, -4), (k * 43, 0, -11), (k * 34, 0, -11.4)], 3.2, S); B.ball(k * 36, 0, 1, 4.4, S, .7, 1, 1); B.ball(k * 35.4, 0, -11.4, 4.4, S, .7, 1, 1)
    # a white wavy band
    f = line_of([(24, -44), (32, -40), (37, -28), (38.4, -14), (36.6, 0), (36, 6)]); T = [f(i / 60) for i in range(61)]; R = lambda z: float(np.interp(z, [q[1] for q in T], [q[0] for q in T]))
    def band(u, v): a = u * TAU; z = -20 + 2.2 * sin(10 * a) + (v - .5) * 4.4; q = R(z) + .3; return (q * cos(a), q * sin(a), z), rgb('#fbead0')
    skin(band, painted(.25, coat=1), 240, 6, thick=.8)


def candle():
    g = B.mat('#e9a624', .26, coat=.6, metal=.4); g2 = B.mat('#f7c750', .26, coat=.6, metal=.35)
    B.lathe([(0, -45), (15, -45), (17, -43.6), (20, -42), (28, -36), (30.6, -31), (29.4, -29.6), (27.4, -31.6), (20, -37.6), (0, -39)], g); B.lathe([(13, -38.6), (17, -38), (17.4, -35), (15.4, -33), (12, -33)], g2)
    B.ring(34, 0, -34, 7.4, 2.7, g, rot=(pi / 2, 0, 0)); B.ball(27.6, 0, -34, 3.6, g)
    R = 12.6; N = [(-2.45, 16), (-1.7, 24), (-1.05, 11), (-.45, 19), (.4, 12), (1.4, 20), (2.4, 13)]; A, D = rgb('#fdeecb'), rgb('#eec88e')
    B.lathe([(R, -37), (R + .2, -20), (R - .2, 4)], fade(B.mat('#f8dca8', .4, coat=.35, soft=.3), 'Z', -10, -38, '#e9b878'))
    def wax(u, v):
        a = u * TAU - pi; d = 0
        for t, l in N: q = abs((a - t + pi) % TAU - pi); d = max(d, l * step(.42, .08, q))
        e = 4 - d; r1 = R + 1.8
        if v < .3: t = v / .3; r, z = (r1 - 3) * t, 7.5 + 2.6 * t ** 3 + 1.2 * step(4, 24, d) * -t
        elif v < .45: t = (v - .3) / .15 * pi / 2; r, z = r1 - 3 + 3 * sin(t), 7 + 3 * cos(t)
        elif v < .85: t = (v - .45) / .4; r, z = r1 + .9 * step(.5, 1, t) * step(4, 14, d), 7 + (e - 7) * t
        else: t = (v - .85) / .15 * pi / 2; q = .9 * step(4, 14, d); r, z = r1 + q - (2 + q) * (1 - cos(t)), e - 2.4 * sin(t)
        return (r * cos(a), r * sin(a), z), blend(A, D, step(6, 0, r) * .6 + step(0, -20, z) * .2)
    skin(wax, painted(.3, coat=.7, soft=.3), 220, 90); B.tube([(0, 0, 7), (.2, 0, 13), (1.4, 0, 18)], [1.3, 1.3, 1.1], B.mat('#3a2418', .8))


def basket():
    f = line_of([(29.5, -45), (31.5, -42), (35, -26), (38.6, -10), (41, 3)]); A, D, L = rgb('#dd9a4a'), rgb('#9a5a24'), rgb('#f2bf74'); rows, n = 6, 13
    def g(u, v):
        a = u * TAU; r, z = f(v); q = v * rows; i = min(rows - 1, int(q)); t = q - i; arch = sqrt(max(0, 1 - abs(2 * t - 1) ** 4.5)); w = cos(n * a + pi * i); w = math.copysign(abs(w) ** .55, w); r += 2.9 * w * arch + 1.4 * arch - 1; c = blend(D, A, step(-.7, .35, w)); c = blend(c, L, step(.4, 1, w) * arch * .8); c = blend(c, D, (1 - arch) * .75); c = blend(c, D, .16 * (nz(i * 3.7, 0, a * 2) + .3)); return (r * cos(a), r * sin(a), z), c
    skin(g, painted(.55, coat=.25), 520, 140); B.lathe([(38, 3), (36, -10), (29, -42), (0, -43)], B.mat('#8a5224', .8), curve=False); m = [B.mat('#eab266', .5, coat=.3), B.mat('#c98540', .5, coat=.3)]; B.ring(0, 0, -43, 31, 2.6, m[1])
    for s in range(2): N = 132; B.tube([((41.4 + 2.5 * cos(11 * TAU * i / N * 2 + s * pi)) * cos(TAU * i / N), (41.4 + 2.5 * cos(11 * TAU * i / N * 2 + s * pi)) * sin(TAU * i / N), 4 + 2.5 * sin(11 * TAU * i / N * 2 + s * pi)) for i in range(N)], 3.1, m[s], closed=True)
    for s in range(2):
        N = 64; P = []
        for i in range(N + 1): t = pi * i / N; b = i / N * TAU * 6 + s * pi; r = 2.3 * cos(b); x, z = (34 + r) * cos(t), 2 + (35 + r) * sin(t); P.append((x, 2.3 * sin(b), z))
        B.tube([(P[0][0], P[0][1], -8)] + P + [(P[-1][0], P[-1][1], -8)], 2.9, m[s])
    for k in (-1, 1): B.ring(k * 34, 0, 9.5, 5, 1.7, m[0], rot=(0, k * .12, 0)); B.ring(k * 34, 0, 12.4, 4.8, 1.7, m[1], rot=(0, k * .12, 0))


# ---------------------------------------------------------------- money
GOLD = lambda: B.mat('#f7b41f', .28, coat=.55, metal=.3)
def disc(R=41, T=11, star=True, lies=False):
    """A gold coin lying flat (its face looks up)."""
    A, D = rgb('#f3a917'), rgb('#b8690a'); n = 44; h = T / 2; g = GOLD(); calm = (lambda m: dull(m, .1)) if lies else (lambda m: m); z = .2 if lies else 1
    if lies: g = dull(B.mat('#f9b21c', .5, coat=.12, metal=.12), .3)
    def edge(u, v): a = u * TAU; k = cos(n * a); t = 2 * v - 1; q = step(1, .6, abs(t)); return ((R - .8 + .8 * k * q) * cos(a), (R - .8 + .8 * k * q) * sin(a), t * (h - 1.5)), blend(A, D, .7 * step(.3, -.7, k) * q + .1)
    skin(edge, painted(.3, coat=.5, metal=.3), 440, 14)
    for s in (1, -1): B.lathe([(R - .9, s * (h - 1.6)), (R - 1, s * (h - .2)), (R - 2.6, s * h), (R - 6.4, s * h), (R - 7.6, s * (h - .6)), (R - 8.4, s * (h - 2.6))], g, n=96, curve=False); B.lathe([(R - 8.2, s * (h - 2.5)), (R - 10, s * (h - 3)), (0, s * (h - 2.6))], calm(B.mat('#e8950f', .42 if z == 1 else .7, coat=.2 if z == 1 else 0, metal=.25 * z)), n=96, curve=False)
    if star:
        B.ring(0, 0, h - 2.8, R - 12.5, 1, calm(B.mat('#ffc93a', .3 if z == 1 else .6, coat=.5 if z == 1 else 0, metal=.3 * z)), sz=.7)
        for s in (1, -1): B.star(0, 0, 0, R * .5, calm(B.mat('#ffdc5e' if z == 1 else '#ffd24a', .32 if z == 1 else .7, coat=.5 if z == 1 else 0, metal=.1 * z)), depth=5.4, dip=.52, bevel=1.9, rot=(-pi / 2, 0, 0)).location = (0, 0, s * (h - 2.8))
def coin(turn=0.): return lambda: B.group(lambda: disc(), 0, 0, 0, rot=(pi / 2, 0, -turn))
def coins():
    def put(x, y, z, s=0, r=0.): B.group(lambda: disc(23.5, 10.4, star=bool(s), lies=True), x, y, z, rot=(0, 0, r))
    for i in range(4): put(-20 + [0, 1.6, -1.2, .8][i], 6 + [0, -1, .6, 0][i], -40.4 + i * 10.6, i == 3, i * .7)
    for i in range(2): put(21 + [0, -1.4][i], -4 + [0, .8][i], -38.6 + i * 10.6, i == 1, .3 + i * .5)
    B.group(lambda: disc(20, 9), 20, -2, 2.2, rot=(pi / 2 - .12, .22, -.3))


def note():
    def at_(x, z): return 3.4 * sin(x * .062 + .5) + .8 * sin(z * .07)
    def g(side):
        def f(u, v):
            x, z = 46 * (2 * u - 1), 24.5 * (2 * v - 1); d = min(46 - abs(x), 24.5 - abs(z)); k = .97; q = math.hypot(x, z * 1.05)
            if 4.2 < d < 5.6: k = .5
            elif d >= 5.6: k = .78 + .1 * step(-.2, .4, sin(q * .95 + 1.4 * sin(math.atan2(z, x) * 8)))
            for s in (-1, 1):
                e = math.hypot(x - s * 29.5, z)
                if e < 7.6: k = .97 if e > 6.2 or e < 3.4 else .5
                for t in (-1, 1):
                    if math.hypot(x - s * 36.6, z - t * 15) < 2.3: k = .5
            return (x, at_(x, z), z + 1.6 * sin(x * .05 + .6)), np.array([k, k, k]) * .93
        return f
    skin(g(0), zone('col', '#8cc88a', .5, .25, points=True), 330, 180, wrap=False, thick=2.6)
    z0, y0 = 1.6 * sin(.6), at_(0, 0); B.cyl(0, y0 - 1.6, z0, 15.6, 2.4, B.mat('#3f8a48', .4, coat=.4), rot=(pi / 2, 0, .2), bevel=.7); B.cyl(0, y0 - 2.4, z0, 13.8, 2.8, B.mat('#fbf2d4', .4, coat=.3), rot=(pi / 2, 0, .2), bevel=.8); B.star(0, y0 - 4.4, z0 - .4, 10, B.mat('#f7b41f', .28, coat=.6, metal=.25), depth=3.2, dip=.5, bevel=1.2, rot=(0, 0, .2))


# ---------------------------------------------------------------- fish
def fish():
    c1, c2 = '#4a9ad8', '#ffd86a'; f = line_of([(0, 47), (5, 46), (11, 42), (19, 32), (25, 16), (26, 4), (22, -10), (14, -20), (8, -26), (6, -31)]); ARC = [(-13, 8, 6.5), (-13, -5, 6.5), (-3, 14, 6.5), (-3, 1.5, 6.5), (-3, -11, 6.5), (7, 8, 6.5), (7, -5, 6.5)]
    def g(paint):
        def h(u, v):
            a = u * TAU; r, x = f(v); z, y = r * cos(a), r * .62 * sin(a); k = 1 - .2 * step(6, 26, z); q = 0
            if y < 0:
                for p, b, w in ARC: d = math.hypot(x - p, z - b); t = abs(math.atan2(z - b, x - p)); q = max(q, bell(d - w, .95) * step(1.35, 1.1, t))
                d = math.hypot(x - 11, z + 1); t = abs(math.atan2(z + 1, x - 11)); q = max(q, bell(d - 11.5, 1.2) * step(1.45, 1.2, t))
            k -= .3 * q; s = 1 - .02 * q; return (x, y * s, z * s - 1), (np.array([k, k, k]) * .92 if paint is None else blend(paint, rgb('#e9d3ae'), q * .7 + step(-14, -26, z) * .2))
        return h
    lo, hi = .5 - .165, .5 + .165                                          # the belly: this part of the way round (u = 0 is the back)
    skin(g(None), zone('col', c1, .22, 1, points=True), 200, 150, u=(hi - 1, lo), wrap=False); skin(g(rgb('#fff6e4')), painted(.25, coat=1), 80, 150, u=(lo, hi), wrap=False)
    m, d = zone('col2', c2, .35, .6), zone('col2', c2, .35, .6, k=.8)
    B.flat([(-24, 1), (-33, 12), (-47, 24), (-50, 20), (-43, 8), (-41, -2), (-44, -12), (-50, -22), (-46, -26), (-33, -12), (-25, -4)], 8, m, curve=True, bevel=3.2)
    for q in [((-31, -3.9, 3), (-37, -4.2, 9), (-43, -3.6, 16)), ((-31, -3.9, -3), (-37, -4.2, -10), (-43, -3.6, -17)), ((-31, -4.2, 0), (-38, -4.2, -1))]: B.tube(q, .85, d)
    B.flat([(-10, 16), (-5, 29), (6, 37), (20, 35), (25, 30), (22, 22), (22, 14)], 7, m, curve=True, bevel=2.8)
    for q in [((0, -3.6, 24), (4, -3.6, 32)), ((8, -3.6, 25), (12, -3.6, 33)), ((15, -3.6, 24), (19, -3.6, 31))]: B.tube(q, .85, d, smooth=False)
    B.flat([(-2, -20), (-3, -29), (4, -35), (14, -34), (15, -28), (14, -18)], 6, m, curve=True, bevel=2.4)
    B.group(lambda: [B.flat([(4, 3), (-3, 6), (-14, 2), (-17, -5), (-9, -7), (2, -4)], 5, m, curve=True, bevel=2.2), B.tube([(-3, -2.6, .5), (-11, -2.6, -1.6)], .8, d)], 12, -18.4, -9, rot=(0, -.35, .22))
    B.ball(30, -10.4, 6, 7.4, B.mat('#fffdf6', .15, coat=1), 1, .62, 1, rot=(0, 0, .3)); B.ball(32.2, -14.2, 6, 4.5, B.mat('#23130f', .1, coat=1), 1, .5, 1.12, rot=(0, 0, .3)); B.ball(30.6, -16.6, 8.2, 1.5, B.mat('#ffffff', glow=1)); B.ball(33.8, -16, 4, .8, B.mat('#ffffff', glow=1))
    B.tube([(33.4, -10.6, -6.6), (37.6, -8.4, -8.6), (42.6, -6, -5.6)], [.7, 1.1, .7], B.mat('#7a2f34', .6)); B.ball(27, -13.6, -5.4, 4, B.mat('#f58e8a', .5), 1.1, .3, .7, rot=(0, 0, .22))


# name: (function, how much the camera looks down)
def up(fn, k): return lambda: B.group(fn, 0, 0, k)                        # stands a little higher: with a camera that looks down the front of a round thing goes below y = 45
PICS = {'apple': (apple, 12), 'carrot': (carrot, 6), 'egg': (up(egg, 1), 6), 'bread': (bread, 14), 'orange': (orange, 14), 'lemon': (lemon, 6), 'melon': (melon, 10), 'fish': (fish, 5), 'cake': (up(cake, 7), 19), 'basket': (up(basket, 7), 15), 'candle': (up(candle, 4), 17), 'teapot': (up(teapot, 3), 13), 'tomato': (up(tomato, 2), 18),
        'cheese': (up(cheese, 7), 27), 'milk': (up(milk, 3), 9), 'coin': (coin(), 3), 'coins': (up(coins, 7), 25), 'note': (note, 4), 'pot': (up(pot, 6), 21), 'cup': (cup, 16)}
TURNS = [25, 45, 62, 76, 90]                                               # the coin on its way round; live/food.js knows these numbers
for q in TURNS: PICS['coin~%d' % q] = (coin(math.radians(q)), 3)


def grey(path):
    """The picture of a zone in grey, its shade a little warm."""
    from PIL import Image
    im = Image.open(path).convert('RGBA'); g = im.convert('RGB').convert('L'); Image.merge('RGBA', (g.point(lambda v: round(255 * (v / 255) ** .9)), g, g.point(lambda v: round(255 * (v / 255) ** 1.1)), im.getchannel('A'))).save(path)


def shine(name, fn, folder, pitch):
    """Adds the shine of the zones to the plain picture (see the top of the file)."""
    from PIL import Image
    j = json.load(open(os.path.join(folder, name + '.json'))); SHINE[0] = True; B.reset(); fn(); SHINE[0] = False; zones = B._zones(); base = os.path.join(folder, name + '.png'); im = np.asarray(Image.open(base).convert('RGBA'), float) / 255; pre = np.dstack([im[..., :3] * im[..., 3:], im[..., 3:]])
    lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
    for z in j['zones']:
        for q, os_ in zones.items():
            for o in os_: o.is_holdout = q != z
        p = os.path.join(folder, '_shine.png'); B.shoot(p, box=tuple(j['box']), px=j['px'], pitch=pitch)
        for o in [o for o in bpy.context.scene.objects if o.type in ('LIGHT', 'CAMERA')]: bpy.data.objects.remove(o)
        s = np.asarray(Image.open(p).convert('RGBA'), float) / 255; g = np.asarray(Image.open(os.path.join(folder, f'{name}@{z}.png')).convert('RGBA'), float) / 255; d = g[..., :3] * rgb(j['tints'][z]); add = (srgb(np.clip(lin(d) + lin(s[..., :3]), 0, 1)) - d).clip(0, 1).mean(axis=2) * s[..., 3]
        pre += np.dstack([add, add * .985, add * .95, add]); os.remove(p)
    a = np.clip(pre[..., 3:], 0, 1); out = np.dstack([np.clip(pre[..., :3] / np.maximum(pre[..., 3:], 1e-6), 0, 1), a]); Image.fromarray((out * 255).round().astype('uint8'), 'RGBA').save(base)


def make(names, folder):
    from PIL import Image
    for n in names:
        fn, pitch = PICS[n]; B.render(n, fn, folder, pitch=pitch); j = json.load(open(os.path.join(folder, n + '.json')))
        for z in j['zones']: grey(os.path.join(folder, f'{n}@{z}.png'))
        if j['zones']: shine(n, fn, folder, pitch)
        al = None
        for z in [''] + ['@' + z for z in j['zones']]: a = np.asarray(Image.open(os.path.join(folder, n + z + '.png')).getchannel('A'), int); al = a if al is None else al + a
        ys, xs = np.where(al > 40); k = j['px']; print('BOX', n, 'x %.0f..%.0f  y %.0f..%.0f' % (xs.min() / k - 70, xs.max() / k - 70, ys.min() / k - 70, ys.max() / k - 70), flush=True)


if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(PICS); make(names, out)
