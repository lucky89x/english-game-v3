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
# name: (what, its box in units, pixels for a unit, how much the camera looks down, the light)
S = {'dl_kidhead': (kidhead, (-32, -26, 32, 34), 3.), 'dl_rope': (rope, (-76, -8, 76, 74), 2.2), 'dl_log': (log, (-76, -8, 76, 68), 2.2), 'dl_branch': (branch, (-84, -8, 84, 68), 2.2), 'dl_frame': (frame, (-72, -8, 72, 142), 2.2), 'dl_bell': (bell, (-34, -62, 34, 8), 2.4), 'dl_sign': (sign, (-36, -8, 38, 70), 2.4), 'dl_bridge': (bridge, (-86, -20, 86, 76), 2., 16), 'dl_floor': (floor, (-262, -72, 262, 240), 1.5, 14.2, .62), 'dl_cup': (cup, (-54, -8, 54, 108), 2.2), 'dl_hat': (hat, (-66, -12, 66, 110), 2.),
     **{'dl_peg_' + k: (peg(k), (-22, -6, 22, 106), 2.6) for k in PEG}, **{'dl_carriage~' + k: (carriage(k), (-112, -6, 112, 118), 2.2) for k in ('shut', 'open', 'view')}, 'dl_dino': (dino, (-112, -10, 78, 152), 2.), 'dl_dinohead': (dinohead, (-36, -28, 40, 30), 2.4), 'dl_robot': (robot, (-44, -8, 44, 134), 2.2), 'dl_glove': (glove, (-24, -26, 38, 46), 3.), 'dl_mouse': (mouse, (-34, -20, 26, 28), 2.6), 'dl_knot': (knot, (-48, -48, 48, 48), 2.6)}
if __name__ == '__main__':
    import traceback
    folder, names = sys.argv[1], sys.argv[2].split(',') if len(sys.argv) > 2 else list(S); k = float(os.environ.get('PX', 1))
    for n in names:
        fn, box, px, *p = S[n]
        try: B.render(n, fn, folder, box=box, px=px * k, pitch=p[0] if p else 8, light=p[1] if len(p) > 1 else 1., outline=1.2); print('OK', n, flush=True)
        except Exception: traceback.print_exc()
    B.look(folder, [n for n in names if os.path.exists(os.path.join(folder, n + '.json'))], os.path.join(folder, 'sheet.jpg'))
