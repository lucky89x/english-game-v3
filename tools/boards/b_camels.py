"""Everything of Camels Can Read that stands in the town (atlas b_camels). Names start with cm_.   tools/boards/blend.sh tools/boards/b_camels.py <folder> [start of a name,…]
Units are those of src/ui/camels.js: a house is about 52 wide and 50 high with its foot at (0, 0); a camel with its rider is 50 high; a person 18."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, random, b3d as B
from math import sin, cos
PI = math.pi; R = PI / 2; P = {}
HOUSE = (-32, -7, 32, 58); BEAST = (-24, -5, 28, 44)
def pic(name, box=HOUSE, px=4., pitch=10, **k):
    def go(f): P['cm_' + name] = (f, box, px, pitch, dict({'outline': .7}, **k)); return f
    return go
clay = lambda c, b=.2: B.mat(c, .85, bump=b, bump_size=8, second=B.darker(c, .06))
wood = lambda c='#a8703a': B.mat(c, .7, bump=.25, bump_size=10)
gold = lambda: B.mat('#f0ba3e', .3, metal=.5, coat=.3)
cream = lambda: B.mat('#fff4dc', .7)

# ---------------------------------------------------------------- parts of houses; D: how deep a house is
D = 26; F = -D / 2
def walls(w, h, c, r=1.6, x=0): B.box(x, 0, h / 2, w, D, h, clay(c), r); B.box(x, F + .4, 1.6, w + 1.4, 3, 3.2, clay(B.darker(c, .2)), .8)
def arch(w, h, n=8): return [(-w / 2, 0), (-w / 2, h - w / 2)] + [(-w / 2 * cos(PI * i / n), h - w / 2 + w / 2 * sin(PI * i / n)) for i in range(1, n)] + [(w / 2, h - w / 2), (w / 2, 0)]
def door(x, w, h, c='#7a4a22', y=F): B.flat(arch(w + 3, h + 1.8), 2, cream(), y=y - .4, bevel=.5, x=x); B.flat(arch(w, h), 2, wood(c), y=y - 1.2, bevel=.4, x=x); B.ball(x + w * .26, y - 2.6, h * .42, .8, gold())
def pane(x, z, w=7, h=8, c='#8fd4f0', y=F, glow=0): B.box(x, y - .4, z, w + 2.4, 2, h + 2.4, cream(), .7); B.box(x, y - 1., z, w, 2, h, B.mat(c, .12, coat=1, glow=glow), .4); B.box(x, y - 2, z, .8, .8, h, cream(), .2); B.box(x, y - 2, z, w, .8, .8, cream(), .2); B.box(x, y - 1.6, z - h / 2 - 1.4, w + 3.4, 3, 1.4, cream(), .5)
def teeth(w, z, c):
    n = int(w // 7); s = w / n
    for i in range(n): B.box(-w / 2 + (i + .5) * s, F + 1, z + 1.4, s * .62, 4, 4.4, clay(c), .7)
def parapet(w, z, c): B.box(0, 0, z, w + 2.6, D + 2.6, 3.4, clay(c), 1)
def awning(w, z, a, b, n=8):
    s = w / n
    for i in range(n): m = B.mat(a if i % 2 == 0 else b, .8); x = -w / 2 + (i + .5) * s; B.box(x, F - 5, z - 1, s, 13, 1.4, m, .5, rot=(.5, 0, 0)); B.cyl(x, F - 10.8, z - 4.4, s / 2, 1.3, m, rot=(R, 0, 0), bevel=.3)
def sign(x, z, w, h, back='#fff8e4', edge='#8a5a24', y=F): B.box(x, y - 1, z, w + 2.4, 2.4, h + 2.4, wood(edge), 1); B.box(x, y - 2, z, w, 2, h, B.mat(back, .7), .5)
def roof(w, z, h, c, x=0):
    """Tiles on both sides, the ridge from left to right."""
    m = B.mat(c, .7, bump=.2); m2 = B.mat(B.darker(c, .14), .7)
    for j in range(5): t = j / 5; B.box(x, F - 3 + t * (D / 2 + 3), z + t * h + h * .1, w - t * 5, D * .16 + 1.4, 2.6, m if j % 2 else m2, .9, rot=(math.atan2(h, D / 2 + 3), 0, 0))
    B.box(x, D * .3, z + h * .45, w - 4, D * .5, h * .8, m2, 2); B.tube([(x - w / 2 + 2, 1, z + h + .6), (x + w / 2 - 2, 1, z + h + .6)], 1.6, m)
def thatch(w, z, h, top=.5, x=0, c='#d0a654'):
    q = random.Random(3); a, b = B.mat(c, .95, bump=.9, bump_size=14), B.mat(B.darker(c, .16), .95, bump=.9, bump_size=14)
    for j in range(5):
        t = j / 5; W = w * (1 - (1 - top) * t); n = int(W / 3.2)
        for i in range(n): X = x + (-W / 2 + (i + .5) * W / n) * (1 - .02 * j); B.box(X, F - 4 + t * (D / 2 + 4) + q.uniform(-.4, .4), z + t * h + h * .1, W / n + .5, 1.8, h * .3, a if (i + j) % 3 else b, .6, rot=(-.5 + q.uniform(-.06, .06), 0, 0))
    B.box(x, D * .28, z + h * .42, w * .8, D * .5, h * .8, b, 3); B.tube([(x - w * top / 2 - 2, 1, z + h * 1.06), (x + w * top / 2 + 2, 1, z + h * 1.06)], 1.7, wood('#8a5a2a'))
def coin(x, y, z, r): B.cyl(x, y, z, r, 1.8, gold(), rot=(R, 0, 0), bevel=.5); B.ring(x, y - .9, z, r * .72, .6, B.mat('#c98a1e', .4, metal=.5), rot=(R, 0, 0))
def bush(x, y, z, s, c='#5aa648'):
    for a, b, d, r in ((0, 0, 4, 5), (-3.4, -1, 3, 3.6), (3.6, -1, 3.2, 3.8), (.6, -2, 6.6, 3.4)): B.ball(x + a * s, y + b * s, z + d * s, r * s, B.mat(c, .8, bump=.7, bump_size=12))
def tree(x, y, s=1, z=0): B.cyl(x, y, z + 5 * s, 1.5 * s, 10 * s, wood('#7a4e24')); [B.ball(x + a * s, y + b * s, z + d * s, r * s, B.mat(c, .8, bump=.7, bump_size=10)) for a, b, d, r, c in ((0, 0, 15, 7.4, '#4c9a3e'), (-4, -2, 12.6, 5, '#59aa48'), (4.4, -2, 13, 4.8, '#54a344'), (-1, -3, 18.6, 4.6, '#74bc58'))]
def villager(x, y, z=0, s=1., cloth='#2e3f78', trim='#e8574a', woman=False, arm=None, face=0):
    def go():
        m = B.mat(cloth, .8, bump=.2); t = B.mat(trim, .7); sk = B.mat('#c98a5c', .6, soft=.1); hair = B.mat('#1e1814', .5, coat=.2); B.lathe([(0, 0), (5.4, 0), (4.6, 6), (3.4, 11), (0, 12)], m); B.lathe([(5.5, 1.6), (5.3, 3)], t, curve=False); B.box(0, -4, 7, 1.7, 1.4, 8, t, .4, rot=(-.16, 0, 0)); B.ball(0, 0, 14.4, 3.9, sk); B.ball(0, .8, 15.4, 4, hair)
        if woman: B.ball(0, .6, 19.4, 2, hair)
        for k in (-1, 1): B.ball(k * 1.5, -3.6, 14.4, .55, B.mat('#26160c', .3)); a = (arm or {}).get(k, (k * 6.4, -2, 4)); B.tube([(k * 3.4, 0, 10), ((k * 3.4 + a[0]) / 2 + k, (a[1]) / 2, (10 + a[2]) / 2), a], 1.4, m); B.ball(*a, 1.5, sk)
        B.tube([(-1, -3.8, 12.8), (0, -4, 12.3), (1, -3.8, 12.8)], .3, B.mat('#8a3a20', .6))
    B.group(go, x, y, z, s, rot=(0, 0, face))
def gong(x, y, z, r): B.cyl(x, y, z, r, 1.6, gold(), rot=(R, 0, 0), bevel=.6); B.ring(x, y - .4, z, r * .84, .7, B.mat('#b07c1c', .4, metal=.6), rot=(R, 0, 0)); B.ball(x, y - .8, z, r * .34, gold(), 1, .6, 1)

# ---------------------------------------------------------------- the houses; the writing and what moves is added by the game
@pic('bank')
def bank():
    s = B.mat('#f3ead6', .5, coat=.2); B.box(0, -3, 1.6, 54, D + 8, 3.2, clay('#d8cdb6'), .8); B.box(0, -1, 4, 49, D + 3, 2.4, clay('#e4dac4'), .6); B.box(0, 3, 17, 43, D - 4, 26, clay('#e6d6b2'), 1); door(0, 9, 17, '#4a6a80', F + 4)
    for x in (-19, -9.4, 9.4, 19): B.cyl(x, F + 1.4, 17, 2.1, 22, s, bevel=.3); B.box(x, F + 1.4, 28.4, 5.6, 5.6, 2, s, .5); B.box(x, F + 1.4, 6.2, 5.6, 5.6, 2, s, .5)
    B.box(0, 0, 31, 50, D + 2, 3.6, s, .8); B.flat([(-27, 0), (0, 15.6), (27, 0)], D, s, bevel=1, z=32.6); B.flat([(-20, 1.6), (0, 12.4), (20, 1.6)], 1, B.mat('#d9c08c', .7), y=F - .4, bevel=.2, z=32.6); coin(0, F - 1.6, 38, 5)
@pic('cinema')
def cinema():
    walls(46, 38, '#b83a4c'); door(-7, 9, 15, '#4a1420'); door(7, 9, 15, '#4a1420'); sign(0, 27, 46, 11, '#fff6dc', '#6a1a28'); B.flat([(-3.4, 3.6), (4, 0), (-3.4, -3.6)], 1.4, B.mat('#c8384c', .5), y=F - 3.6, bevel=.3, z=27)
    for k in (-1, 1):
        for z in (28.6, 25.4): B.box(k * 14, F - 3.2, z, 10, 1, 1.2, B.mat('#c8384c', .6), .3)
    for i in range(10): B.ball(-22.5 + i * 5, F - 2.4, 34.8, 1.5, B.mat('#ffd860', .4, glow=.9 if i % 2 else .3))
    parapet(46, 38.6, '#8a2434'); 
    for k in (-1, 1): B.cyl(k * 7, F + 4, 46, 6.4, 3, B.mat('#33333f', .35, metal=.4), rot=(R, 0, 0)); B.cyl(k * 7, F + 2, 46, 1.4, 1.4, gold(), rot=(R, 0, 0)); [B.cyl(k * 7 + cos(a * 2 * PI / 5 + .3) * 3.9, F + 2.4, 46 + sin(a * 2 * PI / 5 + .3) * 3.9, 1.35, 1, B.mat('#e8e8f2', .4), rot=(R, 0, 0), bevel=.2) for a in range(5)]
    B.box(0, F + 4, 40.6, 12, 5, 3, B.mat('#33333f', .4), 1)
@pic('museum')
def museum():
    for i in range(3): B.box(0, -3 + i * 1.4, 1.5 + i * 2.8, 54 - i * 5, D + 8 - i * 3, 3, clay(('#cdb88e', '#dccaa2', '#e8d8b4')[i]), .7)
    B.box(0, 5, 21, 40, D - 8, 26, clay('#e8d4a4'), 1)
    for x in (-17, 17): B.cyl(x, F + 2, 20, 3, 25, B.mat('#fff4da', .5, coat=.2), bevel=.4); B.box(x, F + 2, 33, 7.4, 7.4, 2.4, B.mat('#fff4da', .5), .6)
    B.box(0, 1, 37.4, 50, D + 1, 7, clay('#dcbf82'), 1.2); B.box(0, F - .4, 37.4, 46, 1.4, 1.6, B.mat('#b8862c', .6), .3); m = B.mat('#d0662e', .4, coat=.4)
    B.lathe([(0, 0), (4, 0), (8.6, 8), (8.8, 12), (4.4, 17), (3.4, 20), (5, 22), (4.2, 22.4), (2.6, 20)], m, 0, F + 1, 8.6); B.lathe([(8.9, 9), (9.2, 11), (8.6, 13)], B.mat('#2f7f94', .5), 0, F + 1, 8.6, curve=False); B.lathe([(7.2, 5), (8, 6.4)], cream(), 0, F + 1, 8.6, curve=False)
    for k in (-1, 1): B.tube([(k * 3.6, F + 1, 28), (k * 8.4, F + 1, 27.6), (k * 8, F + 1, 22)], 1.1, m)
@pic('gym')
def gym():
    walls(46, 30, '#4b9cc6'); parapet(46, 31, '#2f7aa0'); door(0, 12, 18, '#1f4a62'); pane(-16, 16, 8, 10); pane(16, 16, 8, 10); d = B.mat('#2e323c', .4, coat=.3); r = B.mat('#e0483a', .4, coat=.4); B.cyl(0, F + 6, 41, 1.4, 34, B.mat('#aab4c0', .3, metal=.8), rot=(0, R, 0))
    for k in (-1, 1): B.cyl(k * 14, F + 6, 41, 8, 4, d, rot=(0, R, 0), bevel=1.2); B.cyl(k * 19, F + 6, 41, 5.8, 4, r, rot=(0, R, 0), bevel=1.2); B.tube([(k * 6, F + 6, 32), (k * 6, F + 6, 40)], 1.8, B.mat('#c98a5c', .6, soft=.1))
@pic('post office')
def post():
    walls(46, 32, '#f3c744'); parapet(46, 34, '#d04a34'); door(-9, 9, 12); sign(0, 22, 27, 14, '#fffdf4', '#8a5a24'); B.tube([(-12.4, F - 3.2, 28), (0, F - 3.4, 20.4), (12.4, F - 3.2, 28)], .8, B.mat('#8a6a3a', .6), smooth=False); B.box(9, F - 3.2, 25.4, 4.4, 1, 4.4, B.mat('#e0483a', .5), .3)
    B.cyl(18, F - 4, 6.4, 4.6, 13, B.mat('#e0402e', .35, coat=.6), bevel=1); B.ball(18, F - 4, 13, 4.8, B.mat('#e0402e', .35, coat=.6), 1, 1, .5); B.box(18, F - 8.4, 9.6, 5, 1, 1.2, B.mat('#3a0a04', .8), .3)
@pic('art gallery')
def gallery():
    walls(46, 36, '#f4ede2'); parapet(46, 37, '#cdbca4'); door(-15, 9, 14, '#5a4a7a'); B.box(5, F - 1, 23, 33, 2.6, 23, gold(), 1.2); B.box(5, F - 2, 23, 28, 2, 18, B.mat('#8fd6f2', .6), .3); y = F - 3.2; B.flat([(-14, -9), (-5, 4), (4, -9)], .8, B.mat('#5a9a58', .7), y=y, bevel=.2, x=5, z=23); B.flat([(-3, -9), (6, 7), (14, -9)], .8, B.mat('#3e7a48', .7), y=y - .5, bevel=.2, x=5, z=23); B.ball(13, y, 28.6, 2.6, B.mat('#ffd23c', .5), 1, .3, 1)
    m = wood('#cf9152'); B.ball(0, F + 5, 45, 1, m, 11.6, 2, 7); y = F + 2.6
    for x, z, c in ((-6.6, 46, '#e0402e'), (-1.6, 49, '#2f78c4'), (4.6, 48, '#2f9a58'), (7, 43.6, '#ffd23c')): B.ball(x, y, z, 1, B.mat(c, .3, coat=.8), 2.2, 1, 1.9)
    B.ball(-3, y, 42, 1, B.mat('#8a5a2a', .8), 2.2, .6, 1.5); B.tube([(8, y, 38), (13, y - 1, 52)], .9, wood('#e0b070'))
@pic('railway station')
def station():
    walls(50, 32, '#cf8d5e'); parapet(50, 33, '#a8643a'); B.flat(arch(31, 29), 2, clay('#f0d2a4'), y=F - .4, bevel=.6); B.flat(arch(27, 27), 2, B.mat('#3a2a22', .9), y=F - 1, bevel=.3); b = B.mat('#2f7a9e', .35, coat=.5); B.box(0, F - 4, 11, 19, 8, 17, b, 3); B.cyl(0, F - 8, 11.4, 5.6, 2, B.mat('#1c3e50', .5), rot=(R, 0, 0)); B.cyl(0, F - 9.4, 11.4, 3, 2, B.mat('#ffe88a', .4, glow=1.2), rot=(R, 0, 0)); B.box(0, F - 8, 3, 21, 4, 3.4, B.mat('#d8402e', .4, coat=.4), 1); B.cyl(0, F - 5, 22, 2.4, 5, B.mat('#1c3e50', .5))
    for k in (-1, 1): B.ball(k * 6.4, F - 8.4, 3.4, 1.7, gold())
    B.box(0, F + 6, 41, 15, 9, 16, clay('#ecd0a2'), 1.4); B.cyl(0, F + 1.2, 41, 5.6, 1.6, cream(), rot=(R, 0, 0)); B.ring(0, F + .4, 41, 5.4, .7, gold(), rot=(R, 0, 0)); d = B.mat('#2a1808', .6); B.box(0, F - .2, 42.6, .9, .8, 4, d, .2); B.box(1.4, F - .2, 41, 3, .8, .9, d, .2); B.lathe([(10.6, 0), (0, 6)], B.mat('#b8482e', .6), 0, F + 6, 49, rot=(0, 0, PI / 4), curve=False, n=4, smooth=False)
@pic('school')
def school():
    walls(48, 28, '#ffdc92'); roof(54, 28, 10, '#d05c3c'); door(0, 9, 11.6); pane(-17, 15, 9, 9); pane(17, 15, 9, 9); sign(0, 19.6, 19, 9.6, '#2e5a44', '#a8703a'); B.box(0, 0, 41, 11, 9, 11, clay('#fff0cc'), 1); B.box(0, -4.4, 41, 7, 2, 8, B.mat('#8a5a34', .9), 1); B.lathe([(8, 0), (0, 6)], B.mat('#d05c3c', .7), 0, 0, 46.4, rot=(0, 0, PI / 4), curve=False, n=4, smooth=False); B.lathe([(3.2, 0), (2.4, 2.4), (1.6, 5), (0, 5.6)], gold(), 0, -6, 38.6); B.ball(0, -6, 38.2, 1, gold())
@pic('hotel')
def hotel():
    walls(38, 48, '#ee9c7a'); parapet(38, 49, '#c86a48'); door(0, 9, 11.6, '#5a2a14'); awning(16, 16.6, '#2e3f78', '#fff6e0', 4)
    for r in range(3):
        for x in (-12, 0, 12):
            if not (r == 2 and x == 0): pane(x, 30 - r * 10.4, 5.4, 5.6, '#ffe48a' if (x + r) % 3 == 0 else '#8fd0ea', glow=.3 if (x + r) % 3 == 0 else 0)
    sign(0, 41.4, 31, 9.4, '#2e3f78', '#1c2850'); w = cream(); g = gold(); y = F - 4; B.box(-1, y, 40, 19, 1.6, 2.6, w, 1); [B.tube([(x, y, 37), (x, y, z)], .8, g) for x, z in ((-11, 45), (9, 41.6))]; B.ball(-7.4, y - .4, 42, 1, w, 2.8, 1, 1.7)
@pic('library')
def library():
    walls(46, 30, '#b4d49a'); parapet(46, 31, '#86ac6a'); door(13, 10, 17); B.box(-9, F - .6, 4, 27, 5, 1.8, wood(), .5); B.box(-9, F + .2, 14, 27, 2, 21, B.mat('#7a5230', .9), .8); x = -20.4
    for w, h, c in ((5, 16, '#d0402e'), (4, 13.4, '#2f78c4'), (6, 17, '#e8ae2c'), (4, 14.4, '#7a48b0'), (3.6, 12.4, '#2f9a58')): B.box(x + w / 2, F - 1.6, 5 + h / 2, w - .4, 4, h, B.mat(c, .5, coat=.2), .6); B.box(x + w / 2, F - 3.7, 5 + h * .8, w - .6, .5, 1.2, gold(), .1); x += w
    p = B.mat('#fffdf2', .7); d = B.mat('#a89878', .8)
    for k in (-1, 1): B.box(k * 11, F + 5, 41.6, 22, 2.4, 11.6, B.mat('#c8503a', .5), .8, rot=(0, k * -.2, k * .12)); B.box(k * 10.6, F + 3.8, 42.4, 20, 2.4, 10.6, p, .8, rot=(0, k * -.2, k * .12)); [B.box(k * 11, F + 2.2, 44.4 - q * 2.8, 13, .5, .8, d, .1, rot=(0, k * -.2, k * .12)) for q in range(3)]
def cafe(v):
    def f():
        a, b = (('#c4e2cc', '#6a9a7c'), ('#f4a4b8', '#b85a78'))[v == 2]; walls(46, 28, a); parapet(46, 29, b); door(13, 10, 16); pane(-8, 10.4, 18, 10, '#ffe48a' if v == 2 else '#a8dcea', glow=.35 if v == 2 else 0); awning(50, 26, '#9a6438', '#fff6e0', 9); w = B.mat('#fffdf6', .3, coat=.6)
        B.lathe([(0, 0), (4, 0), (6.6, 5), (7.4, 12), (6.6, 12), (5.6, 5), (0, 3)], w, -1, F + 5, 31); B.ring(7.4, F + 5, 37.4, 3.2, 1.2, w, rot=(R, 0, 0)); B.lathe([(0, 0), (6.6, 0)], B.mat('#7a4a26', .3, coat=.6), -1, F + 5, 41.6, curve=False); B.lathe([(0, 0), (10, .4), (10.6, 1.6), (0, 1)], w, -1, F + 5, 30.4)
        if v == 2:
            k0 = B.mat('#2e2e3a', .5); g = B.mat('#9a9aac', .4)
            for k in (-1, 1): B.box(k * 20, F + 4, 36.6, 10, 7, 14, k0, 1.2); B.cyl(k * 20, F, 33.8, 3.8, 1.4, g, rot=(R, 0, 0)); B.cyl(k * 20, F, 40, 2, 1.4, g, rot=(R, 0, 0))
            for x in (-14, -8, -2): B.ball(x, F - 1.6, 8.6, 2.1, B.mat('#6a4020', .6)); B.ball(x, F - 1.6, 5.6, 1, B.mat('#d8402e' if x == -8 else '#2f78c4', .6), 2.6, 1.6, 2)
        if v == 1: m = B.mat('#e68c3a', .8, bump=.3); B.ball(-15, F - 6, 3, 1, m, 6.4, 4, 3.2); B.ball(-21, F - 7, 4, 3, m); [B.lathe([(1.2, 0), (0, 2.6)], m, -21 + k * 1.8, F - 7, 6, curve=False) for k in (-1, 1)]; B.tube([(-9, F - 6, 2), (-6, F - 8, 2), (-8, F - 9, 1.6)], 1.2, m)
    return f
for v in range(3): pic(f'café~{v}')(cafe(v))
def restaurant(v):
    def f():
        walls(46, 36, '#f6d69c'); parapet(46, 37, '#d8a45a'); door(-13, 10, 16); awning(50, 34, '#2f9a58', '#fff6e0', 9); w = B.mat('#ffffff', .25, coat=.8); g = B.mat('#b8c0cc', .25, metal=.8)
        def plate(x, y, z): B.cyl(x, y, z, 7.4, 1.6, w, rot=(R, 0, 0)); B.ring(x, y - .8, z, 5, .5, B.mat('#c8ccd6', .4), rot=(R, 0, 0)); B.tube([(x - 11, y, z - 5), (x - 11, y, z + 1)], .9, g); [B.tube([(x - 11 + d, y, z + 1), (x - 11 + d, y, z + 5)], .5, g) for d in (-1.6, 0, 1.6)]; B.tube([(x + 11, y, z - 5), (x + 11, y, z + 5)], [.9, 1.4], g)
        if v: sign(9, 15.6, 25, 17, '#2c3a34', '#a06a2c'); coin(17, F - 3.6, 15.6, 3.6); plate(0, F + 4, 45)
        else: plate(7, F - 2, 16)
        if v == 2:
            for x in (-21, 21): B.lathe([(2.4, 0), (1, 2), (.8, 6), (2.6, 8), (2.8, 11), (1.8, 11)], gold(), x, F + 4, 38.6); B.ball(x, F + 4, 51, 1.8, B.mat('#ffd860', .4, glow=1.4))
    return f
for v in range(3): pic(f'restaurant~{v}')(restaurant(v))
def tower(v):
    def f():
        h = (28, 17, 40)[v]; c = '#dfa162'; B.lathe([(12 * 1.414, 0), (9 * 1.414, h)], clay(c), 0, 0, 0, rot=(0, 0, PI / 4), curve=False, n=4, smooth=False); door(0, 8, 12, y=-11.4); z = 18
        while z < h - 3: B.box(0, -11.6 + 3 * z / h, z, 6.6, 3, 7.6, cream(), 1); B.box(0, -12.4 + 3 * z / h, z, 4.4, 3, 5.6, B.mat('#5a3414', .9), .8); z += 10
        if v == 2: [B.box(0, 0, q, 24.4 - 6 * q / h, 24.4 - 6 * q / h, 1.6, clay(B.darker(c, .25)), .5) for q in (13, 25.4)]
        B.box(0, 0, h + 1.6, 25, 25, 4.4, clay('#c47e42'), 1); [B.box(-9.4 + i * 6.3, -11, h + 5, 3.8, 3, 4, clay('#c47e42'), .7) for i in range(4)]; B.tube([(0, 0, h + 3), (0, 0, h + 13)], .7, wood()); B.flat([(0, 4.6), (8.6, 2.2), (0, 0)], .9, B.mat('#e0402e', .6), bevel=.3, z=h + 8)
        if v == 1: tree(-20, -4, .8)
    return f
for v in range(3): pic(f'tower~{v}')(tower(v))
def park(v):
    def f():
        w, d = ((40, 30), (24, 17), (52, 42))[v]; dd = d * 2.6; far = lambda z: -13 + (z / math.tan(math.radians(10))) * .0      # the lawn is a sloping board, so that it is seen from above
        a = math.radians(38); up = lambda x, z: (x, -14 + z * cos(a) / sin(a) * .62, z * .92 + 1.4)
        if v == 1: [B.box(x, -14 + z * .8, z * .92 + .4, 3, 1, 1.4, B.mat('#b8863c', .8), .3) for x, z in [(-24 + i * 6.8, 0) for i in range(8)] + [(-24 + i * 6.8, 33) for i in range(8)]]; [B.box(k * 24.6, -14 + z * .8, z * .92 + .4, 1.2, 1, 3, B.mat('#b8863c', .8), .3) for k in (-1, 1) for z in (5, 11, 17, 23, 29)]
        q = [(-w / 2, 0), (w / 2, 0), (w / 2, d), (-w / 2, d)]; o = B.box(0, -14 + d * .4, d * .46, w, 3, d * 1.18, B.mat('#93cf66', .9, bump=.5, bump_size=10, second='#84c25a'), 1.4, rot=(-(R - math.atan2(.92, .8)), 0, 0)); 
        T = lambda x, z, s: B.group(lambda: tree(0, 0, s), x, -17 + z * .8, z * .92 + 1)
        if v == 2: T(-17, 22, 1.); T(0, 28, .9); T(18, 21, 1.); T(-19, 5, .8); B.ball(9, -16.4 + 10 * .8, 10.6, 1, B.mat('#4ab0de', .12, coat=1), 11, 2, 5.4); B.ball(12, -19 + 10 * .8, 11.6, 1, B.mat('#ffffff', .4), 2.6, 1.4, 1.7); B.ball(14.4, -19 + 8, 13.2, 1.2, B.mat('#ffffff', .4))
        elif v == 1: T(0, 5, .66)
        else: T(-12, 11, 1.); T(11, 13, 1.)
        if v != 1: m = wood('#b8743a'); x = -5 if v == 2 else -1; B.box(x, -19, 7.4, 13, 4, 1.6, m, .5); B.box(x, -17, 11, 13, 1.4, 3, m, .5); [B.box(x + k * 5, -19, 4, 1.4, 3, 6, B.mat('#5a4030', .6), .3) for k in (-1, 1)]
        for i in range(3 if v == 1 else 7): r = random.Random(i + v); X = r.uniform(-w * .42, w * .42); z = r.uniform(1, d * .5); B.ball(X, -16.6 + z * .8, z * .92 + 1.6, .9, B.mat(('#ff8a6a', '#ffd23c', '#f49ac8')[i % 3], .6))
    return f
for v in range(3): pic(f'park~{v}')(park(v))
@pic('shop')
def shop():
    walls(46, 36, '#dcbcec'); parapet(46, 37, '#a884c4'); door(14, 10, 17); pane(-7, 14, 25, 15, '#fff2d2', glow=.15); awning(50, 34, '#7a48b0', '#fff6e0', 9); y = F - 3.4; B.flat([(-4.4, 4), (-1.6, 5.4), (1.6, 5.4), (4.4, 4), (3, 1), (3, -5), (-3, -5), (-3, 1)], 1.6, B.mat('#2f9ac4', .7), y=y, bevel=.5, x=-13, z=13.4); B.ball(-1, y, 10.4, 1, B.mat('#e0402e', .6), 5, 1, 1.4); B.ball(-1, y, 11.6, 1, B.mat('#e0402e', .6), 3, 1.4, 3.6); B.box(0, F + 5, 43.4, 14, 8, 11, B.mat('#ffd66a', .5), 1.2); B.ring(0, F + 5, 49, 3.8, .9, B.mat('#a8741a', .5), rot=(R, 0, 0)); B.star(0, F + .6, 43, 3.2, B.mat('#e0402e', .5), 1.4)
@pic('stall')
def stall():
    m = wood('#8a5a2a')
    for x in (-22, 22): [B.cyl(x, y, 19, 1.5, 38, m) for y in (F, F + 18)]
    B.box(0, F + 20, 21, 44, 1.6, 34, B.mat('#e8cf9c', .9, bump=.3), .4); B.box(0, F + 5, 3, 50, 20, 6, wood('#b87c40'), 1); [B.box(0, F - 5.2, 1.6 + i * 2.4, 50, 1, 1.6, wood('#c98a48'), .4) for i in range(2)]
    c = B.tint('col', '#c8702c', .8); w = B.mat('#fff6e0', .8); n = 9; s = 54 / n
    for i in range(n): q = c if i % 2 == 0 else w; x = -27 + (i + .5) * s; B.box(x * .92, F + 4, 43, s * .94, 19, 1.6, q, .5, rot=(.62, 0, 0)); B.cyl(x, F - 4, 36.4, s / 2, 1.6, q, rot=(R, 0, 0), bevel=.3)
@pic('communal house')
def communal():
    m = wood('#7a5028'); [B.cyl(x, y, 5, 1.6, 10, m) for x in (-15, -5, 5, 15) for y in (F + 1, 8)]; B.box(0, 0, 14.4, 40, D, 10, wood('#c08a48'), .8); [B.box(-18 + i * 4, F - .4, 14.4, .8, 1, 9, wood('#8a5a2a'), .2) for i in range(10)]; B.box(0, F - .6, 14, 8, 1.6, 9.6, B.mat('#4a2c12', .9), .6)
    t = B.mat('#d2a650', .95, bump=.9, bump_size=16); q = random.Random(2)
    for j in range(8):
        k = j / 8; W = 50 - 27 * k
        for i in range(int(W / 3)): n = int(W / 3); B.box(-W / 2 + (i + .5) * W / n, F - 3 + k * 13 + q.uniform(-.4, .4), 20.6 + k * 30, W / n + .4, 1.8, 6.4, t if (i + j) % 3 else B.mat('#b88a3c', .95, bump=.9, bump_size=16), .6, rot=(-.4, 0, 0))
    B.box(0, 3, 32, 30, 10, 26, t, 3); B.tube([(-13, 0, 52), (13, 0, 52)], 1.8, wood('#8a5426')); r = B.mat('#b8402a', .7); B.tube([(-16 + i * 4, F + 1.4 + (i % 2) * 1.6, 32 + (i % 2) * 4) for i in range(9)], .9, r, smooth=False)
    for k in range(4): B.tube([(-4.4, F - 6 + k * 1.4, 1.6 + k * 2.4), (4.4, F - 6 + k * 1.4, 1.6 + k * 2.4)], .9, wood('#a8703a'))
def stilt(v):
    def f():
        m = wood('#7a5028'); [B.cyl(x, y, 9, 1.6, 18, m) for x in (-21, -7 if not v else 21, 7 if not v else -21, 21) for y in (F + 1, 9)]; [B.box(0, 0, 19, 47, D + 4, 2.4, wood('#a8703a'), .7), B.box(0, 2, 25, 44, D - 4, 11, wood('#cc9450'), .8)]; [B.box(x, F + 3.4, 25.4, 7, 1.4, 6.6, B.mat('#4a2c12', .9), .5) for x in (-14, -1)]; B.box(12, F + 3.4, 24.6, 8, 1.4, 9, B.mat('#4a2c12', .9), .5); thatch(56, 28.6, 16, .62)
        for k in (-1, 1): B.tube([(14.5 + k * 2.8, F - 1, 18.6), (18 + k * 2.8, F - 8, .6)], .9, wood('#b87c40'))
        for i in range(5): t = (i + .7) / 5.4; B.tube([(14.5 + 3.5 * t - 2.8, F - 1 - 7 * t, 18.6 - 18 * t), (14.5 + 3.5 * t + 2.8, F - 1 - 7 * t, 18.6 - 18 * t)], .8, wood('#b87c40'))
        if v:
            d = B.mat('#565064', .6, bump=.2); y = F - 3; [B.cyl(x, y + q, 3, 1.4, 6, d) for x, q in ((-15, -2), (-12, 3), (-6, -2), (-3, 3))]; B.ball(-9, y, 8.6, 1, d, 9, 5, 5.4); B.ball(-19, y - 1, 9.4, 1, d, 4.4, 3.8, 4.2); B.ball(-21.6, y - 2, 7.6, 1, B.mat('#8a8298', .6), 2.6, 2.6, 2.2); B.tube([(-24.6, y, 14.4), (-22.6, y - 1, 11.6), (-19, y - 1, 11.4), (-15.6, y - 1, 11.8), (-13.8, y, 14.6)], [.5, 1.3, 1.5, 1.3, .5], cream()); B.ball(-20.8, y - 4.4, 10.4, .8, B.mat('#ffffff', .3)); B.ball(-21, y - 5, 10.4, .45, B.mat('#1a1210', .3)); B.tube([(-.4, y, 10), (1.4, y, 6)], .6, d)
            w = B.mat('#ffffff', .6); hx = 7; B.ball(hx, y - 2, 4.8, 1, w, 5, 3.6, 4); B.flat([(-3, 0), (-7, 6), (0, 3.6)], 2.4, w, y=y - 2, bevel=.6, x=hx, z=5); B.ball(hx + 4, y - 2.4, 9.4, 2.7, w); B.ball(hx + 4, y - 2.4, 12.4, 1, B.mat('#e8382a', .5), 1.9, .8, 1.2); B.lathe([(1.1, 0), (0, 3)], B.mat('#f29a1e', .5), hx + 6.2, y - 2.4, 9.2, rot=(0, R, 0), curve=False); B.ball(hx + 5, y - 4.8, 10, .5, B.mat('#1a1210', .3)); [B.tube([(hx + k, y - 2, 1.6), (hx + k, y - 2.4, 0)], .5, B.mat('#f29a1e', .5)) for k in (-1.4, 1.4)]
    return f
pic('stilt house~0')(stilt(0)); pic('stilt house~1')(stilt(1))
@pic("weavers house")
def weaver():
    B.box(-12, 0, 13.6, 24, D - 4, 27, clay('#dcb074'), 1); door(-13, 9, 16, y=F + 2); thatch(32, 25, 19, .5, -12); m = wood('#8a5a2a'); y = F - 2
    for x in (1, 24.6): B.box(x, y, 15.6, 2.4, 3, 31, m, .7); B.box(x, y + 2, 1, 3, 12, 2.4, m, .7)
    for z in (30, 4.4): B.cyl(12.8, y, z, 1.6, 25, wood('#b87c40'), rot=(0, R, 0))
    [B.tube([(4 + i * 1.8, y - 1, 29), (4 + i * 1.8, y - 1, 5)], .28, cream()) for i in range(11)]
    for i, c in enumerate(('#b83248', '#ffd66a', '#2e3f78', '#f4f0e6', '#b83248', '#2f9a58')): B.box(12.8, y - 1.4, 7.4 + i * 2.4, 19.6, 1.4, 2.3, B.mat(c, .85, bump=.4, bump_size=20), .3)
    B.box(16, y - 2.4, 23.6, 6.6, 1.6, 2, wood('#6a3a14'), .8); villager(2, y - 8, 0, .98, trim='#ffd66a', woman=True, arm={1: (9, -3, 12), -1: (-5.6, -2, 4)})
@pic('gong yard')
def gongs():
    B.lathe([(0, 0), (30, 0), (30.6, 1), (29.6, 1.8), (0, 1.8)], clay('#ecd09a')).scale = (1, .62, 1); m = wood('#8a5426')
    for x in (-23, 23): B.cyl(x, 0, 20, 1.7, 40, m); B.box(x, 0, 2.4, 5, 8, 2.6, m, .8)
    B.box(0, 0, 40, 54, 4.4, 4, B.mat('#b8402a', .5, coat=.2), 1.2); [B.ball(k * 27, 0, 40.4, 2.8, gold()) for k in (-1, 1)]
    for k in (-1, 1): villager(k * 17, -8, 1.6, 1.04, *((('#2e3f78', '#e8574a'), ('#7a2430', '#ffd66a'))[k > 0]), arm={k: (k * 5.6, -2, 4), -k: (-k * 7, -2, 13.4)})
for r in (6, 7.4): 
    pic(f'gong~{"b" if r > 7 else "s"}', (-10, -10, 10, 14), 5., 6)(lambda r=r: (gong(0, 0, 0, r), [B.tube([(k * 3, 1, 11), (k * 3, 0, r * .8)], .4, wood('#5a3a18')) for k in (-1, 1)]))
@pic('farmhouse')
def farm():
    walls(38, 24, '#e8c88c'); door(-6, 9, 15); pane(9, 14, 8, 8); roof(47, 24, 17, '#c8603e'); h = B.mat('#f2ce58', .95, bump=1., bump_size=12); B.ball(21, F - 5, 5, 1, h, 7.4, 6, 6.6); B.ball(17, F - 8, 2.6, 1, h, 4, 4, 3.4); B.tube([(28, F - 7, 0), (24, F - 6, 18)], .8, wood()); [B.tube([(24 + d, F - 6, 17 + abs(d) * .3), (23.4 + d, F - 6, 23)], .5, B.mat('#8a909c', .4, metal=.6)) for d in (-2.2, 0, 2.2)]
@pic('tree house')
def treehouse():
    m = wood('#7e5226'); B.cyl(0, 4, 12, 4.6, 26, m, r2=3.6); B.lathe([(8, 0), (5, 3), (4.4, 6)], m, 0, 4); [B.tube([(0, 4, 13), (k * 9, 4, 22), (k * 15, 4, 30)], [2.6, 2.2, 1.6], m) for k in (-1, 1)]; l = lambda c: B.mat(c, .8, bump=.8, bump_size=8)
    for x, y, z, r, c in ((-17, 6, 33, 10, '#4c9a3e'), (17, 6, 33, 10, '#54a344'), (0, 9, 43, 12, '#4c9a3e'), (-10, 5, 43, 8, '#62b04e'), (10, 5, 43, 8, '#59aa48'), (-20, 1, 29, 5.6, '#74bc58'), (20, 1, 29, 5.6, '#6cb652')): B.ball(x, y, z, r, l(c), 1, .8, .86)
    B.box(0, -4, 17.4, 28, 20, 2, wood(), .7); B.box(0, -3, 25.4, 22, 14, 14, wood('#d29650'), .8); [B.box(-9 + i * 3.6, -10.2, 25.4, .7, .6, 13, wood('#a06a34'), .1) for i in range(6)]
    B.flat([(-15.4, 0), (0, 12), (15.4, 0), (13, -1.6), (0, 8.8), (-13, -1.6)], 18, B.mat('#c05a34', .7, bump=.2), y=-3, bevel=.6, z=31.6); B.flat([(-11, 0), (0, 9), (11, 0)], 12, wood('#d29650'), y=-3, bevel=.4, z=31); pane(-4.6, 25.4, 6, 6, '#ffe48a', y=-10, glow=.4); door(5.6, 6, 10, '#5a3414', y=-10); P_ = B.group(lambda: None)
    [B.tube([(8 + k * 2.8, -14, 17.4), (12 + k * 2.8, -18, .4)], .8, wood('#c08a48')) for k in (-1, 1)]; [B.tube([(5.6 + 4 * t, -14 - 4 * t, 17.4 - 17 * t), (10.8 + 4 * t, -14 - 4 * t, 17.4 - 17 * t)], .7, wood('#c08a48')) for t in (.12, .3, .48, .66, .84)]

# ---------------------------------------------------------------- goods of the stalls, foot at (0, 0)
SM = (-9, -4, 9, 14)
@pic('baskets', SM, 6., 14, outline=.5)
def g_basket(): m = B.mat('#d49a48', .8, bump=.9, bump_size=40, stripes=('#a8702c', .5, 'Z')); B.lathe([(0, 0), (3.6, 0), (4.8, 5), (4.4, 5.2), (3.4, .8), (0, .8)], m); B.ring(0, 0, 5, 4.8, .7, B.mat('#e8b868', .7)); B.tube([(-4.4, 0, 5), (-3, 0, 8.6), (0, 0, 10), (3, 0, 8.6), (4.4, 0, 5)], .6, m)
pic('gongs', SM, 6., 8, outline=.5)(lambda: gong(0, 0, 4.6, 4.5))
@pic('flutes', SM, 6., 8, outline=.5)
def g_flute(): B.group(lambda: (B.cyl(0, 0, 0, 1.5, 13, B.mat('#b8cc52', .35, coat=.5), rot=(0, R, 0), bevel=.4), [B.ball(-1.6 + k * 2.2, -1.4, 0, .55, B.mat('#3a4410', .8)) for k in range(4)], [B.ring(x, 0, 0, 1.5, .4, B.mat('#d8402e', .5), rot=(0, R, 0)) for x in (-5, -3.4)]), 0, 0, 5, 1, rot=(0, -.7, 0))
@pic('scarves', SM, 6., 14, outline=.5)
def g_scarf(): c = lambda q: B.mat(q, .85, bump=.4, bump_size=24); B.box(0, 0, 4.6, 7.4, 3.6, 8.8, c('#c23a50'), .9); B.box(0, 0, 6.4, 7.6, 3.8, 1.3, c('#ffd66a'), .3); B.box(0, 0, 3.6, 7.6, 3.8, 1.1, c('#f4f0e6'), .3); [B.box(-3 + i * 1.5, -1, .4, .6, .6, 1.4, c('#ffd66a'), .1) for i in range(5)]
def jar(good, level):
    def f():
        z = 23 * level
        if level:
            m = {'honey': B.mat('#f0a01e', .12, coat=1, glow=.25), 'tea': B.mat('#5c8a38', .9, bump=1., bump_size=14, second='#35581e'), 'rice': B.mat('#fff4d6', .8, bump=1., bump_size=18, second='#e8d29a')}[good]; B.lathe([(0, .8), (11, .8), (12.6, 3), (12.6, z), (11.6, z + 1.2), (0, z + (1.2 if good == 'honey' else 2.6))], m)
            if level < .5: B.tube([(5, -2, 6), (10, 2, 19)], 1.3, wood('#8a5424')); B.ball(4.6, -3, 6.4, 2.6, wood('#a8703a'))
        gl = B.mat('#dff0f6', .08, glass=.92, coat=1); B.lathe([(0, 0), (12, 0), (14, 2.4), (14, 22), (12, 25.6), (11, 26), (11, 27)], gl); B.ring(0, 0, 1.4, 13, .9, B.mat('#a8ccd8', .2, coat=1)); B.cyl(0, 0, 28, 12.6, 4, wood('#b87c40'), bevel=1); B.ring(0, 0, 26.6, 12.4, .8, gold())
    return f
for g in ('honey', 'tea', 'rice'):
    for n, l in (('few', .3), ('many', .9)): pic(f'jar~{g}{n}', (-18, -4, 18, 34), 4.5, 12)(jar(g, l))
pic('jar~empty', (-18, -4, 18, 34), 4.5, 12)(jar('honey', 0))

# ---------------------------------------------------------------- what stands at a crossing, and what fills the blocks between the streets
MK = (-22, -5, 22, 36)
@pic('fountain', MK, 4.5, 18)
def fountain(): s = B.mat('#cfc6b4', .7, bump=.3); B.lathe([(0, 0), (12.6, 0), (13.4, 1), (13.4, 5.6), (12, 6), (11, 5), (11, 3), (0, 3)], s, curve=False); B.lathe([(0, 0), (11.2, 0)], B.mat('#4ab4de', .1, coat=1), 0, 0, 4.4, curve=False); B.lathe([(3, 0), (2, 5), (1.8, 10), (6.4, 12), (6.8, 13.4), (0, 12.8)], s, 0, 0, 3); B.lathe([(0, 0), (5.8, 0)], B.mat('#7ad0ee', .1, coat=1), 0, 0, 16.2, curve=False); B.ball(0, 0, 17.6, 2, s)
@pic('palm tree', MK, 4.5, 14)
def palm():
    n = 8
    for i in range(n): t = i / (n - 1); B.cyl(2.6 * sin(t * PI * .7), 0, 1 + t * 18, 2.1 - t * .8, 2.8, wood('#a8713f' if i % 2 else '#8a5a30'), r2=2.4 - t * .8, bevel=.3)
    top = (2, 0, 20)
    for i in range(9): a = i * 2 * PI / 9 + .2; r = 13.6; B.tube([top, (2 + cos(a) * r * .55, sin(a) * r * .5, 25), (2 + cos(a) * r, sin(a) * r * .9, 16.4)], [.5, 2., .3], B.mat('#4faa4c' if i % 2 else '#3e8a3e', .55, coat=.2))
    [B.ball(2 + x, -2, 18.8, 1.7, B.mat('#7a4a1c', .5, coat=.3)) for x in (-2.2, .6, 3)]
@pic('bus stop', MK, 4.5, 12)
def bus():
    g = B.mat('#7a8492', .35, metal=.6); B.cyl(-10, -4, 13, 1, 26, g); B.box(-10, -5, 23.6, 14, 1.8, 11, B.mat('#2f78c4', .4, coat=.4), 1.4); [B.cyl(x, y, 10, .9, 20, g) for x in (-3, 13) for y in (-2, 6)]; B.box(5, 6, 11, 16, .8, 14, B.mat('#a8dcf0', .1, coat=1), .4); B.box(5, 2, 20.6, 20, 13, 2.6, B.mat('#e0483a', .4, coat=.4), 1); B.box(5, 2, 6, 12, 4, 1.6, wood('#c08a48'), .5); [B.box(5 + k * 4.4, 2, 3, 1.2, 3, 6, g, .3) for k in (-1, 1)]
@pic('statue', MK, 4.5, 12)
def statue(): s = B.mat('#d4cfc4', .6, bump=.25); d = B.mat('#aaa498', .7, bump=.3); B.box(0, 0, 4, 17, 12, 8, d, 1.2); B.box(0, 0, 8.6, 14, 10, 2, s, .6); B.lathe([(0, 0), (4.4, 0), (3.6, 6), (4, 10), (2, 12), (0, 12)], s, 0, 0, 9.4); B.ball(0, 0, 23.6, 3.7, s); B.ball(0, .6, 24.4, 3.8, d); B.tube([(-3.4, 0, 19), (-6.4, -1, 15), (-5.6, -2, 12)], 1.4, s); B.tube([(3.4, 0, 19), (7, -.6, 21), (9, -.6, 25)], 1.4, s); B.star(9.4, -.6, 29, 5, gold(), 2, .48)
@pic('well', MK, 4.5, 16)
def well():
    q = random.Random(4); s = lambda: clay(q.choice(('#c4b89c', '#b0a48c', '#d2c6aa')), .4); n = 12
    for j in range(3): [B.box(cos(a) * 9.6, sin(a) * 8, 1.6 + j * 3, 5.2, 4, 2.9, s(), .8, rot=(0, 0, a + R)) for a in ((i + (j % 2) / 2) * 2 * PI / n for i in range(n))]
    B.lathe([(0, 0), (8, 0)], B.mat('#2c3c44', .4), 0, 0, 7, curve=False); [B.cyl(k * 9.4, 0, 14, 1.1, 20, wood('#8a5426')) for k in (-1, 1)]; B.cyl(0, 0, 19, .9, 20, wood('#a8703a'), rot=(0, R, 0)); B.tube([(0, 0, 19), (0, 0, 14)], .4, cream()); B.lathe([(0, 0), (2.4, 0), (3, 4.4), (2.6, 4.4), (0, 3.6)], wood('#a8703a'), 0, 0, 9.6, curve=False)
    r = B.mat('#d0603e', .7, bump=.2); [B.box(0, k * 4.4, 25.4, 28, 11, 1.8, r, .7, rot=(k * -.72, 0, 0)) for k in (-1, 1)]
@pic('tent', MK, 4.5, 14)
def tent():
    n = 10; a, b = B.mat('#ee7a3e', .8, bump=.15), B.mat('#fff2d6', .8, bump=.15)
    for i in range(n): t = i * 2 * PI / n; B.flat([(-4.9, 0), (4.9, 0), (.2, 27), (-.2, 27)], .9, a if i % 2 else b, bevel=.3, x=sin(t) * 14.6, y=-cos(t) * 14.6 * .8, rot=(-.5 if 0 else -math.atan2(14.6, 25) * 1., 0, t))
    B.flat([(-4, 0), (0, 14), (4, 0)], .8, B.mat('#4a2a14', .9), y=-12.6, bevel=.2, rot=(-.5, 0, 0)); B.tube([(0, 0, 22), (0, 0, 31)], .7, wood()); B.flat([(0, 4), (7, 2), (0, 0)], .8, B.mat('#2f78c4', .6), bevel=.2, z=27)
@pic('waterwheel', MK, 4.5, 14)
def wheelstand(): B.lathe([(0, 0), (16, 0), (15, 1), (0, .8)], B.mat('#4ab4de', .1, coat=1)).scale = (1, .55, 1); m = wood('#7a4a20'); [B.tube([(k * 6.6, y, 0), (0, y, 15)], 1.3, m) for k in (-1, 1) for y in (3.6,)]
@pic('wheel', (-18, -18, 18, 18), 4.5, 2)
def wheel():
    m, d = wood('#b87c40'), wood('#7a4a20'); [B.ring(0, y, 0, 11, 1.1, d, rot=(R, 0, 0)) for y in (-2.6, 2.6)]
    for i in range(8): a = i * PI / 4; B.box(0, 0, 0, 22, 1.6, 1.5, m, .4, rot=(0, a, 0)) if i < 4 else None; B.box(cos(a) * 11.6, 0, sin(a) * 11.6, 5, 7, 2.2, wood('#a06a34'), .6, rot=(0, -a, 0))
    B.cyl(0, 0, 0, 2.4, 8, gold(), rot=(R, 0, 0))
@pic('wooden statue', MK, 4.5, 12)
def totem():
    m = wood('#a86c36'); d = B.mat('#4a2a0c', .9); B.cyl(0, 0, 1.4, 8.4, 3, wood('#7a4a20'), bevel=.8); B.cyl(0, 0, 12, 6, 20, m, bevel=1.4); B.ball(0, 0, 23.6, 6.4, m, 1, .9, .9); [B.ball(k * 2.5, -5.2, 24.4, 1.3, cream()) for k in (-1, 1)]; [B.ball(k * 2.5, -6.2, 24.4, .7, d) for k in (-1, 1)]; B.lathe([(1.4, 0), (0, 3)], m, 0, -5, 21.6, rot=(.5, 0, 0)); B.tube([(-2.4, -5.4, 20.6), (0, -6, 19.8), (2.4, -5.4, 20.6)], .6, d)
    B.tube([(-5.8, -1, 17), (-3, -6.4, 12), (0, -7, 11), (3, -6.4, 12), (5.8, -1, 17)], 1.3, wood('#c08a48')); [B.lathe([(6.2, z), (6.5, z + .8), (6.2, z + 1.6)], B.mat(c, .7), curve=False) for z, c in ((4, '#b8402a'), (7, '#ffd66a'))]; [B.tube([(k * 3, 0, 28), (k * 5.6, 0, 32)], [1.4, .6], wood('#c08a48')) for k in (-1, 1)]
@pic('big drum', MK, 4.5, 16)
def bigdrum():
    m = wood('#7a4a20'); [B.tube([(k * 12, y, 0), (k * 8, y, 9)], 1.2, m) for k in (-1, 1) for y in (-5, 5)]; B.lathe([(9.6, 0), (12.6, 5), (13, 9), (12.6, 13), (10.6, 18)], B.mat('#cc4a34', .4, coat=.5), 0, 0, 6); B.lathe([(0, 0), (10.4, 0), (11, -1.4)], B.mat('#fbeed2', .6), 0, 0, 24.4); B.ring(0, 0, 23.6, 11, 1.1, gold()); B.ring(0, 0, 7, 10.4, 1, gold()); [B.ball(cos(a) * 11.8, sin(a) * 11.8, 21.4, .8, gold()) for a in (i * PI / 6 for i in range(12))]; B.tube([(cos(a) * 13, sin(a) * 13, 11 + (i % 2) * 7) for i, a in enumerate(PI + j * PI / 8 for j in range(9))], .6, B.mat('#ffd66a', .5), smooth=False)
DC = (-26, -5, 26, 30)
def hut(c, dome, w, h):
    def f(): walls(w, h, c, 1.4); [pane(k * w * .31, h * .56, 4, 4.6, '#7ab4c8') for k in (-1, 1)]; door(0, 6, 9); (B.lathe([(w * .28, 0), (w * .3, 2), (w * .22, 6), (0, 9.4)], B.mat(dome, .4, coat=.4), 0, 0, h), B.ball(0, 0, h + 10, 1.1, gold())) if dome else teeth(w, h, c)
    return f
for i, a in enumerate((('#e6b67a', None, 36, 14), ('#dca86a', '#d98a52', 38, 15), ('#eec48e', '#4fa8b4', 34, 17))): pic(f'hut~{i}', DC, 4., 16)(hut(*a))
@pic('oasis', DC, 4., 26)
def oasis(): B.lathe([(0, 0), (21, 0), (21.4, .6), (18, 1.2), (0, 1.2)], B.mat('#9ccc66', .9, bump=.4)).scale = (1, .62, 1); B.lathe([(0, 0), (10, 0)], B.mat('#4ab4de', .1, coat=1), 3, -2, 1.5, curve=False).scale = (1, .6, 1); B.group(palm, -12, 3, 1, .62); B.group(palm, 15, 4, 1, .54); bush(4, 6, 1, .7); [B.ball(x, y, 2, .9, B.mat(c, .6)) for x, y, c in ((-6, -7, '#ff8a6a'), (12, -7, '#ffd23c'), (-15, -4, '#f49ac8'))]
@pic('rugs', DC, 4., 12)
def rugs():
    m = wood('#7a4a20'); [B.cyl(x, 0, 10, .9, 20, m) for x in (-22, 0, 22)]; B.cyl(0, 0, 19.6, .8, 46, m, rot=(0, R, 0))
    for d, a, b in ((-11, '#c0483a', '#ffd66a'), (11, '#2f7a94', '#fff0cc')): c = lambda q: B.mat(q, .95, bump=.5, bump_size=30); B.box(d, -1, 11.6, 18, 1.6, 15, c(a), .5); [B.box(d, -1.8, z, 15, .8, 1.5, c(b), .2) for z in (16.6, 6.6)]; B.box(d, -1.8, 11.6, 5, .8, 5, c(b), .3, rot=(0, PI / 4, 0)); [B.box(d - 8 + i * 2, -1, 3.4, .5, .5, 1.6, c(b), .1) for i in range(9)]
@pic('pots', DC, 4., 16)
def pots():
    for x, y, s, c in ((-13, -2, 1., '#c8683a'), (-1, 2, 1.36, '#b8562e'), (11, -2, .9, '#dc944e')): B.group(lambda c=c: (B.lathe([(0, 0), (3, 0), (5.6, 5), (4.6, 9.6), (2.6, 11.6), (3.8, 13.2), (3, 13.2), (2, 11.6)], B.mat(c, .5, bump=.15, coat=.2)), B.lathe([(5.7, 5), (5.5, 6.8)], B.mat('#fff0cc', .7), curve=False)), x, y, 0, s)

@pic('post', (-9, -4, 9, 24), 5., 12)
def post_(): B.box(0, 0, 8, 10, 8, 16, clay('#c98a4a'), 1.2); B.box(0, 0, 16.4, 12, 10, 2.6, clay('#d8a468'), .9); B.ball(0, 0, 19, 2.2, gold())

# ---------------------------------------------------------------- the camels: the head is a picture of its own (it nods), the rider too
def beast(view, pose):
    def f():
        c, d, cl = B.tint('coat', '#d9a05a', .8, bump=.25, bump_size=14), B.tint('dark', '#a87236', .8), B.tint('cloth', '#d8402e', .8, bump=.2, bump_size=20); w = B.mat('#f8e8bc', .85, bump=.2, bump_size=20); g = gold(); st = {'w1': 1, 'w2': -1}.get(pose, 0); kn = pose == 'kneel'; z = -7 if kn else 0
        if view == 's':
            for x, y, ph, m in ((-8.4, 3.4, st, d), (7.4, 3.4, -st, d), (-10, -3.4, -st, c), (6.4, -3.4, st, c)):
                if kn: B.tube([(x, y, 8), (x + 4.4, y * 1.2, 4), (x - 2, y * 1.3, 1.8)], [2.6, 2.2, 1.8], m); continue
                k = ph * 5; B.tube([(x, y, 15), (x + k * .5, y, 7), (x + k, y, 1.4)], [2.6, 1.8, 1.5], m); B.ball(x + k + .7, y, 1, 1, m, 2.5, 1.9, 1.3); B.ball(x + k * .5, y, 7.2, 2, m)
            B.ball(-2, 0, 19.6 + z, 1, c, 14.4, 7, 7.6); B.ball(-3, 0, 26.6 + z, 1, c, 7.4, 5, 6.6); B.tube([(8, 0, 19 + z), (15, 0, 20 + z), (16.6, 0, 27 + z), (18, 0, 35 + z + (-2 if kn else 0))], [5, 4, 3.2, 3.2], c); B.tube([(-15, 0, 22 + z), (-18, -1, 16 + z), (-17.4, -1, 11 + z)], [1.2, .9, .8], d); B.ball(-17.4, -1, 10.4 + z, 1.7, d)
            for r, h, m, q in ((8.6, 6.6, w, 0), (9.2, 2.2, cl, -3.4)): B.box(-3, 0, 25 + z + q, 14.4 + (q and 1.6), 13 + (q and 1.8), 9.4 if not q else 2.8, m, 2 if not q else .8)
            [B.ball(-10 + i * 3.5, -7.6, 19.6 + z, .9, g) for i in range(5)]; B.box(-3, 0, 30.4 + z, 9, 8, 2, B.mat('#8a4a24', .6), .9); B.lathe([(3.5, -1), (3.7, 0), (3.5, 1)], cl, 16.6, 0, 26.6 + z, curve=False)
        elif view == 'f':
            for k in (-1, 1): q = st * k; B.tube([(k * 5, 5, 14), (k * 5, 5, 2)], [2, 1.6], d); B.tube([(k * 5, -3, 13), (k * 5, -3 - q * 2, 1.4 + max(0, q) * 2.4)], [2.4, 1.7], c); B.ball(k * 5, -4 - q * 2, 1 + max(0, q) * 2.4, 1, c, 2.3, 2.6, 1.4)
            B.ball(0, 4, 24, 1, d, 6.6, 6, 7.4); B.ball(0, 0, 16.4, 1, c, 9.4, 9, 8.6); B.box(0, 2, 20.6, 20, 15, 5.4, w, 2.4); B.box(0, 2, 17.4, 20.8, 15.6, 2.4, cl, .8); [B.ball(-8 + i * 4, -6.2, 15.6, .9, g) for i in range(5)]; B.tube([(0, -7, 13), (0, -10, 18), (0, -10, 23)], [5, 3.8, 3.4], c); B.ring(0, -10, 18, 3.7, 1, cl)
        else:
            for k in (-1, 1): q = st * k; B.tube([(k * 5.4, -2, 13), (k * 5.4, -3 - q * 2, 1.4 + max(0, q) * 2.4)], [2.6, 1.8], c); B.ball(k * 5.4, -3.4 - q * 2, 1 + max(0, q) * 2.4, 1, c, 2.3, 2.4, 1.4)
            B.tube([(0, 9, 22), (0, 10, 36), (0, 10, 49)], [4, 3.6, 3.4], c); B.ball(0, 2, 24, 1, c, 7, 6, 6.4); B.ball(0, 0, 15.6, 1, c, 10.4, 9, 9.4); B.box(0, 2, 23.4, 17.6, 14, 6, w, 2.6); B.box(0, 2, 21, 19, 15, 2.6, cl, .9); [B.ball(-7.4 + i * 3.7, -6, 19.4, .9, g) for i in range(5)]; B.tube([(0, -8.6, 17), (1, -11, 11), (0, -10.6, 6)], [1.2, 1, .8], d); B.ball(0, -10.6, 4.8, 1.8, d, .9, .9, 1.4)
    return f
for v, box in (('s', (-24, -4, 26, 40)), ('f', (-15, -4, 15, 36)), ('b', (-15, -4, 15, 54))):
    for p in ('stand', 'w1', 'w2') + (('kneel',) if v == 's' else ()): pic(f'camel~{v}{p}', box, 4., 10)(beast(v, p))
def head(view, shut):
    """The middle of the head at (0, 0), as (hx, hy) of the game."""
    def f():
        c, d = B.tint('coat', '#d9a05a', .8, bump=.25, bump_size=14), B.tint('dark', '#a87236', .8); m = B.mat('#efcf9c', .7, soft=.1); k0 = B.mat('#2a1808', .2, coat=1); w = B.mat('#ffffff', .3, coat=1)
        if view == 's':
            B.ball(0, 0, 0, 1, c, 6.4, 4.4, 5); B.ball(5.4, 0, -1.4, 1, m, 4.6, 3.8, 3.5); [B.ball(-4, k * 3.6, 4.6, 1, d, 1.5, 1.1, 3, rot=(k * .3, -.5, 0)) for k in (-1, 1)]; B.ball(-1.4, 0, 4.4, 1, d, 3, 2.6, 1.8); B.ball(8.4, -2.4, -.4, .7, d); B.tube([(5, -3.5, -2.8), (7, -3.5, -3.6), (9, -2.2, -3.1)], .45, d)
            if shut: B.tube([(-.6, -4, 1.6), (1, -4.3, 1.1), (2.4, -4, 1.6)], .5, k0)
            else: B.ball(1, -3.4, 1.7, 1, w, 2.1, 1.3, 2.3); B.ball(1.5, -4.5, 1.6, 1, k0, 1.1, .6, 1.4); B.ball(1.9, -5, 2.2, .4, w)
        elif view == 'f':
            for k in (-1, 1): B.ball(k * 7, 1, 4.2, 1, c, 3.3, 1.4, 1.9, rot=(0, k * -.4, 0)); B.ball(k * 7, .2, 4.2, 1, d, 2, 1, 1.1, rot=(0, k * -.4, 0))
            B.ball(0, 0, 1, 1, c, 6.2, 5.4, 6.6); B.ball(0, -3.4, -3.4, 1, m, 5, 4.4, 3.7); B.ball(0, 0, 7, 1, d, 3, 2.4, 2); [B.ball(k * 1.5, -7.4, -2.4, .65, d) for k in (-1, 1)]; B.tube([(-2.4, -7, -4.6), (0, -7.5, -5.4), (2.4, -7, -4.6)], .45, d)
            for k in (-1, 1):
                if shut: B.tube([(k * 2.8 - 1.4, -5, 2.6), (k * 2.8, -5.4, 2.1), (k * 2.8 + 1.4, -5, 2.6)], .5, k0)
                else: B.ball(k * 2.8, -4.4, 2.5, 1, w, 1.9, 1.2, 2.2); B.ball(k * 2.7, -5.4, 2.3, 1, k0, 1., .6, 1.35); B.ball(k * 2.7 + .4, -5.9, 2.9, .38, w)
        else: [(B.ball(k * 7.4, 0, 2, 1, c, 3.7, 1.4, 2.1, rot=(0, k * -.5, 0)), B.ball(k * 7.4, -.8, 2, 1, d, 2.2, 1, 1.1, rot=(0, k * -.5, 0))) for k in (-1, 1)]; B.ball(0, 0, 0, 6.3, c); B.ball(0, -.6, 5, 1, d, 3, 2.6, 2.1)
    return f
for v in 'sfb':
    for q in ((0, 1) if v != 'b' else (0,)): pic(f'head~{v}{"shut" if q else ""}', (-13, -11, 13, 12), 5.6, 6, outline=.6)(head(v, q))
def rider(i, how):
    def f():
        sk = B.mat(('#efbc92', '#d6986a', '#f0c4a0', '#b87850')[i], .55, soft=.12, glow=(.34, .26, .04, .16)[i]); sh = B.mat(('#d8402e', '#2f78c4', '#2f9a58', '#7a48b0')[i], .75, bump=.15); hair = B.mat(('#3a2412', '#1e1a18', '#7a3e18', '#26201c')[i], .5, coat=.2); k0 = B.mat('#2a1808', .25, coat=1)
        def go():
            B.lathe([(0, -9), (5.6, -9), (5.6, -4), (4, .4), (0, 1)], sh); [B.tube([(k * 4.4, 0, -1), (k * 6.4, -1.6, -4), (k * 4.4, -4, -6)], 1.5, sh) for k in (-1, 1)]; [B.ball(k * 4, -4.4, -6.4, 1.5, sk) for k in (-1, 1)]; B.ball(0, 0, 5, 1, sk, 5.1, 4.8, 5.4)
            if i == 0: s = B.mat('#f2d48a', .85, bump=.7, bump_size=30); B.ball(0, .8, 6, 5.1, hair); B.lathe([(0, 0), (5, 0), (9.4, -.6), (9.4, .2), (5.4, 1.2), (5, 4), (3.4, 6), (0, 6.4)], s, 0, 0, 7.6); B.lathe([(5.3, 1.2), (5.3, 2.8)], B.mat('#c85a2c', .7), 0, 0, 7.6, curve=False)
            elif i == 1: B.ball(0, 1, 5.4, 5.1, hair); q = B.mat('#ffd23c', .6); B.lathe([(5.5, 0), (5.3, 2.4), (3.4, 5), (0, 5.8)], q, 0, 0, 6.8); B.ball(0, -5, 7, 1, B.mat('#e8a820', .6), 4.4, 4, .8); B.ball(0, 0, 12.6, .9, q)
            elif i == 2: B.ball(0, 1.2, 6.4, 5.6, hair); B.ball(0, 1, 13, 3, hair); B.ring(0, 1, 11, 1.8, .7, B.mat('#f49ac8', .6)); [B.ball(k * 4.6, -1, 6, 1, hair, 1.4, 2.4, 3) for k in (-1, 1)]
            else: q = B.mat('#f4f4fa', .85, bump=.2, bump_size=20); B.ball(0, 1.2, 6, 1, q, 6.1, 5.4, 6.2); [B.ball(k * 5.2, 0, 1.6, 1, q, 1.9, 3, 5.4) for k in (-1, 1)]; B.box(0, 3, 0, 9, 3, 9, q, 1.4); B.lathe([(6, 0), (6.2, 1), (6, 2)], B.mat('#7a48b0', .7), 0, .8, 7.6, curve=False)
            for k in (-1, 1):
                if how == 'shut': B.tube([(k * 1.9 - .9, -4.7, 5), (k * 1.9, -5, 4.6), (k * 1.9 + .9, -4.7, 5)], .35, k0)
                else: B.ball(k * 1.9, -4.5, 5, 1, k0, .95, .5, 1.25); B.ball(k * 1.9 + .3, -5, 5.5, .32, B.mat('#ffffff', .3))
                B.ball(k * 3.4, -3.8, 2.8, 1, B.mat('#f0907a', .7), 1, .4, .6)
            if how == 'shock': B.ball(0, -4.4, 2, 1, B.mat('#7a2a18', .6), 1.2, .5, 1.6)
            else: B.tube([(-1.6, -4.5, 2.7), (0, -4.8, 1.9), (1.6, -4.5, 2.7)], .35, B.mat('#8a3a20', .6))
        B.group(go, rot=(0, 0, PI if how == 'back' else 0))
    return f
for i in range(4):
    for h in ('front', 'back', 'shut', 'shock'): pic(f'rider{i}~{h}', (-13, -13, 13, 20), 6., 8, outline=.6)(rider(i, h))
for i, (a, b, w) in enumerate((('#2e3f78', '#e8574a', False), ('#2e3f78', '#ffd66a', False), ('#7a2430', '#ffd66a', True), ('#2e3f78', '#ffd66a', True))): pic(f'villager~{i}', (-11, -3, 11, 24), 6., 8, outline=.6)(lambda a=a, b=b, w=w: villager(0, 0, 0, 1, a, b, w))

def bed(col):
    def f():
        bush(0, 0, -.6, .92, '#62a84c'); bush(-4.6, .6, -1.2, .62, '#74b85a'); bush(4.8, .6, -1.2, .66, '#58a046'); m, y = B.mat(col, .5, coat=.2, glow=.12), B.mat('#fff0b0', .5)
        for x, z, r in ((-5.2, 4.6, 1.), (.4, 9.4, 1.2), (5.4, 5.6, 1.05), (-.6, 3.4, .95)):
            for k in range(5): a = k * 2 * PI / 5 + 1.57; B.ball(x + math.cos(a) * 1.5 * r, -9.4, z + math.sin(a) * 1.5 * r, 1, m, 1.25 * r, .6, 1.25 * r)
            B.ball(x, -10.4, z, .95 * r, y)
    return f
for i, c in enumerate(('#f2643e', '#ffc72e', '#ee7ab6')): pic(f'bed~{i}', (-11, -3, 11, 14), 6., 20, outline=.5)(bed(c))
def plaza(r, n):
    """A round place of paving stones, seen from high above."""
    def f():
        q = random.Random(n); tones = ('#c4a47a', '#ba986c', '#ceb088', '#b08e62'); B.cyl(0, 0, -1.4, r + 1.6, 3, B.mat('#a67c4a', .95, bump=.2), bevel=.8)
        for a, b, k, o in ((r * .74, r, n, 0), (r * .4, r * .7, n - 5, .2)):
            for i in range(k):
                t0, t1 = (i + .06) * 2 * PI / k + o, (i + .94) * 2 * PI / k + o; e = [(math.cos(t0 + (t1 - t0) * u / 3) * b, math.sin(t0 + (t1 - t0) * u / 3) * b) for u in range(4)] + [(math.cos(t1 - (t1 - t0) * u / 3) * a, math.sin(t1 - (t1 - t0) * u / 3) * a) for u in range(4)]
                B.flat(e, 1.6, B.mat(q.choice(tones), .9, bump=.15, bump_size=4), bevel=.4, rot=(-PI / 2, 0, 0), z=.6)
        B.cyl(0, 0, .4, r * .36, 2, B.mat('#cbaa7c', .9), bevel=.5); B.star(0, 0, 1.6, r * .3, B.mat('#c07a34', .8), 1, .5, 8, .2, rot=(-PI / 2, 0, 0))
    return f
pic('plaza', (-24, -24, 24, 24), 5., 84, outline=.4)(plaza(21, 15)); pic('spot', (-21, -21, 21, 21), 5., 84, outline=.4)(plaza(17.6, 13))

if __name__ == '__main__':
    want = sys.argv[2].split(',') if len(sys.argv) > 2 else ['']
    for n, (f, box, px, pitch, k) in P.items():
        if not any(n[3:].startswith(q) for q in want): continue
        if os.environ.get('NEW') and os.path.exists(os.path.join(sys.argv[1], n + '.json')): continue
        B.render(n, f, sys.argv[1], box=box, px=px * float(os.environ.get('PXK', 1)), pitch=pitch, **k); print(n, flush=True)
