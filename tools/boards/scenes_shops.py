"""Backgrounds of Style Studio and the Beauty Salon.   tools/boards/blend.sh tools/boards/scenes_shops.py [name,…]
The numbers y are those of the board (from the top), as in ui/deep/style_art.js and salon_art.js; V() and F() turn them into the world:
V(y) the height on the back wall, F(y) how far away the foot of a thing stands. The clothes come from scenes_shops_parts.py, here in fixed colours."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, random, bpy
import b3d as B, scene as S, scenes_shops_parts as P
from math import sin, cos, pi
P.tint = lambda zone, default, **k: B.mat(default, **k)      # the clothes hang here in one colour, the game does not paint them
# Blender melts all balls with the same first name into one thing with one colour (white trees next to white clouds), so every blob gets a name of its own
_blob, _count = B.blob, [0]
def own_blob(*a, **k): o = _blob(*a, **k); _count[0] += 1; o.name = 'blob%dx' % _count[0]; return o
B.blob = own_blob
R = {'h': 560, 'foot': 400, 'W': 0}
def room(h, foot): R.update(h=h, foot=foot, W=S.y_of(h - foot)); S.T['sky'] = None
def V(y): return S.up(R['foot'] - y)
def F(y): return S.y_of(R['h'] - y)
def Z(y, line): """The height of a thing that stands on the line `line` and is seen at y."""; return S.up(line - y)
GOLD = lambda: B.mat('#efb63c', .3, metal=.45, coat=.4)
WHITE = lambda: B.mat('#fff6f0', .5, coat=.15)
def wood(c, coat=.2): return B.mat(c, .55, coat=coat, bump=.25, bump_size=3, second=B.darker(c, .1))
def shade(c, s=.2): return {'m': c, 'd': B.darker(c, .22), 'l': B.lighter(c, .4), 'trim': B.lighter(c, .75)}
def bulb(x, y, z, r=4.6): B.ball(x, y, z, r, B.mat('#fff0c0', .3, glow=1.1)); B.ring(x, y + r * .6, z, r * .9, r * .28, GOLD(), rot=(pi / 2, 0, 0))
def slab(pts, z0, z1, m, bevel=1.):
    """A flat piece on the ground: points (x, y) of the world, from z0 up to z1."""
    n = len(pts); a = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n)); pts = pts if a > 0 else pts[::-1]
    me = bpy.data.meshes.new('slab'); me.from_pydata([(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts], [], [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]); me.update(); o = B._add(me, m, False)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.angle_limit = .6
    return o
def ground(near, far, m, z=0): return slab([(-300, near), (860, near), (860, far), (-300, far)], z - 20, z, m, 0)
def planks(cols, front=-260, n=7, d=None):
    """A floor of long boards from the wall to us."""
    d = d or (R['W'] - front) / n; rnd = random.Random(4); ground(front, R['W'] + 4, B.mat(B.darker(cols[0], .35), .9), -2)
    for i in range(n):
        x = -60 - rnd.random() * 90
        while x < 620: w = 120 + rnd.random() * 70; B.box(x + w / 2, R['W'] - d * (i + .5), -5, w - 1.4, d - 1.4, 10, wood(cols[rnd.randrange(len(cols))]), 1.2); x += w
def tiles(a, b, s=44, front=-260, coat=.5):
    for j in range(int((R['W'] - front) / s) + 1):
        for i in range(-1, int(560 / s) + 2): B.box(i * s + 10, R['W'] - s * (j + .5), -4, s - 1.2, s - 1.2, 8, B.mat(a if (i + j) % 2 else b, .3, coat=coat), .9)
def striped(a, b, w=28, top=None):
    y = R['W']; h = V(0) + 60; B.box(280, y + 8, h / 2, 700, 10, h, B.mat(a, .85), 0)
    for i in range(0, 22, 2): B.box(i * w + 14, y + 2.4, h / 2, w, 2, h, B.mat(b, .85), .6)
def skirting(h=12, col='#fff6f0'): B.box(280, R['W'] - 1, h / 2, 640, 7, h, B.mat(col, .5, coat=.2), 1.6); B.box(280, R['W'] - 2.4, h + 1.4, 640, 9, 3, B.mat(B.lighter(col, .3), .5, coat=.2), 1)
def wainscot(y0, a='#fff3ee', b='#ffe4e2', n=9):
    """White wood on the lower part of a wall, up to the line y0."""
    h = V(y0); y = R['W']; B.box(280, y - .4, h / 2, 640, 6, h, B.mat(a, .55, coat=.15), 0); B.box(280, y - 4, h, 640, 10, 5, B.mat(B.lighter(a, .5), .5, coat=.2), 1.6)
    for i in range(n): B.box((i + .5) * 560 / n, y - 3.6, h * .54, 560 / n - 14, 2, h - 26, B.mat(b, .6), 1.4); B.box((i + .5) * 560 / n, y - 4.8, h * .54, 560 / n - 24, 2, h - 36, B.mat(a, .55, coat=.15), 1.2)
def arch(r, top, low, n=14, round_=1.):
    """The outline of a mirror with a round top: heights in the world, r half its width."""
    k = r * round_; return [(-r, low), (-r, top - k)] + [(-r * cos(pi * i / n), top - k + k * sin(pi * i / n)) for i in range(1, n)] + [(r, top - k), (r, low)]
def glass(pts, x, y, streaks, a='#b9dcf2', b='#e4f3fb', bevel=1.2, low=0, high=300):
    """The glass of a mirror: a pale blue sheet with bright stripes that lean to the right."""
    h2 = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]; b = '#%02x%02x%02x' % tuple(round(p + (q - p) * .42) for p, q in zip(h2(a), h2(b)))      # soft stripes: the figure in front is what the child looks at
    B.flat(pts, 3, B.mat(a, .5, glow=.06), y=y, bevel=.6, x=x); r = max(p[0] for p in pts); top = max(p[1] for p in pts); base = min(p[1] for p in pts)
    from mathutils import geometry
    for x0, w in streaks:
        q = [(x0, base), (x0 + w, base), (x0 + w + (top - base) * .32, top), (x0 + (top - base) * .32, top)]; q = clip(q, pts)
        if len(q) > 2: B.flat(q, 1, B.mat(b, .5, glow=.08), y=y - 1.8, bevel=0, x=x)
def clip(sub, box):
    """What of the polygon sub lies inside the convex polygon box."""
    a = sum(box[i][0] * box[(i + 1) % len(box)][1] - box[(i + 1) % len(box)][0] * box[i][1] for i in range(len(box))); box = box if a > 0 else box[::-1]; out = sub
    for i in range(len(box)):
        (x1, y1), (x2, y2) = box[i], box[(i + 1) % len(box)]; f = lambda p: (x2 - x1) * (p[1] - y1) - (y2 - y1) * (p[0] - x1); src, out = out, []
        for j in range(len(src)):
            p, q = src[j], src[(j + 1) % len(src)]; u, v = f(p), f(q)
            if u >= 0: out.append(p)
            if (u >= 0) != (v >= 0): t = u / (u - v); out.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
        if not out: break
    return out
def rounded(w, z0, z1, r, n=6):
    """A rectangle with round corners, w half its width."""
    p = []
    for cx, cz, a in ((w - r, z0 + r, -pi / 2), (w - r, z1 - r, 0), (-w + r, z1 - r, pi / 2), (-w + r, z0 + r, pi)): p += [(cx + cos(a + pi / 2 * i / n) * r, cz + sin(a + pi / 2 * i / n) * r) for i in range(n + 1)]
    return p
def stage(x, line, r, h=13, top='#f59ab9', side='#c9628c', rim='#ffd9e6'):
    """The round stage: the middle of its top is seen on the line."""
    y = S.y_of(R['h'] - line - (h + 2) * cos(math.radians(S.T['pitch']))); z = h + 2; B.lathe([(0, 0), (r - 3, 0), (r, -2), (r, -h + 3), (r + 3, -h + 1), (r + 3, -h - 2), (0, -h - 2)], B.mat(side, .5, coat=.3), x, y, z, curve=False, n=96); B.lathe([(0, 0), (r - 6, 0), (r - 4, 1), (r - 4, 1.6), (0, 1.8)], B.mat(top, .95, bump=.5, bump_size=40), x, y, z, curve=False, n=96); B.ring(x, y, z + 1.6, r * .84, 1.3, B.mat(rim, .8)); B.ring(x, y, z - 1, r - 1.4, 1.8, GOLD())
def hang(fn, col, x, y, top, s, deep=.5):
    """A piece of clothing on a hanger; top: the height of its rail."""
    w = B.mat('#c98a4a', .5, coat=.3); z = top - 16; B.tube([(x, y, top + 2), (x + 3.4, y, top + 3.4), (x + 4, y, top - 1), (x, y, top - 5), (x, y, z)], .8, B.mat('#9aa3b4', .3, metal=.6)); B.tube([(x - 34 * s, y, z - 12 * s), (x, y, z), (x + 34 * s, y, z - 12 * s)], 1.6, w, smooth=False); B.group(lambda: fn(shade(col)), x, y, z - 246 * s, (s, s * deep, s))
def spool(x, y, z, col, h=20, r=7): w = B.mat('#e6c08a', .6); [B.cyl(x, y, z + q, r * 1.25, 3, w, bevel=.8) for q in (1.5, h - 1.5)]; B.cyl(x, y, z + h / 2, r, h - 6, B.mat(col, .8, stripes=(B.darker(col, .2), .5, 'Z')), bevel=.8)
def roll(x, y, z, col, l=60, r=8): B.cyl(x, y, z + r, r, l, B.mat(col, .9, bump=.3, bump_size=40), rot=(0, pi / 2, 0), bevel=1); [B.cyl(x + k * l / 2, y, z + r, r * .4, 4, B.mat('#e6c08a', .6), rot=(0, pi / 2, 0), bevel=.6) for k in (-1, 1)]
def hatbox(x, y, z, col, r=18, h=22, bow='#fff6ea'): B.cyl(x, y, z + h * .42, r, h * .84, B.mat(col, .6, stripes=(B.lighter(col, .4), .16, 'X')), bevel=1.6); B.cyl(x, y, z + h * .9, r * 1.08, h * .26, B.mat(B.darker(col, .1), .5, coat=.3), bevel=1.6); [B.ball(x + k * r * .22, y - r * .1, z + h * 1.1, r * .2, B.mat(bow, .5), 1.2, .7, .7, rot=(0, k * -.4, 0)) for k in (-1, 1)]; B.box(x, y - r - .4, z + h * .5, 5, 2, h * .96, B.mat(bow, .5), .6)
def pile(x, y, z, cols, w=34, d=24):
    for i, c in enumerate(cols): B.box(x + (i % 2) * 1.6 - .8, y, z + 3.4 + i * 6.4, w - (i % 3), d, 6.2, B.mat(c, .9, bump=.3, bump_size=30), 2.8)
def plant(x, line, h=70, pot='#e8835a', leaf='#4fa85a', n=9, r=12):
    y = F(line); B.lathe([(0, 0), (r * .72, 0), (r, h * .26), (r * 1.14, h * .27), (r * 1.14, h * .33), (r * .9, h * .33), (0, h * .3)], B.mat(pot, .55, coat=.3), x, y, 0, curve=False); m, q = B.mat(leaf, .5, coat=.2), B.mat(B.darker(leaf, .18), .5, coat=.2)
    for i in range(n): a = i * 2.4 + .4; k = .55 + .45 * ((i * 5) % n) / n; dx, dy = cos(a) * h * .36 * (1.3 - k), sin(a) * h * .2 * (1.3 - k); B.tube([(x, y, h * .3), (x + dx * .5, y + dy * .5, h * (.3 + .45 * k)), (x + dx, y + dy, h * (.3 + .66 * k)), (x + dx * 1.35, y + dy * 1.35, h * (.26 + .6 * k))], [h * .012, h * .05, h * .055, h * .004], m if i % 2 else q)
def curtain(x0, x1, y, z0, z1, col, n=6, tie=None):
    """Velvet in soft folds between x0 and x1; tie: +1 or -1, drawn to that side in the lower third."""
    x0, x1 = min(x0, x1), max(x0, x1); w = (x1 - x0) / n; m, d = B.mat(col, .8, bump=.2, bump_size=30), B.mat(B.darker(col, .16), .8, bump=.2, bump_size=30)
    for i in range(n):
        x = x0 + w * (i + .5); f = (lambda z: 0) if not tie else (lambda z: tie * abs(x - (x1 if tie > 0 else x0)) * .62 * max(0, 1 - abs((z - z0) / (z1 - z0) - .34) * 2.6)); zs = [z1 + (z0 - z1) * j / 9 for j in range(10)]
        B.tube([(x + f(z) + sin(j * .9 + i) * w * .05, y + (3 if i % 2 else 0), z) for j, z in enumerate(zs)], [w * .56] * 9 + [w * .62], d if i % 2 else m)
def stars(n, y0, y1, seed=1, far=2600):
    rnd = random.Random(seed); a = math.radians(S.T['pitch'])
    for i in range(n): x, l = rnd.random() * 560, R['h'] - (y0 + rnd.random() ** 1.3 * (y1 - y0)); B.ball(x, far, (l - far * sin(a)) / cos(a), .7 + rnd.random() * 1.1, B.mat('#fff6d8', .5, glow=1.6))
def sky_ball(x, y, r, col, glow=1., far=2700): a = math.radians(S.T['pitch']); return B.ball(x, far, (R['h'] - y - far * sin(a)) / cos(a), r, B.mat(col, .8, glow=glow, bump=.3, bump_size=8), 1, .3, 1)
def cloud(x, y, s): S.cloud(x, R['h'] - y, s, 2400)
def on_far(y, far): a = math.radians(S.T['pitch']); return (R['h'] - y - far * sin(a)) / cos(a)
def dim(sun='#fff0d2', k=1.): S.T['sun'] = k
def ship(x, line, s=1., hull='#d8583e', z=0, lit=False):
    y = F(line); w = B.mat('#fbf6ea', .6); B.flat([(-34 * s, 13 * s), (-27 * s, 0), (26 * s, 0), (38 * s, 15 * s)], 18 * s, B.mat(hull, .5, coat=.3), y=y, bevel=2.4 * s, x=x, z=z); B.box(x, y, z + 14 * s, 66 * s, 19 * s, 3 * s, w, 1.2 * s); B.box(x - 8 * s, y, z + 22 * s, 26 * s, 12 * s, 15 * s, w, 2 * s); B.cyl(x - 2 * s, y, z + 35 * s, 4.4 * s, 13 * s, B.mat('#3f7fb8', .5), bevel=1 * s); g = B.mat('#ffd98a', .4, glow=1.2) if lit else B.mat('#7fb8d8', .2, coat=1)
    for k in (-1, 0, 1): B.cyl(x - 8 * s + k * 8 * s, y - 6.4 * s, z + 23 * s, 2.4 * s, 1.4, g, rot=(pi / 2, 0, 0), bevel=.3)
def crane(x, line, h, col, lit=False, z=0):
    y = F(line); m = B.mat(col, .55, coat=.2); H = S.up(h); w = h * .1
    for a in (-1, 1):
        for b in (-1, 1): B.tube([(x + a * w, y + b * w * .7, z), (x + a * w * .55, y + b * w * .4, z + H * .84)], h * .016, m)
    for i in range(5): t = i / 5; q = w * (1 - .45 * t); B.tube([(x - q, y - q * .7, z + H * .84 * t), (x + q * .9, y - q * .7, z + H * .84 * (t + .2))], h * .009, m)
    B.box(x, y, z + H * .9, h * .2, h * .16, H * .14, m, h * .02); B.box(x - h * .03, y - h * .085, z + H * .91, h * .09, 1.4, H * .07, B.mat('#ffd98a', .4, glow=1.) if lit else B.mat('#cfe8f2', .2, coat=1), .6); B.tube([(x + h * .2, y, z + H * .97), (x - h * .7, y, z + H * 1.06)], h * .022, m); B.tube([(x, y, z + H * 1.12), (x - h * .64, y, z + H * 1.06)], h * .007, m); B.tube([(x, y, z + H * .96), (x, y, z + H * 1.13)], h * .012, m)
    B.tube([(x - h * .62, y, z + H * 1.04), (x - h * .62, y, z + H * .78)], h * .006, B.mat('#4a4660', .6)); B.box(x - h * .62, y, z + H * .73, h * .13, h * .1, H * .1, B.mat('#c8604a', .6), h * .012)

# ================================================================ Style Studio
PINKS = ('#ffdbe5', '#ffe9ef')
def style_shop():
    """Levels 1-3 (and, 26 higher, the old game): a tall mirror on the left, the stage before it (top on 487), the white wall unit on the right behind the cards (219-559, 116-370)."""
    room(600, 446); striped(*PINKS); planks(('#dba877', '#d19c69', '#e2b183')); wainscot(372); skirting(); W = R['W']; w = WHITE(); g = GOLD()
    # the wall unit: a cornice, an open middle, shelves with folded things below
    x0, x1 = 221, 566; X = (x0 + x1) / 2; B.box(X, W - 22, V(243), x1 - x0, 6, V(110) - V(376), B.mat('#ffece9', .7), 1); [B.box(x, W - 30, V(278), 9, 44, V(110) - V(446), w, 2) for x in (x0 + 4, x1)]
    for y, h in ((112, 11), (373, 9), (441, 9)): B.box(X, W - 32, V(y), x1 - x0 + 8, 52, h, w, 2.6)
    B.box(X, W - 34, V(105), x1 - x0 + 16, 58, 6, B.mat('#ffd3de', .5, coat=.3), 2.4)
    for x in (305, 390, 475): B.box(x, W - 32, V(407), 6, 44, V(377) - V(437), w, 1.6)
    z = V(437); y = W - 42; pile(248, y, z, ('#8fc8c0', '#f2c95a', '#e88aa8', '#7fa8dc')); pile(284, y, z, ('#c8a4ee', '#f7ede0', '#ef8a62')); hatbox(330, y, z, '#b48ae0', 15, 22); hatbox(366, y, z, '#79c4ba', 16, 30)
    for i, c in enumerate(('#e8705a', '#5aa8c8', '#f2c23a')): roll(432, y + 6 - i * 0, z + (0 if i < 2 else 15), c, 66, 8.4) if i == 0 else None
    roll(432, y - 6, z, '#5aa8c8', 66, 8); roll(432, y + 10, z, '#e8705a', 66, 8); roll(432, y + 2, z + 14, '#f2c23a', 66, 8)
    pile(500, y, z, ('#f7a8c0', '#8fb8e8', '#fff0dc', '#9ad48a')); [spool(530 + i * 13, y, z, c, 24, 4.6) for i, c in enumerate(('#e8485a', '#4aa0d0', '#6aba5a'))]
    # the mirror
    X = 116; B.flat(arch(88, V(110), V(486)), 10, g, y=W - 14, bevel=3, x=X); glass(arch(76, V(122), V(480)), X, W - 20, ((-74, 20), (-40, 8), (6, 14)))
    for y in (212, 256, 300, 344, 388): [bulb(X + k * 82, W - 20, V(y)) for k in (-1, 1)]
    for a in (.2, .5, .8): bulb(X - cos(pi * a) * 82, W - 20, V(198) + sin(pi * a) * 82)
    B.ball(X, W - 22, V(108), 8, B.mat('#ff8fb4', .3, coat=.8), 1, .7, 1); [B.ball(X + k * 11, W - 21, V(106), 7, g, 1.4, .6, .7, rot=(0, k * .5, 0)) for k in (-1, 1)]
    stage(X, 487, 98)
    # the rail with clothes at the left end, a box and spools in front of it
    y = W - 52; B.cyl(-6, y, V(206), 2.4, 60, g, rot=(0, pi / 2, 0), bevel=.6); B.cyl(24, y, V(330), 2.4, V(206) - V(452), g, bevel=.6); B.ball(24, y, V(204), 4, g); hang(P.dress, '#a98fe0', 4, y - 4, V(206), .46)
    hatbox(14, F(520), 0, '#7ac0b8', 19, 26); hatbox(14, F(520), 28, '#f2a0bc', 15, 18); [spool(210 + i * 1, F(504 + i * 12), 0, c, 15, 5) for i, c in enumerate(('#e8705a', '#5aa8c8'))]

def style_dressing():
    """Level 4, the dressing room: three mirrors with a round stage before each (middle 97, 279, 461; the tops on 321). Only the upper 376 are seen."""
    room(376, 316); striped(*PINKS); planks(('#dba877', '#d19c69', '#e2b183'), n=4); wainscot(262, n=3); skirting(9); W = R['W']; g = GOLD()
    for i in range(3):
        X = 97 + i * 182; B.flat(rounded(81, V(312), V(148), 14), 10, g, y=W - 14, bevel=3, x=X); glass(rounded(70, V(305), V(158), 9), X, W - 20, ((-66, 18), (-34, 7), (8, 13)))
        for y in (176, 210, 244, 278): [bulb(X + k * 75.4, W - 20, V(y), 4) for k in (-1, 1)]
        stage(X, 321, 66, 8, top=('#f59ab9', '#f59ab9', '#f59ab9')[i])
    for x, c in ((188, '#79c4ba'), (370, '#f2c95a')): plant(x, 334, 46, c, n=8, r=8)
    hatbox(20, F(352), 0, '#b48ae0', 15, 18); pile(62, F(356), 0, ('#8fc8c0', '#f7ede0', '#ef8a62'), 30, 20); [spool(420 + i * 13, F(352 + (i % 2) * 5), 0, c, 16, 5) for i, c in enumerate(('#e8705a', '#5aa8c8', '#f2c23a', '#8a62c0'))]; hatbox(520, F(350), 0, '#79c4ba', 16, 20)

def style_letter():
    """Level 5, the letters: the work table of the tailor on the left (the paper covers all above 280), the doll in front of an oval mirror on the right (its stage on 358)."""
    room(376, 330); striped(*PINKS); planks(('#dba877', '#d19c69', '#e2b183'), n=4); wainscot(270); skirting(10); W = R['W']; g = GOLD(); w = WHITE()
    X = 464; B.flat(arch(84, V(78), V(356)), 10, g, y=W - 14, bevel=3, x=X); glass(arch(73, V(89), V(350)), X, W - 20, ((-70, 20), (-38, 8), (2, 14))); [bulb(X + k * 78.6, W - 20, V(y), 4.4) for y in (176, 214, 252, 290) for k in (-1, 1)]; [bulb(X - cos(pi * a) * 78.6, W - 20, V(162) + sin(pi * a) * 78.6, 4.4) for a in (.2, .5, .8)]; stage(X, 358, 78, 9)
    # the table with a sewing machine, cloth and spools
    B.box(196, W - 34, Z(292, 336), 330, 56, 7, B.mat('#e9b67e', .5, coat=.3, bump=.2, bump_size=4), 2.4); [B.box(x, W - 34, Z(292, 336) / 2, 8, 44, Z(292, 336), w, 2) for x in (38, 200, 354)]; B.box(120, W - 40, Z(300, 336), 140, 40, 10, w, 2)
    z = Z(292, 336) + 3.6; y = W - 40; roll(300, y, z, '#79c4ba', 80, 7); roll(300, y + 14, z, '#f2a0bc', 80, 7); roll(298, y + 6, z + 13, '#f2c95a', 76, 7); [spool(210 + i * 14, y, z, c, 18, 5) for i, c in enumerate(('#e8485a', '#4aa0d0', '#6aba5a'))]
    m = B.mat('#5a86c8', .3, coat=.7); B.box(110, y, z + 4, 74, 24, 8, m, 3); B.box(138, y, z + 18, 17, 18, 26, m, 4); B.box(108, y, z + 32, 72, 16, 13, m, 5); B.box(80, y, z + 22, 13, 14, 22, m, 4); B.cyl(80, y, z + 8, 1, 12, B.mat('#c8d0dc', .3, metal=.6), bevel=.2); B.cyl(150, y, z + 26, 8, 5, B.mat('#f2c75c', .3, metal=.4), rot=(0, pi / 2, 0)); pile(28 + 150, y, z, ('#ef8a62', '#fff0dc'), 26, 18)
    hatbox(340, F(352), 0, '#b48ae0', 13, 16); plant(384, 344, 60, '#e8835a', n=9, r=9)

def hall_(big):
    """The catwalk at the harbour by night. The long board comes from behind (196-364 on 366) and grows wide in front (4-556, 430 to 516), its edge with the lamps on 520; curtains left and right."""
    room(560, 560); S.T['sky'] = ('#141a48', '#c56a86' if big else '#8a5a9c', .62); S.T['sun'] = .72; sea = -24
    stars(70, 60, 230, 3); sky_ball(424 if big else 452, 130, 33 if big else 25, '#fff0c4', .9)
    far = (260 + 24 * cos(math.radians(14))) / sin(math.radians(14)); ground(-600, far, B.mat('#2a4f8e', .3, coat=.5, bump=.6, bump_size=2.6, second='#234480'), sea)
    lit = B.mat('#ffd98a', .4, glow=1.5); rnd = random.Random(5)
    for x, h, w in ((150, 34, 30), (184, 54, 28), (216, 42, 32), (352, 50, 28), (384, 34, 34), (424, 44, 30)):
        y = far - 14; B.box(x, y, sea + S.up(h) / 2, w, 20, S.up(h), B.mat(['#4a4c8c', '#565096', '#424680'][int(x) % 3], .8), 1.4); B.lathe([(w * .66, 0), (w * .3, w * .34), (0, w * .5)], B.mat('#7a4a80', .7), x, y, sea + S.up(h), curve=False, n=4, rot=(0, 0, pi / 4))
        for a in range(2):
            for b in range(int(h // 14)):
                if rnd.random() > .2: B.box(x - 6 + a * 12, y - 10.6, sea + 12 + b * 13, 5, 1.4, 7, lit, .6)
    crane(112, 304, 128, '#7a80c0', True, sea); crane(498, 304, 100, '#7a80c0', True, sea); ship(288, 330, 1.05, '#d8583e', sea, True); ship(76, 352, .7, '#e8a13a', sea, True); ship(478, 346, .6, '#4aa89a', sea, True)
    for i in range(46): x, l = rnd.random() * 560, 308 + rnd.random() * 90; B.ball(x, F(l), sea, 1.1, lit, 7 + rnd.random() * 7, 1, .3)
    # the board: planks with a carpet for the last night
    q = [(196, F(366)), (364, F(366)), (364, F(402)), (556, F(432)), (556, F(515)), (4, F(515)), (4, F(432)), (196, F(402))]; wd = wood('#b87848'); slab([(280 + (x - 280) * 1.02, y) for x, y in q], -30, 0, B.mat('#8e5630', .6, coat=.2), 2)
    for i in range(12):
        l0 = 366 + i * 12.4; l1 = l0 + 11.6; hw = lambda l: 84 if l < 402 else 84 + (l - 402) / 30 * 192 if l < 432 else 276; slab([(280 - hw(l0) + 1, F(l0)), (280 + hw(l0) - 1, F(l0)), (280 + hw(l1) - 1, F(l1)), (280 - hw(l1) + 1, F(l1))], -2, 2.4, wood(('#bd7d4c', '#c78857', '#b57444')[i % 3], .35), .8)
    if big: c = B.mat('#c8405f', .95, bump=.5, bump_size=40); slab([(222, F(367)), (338, F(367)), (338, F(408)), (538, F(438)), (538, F(508)), (22, F(508)), (22, F(438)), (222, F(408))], 2, 4.4, c, 1)
    B.box(280, F(516) - 6, -9, 556, 12, S.up(24), B.mat('#7a4526', .5, coat=.3), 2.4); B.tube([(4, F(516) - 13, 2), (556, F(516) - 13, 2)], 1.8, GOLD())
    for i in range(12): x = 30 + i * 45.4; B.lathe([(8, 0), (9, 5), (7, 9), (5.6, 9)], GOLD(), x, F(516) - 13, -4, rot=(.5, 0, 0)); B.ball(x, F(516) - 15, 3, 5.4, B.mat('#fff0b8', .3, glow=1.5))
    # the edge of the quay with bollards, the curtains, the audience
    for k in (-1, 1): curtain(280 - k * 300, 280 - k * 232, F(520) - 40, -70, S.up(640), '#c02f4e', 5, k); B.ring(280 - k * 262, F(520) - 52, S.up(118), 22, 3, GOLD(), rot=(.1, 0, 0)).scale = (1, .5, 1)
    y = F(552) - 30
    for i in range(15):
        x = 6 + i * 40 + (i % 2) * 4; c = ('#3a2f62', '#463870', '#322a58')[i % 3]; m = B.mat(c, .8); B.ball(x, y - (i % 2) * 14, Z(545 + (i % 2) * 7, 560), 15.4, m); B.ball(x, y - (i % 2) * 14, Z(576, 560), 25, m, 1, .7, .9)
        if i % 4 == 1: [B.ball(x + q * 12, y, Z(533, 560), 7, m) for q in (-1, 1)]
        if i % 4 == 3: B.ball(x, y, Z(529, 560), 7, m)
def style_hall(): hall_(False)
def style_hall_big(): hall_(True)

def shopfront(x, foot, w, h, wall, awning, piece, col, sign, door=1, lit=False):
    """A shop of the harbour with a big window: x its middle; piece: what hangs in the window."""
    y = F(foot) + 30; H = S.up(h); f = y - 30; m = B.mat(wall, .85, bump=.15, bump_size=4); w2 = WHITE(); B.box(x, y, H / 2, w, 60, H, m, 3); B.box(x, f - 2, 5, w + 4, 8, 10, B.mat(B.darker(wall, .2), .8), 2); B.box(x, f - 2, H - 3, w + 10, 12, 9, w2, 2.6); B.box(x, f - 3, H + 5, w - 6, 8, 12, B.mat(awning, .5, coat=.3), 3)
    X = x - door * w * .14; ww = w * .56; hh = H * .5; inside = B.mat('#ffe7a6', .6, glow=.5) if lit else B.mat('#cfe6f0', .4, glow=.05); B.box(X, f - 1, H * .37, ww + 9, 6, hh + 9, w2, 2.4); B.box(X, f - 3, H * .37, ww, 4, hh, inside, 1)
    B.group(lambda: piece(shade(col)), X - ww * .17, f - 12, H * .37 - hh * .52 - 60 * hh / 215, (hh / 215, hh / 640, hh / 215)); B.group(lambda: P.hat(shade('#f6c62e')), X + ww * .26, f - 10, H * .2 - 300 * .27, (.27, .16, .27)); B.cyl(X + ww * .26, f - 9, H * .16, 2, H * .1, GOLD(), bevel=.5)
    dx = x + door * w * .34; B.box(dx, f - 1.5, H * .3, w * .24, 6, H * .6, w2, 2.4); B.box(dx, f - 3.4, H * .29, w * .18, 4, H * .54, B.mat(awning, .5, coat=.3), 1.6); B.box(dx, f - 5, H * .4, w * .11, 3, H * .24, inside, 1.4); B.ball(dx - door * w * .06, f - 6.4, H * .25, 2, GOLD())
    n = 8; aw = w * .96
    for i in range(n): B.box(x - aw / 2 + aw * (i + .5) / n, f - 13, H * .7, aw / n - .4, 30, 3, B.mat(awning if i % 2 == 0 else '#fff4ea', .7), 1, rot=(.62, 0, 0)); B.ball(x - aw / 2 + aw * (i + .5) / n, f - 25, H * .7 - 10, aw / n / 2, B.mat(awning if i % 2 == 0 else '#fff4ea', .7), 1, .3, 1.2)
def paving(y0, cols, top):
    """Stones from the line y0 to the lower edge, bigger towards us."""
    ground(-900, F(y0) + 40, B.mat(B.darker(cols[0], .1), .9)); rnd = random.Random(2); l = y0; j = 0
    while l < R['h'] + 10:
        d = 17 + (l - y0) * .05; x = -30 - rnd.random() * 40
        while x < 590: w = d * (1.9 + rnd.random() * .9); B.box(x + w / 2, (F(l) + F(l + d)) / 2, 0, w - 2, F(l) - F(l + d) - 5, 5, B.mat(cols[rnd.randrange(len(cols))], .9, bump=.2, bump_size=4), 1.6); x += w
        l += d; j += 1
def lamp(x, line, h, lit=False): y = F(line); m = B.mat('#4a5070', .5, coat=.4); H = S.up(h); B.lathe([(8, 0), (8, 4), (4, 8), (2.4, 16)], m, x, y, 0); B.cyl(x, y, H / 2, 2.2, H, m, bevel=.4); B.lathe([(3, 0), (8, 3), (9.4, 16), (7, 17)], B.mat('#fff0b8', .3, glow=1.5 if lit else .25), x, y, H - 4, curve=False); B.lathe([(11, 0), (7, 6), (2, 9), (0, 13)], m, x, y, H + 13)
def flowerpot(x, line, w=34, dots='#ff7aa6'):
    y = F(line); B.box(x, y, w * .24, w, w * .7, w * .48, wood('#d9844f'), 3); B.box(x, y, w * .47, w * 1.08, w * .78, w * .12, wood('#e79a63'), 2); g = B.mat('#5fae52', .9, bump=.5, bump_size=14)
    [B.ball(x + (i - 2) * w * .2, y - (i % 2) * w * .12, w * (.6 + .1 * (i % 2)), w * .2, g) for i in range(5)]; [B.ball(x + (i - 2.5) * w * .165, y - w * .28, w * (.62 + .17 * (i % 2)), w * .078, B.mat((dots, '#fff6ea')[i % 3 == 1], .6)) for i in range(6)]
def street_(dy, evening):
    """The two shops at the harbour, the sea between them. dy: how much lower the whole street stands (the map of the levels: 0; the end of level 5: 156)."""
    room(560, 236 + dy); S.T['sky'] = ('#5564b4', '#ffc79a', (330 / 560)) if evening else ('#74c4ee', '#eaf6f4', .42); S.T['sun'] = .92 if evening else 1.; a = math.radians(S.T['pitch'])
    if evening: sky_ball(280, 306, 30, '#ffdca0', .9)
    for x, y, s in ((90, 60 + dy * .3, .9), (300, 96 + dy * .5, 1.1), (470, 52 + dy * .3, .8), (196, 150 + dy * .72, .6)) if evening else ((250, 88, 1.), (360, 124, .7), (200, 140, .5)): cloud(x, y, s)
    far = (560 - 190 - dy + 10 * cos(a)) / sin(a); ground(F(236 + dy), far, B.mat('#e8a48c' if evening else '#4fb0dc', .35, coat=.4, bump=.6, bump_size=2.4, second='#6a86b8' if evening else '#3f9fd0'), -10)
    S.hill(282, 372 - dy, 200, 16, '#8a86b0' if evening else '#9fc8b0', 20); ship(282, 212 + dy, .9, z=-10, lit=evening); paving(250 + dy, ('#efd8b0', '#e8cda0', '#f4e2c0') if not evening else ('#e8c6a0', '#dfb98f', '#efd2ac'), 0)
    for i in range(8): x = 160 + i * 34; B.cyl(x, F(248 + dy), 9, 2.4, 22, B.mat('#8a5a34', .7), bevel=.6)
    B.tube([(150, F(248 + dy), 17), (410, F(248 + dy), 17)], 1.8, B.mat('#a87444', .7))
    shopfront(66, 256 + dy, 168, 168, '#ffd3e0', '#e2628f', P.dress, '#9a62d8', 0, 1, evening); shopfront(494, 256 + dy, 168, 168, '#d3e8f4', '#3f86cc', P.coat, '#e0453c', 0, -1, evening)
    lamp(172, 270 + dy, 112, evening); lamp(388, 270 + dy, 112, evening)
    for x, c in ((196, '#ff7aa6'), (364, '#ffd24a')): flowerpot(x, 280 + dy, 32, c)
def style_street(): street_(0, False)
def style_evening(): street_(156, True)

# ================================================================ where the customers go: 560 x 444, they stand at x 142 with the feet on 392
def peak(x, z0, w, H, rock, snow, line=.62, seed=0, far=1500, n=40):
    """A mountain with ridges; the snow lies on it like a cloth with a ragged edge. w: about half its foot, H: its height, line: where the snow begins (0-1)."""
    rnd = random.Random(seed); ph = [rnd.random() * 6.3 for _ in range(4)]; prof = lambda t: (1 - t) ** 1.12 * .8 + .012
    ridge = lambda a, t: 1 + (.13 * sin(a * 5 + ph[0]) + .07 * sin(a * 9 + ph[1] + t * 3)) * (1 - t * .45) + .05 * sin(t * 11 + a * 3 + ph[2])
    def skin(low, m, grow, rows=14):
        vs, fs = [], []
        for j in range(rows + 1):
            for i in range(n): a = 2 * pi * i / n; t0 = low(a); t = t0 + (1 - t0) * j / rows; r = w * prof(t) * ridge(a, t) * grow + (1.6 if grow > 1 and j > 0 else 0); vs.append((x + cos(a) * r, far + sin(a) * r * .8, z0 + H * t + (1.5 if grow > 1 else 0)))
        for j in range(rows):
            for i in range(n): k = (i + 1) % n; fs.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
        fs.append([rows * n + i for i in range(n)]); me = bpy.data.meshes.new('peak'); me.from_pydata(vs, [], fs); me.update(); return B._add(me, m, True)
    skin(lambda a: 0, rock, 1.); skin(lambda a: line + .075 * sin(a * 9 + ph[3]) + .04 * sin(a * 14 + ph[1]), snow, 1.035)
def out(sky, sun=1., grey=False): room(444, 300); S.T['sky'] = sky; S.T['sun'] = sun
def place_lawn():
    """Park, school, museum, picnic, camp: hills, a lake, round trees far away and an empty lawn in front for the things of the place."""
    out(('#6fc0ee', '#eef8e8', .66)); [cloud(x, y, s) for x, y, s in ((70, 54, 1.), (250, 30, .8), (400, 74, 1.1), (520, 34, .7))]; S.hill(110, 206, 420, 40, '#b6de92', 500); S.hill(420, 206, 520, 54, '#a6d684', 540); S.stage(('#6fc0ee', '#eef8e8', .66), '#94d066', 200, '#a4da74', .3)
    S.hill(250, 186, 360, 14, '#94cf6c', 20)
    for x, l, h, c in ((206, 190, 46, '#6cba58'), (236, 186, 38, '#58a84e'), (330, 194, 40, '#7cc460'), (470, 188, 44, '#5cb052'), (108, 192, 50, '#5cb052')): S.tree(x, l, h, c, seed=int(x))
    rnd = random.Random(8)
    for i in range(40): x, l = rnd.random() * 560, 12 + rnd.random() * 150; y = S.y_of(l); m = B.mat(('#6fb24a', '#a6da74')[i % 2], .8); [B.tube([(x + k * 2, y, 0), (x + k * 3.4, y, 4.4), (x + k * 5.6, y, 7)], [1.5, 1.2, .2], m) for k in (-1, 0, 1)]
    for i in range(26): x, l = rnd.random() * 560, 8 + rnd.random() * 160; y = S.y_of(l); c = B.mat(('#ffffff', '#ffd24a', '#ff9ac0')[i % 3], .6); [B.ball(x + cos(q * 1.257) * 2.6, y - 1, 6 + sin(q * 1.257) * 2.6, 1.9, c, 1, .5, 1) for q in range(5)]; B.ball(x, y - 2, 6, 1.6, B.mat('#f6b02e', .6)); B.cyl(x, y, 2.4, .6, 5, B.mat('#5a9a44', .8), bevel=.1)
def place_beach():
    out(('#5fbbee', '#e6f6f8', .5)); [cloud(x, y, s) for x, y, s in ((60, 50, .9), (300, 34, .8), (440, 84, 1.))]; sky_ball(484, 52, 26, '#ffe89a', 1.); ground(-600, S.y_of(234), B.mat('#3fa6d8', .3, coat=.5, bump=.6, bump_size=2.4, second='#5cc0e4'), -6)
    S.hill(80, 226, 180, 26, '#8cc48e', 60); ship(330, 222, .8, '#d8583e', -6); sand = B.mat('#f3d79a', .95, bump=.4, bump_size=10, second='#ecca86'); shore = [(-40 + i * 32, F(304 + sin(i * .7) * 7)) for i in range(21)]; slab([(-40, -700)] + [(620, -700)] + shore[::-1], -14, 0, sand, 2); B.tube([(x, y + 6, -2) for x, y in shore], 6, B.mat('#f4fbff', .6, glow=.1), smooth=True).scale = (1, 1, .5)
    rnd = random.Random(3); [B.ball(rnd.random() * 560, S.y_of(8 + rnd.random() * 118), 0, 2 + rnd.random() * 2, B.mat(('#fff6ea', '#f0a890', '#e8c890')[i % 3], .4, coat=.4), 1, 1, .5) for i in range(20)]
    x, y = 300, F(392)
    B.lathe([(0, 0), (10, 0), (14, 17), (12, 17), (0, 14)], B.mat('#e8503e', .35, coat=.6), 226, F(414), 0, curve=False); B.tube([(212, F(414), 17), (226, F(414), 32), (240, F(414), 17)], 1.3, B.mat('#f6c62e', .4)); [B.lathe([(0, 0), (13 - 3 * k, 0), (9 - 3 * k, 13 - k * 3), (0, 14 - k * 3)], sand, 262 + q, F(410), k * 12, curve=False) for k, q in ((0, 0), (0, 27), (1, 13))]
def place_snow():
    out(('#7fb4e4', '#e8f4fc', .62)); [cloud(x, y, s) for x, y, s in ((110, 60, .8), (330, 34, .7))]; sn = B.mat('#eef5fc', .9, bump=.2, bump_size=3, second='#e2edf8'); far = 1500; a = math.radians(14)
    for x, h, w in ((60, 150, 130), (190, 190, 170), (340, 160, 150), (470, 210, 180)):
        peak(x, on_far(262, far), w * .8, S.up(h) * 1.04, B.mat('#8fa8cc', .95, bump=.4, bump_size=2), sn, .5, x)
    S.stage(('#7fb4e4', '#e8f4fc', .62), '#e9f2fb', 190, '#f6fbff', .3); slab([(-300, -900), (860, -900), (860, S.y_of(190)), (-300, S.y_of(190))], -8, .6, B.mat('#e4eef9', .9, glow=.05, bump=.3, bump_size=3, second='#d8e6f4'), 0); S.hill(140, 178, 420, 24, '#e2edf9', 30); S.hill(470, 176, 380, 18, '#f2f8fe', 20)
    for x, l, h in ((26, 122, 170), (536, 126, 184), (330, 150, 84), (372, 156, 64), (236, 160, 60), (92, 160, 66)): S.pine(x, l, h, '#3f8a68', True)
    y = F(312); B.box(440, y, 18, 60, 40, 36, wood('#b9784a'), 2); [B.box(440 + k * 17, y, 46, 47, 52, 6, sn, 3, rot=(0, k * .72, 0)) for k in (-1, 1)]; B.box(430, y - 21, 14, 13, 2, 26, B.mat('#7a4a2c', .6), 2); B.box(454, y - 21, 20, 13, 2, 12, B.mat('#ffdc8a', .5, glow=.9), 1.4)
    for x, l, w in ((250, 26, 50), (400, 16, 70), (70, 20, 46), (520, 40, 44)): B.ball(x, S.y_of(l), -3, w, B.mat('#f8fcff', .9), 1, .7, .16)
def place_town():
    """Rain and film: grey sky, a street of small houses, a wet road with puddles."""
    out(('#8ea2b8', '#d3dee4', .6), .86); [cloud(x, y, s) for x, y, s in ()]; a = B.mat('#a6b2c2', .9, glow=.1); [B.blob([(x - 26 * s, 2400, on_far(y, 2400), 12 * s), (x, 2400, on_far(y - 8 * s, 2400), 18 * s), (x + 26 * s, 2400, on_far(y, 2400), 13 * s)], a, res=2.4) for x, y, s in ((60, 60, 1.5), (210, 34, 1.3), (380, 62, 1.6), (520, 34, 1.4))]
    ground(-600, S.y_of(140), B.mat('#7f8b9e', .35, coat=.4, bump=.3, bump_size=5, second='#8a96a8')); B.box(280, S.y_of(144), 2, 700, 40, 8, B.mat('#b9c2cc', .7), 2)
    for x, w, h, c, r in ((38, 92, 104, '#e8c8a0', '#a85a4c'), (132, 86, 88, '#c4d8cc', '#5f7098'), (222, 84, 112, '#f0dcb8', '#8a6494'), (312, 88, 92, '#e6c0b2', '#5f8a80'), (404, 88, 116, '#d2dcea', '#a85a4c'), (502, 104, 98, '#f0dcb8', '#5f7098')):
        y = S.y_of(158) + 20; H = S.up(h); B.box(x, y, H / 2, w - 4, 44, H, B.mat(c, .85, bump=.2, bump_size=4), 2); [B.box(x + k * w * .25, y, H + w * .19, w * .66, 54, 6, B.mat(r, .6, coat=.3), 2, rot=(0, k * .66, 0)) for k in (-1, 1)]; B.flat([(-w * .44, 0), (w * .44, 0), (0, w * .36)], 43, B.mat(c, .85), y=y, bevel=.6, x=x, z=H - 1); f = y - 22
        for i in (-1, 1):
            for z in (H * .3, H * .7): lit = B.mat('#ffdf96', .4, glow=.8) if (i + int(z) + int(x)) % 3 else B.mat('#8fb0c8', .2, coat=1); B.box(x + i * w * .24, f - .6, z, 17, 3, 20, WHITE(), 1.4); B.box(x + i * w * .24, f - 2, z, 13, 3, 16, lit, .8)
        B.box(x, f - 1.4, H * .17, 13, 4, H * .32, B.mat(r, .5), 2)
    [lamp(x, 306, 120, True) for x in (88, 452)]; S.tree(268, 132, 74, '#6a9a5a'); w = B.mat('#a8cbe0', .06, coat=1)
    for x, l, r in ((70, 26, 46), (262, 16, 40), (330, 82, 40), (476, 30, 56), (420, 104, 26)): B.ball(x, S.y_of(l), 0, r, w, 1, 1.1, .05); B.ball(x - r * .2, S.y_of(l) + 8, 2, r * .4, B.mat('#e4f2fa', .2), 1, .7, .04)
def place_party():
    out(None); S.T['sky'] = None; R['foot'] = 316; R['W'] = S.y_of(128); y = R['W']; h = V(0) + 60; B.box(280, y + 8, h / 2, 700, 10, h, B.mat('#ffecc4', .85, glow=.12), 0); [B.box(i * 40 + 20, y + 2, h / 2, 40, 2, h, B.mat('#fff3d8', .85, glow=.12), .6) for i in range(0, 15, 2)]; wainscot(262, '#fff4e0', '#ffe6c4', 7); skirting(10, '#fff4e0'); planks(('#d99c66', '#cf8f58', '#e2a874'), n=5); B.lathe([(0, 0), (150, 0), (152, 1.4), (148, 2.4), (0, 2.6)], B.mat('#d8688f', .95, bump=.5, bump_size=40), 166, F(398), 0, curve=False, n=90); [B.ring(166, F(398), 2.4, r, 1.6, B.mat('#ffd9e6', .8)) for r in (134, 90)]
    # a window with the evening, streamers of flags
    B.box(196, y - 2, V(166), 92, 8, 112, WHITE(), 3); B.box(196, y - 5, V(166), 78, 4, 98, B.mat('#8fd0f0', .4, glow=.3), 1); B.box(196, y - 7, V(166), 4, 4, 98, WHITE(), 1); B.box(196, y - 7, V(166), 78, 4, 4, WHITE(), 1); [curtain(196 + k * 60 - 14, 196 + k * 60 + 14, y - 12, V(226), V(104), '#f0705a', 3) for k in (-1, 1)]
    cs = [B.mat(c, .7) for c in ('#e8503e', '#f6c62e', '#3f8ad8', '#4fb45a')]
    for a, b, d in ((-20, 270, 44), (270, 590, 48)):
        B.tube([(a + (b - a) * i / 12, y - 16, V(24 + 4 * d * (i / 12) * (1 - i / 12))) for i in range(13)], 1, B.mat('#8a5a34', .7))
        for i in range(9): t = (i + .5) / 9; B.flat([(-11, 0), (11, 0), (0, -23)], 2, cs[i % 4], y=y - 17, bevel=.7, x=a + (b - a) * t, z=V(24 + 4 * d * t * (1 - t)) - 1)
    # the table with a cloth, plates and cups
    Y = F(372) + 20; zt = Z(304, 376); B.box(430, Y, zt / 2, 190, 58, zt, B.mat('#7cc4d4', .85, bump=.2, bump_size=30), 5); B.box(430, Y, zt + 1, 200, 66, 5, B.mat('#ffffff', .7), 2); [B.ball(340 + i * 20, Y - 33, zt - 3, 10, B.mat('#ffffff', .7), 1, .26, 1) for i in range(10)]
    for x, c in ((376, '#e8503e'), (476, '#4fb45a')): B.lathe([(0, 0), (4, 0), (6, 13), (5, 13), (0, 3)], B.mat(c, .3, coat=.6), x, Y - 18, zt + 3, curve=False)
def place_concert():
    out(None); R['foot'] = 344; R['W'] = S.y_of(100); S.T['sun'] = .9; S.T['sky'] = None; y = R['W']; B.box(280, y + 8, 250, 700, 10, 620, B.mat('#4a2f86', .9), 0); curtain(-20, 580, y - 8, 0, V(0) + 40, '#6a3fa8', 24); planks(('#b06f3e', '#a5653a', '#bb7a48'), n=5); [curtain(280 + k * 280 - 34, 280 + k * 280 + 34, y - 60, -40, V(0) + 50, '#c8365a', 5, -k) for k in (-1, 1)]
    m = B.mat('#38324a', .5, coat=.4); st = B.mat('#8f96b0', .4, metal=.5); [B.tube([(-10, y - 40, V(q)), (570, y - 40, V(q))], 2, st) for q in (8, 24)]; [B.tube([(i * 36, y - 40, V(8)), (i * 36 + 18, y - 40, V(24))], 1.2, st) for i in range(16)]
    for x, c in ((70, '#ffe07a'), (180, '#ff9ac8'), (290, '#8fe0ff'), (400, '#b8f09a'), (490, '#ffb06a')): B.lathe([(6, 0), (9, 12), (11, 22), (9, 22)], m, x, y - 50, V(24), rot=(pi - .4, 0, 0)); B.ball(x, y - 58, V(46), 8, B.mat(c, .3, glow=2.2)); B.ball(x + 20, y - 4 - 18, V(150), 40, B.mat(c, .9, glow=.12, alpha=.0001))
    for x, w in ((250, 58), (502, 66)): B.box(x, y - 40, 44, w, 40, 88, m, 5); [B.cyl(x, y - 61, z, r, 4, B.mat('#6a6480', .6), rot=(pi / 2, 0, 0)) and B.ball(x, y - 63, z, r * .45, B.mat('#a8a4bc', .4), 1, .5, 1) for z, r in ((27, w * .33), (66, w * .22))]
    # a drum set in the middle
    X, Y = 372, y - 34; r = B.mat('#e8503e', .3, coat=.7); wh = B.mat('#fbf6ea', .6); B.cyl(X, Y, 26, 25, 26, r, rot=(pi / 2, 0, 0)); B.cyl(X, Y - 14, 26, 22, 2, wh, rot=(pi / 2, 0, 0)); B.star(X, Y - 15.6, 26, 11, B.mat('#f6c62e', .4), depth=1.6); [B.cyl(X + k * 26, Y - 4, 52, 13, 14, r, rot=(.3, 0, 0)) and B.cyl(X + k * 26, Y - 6, 59.6, 12, 1.6, wh, rot=(.3, 0, 0)) for k in (-1, 1)]; [B.cyl(X + k * 48, Y, 44, 1.2, 88, st, bevel=.2) and B.lathe([(16, 0), (4, 3), (0, 3.4)], B.mat('#f2c23a', .25, metal=.6), X + k * 48, Y, 88, rot=(.24, 0, 0)) for k in (-1, 1)]
def place_market():
    out(('#6fc0ee', '#fff0d2', .7)); [cloud(x, y, s) for x, y, s in ((120, 40, .8), (330, 60, .9), (500, 34, .7))]; paving(296, ('#ecd3a4', '#e4c793', '#f2deb6'), 0)
    for x, w, h, c, r in ((30, 90, 96, '#f6d2b0', '#d86a50'), (124, 84, 120, '#fbe6c0', '#5a9ab0'), (216, 90, 90, '#e8c0a8', '#c8584a'), (310, 86, 114, '#fbe6c0', '#7a8ac0'), (404, 90, 98, '#d8e4d0', '#d86a50'), (504, 100, 118, '#f6d2b0', '#5a9ab0')):
        y = S.y_of(152) + 24; H = S.up(h); B.box(x, y, H / 2, w - 4, 44, H, B.mat(c, .85, bump=.2, bump_size=4), 2); [B.box(x + k * w * .25, y, H + w * .19, w * .66, 54, 6, B.mat(r, .6), 2, rot=(0, k * .66, 0)) for k in (-1, 1)]; B.flat([(-w * .44, 0), (w * .44, 0), (0, w * .36)], 43, B.mat(c, .85), y=y, bevel=.6, x=x, z=H - 1); [B.box(x + i * w * .24, y - 23, z, 15, 3, 19, WHITE(), 1.4) and B.box(x + i * w * .24, y - 24.6, z, 11, 3, 15, B.mat('#6f9cb8', .2, coat=1), .8) for i in (-1, 1) for z in (H * .42, H * .76)]
    import colorsys
    for X, aw, goods in ((262, '#e0483e', ('#e8483a', '#ff9a2e', '#f6d23a')), (442, '#2f9a94', ('#f08030', '#d8382e', '#7ac04a'))):
        Y = F(336); w = 168; hz = Z(276, 336); B.box(X, Y, hz / 2, w, 40, hz, wood('#b9784a'), 2); [B.box(X - w / 2 + w * (i + .5) / 6, Y - 21, hz / 2, w / 6 - 2, 3, hz - 4, wood(('#c98a56', '#bf7f4c')[i % 2]), 1) for i in range(6)]; [B.cyl(X + k * (w / 2 - 5), Y - 14, Z(200, 336) - 10, 2.6, S.up(150), B.mat('#8a5a34', .7), bevel=.6) for k in (-1, 1)]
        for i, c in enumerate(goods):
            gx = X - 54 + i * 54; B.box(gx, Y - 8, hz + 6, 48, 34, 12, wood('#e4b878'), 2, rot=(.24, 0, 0)); [B.ball(gx - 16 + q % 4 * 10.6, Y - 18 + (q // 4) * 10, hz + 14 + (q // 4) * 3, 6, B.mat(c, .3, coat=.7)) for q in range(12)]
        for i in range(8): q = X - (w + 16) / 2 + (w + 16) * (i + .5) / 8; m = B.mat(aw if i % 2 == 0 else '#fff4e2', .75); B.box(q, Y - 12, Z(172, 336), (w + 16) / 8 - .4, 62, 4, m, 1, rot=(.5, 0, 0)); B.ball(q, Y - 39, Z(172, 336) - 16, (w + 16) / 16, m, 1, .3, 1.1)
    [S.crate(x, 444 - l, w) for x, l, w in ((40, 344, 36), (76, 352, 28))]
    for x, l, c in ((36, 340, '#7ac04a'), (540, 420, '#f08030')): Y = F(l); B.lathe([(0, 0), (13, 0), (17, 15), (15, 15), (0, 11)], B.mat('#c98f4c', .8, bump=.8, bump_size=40), x, Y, 26 if l < 400 else 0, curve=False); [B.ball(x + cos(i * 2.4) * i * 1.3, Y + sin(i * 2.4) * i * 1.3, (26 if l < 400 else 0) + 17 + (8 - i) * .6, 5.4, B.mat(c, .4, coat=.5)) for i in range(9)]
def place_mountain():
    out(('#7fbce8', '#eef6f2', .7)); [cloud(x, y, s) for x, y, s in ((80, 44, .9), (300, 28, .7), (500, 66, .9))]; far = 1500; sn = B.mat('#f4f9fd', .9)
    for x, h, w, c in ((70, 170, 170, '#94a8c4'), (420, 250, 260, '#8a9cba'), (250, 200, 190, '#9cb0ca'), (560, 180, 170, '#98aac6')):
        peak(x, on_far(300, far), w * .82, S.up(h) * 1.03, B.mat(c, .95, bump=.5, bump_size=2, second=B.darker(c, .1)), sn, .68, x)
    S.hill(120, 130, 460, 46, '#a4cf7a', 200); S.hill(460, 130, 420, 34, '#94c46c', 160); S.stage(('#7fbce8', '#eef6f2', .7), '#8ebf60', 126, '#9ccc6c', .35)
    pth = [(120, -200), (250, -120), (330, S.y_of(60)), (376, S.y_of(108)), (388, S.y_of(118)), (408, S.y_of(118)), (406, S.y_of(100)), (376, S.y_of(52)), (330, -60), (270, -240)]; slab(pth, -3, 1.4, B.mat('#dcc596', .95, bump=.4, bump_size=6), 1)
    for x, l, h in ((526, 92, 150), (30, 98, 128), (474, 112, 84), (80, 116, 70), (230, 124, 50)): S.pine(x, l, h, '#3f8a54')
    for x, l, w in ((436, 62, 40), (462, 52, 24), (250, 96, 18), (520, 30, 30)): S.rock(x, l, w)
    y = S.y_of(98); B.cyl(420, y, 24, 2.6, 48, B.mat('#8a5a34', .7), bevel=.6); B.flat([(-22, -6), (14, -6), (24, 0), (14, 6), (-22, 6)], 4, wood('#d9a566'), y=y - 4, bevel=1, x=424, z=42)
def place_sea():
    """In the boat: open sea, an island with a lighthouse; the waves and the boat are drawn by the game (from 264 on)."""
    out(('#5fbbee', '#e4f5f8', .56)); [cloud(x, y, s) for x, y, s in ((70, 60, 1.), (270, 40, .8), (400, 96, .8), (530, 30, .7))]; sky_ball(484, 46, 24, '#ffe89a', 1.); ground(-900, S.y_of(208), B.mat('#3a9ed2', .3, coat=.5, bump=.6, bump_size=2.4, second='#4cb2de'), -6)
    S.hill(420, 192, 170, 26, '#86c078', 10); S.hill(480, 190, 90, 18, '#9ccf86', 0); y = S.y_of(196); [B.cyl(410, y, 14 + i * 12, 9.6 - i * .8, 12.4, B.mat('#e8503e' if i % 2 else '#fbf6ea', .5, coat=.2), bevel=.5) for i in range(5)]; B.cyl(410, y, 80, 6, 11, B.mat('#ffe8a0', .3, glow=.8)); B.lathe([(8.4, 0), (4, 6), (0, 10)], B.mat('#c8402e', .5), 410, y, 86, curve=False); ship(236, 226, .7, '#4a86c8', -6); [S.palm(x, 194, 40) for x in (466, 482)]
def place_lake():
    out(('#5f82bc', '#ffd9ae', .6), .92); [cloud(x, y, s) for x, y, s in ((110, 70, .8), (420, 50, .9))]; sky_ball(300, 180, 22, '#ffe6b0', .9); S.hill(90, 200, 360, 50, '#8aa0b8', 400); S.hill(420, 200, 440, 64, '#7a94ae', 420)
    ground(-600, S.y_of(204), B.mat('#6f9cc0', .2, coat=.8, bump=.4, bump_size=2, second='#86b0cc'), -8); S.hill(280, 192, 640, 12, '#6a9478', 10); [S.pine(x, 186 + (i % 3) * 3, 44 + (i * 7) % 18, '#4a7a62') for i, x in enumerate((16, 40, 66, 96, 128, 470, 498, 528, 552))]
    slab([(-60, -500), (620, -500), (620, F(352))] + [(620 - i * 34, F(350 + sin(i * 1.1) * 7)) for i in range(21)], -14, 0, B.mat('#8fb478', .95, bump=.4, bump_size=5, second='#9dc084'), 3)
    w = wood('#c99460')
    for i in range(12): B.box(294 + i * 17.6, F(342), 6, 16.4, 72, 7, wood(('#c99460', '#bd8754')[i % 2]), 1.4)
    for x in (300, 392, 486): B.cyl(x, F(342) - 34, 0, 4, 36, B.mat('#8a5a38', .7), bevel=.8); B.cyl(x, F(342) + 34, 6, 4, 34, B.mat('#8a5a38', .7), bevel=.8)
    for x, l in ((244, 354), (262, 350), (524, 356), (540, 352), (20, 356)): [B.tube([(x + k * 4, F(l), -4), (x + k * 5, F(l), 22 + k * 3), (x + k * 8, F(l), 34 + k * 4)], [1.3, 1.1, .3], B.mat('#6a9a58', .8)) for k in (-1, 0, 1)]; B.cyl(x, F(l), 30, 2.6, 13, B.mat('#8a5a34', .8), bevel=1.2)
def place_zoo():
    out(('#8ea2b8', '#d3dee4', .6), .88); a = B.mat('#a6b2c2', .9, glow=.1); [B.blob([(x - 26 * s, 2400, on_far(y, 2400), 12 * s), (x, 2400, on_far(y - 8 * s, 2400), 18 * s), (x + 26 * s, 2400, on_far(y, 2400), 13 * s)], a, res=2.4) for x, y, s in ((60, 60, 1.5), (250, 34, 1.3), (430, 62, 1.6))]
    S.hill(140, 176, 420, 30, '#8fb88c', 60); S.stage(('#8ea2b8', '#d3dee4', .6), '#8a96a6', 190, '#96a2b2', .3); [S.tree(x, 178, h, c, seed=x) for x, h, c in ((40, 92, '#64a05a'), (110, 70, '#74ac62'), (226, 60, '#64a05a'), (540, 90, '#64a05a'))]
    ice = B.mat('#e6f0f8', .5, coat=.3, bump=.3, bump_size=4, second='#d4e4f0'); pool = B.mat('#4fa8d4', .08, coat=1); X = 410; B.ball(X, F(330) + 60, 0, 1, ice, 176, 190, 40); [B.rough(B.box(x, F(286) + 40, h / 2, w, 50, h, ice, 8), 5, .04, i, 2) for i, (x, w, h) in enumerate(((330, 62, 60), (388, 70, 96), (452, 64, 72), (506, 50, 48)))]; B.ball(X + 6, F(358), 26, 1, pool, 124, 84, 5)
    y = F(392) + 8; m = wood('#d2a768'); [B.box(236 + i * 30, y, 17, 9, 5, 34, m, 2) for i in range(12)]; [B.box(410, y + 3, z, 360, 3, 6, wood('#b98a50'), 1) for z in (11, 25)]; w = B.mat('#a8cbe0', .06, coat=1); [B.ball(x, S.y_of(l), 0, r, w, 1, 1.1, .05) for x, l, r in ((60, 20, 44), (300, 12, 50), (490, 20, 44))]
    B.cyl(226, y - 8, 30, 2.4, 60, B.mat('#8a5a34', .7), bevel=.5); B.box(226, y - 11, 62, 50, 4, 26, wood('#e4bd82'), 3); B.ball(226, y - 14, 62, 6, B.mat('#343a4e', .5), 1, .3, 1.3); B.ball(226, y - 15, 60, 4, B.mat('#ffffff', .6), 1, .3, 1.3)
def place_night():
    out(('#131a48', '#6a5aa8', .74), .7); stars(60, 8, 170, 7); sky_ball(474, 62, 26, '#fff0c4', .9); S.hill(120, 180, 420, 44, '#3f5490', 300); S.hill(440, 180, 460, 60, '#374a84', 340); S.stage(('#131a48', '#6a5aa8', .74), '#4a8a6a', 136, '#54966f', .3)
    pth = [(190, -300), (330, S.y_of(54)), (384, S.y_of(126)), (450, S.y_of(126)), (452, S.y_of(50)), (420, -300)]; slab(pth, -3, 1.4, B.mat('#c8b490', .95, bump=.3, bump_size=8), 1)
    st = B.mat('#a49cc4', .9, bump=.5, bump_size=6, second='#8f88b4'); X, Y = 417, F(338); r = 52
    for k in (-1, 1): [B.box(X + k * r, Y, 14 + i * 27, 29, 26, 26, st, 4) for i in range(5)]; B.box(X + k * r, Y, 142, 36, 32, 9, st, 3)
    for i in range(7): a = pi * (i + .5) / 7; B.box(X + cos(a) * r, Y, 147 + sin(a) * r, 27, 26, 25, st, 4, rot=(0, pi / 2 - a, 0))
    B.ball(X, Y - 14, 206, 14, B.mat('#ff9a3a', .3, glow=.7), 1, .4, 1); [lamp(x, l, 104, True) for x, l in ((296, 352), (532, 356))]
    for x, l, h in ((36, 104, 176), (92, 122, 104), (206, 130, 72), (556, 124, 110)): S.pine(x, l, h, '#3a7a66')
    for i, (x, l) in enumerate(((250, 60), (276, 100), (500, 58), (90, 60), (340, 120), (180, 116))): B.ball(x, S.y_of(l), 26 + i * 7, 2.2, B.mat('#f4ff9a', .4, glow=2.2))
    for x, l, w in ((250, 50, 26), (508, 26, 34)): S.bush(x, l, w * 1.6, '#3f8a62', '#c8b0ff')
def place_harbour():
    out(('#7f94ac', '#cfdae0', .6), .86); a = B.mat('#a2afc0', .9, glow=.1); [B.blob([(x - 26 * s, 2400, on_far(y, 2400), 12 * s), (x, 2400, on_far(y - 8 * s, 2400), 18 * s), (x + 26 * s, 2400, on_far(y, 2400), 13 * s)], a, res=2.4) for x, y, s in ((50, 56, 1.5), (220, 32, 1.4), (400, 60, 1.5), (540, 36, 1.3))]
    ground(-900, S.y_of(210), B.mat('#4a8cb0', .25, coat=.6, bump=.7, bump_size=2.4, second='#3f7ea2'), -26); [B.box(x, S.y_of(214), -26 + h / 2, w, 20, h, B.mat(c, .8), 2) and B.lathe([(w * .72, 0), (0, w * .42)], B.mat(q, .7), x, S.y_of(214), -26 + h, curve=False, n=4, rot=(0, 0, pi / 4), smooth=False) and [B.box(x + i * w * .25, S.y_of(214) - 11, -26 + h * .6 + j * 14, 7, 2, 8, B.mat('#ffe2a0', .5, glow=.6), .8) for i in (-1, 0, 1) for j in (0, 1)] for x, w, h, c, q in ((30, 60, 50, '#c8a8a0', '#9a5a50'), (92, 50, 36, '#a8b8bc', '#5a7088'), (150, 54, 58, '#c0b4c4', '#7a5a80'), (540, 60, 54, '#a8b8bc', '#9a5a50'))]
    ship(336, 270, 1.35, '#d8583e', -26); ship(214, 252, .7, '#4a86c8', -26); crane(498, 336, 190, '#e8a13a')
    for i in range(12): B.box(280, F(332) - 20 - i * 52, -5, 640, 50, 10, wood(('#b98a5c', '#ad7e50', '#c29466')[i % 3]), 1.6)
    [B.cyl(x, F(334) - 8, 8, 9, 34, B.mat('#7a5432', .7), bevel=2) and B.ring(x, F(334) - 8, 16, 9.6, 2.4, B.mat('#e4d2a8', .8)) for x in (262, 404, 548)]; w = B.mat('#a8cbe0', .06, coat=1); [B.ball(x, S.y_of(l), 0, r, w, 1, .8, .05) for x, l, r in ((70, 24, 46), (330, 16, 56), (500, 26, 40))]
    S.crate(464, 68, 44); S.crate(506, 62, 34); S.crate(468, 62 + 36, 1); x, y = 420, F(378); B.lathe([(0, 0), (17, 0), (21, 20), (19, 20), (0, 14)], B.mat('#c98f4c', .8, bump=.8, bump_size=40), x, y, 0, curve=False); [B.ball(x - 10 + i * 5, y - 2, 21 + (i % 2) * 3, 6, B.mat('#8fb8d8', .2, coat=1, metal=.2), 1.6, .7, .6, rot=(0, i * .6 - 1, 0)) for i in range(5)]

# ================================================================ Beauty Salon
def mirror(frame, trim, inside, lampy=True):
    """The big mirror: outside 7-291 x 112-442, the glass 29-269 from 133. inside(y): what is seen in it."""
    W = R['W']; X = 149; z0, z1 = V(452), V(112); hole = rounded(119, V(470), V(133), 13); B.flat(rounded(142, V(462), z1, 26), 14, frame, y=W - 16, bevel=4, holes=[hole], x=X); o = B.tube([(X + a * 1.012, W - 24, b + 1) for a, b in rounded(119, V(470), V(133), 13)], 2.2, trim, closed=True); inside(W - 12)
    for i in range(6): bulb(36 + i * 45.2, W - 25, V(122.5), 5.4)
    for i in range(5): [bulb(x, W - 25, V(160 + i * 50), 5.4) for x in (18, 280)]
def chair(col, y): m, d = B.mat(col, .45, coat=.4), B.mat(B.darker(col, .2), .45, coat=.4); X = 149; B.flat(rounded(66, V(460), V(288), 30), 16, d, y=y, bevel=6, x=X); B.flat(rounded(55, V(460), V(300), 24), 8, m, y=y - 9, bevel=4, x=X); [B.ball(X + (i - 1) * 32, y - 14, V(330 + j * 34), 2.6, GOLD(), 1, .5, 1) for i in range(3) for j in range(3)]
def bottle(x, y, z, c, h=24, w=12, pump=False): B.box(x, y, z + h * .4, w, w * .8, h * .8, B.mat(c, .25, coat=.7), w * .24); B.cyl(x, y, z + h * .9, w * .24, h * .24, B.mat('#fbf6fb', .4, coat=.3), bevel=.6); (B.box(x - w * .16, y, z + h * 1.02, w * .7, w * .3, h * .1, B.mat('#fbf6fb', .4), .8) if pump else None)
def salon_room():
    """Levels 1-4: the big mirror with lamps on the left; the right half is a calm lilac wall for photos, words and the menu; the lower part is covered by the tools (from 430)."""
    room(560, 418); W = R['W']; h = V(0) + 60; B.box(280, W + 8, h / 2, 700, 10, h, B.mat('#efe2fd', .85, glow=.2), 0)
    for j in range(16):
        for i in range(14): B.star(i * 44 + (j % 2) * 22, W + 2, V(30 + j * 26), 3.4, B.mat('#faf4ff', .7, glow=.1), depth=.8, bevel=.2)
    wainscot(372, '#fbf3fd', '#f3e2f6', 8); skirting(11, '#fbf3fd'); tiles('#fdf3fa', '#dcc2ee', 46)
    def seen(y):
        glass(rounded(122, V(470), V(130), 13), 149, y + 4, ((-112, 26), (-66, 9), (8, 26)), '#d5e4f3', '#edf5fc')
        for yy, l in ((232, ((37, 12, '#7ec8a4', 25), (55, 14, '#f09ab8', 22), (243, 13, '#a894ec', 26), (259, 12, '#f6c862', 21))), (304, ((42, 14, '#f2a86a', 23), (59, 9, '#8fd0e8', 18), (249, 14, '#7fb4ec', 25)))):
            [B.box(x, y - 4, V(yy) - 2, 46, 18, 5, B.mat('#cfaee6', .5, coat=.3), 1.6) for x in (50, 252)]; [bottle(x, y - 6, V(yy), c, q, w, i % 2 == 0) for i, (x, w, c, q) in enumerate(l)]
        chair('#d85f93', y - 14)
    mirror(B.mat('#b88adf', .4, coat=.5), B.mat('#f0dcfc', .4, coat=.4), seen)
    # a trolley and a soft seat at the wall
    y = W - 40; t = B.mat('#fbf6fd', .4, coat=.4); [B.box(334, y, z, 52, 30, 4, t, 1.6) for z in (10, 34)]; [B.cyl(334 + a * 23, y + b * 11, 22, 1.5, 44, GOLD(), bevel=.4) for a in (-1, 1) for b in (-1, 1)]; [bottle(320 + i * 14, y - 4, 36, c, q, 9, i == 1) for i, (c, q) in enumerate((('#7ec8a4', 17), ('#f09ab8', 20), ('#f6c862', 15)))]; [B.cyl(320 + i * 10, y - 6, 17, 4, 10, B.mat(c, .8), rot=(pi / 2, 0, 0)) for i, c in enumerate(('#8fd0e8', '#f7a8c0', '#8fd0e8', '#f7a8c0'))]
    s = B.mat('#a87ad8', .6, coat=.2, bump=.1); B.box(424, y + 8, 16, 84, 34, 18, s, 7); B.box(424, y + 22, 36, 84, 12, 40, s, 6); [B.box(424 + k * 42, y + 8, 24, 13, 36, 30, s, 6) for k in (-1, 1)]; B.box(404, y - 2, 30, 20, 8, 20, B.mat('#ffd24a', .8), 5, rot=(-.3, .2, 0)); plant(544, 414, 78, '#79c4ba', n=10, r=11)
def salon_theatre():
    """Level 5: the make-up room of the theatre: a golden mirror with red curtains in it, the costumes on a rail at the right end."""
    room(560, 418); W = R['W']; h = V(0) + 60; B.box(280, W + 8, h / 2, 700, 10, h, B.mat('#ffd9b4', .85), 0); [B.box(i * 40 + 20, W + 2, h / 2, 40, 2, h, B.mat('#ffe8cd', .85), .6) for i in range(0, 15, 2)]; wainscot(380, '#a8613c', '#94522f', 8); skirting(11, '#8a4a2c'); planks(('#c98a56', '#bd7c48', '#d29563'), n=5); g = GOLD()
    def seen(y):
        glass(rounded(122, V(470), V(130), 13), 149, y + 4, ((-112, 26), (-66, 9), (8, 26)), '#f3dfd0', '#fff2e6'); [curtain(149 + k * 101 - 20, 149 + k * 101 + 20, y - 6, V(460), V(128), '#cc4a58', 4, -k * -1) for k in (-1, 1)]; chair('#b8643c', y - 14)
    mirror(B.mat('#e6aa38', .3, coat=.6, metal=.35), B.mat('#ffe6a0', .35, coat=.4), seen)
    y = W - 44; B.cyl(526, y, V(262), 2.4, 90, g, rot=(0, pi / 2, 0), bevel=.6); B.cyl(482, y, V(340), 2.4, V(258) - V(426), g, bevel=.6); B.ball(482, y, V(258), 4.4, g); hang(P.coat, '#4a72c4', 500, y - 2, V(262), .42, .4); hang(P.dress, '#c8385a', 526, y - 6, V(262), .42, .4); hang(P.raincoat, '#3f9a6a', 552, y - 2, V(262), .42, .4)
    X = 332; y = W - 40; t = wood('#a8623a'); B.box(X, y, 17, 60, 36, 34, t, 4); B.box(X, y, 36, 63, 39, 6, wood('#b9744a'), 3); [B.box(X + k * 20, y - 19, 19, 5, 3, 36, g, .8) for k in (-1, 1)]; B.box(X, y - 20, 32, 10, 4, 10, g, 1.6); B.group(lambda: P.tophat(), X - 10, y, 32, .8); B.ball(X + 18, y - 4, 45, 7, B.mat('#e8443a', .4, coat=.5))
    hatbox(424, y, 0, '#e8a13a', 18, 24); hatbox(424, y, 26, '#7a5ab0', 14, 18); [B.ball(454 + i * 9, y - 6, 5, 5, B.mat(c, .4, coat=.5)) for i, c in enumerate(('#e8443a', '#f6c62e'))]
def salon_stage():
    """The stage of the harbour theatre behind the actors: the painted castle by the sea in the moonlight (seen from 96 to about 350)."""
    room(560, 380); S.T['sky'] = ('#1c2660', '#8f7cc8', .66); S.T['sun'] = .8; stars(46, 100, 250, 9); sky_ball(446, 164, 25, '#fff0c4', .9); ground(-900, S.y_of(262), B.mat('#3a62b4', .3, coat=.5, bump=.6, bump_size=2.4, second='#4a76c8'), -6); rnd = random.Random(4); [B.ball(380 + rnd.random() * 130, F(302 + rnd.random() * 60), -5, 1.3, B.mat('#fff0c0', .4, glow=1.), 6 + rnd.random() * 8, 1, .3) for i in range(22)]
    S.hill(130, 252, 260, 20, '#54649c', 20); st = B.mat('#8478b4', .9, bump=.4, bump_size=5, second='#7469a4'); lit = B.mat('#ffd98a', .4, glow=1.5); red = B.mat('#d0506a', .6, coat=.2); B.ball(196, F(352), -10, 1, B.mat('#5a7a66', .95, bump=.5, bump_size=.05), 170, 90, 42); Y = F(338) + 30
    def tower(x, top, w): H = Z(top, 338); B.cyl(x, Y, H / 2, w / 2, H, st, bevel=1, r2=w * .47); B.cyl(x, Y, H, w * .6, 11, st, bevel=1.6); [B.box(x + cos(i * pi / 5) * w * .54, Y + sin(i * pi / 5) * w * .54, H + 10, 8, 8, 10, st, 1.6, rot=(0, 0, i * pi / 5)) for i in range(10)]; B.lathe([(w * .56, 0), (w * .3, w * .56), (0, w * 1.1)], red, x, Y, H + 8, curve=False); B.cyl(x, Y, H + 8 + w * 1.2, .9, w * .3, B.mat('#f2c75c', .4), bevel=.2); B.flat([(0, 0), (17, -5), (0, -10)], 1.4, B.mat('#f6c62e', .6), y=Y, x=x, z=H + 12 + w * 1.34, bevel=.4); [B.flat(rounded(5, -9, 9, 4.8), 2, lit, y=Y - w / 2 - .4, x=x + q, z=z, bevel=.4) for q, z in ((0, H - 26), (-6, H - 62))]
    tower(124, 186, 58); tower(290, 176, 54); H = Z(224, 338); B.box(206, Y + 6, H / 2, 130, 40, H, st, 2); [B.box(150 + i * 19, Y - 10, H + 5, 11, 9, 11, st, 1.6) for i in range(7)]; tower(206, 200, 40)
    B.flat(rounded(17, 0, 54, 16.8), 4, B.mat('#6a4030', .7), y=Y - 16, x=206, bevel=1); [B.flat(rounded(5, -9, 9, 4.8), 2, lit, y=Y - 15, x=206 + q, z=H - 24, bevel=.4) for q in (-40, 40)]
    ship(470, 316, .9, '#c8485a', -6, True); [S.pine(x, 560 - l, h, '#3a6a6a') for x, l, h in ((60, 340, 74), (344, 336, 62), (30, 346, 54))]
def salon_map():
    """The ground of the levels: the salon by the harbour on the left (20-172, its foot on 212), the sea, the stones from 206 on."""
    room(560, 206); S.T['sky'] = ('#74c4ee', '#eaf6f4', .3); [cloud(x, y, s) for x, y, s in ((230, 62, .8), (360, 100, .7), (90, 40, .6))]; sky_ball(496, 96, 20, '#ffe89a', 1.); a = math.radians(S.T['pitch']); ground(F(206), S.y_of(410) + 40, B.mat('#4fb0dc', .35, coat=.4, bump=.6, bump_size=2.4, second='#3f9fd0'), -10); S.hill(330, 398, 210, 16, '#9fc8b0', 20); ship(430, 180, .85, z=-10); ship(270, 176, .5, '#4a86c8', -10); paving(216, ('#f0dcb8', '#e8cda0', '#f6e6c8'), 0)
    [B.cyl(x, F(214), 9, 2.4, 22, B.mat('#8a5a34', .7), bevel=.6) for x in range(196, 560, 34)]; B.tube([(186, F(214), 17), (580, F(214), 17)], 1.8, B.mat('#a87444', .7))
    x, y = 96, F(214) + 34; H = S.up(118); f = y - 34; m = B.mat('#f0dcf8', .85, bump=.12, bump_size=4); w = WHITE(); c = B.mat('#a466cc', .5, coat=.3); B.box(x, y, H / 2, 152, 68, H, m, 3); B.box(x, f - 2, H, 162, 14, 9, w, 2.6); B.box(x, f - 2, 5, 156, 8, 10, B.mat('#c8a4dc', .7), 2); B.box(62, f - 1, H * .4, 66, 6, 58, w, 2.4); B.box(62, f - 3, H * .4, 58, 4, 50, B.mat('#cfe8f4', .4, glow=.05), 1); B.box(132, f - 1.5, H * .32, 44, 6, H * .64, w, 2.4); B.box(132, f - 3.4, H * .31, 34, 4, H * .58, c, 1.6); B.box(132, f - 5, H * .42, 21, 3, 26, B.mat('#cfe8f4', .4, glow=.05), 1.4); B.ball(145, f - 7, H * .28, 2.2, GOLD())
    B.group(lambda: (B.group(P.t_blade, 0, 0, 0, 1, (0, .4, 0)), B.group(P.t_blade, 0, -1.6, 0, 1, (0, -.4, 0))), 62, f - 8, H * .38, .95, (0, .5, 0))
    for i in range(9): q = B.mat('#b87ad8' if i % 2 == 0 else '#fff4fb', .7); X = 16 + 160 * (i + .5) / 9; B.box(X, f - 14, H * .77, 17.4, 30, 3, q, 1, rot=(.62, 0, 0)); B.ball(X, f - 26, H * .77 - 10, 8.9, q, 1, .3, 1.2)
    for i in range(6): B.cyl(180, f - 6, 40 + i * 8, 5, 8, B.mat(('#e8485a', '#ffffff', '#3f7fd0')[i % 3], .3, coat=.6), bevel=.2)
    B.ball(180, f - 6, 92, 6, GOLD()); B.ball(180, f - 6, 34, 6, GOLD()); S.tree(530, 340, 104, '#62b456', seed=4); [flowerpot(X, l, 30, q) for X, l, q in ((210, 232, '#ff7aa6'), (468, 230, '#ffd24a'))]; lamp(238, 232, 100)

# ---------------------------------------------------------------- the magic mirror of level 4: her day, 236 x 252. She stands in the middle, so what tells the place is at the sides and above
def day(foot, sky=None): room(252, foot); S.T['sky'] = sky
def wall(col, glow=.1): h = V(0) + 60; B.box(118, R['W'] + 8, h / 2, 420, 10, h, B.mat(col, .85, glow=glow), 0); return R['W']
def day_kitchen():
    day(196); y = wall('#fff1da')
    for j in range(5):
        for i in range(10): B.box(i * 26 - 6, y + 2, V(196) + 13 + j * 26, 24.6, 3, 24.6, B.mat(('#fffaf0', '#a6dcd4', '#fff3e0', '#c6e8e0')[(i + j * 3) % 4], .25, coat=.7), 1.4)
    w = wood('#b9743f'); [B.box(x, y - 14, V(74), 78, 30, 6, w, 1.6) for x in (30, 206)]; [B.tube([(x, y - 4, V(90)), (x, y - 22, V(77))], 1.8, w) for x in (4, 58, 180, 230)]
    P2 = B.mat('#e8584a', .3, coat=.8); x, z = 18, V(74) + 3; B.lathe([(0, 0), (9, 0), (15, 9), (13, 19), (6, 24), (0, 25)], P2, x, y - 16, z); B.ball(x, y - 16, z + 27, 3, GOLD()); B.tube([(x + 13, y - 16, z + 8), (x + 20, y - 16, z + 14), (x + 23, y - 16, z + 21)], [3.4, 2.6, 2], P2); B.tube([(x - 12, y - 16, z + 17), (x - 21, y - 16, z + 17), (x - 20, y - 16, z + 7), (x - 13, y - 16, z + 5)], 1.8, P2)
    [B.cyl(50 + i * 2, y - 16, V(74) + 6 + i * 6, 9 - i, 6, B.mat(c, .3, coat=.6), bevel=1.4) for i, c in enumerate(('#7ec8c0', '#fff6e6', '#f6c23c'))]
    [B.cyl(182 + i * 20, y - 16, V(74) + 12, 8, 18, B.mat(c, .15, coat=1), bevel=2) and B.cyl(182 + i * 20, y - 16, V(74) + 23, 8.4, 5, wood('#d9a566'), bevel=1) for i, c in enumerate(('#f0a23a', '#c8503a', '#86b84a'))]
    st = B.mat('#c8d0dc', .25, metal=.6, coat=.4); cu = B.mat('#e08a4a', .3, metal=.4, coat=.5); B.tube([(172, y - 8, V(98)), (240, y - 8, V(98))], 1.8, st)
    for x, r, m in ((184, 11, cu), (208, 9, st), (229, 10, cu)): B.tube([(x, y - 9, V(98)), (x, y - 9, V(124))], 1.8, m); B.cyl(x, y - 9, V(124) - r, r, 5, m, rot=(pi / 2, 0, 0), bevel=1.6); B.cyl(x, y - 12, V(124) - r, r * .72, 1.4, B.mat('#8a5a3a' if m is cu else '#98a4b4', .4, metal=.3), rot=(pi / 2, 0, 0), bevel=.4)
    # a pot of basil and the wooden table in front of her
    B.box(118, F(222), S.up(20), 420, 60, 14, wood('#d99a5c'), 3); B.box(118, F(222) - 30, -14, 420, 4, 72, wood('#c07c44'), 1); plant(26, 214, 54, '#f4f0e6', '#58b04a', 12, 9)
def day_home():
    day(196); y = wall('#ffe6c4'); [B.box(i * 34 + 8, y + 2, 200, 17, 2, 600, B.mat('#fff2dc', .85, glow=.1), .4) for i in range(8)]
    B.box(38, y - 1, V(60), 62, 8, 76, WHITE(), 2.4); B.box(38, y - 4, V(60), 52, 4, 66, B.mat('#9adcf6', .4, glow=.4), 1); B.ball(24, y - 5, V(82), 12, B.mat('#8fd07a', .8, glow=.2), 1.6, .1, 1); [B.box(38, y - 7, V(60), *q, WHITE(), 1) for q in ((3.4, 4, 66), (52, 4, 3.4))]; B.box(38, y - 6, V(100), 70, 14, 5, WHITE(), 1.6); [curtain(38 + k * 34 - 9, 38 + k * 34 + 9, y - 13, V(108), V(14), '#f0806a', 3) for k in (-1, 1)]; B.cyl(38, y - 14, V(13), 2, 96, GOLD(), rot=(0, pi / 2, 0), bevel=.6)
    B.box(196, y - 1, V(48), 54, 6, 46, wood('#a8683c'), 2); B.box(196, y - 4, V(48), 44, 3, 36, B.mat('#fffaf0', .7), .6); B.ball(188.6, y - 6, V(46) + 3, 8, B.mat('#ee5a68', .5, coat=.4), 1, .3, 1); B.ball(203.4, y - 6, V(46) + 3, 8, B.mat('#ee5a68', .5, coat=.4), 1, .3, 1); B.lathe([(0, 0), (6, 6), (15, 15), (0, 15)], B.mat('#ee5a68', .5, coat=.4), 196, y - 6, V(46) - 14, curve=False).scale = (1, .16, 1)
    s = B.mat('#5fa8cc', .75, bump=.25, bump_size=30); s2 = B.mat('#7cc0de', .8, bump=.25, bump_size=30); Y = F(206); [B.box(60 + i * 116, Y + 14, 34, 114, 22, 64, s, 11) for i in (0, 1)]; [B.box(60 + i * 116, Y - 8, 20, 112, 40, 22, s2, 8) for i in (0, 1)]; [B.box(118 + k * 124, Y - 4, 26, 24, 48, 50, s, 10) for k in (-1, 1)]; B.box(30, Y - 4, 44, 32, 10, 30, B.mat('#ffd05a', .85, bump=.3, bump_size=30), 7, rot=(-.3, .25, 0)); B.box(210, Y - 4, 44, 30, 10, 28, B.mat('#ff9aa8', .85, bump=.3, bump_size=30), 7, rot=(-.3, -.2, 0))
    planks(('#d99c66', '#cf8f58', '#e2a874'), n=5, front=F(262)); B.cyl(152, y - 10, V(120), 1.6, 120, GOLD(), bevel=.5); B.lathe([(16, 0), (9, 18), (8, 18), (15, 0)], B.mat('#fff0c4', .8, glow=.7), 152, y - 10, V(66), curve=False)
def day_pool():
    day(118); y = wall('#c8ecf6')
    for j in range(9):
        for i in range(13): B.box(i * 20 - 2, y + 2, V(118) + 10 + j * 20, 18.8, 3, 18.8, B.mat(('#effbfd', '#d2f0f8', '#a8e0f0')[(i * 2 + j * 5) % 7 % 3], .2, coat=.8), 1)
    [B.box(x, y - 1, V(44), 58, 6, 50, WHITE(), 2) and B.box(x, y - 4, V(44), 50, 4, 42, B.mat('#8fdcff', .3, glow=.5), 1) and B.box(x, y - 6, V(44), 3, 3, 42, WHITE(), .8) for x in (34, 118, 202)]
    B.box(118, y - 10, 4, 420, 22, 10, B.mat('#fff6ea', .5, coat=.5), 3); ground(-500, y + 6, B.mat('#2fa4dc', .1, coat=1, bump=.8, bump_size=3.4, second='#4cbcea'), -5)
    for l in (146, 184, 226): [B.ball(i * 13 - 2, F(l), -4, 5, B.mat('#ffffff' if i % 4 < 2 else '#ee4a3e', .35, coat=.6), 1.2, 1, .9) for i in range(20)]
    # a ladder, a ring on the wall and a swimmer's float
    st = B.mat('#dfe8f0', .2, metal=.6, coat=.5); [B.tube([(20 + k * 9, y - 4, -20), (20 + k * 9, y - 6, 22), (20 + k * 9, y + 1, 30), (20 + k * 9, y + 6, 24)], 2.2, st) for k in (-1, 1)]; ro = B.mat('#ff8a34', .35, coat=.6); B.ring(208, y - 12, V(96), 13, 5, ro, rot=(pi / 2 - .1, 0, 0)); [B.ball(208 + cos(a) * 13, y - 13, V(96) + sin(a) * 13, 5.8, WHITE(), 1, .95, 1) for a in (.78, 2.36, 3.93, 5.5)]
    d = B.mat('#ffd23e', .4, coat=.6); B.ball(206, F(206), 6, 12, d, 1.2, 1, .8); B.ball(214, F(206) - 1, 21, 8.4, d); B.lathe([(3.4, 0), (2.6, 5), (0, 7)], B.mat('#f28a2e', .4, coat=.5), 221, F(206) - 4, 20, rot=(0, pi / 2, 0)); B.ball(217, F(206) - 8, 24, 1.5, B.mat('#2a2220', .2, coat=1))
def day_match():
    day(130, ('#6fc4f0', '#dff4fa', .5)); [cloud(x, y, .6) for x, y in ((50, 20), (186, 26))]; rnd = random.Random(5); y = R['W']; c = B.mat('#b9b4c4', .8)
    for j in range(4):
        B.box(118, y + 22 + j * 20, 14 + j * 13, 420, 20, 28 + j * 26, B.mat(('#a8a4b8', '#b8b4c6')[j % 2], .8), 1)
        for i in range(17): x = i * 15.6 - 6 + (j % 2) * 7 + rnd.uniform(-1.5, 1.5); z = 28 + j * 26 + rnd.uniform(-1, 3); Y = y + 18 + j * 20; B.ball(x, Y, z + 6, 7.4, B.mat(rnd.choice(('#e8483e', '#ffd24a', '#3f8ad8', '#ffffff', '#4fb45a', '#ff8a3a')), .8), 1, .7, 1); B.ball(x, Y - 1, z + 17, 5.4, B.mat(rnd.choice(('#f6cda4', '#e0a878', '#b87a50', '#8a5636')), .6)); B.ball(x, Y + 1.4, z + 19, 5.7, B.mat(rnd.choice(('#3a2a24', '#6a4228', '#e0b050', '#2a2430')), .7), 1, 1, .9)
    [B.box(i * 60 - 2, y - 3, 11, 58, 5, 22, B.mat(q, .5, coat=.3), 1.4) for i, q in enumerate(('#e8483e', '#fff6e6', '#3f7fd0', '#ffd24a', '#e8483e'))]
    [slab([(-200, F(156 + i * 26)), (440, F(156 + i * 26)), (440, F(130 + i * 26)), (-200, F(130 + i * 26))], -10, 0, B.mat(('#5fb84c', '#78cc60')[i % 2], .9, bump=.4, bump_size=12), 0) for i in range(6)]
    p = B.mat('#ffffff', .4, coat=.4); Y = F(196); H = S.up(74); [B.tube(q, 3, p) for q in ([(-20, Y, H), (56, Y, H)], [(56, Y, H), (56, Y, 0)])]; B.ball(56, Y, H, 3.2, p); n = B.mat('#f4f8fc', .8); [B.tube([(56 - i * 9, Y + 4, H), (56 - i * 9, Y + 34, 4)], .7, n) for i in range(8)]; [B.tube([(-6, Y + 4 + 30 * t, H - (H - 4) * t), (56, Y + 4 + 30 * t, H - (H - 4) * t)], .7, n) for t in (.15, .3, .45, .6, .75, .9)]
    X, Y, r = 208, F(226), 15; B.ball(X, Y, r, r, B.mat('#ffffff', .4, coat=.5)); k = B.mat('#2c2a34', .4, coat=.5)
    for a, b in ((0, .25), (1.25, .5), (-1.25, .5), (.75, -.75), (-.75, -.75), (0, 1.35)): v = (sin(a) * cos(b), -cos(a) * cos(b), sin(b)); B.ball(X + v[0] * r * .93, Y + v[1] * r * .93, r + v[2] * r * .93, 4.4, k, 1, .5, 1, rot=(-b, 0, a))
def day_race():
    day(112, ('#6fc4f0', '#fff0d6', .5)); [cloud(x, y, .6) for x, y in ((40, 74), (200, 86))]; S.hill(60, 140, 300, 24, '#9cd47c', 60); S.hill(210, 140, 280, 18, '#86c46a', 40); [S.tree(x, 140, h, q, seed=x) for x, h, q in ((26, 58, '#62b456'), (58, 40, '#7cc460'), (186, 44, '#7cc460'), (216, 60, '#62b456'))]
    ground(-500, R['W'], B.mat('#d9603a', .9, bump=.5, bump_size=20, second='#cc5430')); g = B.mat('#7cc85c', .9, bump=.4, bump_size=10); slab([(-200, -500), (-40, -500), (52, R['W'] + 2), (-200, R['W'] + 2)], -3, 1.4, g); slab([(276, -500), (440, -500), (440, R['W'] + 2), (184, R['W'] + 2)], -3, 1.4, g); [slab([(118 + k * 22 - 1, R['W']), (118 + k * 22 + 1, R['W']), (118 + k * 58 + 3, -500), (118 + k * 58 - 3, -500)], -2, .8, WHITE(), 0) for k in (-1, 0, 1)]
    Y = F(196); H = S.up(166); [B.cyl(118 + k * 101, Y, H / 2, 5, H, B.mat('#ee5a48' if k < 0 else '#3f8ad8', .4, coat=.5), bevel=1.6) and B.ball(118 + k * 101, Y, H + 6, 7, GOLD()) and B.box(118 + k * 101, Y, 4, 22, 22, 9, B.mat('#8a90a4', .6), 2) for k in (-1, 1)]; B.box(118, Y, H - 14, 206, 7, 26, WHITE(), 2); bl = B.mat('#2e2c38', .5, coat=.3)
    for i in range(22):
        for j in range(3):
            if (i + j) % 2: B.box(118 + (i - 10.5) * 9, Y - 4, H - 22 + j * 8, 9, 1.4, 8, bl, .3)
    [B.flat([(-7, 0), (7, 0), (0, -13)], 2, B.mat(q, .6), y=Y - 3, bevel=.6, x=30 + i * 17.6, z=H - 27) for i, q in enumerate(('#e8483e', '#ffd24a', '#3f8ad8', '#4fb45a', '#ff8ab0') * 2)]
def day_class():
    day(200); y = wall('#e6f3dc'); wainscot(150, '#fbfdf2', '#e8f2da', 9); X = 118; B.box(X, y - 4, V(56), 214, 8, 82, wood('#b0703c'), 3); B.box(X, y - 8, V(56), 200, 4, 68, B.mat('#2f7258', .85, bump=.12, bump_size=10, second='#357c60'), 1); B.box(X, y - 14, V(97), 190, 12, 4, wood('#c98a50'), 1.2); [B.cyl(x, y - 16, V(97) + 3, 1.6, 11, B.mat(q, .8), rot=(0, pi / 2, 0), bevel=.4) for x, q in ((60, '#ffffff'), (76, '#ffd86a'), (180, '#ff9ab8'))]
    Y = F(214); B.box(118, Y, S.up(26), 420, 50, 8, wood('#dba263'), 2.4); B.box(118, Y - 20, -16, 420, 6, 76, wood('#b9793f'), 1)
    for i, (q, w, h) in enumerate((('#e8584a', 8, 36), ('#3f8ad8', 9, 42), ('#ffd24a', 7, 34), ('#4fb45a', 9, 39), ('#a878d8', 8, 36))): B.box(8 + i * 9, Y + 4, S.up(26) + 4 + h / 2, w, 24, h, B.mat(q, .6, coat=.2), 1)
    B.cyl(214, Y + 4, S.up(26) + 5, 13, 4, B.mat('#8a5a34', .6), bevel=1); B.cyl(214, Y + 4, S.up(26) + 14, 1.6, 16, GOLD(), bevel=.4); B.ball(214, Y + 4, S.up(26) + 36, 17, B.mat('#4fb0e4', .3, coat=.7)); [B.ball(214 + a, Y - 10, S.up(26) + 36 + b, r, B.mat('#6cc05a', .7), 1.2, .4, 1) for a, b, r in ((-5, 6, 6), (6, -3, 5), (-3, -8, 4))]
def day_air():
    day(178); y = wall('#e2eef8'); [B.box(x, y - 1, V(60), 108, 8, 96, B.mat('#f4f8fc', .4, coat=.4), 3) and B.box(x, y - 4, V(60), 98, 4, 86, B.mat('#7fd0f8', .3, glow=.45), 1) for x in (58, 178)]
    for x, z, s in ((30, 88, 1.), (84, 40, .7), (150, 92, .9)): B.blob([(x - 12 * s, y - 8, V(z), 8 * s), (x, y - 8, V(z) + 4 * s, 11 * s), (x + 13 * s, y - 8, V(z), 8 * s)], B.mat('#ffffff', .8, glow=.3), res=1.4)
    def plane(): w = B.mat('#ffffff', .3, coat=.6); r = B.mat('#ee4a3e', .35, coat=.6); B.ball(0, 0, 0, 8, w, 3.4, 1, 1); B.flat([(4, 2), (-8, 2), (-20, -18), (-13, -18)], 3, w, y=-7, bevel=1); B.flat([(-20, 2), (-28, 2), (-33, 18), (-26, 18)], 3, r, y=0, bevel=1); B.cyl(-6, -8, -10, 3.6, 10, r, rot=(0, pi / 2, 0), bevel=1.6); [B.ball(-10 + i * 5.4, -7.4, 1.6, 1.5, B.mat('#3f86c8', .2, coat=1), 1, .5, 1) for i in range(6)]
    B.group(plane, 184, y - 20, V(52), 1.05, (0, -.3, 0)); skirting(9, '#f4f8fc'); ground(-600, y + 4, B.mat('#c8d8e8', .3, coat=.5), 0)
    B.box(118, F(206), S.up(22), 420, 44, 7, wood('#c98a50'), 2); B.box(118, F(206) - 14, -12, 420, 5, 66, B.mat('#3f74b8', .5, coat=.3), 1.6); [B.box(8 + i * 44, F(206) - 18, -10, 38, 3, 44, B.mat('#5a8ccc', .5, coat=.3), 2) for i in range(6)]

ALL = {'style_shop': (style_shop, 560, 600, 11.5), 'style_dressing': (style_dressing, 560, 376, 9.8), 'style_letter': (style_letter, 560, 376, 10), 'style_hall': (style_hall, 560, 560, 14), 'style_hall_big': (style_hall_big, 560, 560, 14), 'style_street': (style_street, 560, 560, 14), 'style_evening': (style_evening, 560, 560, 14),
       **{n: (globals()[n], 560, 444, 14) for n in ('place_lawn', 'place_beach', 'place_snow', 'place_town', 'place_party', 'place_concert', 'place_market', 'place_mountain', 'place_sea', 'place_lake', 'place_zoo', 'place_night', 'place_harbour')},
       'salon_room': (salon_room, 560, 560, 10), 'salon_theatre': (salon_theatre, 560, 560, 10), 'salon_stage': (salon_stage, 560, 560, 14), 'salon_map': (salon_map, 560, 560, 14), **{'salon_' + n: (globals()[n], 236, 252, 14) for n in ('day_kitchen', 'day_home', 'day_pool', 'day_match', 'day_race', 'day_class', 'day_air')}}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL):
        f, w, h, p = ALL[n]
        try: S.scene(n, f, w, h, p, out=os.environ.get('OUT'), quality=80, px=1.7 if n.startswith('place_') else 2.)
        except Exception as e: import traceback; traceback.print_exc()
