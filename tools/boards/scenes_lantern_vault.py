"""The places of The Card Vault (src/ui/deep/vault_art.js, vault_art2.js): the room in front of the round door, once of stone and brass (the Village), once of ice-blue crystal (the
Crystal Cave), and the hall of the level map for both.   tools/boards/blend.sh tools/boards/scenes_lantern_vault.py room,cave,map,map_cave      (SAMPLES=10 PX=1 for a quick look, OUT=<folder>)
room, cave: 560 x 560, pitch 22. The hole of the door has its middle at (172, 100), radius 84; the candle stands at (46, 182); the wall ends at 194, below it the table for the cards: calm.
map: 560 x 560, pitch 30; the stones of the levels lie between x 60-500, y 170-330, the lower part is covered by the card of the level."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B, scene as S, wood_kit as W
from scenes_lantern_courier import shot, light
pi, cos, sin = math.pi, math.cos, math.sin
P = {'a': math.radians(22), 'base': 194}


def gy(line): return (560 - line) / sin(P['a'])      # the ground under a line of the picture
def wz(line): return (P['base'] - line) / cos(P['a'])      # the height on the wall that is seen at this line
def glow(c, k=1.): return B.mat(c, .4, glow=k)
def gold(c='#e2a244', r=.32): return B.mat(c, r, coat=.4, metal=.4)


def bricks(y, cols, hole=None, top=-14, w=46, h=26, x0=-20, x1=580, seed=2):
    r = random.Random(seed); z, j = 0., 0; ms = [B.mat(c, .8, bump=.3, bump_size=5) for c in cols]; hh = h / cos(P['a'])
    while z < wz(top):
        x = x0 - (w / 2 if j % 2 else 0)
        while x < x1: q = w * r.uniform(.78, 1.22); (hole and hole(x + q / 2, z + hh / 2)) or B.box(x + q / 2, y + r.uniform(-1.4, 1.8), z + hh / 2, q - 1.8, 14, hh - 1.8, ms[r.randrange(len(ms))], 2.6); x += q
        z += hh; j += 1


def ringstones(cx, line, R, y, a_, b_, n=20, w=17):
    for i in range(n): a = 2 * pi * i / n; B.box(cx + cos(a) * (R + w / 2 - 1), y - 7, wz(line) + sin(a) * (R + w / 2 - 1) / cos(P['a']), w, 22, 2 * pi * (R + w / 2) / n - 1.6, a_ if i % 2 else b_, 3, rot=(0, -a, 0))


def table(cool):
    top = ('#6a4a80', '#604274', '#74528a') if cool else ('#9a5a38', '#8c5032', '#a6643e'); r = random.Random(3); y0, y1 = gy(590), gy(P['base']); x = -12
    if cool: top = ('#3f8698', '#387a8c', '#4892a2')
    while x < 575: w = r.uniform(58, 84); B.box(x + w / 2, (y0 + y1) / 2, -5, w - 1.6, y1 - y0, 10, B.mat(top[r.randrange(3)], .95, bump=.3, bump_size=2.2, second=B.darker(top[0], .16)), 1.4); x += w
    e = B.mat('#b8783c' if not cool else '#8ae0e4', .4, coat=.5, metal=0 if cool else .2); B.box(280, y1 - 4, 3, 600, 9, 9, e, 2.4)


def room(cool=False):
    P.update(a=math.radians(22), base=194); y = gy(194); cx, R, line = 172, 84, 100; hole = lambda x, z: math.hypot(x - cx, (z - wz(line)) * cos(P['a'])) < R + 15; cols = ('#94749a', '#86688e', '#a07ea4', '#8d6e94') if not cool else ('#3f7f92', '#387386', '#4a8c9c', '#437f95')
    B.box(280, y + 17, 200, 700, 6, 700, B.mat('#6a5270' if not cool else '#2f6678', .9)); B.cyl(cx, y + 13, wz(line), R + 4, 3, B.mat('#1a1222', .95), rot=(pi / 2, 0, 0), bevel=.2, n=96); bricks(y + 6, cols, hole); a_, b_ = (B.mat('#b498a8', .7, bump=.3), B.mat('#a0869a', .7, bump=.3)) if not cool else (B.mat('#7ad0d4', .3, coat=.7, glow=.05), B.mat('#5fb4c4', .3, coat=.7)); ringstones(cx, line, R, y, a_, b_)
    table(cool)
    # the bracket for the candle, a chain of lamps far to the right, small things between the panels
    if cool:
        for x, l, h, r_, c, q in ((262, 192, 64, 13, '#7af0e4', .16), (248, 193, 40, 10, '#c8a0ff', -.12), (272, 194, 30, 8, '#ffb0e4', .3), (6, 194, 58, 13, '#c8a0ff', -.1), (90, 194, 24, 7, '#7af0e4', .2), (556, 194, 70, 15, '#7af0e4', -.16)): W.crystal(x, y - 16, h, r_, c, q)
        light(255, y - 60, 60, 5, '#7af0ff', 16); light(20, y - 60, 60, 4, '#c8a0ff', 16); light(172, y - 260, 330, 80, '#c8f4ff', 60); light(470, y - 240, 300, 40, '#c8f4ff', 60)
    else:
        for x, h, c in ((262, 20, '#c8503a'), (262, 34, '#3f8a7a'), (262, 45, '#d8a03a')): B.box(x, y - 14, h - 10, 30 - (h - 20) * .3, 20, 12, B.mat(c, .6, coat=.2), 2); B.box(x, y - 24.6, h - 10, 5, 1, 12, gold('#ffd98a'), .3)
        light(172, y - 260, 330, 110, '#ffe2bc', 60); light(470, y - 240, 300, 60, '#ffd8b0', 60)
        for i in range(9): r = random.Random(i + 4); B.cyl(100 + r.uniform(-14, 12), y - r.uniform(12, 34), 1.4 + (i % 3) * 2, 5, 2.2, gold('#ffc640', .25), bevel=.7, rot=(r.uniform(-.2, .2), r.uniform(-.2, .2), 0))
    light(46, y - 60, wz(70), 13 if cool else 17, '#ffb866', 12); light(420, y - 160, 240, 12, '#ffc890' if not cool else '#a8e4ff', 40); light(280, gy(400), 520, 190, '#ffe0c0' if not cool else '#c0f0ff', 90)


def hall(cool=False):
    P.update(a=math.radians(30), base=176); y = gy(176); cols = ('#94749a', '#86688e', '#a07ea4', '#8d6e94') if not cool else ('#3f7f92', '#387386', '#4a8c9c', '#437f95'); cx, line, R = 462, 122, 46
    hole = lambda x, z: math.hypot(x - cx, (z - wz(line)) * cos(P['a'])) < R + 12; B.box(280, y + 17, 200, 700, 6, 900, B.mat('#6a5270' if not cool else '#2f6678', .9)); bricks(y + 6, cols, hole, top=-30, w=44, h=22)
    a_, b_ = (B.mat('#b498a8', .7, bump=.3), B.mat('#a0869a', .7, bump=.3)) if not cool else (B.mat('#7ad0d4', .3, coat=.7, glow=.05), B.mat('#5fb4c4', .3, coat=.7)); ringstones(cx, line, R, y, a_, b_, 16, 12)
    F = (pi / 2, 0, 0); z = wz(line); q = 1 / cos(P['a']); br, dk = (gold(), gold('#a4662c', .4)) if not cool else (B.mat('#8ae8e8', .14, coat=1, glow=.15), B.mat('#3d8298', .3, coat=.7))
    def door():
        B.cyl(0, 8, 0, R, 10, dk, rot=F, bevel=2, n=80); B.ring(0, 2, 0, R - 5, 4, br, rot=F); B.ring(0, 0, 0, R * .55, 2.4, br, rot=F); [B.tube([(-cos(a) * R * .5, -5, -sin(a) * R * .5), (cos(a) * R * .5, -5, sin(a) * R * .5)], 3, br) for a in (pi / 6, pi / 2, pi * 5 / 6)]; B.ball(0, -8, 0, 8.6, glow('#b880ff' if not cool else '#ffb0e0', .8), 1, .5, 1)
        for i in range(14): a = 2 * pi * i / 14; B.ball(cos(a) * (R - 5), -3, sin(a) * (R - 5), 2.2, gold('#ffd98a') if not cool else glow('#d0fff8', .4), 1, .7, 1)
    o = B.group(door, cx, y, z); o and hasattr(o, 'scale') and setattr(o, 'scale', (1, 1, q))
    # the floor of big stones, a carpet to the door
    r = random.Random(6); fl = [B.mat(c, .75, bump=.3, bump_size=4) for c in (('#c49a78', '#b88e70', '#cfa684', '#bc9474') if not cool else ('#5ea4ac', '#5598a4', '#6cb0b4', '#589ca2'))]; yy, j = y, 0
    while yy > gy(590):
        d = 52; x = -30 - (j % 2) * 34
        while x < 590: w = r.uniform(60, 84); B.box(x + w / 2, yy - d / 2, -5 + r.uniform(-.6, .6), w - 2, d - 2, 10, fl[r.randrange(4)], 2.6); x += w
        yy -= d; j += 1
    [B.box(cx, y - 8 - i * 13, 4.5 - i * 3, 120 + i * 14, 15, 9 + 0 * i, a_ if i % 2 else b_, 2) for i in range(2)]
    # torches, a shelf of finds, candles and coins
    for x in (52, 372):
        zz = wz(128); B.tube([(x, y - 3, zz), (x, y - 12, zz + 5), (x, y - 13, zz + 13)], 2.2, dk); B.lathe([(3, 0), (8, 6), (9, 10), (7, 10)], br, x, y - 13, zz + 12, curve=False); B.lathe([(0, 0), (6, 5), (6.4, 11), (3, 20), (0, 28)], glow('#ff9a34' if not cool else '#74f0ff', 2.6), x, y - 13, zz + 20); B.lathe([(0, 0), (3, 4), (3, 9), (0, 16)], glow('#fff0b0', 4), x, y - 17, zz + 21); light(x, y - 34, zz + 34, 11, '#ffae5a' if not cool else '#8aeaff', 7)
    if cool:
        for x, l, h, w, c, k in ((22, 196, 70, 15, '#7af0e4', -.1), (44, 200, 44, 11, '#c8a0ff', .2), (8, 206, 40, 10, '#ffb0e4', -.2), (96, 184, 34, 9, '#7af0e4', .1), (540, 212, 64, 14, '#c8a0ff', .1), (524, 220, 36, 9, '#7af0e4', -.2), (300, 182, 30, 8, '#c8a0ff', .1), (318, 184, 20, 6, '#7af0e4', .2), (14, 330, 34, 10, '#c8a0ff', -.2), (546, 334, 40, 11, '#7af0e4', .2)): W.crystal(x, gy(l), h, w, c, k)
    else:
        wd = B.mat('#8a5630', .55, coat=.2, bump=.25, bump_size=3); zz = wz(124)
        B.box(190, y - 10, zz, 176, 20, 5, wd, 1.4); [B.box(x, y - 8, zz - 8, 5, 14, 12, wd, 1.4) for x in (116, 264)]
        for i, (x, h, c) in enumerate(((112, 24, '#c8503a'), (121, 27, '#3f8a7a'), (130, 22, '#d8a03a'), (139, 26, '#5a6ab0'), (148, 23, '#b0507a'))): B.box(x, y - 10, zz + 2.5 + h / 2, 7.4, 15, h, B.mat(c, .6, coat=.2), 1.4); B.box(x, y - 18, zz + 2.5 + h * .7, 7.6, .8, 2, gold('#ffd98a'), .2)
        B.lathe([(8, 0), (4, 3), (3.4, 8), (10, 14), (11, 24), (9.6, 24)], gold('#f0b43a', .25), 184, y - 10, zz + 2.5, curve=False); B.lathe([(6, 0), (13, 7), (13, 15), (7, 22), (6, 26), (7.4, 27)], B.mat('#4a9ab0', .2, coat=1), 218, y - 10, zz + 2.5); B.ball(250, y - 10, zz + 13, 10.4, B.mat('#a8d8f4', .06, coat=1, glow=.25)); B.lathe([(8, 0), (6, 3), (0, 4)], wd, 250, y - 10, zz + 2.5, curve=False)
        b = B.mat('#8a5630', .6, coat=.2, bump=.3, bump_size=4)      # a small open chest on the left, coins round it
        bx, by = 40, gy(212); B.box(bx, by, 13, 56, 34, 26, b, 3); [B.box(bx + k * 22, by, 13, 5, 35.6, 27, gold(), 1) for k in (-1, 1)]; B.box(bx, by + 19, 36, 56, 10, 26, b, 4, rot=(-.5, 0, 0)); [B.cyl(bx + r.uniform(-20, 20), by + r.uniform(-10, 10), 27 + r.uniform(0, 5), 6, 2, gold('#ffc640', .25), bevel=.6, rot=(r.uniform(-.5, .5), r.uniform(-.5, .5), 0)) for _ in range(22)]
        for _ in range(16): B.cyl(bx + r.uniform(-34, 52), by - r.uniform(20, 46), 1.4, 5, 2, gold('#ffc640', .25), bevel=.6)
    light(280, y - 380, 460, 300, '#ffe4c8' if not cool else '#cdf4ff', 80)


ALL = {'room': (lambda: room(False), dict(pitch=22, moon=.35, air=.5)), 'cave': (lambda: room(True), dict(pitch=22, moon=.4, air=.6)), 'map': (lambda: hall(False), dict(pitch=30, moon=.4, air=.55)), 'map_cave': (lambda: hall(True), dict(pitch=30, moon=.4, air=.6))}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): shot('lantern_vault_' + n, ALL[n][0], h=560, **ALL[n][1])
