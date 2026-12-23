"""The things of the Seaside Cafe (atlas b_cafe) and of Hana's Harvest (atlas b_apple): plates, foods, the layers of a sandwich, the bits of a pizza, meat on the grill, the stove, the
menu board, the fridge; fruit, baskets, the places of the baskets, the things that hang in the trees.

  OUT=<folder> tools/boards/blend.sh tools/boards/b_food.py cafe|apple|<name,...>      then   python tools/boards/pack.py <folder>/cafe b_cafe    and    ... <folder>/apple b_apple

Names get cf_ or hv_ in front (all atlases share one list of names). A picture of a food in bread stands with its front edge on the line 0 and goes up; its width is 102 (cafe_art.js draws it a little wider for toast)."""
import math, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, random
import b3d as B, scenes_food as F
M, ball, box, cyl, lathe, flat, ring = B.mat, B.ball, B.box, B.cyl, B.lathe, B.flat, B.ring
def tube(pts, r, m, **k):
    """B.tube, but two radii are enough for any number of points."""
    if isinstance(r, list) and len(r) != len(pts): n = len(pts) - 1; r = [r[0] + (r[-1] - r[0]) * i / n for i in range(n + 1)]
    return B.tube(pts, r, m, **k)
sin, cos, pi = math.sin, math.cos, math.pi
CAFE, APPLE = {}, {}
def pic(name, w=60, h=60, pitch=10, to=CAFE, **k): return lambda fn: to.setdefault(name, (fn, dict(dict(box=(-w, -h, w, h), pitch=pitch, light=.72 if pitch > 20 else .82), **k)))
def grid(fn, m, nu=60, nv=16, thick=1.6): o = F.sheet(fn, m, nu, nv, thick); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; return o
def tilted(fn, x, y, z, a, turn=0.): return B.group(fn, x, y, z, 1., (a, turn, 0))


# ---------------------------------------------------------------- plates, bread, the base of a pizza, the bowl
CHINA = lambda: M('#fbfdff', .22, coat=1)
def dish(r, z=0.): lathe([(0, 0), (r * .58, 0), (r * .62, 1), (r * .97, 6), (r, 7.4), (r * .97, 8), (r * .66, 3.4), (r * .6, 2.6), (0, 2.6)], CHINA(), 0, 0, z); ring(0, 0, z + 6.6, r * .9, .9, M('#58b2cc', .3, coat=1))
pic('plate', 92, 30)(lambda: dish(86, -6))


@pic('pizza', 92, 44, 21, light=.66)
def _pizza():
    dish(88, -12); c = B.rough(lathe([(0, 0), (70, 0), (79, 3), (80.5, 8), (77, 12.4), (71, 12), (67, 8), (0, 8)], M('#e6a350', .62, coat=.15, bump=.3, bump_size=9, second='#c67c30'), 0, 0, -8), .9, .05, 2, 1)
    for i in range(16): a = i * 2 * pi / 16 + .2; ball(cos(a) * 75, sin(a) * 75, 3.4, 6 + (i * 7 % 3), M(('#f0bc6c', '#d8923e', '#e8ac58')[i % 3], .6, bump=.3), 1.3, 1.3, .55)
    B.rough(lathe([(0, 0), (62, 0), (68, 2), (66, 4.4), (0, 5)], M('#c22a18', .75, bump=.15, bump_size=10, second='#a02010'), 0, 0, -1), 1.2, .06, 5, 1)
    for i in range(22): a, r = i * 2.4, 60 * math.sqrt((i + .5) / 22); ball(cos(a) * r, sin(a) * r, 3.4, 5.5, M('#d8402a', .7), 1.3, 1.3, .28)


def bowl(half):
    m = M('#3a9ab0', .25, coat=1); o = lathe([(0, 0), (23, 0), (24, 2), (40, 10), (58, 27), (66, 45), (65.4, 47), (63, 46), (55, 30), (38, 14), (0, 7)], m, 0, 0, -30, n=64)
    o.scale.z = .78; st = [ring(0, 0, -30 + z * .78, r, t, M(c, .25, coat=1)) for z, r, t, c in ((20.6, 51.6, 2.6, '#ffffff'), (29.5, 59.4, 1.6, '#bfeaf2'))]
    if half:
        for q in [o] + st:
            bm = bmesh.new(); bm.from_mesh(q.data); dy = 0; bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > .6], context='VERTS'); bm.to_mesh(q.data); bm.free()
pic('bowl', 74, 40, 13)(lambda: bowl(False)); pic('bowl_front', 74, 40, 13)(lambda: bowl(True))

CRUST, CRUMB = lambda: M('#dd9240', .5, coat=.3, bump=.2, bump_size=5, second='#c87a2c'), lambda: M('#fbe6bb', .85, bump=.45, bump_size=12, second='#f2d49c')
def deep(o, k=.55): o.scale = (1, k, 1); return o
@pic('bun_under', 62, 30)
def _(): deep(lathe([(0, 0), (40, 0), (51, 4), (54, 9), (53, 13), (50, 14), (0, 14)], CRUST(), 0, 30, 0)); deep(lathe([(0, 12.6), (51, 12.6), (52, 14), (50, 15.2), (0, 15.4)], CRUMB(), 0, 30, 0))
@pic('bun_over', 62, 52)
def _():
    deep(lathe([(0, 0), (51, 0), (54, 2), (0, 2.4)], CRUMB(), 0, 30, 0)); deep(lathe([(0, 1.4), (54, 1.6), (56.4, 7), (54, 17), (45, 28), (28, 36), (0, 39)], M('#e39a44', .36, coat=.7, bump=.12, bump_size=4, second='#d08230'), 0, 30, 0))
    for i in range(30):
        a, r = i * 2.4, 46 * math.sqrt((i + .5) / 30); z = 39.6 - (r / 46) ** 2.4 * 13; q = r / 46; ball(cos(a) * r, 30 + sin(a) * r * .55, z, 2.7, M('#fff4d6', .5, coat=.2), 1.15, .62, .42, rot=(-sin(a) * q * .8, cos(a) * q * .6, a + i))
@pic('bread_under', 70, 30)
def _(): box(0, 26, 7, 122, 52, 14, M('#c87e38', .6, bump=.3, bump_size=6, second='#b0682a'), 5); box(0, 25, 8, 113, 52.6, 8.8, CRUMB(), 3)
@pic('bread_over', 70, 56)
def _():
    box(0, 26, 8, 122, 52, 16, M('#d08a42', .55, coat=.1, bump=.3, bump_size=6, second='#b87030'), 6); box(0, 25, 7, 113, 52.6, 8, CRUMB(), 3); ball(0, 14, 22, 5.6, M('#7a9a3a', .25, coat=1), 1.1, 1, .9); ball(0, 8.8, 22, 2.1, M('#e0503c', .4, coat=.6)); cyl(0, 14, 34, .9, 22, M('#e8c48a', .5)); ball(0, 14, 46, 3.4, M('#e2412f', .25, coat=1))


# ---------------------------------------------------------------- what lies in the bread
@pic('l_cheese', 62, 26)
def _():
    m = M('#ffc933', .35, coat=.4, soft=.2); box(0, 24, 4.6, 106, 48, 5, m, 2.2)
    for x, w, d in ((-37, 15, 9), (-9, 17, 13), (19, 14, 8), (41, 11, 11)): flat([(-w, 0), (-w * .72, -d * .5), (-w * .2, -d), (w * .3, -d * .95), (w * .75, -d * .45), (w, 0), (0, 4)], 4.4, m, curve=True, x=x, y=-1.4, z=5, bevel=1.9)
@pic('l_tomato', 62, 26)
def _():
    for i, x in enumerate((-34, 0, 34)):
        def one(): lathe([(0, 0), (16, 0), (18, 1.6), (18, 6), (16, 7.6), (0, 7.6)], M('#e03a28', .25, coat=1), 0, 0, 0); cyl(0, 0, 4, 15.4, 8, M('#ff6a4c', .3, coat=.7), bevel=.6); [ball(cos(q * pi / 2.5 + .3) * 8.6, sin(q * pi / 2.5 + .3) * 8.6, 8, 3.5, M('#ffa878', .3, coat=.8), 1.2, 1, .3) for q in range(5)]
        tilted(one, x, 10 + (i % 2) * 2, 5.6, .42)
@pic('l_lettuce', 70, 26)
def _():
    def leaf(u, v): x = -60 + 120 * u; e = abs(2 * u - 1) ** 6; k = (1 - v) ** 2; return (x + sin(v * 9 + u * 30) * .6, -4 + 44 * v + e * 16 * (1 - v), 6.4 + (1.6 * sin(u * 46) + 1.4 * sin(u * 29 + 1)) * (.3 + k) - k * 5.6 * (1 - e))
    grid(leaf, M('#7fd050', .4, coat=.4, soft=.25, bump=.2, second='#5cb63c'), 110, 12, 1.8)
    def two(u, v): x = -54 + 108 * u; k = (1 - v) ** 2; return (x, 1 + 36 * v, 9 + 1.5 * sin(u * 37 + 2) * (.3 + k) - k * 4)
    grid(two, M('#a6e070', .4, coat=.4, soft=.25), 100, 10, 1.6)
@pic('l_ham', 66, 26)
def _():
    for q, (z, y0, c) in enumerate(((4.4, -2, '#ee7d92'), (7.6, 2, '#ea6c84'))):
        def slab(u, v, z=z, y0=y0, q=q): e = abs(2 * u - 1) ** 5; k = (1 - v) ** 2; return (-55 + 110 * u, y0 + 40 * v + e * 14 * (1 - v), z + (1.5 * sin(u * 21 + q * 2) - 3.6 * (1 - e)) * k)
        grid(slab, M(c, .4, coat=.45, soft=.2, second=B.lighter(c, .3)), 80, 10, 2.2)
        def fat(u, q=q, z=z, y0=y0): e = abs(2 * u - 1) ** 5; return (-55 + 110 * u, y0 - .8 + e * 14, z + 1.5 * sin(u * 21 + q * 2) - 3.6 * (1 - e))
        tube([fat(i / 26) for i in range(27)], 1.15, M('#fff0ea', .5, coat=.3))
@pic('l_egg', 66, 28)
def _():
    w = M('#ffffff', .3, coat=.7); [ball(x, y, z, r, w, 1.25, .9, .3) for x, y, z, r in ((-34, 14, 4, 20), (-12, 9, 4, 20), (12, 8, 3.8, 21), (35, 13, 4, 19), (0, 26, 4, 26))]; [ball(x, -3 + abs(x) * .05, 1.4, 5, w, 1.5, .8, .8) for x in (-26, 4, 30)]
    ball(-2, 10, 7, 15, M('#ffb41e', .18, coat=1), 1.25, .9, .62)
@pic('l_cucumber', 62, 26)
def _():
    for i in range(5):
        def one(): cyl(0, 0, 0, 13, 5, M('#3d9640', .4, coat=.5), bevel=1.2); cyl(0, 0, .3, 11.4, 5.2, M('#cdeca0', .4, coat=.5), bevel=.8); cyl(0, 0, .6, 6, 5.2, M('#e6f8c8', .4, coat=.5), bevel=.6); [ball(cos(q * pi / 3) * 4.4, sin(q * pi / 3) * 4.4, 3.2, 1.2, M('#a6cc78', .5), 1.5, .9, .4, rot=(0, 0, q * pi / 3)) for q in range(6)]
        tilted(one, -42 + i * 21, 8 + (i % 2) * 3, 5.6, .72)
@pic('l_onion', 64, 26)
def _():
    for i in range(4):
        def one(): [ring(0, 0, 0, r, 1.9, M(c, .3, coat=.7), sx=1) for r, c in ((15, '#b254a8'), (12, '#fff2fb'), (7.6, '#e2a6dc'))]
        tilted(one, -42 + i * 28, 9 + (i % 2) * 3, 5, .5)
DONE = {'beef': {'raw': ('#e2737c', '#f0a4a8'), 'right': ('#a85a2e', '#8a4522'), 'well': ('#6a3318', '#54260f'), 'burnt': ('#332822', '#221a16')}, 'chicken': {'raw': ('#f7b9a4', '#ee9f8a'), 'right': ('#e8a94c', '#d08c30'), 'well': ('#9c5a22', '#824614'), 'burnt': ('#332822', '#221a16')}, 'fish': {'raw': ('#a6c8dc', '#86aec8'), 'right': ('#f0c676', '#dca850'), 'well': ('#a86a2e', '#8c5220'), 'burnt': ('#332822', '#221a16')}}
MARK = {'raw': None, 'right': '#5a2a12', 'well': '#2c1208', 'burnt': '#0e0a08'}
def cooked(what, how): a, b = DONE[what][how]; return M(a, .62 if how != 'burnt' else .8, coat=.12 if how in ('raw', 'right') else .06, bump=.7 if what == 'beef' else .35, bump_size=9 if what == 'beef' else 6, second=b)
for _w in DONE:
    for _d in DONE[_w]:
        def _fn(w=_w, d=_d):
            m = cooked(w, d); h = {'beef': 17, 'chicken': 14, 'fish': 12}[w]; B.rough(box(0, 24, h / 2, 100, 46, h, m, 7), 1.6 if w == 'beef' else .8, .09, 3, 2)
            if MARK[d]: [box(-38 + i * 15.2, 24, h / 2 + .4, 3.4, 49.4, h * .86, M(MARK[d], .7), 1.6, rot=(0, .16, 0)) for i in range(6)]
            elif w == 'fish': [ring(-36 + i * 14, .6, h / 2 - 1, 4, .7, M('#6c98b4', .4, coat=.5), rot=(pi / 2, 0, 0)) for i in range(6)]
            else: [ball(-40 + i * 13, .8, h * (.35 + .3 * (i % 2)), 2.4, M('#ffe6e2', .4, coat=.5), 1.6, .5, .5) for i in range(7)]
        pic(f'l_{_w}_{_d}', 62, 30)(_fn)


# ---------------------------------------------------------------- the same meat seen from above on the grill, and in small pieces
def marks(d, xs, rx, ry, z, w=3.4):
    if MARK[d]: [box(x, 0, z, w, 2 * ry * math.sqrt(max(.05, 1 - (x / rx) ** 2)) * .92, 3, M(MARK[d], .75), 1.3, rot=(0, 0, -.42)) for x in xs]
for _d in MARK:
    def _beef(d=_d):
        m = cooked('beef', d); B.rough(lathe([(0, 0), (23, 0), (27, 4), (27, 9), (22, 13), (0, 14)], m, 0, 0, -7), 1.5, .09, 3, 1); marks(d, (-15, -5, 5, 15), 27, 27, 6.6)
        if d == 'raw': [ball(cos(i * 2.4) * 18 * math.sqrt((i + .5) / 9), sin(i * 2.4) * 18 * math.sqrt((i + .5) / 9), 6.6, 2.4, M('#ffe2e0', .4, coat=.5), 1.6, 1, .4) for i in range(9)]
    def _chicken(d=_d):
        m = cooked('chicken', d); B.blob([(-11, 0, 0, 17), (-2, -3, 0, 15), (7, -7, -1, 10), (14, -10, -2, 7)], m, 1.3); bone = M('#fff4dc' if d != 'burnt' else '#8a7c70', .4, coat=.5); tube([(12, -9, -2), (26, -16, -2)], [3.8, 3], bone); ball(28, -13, -2, 4.4, bone); ball(27, -20, -2, 4.4, bone)
        if MARK[d]: [tube([(x - 5, -13, 14 - abs(x + 10) * .5), (x, -1, 19 - abs(x + 10) * .42), (x + 5, 11, 14 - abs(x + 10) * .5)], 1.6, M(MARK[d], .75)) for x in (-18, -8, 2)]
    def _fish(d=_d):
        m = cooked('fish', d); o = ball(-5, 0, 0, 21, m, 1.12, .82, .42); fin = M(DONE['fish'][d][1], .4, coat=.4, second=B.darker(DONE['fish'][d][1], .2)); flat([(-3, 0), (12, 13), (15, 11), (11, 0), (15, -11), (12, -13)], 4, fin, x=15, z=0, bevel=1.4, rot=(-pi / 2, 0, 0)); flat([(-8, 0), (6, 0), (3, 7), (-4, 8)], 3, fin, x=-3, y=15, z=0, bevel=1.1, rot=(-pi / 2, 0, 0))
        ball(-20, -3, 6, 3.2, M('#ffffff', .2, coat=1)); ball(-20.6, -4, 8.2, 1.7, M('#2a2024', .2, coat=1)); tube([(-13, 12, 5), (-10.5, 0, 9.4), (-13, -13, 4)], .9, M(B.darker(DONE['fish'][d][1], .35), .5))
        if MARK[d]: [tube([(x - 4, -13, 5.4), (x, 0, 9.6 - abs(x + 1) * .16), (x + 4, 12, 5.4)], 1.5, M(MARK[d], .75)) for x in (-5, 3, 10)]
        else: [ring(x, y, 8.8 - abs(y) * .24 - abs(x + 3) * .1, 3, .55, M('#6c98b4', .4, coat=.6)) for x, y in ((-5, -5), (-5, 5), (1, 0), (2, 9), (2, -9), (8, -4), (8, 5))]
    pic(f'm_beef_{_d}', 38, 28, 38)(_beef); pic(f'm_chicken_{_d}', 38, 28, 42)(_chicken); pic(f'm_fish_{_d}', 38, 28, 52)(_fish)
    for _w in DONE:
        def _piece(w=_w, d=_d): B.rough(box(0, 0, 0, 22, 12, 7, cooked(w, d), 3), .7, .15, 2, 1); MARK[d] and [box(x, 0, .5, 2, 12.6, 7, M(MARK[d], .75), .8, rot=(0, 0, .3)) for x in (-6, 0, 6)]
        pic(f'h_{_w}_{_d}', 16, 13, 40)(_piece)


# ---------------------------------------------------------------- the foods on the shelf (about 60 wide) and their bits on a pizza or a salad
def slice_of(x, y, z, r, skin, flesh, mid=None, h=5., a=1.25, turn=.2):
    def make(): cyl(0, 0, 0, r, h, M(skin, .3, coat=.9), bevel=h * .3); cyl(0, 0, .5, r * .86, h, M(flesh, .6, coat=.12), bevel=.6); mid and mid(r, h / 2 + .5)
    return B.group(make, x, y, z, 1., (a, 0, turn))
def seeds(col, n, d, s, base=None):
    def f(r, z): base and cyl(0, 0, z - .8, r * .5, 2, M(base, .4, coat=.5), bevel=.5); [ball(cos(i * 2 * pi / n) * r * d, sin(i * 2 * pi / n) * r * d, z, r * s, M(col, .35, coat=.7), 1.5, .85, .35, rot=(0, 0, i * 2 * pi / n)) for i in range(n)]
    return f
CUKE, TOM = seeds('#a2c874', 7, .34, .1, '#e8f8cc'), seeds('#ff9a5c', 5, .5, .2)
def leaf_of(cx, cz, w, h, y, m, waves=5, amp=2.2, lean=0.): return grid(lambda u, v: (cx + (u - .5) * w * (.45 + .75 * sin(min(1, v * 1.1) * pi * .62)) + lean * v * h, y - 6 * sin(u * pi) * v + amp * sin(u * waves * 2 * pi + v * 5) * (.2 + v) * .9, cz + h * v + amp * .6 * sin(u * waves * 2 * pi) * v), m, 60, 16, 1.6)
@pic('f_lettuce', 40, 40, 50)
def _():
    a, b, c = M('#4fae40', .45, coat=.4, soft=.2, second='#6cc452'), M('#7dcf50', .45, coat=.4, soft=.2, second='#94dc62'), M('#c2ec84', .45, coat=.4, soft=.2)
    def ruff(R, z0, h, m, n, y, tw=0., lean=.5):
        for i in range(n):
            t = i * 2 * pi / n + tw; g = lambda: grid(lambda u, v: ((u - .5) * R * 1.3 * (.35 + .9 * sin(v * 2.2)), R * .3 + R * .62 * v ** 1.3 + 1.6 * sin(u * 25 + v * 4) * v, h * v ** .8 + 1.8 * sin(u * 31) * v), m, 34, 10, 1.4); B.group(g, 0, y, z0, 1., (0, 0, t))
    ruff(31, -12, 10, a, 8, 0); ruff(26, -11, 17, b, 7, 0, .5); ruff(17, -8, 21, b, 6, 0, .2); ruff(10, -6, 22, c, 5, 0, .6); ball(0, 0, 2, 11, c)
@pic('f_ham', 36, 30)
def _():
    for x, y, z, r in ((-8, 6, 5, .25), (8, -4, -5, -.15)):
        def one(): lathe([(0, 0), (22, 0), (24, 2), (24, 4), (22, 6), (0, 6)], M('#ffe9e4', .5, coat=.3), 0, 0, 0).scale = (1, .78, 1); lathe([(0, 0), (20, 0), (21, 3), (20, 6.6), (0, 7)], M('#ea6f88', .45, coat=.4, second='#f293a4'), 0, 0, 0).scale = (1, .76, 1); [tube([(-13, q, 7), (-3, q + 3, 7.2), (7, q + 1, 7.2), (14, q + 4, 7)], .9, M('#ffc6ce', .5)) for q in (-8, -1, 6)]
        B.group(one, x, y, z, 1., (1.05, r, 0))
@pic('f_egg', 36, 30, 55)
def _(): w = M('#ffffff', .28, coat=.8); B.blob([(0, 0, 0, 19), (-15, 5, -1, 13), (13, 9, -1, 12), (16, -7, -1, 12), (-9, -12, -1, 13), (4, -14, -1, 11), (0, 14, -1, 11)], w, 1.4).scale = (1.05, 1.05, .3); ball(0, 0, 3.6, 12.6, M('#ffb31c', .16, coat=1), 1, 1, .62)
@pic('f_cucumber', 38, 30)
def _():
    g = M('#3c9440', .35, coat=.6, bump=.2, second='#57ae50'); tube([(-26, 8, 10), (-4, 8, 14), (17, 8, 3)], [10.4, 11, 10.6], g); [ball(-24 + i * 6, -2.4, 11 + 4 * sin(i * 2.1) + i * .1, 1.3, M('#8ed078', .4)) for i in range(6)]
    slice_of(16, -4, -8, 15, '#3c9440', '#c6ea98', CUKE, turn=-.1); slice_of(-11, -8, -13, 12.6, '#3c9440', '#c6ea98', CUKE, turn=.15)
@pic('f_onion', 38, 32)
def _():
    m = M('#a84aa0', .3, coat=.8, stripes=('#c070b8', .2, 'X'), second='#c878c0'); lathe([(0, -21), (6, -21), (18, -13), (21, 0), (15, 11), (5, 17), (2.4, 24), (0, 25)], m, -11, 4, 0); tube([(-11, 4, 22), (-12, 4, 29)], [2.4, 1.2], M('#d8b06a', .7)); [tube([(-11, 4, -20), (-11 + k * 4, 2, -24)], .8, M('#d8c090', .7)) for k in (-1, 0, 1)]
    def cut(): ball(0, 0, 0, 17, M('#a84aa0', .3, coat=.8), 1, 1, .5); [cyl(0, 0, 3 + i * .5, r, 6, M(c, .3, coat=.6), bevel=.5) for i, (r, c) in enumerate(((15.6, '#fff4fc'), (12, '#dc9cd6'), (10.8, '#fff4fc'), (7.2, '#dc9cd6'), (6, '#fff4fc'), (2.8, '#dc9cd6')))]
    B.group(cut, 15, -8, -7, 1., (1.25, 0, -.15))
@pic('f_mushroom', 36, 32)
def _():
    w = M('#fff1d8', .6, coat=.2, soft=.2); lathe([(0, -24), (10, -24), (8.6, -12), (8, 2), (0, 3)], w, -6, 4, 0); lathe([(0, 0), (8, -1), (25, -3), (28, 1), (24, 12), (13, 20), (0, 22)], M('#c4864e', .4, coat=.5, second='#a86a36'), -6, 4, 2)
    lathe([(0, -9), (5.6, -9), (4.6, 0), (0, 1)], w, 19, -6, -15); lathe([(0, 0), (4, -1), (12, -1.6), (14, 1), (11, 7), (0, 11)], M('#d29a62', .4, coat=.5), 19, -6, -14); ball(-16, -13, 14, 4, M('#f4d2a4', .5), 1.3, .5, .7, rot=(0, .5, 0))
@pic('f_pepper', 34, 34)
def _():
    m = M('#3fb03a', .2, coat=1, second='#58c24c'); [ball(cos(a) * 11, sin(a) * 10, z, 15, m, .92, .92, 1.55) for a, z in ((-2.5, -4), (-.6, -4), (-1.57, -5), (.8, -2), (2.3, -2))]; g = M('#2f7a34', .5); lathe([(0, 0), (8, 0), (6, 3), (0, 4)], g, 0, 0, 14); tube([(0, 0, 15), (1, -1, 22), (6, -1, 28)], [3.4, 3, 3.6], g)
@pic('f_olives', 36, 38)
def _():
    def olive(x, y, z, col, r, hole='#e0503c'): B.group(lambda: (ball(0, 0, 0, 11, M(col, .14, coat=1), 1.32, 1, 1), ball(13, 0, 0, 3.6, M(hole, .4, coat=.5), .6, 1, 1), ring(13, 0, 0, 3.8, 1, M(col, .2, coat=1), rot=(0, pi / 2, 0))), x, y, z, 1., (0, r, -.5))
    olive(-15, 0, 0, '#9ab63a', -.5); olive(16, 2, 1, '#3a3050', .3, '#f0d9a0'); olive(1, -8, -14, '#3a3050', -.1, '#f0d9a0'); tube([(-20, 6, 18), (0, 6, 24), (18, 6, 14)], 1.3, M('#7a6a3a', .6)); [ball(x, 5, z, 9, M('#6fa044', .45, coat=.4), 1, .3, .42, rot=(0, r, 0)) for x, z, r in ((-15, 23, .5), (6, 26, -.5), (15, 21, .7))]
@pic('f_corn', 34, 36)
def _():
    def cob():
        lathe([(0, -24), (9, -23), (12, -10), (11, 8), (6, 22), (0, 26)], M('#f2b820', .5), 0, 0, 0)
        for r in range(14):
            z = -21 + r * 3.4; R = 12.4 * math.sqrt(max(.05, 1 - ((z + 8) / 35) ** 2)); [ball(cos(a) * R, sin(a) * R, z, 2.35, M(('#ffd83c', '#ffe05a')[(k + r) % 2], .22, coat=1), 1, 1, .84) for k in range(16) for a in [(k + r % 2 * .5) * 2 * pi / 16] if sin(a) < .4]
        for k, c in ((-1, '#5cb84e'), (1, '#74c85a'), (-.2, '#4fa844')): grid(lambda u, v, k=k: (k * (9 + 9 * sin(v * 2.4)) + (u - .5) * 13 * sin(.5 + v * 2.4), -9 * sin(u * pi) - 3 + 5 * abs(k), -27 + 32 * v), M(c, .5, coat=.3), 16, 14, 1.4)
    B.group(cob, 0, 0, 0, 1., (0, .42, 0))
def bit(name, w=16, h=14, pitch=48): return pic('b_' + name, w, h, pitch)
@bit('cheese', 26, 18, 40)
def _(): B.blob([(-13, 0, 0, 9), (-3, 5, 0, 9), (8, 3, 0, 9), (16, -1, 0, 7), (3, -5, 0, 9), (-7, -5, 0, 7)], M('#ffd54e', .25, coat=.8, soft=.2), 1.2).scale = (1, 1, .34)
bit('tomato')(lambda: slice_of(0, 0, 0, 12, '#e03a28', '#e9492e', TOM, 4, 0, 0)); bit('cucumber')(lambda: slice_of(0, 0, 0, 11, '#3c9440', '#c6ea98', CUKE, 4, 0, 0)); bit('carrot')(lambda: slice_of(0, 0, 0, 9, '#ea7418', '#ff9e3e', lambda r, z: cyl(0, 0, z - .6, r * .4, 1.8, M('#ffc476', .4, coat=.6), bevel=.4), 5, 0, 0))
@bit('mushroom')
def _(): flat([(-4, 0), (-4.6, -11), (4.6, -11), (4, 0), (13, 1), (12.6, 7), (6, 12), (-6, 12), (-12.6, 7), (-13, 1)], 4, M('#fff0d6', .6, coat=.3), bevel=1.4, rot=(-pi / 2, 0, 0)); tube([(-12.4, 2, 1), (-9, 9, 1), (0, 12, 1), (9, 9, 1), (12.4, 2, 1)], 1.7, M('#b87a44', .5, coat=.3)); tube([(-7, 2, 2), (0, 4.4, 2), (7, 2, 2)], .9, M('#c89a6a', .6))
@bit('ham')
def _(): box(0, 0, 0, 22, 17, 4, M('#ea6f88', .45, coat=.4, second='#f293a4'), 1.6, rot=(0, 0, .2)); tube([(-7, -2, 2.2), (0, 1, 2.4), (7, 1, 2.2)], .8, M('#ffc6ce', .5))
bit('pepper')(lambda: (ring(0, 0, 0, 9, 2.4, M('#3fb03a', .2, coat=1)), [ball(cos(i * pi / 2 + .5) * 7.6, sin(i * pi / 2 + .5) * 7.6, 0, 2.2, M('#a8e08c', .3, coat=.6)) for i in range(4)])); bit('olives')(lambda: ring(0, 0, 0, 5.4, 3.1, M('#3a3050', .15, coat=1))); bit('onion')(lambda: (ring(0, 0, 0, 9, 1.8, M('#b254a8', .3, coat=.8)), ring(0, 0, .3, 7, 1.4, M('#fff2fb', .3, coat=.6))))
@bit('lettuce', 20, 18, 30)
def _(): grid(lambda u, v: ((u - .5) * 30 * (.4 + .7 * sin(min(1, v * 1.15) * pi * .7)) + 1.2 * sin(v * 14), -11 + 24 * v, 2 + 2 * sin(u * 19) * (.3 + v) + 5 * v), M('#74cc4c', .4, coat=.45, soft=.25, second='#98de68'), 34, 14, 1.4); tube([(0, -11, 3), (0, 0, 5), (0, 9, 9)], [1.5, .6], M('#d8f4b0', .5))
@bit('corn')
def _(): [ball(x, y, z, 4, M('#ffd634', .2, coat=1), 1, .85, .9) for x, y, z in ((-7, 2, 0), (0, 6, 0), (7, 1, 0), (0, -4, 0), (-1, 1, 4))]
@bit('egg')
def _(): B.ball(0, 0, 0, 12, M('#ffffff', .3, coat=.7), 1.12, .86, .5); ball(0, 0, 3.6, 6.4, M('#ffbe28', .4, coat=.3), 1.05, .92, .62)
@bit('beef')
def _(): B.rough(ball(0, 0, 0, 8.6, cooked('beef', 'right'), 1.1, .9, .7), .9, .12, 1, 1)


# ---------------------------------------------------------------- furniture of the kitchen
IRON, STEEL = lambda: M('#3f4048', .45, metal=.25, coat=.2, bump=.12, bump_size=14), lambda: M('#a4a9b4', .32, metal=.55, coat=.3)
def body(): box(0, 12, 0, 330, 24, 126, STEEL(), 10); box(0, -1, 0, 318, 5, 114, M('#c0c5ce', .35, metal=.4, coat=.3), 6); [cyl(x, -4, z, 2.6, 3, M('#7c818c', .3, metal=.7), rot=(pi / 2, 0, 0), bevel=.8) for x in (-155, 155) for z in (-53, 53)]
@pic('stove', 170, 70, 0, px=2)
def _():
    body()
    for k in (0, 1):
        x0 = -157 + k * 159; cx = x0 + 77.5; box(cx, -3, -25, 155, 10, 68, M('#26262c', .5, metal=.2), 9); box(cx, -7, -25, 147, 6, 60, IRON(), 6); [cyl(x0 + 11 + i * 10, -11, -25, 2.2, 52, M('#7a7d8a', .3, metal=.6), bevel=1) for i in range(7)]
@pic('stove3', 170, 70, 0, px=2)
def _():
    body()
    for k in range(3): cx = -108 + 53 - 0 + k * 108 - 56 + 3; box(cx, -4, -25, 104, 12, 68, M('#26262c', .4, metal=.3), 16); box(cx, -8.6, -25, 92, 6, 57, M('#50525c', .42, metal=.3, coat=.3), 12)
@pic('griddle', 198, 48, 0, px=1.8)
def _():
    box(0, 0, 0, 384, 14, 84, M('#26262c', .45, metal=.25), 10); box(0, -5, 0, 374, 8, 74, IRON(), 7); [cyl(-144 + k * 96 - 27 + i * 11, -10, 0, 2.2, 64, M('#7a7d8a', .3, metal=.6), bevel=1) for k in range(4) for i in range(6)]
@pic('menu', 110, 62, 0, px=2)
def _():
    w = M('#8a5228', .5, coat=.35, bump=.2, second='#7a4620'); box(0, 4, 0, 196, 6, 102, M('#2f4f47', .85, bump=.25, bump_size=8, second='#375a50'), 2)
    for z in (-51, 51): box(0, 0, z, 206, 12, 10, w, 3)
    for x in (-98, 98): box(x, 0, 0, 10, 12, 112, w, 3)
    [cyl(x, -7, z, 2.2, 3, M('#e8c46a', .3, metal=.7), rot=(pi / 2, 0, 0), bevel=.8) for x in (-98, 98) for z in (-51, 51)]; box(74, -4, -44, 22, 5, 5, M('#fff6e4', .7), 2)
pic('awning', 118, 28, 12, px=2)(lambda: B.group(lambda: awn(), 0, 0, 0))
def awn():
    n = 9; w = 218 / n
    for i in range(n):
        m = M('#2f97ad' if i % 2 == 0 else '#fffaf0', .8, bump=.12, bump_size=8); X = -109 + w * (i + .5); a = .62; L = 26; box(X, -L / 2 * cos(a), 6 - L / 2 * sin(a) + 8, w - .3, L, 2.2, m, .8, rot=(a, 0, 0)); yf, z = -L * cos(a), 14 - L * sin(a)
        flat([(-w / 2 + .15, 1), (w / 2 - .15, 1)] + [(cos(t / 10 * pi) * (w / 2 - .15), -w * .4 * (sin(t / 10 * pi) ** .8) - 1.5) for t in range(11)], 2., m, x=X, y=yf, z=z, bevel=.6)
    cyl(0, 0, 15, 2.8, 224, M('#b97a44', .5, coat=.3), rot=(0, pi / 2, 0))
@pic('chair', 40, 60, 6, px=2)
def _():
    w, d = M('#c88746', .45, coat=.4, bump=.2, second='#b87538'), M('#a96a32', .5, coat=.3); [tube([(k * 30, 0, -56), (k * 30, 0, 0), (k * 28, 3, 50)], [4.4, 4.2, 3.8], d) for k in (-1, 1)]; [ball(k * 28, 3, 53, 5, d) for k in (-1, 1)]
    flat([(-30, 34), (-26, 48), (-12, 54), (12, 54), (26, 48), (30, 34), (0, 38)], 7, w, y=2, bevel=2.4, curve=True); [box(x, 1, 8, 7, 5, 60, w, 2) for x in (-15, 0, 15)]; box(0, 0, -22, 62, 7, 9, w, 2.6)
@pic('feast', 290, 76, 9, px=1.6, light=.72)
def _():
    cl = F.gingham('#f6ead8', '#f0a493', 40.); zt = 46; F.cloth(-282, 282, 165, 0, zt, 80, cl, 3., 14, 2.4, 280)
    for i in range(9): x = -248 + i * 62; tube([(x - 31, -5, 34), (x, -6, 22), (x + 31, -5, 34)], 1.5, M('#ffd36a', .5, coat=.3)); ball(x - 31, -6, 35, 4, M(('#ea5a48', '#4aa6da', '#7cc65a')[i % 3], .4, coat=.6))
@pic('fridge_open', 90, 92, 12, px=2)
def _():
    ice, sh = M('#dff1f6', .4, coat=.5), M('#ffffff', .2, coat=.8, alpha=.75); w, h = 108, 148; box(0, 46, 0, w, 4, h, M('#c4e4f0', .6, glow=.12), 1); [box(k * (w / 2 - 2), 22, 0, 5, 48, h, M('#d4ecf4', .5, glow=.08), 1.6) for k in (-1, 1)]; [box(0, 22, z, w, 48, 5, M('#d4ecf4', .5, glow=.08), 1.6) for z in (-h / 2 + 2, h / 2 - 2)]
    box(0, 22, 22, w - 8, 44, 3, sh, 1); ball(0, 30, 66, 5, M('#fff6d0', .3, glow=1.2), 1.4, 1, .6); lathe([(0, 0), (9, 0), (10, 2), (10, 18), (5, 26), (5, 31), (0, 31)], M('#ffffff', .2, coat=1), -34, 20, 24); cyl(-34, 20, 56, 5.6, 4, M('#4aa6da', .4, coat=.5)); [ball(x, 22, z, 7, M(c, .25, coat=1)) for x, z, c in ((-8, 30, '#e8382a'), (6, 30, '#8ccb3c'), (-1, 40, '#e8382a'))]
    flat([(-14, 0), (14, 0), (14, 10), (-14, 17)], 14, M('#ffcf3e', .4, coat=.4), x=30, y=18, z=24, bevel=1.4)
    def door(): box(26, 0, 0, 52, 8, 154, M('#f3fbfd', .3, coat=1), 4); [box(26, 7, z, 42, 9, 5, M('#cfeaf4', .4, coat=.5), 2) for z in (-44, 2, 44)]; [cyl(x, 8, z + 11, 5, 18, M(c, .3, coat=.8), bevel=2) for x, z, c in ((14, -44, '#f29a2a'), (28, -44, '#8ed06a'), (20, 2, '#e8503c'), (34, 2, '#fff0c0'))]
    B.group(door, w / 2 - 1, -3, 1, 1., (0, 0, -1.0))


# ---------------------------------------------------------------- the birthday cake
def cake(iced):
    z0 = -80; dish(122, z0 - 4); ice = B.tint('ice', '#f59ac4', .35, coat=.6, soft=.15); sp = M('#e4b070', .8, bump=.5, bump_size=12, second='#d69c58'); cr, jam = M('#fff6e2', .5, coat=.3), M('#d2343e', .25, coat=.9)
    for R, a, h in ((95, z0, 58), (65, z0 + 63, 50)):
        cyl(0, 0, a + h / 2, R, h, sp, bevel=4, n=96); cyl(0, 0, a + h * .42, R + 1, 6, cr, bevel=2.6, n=96); cyl(0, 0, a + h * .3, R + .7, 4.4, jam, bevel=2, n=96)
        if not iced:
            cyl(0, 0, a + h - 1, R - 3, 7, M('#fff3da', .6, coat=.25, bump=.2), bevel=3, n=96); n = round(R / 3.4)
            for i in range(n): t = 2 * pi * i / n; x, y = cos(t) * (R - 8), sin(t) * (R - 8); (R > 90 or i % 2 == 0) and ball(x, y, a + h + 5.6, 5.6 if R > 90 else 4.6, M('#fffaf0' if i % 2 else '#e8323a', .2, coat=1))
            continue
        lathe([(0, h - 6), (R + 1, h - 7), (R + 2.6, h - 2), (R + 1, h + 4), (R - 4, h + 6), (0, h + 6)], ice, 0, 0, a)
        n = round(R / 5.2)
        for i in range(n): t = -pi + pi * (i + .5) / n; d = 11 + (i * 5 % 7) * 2.2; x, y = cos(t) * (R + .6), sin(t) * (R + .6); tube([(x, y, a + h - 2), (x, y, a + h - d)], [R * pi / n * .46, R * pi / n * .36], ice)
        if R > 90:
            for i in range(19): t = -pi + pi * i / 18; x, y = cos(t) * 80, sin(t) * 80; ball(x, y, a + h + 8.6, 6, M(('#e8323a', '#fffaf4')[i % 2], .18, coat=1))
        for i in range(26): t, q = i * 2.4, R * (.9 if R < 90 else .99) * math.sqrt((i + .5) / 26); (R < 90) and ball(cos(t) * q, sin(t) * q, a + h + 6.4, 1.7, M(('#ff7a5a', '#6cc7e8', '#ffffff', '#8ed06a')[i % 4], .3, coat=.8))
pic('cake', 130, 100, 10, px=2.4)(lambda: cake(True)); pic('cake_bare', 130, 100, 10, px=1.6)(lambda: cake(False))
@pic('candle', 8, 26, 0, px=4)
def _():
    c = B.tint('col', '#ff7a5a', .4, coat=.6, soft=.1); cyl(0, 0, 0, 3.3, 30, c, bevel=1); w = M('#fffdf6', .4, coat=.6); [tube([(cos(-a * 1.) * 3.3, -abs(sin(a)) * 3.3 - .1, z + a * 2.) for a in (0, .8, 1.57, 2.3, 3.14)], .75, w) for z in (-13, -5, 3)]; tube([(0, 0, 14), (.4, 0, 18)], .6, M('#3a2a20', .8))
@pic('flame', 10, 14, 0, px=4)
def _(): lathe([(0, -9), (4, -6.6), (5, -2), (3, 4), (.8, 10), (0, 11)], M('#ffa726', .5, glow=.75)); lathe([(0, -7), (2.4, -5), (2.8, -2.4), (1.4, 2), (0, 5)], M('#fff2a4', .5, glow=1.), 0, -4, 0)
@pic('tray', 104, 30, 14, px=2, light=.72)
def _():
    m = M('#a4b0c2', .45, metal=.2, coat=.3); lathe([(0, 0), (76, 0), (80, 1), (87, 6), (89, 6.6), (87, 8), (79, 3.4), (74, 2.6), (0, 2.6)], m, 0, 0, -4, n=72); [tube([(k * 85, -13, 3), (k * 97, -9, 7), (k * 97, 9, 7), (k * 85, 13, 3)], 2.6, m) for k in (-1, 1)]
@pic('pan', 34, 24, 34, px=3.4, light=.8)
def _():
    d = M('#3a3b44', .75); lathe([(0, 0), (20, 0), (22, 1.4), (25.6, 8), (26.4, 8.4), (25.4, 9.4), (21, 3.4), (0, 3)], d, -4, 0, -5); tube([(19, 8, 2), (25, 14, 4), (33, 22, 7)], [2.8, 3.4, 3], M('#c07a40', .5, coat=.4)); tube([(16, 5, 1), (21, 10, 2.6)], 2.2, M('#9aa0ac', .3, metal=.6))
@pic('trolley', 74, 44, 10, px=2.2, light=.85)
def _():
    w, d = M('#d79a58', .5, coat=.35, bump=.2, second='#c98a48'), M('#a8703c', .5, coat=.3); box(0, 0, 21, 122, 44, 6, w, 2.4); box(0, 0, -20, 112, 40, 5, w, 2)
    for k in (-1, 1):
        for y in (-17, 17): box(k * 54, y, 0, 6, 6, 42, d, 1.8); B.group(lambda: (cyl(0, 0, 0, 7.4, 4, M('#4a4a54', .5, coat=.3), rot=(pi / 2, 0, 0)), cyl(0, -2, 0, 3, 3, M('#ffd36a', .4, metal=.4), rot=(pi / 2, 0, 0), bevel=.6)), k * 54, y - 4, -31)
    tube([(56, -15, 24), (66, -15, 32), (66, 15, 32), (56, 15, 24)], 2.4, d); china = CHINA(); [cyl(-30, 0, -15 + i * 3.4, 17 - i * .3, 2.2, china if i % 2 == 0 else M('#7cc6dc', .3, coat=1), bevel=.9) for i in range(4)]; lathe([(0, 0), (9, 0), (12, 9), (12.6, 15), (11, 15), (0, 6)], M('#ff9a6a', .3, coat=1), 4, 0, -17); F.gift(35, 0, -17, 22, 16, '#58b0de')
@pic('pennant', 12, 14, 0, px=3)
def _(): flat([(-9, 7), (9, 7), (1.2, -9), (-1.2, -9)], 2.4, B.tint('col', '#ea5240', .7), bevel=.9)


# ---------------------------------------------------------------- the drinks of the old cafe (ui/cafe.js, played when the levels cannot be loaded): about 60 tall
POUR = {'orange': '#ff9326', 'apple': '#e2b23c', 'milk': '#fffdf8', 'lemonade': '#fbe96a', 'water': '#a8e0fa'}
def drink(k):
    top = 10 if k != 'milk' else 13; t = (top + 26) / 48; m = M(POUR[k], .15, coat=1); lathe([(0, -26), (11, -26), (12, -24), (12 + 3 * t, top), (0, top)], m, curve=False); cyl(0, 0, top, 12 + 3 * t, 1.6, M(B.lighter(POUR[k], .45), .2, coat=.8), bevel=.5)
    lathe([(12.4 + 2.6 * t, top), (15.6, 21), (15, 22), (14.6, 21), (12 + 2.4 * t, top)], M('#e4f4fb', .1, coat=1, alpha=.5), curve=False); ring(0, 0, 22, 15.2, .8, M('#ffffff', .1, coat=1)); tube([(-9, -11.4, 8), (-7.6, -10.4, -16)], 1.1, M('#ffffff', .2, coat=1, glow=.2))
    if k == 'milk': cyl(0, -13.4, -6, 8, 2, M('#58b0e0', .4, coat=.5), rot=(pi / 2, 0, 0), bevel=.8); flat([(0, -5), (-6, 1), (-5, 5), (-2, 5.4), (0, 3), (2, 5.4), (5, 5), (6, 1)], 2, M('#ff6a86', .4, coat=.5), y=-15, z=-6, bevel=.7); return
    tube([(3, 0, -10), (8, 0, 32), (17, 0, 35)], 2.2, M('#4aa6e0' if k == 'water' else '#ea4a3a', .3, coat=.8), smooth=False)
    if k == 'water': [box(x, -5, z, 9, 9, 9, M('#e6f7ff', .1, coat=1), 2, rot=(.4, .3, r)) for x, z, r in ((-5, 10, .2), (5, 8, .8))]
    if k in ('orange', 'lemonade'):
        c, d = ('#ff8a1a', '#ffb45a') if k == 'orange' else ('#ffd92e', '#fff2a0'); cyl(-14, -4, 22, 11, 3.6, M(c, .3, coat=.8), rot=(pi / 2, 0, 0), bevel=1); cyl(-14, -5.4, 22, 9, 2, M(d, .3, coat=.8), rot=(pi / 2, 0, 0), bevel=.6); [tube([(-14, -6.6, 22), (-14 + cos(i * pi / 3) * 8, -6.6, 22 + sin(i * pi / 3) * 8)], .6, M(c, .4)) for i in range(6)]
    if k == 'apple': B.group(lambda: appleshape(M('#e2332a', .18, coat=1)), -15, -6, 20, .56)
for _k in POUR: pic('d_' + _k, 32, 42, 12, px=2.4)(lambda k=_k: drink(k))
@pic('d_tea', 32, 34, 14, px=2.4)
def _():
    ch = CHINA(); lathe([(0, 0), (16, 0), (26, 4), (26, 5.4), (15, 2), (0, 2)], ch, 0, 0, -26); lathe([(0, 0), (9, 0), (17, 9), (20, 24), (20.6, 30), (19.4, 30), (17, 20), (0, 18)], ch, 0, 0, -23); cyl(0, 0, 3.4, 18.6, 1.4, M('#b0642a', .15, coat=1), bevel=.4); ring(21, 0, -6, 7, 2, ch, rot=(pi / 2, 0, 0)); ring(0, 0, -6, 19.4, 1.2, M('#5ab4c8', .3, coat=1)); tube([(-8, -17, 7), (-9, -20, -4)], .5, M('#ffffff', .6)); box(-9, -20, -8, 8, 1.6, 9, M('#7cc65a', .5), .6)


# ================================================================ the harvest
fruitpic = lambda n: pic(n, 34, 34, 10, APPLE)
def appleshape(m, leaf=True, x=0, y=0, z=0):
    lathe([(0, -17), (5, -19), (13, -17), (21, -6), (22, 4), (17, 13), (9, 15), (3, 11), (0, 8)], m, x, y, z - 2); tube([(x, y, z + 7), (x + 1, y, z + 14), (x + 4, y, z + 20)], [1.5, 1.7], M('#6a4420', .7))
    if leaf: ball(x + 11, y - 2, z + 17, 8, M('#58b244', .4, coat=.5), 1.1, .3, .48, rot=(0, -.35, 0))
fruitpic('red')(lambda: appleshape(M('#e2332a', .18, coat=1, second='#f04c34'))); fruitpic('green')(lambda: appleshape(M('#8ccb3a', .18, coat=1, second='#aadc58')))
@fruitpic('gold')
def _(): appleshape(M('#ffc21e', .2, metal=.45, coat=1, glow=.12)); B.star(12, -20, -8, 5, M('#fffbe0', .4, glow=.8), depth=2, dip=.35, n=4, bevel=.6)
@fruitpic('rotten')
def _():
    appleshape(M('#8c6a3a', .7, coat=.1, bump=.8, bump_size=9, second='#6e5028'), False); ball(8, -16, -4, 7, M('#4c381c', .9, bump=.4), 1, .5, .85); ball(9, -19, -4, 3.2, M('#a8c25a', .8), 1, .5, .9); ball(-10, -17, -10, 4.6, M('#4c381c', .9), 1, .5, .85); ball(-13, -14, 5, 3, M('#4c381c', .9), 1, .6, .8)
    for x, z in ((-15, 20), (17, 19)): ball(x, -4, z, 3, M('#2c2a30', .3, coat=.6), 1.2, 1, .8); [ball(x + k * 2.4, -4, z + 3.2, 3.2, M('#dceaf6', .2, coat=.5), 1, .5, .5, rot=(0, k * -.5, 0)) for k in (-1, 1)]
@fruitpic('pear')
def _(): lathe([(0, -22), (9, -22), (17, -14), (17, -4), (11, 5), (8.4, 13), (5, 18), (0, 19)], M('#f0d236', .2, coat=1, second='#d8dc4a', spots=None)); tube([(0, 0, 18), (1, 0, 23), (3, 0, 27)], [1.4, 1.7], M('#6a4420', .7)); ball(10, -1, 21, 8, M('#58b244', .4, coat=.5), 1, .3, .46, rot=(0, -.3, 0)); [ball(x, -14.6, z, .8, M('#b08a1e', .6)) for x, z in ((4, -8), (8, -13), (-1, -15), (-7, -12), (2, -2))]
@fruitpic('plum')
def _(): ball(0, 0, -4, 17, M('#74359e', .16, coat=1, second='#8c4cb8'), .94, .94, 1.1); tube([(1, -16.4, 12), (6, -16.6, -2), (2, -15, -20)], .7, M('#4a1e70', .5)); tube([(0, 0, 13), (1, 0, 24)], [1.3, 1.6], M('#6a4420', .7)); ball(10, -1, 19, 8, M('#58b244', .4, coat=.5), 1, .3, .46, rot=(0, -.25, 0))
@fruitpic('key')
def _(): m = M('#ffc42a', .2, metal=.6, coat=1, glow=.1); B.group(lambda: (ring(0, 0, 11, 8.4, 3.2, m, rot=(pi / 2, 0, 0)), cyl(0, 0, -10, 2.8, 26, m), box(6, 0, -12, 9, 4.6, 4.6, m, 1.2), box(5, 0, -20, 7, 4.6, 4.6, m, 1.2)), 0, 0, 0, 1., (0, .6, 0))


def basket(col, w=15.5):
    n = 6
    for i in range(n): t = i / (n - 1); o = ring(0, 0, -12 + 18 * t, 11.6 + 3.8 * t, 1.9, M(col if i % 2 else B.darker(col, .14), .65)); o.scale = (1, .8, 1)
    cyl(0, 0, -3.4, 11, 18, M(B.darker(col, .3), .8), r2=15).scale = (1, .8, 1); ring(0, 0, 7.4, 16, 2.1, M(B.darker(col, .2), .6)).scale = (1, .8, 1)
pic('basket', 22, 18, 14, APPLE, px=3)(lambda: basket('#e0a85e')); pic('basket_on', 22, 18, 14, APPLE, px=3)(lambda: basket('#ffcf34'))
@pic('trough', 168, 34, 0, APPLE, px=2)
def _():
    w = M('#d79a56', .5, coat=.3, bump=.2, second='#c98a46'); box(0, 6, 0, 312, 4, 42, M('#fff0d0', .8, bump=.2, second='#fbe6be'), 8); [box(0, -2, z, 318, 14, 6.4, w, 3) for z in (-19.4, 19.4)]; [box(x, -2, 0, 6.4, 14, 44, w, 3) for x in (-156, 156)]
@pic('places', 166, 56, 12, APPLE, px=2.6)
def _():
    w, d = M('#cf9250', .5, coat=.3, bump=.2, second='#bf8040'), M('#a86c34', .55, coat=.2); X = -150; Z = 46
    o = cyl(0, 0, Z - 86, 154, 5, M('#9bd268', .9, bump=.5, bump_size=14, second='#84c254'), bevel=2, n=80); o.scale = (1, .3, 1); z0 = Z - 83
    zt = Z - 36; box(X + 56, 0, zt - 3, 108, 40, 7, w, 2.4); [tube([(X + u, y, zt - 6), (X + u, y, z0)], [3.4, 2.8], d) for u in (12, 100) for y in (-15, 15)]
    lad = lambda y, k: [tube([(X + 194, 0, z0 + 72), (X + 194 + q * 24, y, z0)], 2.7, w if k else d) for q in (-1, 1)]; lad(14, 0); lad(-14, 1); [tube([(X + 194 - 24 * t, -14 * t, z0 + 72 * (1 - t)), (X + 194 + 24 * t, -14 * t, z0 + 72 * (1 - t))], 2, w) for t in (.22, .42, .62)]; box(X + 194, 0, z0 + 72, 14, 8, 6, d, 2)
    for u in (243, 293):
        lathe([(0, 0), (12.4, 0), (16, 10), (17, 19), (16, 28), (12.6, 38), (0, 38)], M('#bb7a3e', .5, coat=.3, stripes=('#a4682e', .16, 'X'), second='#a86a32'), X + u, 6, z0); [ring(X + u, 6, z0 + z, r, 1.4, M('#7c808c', .3, metal=.7)) for z, r in ((8, 15.6), (29, 16))]; cyl(X + u, 6, z0 + 38, 11, 1.6, M('#dba564', .6), bevel=.5)
@pic('ladder', 18, 26, 6, APPLE, px=4)
def _(): w = M('#c98a4a', .5, coat=.2); [tube([(-5.5 + a, 0, -18), (4.5 + a, 6, 16)], 1.5, M('#9a6234', .6)) for a in (0, 11)]; [tube([(-4 + n * 2, n * 1.2 - .4, -13 + n * 6.4), (7 + n * 2, n * 1.2 - .4, -13 + n * 6.4)], 1.2, w) for n in range(5)]
@pic('swing', 20, 18, 8, APPLE, px=4)
def _(): r = M('#7a5028', .7); [tube([(k * 7.4, 0, 11), (k * 7.6, 0, -8)], .9, r) for k in (-1, 1)]; tube([(-12, 0, 12), (12, 0, 12)], 1.7, M('#8a5630', .6)); box(0, 0, -9, 21, 8, 3.2, M('#ff4a3a', .4, coat=.6), 1.2)
@pic('kite', 18, 28, 0, APPLE, px=4)
def _(): z = 10; [flat(p, 1.6, M(c, .5, coat=.3), z=z, bevel=.5) for p, c in (([(0, 13), (9, 2), (0, 0)], '#ffd23a'), ([(0, 13), (0, 0), (-9, 2)], '#ff4d6a'), ([(9, 2), (0, -14), (0, 0)], '#38b8e8'), ([(-9, 2), (0, 0), (0, -14)], '#7ed957'))]; tube([(0, -1, z - 14), (6, -1, z - 19), (1, -1, z - 25), (5, -1, z - 32)], .9, M('#ff4d6a', .6)); [box(x, -1, z - q, 4.6, 1.6, 2.4, M(c, .5), .7, rot=(0, .5, 0)) for x, q, c in ((5.4, 20, '#ffd23a'), (2, 26.4, '#38b8e8'))]
@pic('ribbon', 18, 18, 0, APPLE, px=4)
def _(): m = B.tint('col', '#ff3048', .4, coat=.5); [flat([(k * 1, 0), (k * 8, 6), (k * 13, 6.6), (k * 13.4, 0), (k * 13, -6.6), (k * 8, -6)], 4.6, m, curve=True, z=3, bevel=1.9) for k in (-1, 1)]; [flat([(0, 0), (k * 4.4, -13), (k * 7.2, -10.6), (k * 9.4, -12), (k * 3, 0)], 2.4, m, z=2, y=1, bevel=.8) for k in (-1, 1)]; ball(0, -2.4, 3, 3.6, M('#ffffff', .3, coat=.8))
@pic('scarecrow', 18, 24, 4, APPLE, px=4)
def _():
    w = M('#8a5630', .7); tube([(0, 0, -21), (0, 0, 4)], 1.5, w); o = M('#ee8030', .7, bump=.3, stripes=('#ffb45a', .18, 'Z')); tube([(-12, 0, -2), (12, 0, -2)], [2.8, 2.6], o); lathe([(0, -12), (7, -12), (6.4, -4), (4, 1), (0, 1)], o, 0, 0, 0); [tube([(k * 13, 0, -2), (k * 16, -1, -2 + q)], .7, M('#f0cc60', .8)) for k in (-1, 1) for q in (-2.4, 0, 2.4)]
    ball(0, -1, 5.4, 5.8, M('#f6dfae', .8, bump=.3)); [ball(k * 2, -6.4, 6, .8, M('#3a2418', .4)) for k in (-1, 1)]; tube([(-2, -6.4, 3.4), (0, -6.8, 2.6), (2, -6.4, 3.4)], .4, M('#a8402a', .5)); lathe([(0, 0), (10.4, -.6), (10.6, .6), (5.4, 1.6), (4, 6), (0, 8.6)], M('#dcaa3a', .8, bump=.4), 0, 0, 9); ring(0, 0, 11, 5.2, .9, M('#e2463a', .6))
@pic('tree', 40, 50, 12, APPLE, px=4)
def _():
    rnd = random.Random(3); tube([(0, 0, -40), (1, 0, -18), (0, 0, 0)], [6.4, 4.4, 4], M('#8a5a34', .8, bump=.4)); [tube([(0, 0, -36), (k * 8, -3, -41)], [3.4, 1.4], M('#8a5a34', .8)) for k in (-1, 1)]
    B.blob([(0, 0, 12, 20)] + [(cos(i * 1.05) * 17, sin(i * 1.05) * 8 - 4, 5 + 7 * ((i * 5 % 3) - 1) * .6, 13) for i in range(6)] + [(-8, -6, 25, 12), (9, -5, 23, 12), (0, -9, 12, 13)], M('#5db54c', .75, bump=.6, bump_size=9, second='#7ccc60'), 1.6)


if __name__ == '__main__':
    out = os.environ['OUT']; w = sys.argv[1] if len(sys.argv) > 1 else 'cafe'; px = float(os.environ.get('PX', '0')); sets = [('cafe', CAFE), ('apple', APPLE)]
    for g, D in sets:
        for n, (fn, k) in D.items():
            if w != g and n not in w.split(','): continue
            if os.environ.get('NEW') and os.path.exists(os.path.join(out, g, ('cf_' if g == 'cafe' else 'hv_') + n + '.json')): continue
            k = dict(k); k['px'] = px or k.get('px'); B.render(('cf_' if g == 'cafe' else 'hv_') + n, fn, os.path.join(out, g), outline=1.0, **k)
        import json
        names = [f[:-5] for f in sorted(os.listdir(os.path.join(out, g))) if f.endswith('.json')] if os.path.isdir(os.path.join(out, g)) else []
        if names: B.look(os.path.join(out, g), names, os.path.join(out, g + '.jpg'), cols=10, cell=170)
