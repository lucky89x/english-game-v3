"""Everything of Pyramid Doors that stands in a room (atlas b_pyramid). Names start with py_.   tools/boards/blend.sh tools/boards/b_pyramid.py <folder> [start of a name,…]
One square of a room is 100 wide and 94 deep in these pictures (seen from high above, pitch 70); (0, 0) is the middle of its floor. Figures are seen from the front, 100 tall, feet at (0, 0)."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B
from math import sin, cos
PI = math.pi; P = {}
SQ = (-60, -60, 60, 84); MAN = (-62, -14, 62, 124)
def pic(name, box=SQ, px=1.8, pitch=70, **k):
    def go(f): P['py_' + name] = (f, box, px, pitch, k); return f
    return go
sand = lambda c='#d9a868', b=.35: B.mat(c, .92, bump=b, bump_size=5, second=B.darker(c, .1))
gold = lambda c='#f0ba3e': B.mat(c, .3, metal=.5, coat=.3)
R = PI / 2

# ---------------------------------------------------------------- the floor, the walls
def floor(i):
    def f():
        c = ('#bf9c68', '#b8925c', '#c6a574', '#b48d58')[i]; B.box(0, 0, -5, 97, 97, 10, sand(c, .3), 3); r = random.Random(i + 3)
        if i == 1: B.tube([(-44, -20, .2), (-26, -14, .2), (-20, -30, .2), (-6, -44, .2)], .9, B.mat('#8f6a3c', 1), smooth=False)
        if i == 3: B.tube([(46, 26, .2), (30, 22, .2), (22, 40, .2)], .9, B.mat('#8f6a3c', 1), smooth=False)
        for k in range(4): B.ball(r.uniform(-38, 38), r.uniform(-38, 38), 0, r.uniform(1, 2), sand('#a87c48'), 1, 1, .5)
    return f
for i in range(4): pic(f'floor~{i}', (-52, -52, 52, 52), 1.6, outline=0)(floor(i))
def block(i, rise):
    """A block of the walls of the maze: a big sandstone cube with a painted band on its front."""
    H = rise / cos(math.radians(70))
    def f():
        c = ('#80502e', '#784a2a', '#885834')[i]; B.box(0, 0, H / 2, 99, 99, H, sand(c, .4), 5); B.box(0, 0, H - .6, 82, 82, 2, sand(B.lighter(c, .08), .3), 1)
        if rise > 10:
            for z, h, m in ((H * .72, 7, '#2f7f94'), (H * .62, 3, '#efc674')): B.box(0, -49.6, z, 99, 1.4, h, B.mat(m, .8), .4)
            for x in (-17, 17): B.box(x, -49.8, H * .27, 1.6, 1, H * .5, B.mat('#7c4c26', 1), .3)
            B.box(0, -49.8, H * .53, 99, 1, 1.6, B.mat('#7c4c26', 1), .3)
        if i == 1: B.tube([(-30, 24, H + .6), (-16, 14, H + .6), (-20, 0, H + .6)], .9, B.mat('#8f6236', 1), smooth=False)
        if i == 2: B.star(0, 0, 0, 1, sand(), 1) ; B.ring(0, 0, H + .3, 15, 1.4, sand('#ab7846'))
    return f
for i in range(3): pic(f'block~{i}', outline=.8)(block(i, 27)); 
pic('low', outline=.8)(block(0, 8))
def masonry(x0, z0, w, h, bh, bw, cols, seed, y=0, r=1.6):
    q = random.Random(seed); n = round(h / bh); bh = h / n
    for j in range(n):
        x = x0 - bw * (.5 if j % 2 else 0) - q.random() * 6
        while x < x0 + w:
            L = bw * q.uniform(.8, 1.2); a, b = max(x, x0), min(x + L, x0 + w)
            if b - a > 3: B.box((a + b) / 2, y + q.uniform(-1.2, 1.2), z0 + (j + .5) * bh, b - a - .8, 12, bh - .8, sand(q.choice(cols), .4), r)
            x += L
    B.box(x0 + w / 2, y + 5, z0 + h / 2, w, 6, h, B.mat('#6a3f22', 1), 0)
def frieze(x0, z, w, h, seed, y=-6):
    q = random.Random(seed); B.box(x0 + w / 2, y, z, w, 4, h, sand('#e8bd76', .2), .6)
    for k in (-1, 1): B.box(x0 + w / 2, y - 1, z + k * (h / 2 - 1.6), w, 4, 3.2, B.mat('#2f7f94', .8), .6)
    n = round(w / 20)
    for i in range(n):
        X = x0 + (i + .5) * w / n; k = q.randrange(3); y1 = y - 2.6; red, blue = B.mat('#c8512c', .7), B.mat('#2f7f94', .7)
        if k == 0:
            for a in (-.8, 0, .8): B.ball(X + a * 6, y1, z - .4 + cos(a), 1, red, 2.4, 1.2, 4.6, rot=(0, a, 0))
        elif k == 1: B.flat([(-7, -4), (-7, -1), (-3.4, -1), (-3.4, 2), (3.4, 2), (3.4, -1), (7, -1), (7, -4)], 2, blue, y=y1, bevel=.4, x=X, z=z)
        else:
            for a in (-4.4, 4.4): B.flat([(-3.8, -4), (0, 4.4), (3.8, -4)], 2, red, y=y1, bevel=.4, x=X + a, z=z)
@pic('back', (-170, -36, 170, 36), 2., 8, outline=0)
def back():
    """The back wall of a room, 340 x 68: the game cuts off what is too much."""
    masonry(-172, -36, 344, 56, 14, 36, ('#cf965a', '#c58b50', '#d8a267', '#bd8249'), 4); frieze(-172, 26, 344, 17, 9)
def rim(w, h, seed):
    def f():
        q = random.Random(seed); a, b = (h, w) if h > w else (w, h); n = round(a / 44); B.box(0, 0, -6, w + 8, h * 1.07 + 8, 8, B.mat('#5f3a20', 1), 0)
        for i in range(n): p = -a / 2 + (i + .5) * a / n; L = a / n - 1.2; B.box(p if w > h else 0, 0 if w > h else p * 1.064, 0, L if w > h else w - .6, h * 1.05 if w > h else L * 1.064, 12 + q.uniform(-1, 1), sand(q.choice(('#a06a40', '#95613a', '#a97247')), .4), 2.4)
    return f
pic('side', (-20, -215, 20, 215), 1.7, outline=0)(rim(39, 430, 2)); pic('foot', (-180, -24, 180, 24), 1.7, outline=0)(rim(360, 47, 5)); pic('head', (-180, -8, 180, 8), 1.7, outline=0)(rim(360, 15, 7))

# ---------------------------------------------------------------- stones and the marks of the floor
def stone(plain):
    def f():
        H = 24 / cos(math.radians(70)); m = B.mat('#8993a8', .75, bump=.3, bump_size=6, second='#7c869c'); B.box(0, 0, H / 2, 89, 89, H, m, 9)
        if plain:
            q = random.Random(4); d = B.mat('#5f687c', 1)
            B.tube([(-34, 26, H), (-22, 12, H + .4), (-26, 0, H + .4), (-14, -10, H + .3)], 1.5, d, smooth=False); B.tube([(38, -30, H), (24, -18, H + .4), (20, -4, H + .4)], 1.4, d, smooth=False); B.tube([(-22, 12, H + .4), (-10, 18, H + .4)], 1.2, d, smooth=False)
            for i in range(9): B.ball(q.uniform(-32, 32), q.uniform(-32, 32), H, q.uniform(1.5, 3.4), d, 1, 1, .3)
        else: B.ring(0, 0, H, 36, 3.4, B.mat('#a8b2c6', .6, coat=.2)); B.cyl(0, 0, H - .4, 35, 2.4, B.mat('#cdc4ac', .8), bevel=.6)
        for x in (-24, 20): B.box(x, -44.4, H * .36, 1.6, 1, H * .5, B.mat('#6d7485', 1), .4)
    return f
pic('stone', outline=1.)(stone(False)); pic('stone~plain', outline=1.)(stone(True))
def tile(k):
    def f():
        B.box(0, 0, 0, 82, 84, 8, B.mat('#8a5a1e', .7), 4); z = 9 - 7 * k; B.box(0, 0, z - 6, 75, 77, 14, gold('#e8ac2c' if not k else '#e09a1c'), 4); B.box(0, 0, z + 1.2, 58, 60, 1.6, gold('#b87c16'), 1); B.box(0, 0, z + 1.6, 52, 54, 1.8, gold('#eeb63a'), 1)
        B.box(0, 0, z + 2, 22, 22, 4, B.mat('#fff2b8', .3, coat=.5), 1.4, rot=(0, 0, PI / 4))
        for a in (-1, 1):
            for b in (-1, 1): B.ball(a * 20, b * 21, z + 2, 2.6, gold('#e6a52c'))
    return f
def button(k):
    def f(): B.lathe([(0, 0), (38, 0), (38, 5), (34, 8), (30, 6), (0, 6)], B.mat('#8c5a34', .8, bump=.3), curve=False); z = 20 - 13 * k; B.lathe([(29, 0), (29, z - 4), (26, z), (0, z + 1.6)], B.mat('#e8492f' if not k else '#c43c26', .3, coat=.8), curve=False); B.ring(0, 0, z + .6, 16, 1.6, B.mat('#ffb09a', .4))
    return f
for k in (0, 1): pic(f'tile~{k}', outline=.8)(tile(k)); pic(f'button~{k}', outline=.8)(button(k))
def arrow(d):
    def f():
        B.box(0, 0, 0, 88, 90, 5, B.mat('#3f9f98', .7, bump=.2), 4); m = B.mat('#fbf2cf', .6)
        def go():
            for q in (-13, 9): B.flat([(q - 12, -24), (q + 1, -24), (q + 19, 0), (q + 1, 24), (q - 12, 24), (q + 5, 0)], 4, m, bevel=1.2, rot=(-R, 0, 0), z=3.5)
        B.group(go, rot=(0, 0, (R, 0, -R, PI)[d]))
    return f
for d in range(4): pic(f'arrow~{d}', outline=.6)(arrow(d))
def hole(full):
    def f():
        rim = sand('#a87446', .4)
        for x, y, w, d in ((0, 46, 98, 7), (0, -46, 98, 7), (-46, 0, 7, 98), (46, 0, 7, 98)): B.box(x, y, 0, w, d, 6, rim, 2)
        if full: B.box(0, 0, -6, 84, 84, 10, B.mat('#8993a8', .75, bump=.3, second='#7c869c'), 6); return
        B.box(0, 12, -61, 88, 71, 2, B.mat('#1c0d07', 1), 0); q = random.Random(2)
        for k in range(3):
            for i in range(4): B.box(-36 + i * 24 + (k % 2) * 9, 47, -11 - k * 19, 23, 8, 18, sand(('#8f6038', '#6d4526', '#4a2c18')[k], .5), 2)
        for k in (-1, 1):
            for i in range(3): B.box(k * 44, -12 + i * 23, -14, 9, 22, 24, sand('#6d4526', .5), 2)
            B.box(k * 46, 12, -40, 8, 70, 40, B.mat('#2c170c', 1), 0)
    return f
pic('hole', outline=0)(hole(False)); pic('hole~full', outline=0)(hole(True))
@pic('slot', outline=.6)
def slot(): B.box(0, -4, 0, 96, 26, 6, B.mat('#7c4c26', .8, bump=.3), 3); B.box(0, -4, 2.6, 86, 9, 3, B.mat('#2a160a', 1), 1)
@pic('gate', (-52, -4, 52, 82), 1.8, 12)
def gate():
    """Bronze bars, 74 high; they go down into the slot."""
    b = B.mat('#4fb09a', .35, metal=.5, coat=.3)
    for i in range(5): x = -36 + i * 18; B.cyl(x, 0, 32, 3.6, 64, b); B.lathe([(0, 13), (3.6, 4), (5, 0), (0, 0)], gold(), x, 0, 63, curve=False)
    for z in (14, 48): B.box(0, -1, z, 92, 7, 7, B.mat('#36907e', .35, metal=.5), 2)
DW, DH = 48, 62      # the door: 48 x 62, foot at (0, 0)
def slab(w, h, r=8, n=5): return [(-w / 2, 0), (-w / 2, h - r)] + [(-w / 2 + r - cos(R * i / n) * r, h - r + sin(R * i / n) * r) for i in range(n + 1)] + [(w / 2 - r + sin(R * i / n) * r, h - r + cos(R * i / n) * r) for i in range(n + 1)] + [(w / 2, 0)]
@pic('frame', (-34, -4, 34, 74), 2.4, 6)
def frame():
    B.flat([(-DW / 2 - 6, -2), (-DW / 2 - 6, DH), (-DW / 2, DH + 6), (DW / 2, DH + 6), (DW / 2 + 6, DH), (DW / 2 + 6, -2), (DW / 2, -2)] + slab(DW, DH)[::-1][1:-1] + [(-DW / 2, -2)], 8, gold(), bevel=1.6)
    for k in (-1, 1):
        for z in (10, 26, 42): B.ball(k * (DW / 2 + 3), -4.4, z, 1.9, B.mat('#2f8fa6', .2, coat=1))
    B.ball(0, -4.6, DH + 3, 3, B.mat('#d8402e', .2, coat=1))
def door(o):
    def f():
        m = B.mat('#cb9a66', .85, bump=.35, bump_size=6, second='#bd8b57'); d = B.mat('#7c5230', .9); B.flat(slab(DW, DH), 8, m, bevel=2.4)
        for k in (-1, 1):
            x = k * 11.4; B.tube([(x - 6.4, -5, 47.4), (x, -6, 50 + 2 * o), (x + 6.4, -5, 47.4)], 1.9, B.mat('#a8713e', .85)); B.ball(k * 16.4, -4, 25, 1, B.mat('#e88a62', .8), 4.4, 1.2, 3)
            if o: B.ball(x, -3.4, 37, 7.8, B.mat('#fff8e0', .3, coat=.8), 1, .5, 1.06); B.ball(x, -6.8, 36.4, 4, B.mat('#2a7f94', .3, coat=1), 1, .5, 1.1); B.ball(x + 1.3, -8.6, 38.4, 1.3, B.mat('#ffffff', .3, glow=.5))
            else: B.tube([(x - 7, -4.8, 38.6), (x - 3.6, -5.4, 34.6), (x + 3.6, -5.4, 34.6), (x + 7, -4.8, 38.6)], 1.5, d)
        B.ball(0, -5, 29.4, 1, B.mat('#dba970', .8), 3.4, 2.6, 2.6); B.tube([(-6, -4.8, 21), (0, -5.6, 16.4 if o else 18.4), (6, -4.8, 21)], 1.5, d)
    return f
pic('door~0', (-30, -4, 30, 68), 2.4, 6)(door(0)); pic('door~1', (-30, -4, 30, 68), 2.4, 6)(door(1))
@pic('torch', (-16, -26, 16, 18), 3., 12)
def torch(): B.tube([(0, 6, -20), (0, -2, 4)], [2.4, 3.4], B.mat('#8a5426', .8, bump=.4)); B.lathe([(4, 0), (6, 3), (9, 11), (8, 11.6), (0, 8)], B.mat('#6a7082', .4, metal=.6), 0, -3, 1); B.ring(0, -3, 6, 7.2, 1, gold())

# ---------------------------------------------------------------- the ten carved pictures: radius 24 round (0, 0), like painted enamel on a stone
E = lambda c: B.mat(c, .3, coat=.8)
SY = (-30, -30, 30, 30)
def sym(name):
    def go(f): pic(name, SY, 3.2, 8, outline=1.)(f); return f
    return go
@sym('sun')
def sun():
    for i in range(8): a = i * PI / 4; B.flat([(cos(a - .24) * 13, sin(a - .24) * 13), (cos(a) * 24, sin(a) * 24), (cos(a + .24) * 13, sin(a + .24) * 13)], 4, E('#ff9f1c'), bevel=1)
    B.ball(0, 0, 0, 13.4, E('#ffd23a'), 1, .5, 1)
@sym('moon')
def moon():
    n = 20; o = [(cos(a) * 21 - 2, sin(a) * 21) for a in (.75 + (2 * PI - 1.5) * i / n for i in range(n + 1))]; q = [(cos(a) * 15.43 + 7.6, sin(a) * 15.43) for a in (2 * PI - 1.3 - (2 * PI - 2.6) * i / n for i in range(n + 1))]; B.flat(o + q, 8, E('#e6eeff'), bevel=2)
    for x, z, r in ((-15, 4, 2.6), (-12, -8, 1.9), (-8, 13, 1.6)): B.ball(x, -4, z, r, E('#a9bbe4'), 1, .4, 1)
@sym('eye')
def eye():
    k = B.mat('#26305a', .5); B.tube([(-6, 0, -8), (-6, 0, -18), (-13, 0, -21)], 2, k); B.tube([(6, 0, -8), (11, 0, -19), (20, 0, -17)], 2, k); q = [(-24 + 48 * i / 14, 12 * sin(PI * i / 14)) for i in range(15)] + [(24 - 48 * i / 14, -10 * sin(PI * i / 14)) for i in range(1, 14)]
    B.flat(q, 6, k, bevel=1); B.flat([(a * .84, b * .74) for a, b in q], 6, E('#ffffff'), y=-1.6, bevel=1.2); B.ball(0, -4, 0, 7.6, E('#24a6b8'), 1, .4, 1); B.ball(0, -7, 0, 3.4, E('#1a1e34'), 1, .4, 1); B.ball(2, -8.4, 2.4, 1.2, B.mat('#ffffff', .3, glow=.6)); B.tube([(-24, 0, 9), (-10, 0, 18), (6, 0, 18.6), (24, 0, 9)], [1, 2, 2, 1], k)
@sym('cat')
def cat():
    m = E('#f28c30')
    for k in (-1, 1): B.lathe([(8, 0), (6, 8), (0, 17)], m, k * 12, 0, 7, rot=(0, k * .2, 0), curve=False, n=4); B.lathe([(5, 0), (0, 10)], E('#ffc7b0'), k * 12, -4.4, 8, rot=(.1, k * .2, 0), curve=False, n=4)
    B.ball(0, 0, -2, 18.6, m, 1.06, .62, .9); k0 = E('#2a1608')
    for k in (-1, 1): B.ball(k * 8, -10.6, 1.4, 3.4, k0, 1, .5, 1.25); B.ball(k * 8 + 1, -12.4, 3, 1.1, B.mat('#ffffff', .3, glow=.6)); B.ball(k * 4, -10.6, -7, 4.8, E('#fff0dc'), 1, .7, .8); [B.tube([(k * 9, -10, z), (k * 23, -9, z + d)], .7, B.mat('#fff4e4', .5)) for z, d in ((-6, 1.6), (-9, -1))]
    B.ball(0, -14, -4, 2.2, E('#e8607a'), 1.2, .7, .8)
    for x in (-5, 0, 5): B.tube([(x, -8.6, 13.4), (x * .8, -10.6, 7.6)], 1.1, E('#b8560e'))
@sym('fish')
def fish():
    m = E('#3f9cec'); B.flat([(9, 0), (23, 14), (20, 0), (23, -14)], 5, E('#1f6cc4'), bevel=1.6); B.ball(-5, 0, 0, 1, m, 19, 9, 12.6); B.flat([(-8, 10), (4, 19), (6, 8)], 4, E('#1f6cc4'), bevel=1.2); B.ball(-14, -7, 3, 3.4, E('#ffffff')); B.ball(-14.6, -9.8, 3, 1.7, E('#14203a'))
    for x in (-5, 2): B.tube([(x, -8.4, 7), (x + 3.4, -9, 0), (x, -8.4, -7)], 1.1, E('#bfe4ff'))
@sym('bird')
def bird():
    m = E('#e23f34'); o = B.mat('#f5a623', .5); B.ball(0, 0, -2, 1, m, 14, 9, 11.4, rot=(0, .35, 0)); B.ball(-8, 0, 11, 9, m); B.flat([(-15, 13.6), (-25, 8.4), (-14, 6.4)], 5, o, bevel=1.4); B.flat([(8, -3), (24, -14), (24, -7), (12, 5)], 5, E('#b52a22'), bevel=1.6); B.ball(3, -8, -1, 1, E('#ff7a5e'), 9, 3, 6, rot=(0, .5, 0)); B.ball(-11, -7.4, 12.6, 2.6, E('#ffffff')); B.ball(-11.6, -9.4, 12.6, 1.4, E('#1c1410'))
    for x in (-3, 4): B.tube([(x, 0, -12), (x, 0, -21), (x - 5, -2, -22)], 1.2, o)
@sym('snake')
def snake():
    B.tube([(21, 0, -18), (4, 0, -20), (-15, 0, -16), (-14, 0, -4), (2, 0, -2), (15, 0, 3), (14, 0, 13), (0, 0, 15), (-9, -1, 14)], [1.4, 4, 5, 5, 5, 5, 5, 4.6, 5], E('#4fb33e')); B.ball(-11, -2, 14, 7.4, E('#4fb33e'), 1.25, .9, .95)
    for x, z in ((8, -19.6), (-14, -11), (-4, -3), (10, .4), (15, 9), (4, 15)): B.ball(x, -4.4, z, 2.2, E('#c9ec62'), 1, .5, 1)
    B.ball(-13, -7.6, 17, 2.7, E('#ffffff')); B.ball(-13.6, -9.8, 17, 1.4, E('#16240e')); r = B.mat('#e0332a', .5); B.tube([(-19, -4, 12.6), (-25, -4, 12.6)], .9, r); [B.tube([(-24.6, -4, 12.6), (-28, -4, 12.6 + k * 2.6)], .8, r) for k in (-1, 1)]
@sym('boat')
def boat():
    B.cyl(0, 0, 6, 1.5, 36, B.mat('#7a4a26', .7)); B.flat([(2.4, 22), (20, -2), (2.4, -2)], 4, B.mat('#fff6e2', .7), bevel=1.2); B.flat([(-2.4, 17), (-15, -2), (-2.4, -2)], 4, E('#f79a2c'), bevel=1.2); B.flat([(-25, -4), (-12, -7), (12, -7), (25, -4), (17, -19), (0, -21), (-17, -19)], 12, E('#a65a28'), bevel=3); B.box(0, -5.6, -9.6, 38, 2, 2.6, gold(), .8)
@sym('flower')
def flower():
    for i in range(6): a = i * PI / 3 + R; B.ball(cos(a) * 13, 0, sin(a) * 13, 1, E('#f26aa8'), 10, 4.6, 8, rot=(0, -a, 0))
    B.ball(0, -2, 0, 7.6, E('#ffcf34'), 1, .8, 1)
@sym('star')
def star(): B.star(0, 0, 0, 25, E('#a877ee'), 7, .5, 5, 2.6); B.star(0, -3.6, 0, 14, E('#cdaaff'), 3, .5, 5, 1.2)

# ---------------------------------------------------------------- the things the sentences point at: 100 tall, foot at (0, 0)
TH = (-48, -10, 48, 108)
def thing(name): return pic(name, TH, 2., 12)
@thing('lamp')
def lamp():
    g = gold(); B.lathe([(0, 0), (23, 0), (22, 4), (12, 9), (5, 13), (4.4, 22), (9, 26), (4.4, 30), (4, 44), (14, 50), (26, 58), (24, 60), (0, 55)], g); B.lathe([(12.6, 56), (15, 66), (9, 80), (0, 98)], B.mat('#ff8a1e', .5, glow=1.6)); B.lathe([(7, 57), (9, 64), (4, 74), (0, 82)], B.mat('#fff0a0', .5, glow=2.4), 0, -9)
    for i in range(8): a = i * PI / 4 + .2; B.ball(cos(a) * 25, sin(a) * 25, 57, 2.4, E('#d8402e'))
@thing('statue')
def statue():
    s = B.mat('#b4bccb', .7, bump=.25, bump_size=6); d = B.mat('#8f98a8', .75, bump=.25); l = B.mat('#d3d9e4', .65); B.box(0, 0, 6, 50, 34, 13, d, 3); B.box(0, 0, 34, 33, 22, 44, s, 7); B.box(0, 0, 14, 36, 24, 6, s, 3); B.flat([(-15, 36), (15, 36), (9, 20), (-9, 20)], 5, l, y=-12, bevel=1.2)
    for k in (-1, 1): B.tube([(k * 16, -4, 50), (k * 17, -13, 42), (-k * 5, -15, 46)], 4.4, s)
    B.flat([(-22, 53), (-14, 88), (-8, 95), (8, 95), (14, 88), (22, 53)], 22, d, y=3, bevel=5)
    for k in (-1, 1):
        for z in (62, 70, 78): B.tube([(k * 11.6, -9, z), (k * (19.6 - (z - 62) * .22), -8, z)], 1.3, l)
    B.ball(0, -5, 74, 1, l, 12.4, 10, 15)
    for k in (-1, 1): B.tube([(k * 5 - 3, -14.4, 77), (k * 5, -15, 75.6), (k * 5 + 3, -14.4, 77)], 1., B.mat('#4d5566', .9))
    B.ball(0, -15, 71, 2, l, .9, 1, 1.6); B.tube([(-4, -13.4, 66), (0, -14.2, 64), (4, -13.4, 66)], 1., B.mat('#4d5566', .9))
@thing('jar')
def jar():
    m = B.mat('#d6713a', .45, coat=.3, bump=.15); B.lathe([(0, 0), (12, 0), (24, 16), (31, 40), (26, 60), (13, 72), (12, 82), (17, 88), (17, 91), (12, 91), (9, 84)], m)
    for z0, z1, c in ((44, 57, '#2f7f94'), (41, 44, '#f7e3ae'), (57, 60, '#f7e3ae')): r = lambda z: 31.6 - max(0, z - 40) * .245; B.lathe([(r(z0), z0), (r(z1), z1)], B.mat(c, .5, coat=.3), curve=False)
    for i in range(12): a = i * PI / 6; B.ball(cos(a) * 28.4, sin(a) * 28.4, 29, 2.8, B.mat('#8a3a1c', .6), .5 + .5 * abs(sin(a)), .5 + .5 * abs(cos(a)), 1.4)
    for k in (-1, 1): B.tube([(k * 12, 0, 80), (k * 30, 0, 80), (k * 31, 0, 66), (k * 25, 0, 56)], 3.2, m)
@thing('chair')
def chair():
    g = gold(); r = B.mat('#c8353a', .75, bump=.25)
    for x in (-21, 21):
        for y in (-13, 13): B.cyl(x, y, 14, 3.4, 28, g, r2=4.4); B.ball(x, y, 2, 4.4, g)
    B.box(0, 0, 31, 54, 38, 8, g, 3); B.box(0, -1, 38, 46, 34, 9, r, 4); B.box(0, 16, 64, 48, 7, 60, g, 7); B.box(0, 11.4, 64, 34, 4, 44, r, 3); B.star(0, 8.4, 66, 9.6, gold('#ffd658'), 3, .55, 6, 1)
    for k in (-1, 1): B.tube([(k * 26, 14, 56), (k * 26, -15, 56), (k * 26, -16, 34)], 3.2, g, smooth=False); B.ball(k * 26, -16, 57, 5, g); B.ball(k * 19, 16, 95, 5.4, g)
    B.ball(0, 16, 96, 4.4, E('#2f9ab0'))
@thing('drum')
def drum():
    B.lathe([(0, 0), (24, 0), (26, 4), (27, 24), (33, 54), (33, 57)], B.mat('#cc4130', .4, coat=.5)); B.lathe([(0, 59), (30, 59), (33, 56)], B.mat('#ffefd2', .6)); B.ring(0, 0, 56, 33, 2.8, gold()); B.ring(0, 0, 4, 25.6, 2.6, gold()); w = B.mat('#ffe6b0', .7)
    for i in range(10): a = i * PI / 5; b, e = a + PI / 10, a + PI / 5; B.tube([(cos(a) * 33.4, sin(a) * 33.4, 54), (cos(b) * 27, sin(b) * 27, 6), (cos(e) * 33.4, sin(e) * 33.4, 54)], 1.2, w, smooth=False)
    for k in (-1, 1): B.tube([(k * 9, -10, 64), (k * 34, 0, 90)], 2.4, B.mat('#b87a3a', .6)); B.ball(k * 9, -10, 64, 5, B.mat('#fff0cf', .7))

# ---------------------------------------------------------------- the figures. They are built looking at the child and turned: f front, s to the right, b from behind
TURN = {'f': 0, 's': R, 'b': PI}
def explorer(view, pose):
    """pose: stand, blink, w1, w2 (steps), p1, p2 (pushes), up (glad, arms up), oops, think, wrap."""
    def body():
        st = {'w1': 1, 'w2': -1, 'p1': 1, 'p2': -1}.get(pose, 0); push = pose[0] == 'p'; coat = B.mat('#1f9c90', .75, bump=.2, bump_size=20); skin = B.mat('#f6c49a', .55, soft=.12); boot = B.mat('#6e3f20', .5, coat=.2); leg = B.mat('#b2925c', .85)
        dark = B.mat('#17756d', .8); hat = B.mat('#f1dba6', .8, bump=.3, bump_size=30); red = B.mat('#e4453a', .7); lean = -6 if push else 0
        if pose == 'wrap':
            wrapped(17, 52, 0); B.tube([(16, -6, 14), (30, -8, 18), (36, -4, 6)], 2.4, LINEN())
        else:
            for k in (-1, 1):
                q = st * k; B.tube([(k * 7, 0, 24), (k * 7, -q * 7, 13), (k * 7.4, -q * 10, 5 + max(0, -q) * 4)], 5, leg); B.ball(k * 7.6, -q * 10 - 3, 4.4 + max(0, -q) * 5, 1, boot, 6.4, 9.4, 5)
            B.lathe([(0, 18), (15, 18), (16, 26), (14, 40), (10, 50), (0, 53)], coat, 0, lean * .5); B.lathe([(16.2, 24), (16.6, 27), (16, 30)], boot, 0, lean * .5, curve=False); B.box(0, -16.4 + lean * .5, 27, 7, 2.4, 6.4, gold(), 1)
            for z in (45, 38): B.ball(0, -12.4 + lean * .5 - (45 - z) * .3, z - 1, 1.3, dark)
            B.lathe([(12, 48), (14.6, 51), (10, 55), (0, 55)], red, 0, lean * .7); B.flat([(-6, 51), (6, 51), (0, 39)], 3, red, y=-13.4 + lean * .6, bevel=1)
            B.box(0, 15 + lean * .5, 36, 26, 13, 26, B.mat('#b2623a', .7), 5); B.box(0, 22 + lean * .5, 32, 18, 3, 11, B.mat('#d08a54', .7), 2); B.cyl(0, 15 + lean * .5, 52, 5, 32, B.mat('#e4bf78', .85), rot=(0, R, 0))
            for k in (-1, 1): B.tube([(k * 8, -11 + lean * .5, 47), (k * 10, 0, 53), (k * 8, 10, 47)], 1.6, B.mat('#8a4a24', .7))
            for k in (-1, 1):
                if push: pts = [(k * 13, lean, 45), (k * 13, -16, 43), (k * 9, -26, 43)]
                elif pose == 'up': pts = [(k * 13, 0, 45), (k * 23, -2, 54), (k * 26, -2, 70)]
                elif pose == 'think' and k > 0: pts = [(13, 0, 45), (20, -12, 38), (7, -21, 51)]
                elif pose == 'oops': pts = [(k * 13, 0, 45), (k * 24, -3, 42), (k * 29, -4, 52)]
                else: pts = [(k * 13, 0, 45), (k * 18, -st * -k * 4, 35), (k * 18, st * k * 9 - 2, 26)]
                B.tube(pts, [4.6, 4.4, 4.2], coat); B.ball(*pts[-1], 4.9, skin)
        # the head
        def head():
            B.ball(0, 0, 65, 17.6, skin, 1.02, .96, .96); hair = B.mat('#5c3319', .5, coat=.2); B.ball(0, 3.4, 67.6, 17.8, hair, 1.04, .96, .98)
            for k in (-1, 1): B.ball(k * 17.4, 0, 62, 3.8, skin, .7, .6, 1); B.ball(k * 15.6, -5, 68, 5, hair, .8, 1, 1.4)
            dk = B.mat('#26160c', .2, coat=1)
            for k in (-1, 1):
                x = k * 6.8
                if pose == 'up': B.tube([(x - 3.2, -16, 62), (x, -17, 65.4), (x + 3.2, -16, 62)], 1.1, dk)
                elif pose == 'blink': B.tube([(x - 3, -16.2, 63), (x, -16.8, 61.8), (x + 3, -16.2, 63)], 1, dk)
                elif pose == 'oops': B.ball(x, -14.6, 64, 5, B.mat('#ffffff', .3, coat=1), 1, .5, 1.1); B.ball(x, -17, 64, 2, dk, 1, .5, 1)
                else: B.ball(x, -15.4, 63.6, 3, dk, 1, .5, 1.3); B.ball(x + 1, -17, 65.2, 1.05, B.mat('#ffffff', .3, glow=.6))
                B.ball(k * 11.6, -13.4, 57.6, 3.2, B.mat('#f2957a', .7, soft=.1), 1, .35, .7)
            B.ball(0, -17.4, 60, 1.8, skin)
            if pose == 'wrap': B.lathe([(17.6, 53), (18.6, 57), (17.8, 61)], LINEN(), 0, 0, 0)
            elif pose == 'oops': B.ball(0, -15.8, 54.6, 2.4, B.mat('#8a2a20', .5), 1, .5, 1.2)
            elif push or pose == 'think': B.tube([(-3, -16, 55), (3, -16, 55.6)], .9, B.mat('#8a3a24', .6))
            else: B.tube([(-4, -15.6, 56), (0, -16.4, 53.4), (4, -15.6, 56)], 1, B.mat('#8a3a24', .6))
            B.lathe([(16.6, 73), (17.4, 80), (14, 89), (6, 94), (0, 94.6)], hat); B.lathe([(17.4, 75), (18, 79.6), (17, 82)], B.mat('#c4512e', .8), curve=False); B.lathe([(0, 73), (18, 73), (26, 72), (31, 74.6), (29, 76), (18, 75.6), (0, 76)], hat)
        B.group(head, y=lean * 1.1)
    def f(): B.group(body, rot=(0, 0, TURN[view]))
    return f
LINEN = lambda c='#dfd0aa': B.mat(c, .92, bump=.45, bump_size=26, second=B.darker(c, .07))
def bands(rows, w, seed, m=None):
    """Strips of linen round something: rows = [(z, radius)], w: how broad."""
    q = random.Random(seed)
    for i, (z, r) in enumerate(rows):
        o = B.lathe([(r - .6, -w / 2), (r + .9, -w / 2 + .8), (r + 1.1, 0), (r + .9, w / 2 - .8), (r - .6, w / 2)], m or LINEN(('#e2d5b2', '#d2c298', '#e9dec0')[i % 3]), 0, 0, z, rot=(q.uniform(-.16, .16), q.uniform(-.24, .24), 0), curve=False)
def wrapped(w, top, seed, y=1.):
    prof = lambda z: w * (.82 + .34 * sin(PI * min(1, max(0, (z - 8) / (top - 4))) ** .9) ** 1) ; B.lathe([(0, 9), (prof(11) * .8, 9), (prof(18), 18), (prof(32), 32), (prof(44) * .95, 44), (w * .66, top)], LINEN('#b8a67c')); bands([(13 + i * 6.8, prof(13 + i * 6.8) * (.97 if i < 5 else .86)) for i in range(int((top - 12) / 6.8) + 1)], 6.4, seed + 1)
FORM = {'walk': (15, 17, 18), 'look': (17, 25, 21), 'copy': (22, 19, 16)}
def mummy(kind, view, pose, part='all', col='blue'):
    """pose: stand, blink, w1, w2, foot (stands on one foot), hug, sleep. part 'scarf': only the scarf is seen."""
    w, hw, hh = FORM[kind]; hy = 52 + hh - 3
    def body():
        st = {'w1': 1, 'w2': -1}.get(pose, 0)
        for k in (-1, 1):
            q = st * k; up = max(0, -q) * 5 + (9 if pose == 'foot' and k > 0 else 0); fw = -8 if pose == 'foot' and k > 0 else -q * 9; x = k * w * .5
            B.tube([(x, 0, 20), (x, fw * .6, 12 + up * .5), (x, fw, 6 + up)], 5.6, LINEN('#cfbf96')); B.ball(x * 1.04, fw - 3.4, 5 + up, 1, LINEN(), 7.4, 10, 5.4); bands([(12 + up * .5, 6)], 4, k + 3)
        wrapped(w, 52, len(kind))
        arm = lambda pts: (B.tube(pts, 4.7, LINEN()), B.ball(*pts[-1], 5.6, LINEN('#e9dec0')), [B.ball(*(pts[1][i] for i in range(3)), 5.5, LINEN('#cfbf96'))])
        for k in (-1, 1):
            if pose == 'hug': pts = [(k * w * .95, 0, 43), (k * (w + 9), -9, 45), (k * 6, -w - 5, 36)]
            elif kind == 'walk': pts = [(k * w * .9, 0, 43), (k * w * .95, -13, 43 + st * k), (k * w * .8, -27, 41 + st * k * 2.4)] if view == 's' else [(k * w * .95, 0, 43), (k * (w + 5), -10, 37 + st * k * 3), (k * (w - 1), -20, 33 + st * k * 3)]
            elif kind == 'look' and k > 0: pts = [(w * .95, 0, 43), (w + 13, -9, 52), (w + 7, -15, 68)]
            elif kind == 'look': pts = [(-w * .95, 0, 43), (-w - 6, -2, 34), (-w - 5, st * -5, 25)]
            else: pts = [(k * w * .92, 0, 43), (k * (w + 11), -3, 38 + st * k * 4), (k * (w + 12), -7, 51 + st * k * 4)]
            arm(pts)
        # the head: strips of linen, a dark gap with two shining eyes
        def head():
            sk = LINEN(); B.ball(0, 0, 0, 1, sk, hw, hw * .92, hh); dark = B.mat('#43303c', .9); r = lambda z: hw * math.sqrt(max(.02, 1 - (z / hh) ** 2))
            for i, t in enumerate((-.84, -.6, -.36, .44, .66, .86)): B.lathe([(r(t * hh - 2.4) - .3, -3), (r(t * hh) + 1.2, 0), (r(t * hh + 2.4) - .3, 3)], LINEN(('#e2d5b2', '#d2c298', '#e9dec0')[i % 3]), 0, 0, t * hh, rot=(.07 * (-1) ** i, .12 * (-1) ** i, 0)).scale = (1, .92, 1)
            n = 24; vs = []      # the gap: a piece of a slightly bigger ball
            g = B.ball(0, 0, 0, 1, dark, hw * 1.012, hw * .932, hh * 1.012); bo = g.modifiers.new('x', 'BOOLEAN'); bo.operation = 'INTERSECT'; c = B.box(0, -hw * .8, -hh * .02, hw * 1.76, hw * 1.2, hh * .72, dark, 5); c.hide_render = True; bo.object = c
            R0 = {'look': 8.6, 'copy': 6, 'walk': 5.6}[kind]; gap = 9.6 if kind == 'look' else 7.6; ey = -.04 * hh; lit = B.mat('#fff3b0', .4, glow=.9); front = lambda x: -hw * .93 * math.sqrt(max(.05, 1 - (x / hw) ** 2 - (ey / hh) ** 2))
            for k in (-1, 1):
                x = k * gap; y = front(x) - .5
                if pose in ('hug', 'sleep', 'blink'): d = 1 if pose == 'hug' else -1; B.tube([(x - R0 * .72, y, ey - d * 1.4), (x, y - 1, ey + d * 2.6), (x + R0 * .72, y, ey - d * 1.4)], 1.4, lit)
                else: B.ball(x, y + 1.4, ey, R0, lit, 1, .5, 1); B.ball(x, y - 2, ey - .6, R0 * .46, B.mat('#2a1a14', .2, coat=1), 1, .6, 1.1); B.ball(x + 1.2, y - 3.6, ey + 1.4, R0 * .18, B.mat('#ffffff', .3, glow=1.))
                if kind == 'look': B.ring(x, y - 1.8, ey, R0 + 1.8, 1.4, gold('#e0a024'), rot=(R, 0, 0))
                if pose != 'sleep': B.ball(k * (gap + R0 * .8), front(k * (gap + R0 * .8)) - .3, ey - R0 - 3.6, 3, B.mat('#f09078', .7), 1, .4, .7)
            if kind == 'look': B.tube([(-1.6, front(0) - 2, ey), (1.6, front(0) - 2, ey)], 1.4, gold('#e0a024'))
            if kind == 'copy':
                for k in (-1, 1): B.ball(k * 11.4, 0, hh + 5, 1, LINEN(), 11, 5, 6, rot=(0, k * -.5, 0)); B.ball(k * 12, -3, hh + 5, 1, LINEN('#c8b78c'), 6, 4, 2.6, rot=(0, k * -.5, 0))
                B.ball(0, -1, hh + 1, 5, LINEN('#c8b78c'))
            if kind == 'walk' and pose != 'sleep': B.tube([(-4, 0, hh - 2), (-13, 0, hh + 9), (-22, 0, hh + 1)], [2.4, 2.2, 1.8], LINEN())
            if pose == 'sleep': c = B.mat('#5276d0', .85, bump=.3); B.lathe([(hw * .95, hh * .36), (hw * .84, hh * .8), (hw * .4, hh * 1.22), (0, hh * 1.34)], c, 0, 1); B.tube([(0, 0, hh * 1.2), (hw * .7, 0, hh * 1.36), (hw * 1.24, 0, hh * .86)], [7, 4.6, 2.6], c); B.ball(hw * 1.27, 0, hh * .78, 4.6, B.mat('#fff4dc', .9, bump=.6)); B.lathe([(hw * .93, 0), (hw * 1.02, 3), (hw * .9, 7)], B.mat('#fff4dc', .9, bump=.6, bump_size=20), 0, 0, hh * .26)
        B.group(head, z=hy)
    def scarf():
        c = {'blue': '#2f6fd8', 'red': '#dc3a30', 'green': '#2fa04e', 'yellow': '#f2b41e'}[col]; m = B.mat(c, .85, bump=.35, bump_size=24); wh = B.mat('#ffffff' if col != 'yellow' else '#6a3f0c', .85); r = w * .86 + 2.4; B.ring(0, 0, 51, r, 4.8, m); tx = 6
        B.flat([(-6, 0), (6, 0), (7, -25), (-6.6, -25)], 3.6, m, y=-r - 3.4, bevel=1, x=tx, z=51); B.ball(tx, -r - 3.4, 50.6, 5.4, m)
        n = 15
        for i in range(n):
            a = 2 * PI * i / n; x, y = cos(a), sin(a)
            if col == 'blue': B.tube([(x * (r + 1.4), y * (r + 1.4), 55.4), (x * (r + 5), y * (r + 5), 51), (x * (r + 1.4), y * (r + 1.4), 46.6)], 1.1, wh)
            elif col == 'red': B.ball(x * (r + 4.2), y * (r + 4.2), 51 + (1.8 if i % 2 else -1.8), 1.7, wh)
            elif col == 'green': b = a + 2 * PI / n; z = lambda j: 53.4 if j % 2 else 48.6; B.tube([(x * (r + 4.8), y * (r + 4.8), z(i)), (cos(b) * (r + 4.8), sin(b) * (r + 4.8), z(i + 1) if i < n - 1 else 51)], 1., wh)
            else: B.box(x * (r + 3.4), y * (r + 3.4), 53 if i % 2 else 48.6, 2 * PI * r / n * .95, 3.4, 4.4, wh, .8, rot=(0, 0, a + R))
        y = -r - 5.6
        for i in range(4):
            z = 43 - i * 5
            if col == 'blue': B.box(tx, y, z, 12.4, 1, 1.9, wh, .4)
            elif col == 'red': B.ball(tx + (2.6 if i % 2 else -2.6), y, z, 1.5, wh)
            elif col == 'green': B.tube([(tx + (4.4 if i % 2 else -4.4), y, z + 2), (tx + (-4.4 if i % 2 else 4.4), y, z - 3)], .9, wh)
            else: B.box(tx + (3 if i % 2 else -3), y, z, 6, 1, 4.6, wh, .4)
    def f():
        if part == 'all': B.group(body, rot=(0, 0, TURN[view])); return
        B.group(body, rot=(0, 0, TURN[view])); H = B.tint('#hold', '#ffffff')
        for o in list(bpy.data.objects):
            ms = getattr(o.data, 'materials', None)
            if ms: [ms.pop() for _ in range(len(ms))]; ms.append(H)
        B.group(scarf, rot=(0, 0, TURN[view]))
    return f
for v in 'fsb':
    for p in ('stand', 'w1', 'w2', 'p1', 'p2') + (('blink', 'up', 'oops', 'think', 'wrap') if v == 'f' else ('blink', 'up', 'oops') if v == 's' else ()): pic(f'ex~{v}{p}', MAN, 1.5, 10)(explorer(v, p))
for k in FORM:
    for v in 'fsb':
        for p in ('stand', 'w1', 'w2') + (('blink', 'foot', 'sleep', 'hug') if v == 'f' else ('blink', 'foot', 'sleep') if v == 's' else ('foot', 'sleep')): pic(f'{k}~{v}{p}', MAN, 1.5, 10)(mummy(k, v, p))
        for c in ('blue', 'red', 'green', 'yellow'): pic(f'{k}~{v}~{c}', MAN, 1.5, 10, outline=.8)(mummy(k, v, 'stand', 'scarf', c))
@pic('cane', (-14, -6, 14, 54), 2., 10)
def cane(): B.tube([(0, 0, 0), (0, 0, 40), (3, 0, 47), (9, 0, 45), (10, 0, 40)], 2.3, B.mat('#a0602a', .5, coat=.4))
@pic('crown', (-30, -4, 30, 42), 2.4, 10)
def crown():
    g = gold('#f5c040'); B.lathe([(18.4, 0), (19.6, 0), (19.6, 9), (18.4, 9)], g, curve=False)
    for i in range(7):
        a = -R + i * 2 * PI / 7; h = 34 if i == 0 else 27; x, y = cos(a) * 20, sin(a) * 20
        B.tube([(x * .95, y * .95, 6), (x * 1.04, y * 1.04, h * .6), (x * 1.12, y * 1.12, h)], [6.4, 4.2, .8], g); B.ball(x * 1.14, y * 1.14, h + 1, 2.4, gold('#ffdc74'))
        b = a + PI / 7; B.ball(cos(b) * 20, sin(b) * 20, 5, 2.3, B.mat(('#d8402e', '#2f8fa6')[i % 2], .2, coat=1))
    B.ring(0, 0, 1.2, 19.8, 1.6, gold('#ffd460')); B.ring(0, 0, 9.4, 19.8, 1.4, gold('#ffd460'))
@pic('cup', (-16, -3, 18, 18), 3., 14)
def cup():
    w = B.mat('#fdf7ea', .25, coat=.7); B.lathe([(0, 0), (5, 0), (8, 4), (9.4, 13), (8.4, 13), (7, 5), (0, 3)], w); B.cyl(0, 0, 11, 8.6, .8, B.mat('#a8602a', .3)); B.ring(9.6, 0, 8, 3.4, 1.2, w, rot=(R, 0, 0)); B.lathe([(8.2, 6), (9, 7.4), (9.2, 9)], B.mat('#2f8fa6', .4), curve=False)

@pic('sandwich', (-22, -10, 22, 14), 3., 14)
def sandwich():
    b = B.mat('#f0c07a', .8, bump=.3, bump_size=20)
    for z in (-3.6, 5): B.box(0, 0, z, 34, 20, 5, b, 2.2); B.box(0, 0, z, 31, 17, 5.2, B.mat('#fbe4b4', .9), 1.6)
    B.box(0, -.6, .2, 35, 21, 1.8, B.mat('#6cbc4a', .6, bump=.5, bump_size=12), .8); B.box(0, 0, 1.8, 33, 20, 1.6, B.mat('#e8503c', .4, coat=.3), .6); B.box(0, -.4, -1, 34, 21, 1.3, B.mat('#ffd24a', .5), .5)
@pic('mitt', (-12, -10, 12, 10), 3., 14)
def mitt():
    """A bandaged hand that holds the edge of a hole."""
    l = B.mat('#f4ead0', .85, bump=.3, bump_size=14); B.ball(0, 0, 0, 1, l, 8, 6, 6)
    for x in (-4.6, 0, 4.6): B.ball(x, -4.6, -1.6, 1, l, 2.7, 3, 4.4)
@pic('stand', (-20, -8, 20, 24), 2.6, 14)
def stand():
    """A small round table for a cup, 17 high."""
    w = B.mat('#b57a44', .6, coat=.2, bump=.2, bump_size=8); B.cyl(0, 0, 15.6, 16, 3, w, bevel=1.2); B.lathe([(0, 17.2), (11, 17.3), (11.4, 17.8), (0, 17.9)], B.mat('#d8452f', .9), curve=False); B.cyl(0, 0, 8, 2.6, 14, w); [B.tube([(0, 0, 4), (cos(a) * 11, sin(a) * 9, 0)], 1.7, w) for a in (.5, 2.6, 4.7)]
@pic('niche', (-20, -32, 20, 32), 2.4, 4)
def niche():
    """A box of stone let into a wall, 34 x 56: a thing stands in it."""
    B.flat([(-17, -28), (-17, 28), (17, 28), (17, -28)], 7, B.mat('#e6bd80', .85, bump=.3, bump_size=8), bevel=2, holes=[[(-13, 24), (13, 24), (13, -24), (-13, -24)]]); B.box(0, 7, 0, 28, 2, 50, B.mat('#8a5a34', .95, bump=.3), 0); B.box(0, 2, -23.6, 27, 10, 3, B.mat('#d8a868', .85), .8)

if __name__ == '__main__':
    want = sys.argv[2].split(',') if len(sys.argv) > 2 else ['']
    for n, (f, box, px, pitch, k) in P.items():
        if not any(n[3:].startswith(q) for q in want): continue
        if os.environ.get('NEW') and os.path.exists(os.path.join(sys.argv[1], n + '.json')): continue
        B.render(n, f, sys.argv[1], box=box, px=px * float(os.environ.get('PXK', 1)), pitch=pitch, **k); print(n, flush=True)
