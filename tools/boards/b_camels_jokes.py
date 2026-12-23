"""What the camels play with in the big bubble (atlas b_camels_jokes). Names start with cj_.   tools/boards/blend.sh tools/boards/b_camels_jokes.py <folder> [start of a name,…]
Units and places are those of JOKES in src/ui/camels.js; a thing that stands has its foot at (0, 0), the others their middle."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, random, b3d as B
from math import sin, cos
PI = math.pi; R = PI / 2; P = {}
def pic(name, box, px=7., pitch=12, **k):
    def go(f): P['cj_' + name] = (f, box, px, pitch, dict({'outline': .55}, **k)); return f
    return go
wood = lambda c='#b57a44': B.mat(c, .65, coat=.1, bump=.25, bump_size=10)
gold = lambda: B.mat('#f0ba3e', .3, metal=.5, coat=.3)
shiny = lambda c: B.mat(c, .3, coat=.6)
china = lambda: B.mat('#fdf8ee', .25, coat=.7)

def flower(c):
    def f():
        g = B.mat('#4f9a46', .6); B.tube([(0, 0, 0), (.6, 0, 4), (0, 0, 9)], .7, g); B.ball(2.2, -.4, 3.4, 1, g, 2, .6, .9, rot=(0, -.5, 0)); B.ball(-2, -.4, 2.6, 1, g, 1.8, .6, .8, rot=(0, .5, 0))
        for k in range(5): a = k * 2 * PI / 5 + R; B.ball(cos(a) * 2.9, -.6, 11 + sin(a) * 2.9, 1, B.mat(c, .5, coat=.2), 2.3, 1, 2.3)
        B.ball(0, -1.4, 11, 1.7, B.mat('#ffd23c', .5))
    return f
for i, c in enumerate(('#ff7aa8', '#f06a4a', '#b983ee')): pic(f'flower~{i}', (-7, -2, 7, 18), 8.)(flower(c))
@pic('table', (-17, -3, 17, 24))
def table():
    B.box(0, 0, 17.6, 28, 13, 2.6, wood('#c98f55'), 1.1); [B.cyl(k * 10.6, d, 8.4, 1.3, 17, wood('#8f5a30'), bevel=.3) for k in (-1, 1) for d in (-3.6, 3.6)]; B.box(0, -6.4, 16.8, 14, .8, 5, B.mat('#e0523e', .85), .3); B.lathe([(0, 0), (4, .2), (7.6, 1.5), (7.2, 1.9), (4, .9), (0, .7)], china(), 0, 0, 19)
def tool(knife):
    def f():
        m = B.mat('#c3ccd6', .25, metal=.7); B.tube([(0, 0, 0), (0, 0, 7)], 1., m)
        if knife: B.box(.2, 0, 10, 2, .8, 7, m, .5)
        else: B.box(0, 0, 7.8, 3.8, 1, 2, m, .6); [B.box(d, 0, 10.4, .8, 1, 5, m, .3) for d in (-1.5, 0, 1.5)]
    return f
pic('fork', (-4, -2, 4, 15), 9.)(tool(False)); pic('knife', (-4, -2, 4, 15), 9.)(tool(True))
@pic('napkin', (-9, -14, 9, 5))
def napkin(): B.flat([(-7, 1.6), (0, .4), (7, 2.4), (1, -11.6)], 2, B.mat('#8fc6ee', .85, bump=.3, bump_size=20), bevel=.8); B.ball(0, -1.4, 1.2, 1.7, B.mat('#6fb0e0', .85))
@pic('popcorn', (-11, -10, 11, 18))
def popcorn():
    for i in range(10): a = i * PI / 5; b = a + PI / 5; m = B.mat('#e0483a' if i % 2 else '#fff6e6', .7); B.tube([(cos(a + .31) * 4.2, sin(a + .31) * 4.2, -7), (cos(a + .31) * 5.7, sin(a + .31) * 5.7, 8)], [1.7, 2.3], m, smooth=False)
    q = random.Random(2)
    for i in range(22): a, r = q.uniform(0, 2 * PI), q.uniform(0, 5.4); B.ball(cos(a) * r, sin(a) * r, 9.4 + (5.6 - r) * .6 + q.uniform(-.6, .8), q.uniform(1.6, 2.3), B.mat('#fff0c0' if i % 3 else '#ffdc84', .8, bump=.5, bump_size=20))
@pic('plinth', (-22, -10, 22, 8))
def plinth(): s = B.mat('#efe6d0', .5, coat=.2); B.box(0, 0, -4.6, 40, 14, 4, s, 1); B.box(0, 0, .4, 36, 11, 7, s, 1); B.box(0, -5.6, .2, 17, 1.4, 4.6, gold(), .6); B.box(0, 0, 4.4, 38, 13, 2.2, s, .8)
@pic('vase', (-11, -9, 11, 26))
def vase():
    s = B.mat('#efe6d0', .5, coat=.2); B.box(0, 0, -2, 14, 11, 9, s, 1); B.box(0, 0, 3, 16, 12.6, 2, s, .7); m = B.mat('#d0662e', .4, coat=.4); B.lathe([(0, 4), (3.4, 4), (7.4, 10), (7.6, 14), (4, 18.6), (3.2, 21), (5, 23.4), (4.2, 23.6), (2.4, 21)], m); B.lathe([(7.7, 11), (8, 13), (7.5, 15)], B.mat('#2f7f94', .5), curve=False); B.lathe([(6.2, 7.2), (7, 8.6)], B.mat('#fff0cf', .6), curve=False)
    for k in (-1, 1): B.tube([(k * 3.2, 0, 20.6), (k * 8, 0, 20), (k * 7, 0, 14.6)], .9, m)
@pic('barbell', (-24, -11, 24, 11))
def barbell():
    B.cyl(0, 0, 0, 1.1, 42, B.mat('#b5bfca', .3, metal=.8), rot=(0, R, 0), bevel=.3)
    for k in (-1, 1): B.cyl(k * 17, 0, 0, 9, 4, B.mat('#343945', .4, coat=.3), rot=(0, R, 0), bevel=1); B.cyl(k * 21, 0, 0, 6.4, 3.4, shiny('#e0483a'), rot=(0, R, 0), bevel=1)
@pic('headband', (-8, -4, 8, 4), 9.)
def headband(): B.ring(0, 0, 0, 5.4, 1.4, B.mat('#e0483a', .85, bump=.3, bump_size=30), sz=1.1)
@pic('parcel', (-32, -4, 30, 28))
def parcel():
    m = B.mat('#dba970', .85, bump=.15, bump_size=20); B.box(-1, 6, 9, 38, 12, 18, m, .9); t = B.mat('#d8402e', .5, coat=.2); B.box(-1, -.4, 9, 2.6, 1, 18.4, t, .3); B.box(-1, -.4, 8.6, 38.4, 1, 2.6, t, .3)
    B.box(-23, 6, 20.6, 9, 12, 1.4, B.mat('#e8bc86', .85), .5, rot=(0, .55, 0)); B.box(21, 6, 20.6, 9, 12, 1.4, B.mat('#e8bc86', .85), .5, rot=(0, -.55, 0)); B.box(11.4, -.6, 13, 7, .8, 6, B.mat('#fffdf4', .6), .4); B.box(12.2, -1.2, 13.6, 4, .6, 3.4, B.mat('#2f78c4', .5), .2)
@pic('frame', (-21, -20, 21, 28))
def frame():
    g = gold(); q = lambda w, h: [(-w, -h), (-w, h), (w, h), (w, -h)]; B.flat(q(18, 17.4), 4, g, bevel=1.4, holes=[q(12.4, 11.8)[::-1]]); B.flat(q(14, 13.4), 3, B.mat('#c98a1e', .4, metal=.4), y=.6, bevel=.6, holes=[q(12, 11.4)[::-1]])
    for x in (-1, 1):
        for z in (-1, 1): B.ball(x * 16.2, -2, z * 15.6, 2.7, B.mat('#ffd66a', .3, metal=.4))
    for k in (-1, 1): B.tube([(k * 8, 0, 17), (0, 0, 24)], .5, wood('#7a4a22')); 
    B.ball(0, -.6, 24, 1.4, gold())
@pic('train', (-9, -3, 16, 20))
def train():
    r, b, d = shiny('#d8452f'), shiny('#2f7a9e'), B.mat('#2e323c', .4, coat=.3); B.box(-1.4, 0, 6.6, 9, 9, 10, r, 1.4); B.box(-1.4, -4.4, 8, 5, .8, 4.4, B.mat('#bfe6f4', .2, coat=1), .6); B.box(-1.4, 0, 12.2, 11, 10.4, 1.8, B.mat('#fff0d0', .6), .7); B.cyl(7, 0, 5.4, 3.9, 10, b, rot=(0, R, 0), bevel=1); B.cyl(9.6, 0, 11, 1.4, 5, d); B.cyl(9.6, 0, 13.6, 2.1, 1.6, gold(), bevel=.4); B.ball(5.4, 0, 9.6, 1.5, gold()); B.cyl(12.4, 0, 5.4, 1.6, 1.4, B.mat('#ffe88a', .4, glow=1), rot=(0, R, 0))
    for x in (-3.5, 1, 6, 10): B.cyl(x, -4.6, 1.6, 2, 1.4, d, rot=(R, 0, 0), bevel=.4); B.cyl(x, -5.4, 1.6, .8, .8, gold(), rot=(R, 0, 0), bevel=.2)
@pic('rails', (-23, -3, 23, 3))
def rails():
    for i in range(9): B.box(-20 + i * 5, 0, -.8, 2.2, 9, 1.4, wood('#8a5a2a'), .4)
    for d in (-3, 3): B.box(0, d, .4, 44, 1.1, 1.2, B.mat('#9aa4b0', .3, metal=.7), .3)
@pic('case', (-10, -2, 10, 17))
def case(): m = B.mat('#a86a38', .5, coat=.3, bump=.15, bump_size=16); B.box(0, 0, 5.8, 15, 6, 11.4, m, 1.6); [B.box(k * 4.4, 0, 5.8, 1.6, 6.4, 11.8, B.mat('#6a3e1e', .5), .5) for k in (-1, 1)]; B.tube([(-3, 0, 11.4), (-2.4, 0, 14), (2.4, 0, 14), (3, 0, 11.4)], .8, B.mat('#6a3e1e', .5)); B.box(3.4, -3.2, 7, 4, .5, 3, B.mat('#fff0c8', .7), .2, rot=(0, .2, 0)); B.box(0, -3.2, 9.4, 1.8, .8, 1.6, gold(), .3)
@pic('ticket', (-7, -4, 7, 4), 9.)
def ticket(): B.box(0, 0, 0, 10, 1, 5, B.mat('#fff0c0', .7), .5); B.box(2.6, -.6, 0, .5, .4, 4.4, B.mat('#c98a2e', .7), .1); B.star(-1.4, -.8, 0, 1.5, B.mat('#e0483a', .5), .6, .5, 5, .2)
@pic('board', (-20, -2, 20, 40))
def board():
    w = wood('#a8703a'); [B.tube([(k * 12, 1, 0), (k * 9, 2, 16)], 1.1, w) for k in (-1, 1)]; B.box(0, 0, 24.6, 34, 3, 26, w, 1.3); B.box(0, -1.3, 24.6, 30, 1.6, 22, B.mat('#2f6248', .85, bump=.08), .6); B.box(0, -3, 11.4, 26, 3, 1.4, w, .6); B.cyl(6, -3.6, 12.6, .6, 4, B.mat('#ffffff', .8), rot=(0, R, 0), bevel=.2); B.box(-6, -3.4, 13, 4, 2, 1.8, B.mat('#e0a03a', .8), .5)
@pic('bed', (-27, -9, 34, 9))
def bed():
    B.box(4, 2, -2, 52, 15, 4, wood('#a8703a'), 1.4); B.box(4, 1, 1.6, 50, 14, 5, B.mat('#fff4e2', .9, bump=.2, bump_size=12), 2.2); B.box(-4, .6, 2.6, 33, 15, 5, B.mat('#5aa0d0', .9, bump=.35, bump_size=14, stripes=('#8cc4ea', .12, 'X')), 2.2); [B.ball(x, -5.4, -5, 1.5, wood('#8a5426')) for x in (-19, 27)]
@pic('nightcap', (-13, -4, 9, 19))
def nightcap(): B.tube([(0, 0, 5.4), (-1, 0, 7), (-5, 0, 11), (-9, 0, 13.4)], [5.8, 4.8, 2.6, 1.2], B.mat('#3f7fd0', .9, bump=.3, bump_size=20)); B.ring(0, 0, .8, 5.6, 1.6, B.mat('#ffffff', .95, bump=.5, bump_size=30), rot=(0, .12, 0)); B.ball(-10, 0, 13.8, 2.3, B.mat('#ffffff', .95, bump=.6, bump_size=30))
@pic('book', (-14, -10, 14, 13))
def book():
    for k in (-1, 1): B.box(k * 5.6, 1, 0, 12, 1.4, 16.6, B.mat('#c8503a', .5, coat=.2), .6, rot=(0, k * -.14, k * .24)); B.box(k * 5.2, -.2, .3, 10.6, 2, 15, B.mat('#fffaec', .7), .7, rot=(0, k * -.14, k * .24)); [B.box(k * 5.4, -1.9, 4 - q * 2.8 + .6, 6.6, .4, .8, B.mat('#a89c86', .8), .1, rot=(0, k * -.14, k * .24)) for q in range(4)]
@pic('stairs', (-20, -2, 20, 27))
def stairs():
    for k in range(3): h = 8 + k * 8; B.box(-11 + k * 11, 0, h / 2, 11, 13, h, B.mat(('#e6b478', '#dca566', '#e2ad70')[k], .85, bump=.25, bump_size=8), .9); B.box(-11 + k * 11, -.4, h, 11.6, 13.6, 1.8, B.mat('#f4d29a', .8), .7)
@pic('hat', (-17, -6, 17, 18))
def hat():
    m = B.mat('#dc4636', .8, bump=.2, bump_size=20); B.lathe([(0, 0), (13.4, -1), (14.4, -.4), (13, .8), (8, 1.4), (7.6, 6), (6, 9.6), (0, 11)], m); B.lathe([(8, 1.6), (7.9, 4)], B.mat('#ffd66a', .7), curve=False)
    for d, c in ((-4, '#ffffff'), (0, '#7ad0f0'), (4, '#ffffff')): B.ball(-4 + d, -6.6, 5.4, 1, B.mat(c, .7), 2.2, 1, 2.2)
    B.ball(-4, -8, 5.4, 1.4, B.mat('#ffd23c', .6))
@pic('gongstand', (-20, -2, 20, 46))
def gongstand():
    m = wood('#8a5426'); [(B.cyl(k * 13, 0, 20, 1.5, 40, m, bevel=.4), B.box(k * 13, 0, 1.4, 5, 9, 2.8, m, .9)) for k in (-1, 1)]; B.box(0, 0, 39.6, 34, 3.6, 3.4, B.mat('#b8402a', .5, coat=.2), 1.2); [B.ball(k * 17.4, 0, 40, 2.2, gold()) for k in (-1, 1)]
@pic('gong', (-13, -13, 13, 18))
def gong(): B.cyl(0, 0, 0, 9.6, 2, gold(), rot=(R, 0, 0), bevel=.8); B.ring(0, -.6, 0, 8, .8, B.mat('#b07c1c', .4, metal=.6), rot=(R, 0, 0)); B.ball(0, -1, 0, 3.2, gold(), 1, .6, 1); [B.tube([(k * 4, 1, 14), (k * 4, 0, 8)], .5, wood('#5a3a18')) for k in (-1, 1)]
@pic('hay', (-20, -5, 20, 20))
def hay():
    q = random.Random(4); a, b, d = [B.mat(c, .95, bump=.8, bump_size=10) for c in ('#f2cc58', '#dcae3c', '#fbe08a')]
    for x, r, h in ((0, 13, 15), (-8, 8, 8), (8, 8, 8.6)): B.lathe([(0, 0), (r * .95, 0), (r, h * .12), (r * .84, h * .45), (r * .5, h * .82), (r * .2, h * .98), (0, h)], a, x, 0 if x == 0 else -3, 0)
    for i in range(80): t, z = q.uniform(-1, 1), q.uniform(.6, 13.6); w = 14.6 - z * .86; u = q.uniform(-.5, .5); x = t * w; y = -math.sqrt(max(1, (w * .86) ** 2 * (1 - t * t))) - (2.4 if z < 6 else .6); B.tube([(x - u * 3, y, z - 1.6), (x + u * 3, y - .5, z + 2)], .42, (a, b, d)[i % 3], smooth=False)
@pic('straw', (-2, -8, 13, 8), 8.)
def straw():
    for k in range(6): B.tube([(0, 0, 0), (6, -.4, (k - 2.5) * 1.2), (9 + (k % 2) * 2, 0, (k - 2.5) * 2.6)], .55, B.mat('#f0c850' if k % 2 else '#d09a2c', .9))
@pic('ladder', (-10, -2, 10, 54), 6.)
def ladder():
    w = wood('#b57a44'); [B.cyl(k * 5, 0, 25, 1.3, 50, w, bevel=.5) for k in (-1, 1)]
    for z in range(6, 50, 8):
        if z == 14: B.tube([(-5, 0, z), (-1, -.6, z - 3.6)], 1, w); B.tube([(5, 0, z), (1.8, -.6, z - 4.4)], 1, w)
        else: B.cyl(0, 0, z, 1, 10, wood('#cf9558'), rot=(0, R, 0), bevel=.2)
@pic('leaf', (-15, -6, 16, 9))
def leaf(): B.flat([(-11, -1.4), (-5, 4), (2, 5.4), (8, 3), (13, -.8), (6, -3), (-1, -3.4), (-6, -2.6)], 1.6, B.mat('#5aae48', .6, coat=.3), bevel=.7, curve=True); B.tube([(-12, -1, -1.8), (0, -1.2, .4), (11, -1, -.6)], .5, B.mat('#a8dc84', .6))
@pic('basket', (-13, -6, 13, 16))
def basket():
    a, b = B.mat('#dba560', .8, bump=.4, bump_size=30), B.mat('#b57c3a', .8, bump=.4, bump_size=30); B.lathe([(0, 11), (5.4, 11), (8.4, -1), (8, -1), (0, 9)], b, curve=False)
    for j in range(4):
        for k in range(16): t = k * PI / 8 + (j % 2) * PI / 16; r = 8.6 - j * .8; B.box(cos(t) * r, sin(t) * r, .6 + j * 2.9, 3.2, 1.6, 2.6, a if (k + j) % 2 else b, .7, rot=(0, 0, t + R))
    B.ring(0, 0, -1.4, 9.4, 1.2, a); B.ring(0, 0, 11.6, 5.4, 1, a)
@pic('flute', (-3, -5, 28, 5), 8.)
def flute():
    m = B.mat('#b4c456', .5, coat=.3); B.cyl(12, 0, 0, 1.9, 24, m, rot=(0, R, 0), bevel=.5)
    for x in (2, 10, 22): B.cyl(x, 0, 0, 2.2, 1.2, B.mat('#8a9a34', .5), rot=(0, R, 0), bevel=.3)
    for k in range(4): B.ball(8 + k * 3.8 + .6, -1.7, .5, .8, B.mat('#3a4410', .8), 1, .5, 1)
@pic('honey', (-10, -9, 10, 15))
def honey(): B.lathe([(0, -7), (6, -7), (7.6, -4), (7.4, 4), (5.6, 7)], B.mat('#ffc03a', .15, coat=1, glow=.12)); B.cyl(0, 0, 8.4, 7.4, 3.6, wood('#c98a4a'), bevel=.9); B.box(0, -7, -.6, 8, 1.4, 6, B.mat('#fff6dc', .7), .6); B.ball(0, -8, -.4, 1, B.mat('#e08a1e', .5), 1.9, .6, 1.6)
@pic('glass', (-9, -2, 9, 19))
def glass(): B.lathe([(0, 0), (5, 0), (5.9, 11.4), (0, 11.6)], B.mat('#d97f22', .2, coat=.9, glow=.12), curve=False); B.lathe([(5.9, 11.4), (6.5, 16), (6, 16), (5.4, 11.6)], B.mat('#e6f5fb', .15, coat=1), curve=False); [B.box(x, z2, z, 3.6, 3.6, 3.6, B.mat('#f4fbff', .1, coat=1), .8, rot=(.2, r, .3)) for x, z2, z, r in ((-2, -1.4, 12, .3), (2.2, -.6, 12.4, -.4))]; B.tube([(-3.6, -4.6, 2.4), (-4.1, -4.6, 9)], [.4, .7], B.mat('#ffe2a8', .4, glow=.5))
@pic('stool', (-11, -4, 11, 17))
def stool(): B.cyl(0, 0, 13.2, 9.4, 2.6, wood('#c98f55'), bevel=1); [B.tube([(cos(a) * 5, sin(a) * 5, 12), (cos(a) * 7, sin(a) * 7, 0)], 1.2, wood('#8f5a30')) for a in (.6, 2.5, 3.9, 5.5)]; B.lathe([(0, 14.4), (6.6, 14.5), (6.8, 14.9), (0, 15)], B.mat('#e0523e', .85), curve=False)
@pic('ricebowl', (-13, -2, 13, 20))
def ricebowl():
    B.lathe([(0, 0), (5.4, 0), (6, 1.4), (10, 8), (10.6, 12), (0, 11)], B.mat('#b8713a', .4, coat=.4)); B.lathe([(10.2, 8), (10.9, 11)], B.mat('#ffd88a', .5), curve=False); B.ball(0, 0, 11.4, 1, B.mat('#fff8e6', .8, bump=.8, bump_size=22), 9.4, 9, 5.4); q = random.Random(5)
    for i in range(26): a, r = q.uniform(PI, 2 * PI), q.uniform(1, 8.4); B.ball(cos(a) * r, sin(a) * r, 11.6 + 5 * math.sqrt(1 - (r / 9.4) ** 2), .9, B.mat('#fffdf4' if i % 2 else '#f0e2bc', .6), 1.5, .8, .8, rot=(0, q.uniform(0, 3), 0))
@pic('plate', (-14, -3, 14, 5))
def plate(): B.lathe([(0, 0), (6, 0), (11.4, 2), (11, 2.6), (6, 1), (0, .8)], china()); B.lathe([(8, 1.6), (9.6, 2.1)], B.mat('#5aa0d0', .4), curve=False)
@pic('lens', (-17, -18, 12, 12))
def lens(): B.ring(0, 0, 0, 8.4, 1.5, gold(), rot=(R, 0, 0)); B.cyl(0, 0, 0, 7.8, .8, B.mat('#d4effb', .15, coat=1, glow=.15), rot=(R, 0, 0), bevel=.2); B.tube([(-4.6, -1, 1), (-3.2, -1, 4), (0, -1, 5.6)], [.4, .9, .4], B.mat('#ffffff', .4, glow=.6)); B.tube([(-6.4, 0, -6.8), (-12, 0, -13.4)], [1.6, 2.1], wood('#a8602c'))
@pic('sand', (-40, -6, 40, 18))
def sand(): m = B.mat('#ecc06a', .95, bump=.35, bump_size=12, second='#dcab54'); [B.lathe([(0, 0), (r, 0), (r * .98, h * .1), (r * .8, h * .5), (r * .5, h * .86), (r * .2, h * .99), (0, h)], m, x, y, 0) for x, y, r, h in ((-19, 0, 15, 10), (-2, 1, 17, 14.4), (16, 0, 15, 11), (27, -1, 8.6, 5.6), (-29, -1, 7, 4.6), (6, -5, 13, 7))]; [B.ball(x, -13, 1, 1, B.mat('#c98f3c', .9)) for x in (-24, 9, 22)]
@pic('shovel', (-7, -12, 7, 20))
def shovel(): B.tube([(0, 0, 0), (0, 0, 16)], 1., wood('#b57a44')); B.tube([(-3, 0, 17), (3, 0, 17)], 1.1, B.mat('#e0483a', .5, coat=.3)); B.flat([(-4.4, 1), (4.4, 1), (4, -6), (0, -10.4), (-4, -6)], 1.6, B.mat('#a4b0bc', .3, metal=.6), bevel=.6)
@pic('bundle', (-12, -20, 40, 14), 6.)
def bundle():
    B.tube([(1, 0, 1), (35, 0, -16)], 1.2, wood('#a8703a')); m = B.mat('#dc4636', .85, bump=.3, bump_size=12, spots=('#ffffff', 5.)); B.ball(0, -1, 0, 1, m, 8.4, 7.4, 7.2); B.ball(1, -1, 7.4, 2.2, m); [B.flat([(0, 0), (k * 6, 5), (k * 5.6, 0)], 1.4, m, y=-1.4, bevel=.5, x=1, z=7.4) for k in (-1, 1)]
@pic('cactus', (-13, -4, 13, 28))
def cactus():
    m = B.mat('#58a84c', .6, coat=.2, stripes=('#4a9440', .28, 'X')); B.tube([(0, 0, 4), (0, 0, 20)], 3.6, m); B.tube([(0, 0, 9), (6, 0, 9.4), (7.4, 0, 16)], 2.3, m); B.tube([(0, 0, 6), (-6, 0, 6.4), (-7, 0, 11.6)], 2.1, m); [B.ball(a, -.6, z, 1.9, B.mat('#ff7aa8', .5)) for a, z in ((0, 24), (7.4, 18.6))]
    B.lathe([(0, 0), (8.4, 0), (7, 1), (0, 1.6)], B.mat('#e2b45e', .95))

if __name__ == '__main__':
    want = sys.argv[2].split(',') if len(sys.argv) > 2 else ['']
    for n, (f, box, px, pitch, k) in P.items():
        if not any(n[3:].startswith(q) for q in want): continue
        if os.environ.get('NEW') and os.path.exists(os.path.join(sys.argv[1], n + '.json')): continue
        try: B.render(n, f, sys.argv[1], box=box, px=px * float(os.environ.get('PXK', 1)), pitch=pitch, **k); print(n, flush=True)
        except Exception as e: print('BAD', n, repr(e)[:200], flush=True)
