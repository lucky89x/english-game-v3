"""Camels Can Read with levels (atlas b_camels2): the things at the crossings and what a camel carries. Names start with cn_.   tools/boards/blend.sh tools/boards/b_camels2.py <folder> [name,…]
Units as in b_camels.py: a thing is about 30 wide with its foot at (0, 0); cn_rug, cn_jar and cn_cup lie round (0, 0). Then: pack.py <folder> b_camels2"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, random, b3d as B
from math import sin, cos
PI = math.pi; R = PI / 2; P = {}
wood = lambda c='#a8703a': B.mat(c, .7, bump=.25, bump_size=10)
paint = lambda c: B.mat(c, .35, coat=.5)
clay = lambda c: B.mat(c, .8, bump=.15, bump_size=8)
def pic(name, box=(-24, -6, 24, 42), px=5., pitch=12, **k):
    def go(f): P['cn_' + name] = (f, box, px, pitch, dict({'outline': .75}, **k)); return f
    return go
def awning(w, z, a, b='#fff4dc', n=6):
    s = w / n
    for i in range(n): m = B.mat(a if i % 2 == 0 else b, .8); x = -w / 2 + (i + .5) * s; B.box(x, -4, z, s, 15, 1.6, m, .5, rot=(.5, 0, 0)); B.cyl(x, -10.6, z - 3.8, s / 2, 1.5, m, rot=(R, 0, 0), bevel=.3)
def stall(a, back='#c98a4c'):
    for x in (-15, 15): B.cyl(x, -7, 14, 1.1, 28, wood('#8a5426')); B.cyl(x, 5, 16, 1.1, 32, wood('#8a5426'))
    B.box(0, -3, 6.5, 31, 12, 12, wood(back), 1.4); B.box(0, -4, 12.6, 34, 15, 1.8, wood('#e0ae6a'), .8); awning(36, 31, a)
@pic('bread')
def bread():
    stall('#d8743c'); q = random.Random(2); crust = B.mat('#e0953c', .6, bump=.3, bump_size=6, second='#f2bc62')
    for x, y, z, r in ((-10, -5, 15.4, .3), (-2, -6, 15.4, -.2), (7, -5, 15.4, .25), (-6, 0, 18.6, .1), (3, 0, 18.6, -.15), (11, 0, 18, .2)): B.ball(x, y, z, 5, crust, 1.05, .7, .66, rot=(0, 0, r)); [B.box(x + d, y - 1.6, z + 2.4, .8, 4, 1, B.mat('#fbe0a4', .8), .3, rot=(0, 0, r)) for d in (-2, 0, 2)]
@pic('flowers')
def flowers():
    B.box(0, 0, 5.5, 32, 13, 10, wood('#6fa6b0'), 1.6); B.box(0, -6.8, 5.5, 26, 1, 2, B.mat('#fff4dc', .7), .5); q = random.Random(5)
    for i, (x, y, z, c) in enumerate(((-12, -3, 17, '#e8485a'), (-5, -4, 21, '#f6c832'), (3, -4, 18, '#d86ab8'), (11, -3, 21, '#fff6ee'), (-9, 2, 25, '#f08a3a'), (0, 2, 28, '#e8485a'), (8, 2, 27, '#8a6ad8'))):
        B.tube([(x * .8, y, 9), (x, y, z)], .8, B.mat('#4a9a44', .8)); B.ball(x * .9 + 2, y - 1, z - 6, 2.4, B.mat('#5cb04e', .8), 1.2, .5, .6)
        for k in range(6): a = k * PI / 3; B.ball(x + cos(a) * 3, y - 1, z + sin(a) * 3, 2.1, B.mat(c, .6), 1, .6, 1)
        B.ball(x, y - 2.4, z, 2, B.mat('#ffd84a', .6))
@pic('hats')
def hats():
    stall('#3f8fb0', '#b87a48')
    def hat(x, y, z, c, band): B.lathe([(0, 0), (7.4, 0), (7.6, .8), (4.4, 1.2), (4, 5.6), (2.6, 6.8), (0, 7)], B.mat(c, .8, bump=.3, bump_size=9), x, y, z); B.ring(x, y, z + 2, 4.3, .8, B.mat(band, .6))
    hat(-9, -5, 13.6, '#d8402e', '#fff4dc'); hat(8, -5, 13.6, '#f0ce7c', '#3a78a8'); hat(0, 2, 18, '#4a9ed0', '#ffd84a')
@pic('post box', (-16, -5, 16, 47))
def postbox():
    red = paint('#d8382a'); B.box(0, 0, 2, 20, 15, 4, B.mat('#8a2214', .5), 1.2); B.box(0, 0, 18, 17, 12, 30, red, 4); B.cyl(0, 0, 33, 8.6, 12.4, red, rot=(R, 0, 0), bevel=1.6)
    B.box(0, -6, 30, 11, 1.4, 2.4, B.mat('#2a1210', .8), .5); B.box(0, -6.2, 20, 11, 1.4, 9, B.mat('#fff4dc', .7), .8); B.flat([(-4.6, 3), (4.6, 3), (0, -1.4)], .6, B.mat('#e0b060', .7), y=-7.2, bevel=.1, z=20); B.box(0, -4, 10, 9, 5, 2, B.mat('#b02a1c', .4), .6)
def lion(tail):
    def f():
        fur, mane, pale = B.mat('#f0b048', .8, bump=.2, bump_size=8), B.mat('#a8541c', .9, bump=.8, bump_size=9), B.mat('#ffe2a4', .8)
        B.ball(6, 4, 9, 10, fur, 1.25, .85, .8); B.ball(14, 1, 5.5, 5.6, fur, 1, 1, 1); [B.ball(x, -8, 2.8, 3.6, fur, 1.1, 1.4, .8) for x in (-9, -1)]; B.tube([(17, 5, 9), (22, 5, 12 + tail * 2), (20 - tail, 5, 20 + tail * 3)], 1.3, fur); B.ball(20 - tail, 5, 21.5 + tail * 3, 2.9, mane)
        for i in range(12): a = i * PI / 6; B.ball(-5 + cos(a) * 8.6, -3, 17 + sin(a) * 8.6, 4.6, mane, 1, .8, 1)
        B.ball(-5, -5, 17, 8.4, fur, 1, .8, .95); [B.ball(-5 + k * 6.6, -5, 24, 2.4, fur) for k in (-1, 1)]; B.ball(-5, -11, 14.2, 4.2, pale, 1.1, .7, .8); B.ball(-5, -14, 16, 1.7, B.mat('#5a2a14', .3, coat=.6), 1.3, .8, .8)
        for k in (-1, 1): B.ball(-5 + k * 3.3, -11.2, 19, 1.35, B.mat('#2a1608', .1, coat=1), 1, .6, 1.2); B.ball(-5 + k * 3.3 + .4, -12, 19.6, .4, B.mat('#ffffff', .3, glow=1)); B.box(-5 + k * 3.4, -11, 21.6, 3.2, 1, .9, mane, .4, rot=(0, k * .3, 0))
        B.tube([(-8, -14, 12.6), (-6.4, -14.6, 11.8), (-5, -14.6, 12.8), (-3.6, -14.6, 11.8), (-2, -14, 12.6)], .42, B.mat('#5a2a14', .6))
    return f
pic('lion~0', (-22, -5, 26, 34))(lion(0)); pic('lion~1', (-22, -5, 26, 34))(lion(1))
@pic('snake', (-22, -6, 22, 38))
def snake():
    g = B.mat('#5cb848', .35, coat=.4, second='#3f9a3a', bump_size=8); y = B.mat('#f6e06a', .5)
    for r, z in ((12, 3), (9, 8), (6, 12.4)): B.ring(0, 0, z, r, 3.5, g); [B.ball(cos(a) * (r + 1.6), sin(a) * (r + 1.6), z + 1.7, 1.3, y, 1, 1, .7) for a in (k * PI / 4 + r for k in range(8))]
    B.tube([(4, 0, 13), (7, -2, 19), (3, -4, 25), (-1, -6, 28)], 3.2, g); B.ball(-3, -8, 29, 5.4, g, 1.15, 1.1, .8); [B.ball(-3 + k * 2.8, -12.4, 31, 1.7, B.mat('#ffffff', .2, coat=.8)) for k in (-1, 1)]; [B.ball(-3 + k * 2.8, -13.7, 31, .85, B.mat('#1e1408', .1, coat=1)) for k in (-1, 1)]
    red = B.mat('#e03a34', .5); B.tube([(-3, -13, 27.6), (-3, -17, 26.6)], .5, red); [B.tube([(-3, -17, 26.6), (-3 + k * 1.8, -19.6, 26.4)], .45, red) for k in (-1, 1)]
@pic('hay', (-22, -5, 22, 30))
def hay():
    q = random.Random(7); m = B.mat('#f0c848', .95, bump=1., bump_size=13, second='#d8a434'); s = B.mat('#b85a34', .7)
    for x, y, z in ((-8.6, 0, 5.4), (8.6, 0, 5.4), (0, 1, 15.8)):
        B.box(x, y, z, 16.4, 13, 10.4, m, 2); [B.box(x + d, y, z, 1.1, 13.6, 10.9, s, .4) for d in (-4, 4)]
        for i in range(12): X, Z = q.uniform(-7, 7), q.uniform(-4, 4); B.tube([(x + X, y - 6.5, z + Z), (x + X + q.uniform(-2, 2), y - 8, z + Z + q.uniform(-2, 2))], .35, m)
@pic('heap', (-42, -18, 42, 30), 4., 24)
def heap():
    m = B.mat('#efc884', .95, bump=.35, bump_size=12, second='#e2b468'); B.blob([(-15, 0, 0, 15), (3, 2, 3, 18), (19, 0, 0, 13), (-29, 0, -3, 9), (31, 0, -3, 8)], m); B.cyl(-14, -10, 12, 1.3, 26, wood('#8a5426'), rot=(0, -.25, 0)); B.box(-17, -11.6, 21, 17, 1.6, 8, wood('#d09a58'), .8, rot=(0, .2, 0)); [B.ball(x, -17, .6, 2, B.mat('#b89060', .9)) for x in (8, 26)]
@pic('rug', (-18, -15, 18, 18), 7., 8)
def rug():
    red, gold = B.mat('#d8342a', .9, bump=.35, bump_size=12), B.mat('#ffcc4a', .7, bump=.2); e = [(-9.5, 9), (-5, 12.4), (0, 13), (5, 12.4), (9, 9), (12, -7), (-13, -7)]
    B.flat(e, 5, red, bevel=1.6, curve=False); B.box(-.6, -3.2, -4, 23.4, 1, 2, gold, .4); B.star(-.4, -3.4, 3, 4.4, gold, 1.2, .5, 5, .4)
    for i in range(7): B.cyl(-11.6 + i * 3.7, 0, -8.6, .8, 3.6, gold)
@pic('jar', (-12, -12, 12, 16), 8., 14)
def jar():
    b = B.mat('#3f98d8', .2, coat=.9); B.lathe([(0, -7), (4.4, -7), (7.6, -2), (6.8, 3), (3.4, 7), (3.6, 9.6), (4.8, 10.4), (3.4, 10.6), (2.6, 9), (0, 8.4)], b); B.ring(0, 0, 7, 3.6, .8, B.mat('#fff0c8', .6)); B.flat([(0, 4.6), (1.4, 1.4), (2.6, -1), (2, -3), (0, -3.8), (-2, -3), (-2.6, -1), (-1.4, 1.4)], .8, B.mat('#ffffff', .4, glow=.2), y=-7.6, bevel=.3)
    [B.tube([(k * 4, 0, 6), (k * 7.6, 0, 5), (k * 7, 0, 1)], .9, b) for k in (-1, 1)]
@pic('cup', (-13, -14, 13, 15), 8., 14)
def cup():
    B.lathe([(0, -10), (6.4, -10), (7.7, 4), (0, 4)], B.mat('#2f9fe8', .15, coat=1, glow=.15), curve=False); B.lathe([(7.7, 4), (8.4, 10.6), (7.4, 10.8), (6.8, 4)], B.mat('#eefaff', .15, coat=1), curve=False); B.lathe([(0, 3.6), (6.9, 3.9)], B.mat('#9adcff', .1, coat=1, glow=.3), curve=False)
    B.box(-4.2, -7, -2, 1.4, .8, 8, B.mat('#ffffff', .2, glow=.7), .4, rot=(0, -.08, 0)); [B.ball(x, -7, z, 1.1, B.mat('#d6f2ff', .1, glow=.5)) for x, z in ((2.4, -4), (3.6, 0))]

def monkey(arms, face, lean=0., legs=0.):
    def f():
        fur, dark, skin, ink = B.mat('#96592c', .85, bump=.45, bump_size=9, second='#7e4722'), B.mat('#6e3c1c', .85, bump=.4, bump_size=9), B.mat('#f2cd9f', .75), B.mat('#241206', .15, coat=1)
        B.ball(0, 1, 14, 10.4, fur, 1, .85, 1.12); B.ball(0, -6.4, 13, 7.2, skin, 1, .5, 1.12)
        B.tube([(6, 6, 7), (17, 7, 4), (24, 7, 10), (22, 7, 20), (16, 7, 21), (15, 7, 16)], 1.9, fur, r2=1.5)
        for k in (-1, 1):
            B.tube([(k * 5.6, 0, 8), (k * (11 + legs), -5, 6.4), (k * (9 + legs), -6, 1.6)], 3.1, fur); B.ball(k * (9.6 + legs), -9, 2.2, 3.5, dark, 1.05, 1.5, .62)
            pts = arms(k); B.tube(pts, 2.7, fur); B.ball(*pts[-1], 3.3, dark, 1, 1, 1)
            B.ball(k * 12.4 + lean, 0, 33.4, 4.9, fur, .85, .6, 1); B.ball(k * 12.6 + lean, -2.6, 33.2, 3.1, skin, .85, .4, 1)
        B.ball(lean, 0, 34, 11.6, fur, 1.03, .9, .95); B.ball(lean, -6, 30, 7.9, skin, 1.12, .62, .74); [B.ball(lean + k * 3.7, -6.9, 35.6, 4.7, skin, 1, .62, 1.05) for k in (-1, 1)]
        for k in (-1, 0, 1): B.tube([(lean + k * 1.4, -1, 43.5), (lean + k * 2.6, -2, 47), (lean + k * 4.4, -2.4, 48.6 - abs(k))], 1.15, dark, r2=.4)
        [B.ball(lean + k * 1.3, -11.2, 32.6, .75, dark) for k in (-1, 1)]; face(lean, ink, dark)
    return f
def grin(x, ink, dark):
    for k in (-1, 1): B.ball(x + k * 3.7, -9.4, 36, 2.1, ink, 1, .5, 1.25); B.ball(x + k * 3.7 + .7, -10.6, 37, .7, B.mat('#ffffff', .2, glow=1))
    B.tube([(x - 5, -9.6, 29.6), (x - 2.4, -11, 27.6), (x + 1.4, -11, 27.4), (x + 5, -9.6, 30.2)], .62, dark); [B.tube([(x + k * 2, -9.8, 40.6), (x + k * 4, -9.8, 41.6 + (k > 0) * .9), (x + k * 6, -9, 40.6 + (k > 0) * .9)], .6, dark) for k in (-1, 1)]
def giggle(x, ink, dark):
    for k in (-1, 1): B.tube([(x + k * 1.8, -10, 35), (x + k * 3.8, -10.4, 37), (x + k * 5.8, -9.4, 35)], .75, ink)
    B.ball(x, -9.2, 28.6, 4.4, B.mat('#6a1f14', .6), 1.05, .6, .86); B.ball(x, -11.2, 27, 2.6, B.mat('#e8685c', .5), 1, .4, .6); B.box(x, -11.4, 31, 5.4, 1, 1.3, B.mat('#ffffff', .4), .5)
MONKEY = (-28, -6, 30, 54)
pic('monkey', MONKEY, 5.5)(monkey(lambda k: [(k * 8, -1, 21), (k * 14, -7, 17), (k * 7, -10.5, 11 + (k > 0) * 4)] if k < 0 else [(8, -1, 21), (15, -5, 19), (18, -7, 28)], grin))
pic('monkey~laugh', MONKEY, 5.5)(monkey(lambda k: [(k * 8, -1, 21), (k * 16, -5, 17), (k * 6, -10.5, 13)], giggle, -2., 2.))

if __name__ == '__main__':
    want = sys.argv[2].split(',') if len(sys.argv) > 2 else ['']
    for n, (f, box, px, pitch, k) in P.items():
        if not any(n[3:].startswith(q) for q in want): continue
        B.render(n, f, sys.argv[1], box=box, px=px * float(os.environ.get('PXK', 1)), pitch=pitch, **k); print(n, flush=True)
