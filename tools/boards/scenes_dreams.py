"""The places in the dreams of Dream Weaver: four pictures of 230 x 270 for the book and the bedroom at night, 380 x 272. The other dreams use pictures of other boards or stay drawn on the canvas."""
from dreamland_kit import *
W0, H0 = 230, 270
L = lambda y: H0 - y; O = lambda y: 29 - y      # a line of the picture -> its height over the lower edge (O: the lands, 0 is the ground, -243 the top)
Z = lambda line, y: seen(0, 0, line, y)
WOOD = '#b9793f'
def wood(c=WOOD, k=.12): return B.mat(c, .5, coat=.3, bump=.15, bump_size=3, second=B.darker(c, k))


def book(x, y, z, w, c, r=0): B.box(x, y, z + 2.5, w, w * .7, 5, B.mat(c, .5, coat=.3), 1.2, rot=(0, 0, r)); B.box(x + .8, y - .6, z + 2.5, w - 2, w * .7, 3.4, B.mat('#fff6e2', .8), .4, rot=(0, 0, r))
def pot_plant(x, line, h, c='#d9704a', y=None):
    y = S.y_of(line) if y is None else y; B.lathe([(0, 0), (h * .16, 0), (h * .21, h * .28), (h * .23, h * .3), (h * .23, h * .36), (0, h * .34)], B.mat(c, .6), x, y, 0, curve=False); r = random.Random(int(x))
    for i in range(9): a = i * TAU / 9 + r.uniform(-.2, .2); q = h * r.uniform(.2, .32); B.tube([(x, y, h * .32), (x + math.cos(a) * q * .5, y + math.sin(a) * q * .4, h * .66), (x + math.cos(a) * q, y + math.sin(a) * q * .7, h * r.uniform(.62, .95))], [h * .02, h * .06, h * .008], B.mat('#4fa050' if i % 2 else '#6cc060', .6, coat=.15))
def rug(x, line, a, b, c, c2): oval(x, line, a, b, B.mat(c, .9, bump=.4, bump_size=12), 0, 1.4); oval(x, line, a * .82, b * .8, B.mat(c2, .9, bump=.4, bump_size=12), .5, 1.4); oval(x, line, a * .62, b * .58, B.mat(c, .9, bump=.4, bump_size=12), 1, 1.4)
def house(x, line, h, wall='#ffe4c4', roof='#c8604a', lit=0., turn=-.3, y=None): B.group(lambda: SK.house(wall, roof, False, lit), x, S.y_of(line) if y is None else y, 0, S.up(h) / 100, (0, 0, turn))
def lamp_post(x, line, h, lit=1.4): y = S.y_of(line); z = S.up(h); m = B.mat('#3c4468', .5, coat=.3); B.cyl(x, y, z / 2, 1.8, z, m); B.cyl(x, y, 2.4, 4.4, 5, m, bevel=1.2); B.cyl(x, y, z + 5, 5, 11, B.mat('#ffe39a', .4, glow=lit), 6.2, bevel=1.4); B.lathe([(0, 9), (3, 6), (8, 0), (0, -1)], m, x, y, z + 11); D.glow(x, y - 16, z, '#ffd080', .16, 6)


# ---------------------------------------------------------------- level 1
def street():
    hor = L(188); W.ground(hor, lo='#2f5470', hi='#4a7c88', wave=0, wide=360)
    for x, l, w, h, c in ((40, L(150), 150, 30, '#36527e'), (190, L(152), 190, 40, '#2f4872')): S.hill(x, l, w, h, c, 220)
    house(44, L(158), 82, lit=1.3, turn=.35); house(118, L(170), 60, '#e8dcf4', '#5a74b8', 1.3, .2, S.y_of(L(170)) + 60); house(196, L(166), 66, '#ffe0d0', '#8a5aa8', 1.3, -.3, S.y_of(L(166)) + 60)
    for x, y, h in ((8, 176, 60), (84, 176, 48), (158, 176, 52), (226, 178, 64)): W.oak(x, L(y), h, lo='#1f4a58', hi='#4a8c80', seed=x + 1)
    W.hedge(-10, 240, L(190), 12, '#255262', '#4c8f86', seed=3)
    strip(L(238), L(206), lambda l: (-20, 250), '#7a7492', '#5c5876', z=1); y0 = S.y_of(L(228)); y1 = S.y_of(L(218))
    for i in range(11): B.box(i * 24 - 6, (y0 + y1) / 2, 2.2, 12, y1 - y0 + 26, 4, wood('#8a6450', .2), 1)
    for y in (y0, y1): B.box(115, y, 6, 280, 2.6, 4, B.mat('#c8d2ea', .25, metal=.6), .8)
    B.box(115, S.y_of(L(242)) - 60, 2, 300, 120, 9, B.mat('#8d88b4', .8, bump=.2), 1.6); a = S.y_of(L(242)); B.box(115, a - 3.6, 6.8, 300, 6, 1, B.mat('#ffe9a8', .6), .3)
    for i in range(6): B.box(i * 46, a - 60, 6.7, 1, 110, .6, B.mat('#6a6694', .9), .1)
    lamp_post(14, L(256), 116)


# ---------------------------------------------------------------- level 2


PAINT = dict(x=52, y=34, w=126, h=106)
def gallery():
    y = room('#dfeacb', '#d3e2bc', '#c99a68', L(212), 9, '#ffffff', 6, dado=(46, '#a8cc9c')); x, yy, w, h = PAINT.values(); cx, cz = x + w / 2, Z(L(yy + h / 2), y - 14); g = B.mat('#e8b84a', .35, coat=.5, metal=.25)
    zs = h / math.cos(math.radians(S.T['pitch']))
    for sx, sz, a, b in ((0, 1, w + 24, 13), (0, -1, w + 24, 13), (1, 0, 13, zs + 24), (-1, 0, 13, zs + 24)): B.box(cx + sx * (w / 2 + 5), y - 14, cz + sz * (zs / 2 + 5), a, 9, b, g, 3)
    for sx in (-1, 1):
        for sz in (-1, 1): B.ball(cx + sx * (w / 2 + 6), y - 19, cz + sz * (zs / 2 + 6), 8, B.mat('#f6cc62', .3, coat=.6, metal=.2), 1, .5, 1)
    yp = y - 12; B.box(cx, yp, cz, w + 2, 3, zs + 2, B.mat('#a4dcf4', .8, glow=.3), 0); P = lambda a, b: (x + a, Z(L(yy + b), yp - 2))
    def hill(px, py, rx, ry, c):
        x0, x1 = max(.8, px - rx + .5), min(w - .8, px + rx - .5); top = [(x + q, P(0, py)[1] + ry * math.sqrt(max(0, 1 - ((q - px) / rx) ** 2))) for q in (x0 + (x1 - x0) * i / 24 for i in range(25))]; low = cz - zs / 2 + .5
        B.flat([(x + x0, low), *[(u, max(v, low + .6)) for u, v in top], (x + x1, low)], 1.2, B.mat(c, .8, glow=.12), y=yp - 2, bevel=.1)
    hill(26, 116, 92, 52, '#98d484'); hill(118, 122, 84, 44, '#7cc46a'); a, b = P(16, 76); B.box(a, yp - 3.4, b - 8, 4, 2, 18, B.mat('#9a6a3c', .7), .8); [B.ball(a + dx, yp - 4, b + dz, r, B.mat(c, .8), 1, .3, 1) for dx, dz, r, c in ((0, 10, 11, '#4fa850'), (-6, 4, 7, '#5ab85a'), (6, 5, 7, '#6cc868'))]; a, b = P(96, 20); [B.ball(a + dx, yp - 3, b + dz, r, B.mat('#ffffff', .8, glow=.1), 1, .2, 1) for dx, dz, r in ((-9, 0, 6), (0, 3, 8), (9, 0, 6))]; a, b = P(60, 18); B.ball(a, yp - 3, b, 7, B.mat('#ffdc6a', .6, glow=.2), 1, .2, 1)
    for k in (-1, 1): B.cyl(115 + k * 98, y - 10, Z(L(66), y), 4, 12, B.mat('#e8b84a', .3, metal=.4)); B.lathe([(3, 12), (9, 0), (0, 1)], B.mat('#fff0cc', .5, glow=.7), 115 + k * 98, y - 14, Z(L(60), y))
    pot_plant(214, L(228), 56, '#7a9ad0'); oval(110, L(252), 96, 15, B.mat('#d8607a', .9, bump=.4, bump_size=12), 0, 1.4); oval(110, L(252), 86, 12.6, B.mat('#f0a0ac', .9, bump=.4, bump_size=12), .5, 1.4)


# ---------------------------------------------------------------- level 3
def shop():
    y = room('#b98a60', '#ad7e56', '#96623f', L(214), 11, '#d8a874', 6)
    for l in (66, 126):
        z = Z(L(l + 4), y - 26); B.box(115, y - 13, z, 220, 26, 7, wood('#e0ac70'), 2); [B.box(x, y - 9, z - 9, 5, 16, 13, wood('#b98048'), 1.8) for x in (20, 84, 148, 210)]
    for x in (4, 226): B.box(x, y - 13, 160, 9, 28, 420, wood('#c08a52'), 2)
    for x, w, h, c in ((26, 34, 24, '#c98f58'), (208, 32, 20, '#b57a48')): B.box(x, y - 20, h / 2, w, 24, h, wood(c), 2); [B.box(x, y - 33, h * k, w - 3, 1.6, 2, wood(B.darker(c, .25)), .5) for k in (.3, .7)]
    B.ball(24, y - 22, 29, 7, B.mat('#e8708a', .8), 1, 1, .8); B.box(207, y - 20, 25, 20, 16, 8, B.mat('#5a9ad0', .6), 1.6); rug(112, L(250), 80, 13, '#7a5ab0', '#c8a8e8')
    D.glow(115, y - 60, 200, '#ffe0a8', .5, 16)


# ---------------------------------------------------------------- levels 4 and 5
def wide_river():
    hor = L(186); W.ground(L(196), lo='#7cc46c', hi='#b8e89a', wave=0, wide=360)
    for x, w, h, c, f in ((40, 200, 38, '#acdc98', 300), (186, 220, 52, '#9cd08c', 380)): S.hill(x, hor - 4, w, h, c, f)
    water(L(262), L(204), '#3f9ad8', '#a4e2f2', x0=-20, x1=250, z=2, lights=24); fairy_castle(202, L(190), 54, wall='#fff2e2', roof='#e07a6a', glow=.2); W.hedge(160, 240, L(202), 8, '#4f9a50', '#98d87a', seed=3); W.oak(150, L(200), 34, lo='#4a9a50', hi='#9cdc78', seed=3); W.oak(16, L(202), 46, lo='#4a9a50', hi='#9cdc78', seed=4)
    P = [(-20, -20), (-20, L(236)), (20, L(232)), (56, L(236)), (86, L(250)), (102, L(276)), (102, -20)]; lay(H.round_off(P, 2), B.mat('#d8b884', .9, bump=.3), 2, 4); lay(H.round_off([(a - 5, b - 3) for a, b in P], 2), B.mat('#8cd070', .9, second='#74bc5c', bump=.4, bump_size=3), 4, 4); W.blades(200, 2, 30, '#5aa650', '#b0e48e', (4, 9), 3, lambda x, l: 1 if x < 76 else 0, x1=80).location.z = 7
    flower(10, L(258), 20, '#ff8fbe', 1); W.reeds(100, L(252), 4, 4); W.reeds(222, L(258), 5, 5); cloud(30, L(106), .7, 900); cloud(206, L(116), .6, 900); cloud(96, L(30), .8, 900)


# the three lands of the child's own dream and the bedroom: 380 x 272, x = 190 is the middle


def bedroom():
    X = lambda x: 190 + x; y = room('#6a68b8', '#605eae', '#7c6494', O(-27), 14, '#a8a4e0', 9); window(X(-56), O(-120), 80, 72, y, night=True, moon=(.24, .66, 10)); curtains(X(-56), O(-120), 80, 72, y, '#8a6ad0', .2)
    rug(X(0), O(8), 100, 14, '#8a68b4', '#b498d8')
    yb = y - 16; z0 = 0; h = Z(O(-120), yb - 14); B.box(X(151), yb, h / 2, 58, 28, h, wood('#8a6488'), 3); B.box(X(151), yb - 1, h, 64, 32, 5, wood('#a07a9c'), 2)
    for k in (.27, .73): B.box(X(151), yb - 15, h * k, 50, 3, h * .4, wood('#a07a9c'), 2); B.ball(X(151), yb - 18, h * k + h * .1, 3, B.mat('#ffd35a', .3, metal=.4))
    book(X(142), yb - 2, h + 2, 24, '#4a90d8', .2); book(X(141), yb - 2, h + 7, 21, '#ff8a6a', -.1); B.ball(X(166), yb, h + 11, 9, B.mat('#7ac4e8', .3, coat=.6)); picture(X(56), O(-168), 50, 40, y, lambda x, yy, z, w, hh: (hump(x + 6, yy - .2, z - hh / 2, 17, '#8ed070'), B.ball(x + 12, yy + .4, z + 8, 6, B.mat('#ffd35a', .5), 1, .3, 1), B.box(x - 10, yy + .2, z + 1, 9, 1, 9, B.mat('#e8604a', .7), .5)))
    r = random.Random(2); [B.star(X(a), y - 1.6, Z(O(b), y), 4, B.mat('#ffe9a4', .5, glow=.4)) for a, b in ((-120, -226), (-150, -190), (10, -222), (24, -150), (100, -226), (120, -186), (174, -214), (-172, -140), (104, -140), (-4, -186))]
    B.cyl(X(-166), y - 24, 20, 14, 40, wood('#8a6488')); B.cyl(X(-166), y - 24, 41, 17, 4, wood('#a07a9c'), bevel=1.4); B.lathe([(0, 0), (6, 0), (3, 5), (3, 15), (0, 15)], B.mat('#ffd35a', .4), X(-166), y - 24, 43); B.lathe([(13, 0), (8, 17), (0, 18)], B.mat('#fff0c0', .5, glow=1.4), X(-166), y - 24, 56)
    D.glow(X(-150), y - 46, 66, '#ffd890', .4, 10)


NIGHT_SKY = [(0, '#232a68'), (120, '#4a4498'), (214, '#9076c0'), (270, '#b894cc')]
def pic(name, fn, pitch, stops=None, light=DAY, w=W0, h=H0, **k):
    after = k.pop('after', None); back = sky(stops, **k) if stops else None; return lambda: shot(name, fn, w, h, pitch, back, light, after=after)
SOFTN = dict(sun=1.5, sky=.55, col='#ccd2ff', world='#8e92e6')
DAYSKY = [(0, '#6cb8f0'), (130, '#b4e0f8'), (200, '#f4f6e0'), (272, '#f4f6e0')]
ALL = {
    'dream_street': pic('dream_street', street, 20, NIGHT_SKY, SOFTN, moon=(190, 44, 17, '#fff0c0'), stars=(70, 130, 4)),
    'dream_gallery': pic('dream_gallery', gallery, 14, None, ROOM),
    'dream_shop': pic('dream_shop', shop, 14, None, dict(sun=1.6, sky=.55, col='#fff0d6', world='#ffeeda')),
    'dream_river': pic('dream_river', wide_river, 22, DAYSKY, DAY, sun=(26, 30, 13, '#fff2b0')),
    'dream_bednight': pic('dream_bednight', bedroom, 14, None, dict(sun=1.2, sky=.62, col='#d8d8ff', world='#b0acf0'), 380, 272),
}
if __name__ == '__main__': run(ALL, sys.argv[1:])
