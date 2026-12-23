"""The backgrounds of The Clock Workshop (src/ui/deep/workshop_art.js): a clockwork doll's house without a front wall, at night with warm lamps; the same house for robots; Leo's workbench.
  tools/boards/blend.sh tools/boards/scenes_lantern_workshop.py house,city,map      (SAMPLES=10 PX=1 for a quick look, OUT=<folder>)
house, city: 560 x 252, pitch 10. Places on the board (x, y from the top): roof tip (188, -6), attic floor 106, lower ceiling 114, lower floor 226, walls at x 10, 153, 211, 351; the garden from x 358.
What moves (hall clock, lamps, dolls, the things of level 2) is drawn on top by the game: keep x 154-190 of the hall, the middle of the rooms and the places of the things calm."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B, scene as S
from scenes_lantern_courier import shot, light, L
pi, cos, sin = math.pi, math.cos, math.sin
A = math.radians(10); FRONT = 26 / sin(A); DEEP = 58; BACK = FRONT + DEEP; H = 252


def Z(y, depth=FRONT): return (H - y - depth * sin(A)) / cos(A)          # the height of a point that is seen at y (from the top) and stands at this depth
def ground(y): return (H - y) / sin(A)
def wood(c, coat=.2, k=.12): return B.mat(c, .5, coat=coat, bump=.2, bump_size=3, second=B.darker(c, k))
def panel(x0, y0, x1, y1, depth, m, d=4, r=1.2): z0, z1 = Z(y1, depth), Z(y0, depth); return B.box((x0 + x1) / 2, depth, (z0 + z1) / 2, x1 - x0, d, z1 - z0, m, r)
def glow(c, k=1.): return B.mat(c, .4, glow=k)


def night(city):
    hills = ('#35566a', '#2c4a5c') if not city else ('#33406e', '#2a345e')
    B.box(280, 90, -13.4, 1400, 500, 20, B.mat('#5c9c62' if not city else '#56808a', .9, bump=.3, bump_size=3, second='#3d7350' if not city else '#466c7c'), 0)
    B.box(420, ground(241), -3, 900, 72, 2.4, B.mat('#c8a676' if not city else '#a9b4cc', .8, bump=.3, bump_size=8, second='#b38f60' if not city else '#97a3be'), 1)
    if city:
        rnd = random.Random(5)
        for i in range(11):
            x = 340 + i * 23; w = 17 + rnd.random() * 9; h = 62 + rnd.random() * 74; y = 1100 + (i % 2) * 90; z0 = -y * sin(A) / cos(A) + 40; B.box(x, y, z0 + h / 2, w, 20, h, B.mat(('#3c4c86', '#465a98', '#35437a')[i % 3], .5, coat=.3), 2)
            for a in range(int(h / 11) - 1):
                for b in range(int(w / 7)):
                    if rnd.random() < .55: B.box(x - w / 2 + 4.6 + b * 7, y - 11, z0 + 8 + a * 11, 3.4, 1.4, 5.4, glow(('#ffd98a', '#9fe6ff', '#ffe9b8')[rnd.randrange(3)], .85), 0)
    else:
        for x, w, h, c in ((380, 170, 58, hills[0]), (520, 190, 46, hills[1]), (450, 150, 36, '#3c6470')): B.ball(x, 1000, -1000 * sin(A) + 26, 1, B.mat(c, .9), w / 2, 60, h)
    B.ball(524, 1500, (H - 34 - 1500 * sin(A)) / cos(A), 15, glow('#fff0bc', 1.15)); rnd = random.Random(3)
    for i in range(46): x, y = rnd.random() * 560, rnd.random() * 128; math.hypot(x - 524, y - 34) > 24 and B.ball(x, 1600, (H - y - 1600 * sin(A)) / cos(A), .5 + rnd.random() * .75, glow('#fff4d0', 1.6))


def garden(city):
    y = ground(213); leaf = '#3f8a56' if not city else '#3f9a90'
    B.tube([(392, y, 0), (391, y, 30), (394, y, 52)], 5.4, wood('#7a4e30')); B.tube([(393, y, 34), (403, y - 3, 50)], 2.6, wood('#7a4e30'))
    if city:
        for q in range(3): B.ball(393, y, 58 + q * 17, 25 - q * 6, B.mat(leaf, .7, bump=.5, bump_size=9, second=B.lighter(leaf, .16)), 1, 1, .72)
    else: B.blob([(376, y, 62, 19), (394, y - 5, 74, 23), (412, y, 62, 18), (392, y - 8, 56, 18), (404, y, 86, 15), (384, y, 84, 15)], B.mat(leaf, .75, bump=.6, bump_size=8, second=B.lighter(leaf, .14)))
    post = wood('#c79a66') if not city else B.mat('#c4d0ea', .35, coat=.6, metal=.2)
    for i in range(8): x = 436 + i * 16; B.box(x, y + 10, 12, 6, 3.4, 24, post, 1.6); B.ball(x, y + 10, 25, 3.1, post if not city else glow('#8fe8ff', .9))
    for z in (8, 18): B.box(492, y + 12, z, 122, 2.6, 4, post, 1)
    B.blob([(536, y - 6, 9, 13), (550, y - 6, 12, 16), (523, y - 8, 6, 9)], B.mat(B.darker(leaf, .12), .8, bump=.5, bump_size=9, second=leaf))
    for i, (x, c) in enumerate(((376, '#f28ab0'), (384, '#ffd24a'), (404, '#b48af0'), (456, '#f28ab0'), (520, '#ffd24a'))): B.tube([(x, y - 22, 0), (x, y - 22, 6)], .7, B.mat('#4a8a48', .8)); B.ball(x, y - 22, 7, 2.5, B.mat(c, .5, soft=.3))
    light(452, y - 90, 90, 7, '#c4d4ff', 20); light(150, -60, 230, 62, '#ffd8b0', 40)


def shell(city):
    dark, beam = ('#6e4226', '#9c6236') if not city else ('#46568a', '#7f90bc'); w1, w2, w3, w4 = ('#d9a878', '#f3d49c', '#e2b384', '#a9cbb0') if not city else ('#9cc4da', '#c4b2de', '#ccd6e8', '#eec09a')
    M = (lambda c: wood(c)) if not city else (lambda c: B.mat(c, .4, coat=.5)); W = lambda c: B.mat(c, .85, bump=.12, bump_size=5, second=B.lighter(c, .12))
    # back walls and floors
    panel(8, 108, 153, 214, BACK, W(w2)); panel(153, 108, 211, 214, BACK, W(w3)); panel(211, 108, 353, 214, BACK, W(w4))
    pts = [(10, Z(107, BACK)), (188, Z(-4, BACK)), (366, Z(107, BACK))]; B.flat(pts, 4, W(w1), y=BACK, bevel=.4)
    for x in range(48, 340, 26): top = 3 + abs(x - 188) * .64; B.box(x, BACK - 2.6, (Z(104, BACK) + Z(top, BACK)) / 2, 1.5, 1.4, Z(top, BACK) - Z(104, BACK), M(B.darker(w1, .16)), .4)
    z0 = Z(226); fl = M('#b87a46' if not city else '#8b9ac2')
    for i in range(6): B.box(181, FRONT + 5 + i * 10, z0 - 2, 352, 9.4, 4, fl, .8)
    for i in range(6): B.box(188, FRONT + 5 + i * 10, Z(106) - 2, 316, 9.4, 4, M('#a86c3c' if not city else '#7384b2'), .8)
    B.box(181, FRONT - 2, Z(111), 366, 6, 8.4, M(beam), 1.8); B.box(181, FRONT - 2, Z(229), 366, 7, 6, M(dark), 1.8)
    for x, c in ((8, beam), (153, beam), (211, beam), (353, beam)): B.box(x, (FRONT + BACK) / 2, (Z(113) + z0) / 2, 5.4, DEEP + 6, Z(113) - z0, M(c), 1.6)
    for a, b, d in ((8, 153, w2), (153, 211, w3), (211, 353, w4)): B.box((a + b) / 2, BACK - 3, z0 + 7, b - a, 3, 9, M(B.darker(d, .3)), 1); B.box((a + b) / 2, BACK - 3, z0 + 34, b - a, 1.6, 1.8, M(B.darker(d, .22)), .5) if not city else None
    # the roof
    tile = '#d2502e' if not city else '#5f78c8'; T = B.mat(tile, .55, coat=.25, bump=.3, bump_size=6, second=B.darker(tile, .16)); sx, sz = 188 - (-6), Z(-8) - Z(114); ln = math.hypot(sx, sz); an = math.atan2(sz, sx)
    for k in (-1, 1):
        cx, cz = 188 + k * sx / 2, (Z(-8) + Z(114)) / 2; B.box(cx, (FRONT + BACK) / 2 + 2, cz, ln, DEEP + 16, 7, T, 2, rot=(0, k * an, 0))
        B.box(188 + k * sx / 2, FRONT - 8, cz - 1, ln, 5, 10, M(B.lighter(beam, .1)), 1.8, rot=(0, k * an, 0))
        for i in range(14): q = (i + .5) / 14; B.cyl(188 + k * sx * q, FRONT - 9, Z(-8) - sz * q + 4.8, 5.4, 6, T, bevel=1, rot=(pi / 2, 0, 0), n=20)
    # the ladder in the hall
    for x in (191, 207): B.tube([(x, FRONT + 30, z0), (x, FRONT + 30, Z(97))], 1.7, M('#8a5630' if not city else '#dfe8fa'))
    for i in range(10): z = z0 + 9 + i * 12.6; B.tube([(191, FRONT + 30, z), (207, FRONT + 30, z)], 1.3, M('#a86c3c' if not city else '#b9c8ea'))
    for x, y, p in ((214, 46, 5.2), (81, 134, 5.6), (282, 134, 5.6), (176, 126, 3.)): light(x, FRONT + 10, Z(y), p * 2.1, '#ffc478' if not city else '#ffd9a8', 7)


def window(x, y, w, h, city=False): z = Z(y, BACK); m = wood('#fff2da') if not city else B.mat('#eef4ff', .4, coat=.5); B.box(x, BACK - 3, z, w, 3, h, B.mat('#2f468e', .15, coat=1, glow=.16), 1); B.ring(x, BACK - 3, z, 1, .1, m); [B.box(x + k * w / 2, BACK - 5, z, 3.2, 4, h + 4, m, 1) for k in (-1, 0, 1)]; [B.box(x, BACK - 5, z + k * h / 2, w + 5, 4, 3.2, m, 1) for k in (-1, 1)]


def house():
    night(False); garden(False); shell(False); z0, za = Z(226), Z(106)
    # attic: round window, suitcases, a picture
    B.cyl(152, BACK - 3, Z(46, BACK), 12.5, 3, B.mat('#2f468e', .15, coat=1, glow=.2), rot=(pi / 2, 0, 0)); B.ring(152, BACK - 5, Z(46, BACK), 13, 2, wood('#fff2da'), rot=(pi / 2, 0, 0)); B.box(152, BACK - 5, Z(46, BACK), 1.8, 2.4, 25, wood('#fff2da'), .5); B.box(152, BACK - 5, Z(46, BACK), 25, 2.4, 1.8, wood('#fff2da'), .5)
    for x, z, w, h, c in ((78, 6, 30, 12, '#a8623a'), (77, 16.6, 24, 9, '#4f86a0')): B.box(x, BACK - 16, za + z, w, 16, h, B.mat(c, .55, coat=.3), 2.4); [B.box(x + k * w * .28, BACK - 24.4, za + z, 2.2, 1.4, h, B.mat('#e8c06a', .3, metal=.7), .5) for k in (-1, 1)]
    # kitchen: stove, window, a shelf with jars, tiles, a towel
    B.box(32, BACK - 14, z0 + 17, 34, 24, 34, B.mat('#f1eadd', .3, coat=.6), 3); B.box(32, BACK - 26.6, z0 + 14, 24, 2, 15, B.mat('#5a4038', .4), 2); B.box(32, BACK - 27.6, z0 + 14, 18, 1.4, 9, glow('#ff9a3e', 1.4), 1.4); [B.cyl(22 + i * 10, BACK - 27, z0 + 28, 1.9, 2.4, B.mat('#c8583a', .3, coat=.6), rot=(pi / 2, 0, 0)) for i in range(3)]; B.box(32, BACK - 14, z0 + 35, 37, 27, 3, B.mat('#6e7486', .3, coat=.5), 1.2)
    B.lathe([(6, 0), (9, 2), (9.4, 9), (8, 11), (0, 13)], B.mat('#4a9ab0', .25, coat=1), 27, BACK - 14, z0 + 36.5); B.ball(27, BACK - 14, z0 + 50, 1.8, B.mat('#e8c06a', .3, metal=.6)); B.tube([(35, BACK - 14, z0 + 41), (41, BACK - 14, z0 + 45)], 1.6, B.mat('#4a9ab0', .25, coat=1))
    window(84, 154, 34, 22); B.box(132, BACK - 7, Z(150, BACK), 30, 12, 3, wood('#a86c3c'), 1)
    for i, c in enumerate(('#d8583a', '#f0c04a', '#6aa868')): B.lathe([(3.4, 0), (4, 2), (4, 7), (2.8, 9), (2.8, 10), (0, 10)], B.mat(c, .25, coat=1), 122 + i * 10, BACK - 8, Z(150, BACK) + 1.6)
    # library: bookcase, picture, carpet
    x0, m = 329, wood('#8a5630'); B.box(x0, BACK - 9, z0 + 40, 40, 14, 80, wood('#5e3820'), 1.6); [B.box(x0, BACK - 13, z0 + 2 + k * 19.4, 40, 16, 2.6, m, .8) for k in range(5)]; [B.box(x0 + k * 19, BACK - 13, z0 + 40, 3, 16, 80, m, .8) for k in (-1, 1)]; rnd = random.Random(8); cols = ('#c8443c', '#3f78b0', '#e8b23c', '#5a9a58', '#8a5ab0', '#e08a4a', '#4aa0a0')
    for k in range(4):
        x = x0 - 16
        while x < x0 + 15: w = 3 + rnd.random() * 2.2; h = 11 + rnd.random() * 4.4; B.box(x + w / 2, BACK - 16, z0 + 3.4 + k * 19.4 + h / 2, w - .5, 10, h, B.mat(cols[rnd.randrange(7)], .55, coat=.2), .7, rot=(0, .12 if rnd.random() < .12 else 0, 0)); x += w
    B.box(246, BACK - 4, Z(158, BACK), 32, 3, 24, wood('#d8a24a'), 1.4); B.box(246, BACK - 6, Z(158, BACK), 26, 1.4, 18, B.mat('#8fc4d8', .7), .6); B.ball(240, BACK - 6.6, Z(163, BACK), 1, B.mat('#5a9a58', .8), 9, .6, 6); B.ball(254, BACK - 6.9, Z(163, BACK), 1, B.mat('#4a8a58', .8), 6, .6, 4.4); B.ball(251, BACK - 6.8, Z(153, BACK), 2.4, B.mat('#ffe08a', .5))
    for r, c in ((1, '#a8443c'), (.8, '#f0d09a'), (.66, '#b8564a')): B.cyl(272, FRONT + 30, z0 + .5 + (1 - r) * 1.2, 44 * r, 1, B.mat(c, .95), bevel=.3).scale = (1, .5, 1)
    B.cyl(66, FRONT + 26, z0 + .6, 30, 1, B.mat('#6aa0a8', .95), bevel=.3).scale = (1, .5, 1); B.cyl(66, FRONT + 26, z0 + 1, 23, 1, B.mat('#a8d0cc', .95), bevel=.3).scale = (1, .5, 1)


def city():
    night(True); garden(True); shell(True); z0, za = Z(226), Z(106); steel = B.mat('#dfe7f6', .35, coat=.6, metal=.15); dk = B.mat('#42517e', .4, coat=.4)
    # lab: round screen, bench with flasks
    B.cyl(152, BACK - 3, Z(46, BACK), 13, 4, dk, rot=(pi / 2, 0, 0)); B.cyl(152, BACK - 6, Z(46, BACK), 10.5, 2, glow('#7fe6d8', .8), rot=(pi / 2, 0, 0)); B.tube([(144, BACK - 8, Z(47, BACK)), (149, BACK - 8, Z(47, BACK)), (152, BACK - 8, Z(40, BACK)), (155, BACK - 8, Z(52, BACK)), (158, BACK - 8, Z(47, BACK)), (161, BACK - 8, Z(47, BACK))], .8, glow('#ffffff', 1.5))
    B.box(80, BACK - 14, za + 12, 34, 16, 3, steel, 1); [B.box(80 + k * 14, BACK - 14, za + 5, 3, 12, 11, dk, .8) for k in (-1, 1)]
    for x, c, s in ((70, '#7ae08a', 1.), (82, '#ff8ab0', .8), (92, '#ffd24a', .7)): B.lathe([(0, 0), (6 * s, 0), (6.4 * s, 2 * s), (2 * s, 9 * s), (2 * s, 13 * s), (2.6 * s, 14 * s)], B.mat(c, .1, coat=1, glow=.35), x, BACK - 14, za + 13.6)
    # charging room: the station with its bolt, cables, a round light
    B.box(38, BACK - 10, z0 + 34, 44, 16, 64, steel, 6); B.box(38, BACK - 19, z0 + 36, 32, 3, 48, B.mat('#2f9a78', .3, coat=.6, glow=.25), 4); B.flat([(41, z0 + 56), (27, z0 + 35), (37, z0 + 35), (33, z0 + 16), (49, z0 + 40), (39, z0 + 40)], 3, glow('#ffe46a', 1.4), y=BACK - 22, bevel=.6); [B.ball(24 + i * 9.4, BACK - 19, z0 + 63, 1.7, glow(('#7ae08a', '#ffd24a', '#ff8a7a', '#7ae08a')[i], 1.3)) for i in range(4)]
    B.tube([(60, BACK - 12, z0 + 20), (72, BACK - 10, z0 + 6), (84, BACK - 8, z0 + 22), (92, BACK - 6, z0 + 48)], 1.8, dk); window(112, 154, 40, 22, True)
    # workshop: board with tools, shelf, gears on the wall
    B.box(246, BACK - 4, Z(158, BACK), 46, 3, 30, B.mat('#b98a62', .8, bump=.2), 1.4); zt = Z(158, BACK)
    B.tube([(230, BACK - 7, zt - 9), (230, BACK - 7, zt + 6)], 1.5, B.mat('#c8583a', .4, coat=.5)); B.box(230, BACK - 7, zt + 8, 10, 4, 5, B.mat('#aeb8d0', .3, metal=.6), 1.2); B.tube([(244, BACK - 7, zt - 10), (244, BACK - 7, zt + 5)], 1.7, B.mat('#aeb8d0', .3, metal=.6)); B.ring(244, BACK - 7, zt + 8, 4, 1.6, B.mat('#aeb8d0', .3, metal=.6), rot=(pi / 2, 0, 0)); B.tube([(259, BACK - 7, zt - 9), (259, BACK - 7, zt)], 2.2, B.mat('#ffd24a', .4, coat=.5)); B.tube([(259, BACK - 7, zt), (259, BACK - 7, zt + 10)], .9, B.mat('#aeb8d0', .3, metal=.6))
    for x, y, r, c in ((330, 150, 11, '#e8b23c'), (314, 165, 7.4, '#aeb8d0'), (337, 171, 7, '#e07a4a')):
        g = B.mat(c, .35, coat=.4, metal=.45); z = Z(y, BACK); B.ring(x, BACK - 6, z, r * .72, r * .26, g, rot=(pi / 2, 0, 0)); [B.box(x + cos(k * pi / 4) * r, BACK - 6, z + sin(k * pi / 4) * r, r * .36, 4, r * .36, g, .6, rot=(0, -k * pi / 4, 0)) for k in range(8)]; B.cyl(x, BACK - 6, z, r * .2, 5, dk, rot=(pi / 2, 0, 0))
    B.box(332, BACK - 12, z0 + 13, 34, 18, 26, B.mat('#c8583a', .4, coat=.5), 2.6); [B.box(332, BACK - 21.6, z0 + 6 + i * 8, 29, 2, 6.4, B.mat('#e07a5a', .4, coat=.5), 1) for i in range(3)]; [B.box(332, BACK - 23, z0 + 6 + i * 8, 8, 1.6, 1.8, steel, .5) for i in range(3)]


def bench():
    """The ground of the level map: the table of a clockmaker, seen from above; the stones of the map lie on it (y 130-300), the lower part is behind a card."""
    a = math.radians(34); far = (560 - 150) / sin(a); zz = lambda y, d: (560 - y - d * sin(a)) / cos(a)
    for i, c in enumerate(('#d89c5e', '#cf9152', '#e0a96c') * 4): B.box(280, far / 9 * (i + .5) - 40, -8, 760, far / 9 - 1.4, 16, B.mat(c, .8, bump=.2, bump_size=3, second=B.darker(c, .08)), 2.4) if i < 10 else None
    B.box(280, far - 2, 3, 760, 12, 12, wood('#8a5630'), 3); d = far + 30; B.box(280, d + 6, 60, 900, 6, 420, B.mat('#9a5f3a', .85, bump=.15, bump_size=4, second='#87502f'), 0)
    for x in range(-20, 600, 40): B.box(x, d + 1, 60, 2, 3, 420, B.mat('#7a4628', .8), .6)
    z = zz(106, d); B.box(66, d, z, 74, 4, 58, B.mat('#26387e', .2, coat=1, glow=.2), 1); [B.box(66 + k * 37, d - 3, z, 6, 6, 64, wood('#e2b070'), 1.6) for k in (-1, 0, 1)]; [B.box(66, d - 3, z + k * 30, 82, 6, 6, wood('#e2b070'), 1.6) for k in (-1, 0, 1)]; rnd = random.Random(2); [B.ball(36 + rnd.random() * 60, d - 3, z - 24 + rnd.random() * 48, .9, glow('#fff4d0', 1.8)) for _ in range(9)]; B.ball(82, d - 3, z + 12, 7, glow('#fff0bc', 1.2))
    gold = B.mat('#e6b14a', .3, coat=.6, metal=.55); steel = B.mat('#cfc8bc', .4, coat=.4, metal=.35)
    def clock(x, y, r, c, hh):
        z = zz(y, d); q = (pi / 2, 0, 0); B.cyl(x, d - 4, z, r, 10, B.mat(c, .4, coat=.6), rot=q, bevel=2.4); B.cyl(x, d - 10, z, r * .82, 3, B.mat('#fff6de', .5), rot=q)
        for i in range(12): B.box(x + sin(i * pi / 6) * r * .68, d - 12, z + cos(i * pi / 6) * r * .68, 1.6, 1.4, r * .14, B.mat('#6a4420', .5), .4, rot=(0, i * pi / 6, 0))
        for ang, ln, w in ((hh * pi / 6, .42, 3), (hh % 1 * 2 * pi, .6, 2)): B.tube([(x, d - 13, z), (x + sin(ang) * r * ln, d - 13, z + cos(ang) * r * ln)], w * r / 34, B.mat('#3a2212', .5))
        B.ball(x, d - 14, z, r * .09, B.mat('#c8443c', .4))
    clock(208, 112, 19, '#4f86a8', 8.); clock(366, 112, 20, '#c8583a', 10.25); clock(484, 104, 35, '#d8a23a', 9.)
    def gear(x, y, r, m, h=6):
        q = (560 - y) / sin(a); B.ring(x, q, h / 2, r * .74, r * .2, m); [B.box(x + cos(k * pi / 5) * r, q + sin(k * pi / 5) * r, h / 2, r * .3, r * .3, h, m, .8, rot=(0, 0, k * pi / 5)) for k in range(10)]; [B.box(x, q, h / 2, r * 1.5, r * .18, h * .6, m, .6, rot=(0, 0, k * pi / 3)) for k in range(3)]; B.cyl(x, q, h / 2, r * .22, h * 1.2, m)
    gear(30, 206, 22, gold); gear(56, 262, 13, steel); gear(534, 214, 20, steel); gear(516, 268, 14, gold); gear(208, 318, 13, gold); gear(352, 176, 9, steel)
    q = (560 - 300) / sin(a); B.tube([(22, q, 4), (74, q + 26, 4)], 3.4, wood('#c8443c')); B.tube([(74, q + 26, 4), (96, q + 37, 4)], 1.5, steel); q = (560 - 312) / sin(a); B.tube([(470, q + 10, 3), (548, q + 26, 3)], 2.4, steel); B.ring(464, q + 9, 3, 7, 2.4, steel)
    q = (560 - 178) / sin(a); B.lathe([(12, 0), (13, 3), (5, 6), (3, 10), (3, 46)], gold, 118, q + 40, 0, curve=False); B.lathe([(20, 0), (11, 18), (0, 20)], B.mat('#3f8a6a', .4, coat=.6), 118, q + 40, 44, curve=False); B.ball(118, q + 40, 46, 7, glow('#fff0b8', 3)); light(118, q + 14, 44, 12, '#ffcf8a', 10); light(280, q - 160, 330, 190, '#ffe0b8', 70)
    for x, y, s in ((236, 300, 1), (420, 322, .8), (90, 322, .7), (318, 326, .6)): B.cyl(x, (560 - y) / sin(a), 2, 4 * s, 4, gold)


SKY = [(0, '#182254'), (70, '#26366e'), (150, '#525c92'), (252, '#7876a0')]
ALL = {'house': (house, dict(h=252, pitch=10, sky=SKY, moon=.9, air=.85)), 'city': (city, dict(h=252, pitch=10, sky=SKY, moon=.9, air=.85)), 'map': (bench, dict(h=560, pitch=34, sky=None, moon=.6, air=.7))}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): shot('lantern_workshop_' + n, ALL[n][0], **ALL[n][1])
