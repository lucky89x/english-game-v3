"""More places in the dreams of Dream Weaver (the first five are in scenes_dreams.py): 230 x 270 for the book, 380 x 272 for the child's own dream and the bedroom by day.
L(y): a line of the picture (from the top) -> its height over the lower edge. O(y): the same for the 380 pictures, where 0 is the ground on which the people stand and -243 the upper edge."""
from dreamland_kit import *
from scenes_dreams import L, O, Z, W0, H0, wood, book, pot_plant, rug, house, pic
sin, cos = math.sin, math.cos
_room, _window = room, window
def room(*a, **k):
    """The room of the kit; its huge wall gets flat normals (smooth ones turned the lower part of the wall grey)."""
    old = set(bpy.data.objects); y = _room(*a, **k)
    for o in bpy.data.objects:
        if o not in old and o.type == 'MESH' and o.dimensions.z > 800: o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons)); o.data.update()
    return y
def window(x, z0, w, h, y, frame='#fff6e8', **k):
    """The window of the kit with closed corners."""
    _window(x, z0, w, h, y, frame, **k); p = math.radians(S.T['pitch']); f = B.mat(frame, .5, coat=.3); [B.box(x + i * w / 2, y - 3.2, (v - y * sin(p)) / cos(p), 6, 8.4, 6, f, 1.4) for i in (-1, 1) for v in (z0, z0 + h)]
SOFTROOM = dict(sun=1.8, sky=.85, col='#ffecd6', world='#cfcaf6')


def globe(x, z, r, far, sea, land, ice=None, seed=1, size=1.5, level=.08, glow=.12, tilt=.3):
    """A planet in the sky: its middle is seen at x, z (over the lower edge). Its lands are soft patches of noise."""
    vs, fs, cs = [], [], []; n, m = 160, 80; zz = seen(x, 0, z, far)
    for j in range(m + 1):
        for i in range(n):
            a, b = i * TAU / n, PI * j / m; v = Vector((sin(b) * cos(a), sin(b) * sin(a), cos(b))); k = noise.noise(v * size + Vector((seed * 3.1, 0, 0))) + .45 * noise.noise(v * size * 2.7 + Vector((0, seed * 5.3, 0)))
            q = max(0, min(1, (k - level) / .05)); c = PL.blend(sea, land, q); q2 = max(0, min(1, (k - level - .22) / .16)); c = PL.blend(c, B.darker(land, .18), q2 * .7)
            if ice: c = PL.blend(c, ice, max(0, min(1, (abs(v.z) - .84) / .04)))
            w = Vector((v.x, v.y * cos(tilt) - v.z * sin(tilt), v.y * sin(tilt) + v.z * cos(tilt))); vs.append((x + w.x * r, far + w.y * r, zz + w.z * r)); cs.append(c[:3] + [0])
    for j in range(m):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; fs.append((a + n, b + n, b, a))
    return PL.mesh(vs, fs, cs, PL.painted(.8, .4, .15, 8, 'globe', coat=0))


def craters(spots, col, dark, up_=1.):
    """Shallow bowls in the ground: (x, line, half width). A soft wall round a dark floor."""
    p = sin(math.radians(S.T['pitch']))
    for x, l, r in spots:
        o = B.lathe([(0, .3), (r * .62, .5), (r * .78, r * .1), (r * .92, r * .2), (r * 1.12, r * .1), (r * 1.36, -.6)], B.mat(col, .95, bump=.25, bump_size=6), x, S.y_of(L(l)), .3, n=72); o.scale = (1, .34 / p, up_)
        o = B.lathe([(0, .9), (r * .6, .9), (r * .7, .4)], B.mat(dark, .95, bump=.2), x, S.y_of(L(l)), .3, n=72); o.scale = (1, .34 / p, up_)


# ---------------------------------------------------------------- level 1: Nico's room at night
def nico():
    y = room('#6676c0', '#606fba', '#a5775c', L(214), 14, '#c9d0ee', 8); r = random.Random(4)
    for i in range(24): B.star(16 + (i % 6) * 40 + (i // 6 % 2) * 20, y - .8, Z(L(18 + i // 6 * 48), y), 3.4, B.mat('#7585ca', .8), 1.2)
    window(176, L(102), 72, 76, y, night=True)
    # a shelf with books and a globe
    z = Z(L(112), y - 14); B.box(64, y - 13, z, 92, 24, 5, wood('#c98f5a'), 1.6)
    for x in (30, 98): B.box(x, y - 9, z - 7, 4, 14, 11, wood('#a06c40'), 1.2)
    for x, w, h, c in ((28, 6, 25, '#e8705a'), (35, 7, 21, '#ffc85a'), (43, 6, 27, '#6ab88a'), (50, 7, 23, '#8a7ae0')): B.box(x, y - 13, z + 2.5 + h / 2, w, 16, h, B.mat(c, .6, coat=.2), 1)
    B.cyl(92, y - 13, z + 4, 7, 3, wood('#a06c40'), bevel=1); B.cyl(92, y - 13, z + 8, 1.4, 7, B.mat('#e8b84a', .4, metal=.3)); B.ball(92, y - 13, z + 20, 10, B.mat('#5aa4dc', .4, coat=.4)); B.ball(89, y - 20, z + 22, 5, B.mat('#8ad07a', .6), 1.1, .5, .8)
    # the desk: its top is seen at 186-192, its feet at 244
    yf = S.y_of(L(244)); d = 26; h = Z(L(192), yf); B.box(79, yf + d / 2, h - 2.5, 142, d, 5, wood('#c98f5a'), 2)
    for x in (16, 142): B.box(x, yf + 4, h / 2 - 2, 8, 7, h - 4, wood('#a8744a'), 1.6); B.box(x, yf + d - 4, h / 2 - 2, 8, 7, h - 4, wood('#8a5c3a'), 1.6)
    B.box(79, yf + 3, h - 11, 122, 4, 12, wood('#b07c50'), 1.4); rug(150, L(256), 74, 11, '#4a5aa8', '#8a9ae0')
    D.glow(70, y - 70, 150, '#ffd8a0', .22, 14)


# ---------------------------------------------------------------- Mars, and the way to it
def mars():
    W.ground(L(188), lo='#c06a48', hi='#e8986c', wave=4, wide=420, size=.012)
    for x, l, w, h, c, f in ((40, 190, 150, 34, '#b05a4a', 260), (190, 192, 190, 46, '#a24e48', 330), (118, 194, 150, 22, '#cc7656', 160)): S.hill(x, L(l), w, h, c, f)
    craters(((30, 236, 16), (196, 226, 13), (118, 258, 20)), '#dc8a60', '#9c4c32')
    for x, l, s, k in ((222, 252, 10, 2), (210, 258, 6, 3), (8, 214, 9, 5), (84, 206, 6, 7), (152, 204, 7, 9), (12, 262, 7, 4)): PL.stone(x, S.y_of(L(l)), s * .4, s, '#c47050', k, .8)
    globe(184, L(42), 14, 1500, '#3f94dc', '#7cc46a', '#ffffff', 4, 1.7)


def space():
    globe(180, L(56), 40, 900, '#e0683c', '#bc4a2a', '#f8d8b8', 2, 1.6, .06, tilt=.2); globe(24, L(262), 58, 900, '#3a92dc', '#74c066', '#ffffff', 7, 1.5, .04)


# ---------------------------------------------------------------- the museum
def hall():
    y = room('#444c86', '#3f4780', '#5a5488', L(218), 0, '#6a72ac', 7); st = B.mat('#7880b8', .7, bump=.12, bump_size=5, second='#6c74ac')
    # the high window with the moon
    c, zb, zt = 115, Z(L(116), y), Z(L(60), y); arch = lambda w, k=0: [(-w, zb - k), (-w, zt)] + [(-cos(PI * i / 20) * w, zt + sin(PI * i / 20) * w) for i in range(1, 20)] + [(w, zt), (w, zb - k)]
    B.flat(arch(45, 5), 8, st, y=y - 3, bevel=1.6, x=c); B.flat(arch(37), 2, B.mat('#2a3a94', .4, glow=.55), y=y - 8.6, bevel=.1, x=c); r = random.Random(3)
    for a, b in ((90, 52), (98, 84), (140, 96), (112, 38), (134, 84), (86, 104), (104, 66)): B.ball(a, y - 10, Z(L(b), y - 10), r.uniform(.9, 1.4), B.mat('#fff4c8', .5, glow=2.))
    B.ball(130, y - 10.4, Z(L(62), y - 10), 12, B.mat('#fff0b8', .5, glow=1.1), 1, .12, 1)
    m = B.mat('#8088be', .6); B.box(c, y - 12, (zb + zt + 37) / 2, 3.4, 4, zt + 37 - zb, m, 1); B.box(c, y - 12, zt - 1, 74, 4, 3.4, m, 1); B.box(c, y - 14, zb - 4, 98, 18, 7, st, 2)
    # a moulding under the ceiling, and two fluted pillars whose feet stand on 220
    B.box(115, y - 5, Z(L(5), y - 5), 300, 12, 12, st, 3); yp = S.y_of(L(217)); 
    for x in (25, 205):
        z1 = Z(L(26), yp); B.cyl(x, yp, z1 / 2, 17, z1, st, 15.4)
        for i in range(9): a = PI + PI * (i + .5) / 9; B.cyl(x + cos(a) * 16.6, yp + sin(a) * 16.6, z1 / 2, 1.3, z1 - 22, B.mat('#646ca6', .8), bevel=.4)
        for z, w, h in ((4, 46, 9), (11.5, 39, 6), (z1 - 5, 40, 7), (z1 + 4, 50, 11)): B.box(x, yp, z, w, 34, h, st, 2.4)
    yc = (y - 150) / 2 - 4; B.box(115, yc, .5, 84, y + 146, 1, B.mat('#8a5a94', .95, bump=.3, bump_size=12), .3); B.box(115, yc, .2, 94, y + 146, 1, B.mat('#c8a86a', .8), .3)


def moonbeam(im): im.info['k'] = im.width / W0; return H.glow(im, [('poly', [(80, 112), (150, 112), (196, 270), (44, 270)], '#c4ccff', .26)], 9)


def coffin(x, line, h, col, stripe, face='#f0cc92'):
    """A painted coffin that stands against the wall; x its middle, 46 wide at the shoulders."""
    y = S.y_of(line); H_ = Z(line + h, y - 8); k = H_ / 160; half = [(17, 0), (18, 14), (23, 112), (21, 134), (13, 152), (0, 160)]; pts = [(-a, b * k) for a, b in half] + [(a, b * k) for a, b in half[::-1][1:]]
    B.flat(H.round_off([(a * 1.13, b * 1.025 - 1) for a, b in pts], 2), 12, B.mat(B.darker(col, .35), .6, coat=.2), y=y + 2, bevel=2.4, x=x); m = B.mat(col, .4, coat=.5, metal=.1); B.flat(H.round_off(pts, 2), 14, m, y=y - 7, bevel=4.5, x=x)
    f = y - 14; hood = B.mat(stripe, .5, coat=.3); B.ball(x, f + 1, 129 * k, 19, hood, 1, .42, 1.15); [B.box(x + s * 14, f, 108 * k, 9, 5, 24, hood, 2.4, (0, s * .12, 0)) for s in (-1, 1)]; [B.box(x + s * 14, f - 2.8, 108 * k + q, 8.6, 1.4, 2.4, B.mat('#ffd873', .5), .5, (0, s * .12, 0)) for s in (-1, 1) for q in (-8, -2, 4)]
    B.ball(x, f - 4, 126 * k, 12, B.mat(face, .5, coat=.2), 1, .5, 1.14); [B.ball(x + s * 4.6, f - 9.6, 128 * k, 1.9, B.mat('#33241f', .3, coat=.6), 1, .5, 1.2) for s in (-1, 1)]; B.tube([(x - 3, f - 9.8, 121 * k), (x, f - 10.2, 120 * k), (x + 3, f - 9.8, 121 * k)], .7, B.mat('#8a4a30', .5)); B.box(x, f - 8.6, 112 * k, 4, 4, 8, B.mat('#33447a', .5, coat=.3), 1.2)
    for i, z in enumerate((88, 71, 54, 37, 20)): w = 17 + 4.4 * z / 100; B.box(x, y - 14.2, z * k, w * 2 - 9, 2, 5, B.mat('#c8604c' if i % 2 else '#fff0c8', .5, coat=.3), .8)
    B.lathe([(0, -1), (6, -.6), (6, .6), (0, 1)], B.mat('#ffd873', .3, metal=.3), x, y - 15.4, 79.5 * k, rot=(PI / 2, 0, 0))


def tomb():
    y = S.y_of(L(210)); r = random.Random(6); B.box(115, y + 12, 200, 400, 10, 700, B.mat('#4a3424', .95), 0)
    for j in range(5):
        z0, z1 = Z(L(210 - j * 50), y), Z(L(160 - j * 50), y)
        for i in range(-1, 4): x = i * 80 + (j % 2) * 40 - 4; B.box(x + 40, y + 4 + r.uniform(-1, 1), (z0 + z1) / 2, 77.5, 10, z1 - z0 - 2.6, B.mat(B.mix('#ac8860', '#957048', r.random()), .95, bump=.35, bump_size=4), 2.6)
    # pictures cut into the stone between the coffins: sun, water, eyes
    k = B.mat('#76553a', .95); f = y - 1.6; zz = lambda v: Z(L(v), y)
    B.ring(116, f, zz(77), 9, 1.5, k, rot=(PI / 2, 0, 0)); B.ball(116, f, zz(77), 3.4, k, 1, .3, 1); B.tube([(87 + q * 8.3, f, zz(95 + (q % 2) * 5)) for q in range(8)], 1.2, k, smooth=False)
    for x in (92, 140): B.tube([(x - 8, f, zz(77)), (x, f, zz(71)), (x + 8, f, zz(77))], 1.2, k); B.tube([(x - 8, f, zz(77)), (x, f, zz(82)), (x + 8, f, zz(77))], 1.2, k); B.ball(x, f, zz(76.6), 2.2, k, 1, .4, 1)
    pl = B.mat('#a8845a', .95, bump=.4, bump_size=3); rows = [(210, 226), (226, 246), (246, 272)]
    B.box(115, y / 2 - 60, -6, 400, y + 130, 8, B.mat('#6a4c32', .95), 0)
    for j, (a, b) in enumerate(rows):
        for i in range(-1, 5): B.box(i * 62 + (j % 2) * 30 + 20, (S.y_of(L(a)) + S.y_of(L(b))) / 2, -1, 60, S.y_of(L(a)) - S.y_of(L(b)) - 3, 5, B.mat(B.mix('#b08c60', '#98744c', r.random()), .95, bump=.4, bump_size=3), 1.4)
    coffin(35, L(207), 158, '#e2b044', '#3a5cae'); coffin(195, L(207), 158, '#4aa6ac', '#e2a83e');
    for x, c in ((72, '#c8683a'), (160, '#b8864a')): B.lathe([(0, 0), (5, 0), (9, 7), (8, 15), (4, 20), (5.4, 23), (4.4, 23), (0, 20)], B.mat(c, .7), x, y - 12, 0); B.lathe([(8.7, 9), (9, 12)], B.mat('#f4e2b4', .7), x, y - 12, 0)
    for x in (66, 164): D.glow(x, y - 60, 190, '#ffb868', .5, 10)


def model_ship(x, y, z, s, sail='#ff9466', hull='#4a90d0', stand=True):
    """A model of a sailing boat on a shelf; z: the shelf, 62 * s wide, 72 * s high."""
    def go():
        h = B.mat(hull, .35, coat=.6)
        H.puff(H.round_off([(-32, 23), (34, 23), (28, 12), (17, 6), (-15, 6), (-25, 11)], 2), 11, h, mid=(1, 18), flat=.45)
        B.box(1, -1, 23, 67, 20, 3, wood('#e2ae6c'), 1.2); B.cyl(0, 0, 45, 1.5, 48, wood('#8a5a34')); w1, w2 = B.mat('#fffaf0', .8), B.mat(sail, .8)
        H.puff([(3, 64), (3, 28), (28, 28)], 2.6, w1, y=-1, mid=(11, 40)); H.puff([(-3, 59), (-3, 28), (-21, 28)], 2.6, w2, y=-1, mid=(-9, 38)); B.flat([(0, 69), (-11, 65.5), (0, 62)], 1, B.mat('#ffd35a', .6), bevel=.3)
        if not stand: return
        for a in (-13, 13): B.box(a, 0, 3, 5, 15, 7, wood('#8a5a34'), 1.2)
        B.box(0, 0, 1, 40, 15, 2.4, wood('#a87044'), .8)
    B.group(go, x, y, z, s)


def cabin():
    y = room('#5d82aa', '#577ba2', '#a87c50', L(210), 0, '#dfe8f2', 8); r = random.Random(2)
    for i in range(11): B.box(i * 24 - 5, y - 1, 200, 23, 3, 420, B.mat(B.mix('#6288b2', '#587ca6', r.random()), .7, coat=.1), 1.2)
    for x, l, w, s, sl, hu in ((61, 121, 94, .98, '#ff9466', '#4a90d0'), (172, 104, 80, .76, '#ffd35a', '#c8584a')):
        z = Z(L(l), y - 24); B.box(x, y - 13, z, w, 24, 6, wood('#d09a62'), 1.8); [B.box(x + k * (w / 2 - 12), y - 9, z - 8, 5, 14, 11, wood('#a06c40'), 1.4) for k in (-1, 1)]; model_ship(x, y - 14, z + 3, s, sl, hu)
    z = Z(L(40), y - 8); w, c = B.mat('#fff8ee', .5, coat=.3), B.mat('#e2523f', .5, coat=.3); B.ring(118, y - 8, z, 15, 5, w, rot=(PI / 2, 0, 0))
    for i in range(4):
        a = PI / 4 + i * PI / 2; q = [(118 + cos(a + d) * 15, y - 8, z + sin(a + d) * 15) for d in (-.26, 0, .26)]; B.tube(q, 5.7, c)
    # low down: a panel, a chest and a coil of rope; the middle stays free for the captain
    B.box(115, y - 2, Z(L(158), y), 300, 7, 5, B.mat('#dfe8f2', .5, coat=.2), 1.6)
    for i in range(3): B.ring(206, y - 26, 3 + i * 4.6, 13 - i * .6, 2.6, B.mat('#e2c088', .9, bump=.8, bump_size=20))
    oval(112, L(250), 90, 14, B.mat('#c8584a', .9, bump=.4, bump_size=12), 0, 1.2); oval(112, L(250), 80, 11.6, B.mat('#e8c890', .9, bump=.4, bump_size=12), .5, 1.2); D.glow(115, y - 70, 190, '#ffd8a0', .4, 14)


# ---------------------------------------------------------------- level 2: the thirteenth button
def cloud_floor(x0, x1, line, r, y, seed=1):
    """A small cloud on which something stands in the air: its upper edge is seen on the line."""
    q = random.Random(seed); n = max(3, round((x1 - x0) / (r * .9))); B.blob([(x0 + (x1 - x0) * i / (n - 1), y + q.uniform(-4, 4), seen(0, 0, line, y) - r * q.uniform(.75, .95), r * (1.05 if 0 < i < n - 1 else .7)) for i in range(n)] + [(x0 + (x1 - x0) * (i + .5) / n, y + 3, seen(0, 0, line, y) - r * 1.6, r * .9) for i in range(1, n - 1)], B.mat('#ffffff', .95, glow=.14), res=max(1., r * .13), stiff=2)


def arch_door(x, foot, w, h, y, col):
    """A round door in its frame, w x h in the picture; its foot is seen on the line `foot` (over the lower edge)."""
    z0, H_ = seen(0, 0, foot, y), S.up(h); arch = lambda a, t: [(-a, 0), (-a, t - a)] + [(-cos(PI * i / 18) * a, t - a + sin(PI * i / 18) * a) for i in range(1, 18)] + [(a, t - a), (a, 0)]
    B.flat(arch(w / 2, H_), 9, wood('#a87044'), y=y, bevel=1.8, x=x, z=z0); m = B.mat(col, .45, coat=.4); B.flat(arch(w / 2 - 5, H_ - 5), 6, m, y=y - 4, bevel=1.2, x=x, z=z0)
    d = B.mat(B.darker(col, .16), .5, coat=.3); B.flat(arch(w / 2 - 10, H_ * .56 - 6), 1.6, d, y=y - 7.2, bevel=.6, x=x, z=z0 + H_ * .44 - 3 + 4); B.box(x, y - 7.2, z0 + H_ * .24, w - 20, 1.6, H_ * .28, d, .7); B.ball(x + w / 2 - 11, y - 9.4, z0 + H_ * .4, 2.8, B.mat('#ffd35a', .25, coat=.6, metal=.3))


def roofs():
    def flatroof(x0, x1, top, wall, edge, y, n=2):
        d = 90; x, w = (x0 + x1) / 2, x1 - x0; h = seen(0, 0, L(top), y); B.box(x, y + d / 2, h / 2 - 60, w, d, h + 120, B.mat(wall, .85, bump=.15), 2); e = B.mat(edge, .7, coat=.1)
        B.box(x, y + d / 2, h - .5, w - 6, d - 6, 2, B.mat(B.mix(edge, '#ffffff', .35), .9, bump=.2), .4); [B.box(x, y + q, h + 1.5, w + 5, 6, 7, e, 1.6) for q in (0, d)]; [B.box(x + k * w / 2, y + d / 2, h + 1.5, 6, d + 5, 7, e, 1.6) for k in (-1, 1)]
        for i in range(n): X = x0 + w * (i + .5) / n; B.box(X, y - 1, h - 27, 15, 3, 21, B.mat('#fffaf0', .6), 1.4); B.box(X, y - 2.4, h - 27, 11, 2, 17, B.mat('#8ccbe8', .3, coat=.4, glow=.1), .8); B.box(X, y - 3, h - 27, 1.6, 2, 17, B.mat('#fffaf0', .6), .3)
        return h
    a = S.y_of(8); flatroof(-14, 34, 220, '#f0c49a', '#c87a5a', a); h = flatroof(41, 126, 212, '#e89a7e', '#b8604c', a - 10, 2); flatroof(133, 246, 224, '#d8c4e8', '#9a7ec0', a - 4, 3)
    # the hole that the lift made: dark, with broken edges and pieces of the roof
    y = a + 32; B.ball(88, y, h + .4, 1, B.mat('#3c3040', .95), 17, 26, 1); r = random.Random(4)
    for i in range(11): q = i * TAU / 11; B.box(88 + cos(q) * 17, y + sin(q) * 26, h + 3, 8, 7, r.uniform(5, 11), B.mat('#d8866a' if i % 2 else '#b8604c', .8), 1.2, (r.uniform(-.5, .5), r.uniform(-.5, .5), q))
    for x, dy, s in ((62, 20, 5), (114, 26, 6), (68, 6, 4)): B.box(x, a - 10 + dy, h + 3, s * 1.4, s, s, B.mat('#c87058', .8), 1, (.4, .3, x))
    B.box(14, a + 46, seen(0, 0, L(214), a) + 16, 12, 12, 34, B.mat('#c98a68', .8), 1.6); B.box(14, a + 46, seen(0, 0, L(214), a) + 33, 16, 16, 5, B.mat('#a86a4c', .8), 1.4)
    yd = a + 200; cloud_floor(118, 226, L(172), 15, yd - 14, 5); arch_door(148, L(174), 44, 78, yd, '#ffcf4a'); arch_door(202, L(174), 44, 78, yd, '#5ab86a'); cloud(40, L(56), .9, 1500); cloud(120, L(24), .5, 1800); cloud(16, L(132), .5, 1800)


def dayroom():
    y = room('#f8e6ca', '#f4dfbf', '#cc9a6c', L(212), 14, '#fffaf0', 7, dado=(36, '#e6cfa8')); window(173, L(92), 70, 66, y); curtains(173, L(92), 70, 66, y, '#f0a890', .2); rug(112, L(250), 84, 13, '#8ac4b0', '#d4ecdc'); D.glow(150, y - 60, 180, '#fff0cc', .3, 14)


# ---------------------------------------------------------------- level 3: football on the moon
MOON, SHADE = '#ccc8dc', '#9692ae'
def moon():
    W.ground(L(190), lo='#a4a0bc', hi='#d6d2e4', wave=5, wide=440, size=.012)
    for x, l, w, h, c, f in ((30, 196, 170, 26, '#a8a4c0', 240), (196, 198, 190, 32, '#9c98b8', 330)): S.hill(x, L(l), w, h, c, f)
    craters(((30, 228, 13), (206, 238, 15), (96, 206, 10), (170, 210, 7), (62, 214, 5)), '#d2cee0', '#8a86a4')
    for x, l, s, k in ((222, 260, 7, 2), (10, 256, 8, 3), (136, 204, 6, 5), (224, 212, 9, 7), (12, 208, 6, 9)): PL.stone(x, S.y_of(L(l)), s * .4, s, '#b4b0c8', k, .8)
    globe(184, L(44), 23, 1500, '#3f94dc', '#7cc46a', '#ffffff', 4, 1.7)


def pit():
    """The moon cut open: a deep hole from the ground (54) down to its floor (252)."""
    zz = lambda v, y=0: Z(L(v), y); r = random.Random(3); left = [(40, 54), (47, 90), (46, 130), (40, 175), (34, 215), (30, 252)]; right = [(204, 252), (199, 215), (191, 175), (183, 130), (183, 90), (192, 54)]
    m = B.mat('#a8a4be', .95, bump=.3, bump_size=4, second='#96929e'); yb = 70
    front = lambda pts: [(x + r.uniform(-1.2, 1.2), zz(v)) for x, v in pts]
    for side, x0 in ((left, -40), (right[::-1], 270)): P = H.round_off([(x0, zz(54)), *[(x, zz(v)) for x, v in side], (x0, zz(252))], 1); B.flat(P, 60, m, y=30, bevel=3)
    B.box(115, 30, zz(252) - 30, 320, 60, 60, m, 1); B.box(117, yb + 6, zz(54, yb + 2) - 170, 240, 8, 340, B.mat('#5e5884', .95, bump=.4, bump_size=5, second='#524c74'), 0); B.box(117, 40, zz(252) + .6, 172, 70, 2, B.mat('#8e8aa8', .95, bump=.3, bump_size=5), .6)
    top = B.mat('#d8d4e6', .95, bump=.25, bump_size=5); B.box(117, yb + 8, zz(55, yb) - 1, 200, 14, 6, B.mat('#a8a4c0', .95, bump=.3, bump_size=5), 2.4)
    for a, b in ((-40, 40), (192, 270)): B.box((a + b) / 2, 30, zz(54) - 1.5, b - a, 66, 7, top, 3)
    for x, v, s, k in ((16, 96, 9, 1), (210, 130, 9, 2), (18, 200, 10, 3), (212, 214, 9, 4), (222, 84, 5, 5), (8, 150, 5, 6), (24, 240, 5, 7)): PL.stone(x, -1, zz(v), s, '#8a86a2', k, .7)
    for x, v, s, k in ((70, 100, 8, 1), (150, 84, 10, 2), (104, 150, 9, 3), (170, 160, 8, 4), (80, 196, 8, 5), (140, 208, 7, 6)): PL.stone(x, yb + 3, zz(v, yb), s, '#625c86', k, .7)
    for x, s, k in ((46, 6, 3), (192, 7, 4), (184, 4, 5), (54, 4, 8)): PL.stone(x, 16, zz(251, 16) + s * .3, s, '#a09cb8', k, .8)


# ---------------------------------------------------------------- level 4: the ice shop at the beach
def beachshop():
    y = room('#ffeccd', '#ffe6c0', '#e2b482', L(226), 0, '#ffffff', 8); [B.box(10 + i * 21, y - 1, 200, 20, 3, 420, B.mat('#fff2da' if i % 2 else '#ffe9c8', .75, coat=.1), 1) for i in range(12)]
    # the open window: sand, sea, a palm, the sun
    x, w, zb, zt = 60, 92, Z(L(120), y - 3), Z(L(54), y - 3); f = B.mat('#5cb4c8', .5, coat=.3); mid = (zb + zt) / 2; h = zt - zb; P = lambda a, b, d=0: (x - 46 + a, y - 3.6 - d, zt - b * h / 66)
    B.box(x, y - 2.6, mid, w, 1.6, h, B.mat('#9adcf6', .7, glow=.35), 0); X, Y_, Q = P(46, 45); B.box(X, Y_, Q, w, .8, h * 14 / 66, B.mat('#3fa4dc', .5, glow=.2), 0); X, Y_, Q = P(46, 58.6, .5); B.box(X, Y_, Q, w, .8, h * 15 / 66, B.mat('#f8dfa4', .8, glow=.2), 0)
    X, Y_, Q = P(66, 17); B.ball(X, Y_, Q, 7.5, B.mat('#ffdc5a', .5, glow=.6), 1, .15, 1); [B.box(P(a, b, .5)[0], P(a, b, .5)[1], P(a, b)[2], 13, .5, 1.2, B.mat('#c8ecfa', .5, glow=.3), .2) for a, b in ((14, 43), (44, 47), (70, 42), (84, 48))]
    a = P(20, 62, 1.4); B.tube([a, (a[0] + 2, a[1], a[2] + 18), (a[0] + 7, a[1], a[2] + 34)], [2.2, 1.8, 1.4], B.mat('#a8713f', .8)); t = (a[0] + 7, a[1] - .5, a[2] + 34); [B.tube([t, (t[0] + cos(q) * 8, t[1], t[2] + sin(q) * 8 + 4), (t[0] + cos(q) * 16, t[1], t[2] + sin(q) * 11 - 3)], [1, 2.6, .5], B.mat('#4fae58', .6)) for q in (.1, .7, 1.4, 2.1, 2.7, 3.2)]
    for k in (-1, 1): B.box(x + k * (w / 2 + 2), y - 6, mid, 6, 11, h + 8, f, 1.8)
    B.box(x, y - 6, zt + 2, w + 10, 11, 6, f, 1.8); B.box(x, y - 13, zb - 2, w + 18, 26, 6, f, 2)
    for i, c in enumerate(('#ff9aae', '#fff2c4', '#9ad8b8')): X = 92 - i * 11; B.lathe([(0, 0), (4, 0), (5.4, 9), (0, 9)], B.mat('#ffffff', .4, coat=.5), X, y - 15, zb + 1); B.ball(X, y - 15, zb + 12, 5, B.mat(c, .6, coat=.2))
    # the shop's counter stripe low on the wall, and the cloth over it all
    zz = Z(L(30), y - 44)
    for i in range(10):
        c = B.mat('#ff7f6e' if i % 2 == 0 else '#fffaf0', .75); X = 11 + i * 23.6 - 4; B.box(X, y - 26, Z(L(20), y - 26), 23.4, 56, 5, c, 1.4, (.5, 0, 0)); B.cyl(X, y - 50.4, Z(L(33), y - 50.4), 11.6, 3, c, rot=(PI / 2, 0, 0), bevel=1)
    # the ice box with its glass door: 122-222 wide, 44-246 high
    yf = S.y_of(L(243)); x, w = 172, 100; z1 = Z(L(47), yf); b = B.mat('#e6eef8', .35, coat=.6); b2 = B.mat('#c4d2e6', .4, coat=.5); d = 40; ice = B.mat('#a4dcf6', .6, glow=.28)
    z0, za, zb = 5, Z(L(236), yf), Z(L(66), yf); B.box(x, yf + d, z1 / 2, w, 6, z1, b, 3)
    for k in (-1, 1): B.box(x + k * (w / 2 - 4), yf + d / 2, z1 / 2, 8, d, z1, b, 3.4)
    B.box(x, yf + d / 2, (zb + z1) / 2, w, d, z1 - zb, b, 3.4); B.box(x, yf + d / 2, za / 2 + 1, w, d, za - 2, b, 3); B.box(x, yf + d - 5, (za + zb) / 2, w - 14, 3, zb - za, ice, 0); B.box(x, yf + d / 2 + 4, za + 1, w - 14, d - 8, 4, B.mat('#dff4ff', .5, glow=.15), 1)
    for k in (-1, 1): B.box(x + k * (w / 2 - 9), yf + d / 2 + 4, (za + zb) / 2, 2, d - 8, zb - za, B.mat('#c0e6fa', .5, glow=.15), .4)
    r = random.Random(5); [B.lathe([(0, 0), (1.6 + i % 2, 3), (2.6 + i % 2, 9 + i % 3 * 3), (0, 10 + i % 3 * 3)], B.mat('#f0fbff', .3, coat=.6, glow=.15), x - 38 + i * 9.5, yf + 9, zb - 9 - i % 3 * 3) for i in range(9)]
    for a, q in ((142, 92), (200, 84), (150, 128), (204, 134), (140, 176), (204, 188), (170, 78)): [B.box(a, yf + d - 7, Z(L(q), yf + d - 7), 9, .8, 1.3, B.mat('#f4fcff', .5, glow=.3), .3, (0, t * PI / 3, 0)) for t in range(3)]
    B.box(x, yf - 1.4, Z(L(56), yf), 46, 3, 15, B.mat('#4a8ad0', .4, coat=.5), 3.4); [B.box(x + k * 40, yf + d / 2, 2, 12, d - 6, 6, b2, 1.6) for k in (-1, 1)]
    W.stones(((8, L(238), 5),)); D.glow(60, y - 70, 150, '#fff0cc', .3, 14)


# ---------------------------------------------------------------- level 5: the three lands of her own dream, and the morning
X0 = lambda x: 190 + x
def shell(x, line, s, col, door='#8a5596'):
    """A house in a scallop shell, 76 * s wide and 50 * s high."""
    y = S.y_of(line); k = S.up(s)
    def go():
        n, m = 96, 24; vs, fs, cs = [], [], []
        for j in range(m + 1):
            for i in range(n + 1):
                a, b = PI + PI * i / n, PI / 2 * j / m; rib = 1 + .045 * cos(a * 18) * cos(b) ** .5; R = 36 * rib; bulge = 1 + .16 * sin(b * 2); vs.append((cos(a) * cos(b) * R * bulge, sin(a) * cos(b) * R * .62, sin(b) ** .86 * 47 * (1 + .02 * cos(a * 18)))); q = .5 + .5 * cos(a * 18); cs.append(PL.blend(B.darker(col, .16), B.lighter(col, .22), q * (.55 + .45 * j / m))[:3] + [.3])
        for j in range(m):
            for i in range(n): a = j * (n + 1) + i; fs.append((a, a + 1, a + n + 2, a + n + 1))
        PL.mesh(vs, fs, cs, PL.painted(.55, .3, .08, 6, 'shell')); B.box(0, 6, 3, 62, 24, 6, B.mat(B.darker(col, .1), .6), 2.6)
        P = [(-8.6, 0), (-8.6, 13)] + [(-cos(PI * i / 12) * 8.6, 13 + sin(PI * i / 12) * 8.6) for i in range(1, 12)] + [(8.6, 13), (8.6, 0)]; B.flat([(a * 1.32, b * 1.12) for a, b in P], 7, B.mat('#fff2dc', .5, coat=.3), y=-24, bevel=1.4); B.flat(P, 5, B.mat(door, .5, coat=.3), y=-26.4, bevel=1); B.ball(5, -29.6, 10, 1.3, B.mat('#ffd35a', .3))
        for e in (-1, 1): B.cyl(e * 22, -20.4, 18, 7, 6, B.mat('#fff2dc', .5, coat=.3), rot=(PI / 2, 0, e * .36), bevel=1.4); B.cyl(e * 22.4, -22.2, 18, 5, 5, B.mat('#ffe48a', .4, glow=.6), rot=(PI / 2, 0, e * .36), bevel=1)
        B.star(0, -6, 48, 9, B.mat('#ff9a7a', .6, bump=.3, bump_size=30), 5, .52, 5, 2)
    B.group(go, x, y, 0, k)


def kelp(x, line, h, col, n=3, seed=1):
    """Long soft leaves of the sea."""
    r = random.Random(seed + int(x)); y = S.y_of(line)
    for i in range(n):
        k = i - (n - 1) / 2; q = S.up(h) * r.uniform(.72, 1.); X = x + k * 9; w = r.choice((-1, 1)); m = B.mat(B.mix(col, '#ffffff', .1 * i), .55, coat=.3, soft=.1); o = B.tube([(X, y, -2), (X + w * 6 + k * 2, y - 1, q * .3), (X - w * 5 + k * 4, y, q * .62), (X + w * 4 + k * 6, y - 1, q)], [3, 5.2, 4.4, 1], m)


def coral(x, line, h, col, seed=1):
    r = random.Random(seed); y = S.y_of(line); m = B.mat(col, .7, bump=.4, bump_size=20)
    for i in range(6): a = -1 + 2 * i / 5 + r.uniform(-.1, .1); q = S.up(h) * r.uniform(.6, 1); p = (x + a * h * .22, y + r.uniform(-4, 4), q * .5); B.tube([(x + a * 3, y, -1), p, (x + a * h * .42, p[1], q)], [h * .09, h * .07, h * .06], m); B.tube([p, (p[0] + (4 if i % 2 else -4), p[1], q * .82)], [h * .06, h * .05], m)


def sea():
    W.ground(O(-20), lo='#ecca86', hi='#fff0b8', wave=3, wide=520, size=.014)
    for x, l, w, h, c, f in ((60, -24, 200, 34, '#58a8c4', 420), (230, -24, 220, 44, '#4a9abc', 520), (370, -24, 160, 30, '#5cb0c8', 380), (150, -24, 120, 20, '#74bccc', 240)): S.hill(x, O(l), w, h, c, f)
    shell(X0(-84), O(-20), .98, '#ffb898'); shell(X0(88), O(-24), .86, '#ccb0f0'); shell(X0(6), O(-28), .6, '#ffd890'); shell(X0(-168), O(-24), .74, '#a4e0c4'); shell(X0(170), O(-18), .9, '#ffb8d0')
    for x, l, h, c in ((-114, -6, 66, '#4cb086'), (112, -8, 72, '#4cb086'), (-182, 4, 74, '#e88aa8'), (184, 8, 58, '#f0a052'), (-46, -22, 34, '#6cc094'), (52, -22, 30, '#6cc094')): kelp(X0(x), O(l), h, c)
    coral(X0(-128), O(2), 34, '#ff9a8a', 2); coral(X0(132), O(2), 32, '#ffb85a', 4); coral(X0(34), O(-22), 18, '#ff9ab8', 5)
    for x, l, s, k in ((-146, 8, 9, 2), (150, 10, 10, 4), (118, 14, 5, 6), (-104, 14, 5, 8), (-28, -18, 5, 9)): PL.stone(X0(x), S.y_of(O(l)), s * .35, s, '#a9b4c8', k, .8)
    for x, l, c in ((-90, 18, '#ff9a7a'), (40, 20, '#ff9a7a'), (74, 18, '#ffb8d0'), (-156, 20, '#ffcf5a')): o = B.star(0, 0, 0, 5.6, B.mat(c, .7, bump=.4, bump_size=30), 2.6, .5, 5, 1); o.rotation_euler = (0, 0, x); o.location = (X0(x), S.y_of(O(l)), 1.6)


def searays(im):
    im.info['k'] = im.width / 380; return H.glow(im, [('poly', [(x, -5), (x + 26, -5), (x + 74, 250), (x + 4, 250)], '#d8f8ff', a) for x, a in ((10, .2), (72, .14), (150, .2), (226, .13), (290, .18))], 7)


def cloudtown():
    bank(-20, 400, O(-58), 15, '#dcd4f4', 2, 3, .08)
    for x, l, h, roof, t in ((-78, -34, 58, '#ee8098', .3), (84, -36, 54, '#6aa8e0', -.3), (10, -46, 42, '#f4b45c', .15), (-164, -34, 56, '#7cc488', .35), (164, -32, 58, '#b48cda', -.35)): house(X0(x), O(l), h, '#fff6e6', roof, .3, t)
    bank(-20, 400, O(-20), 13, '#ece6fc', 2, 7, .04); bank(-20, 400, O(16), 20, '#f6f3ff', 3, 11, .04)
    for x, z, s in ((-150, -176, .8), (138, -196, .9), (-12, -212, .6), (62, -150, .4)): cloud(X0(x), O(z), s, 900)


def cake(x, line, s, icing, turn=0., door='#c08850'):
    """A house of cake: two layers, icing that runs down, a cherry. 74 * s wide, 98 * s high (the cherry on top of it)."""
    def go():
        sponge, cream = B.mat('#e9b878', .85, bump=.5, bump_size=16), B.mat('#fff6e4', .6, coat=.2); ic = icing if not isinstance(icing, str) else B.mat(icing, .4, coat=.5)
        B.cyl(0, 0, 21, 35, 42, sponge, bevel=4, n=72); B.ring(0, 0, 20, 34, 3.4, cream); B.cyl(0, 0, 58, 26, 34, B.mat('#f2c88c', .85, bump=.5, bump_size=16), bevel=4, n=72); B.ring(0, 0, 58, 25, 2.8, cream)
        for R, z, k in ((36.6, 43, 11), (27.6, 75, 8)):
            B.cyl(0, 0, z, R, 7, ic, bevel=3.4, n=72)
            for i in range(k * 2): a = (i + .5) * PI / k; q = 5 + 7 * ((i * 5) % 3) / 2; B.tube([(cos(a) * (R - 2.2), sin(a) * (R - 2.2), z), (cos(a) * (R - 1.4), sin(a) * (R - 1.4), z - q)], [4.6, 4], ic)
        B.lathe([(0, 78), (11, 79), (12, 84), (8, 89), (0, 93)], cream); B.ball(0, 0, 95, 7.4, B.mat('#e23a34', .15, coat=1)); B.tube([(1, 0, 101), (4, 0, 109), (11, 0, 112)], 1.1, B.mat('#5a9a48', .6))
        f = -35; w = B.mat('#a8dcf4', .3, coat=.4, glow=.25)
        P = [(-9, 0), (-9, 15)] + [(-cos(PI * i / 12) * 9, 15 + sin(PI * i / 12) * 9) for i in range(1, 12)] + [(9, 15), (9, 0)]; B.flat([(a * 1.25, b * 1.08) for a, b in P], 5, cream, y=f - .6, bevel=1.4); B.flat(P, 5, B.mat(door, .7, bump=.3, bump_size=30), y=f - 2.4, bevel=1.2); [B.ball(a, f - 5, b, 1.5, B.mat('#5a3018', .5), 1, .5, 1) for a, b in ((-4, 15), (4, 11), (-2, 6), (2, 19)) if door == '#c08850']
        for a in (-1, 1): B.box(a * 21.4, -28, 13, 11, 5, 11, cream, 1.6, (0, 0, a * .62)); B.box(a * 21.9, -29.4, 13, 7.6, 4, 7.6, w, 1, (0, 0, a * .62))
        B.box(0, -25.4, 62, 14, 4, 12, cream, 1.6); B.box(0, -27, 62, 10, 3, 8.4, w, 1)
        for i in range(12): a = PI + (i + .5) * PI / 12; B.ball(cos(a) * 33, sin(a) * 33, 46.6, 1.8, B.mat(('#ff7a9a', '#5ab8e0', '#ffcf4a', '#7ac87a')[i % 4], .4, coat=.4))
    B.group(go, x, S.y_of(line) if line else 0, 0, s, (0, 0, turn))


def lollipop(x, line, h, col):
    y = S.y_of(line); z = S.up(h); B.cyl(x, y, z / 2, 2, z, B.mat('#fffaf4', .5, coat=.4)); R = h * .32; B.cyl(x, y, z, R, 8, B.mat(col, .2, coat=.9), rot=(PI / 2, 0, 0), bevel=3.4); w = B.mat('#fffaf6', .3, coat=.8); B.tube([(x + cos(i * .42) * (R * .84 - i * R * .031), y - 4.2, z + sin(i * .42) * (R * .84 - i * R * .031)) for i in range(26)], 1.7, w)
    for k in (-1, 1): B.ball(x + k * 5, y - 3, z - R - 3, 4, B.mat('#ffd35a', .5), 1.3, .5, .8)


def caketown():
    W.ground(O(-14), lo='#ffe6c0', hi='#fffaec', wave=3, wide=520, size=.014)
    for x, w, h, c, f in ((60, 230, 34, '#ffd0b4', 420), (270, 260, 46, '#ffc4b8', 520), (380, 160, 28, '#ffdcb4', 380)): S.hill(x, O(-18), w, h, c, f)
    lollipop(X0(-113), O(-12), 66, '#ff8aa8'); lollipop(X0(118), O(-14), 72, '#7cc8ec'); lollipop(X0(40), O(-22), 40, '#b898ee'); cake(X0(-70), O(-12), 1, '#ffa4c4', .12); cake(X0(78), O(-14), .94, '#a4dcf4', -.12); cake(X0(6), O(-24), .62, '#fff0bc'); cake(X0(-168), O(-12), .88, '#c8b0f0', .2); cake(X0(170), O(-10), .96, '#ffd27c', -.2); r = random.Random(8); cols = ('#ff7a9a', '#5ab8e0', '#ffcf4a', '#7ac87a', '#b48aea')
    for i in range(38):
        a, X, Y = r.uniform(0, PI), X0(-188 + i * 10 + r.uniform(-4, 4)), S.y_of(O(r.uniform(4, 27))); B.tube([(X, Y, 1.4), (X + cos(a) * 5.4, Y + sin(a) * 14, 1.4)], 1.3, B.mat(cols[i % 5], .4, coat=.5), smooth=False)
    for x, l, c in ((-140, 4, '#ff9ab8'), (146, 6, '#9ad8b8'), (-30, -14, '#ffd27c')): B.ball(X0(x), S.y_of(O(l)), 4, 7, B.mat(c, .35, coat=.7), 1, 1, .72)
    cloud(X0(-116), O(-196), .9, 900, glow=.16); cloud(X0(118), O(-176), .8, 900, glow=.16)


def morning():
    X = X0; y = room('#fff0d6', '#ffeaca', '#d0a070', O(-27), 14, '#ffffff', 9); window(X(-56), O(-120), 80, 72, y); curtains(X(-56), O(-120), 80, 72, y, '#ffa890', .2); B.ball(X(-28), y - 2.4, Z(O(-182), y), 9, B.mat('#ffdc5a', .5, glow=.6), 1, .15, 1)
    rug(X(0), O(8), 100, 14, '#ee8aa0', '#ffc8d0'); yb = y - 16; h = Z(O(-120), yb - 14); B.box(X(151), yb, h / 2, 58, 28, h, wood('#c08a58'), 3); B.box(X(151), yb - 1, h, 64, 32, 5, wood('#d8a470'), 2)
    for k in (.27, .73): B.box(X(151), yb - 15, h * k, 50, 3, h * .4, wood('#d8a470'), 2); B.ball(X(151), yb - 18, h * k + h * .1, 3, B.mat('#ffd35a', .3, metal=.4))
    book(X(142), yb - 2, h + 2, 24, '#4a90d8', .2); book(X(141), yb - 2, h + 7, 21, '#ff8a6a', -.1); B.ball(X(166), yb, h + 11, 9, B.mat('#7ac4e8', .3, coat=.6)); picture(X(56), O(-168), 50, 40, y, lambda x, yy, z, w, hh: (hump(x + 6, yy - .2, z - hh / 2, 17, '#8ed070'), B.ball(x + 12, yy + .4, z + 8, 6, B.mat('#ffd35a', .5), 1, .3, 1), B.box(x - 10, yy + .2, z + 1, 9, 1, 9, B.mat('#e8604a', .7), .5)))
    [B.star(X(a), y - 1.2, Z(O(b), y), 4.6, B.mat('#ffdf9e', .7, glow=.35), 1.6) for a, b in ((-120, -226), (-150, -190), (10, -222), (24, -150), (100, -226), (120, -186), (174, -214), (-172, -140), (104, -140), (-4, -186))]
    B.cyl(X(-166), y - 24, 20, 14, 40, wood('#c08a58')); B.cyl(X(-166), y - 24, 41, 17, 4, wood('#d8a470'), bevel=1.4); B.lathe([(0, 0), (6, 0), (3, 5), (3, 15), (0, 15)], B.mat('#ffd35a', .4), X(-166), y - 24, 43); B.lathe([(13, 0), (8, 17), (0, 18)], B.mat('#fff0c8', .6, glow=.05), X(-166), y - 24, 56); D.glow(X(-60), y - 70, 170, '#fff2cc', .35, 16)


ALL = {
    'dream_nico': pic('dream_nico', nico, 14, None, SOFTROOM),
    'dream_mars': pic('dream_mars', mars, 20, [(0, '#3a1f4a'), (90, '#7a3a58'), (190, '#e88a5a'), (270, '#e88a5a')], dict(sun=2.3, sky=.5, col='#ffdcc0', world='#e0a0b8'), stars=(46, 130, 5)),
    'dream_space': pic('dream_space', space, 8, [(0, '#0f1440'), (130, '#262a6a'), (270, '#4a3a80')], dict(sun=2.8, sky=.35, col='#fff0d6', world='#8a90e0'), stars=(130, 330, 8)),
    'dream_hall': pic('dream_hall', hall, 14, None, dict(sun=1.5, sky=.85, col='#c8d0ff', world='#b0b4f4'), after=moonbeam),
    'dream_tomb': pic('dream_tomb', tomb, 14, None, dict(sun=1.6, sky=.6, col='#ffe0b4', world='#ffe2c4')),
    'dream_cabin': pic('dream_cabin', cabin, 14, None, dict(sun=2., sky=.75, col='#fff0d6', world='#e8eeff')),
    'dream_roofs': pic('dream_roofs', roofs, 20, [(0, '#5aacec'), (120, '#a4daf6'), (220, '#eef8fa'), (270, '#eef8fa')], dict(DAY, sun=2.3), sun=(204, 28, 13, '#fff0a0')),
    'dream_dayroom': pic('dream_dayroom', dayroom, 14, None, ROOM),
    'dream_moon': pic('dream_moon', moon, 20, [(0, '#0d1238'), (130, '#1f2560'), (200, '#4a4488'), (270, '#4a4488')], dict(sun=2.2, sky=.5, col='#fff6e6', world='#a8a8f0'), stars=(80, 190, 4)),
    'dream_pit': pic('dream_pit', pit, 12, [(0, '#12173f'), (60, '#232a68'), (270, '#232a68')], dict(sun=1.9, sky=.5, col='#fff2e2', world='#b0acf0'), stars=(40, 52, 9)),
    'dream_beachshop': pic('dream_beachshop', beachshop, 14, None, dict(sun=2., sky=.62, col='#fff0d6', world='#fff2e4')),
    'dream_sea': pic('dream_sea', sea, 20, [(0, '#4cc4e4'), (110, '#3498c8'), (230, '#2f7cb4'), (272, '#2f7cb4')], dict(sun=2., sky=.62, col='#fff8ea', world='#b4dcf0'), 380, 272, after=searays),
    'dream_clouds': pic('dream_clouds', cloudtown, 18, [(0, '#66a4f0'), (130, '#b4d0fa'), (215, '#ffdcea'), (272, '#ffdcea')], dict(sun=2., sky=.62, col='#fff0e0', world='#dcd8ff'), 380, 272, sun=(110, 44, 15, '#fff0a0')),
    'dream_cakes': pic('dream_cakes', caketown, 18, [(0, '#ffbcda'), (120, '#ffdcdc'), (200, '#fff4da'), (272, '#fff4da')], dict(sun=2.1, sky=.62, col='#fff0dc', world='#ffeaf2'), 380, 272),
    'dream_bedday': pic('dream_bedday', morning, 14, None, ROOM, 380, 272),
}
if __name__ == '__main__': run(ALL, sys.argv[1:])
