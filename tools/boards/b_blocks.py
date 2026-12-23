"""The figures of Max the Builder (src/ui/deep/blocks_art*.js) and Falling Blocks (src/ui/art/classic.js): bricks, the frame of the well, signs, walls and parts of the six buildings, the mole, the cat.
Every part has the (0, 0) of its old drawing. The colours of a building (wall, roof, trim, door, flag, pane of the windows) are zones.
  tools/boards/blend.sh tools/boards/b_blocks.py <folder> [name,…] [sheet.jpg]   then   pack.py <folder> b_blocks"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B, harbour_kit as H, works_kit as W
from works_kit import boxes, PI, TAU
FRONT = (PI / 2, 0, 0); INK = '#3a2418'
DEF = {'wall': '#e58a58', 'roof': '#c8483a', 'trim': '#fff4dc', 'door': '#5a7a3a', 'flag': '#3f8ad0', 'pane': '#a8def2', 'hat': '#ffc93c', 'wood': '#b87a40'}
_n = [0]


def Z(zone, grey='#f1f1f1', rough=.6, coat=.1, bump=0., size=10., glow=0.):
    """A part in a colour that the game chooses; grey: a lighter or darker part of the same colour."""
    _n[0] += 1; m = B.mat(grey, rough=rough, coat=coat, bump=bump, bump_size=size + _n[0] * 1e-5, glow=glow); m['zone'] = zone; m['default'] = DEF[zone]; return m
def gold(): return B.mat('#f5bd30', .25, metal=.45, coat=.6)
def wood(c='#c98c4c'): return B.mat(c, .65, bump=.2, bump_size=12, second=B.darker(c, .1))
def iron(): return B.mat('#8693a6', .35, metal=.35, coat=.3)


# ---------------------------------------------------------------- the bricks, 26 wide, seen straight from the front
COL = [None, '#2fb0dc', '#f7bb22', '#a56ce6', '#4fb23c', '#e9402f', '#3569d6', '#f5822a']
def sign(k):
    c = lambda a, r, x=0, z=0: (x + math.cos(a) * r, z + math.sin(a) * r)
    return [None, [(0, 7.6)] + [c(.62 - i * (PI + 1.24) / 18, 5.5, 0, -2) for i in range(19)], H.star_pts(7.8, .5), [(0, 7.2), (6.6, 0), (0, -7.2), (-6.6, 0)],
            [(-6.4 + 12.8 * t - math.sin(t * PI) * 3.6, -6.4 + 12.8 * t + math.sin(t * PI) * 3.6) for t in [i / 12 for i in range(13)]] + [(6.4 - 12.8 * t + math.sin(t * PI) * 3.6, 6.4 - 12.8 * t - math.sin(t * PI) * 3.6) for t in [i / 12 for i in range(1, 12)]],
            H.heart_pts(7.), [c(1. + i * (TAU - 2.) / 20, 6.8, -.4) for i in range(21)] + [c(TAU - 1.36 - i * (TAU - 2.72) / 20, 5.2, 2.1) for i in range(21)], [(0, 6.8), (7.2, -5.6), (-7.2, -5.6)]][k]
def brick(k):
    m = B.mat(COL[k], .22, coat=1); B.box(0, 0, 0, 25.4, 16, 25.4, m, 4.6); B.box(0, -7.4, 0, 18, 3, 18, B.mat(B.lighter(COL[k], .1), .3, coat=.8), 1.4); p = sign(k); s = B.mat(B.lighter(COL[k], .74), .3, coat=.7, glow=.12)
    if k == 6:      # a thin moon with sharp points, turned a little, so that nobody reads it as a C
        q = [(math.cos(t) * 8, math.sin(t) * 8) for t in [math.radians(58 + 244 * i / 26) for i in range(27)]]; b = [(4.9 + math.cos(t) * 7.42, math.sin(t) * 7.42) for t in [math.radians(246 - 132 * i / 18) for i in range(19)]]; c, d = math.cos(-.5), math.sin(-.5)
        B.flat([((x + 1.6) * c - z * d, (x + 1.6) * d + z * c) for x, z in q + b[1:-1]], 3, s, y=-9.4, bevel=.7); return
    p = H.round_off(p, 2, .14) if k in (3, 7) else p; H.puff(p, 2.6, s, y=-8.6, mid=(0, 0) if k != 6 else (-4.6, 0), flat=.55, back=.4)
def stone(cracked=False):
    c = '#c2bbab' if cracked else '#adb0b6'; m = B.mat(c, .9, bump=.7, bump_size=22, second=B.darker(c, .14)); B.rough(B.box(0, 0, 0, 24.6, 14, 24.6, m, 5), .9, .1, 3 if cracked else 1, 2)
    if cracked:
        d = B.mat('#2a2220', 1)
        for p, r in (([(0, 12), (-2.6, 5.6), (2, 1.4), (-3, -3), (0, -12)], 1.25), ([(2, 1.4), (8, -1.4)], .95), ([(-3, -3), (-8.6, -1.6)], .85)): B.tube([(x, -7.6, z) for x, z in p], r, d, smooth=False)
def old():
    B.box(0, 1, 0, 25.6, 13, 25.6, B.mat('#8a7060', .95), 1.4); c = [B.mat(q, .9, bump=.6, bump_size=18) for q in ('#b27a5e', '#a3694f', '#ba8468')]
    for i, (x, z, w) in enumerate(((-8.6, 6.4, 7.4), (4.2, 6.4, 16.4), (-4.4, -6.4, 15.8), (8.4, -6.4, 7.8))): B.rough(B.box(x, -2, z, w, 12, 11.2, c[i % 3], 1.8), .3, .12, i, 2)
    g = B.mat('#7fa648', .9, bump=.6, bump_size=20); B.blob([(-11, -7, -11, 3.4), (-7, -7.4, -11.6, 2.4), (-11.4, -7, -7, 2.2)], g, res=.7); B.blob([(9.4, -7.4, 11.6, 2.2), (12, -7, 11, 2)], g, res=.7)
def chest():
    boxes([(0, 0, z, 26.6, 13, 7.6) for z in (8.8, .6, -7.6)], wood('#c47a3a'), 1.2); [B.box(x, -2.4, 0, 5.2, 12, 25, gold(), 1.2) for x in (-6.5, 6.5)]; [B.ball(x, -8.6, z, 1.3, B.mat('#a86a10', .3, metal=.4)) for x in (-6.5, 6.5) for z in (8.6, -4)]; boxes([(0, -1, z, 26.6, 13, 2.2) for z in (12.2, -12.2)], gold(), .6)
def goldbrick():
    B.box(0, 0, 0, 25.4, 16, 25.4, B.mat('#f9b714', .16, metal=.45, coat=1, glow=.1), 4.6); B.box(0, -7.4, 0, 19, 3, 19, B.mat('#ffd640', .2, coat=1, glow=.22), 1.4); H.puff([(-7.2, -5.6), (-8.2, 4.4), (-3.8, .6), (0, 6.8), (3.8, .6), (8.2, 4.4), (7.2, -5.6)], 2.4, B.mat('#e4531a', .25, coat=1), y=-8.6, flat=.6); [B.ball(x, -11, z, 1.7, B.mat('#fff6d0', .2, coat=1, glow=.4)) for x, z in ((-8.2, 5), (0, 7.4), (8.2, 5))]
def earth():
    B.box(0, 2, 0, 27.6, 10, 27.6, B.mat('#8c5e38', 1, bump=.8, bump_size=16, second='#744a2a'), 0); q = random.Random(4); [B.rough(B.ball(x, -3, z, r, B.mat(c, .9)), .3, .1, i, 1) for i, (x, z, r, c) in enumerate(((-7, 3, 3, '#c4a27a'), (5, 6, 2.2, '#6a4424'), (1, -6, 3.4, '#b8956c'), (9, -7, 2.2, '#c4a27a'), (-9, -9, 2, '#6a4424')))]


# ---------------------------------------------------------------- the well and the signs
def frame():
    """246 x 462 round (0, 0); the hole is 220 x 440."""
    m = lambda g='#f1f1f1': Z('wood', g, .55, .25, .3, 9.); [B.box(k * 116.6, 0, 0, 13.4, 22, 452, m(), 4) for k in (-1, 1)]; [B.box(0, -1, k * 225.4, 246, 24, 11.6, m('#e6e6e6'), 4) for k in (-1, 1)]; d = m('#a8a8a8')
    for i in range(1, 20):
        for k in (-1, 1):
            if i % 2: B.flat([(0, 7), (3.4, 0), (0, -7), (-3.4, 0)], 3, d, y=-11.4, bevel=.6, x=k * 116.6, z=220 - i * 22)
            else: B.ball(k * 116.6, -11, 220 - i * 22, 1.9, gold(), sy=.6)
    for x in (-1, 1):
        for z in (-1, 1): B.cyl(x * 115, -11, z * 223, 8.6, 8, m('#ffffff'), rot=FRONT, bevel=2); B.star(x * 115, -16, z * 223, 5.8, gold(), 2.4, .5, bevel=.7)
def sign_(w, h=72, hole=41):
    def f():
        z0 = h / 2 - 23; m = lambda g='#f1f1f1': Z('wood', g, .55, .2, .22, 9.); B.box(0, 3, 0, w, 10, h, m('#dcdcdc'), 5); B.box(0, -2, h / 2 - 11, w, 14, 23, m(), 5); B.box(0, -2, -h / 2 + 4, w, 14, 8.6, m(), 3.4); [B.box(k * (w / 2 - 4), -2, -7, 8.6, 14, h - 16, m(), 3.4) for k in (-1, 1)]
        B.box(0, -3, z0 - hole / 2, w - 15, 2, hole, B.mat('#33241d', .9), 1); [B.cyl(x * (w / 2 - 5.4), -9, z * (h / 2 - 5.4), 2.6, 3, gold(), rot=FRONT, bevel=.8) for x in (-1, 1) for z in (-1, 1)]
    return f
def shelf():
    m = lambda g='#f1f1f1': Z('wood', g, .55, .2, .14, 7.); B.box(0, 0, 0, 280, 14, 42, m(), 6); B.box(0, -4, 0, 268, 8, 31, m('#ffffff'), 5); [B.cyl(k * 134.4, -6, 0, 2.6, 4, gold(), rot=FRONT, bevel=.8) for k in (-1, 1)]
def deck():
    """The boards under the building, 224 wide, its upper edge on z = 0."""
    boxes([(-103 + i * 22.9, -10, -4, 21.6, 44, 7) for i in range(10)], Z('wood', '#f1f1f1', .7, .1, .25, 9.), 1.6); B.box(0, -24, -9, 216, 8, 6, Z('wood', '#c4c4c4', .8, 0, .2, 9.), 1.6)


# ---------------------------------------------------------------- the walls: courses of bricks from the ground (z = 0)
HIGH = [0, 88, 132, 84, 82, 126, 280]; ROWS = [0, 10, 16, 10, 10, 16, 20]
def half(lv, y): return {1: 72, 3: 84, 4: 76}.get(lv) or (46 - y * .13 if lv == 2 else 50 - y * .15 if lv == 5 else 58 - y * .055)
def wall(lv):
    n = ROWS[lv]; ch = HIGH[lv] / n; g = [Z('wall', q, .8, .05, .25, 16.) for q in ('#ececec', '#d6d6d6', '#ffffff')]; pal = lambda cs: [B.mat(c, .8, bump=.25, bump_size=16) for c in cs]; q = random.Random(lv)
    white, cream, blue, lila = pal(('#e3d3ba', '#d6c4a6', '#ebdcc6')), pal(('#e6bd74', '#dcae62', '#edca88')), pal(('#74aac8', '#669cbc', '#86b8d2')), pal(('#a486cc', '#967abf', '#b298d6')); gap = B.mat('#b9a48e', .95); by = {}
    for i in range(n):
        y, a = (i + .5) * ch, half(lv, (i + 1) * ch); f = int(i // (n / 5)); m = (white if (i // 4) % 2 else g) if lv == 2 else [g, cream, blue, g, lila][min(4, f)] if lv == 6 else g
        if lv in (2, 5):      # a round tower
            N = round(TAU * a / 15.6); w = TAU * a / N
            for k in range(N):
                t = TAU * (k + (i % 2) * .5) / N
                if math.sin(t) > .3: continue
                o = B.box(math.cos(t) * (a - 5), math.sin(t) * (a - 5), y, 10, w - .9, ch - .8, m[int(q.random() * 3)], 1.3); o.rotation_euler = (0, 0, t)
            B.cyl(0, 0, y, a - 1.4, ch, gap, bevel=0)
        else:
            k = round(a / 8.5); bw = a * 2 / k
            for s in range(-1, k):
                x0, x1 = max(-a, -a + (s + (i % 2) * .5) * bw), min(a, -a + (s + 1 + (i % 2) * .5) * bw)
                if x1 - x0 > 1: by.setdefault(m[int(q.random() * 3)], []).append(((x0 + x1) / 2, 0, y, x1 - x0 - .8, 24, ch - .8))
            B.box(0, 1.4, y, a * 2 - 1.6, 23, ch, gap, 0)
    for m, L in by.items(): boxes(L, m, 1.2)


# ---------------------------------------------------------------- the parts of the buildings
def T(g='#f1f1f1'): return Z('trim', g, .55, .2)
def arch(w, h, n=14): return [(-w, 0), (-w, h - w)] + [(math.cos(PI - PI * i / n) * w, h - w + math.sin(PI * i / n) * w) for i in range(1, n)] + [(w, h - w), (w, 0)]
def pane(): return Z('pane', '#f4f4f4', .12, .9, glow=.22)
def door(): B.flat(arch(20, 46), 9, T(), y=0, bevel=1.6); B.flat(arch(15.4, 41), 6, Z('door', '#f1f1f1', .5, .3), y=-4, bevel=1.4); boxes([(x, -7.4, 15, 1, 1, 26) for x in (-7.6, 0, 7.6)], Z('door', '#9a9a9a'), .3); B.cyl(0, -7.4, 28, 5, 2, pane(), rot=FRONT, bevel=.6); B.ball(9.4, -9, 17, 2.6, gold()); B.box(0, -9, 1.6, 44, 14, 3.4, T('#dadada'), 1.2)
def gate():
    B.flat(arch(29, 52), 10, T(), bevel=1.8); B.flat(arch(24, 47), 5, B.mat('#4a3326', .8), y=-3.4, bevel=1); g = gold(); [B.cyl(x, -7.6, 23 - abs(x) * .3, 1.6, 44 - abs(x) * .7, g, bevel=.4) for x in (-16, -8, 0, 8, 16)]; [B.cyl(0, -7.6, z, 1.6, 47, g, rot=(0, PI / 2, 0), bevel=.4) for z in (12, 27)]
def window():
    B.box(0, 0, 0, 29, 7, 31, T(), 2.4); B.box(0, -3, 0, 21, 4, 23, pane(), 1); B.box(0, -5, 0, 2.2, 3, 23, T(), .6); B.box(0, -5, 0, 21, 3, 2.2, T(), .6); B.box(0, -8, -16.4, 33, 11, 7, wood('#b8713c'), 2)
    [B.ball(-11 + i * 5.5, -8, -10.6 + (i % 2) * 1.6, 3.6, B.mat('#58ac48', .8)) for i in range(5)]; [B.ball(-11 + i * 5.5, -11, -8.6 + (i % 2) * 1.8, 2.6, B.mat(['#f27a9c', '#ffd23a', '#ffffff'][i % 3], .5)) for i in range(5)]
def round_(): B.cyl(0, 0, 0, 14.4, 7, T(), rot=FRONT, bevel=2); B.cyl(0, -3, 0, 9.8, 4, pane(), rot=FRONT, bevel=.8); B.box(0, -5.4, 0, 2, 2, 19, T(), .5); B.box(0, -5.4, 0, 19, 2, 2, T(), .5)
def clock(r=16):
    def f(): B.cyl(0, 0, 0, r, 8, T(), rot=FRONT, bevel=2); B.ring(0, -4, 0, r * .84, r * .07, gold(), rot=FRONT); B.cyl(0, -3.6, 0, r * .78, 3, B.mat('#fffdf2', .4, glow=.1), rot=FRONT, bevel=.5); d = B.mat(INK, .5); [B.ball(math.sin(i * PI / 6) * r * .64, -5.4, math.cos(i * PI / 6) * r * .64, r * (.055 if i % 3 else .09), d) for i in range(12)]; B.box(0, -6, r * .25, r * .12, 1.6, r * .54, d, .5); B.box(r * .19, -6.4, -r * .06, r * .44, 1.6, r * .12, B.mat('#e5402f', .4), .5, rot=(0, .3, 0)); B.ball(0, -6.6, 0, r * .1, gold())
    return f
def tiles(x0, x1, z0, z1, a, b, rows, y=0, tilt=.55, m=None):
    """A roof of round tiles between two level lines: half widths a (below), b (above)."""
    ms = [Z('roof', q, .5, .25) for q in ('#f1f1f1', '#dedede', '#fafafa')]; L = [[], [], []]
    for r in range(rows):
        t = r / rows; w = a + (b - a) * (t + .5 / rows); z = z0 + (z1 - z0) * t; n = round(w * 2 / 13); s = w * 2 / n; yy = y + (z - z0) * tilt
        for k in range(n + (r % 2)): x = -w + s * (k + .5 - (r % 2) * .5); x = max(-w + s * .24, min(w - s * .24, x)); L[(r * 2 + k) % 3].append((x, yy - 2, z + (z1 - z0) / rows * .5, s - .6 if abs(x) < w - s * .4 else s * .5, 6, (z1 - z0) / rows + 3.4))
    [boxes(L[i], ms[i], 2.6, 3) for i in range(3)]
def roof():
    """x -86 to 86, z -5 to 44, a chimney to 69."""
    B.flat([(-84, -4), (-51, 42), (51, 42), (84, -4)], 20, Z('roof', '#b8b8b8'), y=16, bevel=1); tiles(0, 0, -5, 42, 87, 53, 4, y=-8, tilt=.3); B.cyl(0, 6, 43, 4.4, 108, Z('roof', '#ffffff', .5, .3), rot=(0, PI / 2, 0), bevel=2); B.box(0, -6, -5.6, 172, 8, 5, T(), 1.6)
    c = B.mat('#c8705a', .8, bump=.3, bump_size=16); boxes([(31.5 + k * 8, 14, 34 + r * 7.4, 7.6, 14, 7) for r in range(4) for k in (-.5, .5)], c, 1); B.box(31.5, 14, 65, 22, 19, 7, T(), 2)
def deck_(): B.box(0, 0, 0, 86, 34, 9, T(), 3); [B.cyl(-36 + i * 12, -14, 11, 1.3, 14, iron(), bevel=.3) for i in range(7)]; B.tube([(-41, -14, 18), (41, -14, 18)], 1.9, B.mat('#e5482f', .4, coat=.5)); [B.box(k * 30, -4, -7, 6, 10, 8, T('#d4d4d4'), 1.4) for k in (-1, 1)]
def lantern(): B.cyl(0, 0, -13, 21, 5, T(), bevel=1.4); B.cyl(0, 0, 0, 17, 25, pane(), bevel=1); B.ball(0, -8, 0, 6, B.mat('#ffe27a', .3, glow=1.)); [B.box(math.cos(a) * 17.6, math.sin(a) * 17.6, 0, 2, 2, 26, T(), .5) for a in [i * TAU / 10 for i in range(10)]]; B.lathe([(25, 12), (24, 15), (17, 25), (7, 31), (0, 32)], Z('roof', '#f1f1f1', .35, .5)); B.ball(0, 0, 34, 3.4, gold())
def castle_tower():
    g = [Z('wall', q, .8, .05, .25, 16.) for q in ('#f6f6f6', '#e4e4e4', '#ffffff')]; q = random.Random(2); n = 9
    for i in range(12):
        for k in range(n):
            t = TAU * (k + (i % 2) * .5) / n
            if math.sin(t) < .3: o = B.box(math.cos(t) * 16.4, math.sin(t) * 16.4, 5.1 + i * 10.2, 9, 14.2, 9.4, g[int(q.random() * 3)], 1.3); o.rotation_euler = (0, 0, t)
    B.cyl(0, 0, 61, 19.6, 122, B.mat('#b9a48e', .95), bevel=0); B.cyl(0, 0, 120, 24.4, 7, T(), bevel=2); striped = Z('roof', '#f1f1f1', .4, .4); B.lathe([(28, 0), (26, 3), (13, 25), (3, 47), (0, 50)], striped, 0, 0, 122); B.lathe([(22.6, 9), (20.8, 12), (20.2, 13), (22, 9)], Z('roof', '#c9c9c9'), 0, 0, 122); B.ball(0, 0, 172, 3, gold())
    B.flat([(-7.6, 0), (-7.6, 15), (0, 22), (7.6, 15), (7.6, 0)], 4, T(), y=-21.4, z=62, bevel=1); B.flat([(-5, 2.4), (-5, 14), (0, 18.6), (5, 14), (5, 2.4)], 3, pane(), y=-23, z=62, bevel=.6)
def pole(): B.cyl(0, 0, 3, 2, 43, T(), bevel=.5); B.ball(0, 0, 25, 3.4, gold())
def cloth(w=32, h=19):
    """The flag, its upper left corner at (0, 0)."""
    n = 16; vs = [(w * i / n, math.sin(i / n * 5.6) * 3.6, (0 if k else -h) + math.sin(i / n * 5.6 + .6) * 1.4) for i in range(n + 1) for k in (0, 1)]; me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n)]); me.update(); o = B._add(me, Z('flag', '#f1f1f1', .6, .2)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = 1.6; B.star(w * .46, -4.6, -h * .48, 6, B.mat('#ffd84a', .4, coat=.4), 1.4, .5, bevel=.4)
def merlon(): B.box(0, 0, 0, 16, 22, 15, Z('wall', '#ececec', .8, .05, .25, 16.), 2); B.box(0, 0, 7, 18, 24, 3.4, T(), 1.2)
def gate2(): [B.box(0, -4 - (2 - i) * 4, 2.2 + i * 4, 70 - i * 9, 20, 4.2, T(['#dcdcdc', '#e8e8e8', '#f6f6f6'][i]), 1) for i in range(3)]; B.box(0, 0, 36, 41, 9, 48, T(), 2); B.box(0, -4, 33, 29, 4, 41, Z('door', '#f1f1f1', .5, .3), 1.2); B.box(0, -6.6, 33, 1.4, 2, 41, Z('door', '#8a8a8a'), .3); boxes([(x, -6.4, z, 9, 1.6, 14) for x in (-7.2, 7.2) for z in (22, 43)], Z('door', '#d0d0d0'), .8); [B.ball(k * 3.6, -8, 32, 1.9, gold()) for k in (-1, 1)]; B.box(0, -3, 60, 46, 12, 5, T('#ffffff'), 1.6)
def column(): m = B.mat('#fffaf0', .5, coat=.2); B.cyl(0, 0, 42, 11, 68, m, bevel=1); [B.cyl(math.cos(a) * 10.6, math.sin(a) * 10.6, 42, 1.7, 64, B.mat('#eadfc6', .6), bevel=.6) for a in [PI + PI * i / 7 for i in range(8)]]; [B.box(0, 0, z, w, 28, h, T(), 1.8) for z, w, h in ((3, 34, 6), (79, 34, 6))]; [B.cyl(0, 0, z, 13.6, 4, T('#e6e6e6'), bevel=1.6) for z in (8, 74)]
def front():
    B.box(0, 0, 3.5, 182, 22, 11, T(), 2); B.flat([(-90, 8), (0, 53), (90, 8)], 18, Z('roof', '#f1f1f1', .45, .3), y=2, bevel=1.6); B.flat([(-63, 12), (0, 43.6), (63, 12)], 6, T('#fafafa'), y=-8, bevel=1.2); B.cyl(0, -11, 24, 10, 5, gold(), rot=FRONT, bevel=1.6); B.star(0, -14, 24, 6.6, B.mat('#fff6c4', .4, coat=.4), 2, .5, bevel=.6); [B.tube([(k * 16, -11.6, 17), (k * 28, -11.6, 24), (k * 40, -11.6, 16)], [2, 2.6, 1.2], gold()) for k in (-1, 1)]; boxes([(-82 + i * 11.7, -10.6, 2, 5, 3, 4) for i in range(15)], T('#d8d8d8'), .8)
def door2(): B.flat(arch(18.4, 46.4), 9, T(), bevel=1.6); B.flat(arch(13.4, 41), 6, B.mat('#3f86c4', .45, coat=.4), y=-4, bevel=1.2); B.box(0, -7.4, 19, 26, 2, 2.4, B.mat('#2c6496', .5), .6); boxes([(x, -7.2, 24, 1, 1, 34) for x in (-6, 6)], B.mat('#2c6496', .5), .3); B.ball(8.6, -8.6, 14, 2.3, gold()); B.box(0, -8, 1.4, 42, 12, 3, T('#d8d8d8'), 1)
def walk(): w = wood('#cf9450'); boxes([(-54 + i * 12, -8, -1, 11.4, 40, 6) for i in range(10)], w, 1.2); [B.cyl(-54 + i * 12, -26, 8, 1.4, 15, w, bevel=.4) for i in range(10)]; B.tube([(-58, -26, 15.6), (58, -26, 15.6)], 2.3, w); [B.tube([(k * 51, -8, -4), (k * 41, 2, -20)], 2.2, wood('#a86f38')) for k in (-1, 1)]
def cap(): B.lathe([(40, -3), (39.6, 1), (35, 15), (24, 27), (10, 33.6), (0, 34.6)], Z("roof", "#f1f1f1", .4, .4)); [B.ring(0, 0, z, r, 1.1, Z('roof', '#c4c4c4')) for z, r in ((8, 37.8), (20, 31.4))]; B.ring(0, 0, -2.4, 39.6, 2.2, T()); B.ball(0, 0, 37, 4.6, gold())
def sails():
    w = wood('#cf9450'); s = B.mat('#fff8e8', .8, glow=.05); l = wood('#b98048')
    for i in range(4):
        def one(): B.box(0, 0, 33, 4.4, 5, 66, w, 1.4); B.box(10.6, 1, 41, 18.6, 1.6, 46, s, .5); [B.box(10.6, -.6, z, 20, 2, 1.7, l, .4) for z in (18.6, 30, 41, 52, 63.6)]; [B.box(x, -.6, 41, 1.7, 2, 46, l, .4) for x in (10.6, 20)]
        B.group(one, 0, 0, 0, rot=(0, i * PI / 2, 0))
def hub(): B.cyl(0, 0, 0, 8, 8, B.mat('#e5482f', .3, coat=.7), rot=FRONT, bevel=2.4); B.ball(0, -4, 0, 3.4, gold())
def shop():
    B.box(0, 0, 20, 29, 7, 41, T(), 2); B.box(0, -3, 19, 23, 4, 38, B.mat('#8a5630', .55, coat=.3), 1.4); B.box(0, -5, 27, 16, 3, 16, pane(), .8); B.ball(8.4, -6.6, 12, 2.2, gold()); [(B.box(k * 32, 0, 25, 28, 6, 26, T(), 2), B.box(k * 32, -3, 25, 22, 4, 20, pane(), 1), B.box(k * 32, -6, 11, 30, 10, 5, wood('#b8713c'), 1.6), [B.ball(k * 32 - 9 + i * 6, -7, 15.4, 3, B.mat(['#f27a9c', '#ffd23a', '#7ac85c', '#ff9a4a'][i], .5)) for i in range(4)]) for k in (-1, 1)]
    for i in range(10): m = B.mat('#e5482f' if i % 2 else '#fff8ea', .6, coat=.2); B.box(-45 + i * 10, -10, 46, 9.8, 25, 3, m, 1, rot=(.75, 0, 0)); B.cyl(-45 + i * 10, -18.4, 37.4, 4.9, 3, m, rot=FRONT, bevel=.8)
    B.box(0, -1, 55, 102, 8, 4, wood('#b8713c'), 1.4)
def garden():
    [(B.flat(arch(10.4, 28), 6, T(), x=q, z=-9, bevel=1.4), B.flat(arch(7, 23), 4, pane(), y=-3, x=q, z=-7, bevel=.8), B.box(q, -5.6, 3, 1.6, 2, 20, T(), .4)) for q in (-28, 0, 28)]; B.box(0, -8, -14.6, 106, 20, 9, T(), 2.4)
    B.blob([(-46 + i * 10.2, -12, -8 + (i % 2) * 1.6, 7) for i in range(10)], B.mat('#5aae4a', .85, bump=.5, bump_size=16, second='#7cc862'), res=1.4); [B.ball(-44 + i * 11, -19, -5 + (i * 5 % 3) * 1.6, 2.8, B.mat(['#f27a9c', '#ffd23a', '#ffffff'][i % 3], .5)) for i in range(9)]
def clock2(): clock(21)(); [(B.box(k * 35, 0, 0, 18, 6, 26, T(), 4), B.box(k * 35, -3, 0, 12, 4, 20, pane(), 3)) for k in (-1, 1)]
def belfry(): B.flat([(x, z - 21) for x, z in arch(29, 52)], 8, T(), bevel=1.8); B.flat([(x, z - 21) for x, z in arch(23.6, 47)], 4, B.mat('#4a3646', .9), y=-3, bevel=1); B.box(0, -5, -19, 58, 12, 5, T('#dcdcdc'), 1.6)
def bell(): B.lathe([(0, -34), (15, -34), (16, -32), (12, -24), (10, -12), (6, -6), (0, -5)], gold(), 0, -8, 0); B.ball(0, -8, -36.6, 4.6, B.mat('#c98a1a', .3, metal=.4, coat=.5)); B.ring(0, -8, -3, 3, 1.2, gold(), rot=FRONT); B.ring(0, -8, -29, 13.4, 1.1, B.mat('#c98a1a', .3, metal=.4))
def spire():
    B.box(0, 0, 1, 104, 30, 10, T(), 2.4); m = Z('roof', '#f1f1f1', .4, .4); [(B.box(k * 40, -4, 13, 13, 13, 15, Z('wall', '#ececec', .8, .05, .25, 16.), 1.4), B.lathe([(10, 0), (9, 1.6), (0, 17)], m, k * 40, -4, 20)) for k in (-1, 1)]; B.lathe([(34, 5), (32.6, 8), (18, 34), (6, 58), (0, 66)], m); [B.ring(0, 0, z, r, 1., Z('roof', '#c4c4c4')) for z, r in ((20, 26), (36, 17))]
    B.cyl(0, -20, 23, 8.6, 14, T(), rot=FRONT, bevel=1.6); B.cyl(0, -27, 23, 5.6, 3, pane(), rot=FRONT, bevel=.6); B.cyl(0, 0, 75, 1.5, 22, gold(), bevel=.3); B.ball(0, 0, 86, 2.6, gold())
def cellar(): B.box(0, 0, -5.5, 94, 20, 14, B.mat('#9a8a80', .9, bump=.4), 4); [(B.box(x, -9, -5.6, 21, 5, 10, B.mat('#c8bcae', .8), 2), B.box(x, -11, -5.6, 16, 3, 6, B.mat('#ffd86a', .3, glow=1.1), 1)) for x in (-28, 0, 28)]


# ---------------------------------------------------------------- the mole, the cat, the hammer
FUR = '#75647c'
def mole(state=''):
    f = B.mat(FUR, .85, bump=.25, bump_size=40, second='#84728c'); p = B.mat('#f3beb4', .5, soft=.1); w, k_ = B.mat('#ffffff', .15, coat=1), B.mat('#241a1c', .1, coat=1); y0 = -22
    B.blob([(0, 0, -6, 25), (0, 0, 22, 26), (0, -4, 40, 22)], f, res=2, stiff=2.4); [B.ball(k * 23, 2, 36, 6, f) for k in (-1, 1)]; [B.ball(k * 23, -2.4, 36, 3.6, p) for k in (-1, 1)]; B.ball(0, -4, -2, 19, B.mat('#c9b4b0', .85), 1, 1.12, 1.1); B.ball(0, y0, 18, 14, B.mat('#eccfbe', .6, soft=.1), 1.1, .7, .78); B.ball(0, y0 - 11, 25, 6.4, B.mat('#f27488', .15, coat=1), 1.1, .9, .85); B.ball(-2, y0 - 16, 27.4, 1.5, w)
    for k in (-1, 1):
        if state == 'blink': B.tube([(k * 9 - 4, y0 - 3, 33), (k * 9, y0 - 5, 31.4), (k * 9 + 4, y0 - 3, 33)], 1, k_)
        else: B.ball(k * 9, y0 + 1, 33.4, 6.2, w, .95, .6, 1.08); B.ball(k * 8.4, y0 - 2, 33, 3.7, k_, .9, .5, 1.1); B.ball(k * 8.4 + 1.2, y0 - 4, 34.8, 1.2, B.mat('#ffffff', .2, glow=1))
        [B.tube([(k * 11, y0 - 8, 19 + q), (k * 25, y0 - 6, 20 + q * 4)], .45, B.mat('#4a3a4c', .6)) for q in (-1, 1)]
    if state == 'talk': B.ball(0, y0 - 8.4, 12.4, 5.4, B.mat('#8a2f3a', .6), 1, .5, .9); B.ball(0, y0 - 9.6, 10.4, 3, B.mat('#f07a86', .4), 1, .5, .5)
    else: B.tube([(-5, y0 - 8, 14.4), (0, y0 - 9.4, 14.4 if state == 'calm' else 11.6), (5, y0 - 8, 14.4)], .9, k_)
    B.box(0, y0 - 9.6, 9.6 if state != 'talk' else 14.8, 6, 2, 4.4, w, .8)
    h = Z('hat', '#f1f1f1', .25, .9); B.lathe([(24.4, 0), (24, 6), (19.6, 15), (10, 21), (0, 22.6)], h, 0, -4, 40, rot=(-.12, 0, 0)); o = B.ring(0, -7, 40.6, 24.6, 2.7, h, rot=(-.12, 0, 0)); B.box(0, -4, 60, 5, 34, 5, h, 2.2); B.cyl(0, -27, 51.6, 6.4, 6, iron(), rot=(PI / 2 - .2, 0, 0)); B.ball(0, -30, 51.6, 4.8, B.mat('#fff6b8', .2, glow=1.2), sy=.5)
def bow(): r = B.mat('#f04a86', .35, coat=.5); [B.lathe([(0, 0), (4, 5), (5.4, 11), (0, 13)], r, 0, 0, 0, rot=(0, k * 1.3, 0)) for k in (-1, 1)]; B.ball(0, -2, 0, 3.6, r)
def paw():
    p = B.mat('#f3beb4', .5, soft=.1); B.ball(0, 0, 0, 7.6, p, 1.1, .8, .9); [B.tube([(q, -3, 4), (q * 1.4, -4, 9.6)], [2.2, 1.2], B.mat('#fff2e6', .4, coat=.3)) for q in (-4.4, -1.5, 1.5, 4.4)]
def den(): B.ball(0, 0, 0, 1, B.mat('#4a2e18', 1), 38, 20, 5)
def heap(): m = B.mat('#96653c', .95, bump=.8, bump_size=9, second='#7c502c'); B.blob([(-34, 0, -8, 12), (-20, -4, -7, 13), (-4, -6, -8, 12), (12, -6, -7, 13), (30, -2, -8, 13), (40, 0, -11, 8), (-43, 0, -11, 8)], m, res=1.6); [B.rough(B.ball(x, -14, z, r, B.mat('#c4a27a', .9)), .4, .1, i, 1) for i, (x, z, r) in enumerate(((-27, -5, 3), (-6, -8, 3.6), (17, -5, 3), (31, -7, 3.4)))]
def catnap():
    o = B.mat('#f2a64a', .8, bump=.2, bump_size=36); d = B.mat('#cf7c2a', .85); c = B.mat('#fff2dc', .8); k_ = B.mat(INK, .5); B.blob([(6, 0, 9, 11), (-2, 0, 8, 10), (14, 0, 7, 7.6)], o, res=1.1, stiff=2); [B.tube([(q, -7.4, 16.4 - abs(q - 6) * .2), (q + 1, -10.6, 11)], [1.3, .7], d) for q in (1, 6, 11)]; B.tube([(19, -2, 5), (15, -11, 3), (4, -13, 2.8), (-4, -13, 3)], [3, 3.2, 3, 2.4], o); B.ball(-5, -13, 3, 2.6, c)
    B.ball(-10.6, -5, 9, 9.4, o, 1.1, .92, .9); [B.lathe([(3.6, 0), (2.4, 3.6), (0, 7)], o, -10.6 + k * 5.6, -4, 14.6, rot=(0, k * .3, 0)) for k in (-1, 1)]; B.ball(-11.4, -11, 6, 4.4, c, 1.1, .6, .8); [B.tube([(x - 2.2, -13.2, 9.8), (x, -14, 8.4), (x + 2.2, -13.2, 9.8)], .55, k_) for x in (-14.8, -7.4)]; B.ball(-11.2, -14.2, 7.2, 1.2, B.mat('#e8707a', .3))
def hammer():
    B.cyl(42, 0, 0, 4.6, 86, wood('#d49a58'), rot=(0, PI / 2, 0), bevel=1.6); B.cyl(9, 0, 0, 5.6, 20, B.mat('#e5482f', .5, coat=.3), rot=(0, PI / 2, 0), bevel=1.6); s = B.mat('#8d99aa', .28, metal=.5, coat=.4); B.box(83, 0, 0, 28, 26, 34, s, 4); [B.cyl(83, 0, k * 21, 17, 13, s, bevel=3) for k in (-1, 1)]; B.box(83, -13.6, 0, 16, 2, 12, B.mat('#ffd05a', .3, coat=.6), 1)
def lock(): g = B.mat('#ffd640', .2, metal=.3, coat=1, glow=.1); B.box(0, 0, -1.4, 9.4, 5, 9.6, g, 1.8); B.ball(0, -2.6, -.4, 1.6, B.mat(INK, .6), sy=.4); B.box(0, -2.6, -2.8, 1.4, 1, 3.6, B.mat(INK, .6), .4)


BK = (-13.6, -13.6, 13.6, 13.6)
P = {**{f'bk_{k}': ((lambda k=k: brick(k)), BK, 0, 3.) for k in range(1, 8)}, 'bk_8': (stone, BK, 0, 3.), 'bk_9': (lambda: stone(True), BK, 0, 3.), 'bk_10': (old, BK, 0, 3.), 'bk_11': (chest, BK, 0, 3.), 'bk_12': (goldbrick, BK, 0, 3.), 'bk_13': (earth, BK, 0, 3.),
     'bl_frame': (frame, (-126, -234, 126, 234), 2, 1.8), 'bl_next': (sign_(172), (-90, -40, 90, 40), 3, 2.), 'bl_next3': (sign_(280), (-144, -40, 144, 40), 3, 2.), 'bl_box': (sign_(102), (-55, -40, 55, 40), 3, 2.), 'bl_shelf': (shelf, (-144, -25, 144, 25), 3, 1.8), 'bl_deck': (deck, (-122, -20, 122, 12), 14, 1.8),
     **{f'bw_{v}': ((lambda v=v: wall(v)), (-92, -6, 92, HIGH[v] + 8), 2, 1.9 if v < 6 else 1.7) for v in range(1, 7)},
     'bp_door': (door, (-26, -6, 26, 52), 3, 2.2), 'bp_gate': (gate, (-34, -6, 34, 58), 3, 2.2), 'bp_window': (window, (-20, -24, 20, 20), 3, 2.2), 'bp_round': (round_, (-18, -18, 18, 18), 3, 2.2), 'bp_clock': (clock(), (-20, -20, 20, 20), 3, 2.2), 'bp_roof': (roof, (-94, -14, 94, 76), 4, 1.9), 'bp_deck': (deck_, (-48, -16, 48, 26), 4, 2.), 'bp_lamp': (lantern, (-30, -22, 30, 42), 4, 2.2), 'bp_tower': (castle_tower, (-34, -6, 34, 180), 3, 2.),
     'bp_pole': (pole, (-7, -22, 7, 32), 3, 2.2), 'bp_cloth': (cloth, (-4, -26, 38, 6), 3, 2.2), 'bp_merlon': (merlon, (-12, -11, 12, 12), 3, 2.), 'bp_gate2': (gate2, (-40, -6, 40, 68), 5, 2.), 'bp_column': (column, (-21, -6, 21, 88), 4, 2.), 'bp_front': (front, (-98, -8, 98, 60), 3, 1.9), 'bp_door2': (door2, (-24, -6, 24, 52), 4, 2.2), 'bp_walk': (walk, (-66, -28, 66, 24), 5, 2.), 'bp_cap': (cap, (-46, -10, 46, 46), 4, 2.), 'bp_sails': (sails, (-74, -74, 74, 74), 2, 1.8), 'bp_hub': (hub, (-11, -11, 11, 11), 3, 2.2),
     'bp_shop': (shop, (-56, -6, 56, 64), 4, 1.9), 'bp_garden': (garden, (-60, -26, 60, 24), 4, 1.9), 'bp_clock2': (clock2, (-50, -26, 50, 26), 3, 1.9), 'bp_belfry': (belfry, (-34, -28, 34, 36), 3, 1.9), 'bp_bell': (bell, (-22, -46, 22, 4), 3, 2.), 'bp_spire': (spire, (-58, -10, 58, 94), 4, 1.8), 'bp_cellar': (cellar, (-52, -18, 52, 6), 3, 1.9),
     **{'ml_mole' + s: ((lambda s=s: mole(s[1:])), (-34, -36, 34, 72), 4, 2.4) for s in ('', '~talk', '~blink', '~calm')}, 'ml_bow': (bow, (-17, -10, 17, 12), 4, 2.4), 'ml_paw': (paw, (-12, -10, 12, 16), 4, 2.4), 'ml_den': (den, (-44, -14, 44, 14), 14, 1.8), 'ml_heap': (heap, (-56, -24, 56, 12), 6, 2.), 'ml_cat': (catnap, (-28, -6, 30, 28), 5, 2.6), 'bl_hammer': (hammer, (-6, -34, 106, 34), 4, 1.9), 'bl_lock': (lock, (-7, -8, 7, 6), 2, 3.)}


def run(out, names=None, k=1.):
    for n in names or P:
        f, b, p, px = P[n]; B.render(n, f, out, outline=.35 if n.startswith('bk') else .8, box=b, pitch=p, px=px * k, light=.96); print(n, flush=True)
if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2].split(',') if len(sys.argv) > 2 else None)
    if len(sys.argv) > 3: B.look(sys.argv[1], sys.argv[2].split(','), sys.argv[3], cols=6, cell=200)
