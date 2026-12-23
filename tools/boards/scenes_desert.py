"""Backgrounds of Bazaar Bargain."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B, scene as S, desert_kit as D
PI = math.pi

def bazaar_town():
    """The town and a lot of sand before it: the houses stand 330 under the top, 400 over the lower edge. The board shows the part that it needs."""
    F = 338      # what the lines below were first made for: a picture whose houses stand on 62
    D.hour('#fff0d6', 2.75, '#eaf2ff', .72); D.stage(sky=('#6fc0ea', '#ffeccb', .8), ground='#f2d29a', horizon=F + 100, second='#ebc588')
    S.hill(90, F + 92, 420, 26, '#f0cd92', 300); S.hill(420, F + 92, 480, 34, '#f4d6a0', 340); D.soft(S.cloud, 250, F + 190, .7); D.soft(S.cloud, 470, F + 206, .6); D.soft(S.cloud, 90, F + 300, 1.); D.soft(S.cloud, 380, F + 330, .9)
    D.house(18, F + 62, 70, 62, '#eec58e', dome='#4fb0ba', door=.2, windows=2); D.house(143, F + 62, 66, 52, '#f5d8aa', door=-.2, windows=2, trim='#c8683a'); D.house(210, F + 66, 74, 76, '#e9b884', dome='#e2845a'); D.house(283, F + 62, 62, 48, '#f7deb4', door=.18, windows=2, trim='#7a5ab0')
    D.house(350, F + 66, 82, 80, '#eec28c', trim='#c8683a'); D.house(420, F + 62, 62, 50, '#f9e3bc', door=-.18, windows=2); D.house(508, F + 62, 112, 70, '#e9b884', dome='#4fb0ba', door=.24)
    for x, c, g, k in ((106, '#d8483a', ('orange', 'lemon', 'apple'), 1), (297, '#3f9a94', ('fig', 'lime', 'orange'), 2), (452, '#e2a02a', ('apple', 'date', 'lemon'), 3)): D.stall(x, F + 50, 50, 46, c, '#fff0d2', g, k)
    y = S.y_of(F + 60); D.flags(174, S.up(70), 312, S.up(78), y - 4, 9, 9); D.flags(388, S.up(76), 456, S.up(66), y - 4, 5, 6)
    S.palm(22, F + 40, 122, .05); S.palm(538, F + 40, 100, -.06)
    for x, l, w in ((62, 38, 18), (508, 38, 20)): S.crate(x, F + l, w)
    D.pot(368, F + 40, 22); D.pot(384, F + 36, 16, '#8f6a9a'); D.pot(222, F + 42, 18, '#d88a4c'); D.soft(S.bush, 166, F + 44, 24, '#7ab05a', '#e8688a'); D.soft(S.bush, 520, F + 30, 26, '#7ab05a', '#e8688a')

def bazaar_desk():
    """The counter from a little above: planks for the baskets, a rail, a woven cloth that hangs down in front (564 wide, 356 high; the top is 140 of it)."""
    front, back = S.y_of(216), S.y_of(354); wood = [B.mat(c, .55, coat=.25, bump=.25, bump_size=3, second=B.darker(c, .1)) for c in ('#cf9558', '#c4874b', '#d6a064')]; n = 5; d = (back - front) / n
    for i in range(n): B.box(280, front + d * (i + .5), -6, 640, d - 1.6, 12, wood[i % 3], 1.6)
    B.box(280, front + 206, -40, 640, 400, 50, B.mat('#5a3018', .9), 0); B.cyl(280, front - 3, -2, 8, 640, B.mat('#dfa766', .4, coat=.5), rot=(0, 1.5708, 0), bevel=1)
    y = front - 2; H = lambda line: (line - y * S.math.sin(S.math.radians(S.T['pitch']))) / S.math.cos(S.math.radians(S.T['pitch'])); up = lambda h: h / S.math.cos(S.math.radians(S.T['pitch']))
    B.box(280, y + 3, H(100), 640, 6, up(230), B.mat('#b8443a', .95, bump=.6, bump_size=60, second='#a83a34'), 0)
    def row(line, col, h): B.box(280, y - .6, H(line), 640, 3, up(h), B.mat(col, .95, bump=.6, bump_size=60), 1)
    for line in (194, 12):
        row(line, '#7d2830', 30); row(line - 17, '#f2ddb0', 3.6); row(line + 17, '#f2ddb0', 3.6)
        for i in range(24): B.box(12 + i * 24.4, y - 3, H(line), 14, 2.4, up(14), B.mat('#f0b444' if i % 2 else '#3a9a92', .9, bump=.5, bump_size=60), .8, rot=(0, .7854, 0))
    for k, line in enumerate((150, 104, 58)):
        for i in range(13): B.box(i * 47 + (23 if k == 1 else 0), y - 1.4, H(line), 8, 2.4, up(8), B.mat('#d2665a', .9), .8, rot=(0, .7854, 0)); B.box(i * 47 + (23 if k == 1 else 0), y - 2.4, H(line), 3.4, 2.4, up(3.4), B.mat('#f2ddb0', .9), .4, rot=(0, .7854, 0))

def bazaar_night():
    """The same square late in the evening: the old man (left, his feet on 40) tells his secret. His words lie on the right over the sky; the button is in the middle at the bottom."""
    D.hour('#a9beff', 1.35, '#5a66bc', .85, (.75, .7, -1)); D.stage(sky=('#141a4c', '#7a5a94', .62), ground='#b98f86', horizon=318, second='#a67d7c')
    S.hill(100, 306, 460, 30, '#8a6a86', 300); S.hill(430, 306, 520, 44, '#957390', 340); D.star_field(80, 0, 560, 330, 556, 3); D.moon(128, 392, 30)
    for x, w, h, c, k in ((20, 74, 66, '#c99a84', {'dome': '#3f86a0', 'windows': 2}), (112, 70, 50, '#d8ad92', {'door': -.1, 'windows': 2}), (196, 86, 84, '#c08e7c', {'dome': '#b8644c'}), (284, 66, 48, '#d8ad92', {'door': 0, 'windows': 2}), (362, 86, 88, '#c4937e', {}), (442, 66, 54, '#dcb296', {'door': -.1, 'windows': 2}), (528, 104, 78, '#c08e7c', {'dome': '#3f86a0', 'door': -.2})): D.house(x, 230, w, h, c, lit=1.5, **k)
    D.stall(478, 188, 84, 70, '#8a3a5a', '#e8c8b0', ('orange', 'fig', 'lemon'), 2); D.stall(292, 196, 76, 62, '#2f6f86', '#e8c8b0', ('date', 'lime', 'apple'), 3)
    D.lantern(520, S.y_of(176) - 6, S.up(64), .8, light=.5); D.lantern(478, S.y_of(188) - 14, S.up(48), .55, light=.35); D.lantern(292, S.y_of(196) - 14, S.up(44), .55, light=.35)
    S.palm(26, 150, 215, .06, '#2f7a56'); S.palm(546, 128, 150, -.05, '#2f7a56'); D.pot(26, 118, 40, '#a8583e'); D.pot(56, 112, 28, '#8f5a6a')
    B.cyl(522, S.y_of(84), S.up(46), 2.6, S.up(92), B.mat('#6a4636', .7)); D.lantern(512, S.y_of(84) - 8, S.up(88), 1.25, light=1.); D.rug(505, 58, 120, 120); D.pot(470, 56, 34, '#b8683e'); S.crate(538, 34, 34, '#a87048'); D.pot(180, 150, 24, '#a8583e')
    D.glow(170, S.y_of(60) - 60, 120, '#ffb066', 2., 20); D.glow(430, S.y_of(40) - 40, 120, '#ffb066', 1.2, 20)

def bazaar_map():
    """The square seen from a roof: the way of the levels goes over the sand from left to right between 172 and 250 under the top; a card covers everything below 342."""
    D.hour('#fff0d6', 2.75, '#eaf2ff', .72); D.stage(sky=('#6fc0ea', '#fdeccb', .3), ground='#f2d29a', horizon=460, second='#efcb91'); F = 408
    S.hill(120, 452, 420, 24, '#f0cd92', 200); S.hill(440, 452, 480, 32, '#f4d6a0', 240); D.soft(S.cloud, 470, 532, .6, 700); D.soft(S.cloud, 60, 526, .5, 700)
    for x, w, h, c, k in ((22, 76, 64, '#eec58e', {'dome': '#4fb0ba', 'windows': 2}), (104, 74, 46, '#f5d8aa', {'door': 0, 'windows': 2}), (184, 74, 74, '#e6b07c', {'dome': '#e2845a'}), (262, 68, 46, '#f5d8aa', {'door': 0, 'windows': 2}), (340, 78, 76, '#eabd86', {}), (420, 68, 48, '#f7dfb6', {'door': -.1, 'windows': 2}), (512, 104, 66, '#e6b07c', {'dome': '#4fb0ba', 'door': -.2})): D.house(x, F + 10, w, h, c, d=40, **k)
    for x, a, g, s in ((104, '#d8483a', ('orange', 'lemon', 'apple'), 1), (226, '#3f9a94', ('fig', 'lime', 'orange'), 2), (376, '#e2a02a', ('apple', 'date', 'lemon'), 3), (474, '#7a5ab0', ('lime', 'orange', 'fig'), 4)): D.stall(x, F - 8, 66, 54, a, '#fff0d2', g, s)
    y = S.y_of(F - 20); st = B.mat('#d8c39c', .8, bump=.3); B.lathe([(0, 0), (24, 0), (25, 12), (20, 13), (19, 7), (0, 7)], st, 300, y, 0, curve=False); B.lathe([(0, 0), (19, 0)], B.mat('#58b8d8', .15, coat=1), 300, y, 9, curve=False); B.lathe([(4, 0), (3, 16), (10, 20), (10, 22), (0, 21)], st, 300, y, 8)
    for x, l, w in ((16, 236, 34), (44, 226, 26)): S.crate(x, l, w)
    D.pot(150, 226, 30); D.pot(174, 218, 22, '#d88a4c'); D.pot(134, 214, 20, '#8f6a9a'); D.rug(98, 230, 66, 40)
    for x, c in ((222, 'orange'), (252, 'lemon')):
        yy = S.y_of(222); q, z = D.GOODS[c]; B.lathe([(0, 0), (12, 0), (16, 13), (14.4, 13.4), (11, 3), (0, 3)], B.mat('#c98f4c', .8, bump=.8, bump_size=40, stripes=('#a8703a', .16, 'Z')), x, yy, 0, curve=False)
        for i in range(9): a = i * 2.4; r = 1.2 * i; B.ball(x + math.cos(a) * r, yy + math.sin(a) * r, 13 + (9 - i) * .5, z, B.mat(q, .35, coat=.4))
    S.palm(8, 300, 128, .04); S.palm(548, 262, 140, -.05); S.palm(520, 392, 70, .03); D.soft(S.bush, 520, 252, 44, '#6fae54', '#e8688a'); D.pot(488, 232, 30, '#c8683a')

def bazaar_hall():
    """The hall of the Sultan: five arches with the night behind them, a floor from 330 under the top, the throne in the middle (224-336, from 262 to 474). A row of people stands on 474; the table is drawn over 452-552."""
    D.hour('#ffdca8', 1.5, '#8f7ac8', .62, (.4, .8, -1)); S.T['sky'] = ('#141c50', '#54488e', .6); fl = 230; W = S.y_of(fl); gold = B.mat('#efb844', .3, metal=.55); wall = B.mat('#8a5aa6', .85, bump=.15, second='#7a4c98')
    D.star_field(60, 0, 560, 236, 500, 5); D.moon(398, 402, 20)
    for x, w, h, d in ((30, 40, 40, 0), (84, 36, 62, 1), (150, 44, 36, 0), (200, 34, 66, 1), (262, 50, 44, 0), (320, 36, 74, 1), (372, 44, 36, 0), (440, 40, 64, 1), (508, 50, 42, 0), (546, 34, 70, 1)): S.mudhouse(x, fl + 26, w, h, '#4a4f92', dome='#5a68b0' if d else None, windows=2)
    n = 12; r = 41; up = S.up; H = up(330); hole = []
    for i in range(5):
        X = 56 + i * 112; z0, z1, z2 = 0, up(170), up(262); q = [(X - 42, z0), (X - 42, z1)]
        for k in range(1, 7): t = k / 6; q.append((X - 42 + 34 * t ** 1.8, z1 + (z2 - z1) * (1 - (1 - t) ** 1.7)))
        q += [(2 * X - a, b) for a, b in reversed(q)]; hole.append(q)
        B.tube([(a, W - 9, b) for a, b in q], 2.6, gold, smooth=False)
    B.flat([(-60, -4), (-60, H + 60), (620, H + 60), (620, -4)], 14, wall, y=W, bevel=1.5, holes=hole)
    for z, h, c in ((294, 5, gold), (312, 22, B.mat('#c8385a', .7)), (329, 5, gold)): B.box(280, W - 9, up(z), 640, 8, up(h), c, 1.2)
    for i in range(24): B.box(12 + i * 24, W - 13.4, up(312), 9, 3, up(9), B.mat('#f6d98a', .4, metal=.3), .6, rot=(0, PI / 4, 0))
    cream = B.mat('#f3dfb4', .45, coat=.3)
    for i in range(6):
        X = i * 112
        B.cyl(X, W - 16, up(118), 7.4, up(226), cream, r2=6.4, bevel=.6)
        for z, rr, hh, m in ((4, 13, 9, gold), (12, 10.4, 7, cream), (232, 9.6, 5, gold), (240, 13, 9, cream), (248, 15, 6, gold)): B.cyl(X, W - 16, up(z), rr, up(hh), m, bevel=1.4)
    # the floor: big shiny tiles, a red carpet to the throne
    s = 70; far = W
    for i in range(-1, 9):
        for j in range(int((far + 260) // s) + 1): B.box(i * s + 35, far - j * s - s / 2 - 8, -4, s - 1.2, s - 1.2, 8, B.mat('#a2628e' if (i + j) % 2 else '#b87aa2', .28, coat=.5), 1)
    B.box(280, far / 2 - 60, .6, 118, far + 140, 2, B.mat('#c02f4c', .95, bump=.5, bump_size=40), .8)
    for k in (-1, 1): B.box(280 + k * 53, far / 2 - 60, 1.4, 6, far + 140, 2, gold, .6)
    # the throne on two steps
    y = S.y_of(92); red = B.mat('#b8284a', .8, soft=.05, bump=.2)
    for w, d, z in ((168, 150, 6), (136, 122, 16)): B.box(280, y + 30, z - 4, w, d, 12, cream, 2); B.box(280, y + 30 - d / 2 - .5, z + 1, w + 1, 2, 2.4, gold, .8)
    b = y + 44; top = up(196); back = [(-52, 0), (-54, top * .62), (-44, top * .84), (-22, top * .9), (0, top), (22, top * .9), (44, top * .84), (54, top * .62), (52, 0)]
    B.flat(back, 14, gold, y=b, bevel=3, x=280, z=14, curve=False); B.flat([(a * .82, 6 + v * .9) for a, v in back], 8, red, y=b - 8, bevel=2.6, x=280, z=14)
    for i in range(3):
        for j in range(4): B.ball(280 + (i - 1) * 26 + (j % 2) * 13 - 6, b - 12, up(74 + j * 24), 1.8, gold)
    B.ball(280, b - 8, 14 + top + 7, 8, B.mat('#e8f0ff', .2, coat=1)); B.lathe([(0, 0), (10, 0), (12, 5), (7, 8), (0, 8)], gold, 280, b - 4, 10 + top)
    for k in (-1, 1): B.ball(280 + k * 53, b - 4, 14 + top * .7, 7, gold); B.box(280 + k * 50, y + 16, 46, 14, 62, 12, gold, 4); B.ball(280 + k * 50, y - 14, 50, 9, gold); B.box(280 + k * 50, y - 10, 28, 10, 10, 36, gold, 2)
    B.box(280, y + 16, 34, 92, 58, 22, red, 7)
    for x in (62, 174, 386, 498): D.lantern(x, W - 60, up(278) - 60 * math.tan(math.radians(14)) + 34, .92, chain=60, light=.55)
    for k in (-1, 1):
        X = 280 + k * 236; D.pot(X, 176, 56, '#3f7fa8', '#f0c25a'); m = B.mat('#3f9a5c', .6)
        for i in range(9): a = i * .7; B.tube([(X, S.y_of(176), 50), (X + math.cos(a) * 16, S.y_of(176) + math.sin(a) * 14, 84), (X + math.cos(a) * 34, S.y_of(176) + math.sin(a) * 26, 76)], [1.6, 5, 1], m)

# ---------------------------------------------------------------- Pyramid Doors
sandy = lambda c, b=.35: B.mat(c, .9, bump=b, bump_size=4, second=B.darker(c, .1))
def bricks(x0, z0, w, h, bw, bh, cols, seed, y=0, r=1.6, d=10):
    """A wall of bricks, its front at y; heights as they are seen."""
    q = random.Random(seed); n = max(1, round(h / bh)); b = h / n; mats = [sandy(c) for c in cols]; B.box(x0 + w / 2, y + d, D.seen(0, 0, z0 + h / 2, y + d), w, 4, S.up(h), B.mat(B.darker(cols[0], .45), 1), 0)
    for j in range(n):
        x = x0 - bw * (.5 if j % 2 else 0) - q.random() * 6
        while x < x0 + w:
            L = bw * q.uniform(.8, 1.2); a, e = max(x, x0), min(x + L, x0 + w)
            if e - a > 3: Y = y + d / 2 + q.uniform(0, 1.6); B.box((a + e) / 2, Y, D.seen(0, 0, z0 + (j + .5) * b, Y), e - a - 1, d, S.up(b) - 1, q.choice(mats), r)
            x += L
def band(x0, z, w, h, seed, y):
    """A painted strip with leaves, steps and triangles (never one of the pictures of the stones)."""
    q = random.Random(seed); s = h / 17; Z = lambda v, yy: D.seen(0, 0, v, yy); red, blue = B.mat('#c8512c', .7), B.mat('#2f7f94', .7); B.box(x0 + w / 2, y, Z(z, y), w, 5, h, sandy('#e8bd76', .2), .6); n = round(w / (22 * s))
    for k in (-1, 1): B.box(x0 + w / 2, y - 2, Z(z + k * (h / 2 - 1.6 * s), y - 2), w, 4, 3.2 * s, blue, .6)
    for i in range(n):
        X = x0 + (i + .5) * w / n; k = q.randrange(3); yy = y - 3.4; Y = Z(z, yy)
        if k == 0: [B.ball(X + a * 6 * s, yy, Y, 1, red, 2.4 * s, 1.2, 4.6 * s, rot=(0, a, 0)) for a in (-.8, 0, .8)]
        elif k == 1: B.flat([(a * s, b * s) for a, b in ((-7, -4), (-7, -1), (-3.4, -1), (-3.4, 2), (3.4, 2), (3.4, -1), (7, -1), (7, -4))], 2, blue, y=yy, bevel=.4, x=X, z=Y)
        else: [B.flat([(-3.8 * s, -4 * s), (0, 4.4 * s), (3.8 * s, -4 * s)], 2, red, y=yy, bevel=.4, x=X + a * s, z=Y) for a in (-4.4, 4.4)]

def arch_of(w, h, r=13, n=6): return [(-w / 2, 0), (-w / 2, h - r)] + [(-w / 2 + r - math.cos(PI / 2 * i / n) * r, h - r + math.sin(PI / 2 * i / n) * r) for i in range(1, n + 1)] + [(w / 2 - r + math.sin(PI / 2 * i / n) * r, h - r + math.cos(PI / 2 * i / n) * r) for i in range(n)] + [(w / 2, h - r), (w / 2, 0)]
def pyramid_cut(open_):
    """The great pyramid at dusk: five steps of six chambers, at the places of chamber(n) in pyramid_art.js. open_: every chamber is lit and empty, else a sleepy stone door shuts it."""
    D.hour('#ffdcb0', 3.1, '#b8a4e0', .6, (.55, .85, -.8)); S.stage(sky=('#262a68', '#f0906a', .86), ground='#e2a866', horizon=30, second='#d29a5c'); D.star_field(46, 0, 560, 400, 556, 7); D.moon(500, 370, 18)
    S.hill(40, 28, 420, 74, '#a8587a', 1500); S.hill(520, 28, 460, 92, '#b8627a', 1500); S.hill(0, 28, 300, 42, '#cf7f66', 900); S.hill(560, 28, 300, 50, '#d98a66', 900)
    for x, z, r in ((14, 150, 44), (550, 172, 40)): B.lathe([(r * 1.5, -40), (0, r * 1.7)], B.mat('#b9656f', .9), x, 1200, D.seen(0, 0, z - 60, 1200), rot=(0, 0, PI / 4), curve=False, n=4, smooth=False)
    cols = ('#e6b670', '#d9a660', '#f0c684'); lit, warm = B.mat('#f6b85e', .8, glow=.42), B.mat('#ffd890', .8, glow=.5)
    for f in range(1, 6):
        W = 544 - (f - 1) * 47; Y = 260 + f * 30; z = 560 - (540 - f * 78) - 78; X = 280 - W / 2; p = (W - 50) / 6
        bricks(X, z, 14, 78, 40, 19, cols, f * 3, Y); bricks(X + W - 14, z, 14, 78, 40, 19, cols, f * 3 + 1, Y); bricks(X + 13, z, W - 26, 7, 38, 7, cols, f, Y, 1.2); bricks(X - 3, z + 71, W + 6, 8.6, 36, 8.6, ('#eec688', '#e6ba78'), f + 9, Y - 4, 1.6, 14)
        B.box(280, Y + 100, D.seen(0, 0, z + 38, Y + 100), W - 4, 90, 78, sandy('#c8934e'), 1)
        hole = []; mid = lambda k: X + 25 + k * p + 2 + (p - 4) / 2
        for k in range(6): hole.append([(mid(k) + a, 7 + b) for a, b in arch_of(p - 7, 60)])
        wall = Y + 5; B.flat([(X + 12, 3), (X + 12, 75), (X + W - 12, 75), (X + W - 12, 3)], 8, sandy('#a86c3a'), y=wall, bevel=1.2, holes=[h[::-1] for h in hole], z=D.seen(0, 0, z, wall))
        for k in range(6):
            x, y = mid(k), Y + 9; zz = D.seen(0, 0, z + 7, y)
            if open_:
                B.box(x, y + 26, zz + 32, p, 3, 74, lit, 0); B.box(x, y + 10, zz - 1, p, 36, 9, sandy('#e0a552'), 1)
                for q in (-1, 1): B.box(x + q * (p / 2 - 2), y + 10, zz + 30, 4, 34, 70, B.mat('#eeb25a', .85, glow=.2), 0)
                for j in range(3): B.box(x + (j - 1) * p * .27, y + 24, zz + 40 + (j % 2) * 9, p * .24, 2, 7, warm, 1)
                continue
            B.flat(arch_of(p - 9, 58.6), 8, sandy(('#edc894', '#e4bb84', '#f4d2a2')[(k + f) % 3], .3), y=y, bevel=2.4, x=x, z=zz); yy = y - 4.4; dk = B.mat('#6e4526', .9); e = min(11, p * .19)
            for q in (-1, 1): B.tube([(x + q * e - 4.8, yy, zz + 30.8), (x + q * e - 2.4, yy - .4, zz + 28), (x + q * e + 2.4, yy - .4, zz + 28), (x + q * e + 4.8, yy, zz + 30.8)], 1.05, dk); B.tube([(x + q * e - 4.4, yy + .6, zz + 36.6), (x + q * e, yy, zz + 38.4), (x + q * e + 4.4, yy + .6, zz + 36.6)], 1.3, B.mat('#b98650', .9)); B.ball(x + q * (e + 4.6), yy + .6, zz + 21.6, 1, B.mat('#ee9a70', .8), 2.8, .8, 1.9)
            B.ball(x, yy, zz + 24.4, 1, sandy('#dcaf78', .2), 2.3, 1.6, 1.7); B.tube([(x - 4, yy, zz + 18.6), (x, yy - .4, zz + 16.8), (x + 4, yy, zz + 18.6)], 1., dk)
    # the golden top: nine courses that lean inwards, and a shining point
    Y = 480; Z0 = D.seen(0, 0, 410, Y - 58); gs = [B.mat(c, .34, metal=.35, coat=.4) for c in ('#f4b93c', '#eaa82e', '#f8c650')]; n = 8; h = 92 / (n + .9)
    for i in range(n): a = 58 * (1 - (i + .1) / (n + .7)); B.lathe([(a * 1.414, 0), ((a - 58 / (n + .7) * .62) * 1.414, h - .8), (0, h - .8)], gs[(i * 2) % 3], 280, Y, Z0 + i * h, rot=(0, 0, PI / 4), curve=False, n=4, smooth=False)
    for i in range(1, n): a = 58 * (1 - i / (n + .7)); B.box(280, Y, Z0 + i * h - .5, a * 2 - 3, a * 2 - 3, 1.4, B.mat('#a86a1c', .6), 0)
    B.lathe([(9.6 * 1.414, 0), (0, h * 1.5)], B.mat('#ffe48a', .2, metal=.2, coat=.6, glow=.35), 280, Y, Z0 + n * h - .6, rot=(0, 0, PI / 4), curve=False, n=4, smooth=False)
    S.palm(20, 22, 66, .02, '#3f8a56'); S.palm(541, 18, 82, -.03, '#3f8a56'); D.pot(52, 10, 20); D.pot(506, 8, 17, '#a8583e'); S.crate(484, 9, 17); S.rock(66, 6, 16); S.rock(440, 7, 14); S.bush(90, 6, 26, '#6f9a4c')
def pyramid_map(): pyramid_cut(False)
def pyramid_open(): pyramid_cut(True)

def pyramid_room():
    """The dark old stones round a room of the game: quiet, because the room and the page with the sentences lie on it."""
    D.hour('#ffb87a', 1.25, '#7a5a8a', .4, (.5, .9, -.7)); S.T['sky'] = ('#1c0f0a', '#1c0f0a'); bricks(-10, -10, 380, 580, 58, 27, ('#5a3724', '#523020', '#634029', '#4b2c1d'), 3, 60, 3, 16); band(20, 130, 320, 16, 5, 58); band(20, 66, 320, 16, 8, 58)

def lit_door(x, z, w, h, y):
    """An open door with the light behind it; its foot is seen at the height z."""
    Z = D.seen(0, 0, z, y); g = B.mat('#f0ba3e', .3, metal=.5, coat=.3); o = arch_of(w, h, 9); B.flat([(-w / 2 - 7, -1), (-w / 2 - 7, h), (-w / 2, h + 7), (w / 2, h + 7), (w / 2 + 7, h), (w / 2 + 7, -1), (w / 2, -1)] + o[::-1][1:-1] + [(-w / 2, -1)], 9, g, y=y, bevel=1.8, x=x, z=Z); B.box(x, y + 6, Z + h / 2, w + 4, 2, h + 6, B.mat('#fff2be', .6, glow=1.25), 0)
    for k in (-1, 1):
        for q in (.2, .5, .8): B.ball(x + k * (w / 2 + 3.6), y - 5, Z + h * q, 2.1, B.mat('#2f8fa6', .2, coat=1))
    B.ball(x, y - 5, Z + h + 3.6, 3.3, B.mat('#d8402e', .2, coat=1)); D.glow(x, y - 40, Z + h * .5, '#ffd88a', .7, 14)
def wall_torch(x, z, y):
    Z = D.seen(0, 0, z, y); B.tube([(x, y, Z - 20), (x, y - 12, Z + 4)], [2.8, 3.8], B.mat('#8a5426', .8, bump=.4)); B.lathe([(4, 0), (7, 3), (10, 12), (9, 12.6), (0, 9)], B.mat('#6a7082', .4, metal=.6), x, y - 13, Z); B.lathe([(7, 0), (9, 7), (6, 17), (0, 32)], B.mat('#ff8a1e', .5, glow=1.8), x, y - 13, Z + 9); B.lathe([(4, 0), (5, 6), (3, 13), (0, 20)], B.mat('#fff0a0', .5, glow=2.6), x, y - 20, Z + 9); D.glow(x, y - 44, Z + 20, '#ffa84e', .8, 10)

def pyramid_stairs():
    """Between two floors: a hall by torch light, stairs on the right that go up to a door full of light. The floor meets the wall at 316 under the top, a step is 26 long and 27 high."""
    D.hour('#ffcf98', 1.35, '#9a7ab0', .5, (.6, .8, -.9)); S.T['sky'] = ('#1c0f0a', '#1c0f0a'); F = 84; y = S.y_of(F); bricks(-10, F - 6, 580, 330, 64, 28, ('#b67a48', '#a86e3e', '#c08650', '#9c6438'), 11, y, 3, 16); band(-6, 365, 572, 26, 4, y - 6)
    s = 72; fl = [sandy(c, .3) for c in ('#e0b87c', '#d6ab6e', '#e8c48c')]
    for i in range(-1, 9):
        for j in range(int(y // s) + 2): B.box(i * s + 36, y - j * s - s / 2, -5, s - 1.4, s - 1.4, 10, fl[(i * 2 + j * 5) % 3], 2)
    st = [sandy(c, .3) for c in ('#e6bf84', '#dcb074', '#d2a468')]
    for i in range(6): H = S.up((i + 1) * 27); w = 26 if i < 5 else 90; X = 360 + i * 26 + w / 2; B.box(X, y - 62, H / 2, w - .4, 124, H, st[i % 3], 2); B.box(X, y - 124.4, H - 7, w - 2, 2, 2.8, B.mat('#2f7f94', .7), .6); [B.box(X, y - 124.2, z, w - 1, 1, 1.4, B.mat('#8a5a34', 1), .2) for z in range(20, int(H) - 12, 28)]
    lit_door(523, F + 161, 50, 82, y - 14); wall_torch(34, 220, y); wall_torch(312, 230, y); wall_torch(440, 306, y)
    for x in (4, 344):
        for z, r, h, c in ((0, 25, 14, '#d9ab6a'), (14, 18, 210, '#cf9c5c'), (220, 24, 12, '#2f7f94'), (232, 28, 16, '#e8bd76')):
            if x > 300 and z < 200: continue
            if x < 300: B.cyl(x, y - 30, z + h / 2 + (12 if z else 0), r, h, sandy(c), bevel=2)
    D.pot(300, 78, 40, '#b8603a'); D.pot(276, 72, 26, '#4a8a9a'); S.rock(338, 66, 24, '#c0925c'); S.rock(228, 80, 15, '#c0925c')

def pyramid_out():
    """The end of the way: the evening in front of the pyramid, a small camp by the water."""
    D.hour('#ffdfae', 3.2, '#dcdcf6', .7, (.8, .62, -.72)); D.stage(sky=('#7cc0f0', '#fff0cf', .8), ground='#f6cf8c', horizon=112, second='#eabf78'); G = 112
    D.low_sun(440, 308, 24); S.hill(90, 108, 420, 46, '#dd9a6a', 1500); S.hill(480, 108, 520, 62, '#e6a874', 1700)
    def pyr(x, z, half, h, y, n, cap):
        Z = D.seen(0, 0, z, y - half * .4); q = [sandy(c) for c in ('#e6b46c', '#dca85e', '#eec07c')]
        for i in range(n): a = half * (1 - i / n); B.box(x, y, Z + (i + .5) * h / n, a * 2, a * 2, h / n + .4, q[i % 3], 1.4)
        if cap: a = half * 2.6 / n; B.lathe([(a * 1.5, 0), (0, h * .2)], B.mat('#ffc63c', .28, metal=.4, coat=.5, glow=.1), x, y, Z + h * (1 - 1.9 / n), rot=(0, 0, PI / 4), curve=False, n=4, smooth=False)
    pyr(190, 106, 128, 190, S.y_of(G) + 160, 13, True); pyr(352, 106, 46, 66, S.y_of(G) + 420, 8, False); D.soft(S.cloud, 330, 346, .7, 2400); D.soft(S.cloud, 70, 330, .8, 2400); D.soft(S.cloud, 520, 366, .5, 2400)
    y = S.y_of(98); B.lathe([(60, 0), (61, 3), (57, 5), (53, 3), (52, .4)], sandy('#e2bc80'), 408, y, 0).scale = (1, 1.5, 1); w = B.mat('#4fc0d8', .12, coat=.6, bump=.12, bump_size=2, second='#7fdbe4'); B.cyl(408, y, 1, 54, 2, w, bevel=0).scale = (1, 1.5, 1)
    for x, q, r in ((388, -20, 5), (428, 12, 6), (418, -34, 4)): B.cyl(x, y + q, 2.6, r, .8, B.mat('#6fb45a', .6), bevel=.2); B.ball(x + 1, y + q - 1, 4, r * .4, B.mat('#f7a8c4', .5))
    for x, l, w, c in ((352, 98, 24, '#6aa84e'), (464, 96, 30, '#78b454'), (18, 104, 34, '#6aa84e')): D.soft(S.bush, x, l, w, c)
    S.palm(470, 90, 96, .05); S.palm(528, 66, 124, -.05); S.palm(24, 100, 88, .04); t = B.mat('#e2553c', .8, bump=.2); w = B.mat('#fff0d2', .8, bump=.2); Y = S.y_of(104)
    for i in range(8): a = i * PI / 4; b = a + PI / 4; B.tube([(66 + math.cos(a + PI / 8) * 34, Y + math.sin(a + PI / 8) * 34, 0), (66, Y, 62)], [14, 1.6], t if i % 2 else w, smooth=False)
    B.ball(66, Y, 65, 3.4, B.mat('#f3c34c', .3, metal=.6)); D.pot(112, 92, 26); S.crate(532, 40, 32); D.pot(500, 34, 24, '#4a8a9a'); S.rock(12, 30, 30, '#d8b07c'); S.rock(40, 20, 16, '#cfa46c')

# ---------------------------------------------------------------- Camels Can Read
def camel_town(cols, rows):
    """The ground of a town: dunes, paved streets, the pavement under the upper houses, the town wall. The numbers are those of layout() in src/ui/camels.js. The houses, gates and things are put on it by the game."""
    H = 448; four, two = cols == 4, rows == 2; xs = [88, 216, 344, 472] if four else [120, 280, 440]; ys = [206, 288] if two else [182, 239, 296]; sw = 14; bs = .92 if four else 1.18 if two else 1.08; base = ys[0] - (38 if two else 26); foot = ys[-1] + sw + 6; q = random.Random(cols * 10 + rows); L = lambda y: S.y_of(H - y)
    D.hour('#fff0d4', 2.6, '#e8f0ff', .6, (.6, .75, -1)); S.stage(sky=('#74c4ec', '#fff0d0', .3), ground='#ebc388', horizon=H - (base - 34), second='#deb277')
    # the ground is one huge box: without flat faces its light changes from the front to the back
    for p in bpy.data.objects['ground'].data.polygons: p.use_smooth = False
    S.hill(90, H - base + 30, 420, 30, '#f4d79c', 300); S.hill(430, H - base + 30, 480, 40, '#f8e0ae', 420); S.hill(280, H - base + 30, 300, 22, '#eecb8c', 120)
    st = [B.mat(c, .85, bump=.25, bump_size=10) for c in ('#f3dcae', '#ead0a0', '#f8e6c0')]; curb = sandy('#c08f56', .3); taken = []
    def slab(x0, y0, x1, y1, m, z=2.4, h=5, r=1.1): B.box((x0 + x1) / 2, (L(y0) + L(y1)) / 2, z - h / 2, x1 - x0, L(y0) - L(y1), h, m, r)
    def pave(x0, y0, x1, y1, nx, ny):
        for i in range(nx):
            for j in range(ny): X, Y, a, b = x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, (x1 - x0) / nx, (y1 - y0) / ny; slab(X + .5, Y + .4, X + a - .5, Y + b - .4, q.choice(st))
    for y in ys: slab(52, y - 15.5, 508, y + 15.5, curb, 1.4)
    for x in xs: slab(x - 15.5, base - 44, x + 15.5, foot + 10, curb, 1.3)
    for y in ys:
        edges = [52] + [v for x in xs for v in (x - 13.5, x + 13.5)] + [508]
        for a, b in zip(edges[::2], edges[1::2]): pave(a, y - 13.5, b, y + 13.5, max(2, round((b - a) / 14)), 2)
        for x in xs: pave(x - 13.5, y - 13.5, x + 13.5, y + 13.5, 2, 2)
    for x in xs:
        rows_ = [base - 44] + [v for y in ys for v in (y - 13.5, y + 13.5)] + [foot + 10]
        for a, b in zip(rows_[::2], rows_[1::2]): pave(x - 13.5, a, x + 13.5, b, 2, max(1, round((b - a) / 12)))
    e = 26.7 * bs; off = (xs[1] - xs[0]) / 2 - e
    for k in range(cols + 1): a = xs[k - 1] + sw + 2 if k else xs[0] - off - e; b = xs[k] - sw - 2 if k < cols else xs[-1] + off + e; slab(a, base - 20, b, base + 5, sandy('#dcae70', .3), 5, 7, 1.6); slab(a + 1.6, base - 18, b - 1.6, base + 2.6, sandy('#eac68c', .2), 5.8, 3, .8)
    # the town wall with its towers
    w = sandy('#d8a468', .35); w2 = sandy('#c78f52', .35); y = L(foot + 11); cuts = [-20] + [v for x in xs for v in (x - sw - 1, x + sw + 1)] + [580]
    for a, b in zip(cuts[::2], cuts[1::2]):
        B.box((a + b) / 2, y + 4, S.up(7), b - a, 8, S.up(14), w, 1); B.box((a + b) / 2, y - .4, 2.4, b - a, 2, 5, w2, .6); n = max(1, round((b - a) / 11))
        for i in range(n): B.box(a + (i + .5) * (b - a) / n, y + 3, S.up(15.4), 6.4, 7, 6, w, .9)
    for x in xs:
        for k in (-1, 1): X = x + k * (sw + 4); B.box(X, y + 2, S.up(11), 10, 12, S.up(22), sandy('#c98a4a', .3), 1.2); B.box(X, y + 2, S.up(22.4), 12, 14, 3, w, 1); B.lathe([(6.4, 0), (5.6, 3), (0, 8)], B.mat('#3f9fae', .4, coat=.4), X, y + 2, S.up(23.4))
    # things at the edge that say nothing
    for x, l, h in ((22, 374, 26), (538, 372, 22)): S.palm(x, H - l, h * 1.6, .03 if x < 280 else -.03)
    for x, l, r in ((60, 368, 10), (246, 372, 8), (386, 366, 9), (500, 374, 11)): S.rock(x, H - l, r, '#d2ac74')
    for x, l in ((160, 370), (330, 374), (470, 368)): D.soft(S.bush, x, H - l, 13, '#8aa85a')
def camels_1(): camel_town(3, 2)
def camels_2(): camel_town(4, 3)
def camels_3(): camel_town(3, 3)

ALL = {'bazaar_town': (bazaar_town, 560, 730, 14), 'bazaar_desk': (bazaar_desk, 560, 356, 40), 'bazaar_night': (bazaar_night, 560, 560, 14), 'bazaar_map': (bazaar_map, 560, 560, 26), 'bazaar_hall': (bazaar_hall, 560, 560, 14),
       'pyramid_map': (pyramid_map, 560, 560, 5), 'pyramid_open': (pyramid_open, 560, 560, 5), 'pyramid_room': (pyramid_room, 360, 560, 6), 'pyramid_stairs': (pyramid_stairs, 560, 400, 10), 'pyramid_out': (pyramid_out, 560, 400, 10),
       'camels_32': (camels_1, 560, 448, 40), 'camels_43': (camels_2, 560, 448, 40), 'camels_33': (camels_3, 560, 448, 40)}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): f, w, h, p = ALL[n]; S.scene(n, f, w, h, p, out=os.environ.get('OUT'))
