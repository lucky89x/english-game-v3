"""The figures that only Dream Weaver and Fairy Games have: python tools/boards/b_dreamland.py <folder> [names], then pack.py <folder> b_dreamland.
Each thing stands at (0, 0) and has the size of the old flat drawing (z = up, the front looks at -y)."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B, people as Q
from math import cos, pi, sin
INKY = lambda: B.mat('#33241f', .3, coat=.6)
wood = lambda c='#d39a58': B.mat(c, .6, bump=.4, bump_size=12)
bark = lambda: B.mat('#8a5a34', .8, bump=.9, bump_size=9)
gold = lambda c='#f7bf2e': B.mat(c, .24, coat=.7, metal=.35) if 'metal' in B.mat.__code__.co_varnames else B.mat(c, .24, coat=.9, glow=.08)
def beam(a, b, r, m): return B.tube([a, b], r, m, smooth=False)
def arc(f, n=16): return [f(i / n) for i in range(n + 1)]

# ---------------------------------------------------------------- Fairy Games
def kidhead():
    sk, h = B.mat('#ffd9b0', .5, soft=.2), B.mat('#3a3040', .55, coat=.25, bump=.25, bump_size=30)
    for k in (-1, 1): B.ball(k * 19, 0, -2, 5, sk, .8, .7, 1.1)
    B.ball(0, 1, 2, 20.4, h, 1.03, .95, 1); B.ball(0, 1, -14, 9, sk, 1, .8, .7)
    for x, z, a, b, r in ((-13, 14, -8, 8, 6), (-6, 18, -4, 11, 6.4), (1, 19, 2, 11.5, 6.4), (8, 17, 6, 10, 6), (14, 12, 9, 6, 5.4)): Q.lock([(x, -2, z - 5), (x + a * .5, -3, z + b * .5), (x + a, -2, z + b)], r, .8, h)
    for i, x in enumerate((-15, -9, -3, 3, 9, 15)): Q.lock([(x * .75, -16, 6), (x * .95, -19, -5), (x * 1.06 + (2 if i % 2 else -2), -14.5, -16 - (i % 2) * 2)], 5.4, 1, h)
    for i, x in enumerate((-11, -3, 5, 12)): Q.lock([(x * .3, -12, 17), (x * .8, -19.4, 9), (x, -20.4, 0)], 4.6, .8, h)
def rope():
    m = wood('#c98a4c')
    for k in (-1, 1): B.cyl(k * 58, 0, 30, 5, 60, m); B.ball(k * 58, 0, 63, 7, B.mat('#c49af0', .25, coat=.8)); B.lathe([(12, 0), (10, 3), (0, 4)], B.mat('#7cc060', .9), k * 58, 0, 0)
    f = lambda u: (-54 + 108 * u, -4, 48 - 4 * 14 * u * (1 - u)); B.tube(arc(f), 3.2, B.mat('#f0cf90', .8, bump=1., bump_size=26))
    for u, c in ((.18, '#ffd84a'), (.34, '#f48ab0'), (.5, '#8ac8f4'), (.66, '#c49af0'), (.82, '#8ad07a')): x, y, z = f(u); B.flat([(-6, 0), (6, 0), (0, -15)], 1.6, B.mat(c, .7), y=y - 3, bevel=.6, x=x, z=z)
def forks(x):
    for k in (-1, 1): B.tube([(k * x, 0, 0), (k * x, 0, 26), (k * x - 9, 0, 45)], [5, 4.6, 3.2], bark()); B.tube([(k * x, 0, 24), (k * x + 9, 0, 45)], [4.4, 3], bark()); B.lathe([(12, 0), (9, 3), (0, 4)], B.mat('#7cc060', .9), k * x, 0, 0)
def log():
    forks(46); B.cyl(0, -3, 47, 12, 124, bark(), rot=(0, pi / 2, 0), bevel=2)
    for k in (-1, 1): B.cyl(k * 62.4, -3, 47, 10, 1.4, B.mat('#f0cf9a', .7), rot=(0, pi / 2, 0)); 
    for x, z in ((-20, 50), (14, 43), (34, 51)): B.ring(x, -14.6, z, 3, .9, B.mat('#6a4226', .8), rot=(pi / 2, 0, 0), sx=1.5)
    B.blob([(-34, -8, 57, 5), (-26, -9, 58.4, 6), (-17, -8, 58, 5), (26, -8, 58, 5), (34, -8, 57.4, 4)], B.mat('#7cc060', .95, bump=.8, bump_size=20), res=1.2)
def leaf(x, y, z, a, s=1., c='#6cc05a'): B.ball(x + cos(a) * 7 * s, y, z + sin(a) * 7 * s, 8 * s, B.mat(c, .55, soft=.2), 1, .3, .5, (0, -a, 0))
def branch():
    forks(50); B.tube([(-68, -3, 40), (-30, -3, 47), (10, -3, 43), (66, -3, 49)], [6, 5.4, 5, 3], bark())
    for x, z, a in ((-40, 46, 1.9), (-24, 46, .9), (-6, 45, 2.2), (8, 44, 1.), (26, 45, 2.), (40, 47, .8), (60, 49, .5), (-56, 43, 2.5), (52, 46, -.7), (-14, 42, -1.8), (30, 42, -1.2)): leaf(x, -6, z, a, 1, '#6cc05a' if x % 4 else '#8ad66a')
    for x, z in ((-32, 55), (18, 53), (47, 56)): [B.ball(x + cos(i * 1.257) * 3.6, -9, z + sin(i * 1.257) * 3.6, 2.8, B.mat('#ffb0d0', .5), 1, .6, 1) for i in range(5)]; B.ball(x, -11, z, 2, B.mat('#ffd84a', .5))
def frame():
    for k in (-1, 1): B.tube([(k * 46, 0, 0), (k * 36, 0, 97)], [6, 5], wood(), smooth=False); B.tube([(k * 41, -3, 36), (k * 24, -3, 1)], 3.4, wood('#a9713c'), smooth=False); B.lathe([(13, 0), (10, 3.4), (0, 4.4)], B.mat('#7cc060', .9), k * 44, 0, 0)
    B.cyl(0, 0, 97, 5, 104, wood(), rot=(0, pi / 2, 0)); r = B.mat('#b88ae8', .45, coat=.4, soft=.1)
    B.flat([(-60, 100), (0, 125), (60, 100)], 30, r, y=0, bevel=2.4)
    for i in range(4): u = .2 + i * .24; [B.box(k * 60 * (1 - u) * .98, -8, 100.6 + 25 * u, 2.2, 26, 3, B.mat('#e6d2fa', .5), 1, (0, k * .39, 0)) for k in (-1, 1)]
    for k in (-1, 1): B.tube([(k * 60, -16, 100), (0, -16, 125.6)], 2.2, B.mat('#f6ecff', .5), smooth=False)
    B.star(0, -16, 129, 9, gold('#ffd968'), 4)
    for x, z in ((-40, 60), (-43, 48), (41, 66), (43, 52)): [B.ball(x + cos(i * 1.257) * 3, -6, z + sin(i * 1.257) * 3, 2.4, B.mat('#ffb0d0', .5), 1, .6, 1) for i in range(5)]; B.ball(x, -8, z, 1.7, B.mat('#ffd84a', .5))
def bell():
    B.ball(0, 0, -50, 6.6, B.mat('#b8741c', .3, coat=.6)); B.lathe([(27, -47), (28, -44), (23, -36), (18.6, -24), (17, -13), (11, -6), (0, -4)], gold(), n=64); B.ring(0, 0, -45, 26, 2.2, gold('#e8a01e')); B.ring(0, 0, -30, 20.6, 1.1, gold('#e8a01e')); B.ring(0, 0, -1, 4, 1.7, gold('#e8a01e'), rot=(pi / 2, 0, 0)); B.star(0, -20.6, -25, 5, gold('#fff0a8'), 3, bevel=.8)
def sign():
    B.box(0, 2, 22, 7, 6, 46, bark(), 1.6); B.lathe([(12, 0), (9, 3), (0, 4)], B.mat('#7cc060', .9), 0, 0, 0)
    P = [(-27, 64), (12, 64), (31, 49), (12, 34), (-27, 34)]; B.flat(P, 6, wood('#c98a4c'), y=-3, bevel=1.6); B.flat([((x - 0) * .88, 49 + (z - 49) * .82) for x, z in P], 4, B.mat('#fff0c0', .6), y=-6, bevel=1)
    for x, z in ((-24, 61), (-24, 37)): B.ball(x, -7.4, z, 1.4, gold())
def bridge():
    a = lambda x: 8 + 29 * (1 - (x / 60) ** 2); w = B.mat('#5cb4e8', .12, coat=1, bump=.2, bump_size=8); o = B.cyl(0, 0, 3, 72, 3, w, bevel=1); o.scale = (1, .75, 1)
    for i in range(15): t = i / 15 * 2 * pi; B.ball(cos(t) * 73, sin(t) * 54, 3, 5 + i % 3, B.mat(('#efe6f6', '#d9cdea', '#ffffff')[i % 3], .7), 1, 1, .7)
    for i in range(-5, 6): x = i * 11; B.box(x, 0, a(x), 10, 40, 4, wood('#e0ac6c' if i % 2 else '#d39a58'), 1.2, (0, math.atan(29 * 2 * x / 3600), 0))
    for y in (-19, 19):
        for x in (-50, -25, 0, 25, 50): B.cyl(x, y, a(x) + 13, 2.8, 26, wood('#c08448')); B.ball(x, y, a(x) + 27, 3.8, B.mat('#c49af0', .25, coat=.8))
        B.tube([(x, y, a(x) + 22) for x in range(-50, 51, 10)], 2.4, wood('#e6b27a'))
def cup():
    B.box(0, 0, 8, 56, 40, 16, B.mat('#7a4a9c', .4, coat=.5), 3); B.box(0, -20.4, 8, 26, 1.6, 8, gold('#ffd968'), .6)
    B.lathe([(18, 16), (17, 20), (8, 25), (6, 32), (7.6, 37), (6, 41), (14, 45), (26, 57), (32, 74), (34, 95), (35.4, 98), (32, 98), (30, 92), (0, 88)], gold(), curve=False)
    for k in (-1, 1): B.ring(k * 35, 0, 76, 13, 3, gold('#f2b024'), rot=(pi / 2, 0, 0))
    B.ring(0, 0, 97, 34, 1.8, gold('#ffd968')); B.star(0, -30, 73, 13, B.mat('#fffdf2', .3, coat=.6), 4, bevel=1.2, rot=(.2, 0, 0))
PEG = {'red': '#e5402e', 'blue': '#4aa4fa', 'yellow': '#f6cc34', 'green': '#3aa850'}
def peg(colour):
    def go():
        W, H = 13, 100; m, w = B.mat(PEG[colour], .3, coat=.7), B.mat('#8a5210' if colour == 'yellow' else '#ffffff', .4, coat=.4); B.lathe([(W + 5, 0), (W + 5, 3), (W, 5)], m, curve=False); B.lathe([(W, 2), (W, H - W)] + [(W * cos(i * pi / 16), H - W + W * sin(i * pi / 16)) for i in range(1, 9)], m, curve=False)
        on = lambda a, z, r=.5: (sin(a) * (W + r), -cos(a) * (W + r), z)
        if colour == 'red':
            for i in range(6):
                for a in ((-.9, 0, .9) if i % 2 else (-.45, .45)): B.ball(*on(a, 12 + i * 14, -.2), 3.8, w, 1, 1, 1, ).scale = (.95, .5, 1)
        elif colour == 'blue': [B.lathe([(W + .6, z - 3), (W + 1.2, z), (W + .6, z + 3)], w, curve=False) for z in (14, 31, 48, 65, 82)]
        elif colour == 'yellow': [B.tube([on(-1.5 + i * .5, z + (4 if i % 2 else -4), .3) for i in range(7)], 1.7, w, smooth=False) for z in (15, 32, 49, 66, 83)]
        else: [B.tube([on(-1.5 + i * .3, z + i * 1.7 - 8.5, .3) for i in range(11)], 1.9, w) for z in (16, 33, 50, 67, 82)]
    return go
def hat():
    m = B.tint('col', '#5ab0ff', .6, soft=.1, bump=.12, bump_size=30); B.lathe([(0, 3), (52, 3), (57, 5.5), (52, 8), (36, 9), (0, 9)], m, curve=False).scale = (1, .6, 1)
    B.lathe([(35, 6), (30, 28), (21, 52), (13, 72), (11, 78)], m).scale = (1, .8, 1); B.tube([(0, 0, 70), (3, 0, 86), (16, 0, 98)], [13.4, 9.4, 4.4], m)
    B.lathe([(34, 9), (37.4, 9.6), (34.4, 21), (31, 21.4)], B.mat('#5a3a8a', .5, coat=.2), curve=False).scale = (1, .82, 1); B.ball(17, 0, 99.4, 5.6, gold('#ffd968'))
def floor():
    """The round dance floor, its middle at (0, 0), with two posts and lanterns on a string (the camera looks down 14 degrees)."""
    B.cyl(0, 0, -5, 236, 9, B.mat('#9a6ac8', .4, coat=.4), bevel=2.5, n=96); z = 0
    for r, c in ((233, '#b48ae0'), (190, '#ead8fa'), (118, '#c8a4ec'), (60, '#ffd98a')): B.cyl(0, 0, z, r, 1.2, B.mat(c, .75), bevel=.3, n=96); z += .7
    for i in range(16): a = i / 16 * 2 * pi; o = B.star(0, 0, 0, 12, B.mat('#ffd86a' if i % 2 else '#fff6fa', .7), 2, .5, 5, .6, (-pi / 2, 0, a)); o.location = (cos(a) * 211, sin(a) * 211, 1.6)
    for i in range(32): a = i / 32 * 2 * pi; B.ball(cos(a) * 236.5, sin(a) * 236.5, -4, 3.4, B.mat('#ffe48a', .3, glow=.7))
    for k in (-1, 1):
        x = k * 246; B.cyl(x, 30, 112, 5, 226, B.mat('#fff4f8', .4, coat=.5), n=32); B.ball(x, 30, 230, 9, B.mat('#f48ab0', .25, coat=.9)); B.lathe([(12, -2), (12, 2), (8, 6)], B.mat('#c49af0', .4), x, 30, 0)
        B.tube([(x + cos(t * .42) * 5.4, 30 + sin(t * .42) * 5.4, 8 + t * 2.06) for t in range(106)], 2., B.mat('#f48ab0', .4, coat=.5), smooth=False)
    f = lambda u: (-246 + 492 * u, 24, 224 - 4 * 30 * u * (1 - u)); B.tube(arc(f, 20), 1.4, B.mat('#5a3a6a', .6))
    for i in range(6): x, y, h = f((i + .7) / 6.4); c = ('#f48ab0', '#ffd84a', '#8ac8f4')[i % 3]; B.ball(x, y, h - 15, 11.5, B.mat(c, .5, glow=.55), 1, 1, 1.06); [B.cyl(x, y, h - 15 + d, 5.4, 2.6, B.mat('#8a5a34', .5), bevel=.6) for d in (11.6, -11.6)]

# ---------------------------------------------------------------- Dream Weaver
def carriage(kind):
    def go():
        si, bl, dk, li = B.mat('#c4cee4', .3, coat=.5), B.mat('#5a6ac8', .3, coat=.6), B.mat('#46506e', .4, coat=.4), B.mat('#ffe9a8', .4, glow=.5)
        for k in (-74, -46, 46, 74): B.cyl(k, -8, 10, 10, 8, dk, rot=(pi / 2, 0, 0)); B.cyl(k, -13, 10, 5.4, 4, B.mat('#c8d2e6', .3, coat=.6), rot=(pi / 2, 0, 0))
        B.box(0, 6, 15, 170, 30, 8, dk, 2); B.box(0, 10, 60, 200, 44, 88, si, 15); B.box(0, 9, 62, 199, 46, 7, bl, 1.5).location.z = 40; B.box(0, 10, 97, 186, 38, 14, B.mat('#e4eaf6', .4, coat=.4), 6.5)
        for k in (-60, 0, 60): B.box(k, 8, 105, 24, 24, 9, B.mat('#aab6d4', .4, coat=.4), 3)
        for k in (-1, 1): B.ball(k * 97, -10, 28, 4, B.mat('#ffd24a', .3, glow=.8))
        def win(x, w, z=66, h=32): B.box(x, -12.4, z, w + 7, 4, h + 7, bl, 3.4); B.box(x, -14, z, w, 3.4, h, li, 3)
        if kind == 'view': win(0, 144, 68, 44)
        else:
            win(-64, 40); win(60, 40); B.box(-6, -12.4, 53, 51, 4, 77, bl, 3); B.box(-6, -14, 53, 44, 3, 70, li, 2)
            if kind == 'shut':
                for k in (0, 1): B.box(-17 + k * 22, -15.6, 53, 21, 3, 69, B.mat('#a9b8ea', .3, coat=.6), 1.6); B.box(-17 + k * 22, -17.4, 69, 11, 1.6, 22, li, .7); B.box(-9.6 + k * 7.2, -18, 48, 1.8, 2, 10, gold(), .8)
    return go
GREEN = '#7cba90'
def dino():
    m, d, b = B.mat(GREEN, .55, soft=.18, coat=.15), B.mat('#74b088', .55, soft=.15), B.mat('#c6e8c4', .6, soft=.15)
    B.tube([(-30, 8, 42), (-60, 10, 26), (-84, 10, 13), (-105, 8, 15)], [20, 11, 6, 1.6], m)
    for k in (-24, 24): B.tube([(k + 4, 16, 28), (k + 4, 16, 6)], [11, 10], d); B.tube([(k, -8, 30), (k, -8, 7)], [12, 11], m); B.lathe([(12.6, 0), (13, 4), (11, 8)], m, k, -8, 0); [B.ball(k + a, -20 + abs(a) * .3, 3, 3, B.mat('#fff4dc', .4, coat=.4), 1, .7, 1) for a in (-6.4, 0, 6.4)]
    B.blob([(-24, 2, 48, 25), (-4, 0, 48, 28), (18, 0, 48, 25), (34, 1, 58, 18)], m, res=1.6)
    B.tube([(22, 0, 48), (42, 0, 68), (50, 0, 98), (52, 0, 138)], [24, 17, 12, 11], m); B.ball(-2, -14, 36, 19, b, 1.4, .8, .7)
    for x, y, z, r in ((-26, -20, 62, 6), (-12, -23, 68, 4.6), (4, -24, 65, 5.6), (18, -22, 62, 3.8), (46, -12, 90, 3.8), (51, -10.6, 108, 3)): B.ball(x, y, z, r, d, 1, .4, .9)
def dinohead():
    m, d = B.mat(GREEN, .55, soft=.18, coat=.15), B.mat('#74b088', .55, soft=.15); B.blob([(-6, 0, 4, 20), (14, -2, -3, 17), (4, 0, 2, 18)], m, res=1.3); B.ball(26, -11, 3, 2, d, 1, .6, 1.2)
    for k, y in ((-16, -4), (4, -5)): B.ball(k + .6, y + 1, 12, 8.4, m)
    for x, z in ((-20, 10), (-22, 1)): B.ball(x, -12, z, 3, d, 1, .5, .9)
def glove():
    m, w = B.mat('#e2463c', .85, bump=.7, bump_size=34), B.mat('#fff2dc', .9, bump=.9, bump_size=30)
    for x, a, l in ((-11, -.22, 25), (-3.8, -.05, 31), (4, .08, 31), (11, .24, 25)): B.tube([(x, 0, 6), (x + sin(a) * l, 0, 6 + cos(a) * l)], [5.4, 5], m); B.ball(x + sin(a) * l, 0, 6 + cos(a) * l, 5, m)
    B.tube([(9, 0, -2), (21, 0, 5), (26, 0, 12)], [6, 5.4, 5], m); B.ball(26, 0, 12, 5, m); B.ball(0, 0, 2, 16, m, 1.02, .55, .95)
    B.lathe([(13, -19), (17, -18), (17.6, -13), (17, -8), (13, -7)], w).scale = (1, .6, 1); [B.tube([(x, -9.4 + abs(x) * .16, -17), (x, -9.8 + abs(x) * .16, -9)], .8, B.mat('#e2463c', .8)) for x in (-10, -5, 0, 5, 10)]
def mouse():
    m, p = B.mat('#a8a4c2', .75, bump=.3, bump_size=30, soft=.2), B.mat('#f6b8c8', .6, soft=.2); B.ball(1, 2, 0, 15, m, 1.2, .9, .84)
    for k in (-1, 1): B.ball(-14 + k * 8, 0, 15, 7.4, m, 1, .5, 1); B.ball(-14 + k * 8, -2.6, 15, 4.8, p, 1, .4, 1)
    B.ball(-14, -7, 4.6, 11, m, 1.04, .92, .95); B.ball(-16, -17.4, 1.6, 2.1, B.mat('#e86a8a', .3, coat=.6)); [B.ball(x, -8, -10.6, 3.6, p, 1.2, 1, .7) for x in (-6, 9)]
def knot():
    R = 42; m = B.tint('col', '#9a98a8', .9, bump=.5, bump_size=26); B.ball(0, 0, 0, R - 1.6, m)
    import random; r = random.Random(5)
    for i in range(20):
        t = r.uniform(0, pi); q = r.choice((0, .5, 1., 2., 2.6)) + r.uniform(-.1, .1); off = r.uniform(-.5, .5); rr = R * math.sqrt(1 - off * off) - 1.6; e = B.ring(0, 0, 0, rr, 3., m, rot=(q, t, 0)); e.location = e.rotation_euler.to_matrix().col[2] * off * R
def robot():
    m, l, g = B.mat('#3f8cc4', .4, coat=.3), B.mat('#74b4dc', .4, coat=.3), B.mat('#8a98b8', .35, coat=.5)
    for k in (-1, 1): B.cyl(k * 15, 0, 14, 5, 18, g); B.box(k * 16, -3, 4, 17, 22, 8, B.mat('#5c6c94', .4, coat=.5), 3.6); B.ball(k * 31, 0, 68, 6.4, g); B.cyl(k * 28, 0, 96, 6, 6, g, rot=(0, pi / 2, 0))
    B.box(0, 0, 49, 60, 40, 57, m, 9); B.box(0, -20.4, 37, 42, 3, 16, B.mat('#fff6e0', .5), 2); B.cyl(0, 0, 80, 11, 8, g); B.box(0, 0, 96, 53, 38, 37, l, 10); B.box(0, -19.4, 96, 39, 3, 25, B.mat('#ecfaff', .4, glow=.2), 6)
    for x, c in ((-12, '#e8443a'), (0, '#ffdf5a'), (12, '#5ac46a')): B.ball(x, -20.6, 59, 4.6, B.mat(c, .2, coat=1, glow=.15), 1, .6, 1)
    B.cyl(0, 0, 117, 1.8, 12, g); B.ball(0, 0, 125, 5, B.mat('#ffc83a', .25, coat=.8, glow=.35))
# ---------------------------------------------------------------- Dream Weaver, second part: things and people that were still flat (24/12)
import scenes_dreams2 as D2
plain = lambda c, **k: B.mat(c, .5, coat=.3, **k)
steel = lambda c='#c8d2e6': B.mat(c, .3, coat=.5, metal=.15)
def outline(half): return [(-a, b) for a, b in half] + [(a, b) for a, b in half[::-1]]
def lift():
    """The lift, 100 wide and 150 high, its doors open: one looks into it (x -39..39, z 9..124)."""
    m, d = steel('#aab8d6'), steel('#8c9abc'); B.box(0, 22, 75, 92, 4, 142, d, 1); B.box(0, 19, 67, 84, 2, 120, B.mat('#ffe8b4', .7, glow=.12), 0); [B.box(k * 45, 4, 75, 11, 40, 148, m, 4) for k in (-1, 1)]; B.box(0, 4, 137, 100, 40, 25, m, 5); B.box(0, 4, 4, 100, 40, 9, m, 3)
    for k in (-1, 1): B.box(k * 36, -10, 67, 8, 5, 116, d, 1.4); B.box(k * 32.4, -13, 66, 1.8, 2, 40, gold(), .8); [B.ball(k * 45, -17, z, 1.7, d) for z in (12, 60, 110, 140)]
    B.box(0, 2, 9.4, 78, 30, 2, B.mat('#b88a5a', .6), .5); B.box(0, -16.5, 137, 42, 3, 16, B.mat('#33405e', .4, coat=.4), 3); B.cyl(0, 4, 152, 9, 6, d); B.box(-45, -17.4, 74, 6, 2, 12, B.mat('#33405e', .4), 1); B.ball(-45, -18.6, 77, 1.8, B.mat('#ffd84a', .3, glow=.8)); B.ball(-45, -18.6, 71, 1.8, B.mat('#7ad08a', .3, glow=.4))
def rocket():
    w, rd = B.mat('#eef2fa', .3, coat=.7), B.mat('#e0483a', .3, coat=.7); half = [(10, -37), (17.4, -34), (19.6, -20), (20, -4), (18, 12), (13.4, 26), (7, 38), (0, 47)]
    B.lathe([(0, -37)] + half[:6], w, n=64); B.lathe([(13.7, 25), (10.6, 33), (6.4, 40), (0, 48)], rd, n=64); B.lathe([(14.6, 23), (14.8, 26), (12.8, 27)], gold('#ffd968')); B.lathe([(12, -43), (9, -37), (0, -37)], steel('#7a86a6'), curve=False)
    for a, k in ((0, 1), (pi, 1), (-pi / 2, .8)): o = B.flat([(13, -10), (24, -19), (30, -32), (29, -43), (22, -37), (14, -33)], 5, rd, bevel=1.8); o.rotation_euler = (pi / 2, 0, a); 
    B.ring(0, -18, -3, 13, 3, gold('#ffd968'), rot=(pi / 2, 0, 0)); B.cyl(0, -17, -3, 12.4, 5, B.mat('#8ac8f4', .15, coat=1, glow=.1), rot=(pi / 2, 0, 0)); [B.ball(k * 14.5, -12, z, 1.4, steel()) for k in (-1, 1) for z in (16, -24)]
def martian(up):
    def go():
        m, l = B.mat('#6cb44c', .45, coat=.35, soft=.15), B.mat('#8ccc68', .45, coat=.35, soft=.15)
        for k in (-1, 1): B.tube([(k * 6, 0, 13), (k * 7, 0, 4)], [4.4, 4], m); B.ball(k * 7.6, -2, 2.4, 4.4, m, 1.1, 1.3, .7); q = (k * 17, -3, 36 if up else 17); B.tube([(k * 8, 0, 25), (k * 14, -1, 27 if up else 22), q], [3.8, 3.2, 3], m); B.ball(*q, 3.8, l)
        B.ball(0, 0, 20, 11.6, m, 1, .9, 1.06); B.ball(0, -3.4, 19, 8.6, l, 1, .85, 1); B.ball(0, 0, 40, 16, l, 1.02, .92, .88); [B.ball(k * 10, -11, 36.4, 2.6, B.mat('#f8b0a0', .7), 1.2, .5, .8) for k in (-1, 1)]
    return go
def feelers():
    for k in (-1, 1): B.tube([(k * 5, 0, -8), (k * 7, 0, 0), (k * 10, 0, 7)], [1.6, 1.4, 1.2], B.mat('#6cb04e', .5)); B.ball(k * 10, 0, 9, 3.4, B.mat('#ffd84a', .25, coat=.8, glow=.3))
def slice_():
    B.flat([(-18, -7), (0, 25), (18, -7), (8, -10.4), (-8, -10.4)], 6, B.mat('#ffcf5a', .45, coat=.3, bump=.2, bump_size=20), bevel=2); B.tube([(-20, 0, -8), (-8, -1, -12), (8, -1, -12), (20, 0, -8)], 4.4, B.mat('#c98440', .75, bump=.4, bump_size=16))
    for x, z in ((-7, -2), (6.4, -1), (0, 11)): B.cyl(x, -3.4, z, 4, 2, B.mat('#dc4632', .4, coat=.4), rot=(pi / 2, 0, 0), bevel=.8)
def cone():
    B.lathe([(0, -24), (1.4, -23), (9.4, 1), (0, 1)], B.mat('#e2a862', .75, bump=.8, bump_size=40), curve=False); p = B.mat('#ffc0d4', .55, coat=.25, soft=.2); B.blob([(-5, 0, 5, 7.6), (5, 0, 5, 7.6), (0, -2, 4, 8), (0, 0, 13, 8.6)], p, res=.9, stiff=2.4); B.ball(0, -1, 23, 3.4, B.mat('#e0342c', .15, coat=1))
def iceman():
    p = B.mat('#ffc0d4', .55, coat=.25, soft=.2); B.ball(0, 0, 14, 15.4, p, 1.03, .95, .95); B.ball(0, 0, 37, 11.4, p, 1.03, .95, .97); B.lathe([(6, 46), (5, 48.6), (0, 49)], B.mat('#fff0f4', .5, coat=.3)); B.ball(0, 0, 51, 4, B.mat('#e0342c', .15, coat=1)); [B.ball(0, -14.6 + abs(z - 14) * .1, z, 1.7, INKY(), 1, .6, 1) for z in (19, 10)]
    for k in (-1, 1): B.tube([(k * 12, 0, 19), (k * 25, -2, 29)], 1.5, bark()); B.tube([(k * 20, -1.4, 25), (k * 21, -2, 31)], 1.1, bark()); B.ball(k * 7, -8.6, 33.4, 2, B.mat('#ff9ab0', .7), 1.2, .5, .8)
CLOTH, BAND = '#dccfae', '#b6a47a'
def wrap(rx, ry, z, tilt, r=1., cx=0): n = 28; B.tube([(cx + cos(i * 2 * pi / n) * rx, sin(i * 2 * pi / n) * ry, z + cos(i * 2 * pi / n) * tilt) for i in range(n)], r, B.mat(BAND, .9, bump=.4, bump_size=30), closed=True)
def mummy():
    c = B.mat(CLOTH, .9, bump=.5, bump_size=24)
    for k in (-1, 1): B.tube([(k * 10, 0, 28), (k * 11, 0, 5)], [8.4, 7.6], c); B.ball(k * 11.4, -3, 4, 7.6, c, 1, 1.25, .62); [wrap(8.2, 8.2, z, t, .9, k * 10.6) for z, t in ((21, 1.4), (13, -1.4))]
    B.box(0, 0, 43, 41, 30, 45, c, 13); B.ball(0, 0, 80, 21.4, c, 1.02, .92, .94); [wrap(21, 15.6, z, t) for z, t in ((60, 2), (52, -2.4), (43, 2.4), (34, -2), (27, 1.4))]; [wrap(rx, ry, z, t) for rx, ry, z, t in ((18.4, 16.8, 91, 2), (21.6, 19.6, 70, -2), (16, 14.8, 65, 1.4))]
    B.ball(0, -14.4, 80, 9, B.mat('#4a3c30', .9), 1.8, .72, .64); [B.ball(k * 7, -20.6, 80, 3.4, B.mat('#ffe9a0', .4, glow=1.), 1, .5, 1.15) for k in (-1, 1)]; B.tube([(17, 2, 91), (26, 2, 95), (33, 0, 88), (32, 0, 78)], [2.8, 2.6, 2.4, 1.6], c)
def mummyarm():
    """An arm from the shoulder (0, 0) to the hand (20, 0)."""
    c = B.mat(CLOTH, .9, bump=.5, bump_size=24); B.tube([(0, 0, 0), (20, 0, 0)], [5.6, 5], c); B.ball(20, 0, 0, 6, c); [B.ring(x, 0, 0, 5.4, .8, B.mat(BAND, .9), rot=(0, pi / 2 + .2, 0)) for x in (5, 11, 16)]
def tooth():
    H = D2.H; pts = H.round_off([(-15, 12), (-8, 16.4), (0, 17), (8, 16.4), (15, 12), (13.4, -4), (8, -17), (2, -27), (-4, -19), (-11, -5)], 3); H.puff(pts, 9, B.mat('#f0e6c8', .2, coat=.9, soft=.15), mid=(0, 2), flat=.2)
def brush():
    b = B.mat('#4aa4e4', .25, coat=.8); B.tube([(0, 0, -27), (0, 0, 10), (0, 0, 29)], [4.4, 3.2, 4], b); [B.box(6.6, 0, 13 + i * 3.4, 8, 6, 2.6, B.mat('#ffffff' if i % 2 else '#d4f0ff', .7), .8) for i in range(5)]
def radio():
    w, d = wood('#b87242'), B.mat('#e8c890', .7, bump=.2, bump_size=30); B.box(0, 0, 5, 92, 34, 62, w, 12); B.box(-16, -17, 6, 45, 2.4, 47, wood('#8a5230'), 7); B.box(-16, -18, 6, 41, 2.4, 43, d, 5.6); [B.box(-16, -19.4, 21 - i * 7.6, 35, 1.8, 2.6, wood('#8a5230'), 1) for i in range(5)]
    B.box(26, -17, 19.5, 31, 2.6, 20, wood('#8a5230'), 4); B.box(26, -18.2, 19.5, 27, 2.6, 16, B.mat('#ffe48a', .4, glow=.5), 3); [B.box(16 + i * 5, -19.8, 23, .9, .6, 4, B.mat('#a8743a', .6), .1) for i in range(5)]
    for k in (18, 34): B.cyl(k, -19, -6, 6.4, 6, B.mat('#f3dcae', .35, coat=.6), rot=(pi / 2, 0, 0), bevel=1.6); B.box(k, -22.4, -3.6, 1.4, 1, 4, wood('#8a5230'), .3)
    B.tube([(30, 4, 34), (48, 4, 70)], 1.4, steel()); B.ball(48, 4, 71, 3.4, B.mat('#e0483a', .25, coat=.8)); [B.box(k * 34, 0, -28, 12, 24, 5, wood('#7a4628'), 1.6) for k in (-1, 1)]
def redbridge():
    """The red bridge, 186 wide; the upper side of its road is z = 0."""
    m, l = B.mat('#dc5040', .5, coat=.3), B.mat('#ee7a62', .5, coat=.3); w, h = 186, 56; q = lambda u: -(u - .5) ** 2 / .1444
    B.box(0, 0, -5, w, 26, 9, m, 2); B.box(0, -13, 0, w, 2.4, 4, l, .8)
    for x in (-71, 71):
        for y in (-12, 12): B.box(x, y, 9, 9, 7, 98, m, 1.8)
        for z, a in ((56, 6), (38, 5), (20, 5)): B.box(x, 0, z, 7.6, 24, a, l, 1.4)
        B.box(x, 0, -38, 18, 36, 9, B.mat('#a8a4b0', .9), 2)
    top = lambda x: 5 + 49 * (x / 71) ** 2
    for y in (-13, 13):
        B.tube([(x, y, top(x)) for x in [-71 + 142 * i / 12 for i in range(13)]], 1.5, l); [B.tube([(k * 71, y, 54), (k * 93, y, 2)], 1.5, l) for k in (-1, 1)]; [B.cyl(x, y, top(x) / 2, .7, top(x), l, bevel=0) for x in range(-60, 61, 12)]
def torch():
    B.lathe([(0, -14), (5, -14), (5.4, -12), (5, 3), (7.8, 6), (8, 11), (0, 11)], B.mat('#4c5878', .3, coat=.7), rot=(0, pi / 2, 0), curve=False); B.lathe([(7.6, 8.4), (8.4, 8.4), (8.4, 11.6), (7, 12.2), (0, 12)], B.mat('#ffe27a', .3, coat=.6, glow=.5), rot=(0, pi / 2, 0), curve=False); B.box(-3, 0, 5.4, 6, 4, 2, B.mat('#e0483a', .3, coat=.6), .8)
def sailboat(): D2.model_ship(0, 0, -19.5, 1, stand=False)
def bike():
    k, r, g = B.mat('#3c4458', .6), B.mat('#e8483c', .25, coat=.9), steel('#aab4c8')
    for x in (-19, 19):
        B.ring(x, 0, 0, 11.4, 1.7, k, rot=(pi / 2, 0, 0)); B.ring(x, 0, 0, 9.6, .6, g, rot=(pi / 2, 0, 0)); B.ball(x, 0, 0, 1.8, g)
        for i in range(4): a = i * pi / 4; B.tube([(x - cos(a) * 9.6, 0, -sin(a) * 9.6), (x + cos(a) * 9.6, 0, sin(a) * 9.6)], .36, g, smooth=False)
    for a, b in (((-19, 0), (-8, 18)), ((-8, 18), (12, 18)), ((12, 18), (0, 0)), ((0, 0), (-19, 0)), ((0, 0), (-10, 23)), ((19, 0), (11, 26))): B.tube([(a[0], -1, a[1]), (b[0], -1, b[1])], 1.6, r, smooth=False)
    B.tube([(11, -1, 26), (14, -1, 29), (19, -1, 28)], 1.4, k); B.box(-10, -1, 24.6, 14, 6, 4, B.mat('#5a3a2a', .5, coat=.3), 1.8); B.cyl(0, -2.4, 0, 3.6, 2, g, rot=(pi / 2, 0, 0)); B.box(4, -4, -3, 6, 4, 1.8, k, .6); B.tube([(0, -3, 0), (4, -4, -3)], .9, g)
def hull():
    """The old ship, seen from its side: its rail is z = 11..20 and 216 long."""
    w, d, l = wood('#b87446'), wood('#8a5030'), wood('#e4ae6a'); H = D2.H; pts = H.round_off([(-104, 14), (104, 14), (98, -14), (84, -30), (64, -38), (-60, -38), (-82, -29), (-98, -12)], 2); H.puff(pts, 20, w, mid=(0, -4), flat=.55)
    for z, q in ((2, 100), (-10, 97), (-22, 88)): B.tube([(-q, -12, z), (-q * .6, -19.6, z), (q * .6, -19.6, z), (q, -12, z)], 1., d)
    B.box(0, -4, 15.5, 216, 38, 8, l, 3); [B.ball(k * 107, -4, 15.5, 6, gold()) for k in (-1, 1)]
    for x in (-52, 0, 52): B.ring(x, -20.6, -9, 7.4, 2.4, gold(), rot=(pi / 2, 0, 0)); B.cyl(x, -20, -9, 6.6, 3, B.mat('#bfe6fa', .15, coat=1, glow=.15), rot=(pi / 2, 0, 0))
def rig():
    B.cyl(0, 6, 90, 4.4, 156, wood('#9a6238'), 3.6); B.ball(0, 6, 169, 5, gold())
    H = D2.H; edge = [(6, 160), (30, 148), (52, 130), (64, 108), (66, 84)]; import bpy
    a, b = B.mat('#fff4e0', .85, bump=.15, bump_size=10), B.mat('#ea7a64', .85, bump=.15, bump_size=10); vs, fs = [], []
    xr = lambda z: 6 + 60 * math.sqrt(max(0, 1 - ((z - 84) / 78) ** 2)) ** 1.15
    bands = [(84, 94, a), (94, 108, b), (108, 120, a), (120, 134, b), (134, 160, a)]
    for z0, z1, m in bands:
        n, k = 12, 6; vs, fs = [], []
        for j in range(k + 1):
            z = z0 + (z1 - z0) * j / k
            for i in range(n + 1): u = i / n; x = 6 + (xr(z) - 6) * u; vs.append((x, 3 - 13 * sin(u * pi * .85) * (.4 + .6 * sin((z - 80) / 82 * pi)), z))
        for j in range(k):
            for i in range(n): q = j * (n + 1) + i; fs.append((q, q + 1, q + n + 2, q + n + 1))
        me = bpy.data.meshes.new('sail'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 1.6
    B.tube([(4, 3, 83), (70, 0, 83)], 2.4, wood('#9a6238')); B.flat([(-4, 167), (-14, 170), (-24, 166), (-33, 168), (-26, 161), (-32, 155), (-18, 158), (-4, 156)], 2, B.mat('#ffcf4a', .7), y=6, bevel=.7); B.box(-25, 4, 70, 44, 7, 5, wood('#9a6238'), 2)
def helm():
    w, g = wood('#b87446'), gold('#ffd968'); B.ring(0, 0, 0, 13, 2.8, w, rot=(pi / 2, 0, 0))
    for i in range(4): a = i * pi / 4; B.tube([(-cos(a) * 19, 0, -sin(a) * 19), (cos(a) * 19, 0, sin(a) * 19)], 1.7, wood('#8a5030'), smooth=False); [B.ball(k * cos(a) * 19, 0, k * sin(a) * 19, 2.6, wood('#8a5030')) for k in (-1, 1)]
    B.cyl(0, -1, 0, 4.4, 5, g, rot=(pi / 2, 0, 0))
def parrot(talk):
    def go():
        g, r, y, u, k = [B.mat(c, .5, coat=.35, soft=.05) for c in ('#46b464', '#ea4a3e', '#ffdc5a', '#3a80d4', '#4a4258')]
        for a, z in ((-13, -21), (-7, -19), (-1, -22)): B.tube([(0, 3, 10), (a, 3, z)], [5, 3.4], u)
        B.ball(0, 0, 20, 15, g, .96, .9, 1.25); B.ball(4, -5, 15, 10, y, .8, .9, 1.1); B.ball(-8, -7, 19, 8, B.mat('#2c8e4c', .5, coat=.35), .85, .8, 1.7, (0, .28, 0)); B.ball(3, 0, 42, 13, r, 1.02, .95, .94); B.ball(7, -8.4, 43, 6, B.mat('#fffaf0', .4, coat=.3), 1, .6, 1.05); B.ball(8.4, -11.8, 43, 2.4, INKY(), .9, .5, 1.1); B.ball(9.2, -12.8, 44.2, .8, B.mat('#ffffff', .2, glow=.6))
        B.tube([(13, -3, 44), (20, -4, 42), (21.4, -4, 34)], [5.4, 4.4, 1.2], k); B.tube([(13, -2, 36 if not talk else 34), (18, -3, 35 if not talk else 30.4)], [3.2, 1.8], B.mat('#6a6278', .5)); B.tube([(-1, 0, 54), (-5, 0, 60), (-10, 0, 61)], [3, 2.4, 1], r); [B.tube([(x, -5, 5), (x, -9, 0), (x, -8, -4)], 1.7, B.mat('#8a6a3a', .6)) for x in (-3, 5)]
    return go
def whale():
    """Looks to the left, 100 long without its tail."""
    H = D2.H; b, l, w = '#5aa2e4', '#7cbcf2', '#eef8ff'
    def skin(x, y, z): t = H.smooth(-9.5, -5, z + .0014 * (x + 6) ** 2 * (1 if x > 0 else .2)); q = B.mix(w, b, t); return B.mix(q, l, H.smooth(6, 24, z) * .6)
    H.loft([(-50, -2, 3, 4), (-46, -1, 14, 13), (-36, 1, 21, 19), (-20, 2, 25.4, 22), (-2, 1, 25, 21), (16, 0, 20.4, 17), (32, 3, 13, 10), (44, 10, 7, 6), (52, 18, 4.4, 4), (56, 23, 2, 2)], skin); m = B.mat(b, .3, coat=.7)
    for k, a in ((-1, (48, 4, 34)), (1, (76, 0, 27))): B.ball((52 + a[0]) / 2, 0, (18 + a[2]) / 2 + 2, 11, m, 1.1, .5, .52, (0, math.radians(72 if k < 0 else -18), 0))
    B.ball(4, -19, -18, 9, m, .62, .5, 1.25, (.3, -.5, 0)); B.ball(-20, -21, -3, 4, B.mat('#ff9aa8', .7), 1.3, .4, .8); [B.tube([(-41 + i * 10, -15.4 - i * 2.4, -12 - i), (-37 + i * 10, -13.8 - i * 2, -19)], .8, B.mat('#b4d2ec', .6)) for i in range(3)]
    B.ball(-30, -19, 6, 4.4, INKY(), .8, .5, 1.05); B.ball(-31.4, -21, 8, 1.5, B.mat('#ffffff', .2, glow=.7))
def snowman(cool):
    def go():
        w = B.mat('#d8e2f0', .75, soft=.15, bump=.12, bump_size=24); B.ball(0, 0, 21, 26, w, 1.04, .92, .9); B.ball(0, 0, 60, 21, w, 1.02, .93, .95); [B.ball(0, -23.4 + abs(z - 22) * .12, z, 2.6, INKY(), 1, .6, 1) for z in (28, 17)]
        for k in (-1, 1): B.tube([(k * 22, 0, 34), (k * 33, -2, 41), (k * 42, -3, 48)], [2.2, 1.8, 1.3], bark()); B.tube([(k * 34, -2, 42), (k * 42, -3, 41)], 1.2, bark())
        B.lathe([(4, 0), (3, 6), (0, 19)], B.mat('#f08a30', .5, coat=.3), 0, -18, 56.4, rot=(0, -pi / 2 + .12, 0), curve=False)
        if cool: k = B.mat('#2c3658', .12, coat=1); [B.box(x, -20.4, 65.6, 16.4, 4, 11, k, 4.4, (-.12, 0, 0)) for x in (-9.4, 9.4)]; B.box(0, -20.8, 67.4, 6, 3, 2.4, k, 1); [B.tube([(s * 17, -19, 67), (s * 21, -4, 67)], 1.1, k) for s in (-1, 1)]
        else: [B.ball(x, -18.4, 65, 2.9, INKY(), .9, .5, 1.1) for x in (-7, 7)]
        B.group(straw, 0, 0, 77.4, 1.06)
    return go
def straw():
    m, d = B.mat('#f4d078', .85, bump=.9, bump_size=34), B.mat('#e0b85c', .85, bump=.8, bump_size=34); B.lathe([(0, 0), (22, -.6), (25, 1), (24.6, 2.6), (14, 3.4), (0, 3.4)], m, curve=False); B.lathe([(14, 2), (13.6, 9), (11, 15), (6, 17.4), (0, 18)], m); B.lathe([(14.2, 2.8), (14.6, 3.4), (14.4, 7.4), (13.6, 7.8)], B.mat('#e0607c', .6, coat=.2), curve=False); B.ring(0, 0, 1.4, 24.2, 1.1, d)
def flipper(): B.ball(0, 0, -9, 7.6, B.mat('#7ccc7a', .45, coat=.4), 1, .5, 1.9)
def bus():
    s, g, y = B.mat('#46a262', .4, coat=.6), B.mat('#8edc86', .45, coat=.4), B.mat('#ffdf7a', .4, coat=.5); B.ball(-50, -2, 8, 16, g, 1.06, .9, .88); B.tube([(-34, 2, 4), (-44, 0, 6)], [8, 9], g)
    o = B.lathe([(44, 0), (43.4, 12), (38, 26), (27, 37), (13, 42), (0, 43)], s, 2, 0, -3, n=72); o.scale = (1, .62, 1.05); q = B.lathe([(43, -6), (48, -4), (48, 1), (43, 3)], y, 2, 0, -3, n=72, curve=False); q.scale = (1, .62, 1)
    for k in (-24, 0, 24): B.box(k + 1, -24.6 + abs(k) * .14, 18.6, 22, 5, 21, y, 5, (-.3, 0, -k * .012)); B.box(k + 1, -26.4 + abs(k) * .14, 18.8, 17.6, 5, 16.6, B.mat('#ffe4a0', .5, glow=.1), 4, (-.3, 0, -k * .012))
    for a, z in ((-14, 36), (15, 36), (1, 39)): B.ball(a, -14, z, 5, B.mat('#6cc07e', .4, coat=.6), 1.3, .6, .7)
    B.ball(-55, -13.6, 11, 4, B.mat('#fffaf0', .3, coat=.5), .9, .5, 1.1); B.ball(-56, -15.6, 11, 2.4, INKY(), .9, .5, 1.1); B.ball(-46, -13, 5, 2.4, B.mat('#ffb0a0', .7), 1.2, .5, .8)
def cakehouse(): D2.cake(0, 0, 1, B.tint('col', '#a8dcf0', .4, coat=.5), door='#5c3826')
def tophat():
    p = B.mat('#7450b4', .45, coat=.4); B.lathe([(0, -19), (14, -19), (16, -17), (19, 12), (17, 12), (0, 6)], p, curve=False, n=64); B.lathe([(17, 10), (25, 11), (26, 13.6), (24, 15.4), (17, 14.4)], B.mat('#8c68cc', .45, coat=.4), curve=False, n=64); B.lathe([(16.4, -11), (17.4, -10.6), (18.2, -5), (17.4, -4.4)], gold('#ffd04a'), curve=False, n=64)
def cap():
    m = B.tint('col', '#3f6ad0', .55, coat=.2); B.ball(0, 0, 2, 14.4, m, 1.06, .95, .8); B.lathe([(13, -3), (16.4, -2.4), (16.4, 2), (13, 3)], B.mat('#33405e', .4, coat=.4), curve=False).scale = (1, .92, 1); B.ball(0, -13, -2, 11, B.mat('#2c3652', .25, coat=.9), 1.05, .8, .22); B.star(0, -14, 7, 4.4, gold(), 2.4, bevel=.7, rot=(-.3, 0, 0))
def archdoor(w, h):
    def go():
        a = lambda r, t: [(-r, 0), (-r, t - r)] + [(-cos(pi * i / 20) * r, t - r + sin(pi * i / 20) * r) for i in range(1, 20)] + [(r, t - r), (r, 0)]
        B.flat([(-w / 2, 0)] + a(w / 2, h)[1:-1] + [(w / 2, 0)], 12, wood('#a87044'), bevel=2.4); m = B.tint('col', '#5aa8e0', .5, coat=.35); B.flat(a(w / 2 - 6, h - 6), 5, m, y=-5.6, bevel=1.6)
        for k in (-1, 1): B.box(k * (w / 2 - 8.4), -8.6, h * .3, 5, 2, 5, gold(), 1); B.box(k * (w / 2 - 8.4), -8.6, h * .62, 5, 2, 5, gold(), 1)
        B.ball(w / 2 - 14, -11, h * .4, 3.8, gold())
    return go
def brolly():
    m = B.tint('col', '#4a90d0', .5, coat=.3); B.tube([(0, 0, 36), (0, 0, 56), (4, 0, 65), (11, 0, 64), (13.6, 0, 56)], 2.2, wood('#e0b478')); B.cyl(0, 0, -17, 1.4, 12, steel()); n = 7
    for i in range(n): a = i * 2 * pi / n; B.tube([(cos(a) * 3, sin(a) * 3, 40), (cos(a) * 5.4, sin(a) * 5.4, 24), (cos(a) * 1.6, sin(a) * 1.6, -13)], [3.4, 4.6, 1.6], m)
    B.lathe([(8.6, 19), (9.4, 21), (8.8, 24)], B.mat('#fff2dc', .7), curve=False)
def monkey():
    m, f = B.mat('#a06a3e', .85, bump=.5, bump_size=26, soft=.05), B.mat('#dcaa78', .65, soft=.12); B.tube([(12, 6, 14), (30, 6, 10), (36, 6, 24), (29, 6, 38), (24, 6, 32)], [3, 2.8, 2.6, 2.4, 1.8], m)
    for k in (-1, 1): B.tube([(k * 8, 0, 14), (k * 10, -1, 5)], [5.6, 5], m); B.ball(k * 10.6, -4, 3, 5.4, f, 1.1, 1.3, .6); B.ball(k * 20, 1, 51, 8, m, 1, .6, 1); B.ball(k * 20.6, -2.4, 51, 5.4, f, 1, .5, 1)
    B.ball(0, 0, 23, 17, m, .98, .88, 1.1); B.ball(0, -7.6, 20, 10.6, f, 1, .75, 1.1); B.ball(0, 0, 50, 19, m, 1.02, .92, .93); B.ball(0, -8.6, 46, 13.4, f, 1.04, .78, .84); [B.ball(k * 6, -10.4, 53, 7.4, f, 1, .8, 1.1) for k in (-1, 1)]
    B.tube([(-13, -2, 31), (-20, -5, 25), (-24, -7, 18)], [4.4, 4, 3.6], m); B.ball(-24.6, -7.4, 16.6, 4.4, f); B.tube([(12, -2, 31), (21, -4, 40), (23, -6, 57)], [4.4, 4, 3.6], m); B.ball(23, -6.4, 60, 4.6, f); B.group(straw, 0, 0, 62, .92)
def cookie():
    B.cyl(0, 0, 0, 40, 13, B.mat('#c8844c', .85, bump=.8, bump_size=16), rot=(pi / 2, 0, 0), bevel=5.4); [B.ball(x, -6, z, r, B.mat('#5a3420', .45, coat=.3), 1, .6, 1) for x, z, r in ((-16, 13, 7), (14, 9, 7.6), (0, -17, 7), (-20, -12, 4.6), (22, -14, 5), (2, 25, 5))]
def starlet(): D2.H.puff(D2.H.round_off(D2.H.star_pts(21, .58), 2), 6.4, B.mat('#ffd84a', .3, coat=.7, glow=.25), mid=(0, 0))
def soccer():
    PL = D2.PL; vs, fs, cs = [], [], []; n, m = 160, 80; t = (1 + 5 ** .5) / 2; from mathutils import Vector
    P = [Vector(p).normalized() for p in [(0, a, b * t) for a in (-1, 1) for b in (-1, 1)] + [(a, b * t, 0) for a in (-1, 1) for b in (-1, 1)] + [(b * t, 0, a) for a in (-1, 1) for b in (-1, 1)]]; f0 = min(P, key=lambda p: p.y); rot = f0.rotation_difference(Vector((.12, -1, .1)).normalized()); P = [rot @ p for p in P]
    for j in range(m + 1):
        for i in range(n): a, b = i * 2 * pi / n, pi * j / m; v = Vector((sin(b) * cos(a), sin(b) * sin(a), cos(b))); D = sorted((v.angle(p) for p in P)); q = max(0, min(1, (.36 - D[0]) / .03)); s = max(0, 1 - abs(D[0] - D[1]) / .035) * (0 if D[0] < .36 else 1) * .6; vs.append(v * 40); cs.append(PL.blend('#fbfcff', '#363c52', max(q, s))[:3] + [.5])
    for j in range(m):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; fs.append((a + n, b + n, b, a))
    PL.mesh(vs, fs, cs, PL.painted(.5, .3, 0, 6, 'soccer'))
def smallmars():
    D2.S.T.update(pitch=.0001, w=100, h=100); D2.globe(0, 0, 40, 0, '#e4704a', '#c0502e', '#f8d8b8', 2, 1.6, .06, tilt=.2)
def soup():
    b = B.mat('#4a94d8', .2, coat=.9); B.lathe([(0, -17), (9, -17), (10, -14.4), (18, -7), (23, 4), (24, 6), (21, 6), (19, 2), (0, 2)], b, n=64, curve=False); B.ring(0, 0, 5.6, 22.6, 1.3, B.mat('#e4f2ff', .2, coat=.9)); B.cyl(0, 0, 4.4, 21.4, 2, B.mat('#e89a3c', .3, coat=.5), bevel=.5); [B.box(x, y, 6.6, 6, 6, 5, B.mat('#e4f8ff', .1, coat=1, glow=.15), 1, (.1, .2, x)) for x, y in ((-10, -5), (2, -11), (11, -3), (-1, 6))]
def carrot(): B.lathe([(0, -7), (1.4, -5), (4, 8), (4.4, 14), (0, 16)], B.mat('#f08c34', .5, coat=.3)); [B.tube([(0, 0, 15), (k * 3, 0, 19), (k * 5, 0, 24 - abs(k))], [1.6, 1.6, .8], B.mat('#56ac50', .6)) for k in (-1, 0, 1)]
def counter():
    """A wooden shop counter, 250 wide: its top is z = 0..-24, below it the front."""
    B.box(0, 40, -3, 250, 100, 7, wood('#dca26a'), 2.4); B.box(0, -3, -58, 236, 14, 104, wood('#b87c4c'), 2); [B.box(-88 + i * 59, -11, -58, 50, 3, 74, wood('#c98c58'), 2) for i in range(4)]
def bed(day):
    """The bed without its quilt: head on the left (-98), foot on the right (84). Its head end is 92 high."""
    def go():
        w, d = wood('#b0744a' if day else '#9a6a5c'), wood('#8c5a38' if day else '#7a5048'); c = B.mat('#cfd4e2', .85, soft=.1); f = 60 if day else 72
        B.box(-8, 14, 24, 172, 62, 38, w, 6); B.box(-8, -18, 24, 156, 3, 24, d, 4); B.box(-8, 10, 48, 164, 54, 22, c, 9)
        for x, h, t in ((-92, 92, 12), (79, f + 2, 10)):
            B.box(x, 10, h / 2 - 1, t, 64, h - 6, w, 4); [B.box(x, y, h / 2, t + 3, 10, h, d, 3.4) for y in (-20, 40)]; B.ball(x, -20, h + 1, 6, gold())
        B.blob([(-72, 0, 62, 11), (-60, -2, 64, 12), (-46, 0, 62, 11), (-66, 4, 68, 10), (-52, 4, 68, 10)], c, res=1.2, stiff=2) if not day else B.blob([(-78, 16, 66, 12), (-76, 16, 80, 12), (-70, 16, 72, 13)], c, res=1.2, stiff=2)
    return go
def quilt(day):
    def go():
        H = D2.H; m = B.mat('#6888de', .8, bump=.25, bump_size=14, soft=.1); pts = [(-62, 13), (-62, 40), (-50, 54), (-20, 57), (30, 54), (74, 52), (74, 13)] if day else [(-37, 26), (-37, 48), (-26, 68), (0, 77), (30, 76), (56, 70), (74, 66), (74, 26)]
        H.puff(H.round_off(pts, 2), 9, m, y=-26, mid=(6, 34 if day else 50), flat=.5); lo = pts[0][1]; H.puff(H.round_off([(pts[0][0] - 2, lo - 3), (pts[0][0] - 2, lo + 5), (76, lo + 5), (76, lo - 3)], 2), 9, B.mat('#8ca8f0', .8, soft=.1), y=-27, mid=(6, lo + 1), flat=.4)
        for x, z in (((-40, 38), (-10, 30), (30, 26), (56, 38), (14, 44)) if day else ((-14, 50), (14, 62), (30, 41), (56, 54), (-22, 36))): B.star(x, -35, z + 3, 5.4, B.mat('#ffe08a', .5, glow=.12), 2.4, bevel=.7)
    return go
def petal(): B.ball(0, 0, 0, 26, B.tint('col', '#ff8ab0', .5, coat=.35), 1, .4, .58)
def bench(): B.box(0, 0, 0, 96, 22, 13, B.mat('#cc6e5c', .55, coat=.3), 4.6); [B.box(k * 34, -11, 0, 5, 2, 9, gold(), .8) for k in (-1, 1)]
def sand(): B.blob([(-16, 0, 5, 9), (0, 0, 9, 12), (17, 0, 5, 9), (-8, -4, 4, 9), (9, -4, 4, 9)], B.mat('#f0cc84', .95, bump=.6, bump_size=40), res=1, stiff=2)
NEW = {'dl_bench': (bench, (-54, -12, 54, 12), 2.4), 'dl_sand': (sand, (-32, -8, 32, 24), 2.4), 'dl_petal': (petal, (-30, -19, 30, 19), 2.4), 'dl_bed~night': (bed(False), (-108, -6, 96, 104), 2.2), 'dl_bed~day': (bed(True), (-108, -6, 96, 104), 2.2), 'dl_quilt~night': (quilt(False), (-46, 14, 84, 86), 2.2), 'dl_quilt~day': (quilt(True), (-72, 2, 84, 66), 2.2),
    'dl_lift': (lift, (-56, -6, 56, 162), 2.2), 'dl_rocket': (rocket, (-36, -50, 36, 54), 2.6), 'dl_martian~up': (martian(True), (-26, -4, 26, 58), 3.2), 'dl_martian~down': (martian(False), (-26, -4, 26, 58), 3.2), 'dl_feelers': (feelers, (-16, -12, 16, 16), 3.2), 'dl_slice': (slice_, (-28, -20, 28, 30), 2.6), 'dl_cone': (cone, (-18, -28, 18, 30), 2.6), 'dl_iceman': (iceman, (-32, -4, 32, 58), 3.2), 'dl_mummy': (mummy, (-40, -5, 42, 106), 2.6), 'dl_mummyarm': (mummyarm, (-8, -10, 30, 10), 2.6), 'dl_tooth': (tooth, (-20, -32, 20, 22), 3.4), 'dl_brush': (brush, (-9, -35, 16, 37), 2.4), 'dl_radio': (radio, (-52, -36, 58, 80), 2.4), 'dl_bridge2': (redbridge, (-100, -48, 100, 68), 2.2), 'dl_torch': (torch, (-20, -13, 18, 13), 2.8), 'dl_sailboat': (sailboat, (-37, -20, 39, 56), 2.8), 'dl_bike': (bike, (-36, -18, 36, 36), 2.8),
    'dl_hull': (hull, (-118, -46, 118, 28), 2.2), 'dl_rig': (rig, (-54, 4, 80, 182), 2.), 'dl_helm': (helm, (-25, -25, 25, 25), 2.4), 'dl_parrot': (parrot(False), (-24, -28, 30, 68), 2.4), 'dl_parrot~talk': (parrot(True), (-24, -28, 30, 68), 2.4), 'dl_whale': (whale, (-58, -36, 88, 46), 2.4), 'dl_snowman': (snowman(False), (-50, -6, 50, 104), 2.6), 'dl_snowman~cool': (snowman(True), (-50, -6, 50, 104), 2.6), 'dl_straw': (straw, (-30, -10, 30, 24), 2.6), 'dl_flipper': (flipper, (-11, -27, 11, 9), 2.4), 'dl_bus': (bus, (-72, -16, 56, 50), 2.4), 'dl_cakehouse': (cakehouse, (-46, -10, 46, 118), 2.6), 'dl_tophat': (tophat, (-31, -26, 31, 24), 2.6), 'dl_cap': (cap, (-22, -12, 22, 20), 2.6), 'dl_door': (archdoor(70, 122), (-40, -6, 40, 128), 2.), 'dl_door~low': (archdoor(68, 72), (-40, -6, 40, 78), 2.), 'dl_brolly': (brolly, (-16, -28, 20, 72), 2.4), 'dl_monkey': (monkey, (-36, -5, 44, 86), 2.8), 'dl_cookie': (cookie, (-46, -46, 46, 46), 1.6), 'dl_star': (starlet, (-26, -26, 26, 26), 2.8), 'dl_soccer': (soccer, (-46, -46, 46, 46), 1.6), 'dl_mars': (smallmars, (-46, -46, 46, 46), 1.4), 'dl_soup': (soup, (-30, -24, 30, 18), 2.6, 18), 'dl_carrot': (carrot, (-9, -11, 9, 28), 2.4), 'dl_counter': (counter, (-128, -90, 128, 24), 1.6, 14)}
# name: (what, its box in units, pixels for a unit, how much the camera looks down, the light)
S = {'dl_kidhead': (kidhead, (-32, -26, 32, 34), 3.), 'dl_rope': (rope, (-76, -8, 76, 74), 2.2), 'dl_log': (log, (-76, -8, 76, 68), 2.2), 'dl_branch': (branch, (-84, -8, 84, 68), 2.2), 'dl_frame': (frame, (-72, -8, 72, 142), 2.2), 'dl_bell': (bell, (-34, -62, 34, 8), 2.4), 'dl_sign': (sign, (-36, -8, 38, 70), 2.4), 'dl_bridge': (bridge, (-86, -20, 86, 76), 2., 16), 'dl_floor': (floor, (-262, -72, 262, 240), 1.5, 14.2, .62), 'dl_cup': (cup, (-54, -8, 54, 108), 2.2), 'dl_hat': (hat, (-66, -12, 66, 110), 2.),
     **{'dl_peg_' + k: (peg(k), (-22, -6, 22, 106), 2.6) for k in PEG}, **{'dl_carriage~' + k: (carriage(k), (-112, -6, 112, 118), 2.2) for k in ('shut', 'open', 'view')}, 'dl_dino': (dino, (-112, -10, 78, 152), 2.), 'dl_dinohead': (dinohead, (-36, -28, 40, 30), 2.4), 'dl_robot': (robot, (-44, -8, 44, 134), 2.2), 'dl_glove': (glove, (-24, -26, 38, 46), 3.), 'dl_mouse': (mouse, (-34, -20, 26, 28), 2.6), 'dl_knot': (knot, (-48, -48, 48, 48), 2.6)}
S.update(NEW)
if __name__ == '__main__':
    import traceback
    folder, names = sys.argv[1], sys.argv[2].split(',') if len(sys.argv) > 2 else list(S); k = float(os.environ.get('PX', 1))
    for n in names:
        fn, box, px, *p = S[n]
        try: B.render(n, fn, folder, box=box, px=px * k, pitch=p[0] if p else 8, light=p[1] if len(p) > 1 else 1., outline=1.2); print('OK', n, flush=True)
        except Exception: traceback.print_exc()
    B.look(folder, [n for n in names if os.path.exists(os.path.join(folder, n + '.json'))], os.path.join(folder, 'sheet.jpg'))
