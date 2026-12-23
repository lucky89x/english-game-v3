"""The backgrounds of Fairy Games (the fairy island, all its places) and of Dream Weaver. Run: tools/boards/blend.sh tools/boards/scenes_dreamland.py [names]"""
from dreamland_kit import *
L = lambda y: 560 - y      # a line of the board -> a height in the picture

# ---------------------------------------------------------------- Fairy Games: the island
GRASS = dict(lo='#6cb860', hi='#aee28c'); FLOW = ('#ffffff', '#ffd9ec', '#ffe27a', '#d8c0ff')
FAIRYSKY = lambda: sky([(0, '#7fc0f6'), (110, '#a9cdf8'), (190, '#dccdf6'), (226, '#fbdcec'), (560, '#fbdcec')], rainbow=(300, 226, 206, 34, .62))


def island(late=False, keep=None, patch=None, blossoms=True, near=True):
    """The sea with the castle and a little island, the meadow of the fairies, blossom trees."""
    g = dict(lo='#6cba60', hi='#b0e692'); hor = L(212)
    water(L(222), L(184), '#5a9fe0' if not late else '#7a5cb8', '#b4def8' if not late else '#ffb0a8', lights=26, z=-6)
    # far islands
    for x, l, a, h in ((404, L(192), 46, 9), (98, L(196), 40, 7)): y = S.y_of(l); H.dome(x, y, -6, a, 16, h, B.mat('#8fd07a', .9, bump=.3)); H.dome(x, y - 3, -7, a * 1.12, 22, 2, B.mat('#f6e6bc', .9))
    y = S.y_of(L(192)); B.group(lambda: SK.castle('#f3ebff', '#8f62d0', '#ffe08a', 1.6 if late else .3, '#8fd07a', 0), 404, y - 6, 3, .62)
    blossom(84, L(195), 38, 3); blossom(116, L(196), 28, 4); W.hedge(364, 384, L(196), 10); W.hedge(424, 446, L(196), 9)
    if not late:
        for x, z, s in ((44, L(160), .95), (250, L(156), .55), (330, L(118), .5), (524, L(150), 1.05), (180, L(80), .7), (468, L(64), .8)): cloud(x, z, s, col='#ffffff', glow=.16)
    else:
        for x, z, s in ((60, L(150), .9), (270, L(140), .6), (520, L(120), .9), (170, L(70), .6)): cloud(x, z, s, col='#f0a8c8', glow=.1)
    W.ground(hor, patch=patch, wave=0, **g); W.hedge(-14, 60, L(214), 20, *PINK, seed=3); W.hedge(-10, 574, L(213), 9, '#4f9a50', '#94d478', seed=5, dots='#ffb0d0'); W.hedge(512, 574, L(214), 20, *PINK, seed=6)
    W.blades(2600, 10, hor - 6, '#5aa650', '#b0e48e', (3, 8), 2, keep); W.flowers(150, 14, hor - 14, FLOW, 4, .8, keep)
    if blossoms:
        for i, (x, y, h) in enumerate(((64, 262, 100), (500, 264, 104), (166, 236, 58), (438, 238, 60))): blossom(x, L(y), h, i + 1, petals=int(h * .5))
    if near:
        for x, y, h, k in ((24, 354, 40, 1), (538, 358, 40, 2)): W.hedge(x - 22, x + 24, L(y), h, '#3f8f48', '#8fd672', seed=k, dots='#ff9cc6')
        for x, y, h, c in ((40, 512, 34, '#ff8fbe'), (22, 470, 26, '#ffd35a'), (66, 536, 28, '#c9a2ff'), (524, 520, 34, '#ffd35a'), (544, 474, 26, '#ff8fbe'), (500, 542, 28, '#8fc4ff')): flower(x, L(y), h, c, x)


HALF = lambda l: 8 + (L(l) - 200) * .46
def track(late=False):
    off = lambda x, l: 0 if abs(x - 280) < HALF(l) + 6 else 1
    island(late, off); strip(-10, L(207), lambda l: (280 - HALF(l), 280 + HALF(l)), '#fbe6bc', '#f0cf98', z=1.4, edge='#dcb27a')
    P = []; y = 212.
    while y < 566: s = .34 + (y - 206) / 354 * .95; P += [(280 - HALF(L(y)) - 1, L(y), s), (280 + HALF(L(y)) + 1, L(y), s)]; y += 8 + 24 * s
    pearls(P, 8.4); r = random.Random(8)
    for i in range(46): y = 215 + 340 * r.random() ** .8; h = HALF(L(y)) * .8; B.ball(280 + r.uniform(-h, h), S.y_of(L(y)), 1.6, 1.2 + (y - 200) * .009, B.mat('#e0bb84', .9), 1.3, 1, .35)


def cross():
    """The path that crosses the track: 560 x 84 (board 262-346)."""
    M = lambda y: 346 - y; strip(M(324), M(284), lambda l: (-10, 570), '#fbe6bc', '#f0cf98', z=1.4, m=80, n=14)
    P = [(x, M(y), .82) for x in range(8, 566, 23) for y in (281, 327) if abs(x - 280) > (76 if y < 300 else 88)]; pearls(P, 6.6); oval(280, M(304), 95, 34, B.mat('#e2ba80', .8), 0, 1.6); oval(280, M(303), 89, 30, B.mat('#fbe6bc', .9, bump=.2, second='#f3d6a2'), 0, 2.6); r = random.Random(3)
    for i in range(12): a = i * TAU / 12; B.ball(280 + math.cos(a) * 72, S.y_of(M(303) + math.sin(a) * 22), 3, 3.4, B.mat(('#ffc4de', '#d9c4fa')[i % 2], .5, coat=.3), 1, 1, .4)
    for i in range(26): B.ball(r.uniform(0, 560), S.y_of(M(r.uniform(290, 320))), 1.6, 1.8, B.mat('#e0bb84', .9), 1.3, 1, .35)


def fair():
    """Ring toss: a wooden stage, two small tents, flags."""
    off = lambda x, l: 0 if 70 < x < 490 and L(445) < l < L(366) else 1
    island(keep=off, blossoms=False)
    for x, y, h, k in ((44, 270, 116, 1), (518, 270, 116, 2), (112, 238, 56, 3), (452, 238, 58, 4)): blossom(x, L(y), h, k, petals=40)
    for x, a in ((172, '#ff8fb8'), (390, '#9a7cf0')): fairy_tent(x, L(266), 64, a)
    wood, dark = B.mat('#e2ab6c', .5, coat=.3, bump=.15, bump_size=3), B.mat('#b9793f', .6, bump=.2, bump_size=3); y0, y1 = S.y_of(L(414)), S.y_of(L(372)); z = 24; p = math.radians(S.T['pitch']); f = lambda yy: S.y_of(L(yy)) - z / math.tan(p)      # a point of the top that is seen at the board height yy
    a, b = f(414), f(372); n = 7
    for i in range(n):
        y = a + (b - a) * (i + .5) / n; w0 = 388 - 52 * i / n; B.box(280, y, z - 3, w0, (b - a) / n - 1.2, 6, B.mat(B.mix('#e8b478', '#a86a34', .06 + .12 * (i % 2)), .5, coat=.35, bump=.15, bump_size=3), 1.4)
    B.box(280, a - 1, z - 14, 384, 5, 20, dark, 1.6); B.box(280, a - 3, z - 3.4, 394, 6, 6, wood, 2)
    for i in range(12): x = 280 + (i - 5.5) * 32; H.puff(H.round_off([(-15.6, 0), (15.6, 0), (9, -15), (-9, -15)], 3), 2, B.mat(('#fff6fb', '#b58af0', '#ff9cc6')[i % 3], .6, coat=.1), mid=(0, -6), flat=.7, x=x, y=a - 7, z=z - 5)
    for x in (92, 468): B.cyl(x, a - 4, 12, 7, 26, wood, bevel=1.4); B.ball(x, a - 4, 29, 8, B.mat('#ffd35a', .3, coat=.7))
    oval(280, L(520), 60, 15, B.mat('#f7dca8', .9, second='#eac890', bump=.2), 0, 1.4); pearls([(280 + math.cos(i * TAU / 26) * 62, L(520) + math.sin(i * TAU / 26) * 16, .7) for i in range(26)], 6)


def fairy_tent(x, line, h, col):
    """A round tent with stripes and a small flag."""
    y, z = S.y_of(line) + h * .3, S.up(h); w = h * .46; a, b = B.mat(col, .7, coat=.1), B.mat('#fff8fb', .75); n = 16
    for i in range(n):
        g = TAU * i / n; g1 = TAU * (i + 1) / n; m = a if i % 2 else b; P = lambda t, r, q: (x + math.cos(t) * r, y + math.sin(t) * r * .8, q)
        vs, fs = [], []; rows = [(w * .86, 0), (w * .9, z * .28), (w * .92, z * .52)]
        rows2 = [(w * 1.08, z * .5), (w * .72, z * .68), (w * .36, z * .84), (.4, z * 1.02)]
        for R in (rows, rows2):
            o = len(vs)
            for r, q in R:
                for k in range(5): t = g + (g1 - g) * k / 4; bulge = 1 + .05 * math.sin(k / 4 * PI); vs.append(P(t, r * bulge, q))
            for r in range(len(R) - 1): fs += [(o + r * 5 + k, o + r * 5 + k + 1, o + r * 5 + k + 6, o + r * 5 + k + 5) for k in range(4)]
        me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], fs); me.update(); B._add(me, m)
        B.ball(x + math.cos((g + g1) / 2) * w * 1.08, y + math.sin((g + g1) / 2) * w * .86, z * .485, w * .2, m, 1, .6, .7)
    B.flat([(-w * .24, 0), (-w * .2, z * .3), (0, z * .42), (w * .2, z * .3), (w * .24, 0)], 2, B.mat('#5a3a7a', .9), y=y - w * .74, x=x, bevel=.4); B.cyl(x, y, z * 1.1, .8, z * .2, B.mat('#a87a50', .6)); H.puff([(0, 0), (w * .44, z * .05), (0, z * .1)], 1.2, B.mat('#ffd35a', .5), x=x + .5, y=y, z=z * 1.1, mid=(w * .12, z * .05)); B.ball(x, y, z * 1.21, 1.8, B.mat('#ffd35a', .3, metal=.4))


def pond():
    """The mushroom hop: a round pond with lilies; the mushrooms themselves are drawn by the game."""
    c, a, b = L(386), 300, 88; inside = lambda x, l, k=1.: ((x - 280) / (a * k)) ** 2 + ((l - c) / (b * k)) ** 2 < 1
    island(keep=lambda x, l: 0 if inside(x, l, 1.04) else 1, near=False)
    oval(280, c - 2, a + 10, b + 9, B.mat('#e9d3a0', .9, bump=.3, second='#d8bd84'), -.6, 1.6); r = random.Random(5); p = math.sin(math.radians(S.T['pitch'])); vs, fs, cs = [(280, S.y_of(c), 1.8)], [], [PL.blend('#3f9ad4', '#3f9ad4', 0)[:3] + [0]]; n = 90
    for k in range(1, 15):
        q = k / 14
        for i in range(n): t = TAU * i / n; x, l = 280 + math.cos(t) * a * q, c + math.sin(t) * b * q; vs.append((x, S.y_of(l), 1.8)); m = noise.noise(Vector((x * .016, l * .06, 4.))) * .4 + .25 + max(0, q - .72) * 2.1; cs.append(PL.blend('#4aa3dc', '#b8ecf4', max(0, min(1, m)))[:3] + [0])
    fs += [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + (k - 1) * n + i, 1 + k * n + i, 1 + k * n + (i + 1) % n, 1 + (k - 1) * n + (i + 1) % n) for k in range(1, 14) for i in range(n)]
    PL.mesh(vs, fs, cs, PL.painted(.35, .2, .1, 5., 'water', coat=0)); w = B.mat('#e8fbff', .5)
    for i in range(34):
        x, l = r.uniform(20, 540), r.uniform(c - b, c + b)
        if inside(x, l, .88): B.ball(x, S.y_of(l), 2.2, r.uniform(5, 13), w, 1, .16, .05)
    P = []
    for i in range(64): t = TAU * i / 64 + r.uniform(-.02, .02); P.append((280 + math.cos(t) * (a + 5), c + math.sin(t) * (b + 5), r.uniform(.7, 1.15)))
    pearls(P, 7.4, ('#e8e2f0', '#cfc6dc', '#f8eef8', '#d8c8ea'))
    for x, y, s in ((70, 428, 1.), (208, 440, .8), (352, 446, .9), (496, 424, 1.), (170, 330, .7), (420, 328, .7), (300, 318, .6)): lily(x, L(y), 15 * s, i=int(x))
    for x, l, k in ((22, L(352), 5), (536, L(350), 5)): W.reeds(x, l, k, int(x))
    for x, y, h, c2 in ((36, 528, 40, '#ff8fbe'), (74, 546, 30, '#ffd35a'), (524, 532, 40, '#c9a2ff'), (488, 548, 30, '#ff8fbe')): flower(x, L(y), h, c2, x)


def lily(x, line, r, i=0):
    y = S.y_of(line); m = B.mat('#5cb85a', .6, coat=.3, second='#7acb6c'); a = .5 + i; B.flat([(0, 0)] + [(math.cos(a + .35 + t * (TAU - .7) / 24) * r, math.sin(a + .35 + t * (TAU - .7) / 24) * r) for t in range(25)], 1.2, m, y=0, bevel=.4, x=x, z=0).rotation_euler = (PI / 2, 0, 0); o = bpy.context.scene.objects[-1]; o.location = (x, y, 2.6)
    if i % 2 == 0:
        for q in range(8): t = q * TAU / 8; B.ball(x + math.cos(t) * r * .3, y + math.sin(t) * r * .3, 6, r * .26, B.mat('#ffb4d6' if q % 2 else '#ffe0ee', .5, coat=.2), .55, .55, 1.2, (math.sin(t) * -.6, math.cos(t) * .6, 0))
        B.ball(x, y, 6.6, r * .16, B.mat('#ffd24a', .5))


def picnic():
    """Under the blossom tree: the blanket and the basket. The dance floor comes from the atlas (b_dreamland.py)."""
    island(blossoms=False)
    for x, y, h, k in ((66, 292, 176, 1), (494, 262, 100, 2), (156, 236, 54, 3), (440, 236, 58, 4)): blossom(x, L(y), h, k, petals=int(h * .6))
    # the blanket with its basket lies on the left, the middle stays free for the cards
    x0, l0 = 116, L(330); q = [(-54, -20), (44, -23), (60, 16), (-40, 20)]; lay([(x0 + a, l0 + b) for a, b in q], B.mat('#fff6fb', .8), .6, 1.4)
    for i in range(5):
        for j in range(4):
            if (i + j) % 2: continue
            f = lambda u, v: ((q[0][0] * (1 - u) + q[1][0] * u) * (1 - v) + (q[3][0] * (1 - u) + q[2][0] * u) * v, (q[0][1] * (1 - u) + q[1][1] * u) * (1 - v) + (q[3][1] * (1 - u) + q[2][1] * u) * v); c = [f(i / 5, j / 4), f((i + 1) / 5, j / 4), f((i + 1) / 5, (j + 1) / 4), f(i / 5, (j + 1) / 4)]
            lay([(x0 + a, l0 + b) for a, b in c], B.mat('#ff9cc0', .8), 1.8, .5)
    y = S.y_of(l0 + 4); bk = B.mat('#d99a50', .7, bump=.8, bump_size=10, second='#b87a38'); B.lathe([(0, 0), (12, 0), (16, 14), (15, 15), (0, 13)], bk, x0 - 12, y, 3, curve=False); B.ring(x0 - 12, y, 17, 14, 1.8, bk, rot=(PI / 2, 0, 0), sz=1); [B.ball(x0 - 18 + i * 6, y - 3, 19, 4.6, B.mat(c, .3, coat=.6)) for i, c in enumerate(('#e8483a', '#ffd35a', '#8ac84a'))]
    B.cyl(x0 + 20, y - 4, 4.4, 11, 2, B.mat('#ffffff', .3, coat=.6)); B.cyl(x0 + 20, y - 4, 8, 8, 6, B.mat('#ffc8de', .5), bevel=1.6); B.ball(x0 + 20, y - 4, 13, 2.6, B.mat('#e8483a', .3, coat=.7)); B.cyl(x0 + 38, y + 6, 9, 4, 12, B.mat('#8ac8f8', .3, coat=.6), r2=4.6)
    for i, (x, y2) in enumerate(((210, 300), (470, 330), (250, 340), (420, 500), (150, 440), (360, 306))): W.toadstool(x, L(y2), 13 + i % 3 * 3, ('#ff7a9c', '#b58af0', '#ffb04a')[i % 3])


def lampion(x, y, z, r, col, glow=.5):
    """A paper lantern with soft ribs."""
    m = B.mat(col, .6, glow=glow); B.ball(x, y, z, r, m, 1, 1, 1.12)
    for k in (-.6, -.2, .2, .6): B.ring(x, y, z + k * r * 1.1, r * math.sqrt(1 - k * k) * 1.005, r * .035, B.mat(B.darker(col, .2), .6, glow=glow * .6))
    for k in (-1, 1): B.cyl(x, y, z + k * r * 1.12, r * .42, r * .22, B.mat('#8a5a3a', .6), bevel=.4)
    B.tube([(x, y, z - r * 1.2), (x, y, z - r * 1.7)], r * .07, B.mat('#ffd35a', .5))


def tent():
    """The hat game, inside the big tent: a curtain of stars, lamps, a long table (its top at the board 398-428, the cloth to 466)."""
    Y = 90; cols = ('#6a48b4', '#5a3aa4'); p = math.radians(S.T['pitch']); zz = lambda b, y: (L(b) - y * math.sin(p)) / math.cos(p)
    B.box(280, S.y_of(L(446)) - 100, -4, 700, 1000, 8, B.mat('#a8683c', .6, coat=.2, bump=.15, bump_size=3), 0); YW = S.y_of(L(446)) + 40
    for i in range(9): B.box(i * 70, YW - 260, .4, 1.6, 620, 1.2, B.mat('#6e4026', .8), .2)
    for i in range(30): x = i * 20 - 10; B.tube([(x + 3 * math.sin(i), YW - (i % 2) * 5, zz(-20, YW)), (x + 5 * math.sin(i * 1.7), YW - (i % 2) * 5, zz(200, YW)), (x - 2, YW - (i % 2) * 5, zz(462, YW))], 12.5, B.mat(cols[i % 2], .75), smooth=False)
    r = random.Random(4)
    for i in range(26): x, b = r.uniform(10, 550), r.uniform(150, 370); B.star(x, YW - 19, zz(b, YW), 4 + 5 * r.random() ** 2, B.mat('#ffdf8a' if i % 3 else '#d8c4ff', .4, glow=.35))
    # the striped roof edge
    y = YW - 60; n = 10
    for i in range(n): x = 28 + i * 56; m = B.mat('#ff8fb4' if i % 2 else '#fff6fa', .7); H.puff(H.round_off([(-28, 200), (28, 200), (28, 0), (20, -20), (-20, -20), (-28, 0)], 3), 9, m, mid=(0, 90), flat=.6, x=x, y=y, z=zz(118, y))
    B.box(280, y - 4, zz(98, y), 640, 5, 5, B.mat('#ffd35a', .4, coat=.4), 1.6)
    y = YW - 44; at = lambda u: (560 * u, zz(150 + 150 * u * (1 - u), y)); B.tube([(at(i / 20)[0], y, at(i / 20)[1]) for i in range(21)], 1.1, B.mat('#2a1a4a', .7))
    for i in range(7): x, z = at((i + .5) / 7); lampion(x, y - 1, z - 22, 15, ('#ff9cc4', '#ffd84a', '#8ac8f8')[i % 3], .75); D.glow(x, y - 30, z - 24, '#ffd890', .1, 10)
    # boxes with ribbons at both sides, behind the table
    for x, w, h, c in ((40, 60, 70, '#e85a8a'), (516, 70, 60, '#4aa0d8'), (28, 40, 104, '#ffb84a'), (532, 44, 96, '#8ac84a')): yb = YW - 26 if h > 90 else YW - 50; B.box(x, yb, h / 2, w, 24, h, B.mat(c, .5, coat=.3), 3); B.box(x, yb - 1, h / 2, 7, 25, h + 1, B.mat('#fff4d8', .5), 1)
    # the table
    a = S.y_of(L(446)) - 26; T = 46; f = lambda b: (L(b) - T * math.cos(p)) / math.sin(p); y0, y1 = f(428), f(398); m = B.mat('#eeb980', .45, coat=.4, bump=.12, bump_size=3); B.box(280, (y0 + y1) / 2, T - 4, 544, y1 - y0, 8, m, 3)
    for i in range(12): x = 32 + i * 45; H.puff(H.round_off([(-22.4, 0), (22.4, 0), (22.4, -24), (10, -36), (-10, -36), (-22.4, -24)], 3), 3, B.mat('#fffaff' if i % 2 else '#c39af2', .7), mid=(0, -12), flat=.7, x=x, y=y0 - 1, z=T - 3)
    B.box(280, y0 + 14, 14, 520, 4, 40, B.mat('#4a2c60', .9), 0)


def course(late=False):
    """The race from the side, 560 x 346 (board 214-560): the path at 390-432."""
    M = lambda y: 560 - y; hor = M(330); off = lambda x, l: 0 if M(438) < l < M(382) else 1
    water(M(340), M(306), '#5a9fe0', '#b4def8', lights=20, z=-6); y = S.y_of(M(312)); H.dome(430, y, -6, 60, 16, 10, B.mat('#8fd07a', .9)); H.dome(430, y - 3, -7, 68, 22, 2, B.mat('#f6e6bc', .9)); B.group(lambda: SK.castle('#f3ebff', '#8f62d0', '#ffe08a', .3, '#8fd07a', 0), 430, y - 6, 3, .66); blossom(110, M(312), 40, 4); H.dome(110, y, -6, 46, 16, 7, B.mat('#8fd07a', .9))
    for x, b, s in ((60, 250, .9), (200, 272, .6), (330, 244, .7), (520, 262, .9)): cloud(x, M(b), s, glow=.16)
    W.ground(hor, wave=0, lo='#6cba60', hi='#b0e692'); W.hedge(-10, 574, M(331), 10, '#4f9a50', '#94d478', seed=5, dots='#ffb0d0')
    for i, (x, y2, h) in enumerate(((28, 372, 104), (182, 352, 62), (292, 346, 50), (388, 352, 62), (536, 372, 104))): blossom(x, M(y2), h, i + 1, petals=int(h * .4))
    y = S.y_of(M(382)); f, g = B.mat('#fff6fb', .6, coat=.2), B.mat('#ecd8f4', .6)
    for z in (6, 14): B.box(280, y + 2, z, 600, 2.4, 3, g, .8)
    for i in range(38): B.flat([(-2.8, 0), (-2.8, 17), (0, 21), (2.8, 17), (2.8, 0)], 3, f, y=y, bevel=.7, x=6 + i * 15.2)
    strip(M(432), M(391), lambda l: (-10, 570), '#fbe6bc', '#f0cf98', z=1.4, m=80, n=16)
    pearls([(x, M(b), .72 if b < 400 else .95) for b, st in ((390, 19), (434, 25)) for x in range(6, 566, st)], 6.8); W.blades(1500, 8, M(440), '#5aa650', '#b0e48e', (4, 10), 2); W.flowers(70, 10, M(446), FLOW, 4, 1.); r = random.Random(2)
    for i in range(40): B.ball(r.uniform(0, 560), S.y_of(M(r.uniform(396, 428))), 1.6, 1.8, B.mat('#e0bb84', .9), 1.3, 1, .35)
    for x, b, h, c in ((30, 520, 34, '#ff8fbe'), (64, 538, 26, '#ffd35a'), (520, 516, 34, '#c9a2ff'), (492, 540, 26, '#ff8fbe'), (286, 536, 24, '#8fc4ff')): flower(x, M(b), h, c, x)


def finale():
    """The end of the games: a night with a moon, the island with lamps, a stage of wood (board 516-550)."""
    late = True; hor = L(392); water(L(400), L(352), '#3a4a9c', '#8a92e0', lights=30, z=-6); y = S.y_of(L(362)); H.dome(410, y, -6, 66, 16, 10, B.mat('#4f8a72', .9)); B.group(lambda: SK.castle('#d8ccf4', '#7a50c0', '#ffe08a', 2., '#4f8a72', 0), 410, y - 6, 3, .86); H.dome(110, y, -6, 50, 16, 8, B.mat('#4f8a72', .9)); blossom(110, L(364), 48, 4, '#8a4a90', '#e09ad0')
    W.ground(hor, wave=0, lo='#3f7a68', hi='#6fb080'); W.hedge(-10, 574, L(393), 12, '#336a58', '#6aa87a', seed=5, dots='#ffc4e0')
    for i, (x, y2, h) in enumerate(((26, 460, 150), (534, 460, 150), (150, 416, 70), (430, 416, 66))): blossom(x, L(y2), h, i + 1, '#9a4a8c', '#f0a4d0', petals=30)
    W.blades(1400, 6, hor - 8, '#3a7060', '#7ab888', (4, 9), 2, lambda x, l: 0 if 40 < x < 520 and l < L(500) else 1)
    for x in (58, 502): yy = S.y_of(L(470)); B.cyl(x, yy, S.up(60), 3.4, S.up(120), B.mat('#5a4080', .6)); lampion(x, yy, S.up(128), 13, '#ffd878', 1.2); D.glow(x, yy - 30, S.up(120), '#ffd08a', .5, 14)
    p = math.radians(S.T['pitch']); T = 22; f = lambda b: (L(b) - T * math.cos(p)) / math.sin(p); a, b = f(536), f(506)
    for i in range(6): B.box(280, a + (b - a) * (i + .5) / 6, T - 3, 460 - 24 * i / 6, (b - a) / 6 - 1.2, 6, B.mat(B.mix('#d89a60', '#8a5430', .06 + .12 * (i % 2)), .5, coat=.35, bump=.15, bump_size=3), 1.4)
    B.box(280, a - 1, T - 14, 456, 5, 22, B.mat('#8a5434', .6), 1.6)
    for i in range(15): H.puff(H.round_off([(-15, 0), (15, 0), (9, -15), (-9, -15)], 3), 2, B.mat(('#fff0fb', '#b58af0', '#ff9cc6')[i % 3], .6), mid=(0, -6), flat=.7, x=280 + (i - 7) * 30.6, y=a - 7, z=T - 4)


ALL = {
    'fairy_track': lambda: shot('fairy_track', track, 560, 560, 26, FAIRYSKY()),
    'fairy_cross': lambda: clear('fairy_cross', cross, 560, 84, 26),
    'fairy_fair': lambda: shot('fairy_fair', fair, 560, 560, 26, FAIRYSKY()),
    'fairy_pond': lambda: shot('fairy_pond', pond, 560, 560, 26, FAIRYSKY()),
    'fairy_picnic': lambda: shot('fairy_picnic', picnic, 560, 560, 26, FAIRYSKY()),
    'fairy_tent': lambda: shot('fairy_tent', tent, 560, 560, 20, None, dict(sun=1.9, sky=.75, col='#fff0d6', world='#f0e6ff')),
    'fairy_course': lambda: shot('fairy_course', course, 560, 346, 26, sky([(0, '#a9cdf8'), (70, '#dccdf6'), (110, '#fbdcec'), (346, '#fbdcec')])),
    'fairy_finale': lambda: shot('fairy_finale', finale, 560, 560, 22, sky([(0, '#1c1c5e'), (190, '#453a94'), (330, '#8a62b8'), (400, '#e09ac0'), (560, '#e09ac0')], moon=(504, 56, 26, '#fff0c0'), stars=(130, 330, 5)), dict(sun=2.1, sky=.62, col='#d4d0ff', world='#a096ea')),
}
if __name__ == '__main__':
    import scenes_dreams; ALL.update(scenes_dreams.ALL); run(ALL, sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
