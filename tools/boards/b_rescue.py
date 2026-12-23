"""Rescue Run: the places on the map, the vehicles, the signs and what each danger leaves on a place.   blend.sh tools/boards/b_rescue.py <folder> [name,...]
Then: pack.py <folder> b_rescue. The places stand on the small islands of places.py, so that they fit to the school, the castle and the lake."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random
import b3d as B, places as PL
from b3d import mat, ball, box, cyl, tube, lathe, flat, ring, group, tint
from math import pi, sin, cos
P1, TOP = PL.P1, PL.TOP
UP = (pi / 2, 0, 0)
gold = lambda: mat('#ffcf4a', .3, metal=.5)


def isle(seed, lo='#66ac3a', hi='#86c64a', path=None, col=None, **k):
    """The round piece of land; path(x, y) True: light sand."""
    def c(x, y):
        g = PL.grass(x, y, lo, hi, seed); return PL.blend(g, '#f2dcae', path(x, y))[:3] + [0] if path else g
    return PL.land(49, 36, TOP, seed=seed, col=col or c, **k)


# ---------------------------------------------------------------- the places
def farm():
    isle(21, path=lambda x, y: 1 - PL.step(6.5, 7.6, abs(x + 9 - y * -.1)) if y < -8 else 0); red = [mat(c, .55, coat=.2, bump=.15) for c in ('#d23c26', '#c23420', '#dd4a32')]; w = mat('#fff6e6', .5); roof = [mat(c, .5) for c in ('#7c4a42', '#6e403a', '#8a564c')]; W, D = 47, 46
    P = [(-W / 2, 0), (-W / 2, 27), (-W * .33, 44), (0, 54), (W * .33, 44), (W / 2, 27), (W / 2, 0)]
    def one():
        flat(P, D, red[0], bevel=.6)
        for i in range(9): box(-W / 2 + 2.6 + i * 5.22, -D / 2 - .5, 14, 4.7, 1.6, 27, red[i % 3], .5)          # boards
        for (a, b), (c, d) in zip(P[1:5], P[2:6]):          # the roof with four sides
            L = math.hypot(c - a, d - b); g = math.atan2(d - b, c - a); n = 3
            for i in range(n):
                q = (i + .5) / n; box(a + (c - a) * q - sin(g) * 1.6, 0, b + (d - b) * q + cos(g) * 1.6, L / n + .8, D + 8, 3, roof[(i + int(a > 0)) % 3], 1, rot=(0, -g, 0))
            q = tube([(a - sin(g) * 1.4, -D / 2 - 4, b + cos(g) * 1.4), (c - sin(g) * 1.4, -D / 2 - 4, d + cos(g) * 1.4)], 1.7, w)
        y = -D / 2 - 1.8; box(0, y, 12.5, 25, 2.6, 25, w, .6); box(0, y - .9, 12, 21, 2.4, 22, red[1], .4)
        for k in (-1, 1): box(k * 5.2, y - 1.9, 12, math.hypot(9.4, 21), 1.6, 2.4, w, .5, rot=(0, k * math.atan2(21, 9.4), 0))
        box(0, y - 1.9, 12, 1.8, 1.6, 22, w, .5); box(0, y, 36, 13, 2.6, 12, w, .6); box(0, y - .9, 36, 9.6, 2.4, 8.8, mat('#5e2a20', .7), .4); lathe([(0, 0), (4, .4), (4.4, 2.4), (2.6, 4.4), (0, 5)], mat('#f0c24a', .85, bump=.8, bump_size=20), 0, y - .6, 31.6)
    group(one, -9, 4, TOP, s=.95, rot=(0, 0, -.2))
    s, c = mat('#dfe4ea', .4, metal=.25), mat('#b6c0cc', .4, metal=.3)
    cyl(28, 9, TOP + 24, 9.6, 48, s, bevel=.8); [ring(28, 9, TOP + z, 9.7, .8, c) for z in (6, 15, 24, 33, 42)]; lathe([(10.6, 0), (10.4, 2), (7.4, 7.4), (2.6, 10.6), (0, 11)], mat('#e2583c', .35, coat=.5), 28, 9, TOP + 47.4); ball(28, 9, TOP + 59, 1.7, gold())
    for x, y, r in ((24, -16, .5), (33, -10, .3)): cyl(x, y, TOP + 5.6, 5.8, 8.6, mat('#f2c24c', .85, bump=1., bump_size=24), rot=(pi / 2, 0, r), bevel=1.3); [ring(x + sin(r) * 4.6, y - cos(r) * 4.6, TOP + 5.6, q, .7, mat('#c88f2a', .8), rot=(pi / 2, 0, r)) for q in (4, 1.8)]
    PL.bush(-42, -8, TOP, .7); PL.bloom(-32, -22, TOP, '#ffd23e', 1.1); PL.bloom(8, -30, TOP, '#ffffff', 1.1); PL.tuft(-24, -27, TOP)


def mill():
    """A white tower with a thatched cap and four big sails with red cloth."""
    isle(22, path=lambda x, y: 1 - PL.step(5, 6, abs(x - 1)) if y < -12 else 0); w, k, br = mat('#fff3de', .7, bump=.35, bump_size=4), mat('#c88f58', .7), mat('#8a5630', .6)
    lathe([(20, 0), (19.4, 3), (17.6, 14), (15.4, 28), (13.6, 42), (13.4, 45)], w, 0, 2, TOP, curve=False, n=10, smooth=False); lathe([(21.4, 0), (21.2, 4), (19.8, 5.4)], mat('#b98f6a', .8, bump=.4), 0, 2, TOP, curve=False, n=10, smooth=False)
    ring(0, 2, TOP + 26.6, 17.4, 1.7, k); [cyl(cos(a) * 17.6, 2 + sin(a) * 17.6, TOP + 30, .9, 7, k, bevel=.3, n=12) for a in [pi * (1 + i / 7) for i in range(8)]]; ring(0, 2, TOP + 33.6, 17.4, .9, k)
    lathe([(17, -.6), (17.4, 1.2), (15, 7), (9.6, 14), (3, 18.4), (0, 19)], mat('#c25a34', .7, bump=.6, bump_size=12), 0, 2, TOP + 44); ball(0, 2, TOP + 64.4, 2, gold())
    PL.door(0, -17.6, TOP, 11, 17, '#9a5c30', '#fffaf0'); PL.window(0, -13.6, TOP + 37.4, 5.6, 7, '#6cc4f0', bars=True)
    def sails():
        for i in range(4):
            def arm():
                box(0, 0, 20, 2.4, 2.4, 40, br, .8); box(6.6, .6, 23.6, 10.6, 1.2, 28, mat('#fffaf0', .75), .4)
                for q in (11, 18, 25, 32): box(6, -.6, q, 12, 1.4, 1.3, mat('#d8523a', .6), .4)
                box(12, -.4, 23.6, 1.5, 1.6, 29, br, .5)
            group(arm, rot=(0, i * pi / 2, 0))
        cyl(0, -1.6, 0, 3.6, 5, gold(), rot=UP, bevel=1.2)
    cyl(0, -16, TOP + 48, 2, 14, br, rot=UP); group(sails, 0, -23, TOP + 48, .98, rot=(0, .42, 0))
    for x, y, s in ((-34, -9, 1), (33, -12, .9)): PL.bush(x, y, TOP, s)
    for i in range(16):          # a little wheat on the right
        x, y = 25 + (i % 4) * 4.4, 4 + i // 4 * 4.4; tube([(x, y, TOP), (x + .6, y, TOP + 7)], .6, mat('#d8a12e')); ball(x + .7, y, TOP + 9.4, 1.5, mat('#ffcf3e', .6), 1, 1, 2)
    PL.bloom(-22, -22, TOP, '#ff7aa8', 1.2); PL.bloom(20, -26, TOP, '#ffd23e', 1.2); PL.bloom(-15, -28, TOP, '#ffffff', 1.1)


def tent(x, y, s, col, dark, turn=0.):
    def go():
        m, d = mat(col, .75, bump=.2), mat(dark, .75, bump=.2); D = 34
        flat([(-19, 0), (0, 33), (19, 0)], D, mat('#4a2a18', .9), bevel=.2)
        for k in (-1, 1):
            L = math.hypot(20.6, 35); g = math.atan2(35, 20.6); box(k * 9.9, 0, 17.2, L, D + 5, 1.9, m, .8, rot=(0, k * g, 0)); box(k * 9.9 + k * .4, 0, 17.6, L * .22, D + 5.2, 2, d, .8, rot=(0, k * g, 0))
            flat([(k * 19.4, 0), (k * 1.2, 32), (k * 5.6, 14), (k * 11.6, 0)][::k], 1.8, d if k > 0 else mat(B.lighter(col, .2), .75), y=-D / 2 - 1.4, bevel=.5); tube([(k * 19, -D / 2 - 1, 5), (k * 25, -D / 2 - 5, 0)], .5, mat('#fff0d2'))
        tube([(0, -D / 2 - 3, 33.6), (0, D / 2 + 3, 33.6)], 1.3, d); cyl(0, -D / 2 - 1.6, 38, .9, 12, mat('#8a5630'), bevel=.2); flat([(0, 0), (10, -3.4), (0, -7)], 1.2, mat('#ee3f34', .5), y=-D / 2 - 1.6, z=44, bevel=.3)
    group(go, x, y, TOP, s, (0, 0, turn))


def camp():
    isle(23, '#5da43c', '#80c04c', path=lambda x, y: .8 * (1 - PL.step(9, 11, math.hypot(x - 6, (y + 23) * 1.2)))); PL.pine(32, 14, TOP - .3, 1.36, seed=1); PL.pine(-36, 16, TOP - .3, 1.02, '#24784a', '#66c878', seed=2); PL.pine(18, 25, TOP - .3, 1.1, '#1a5e4a', '#3a9a70', seed=3)
    tent(-14, 3, 1.12, '#f79a2e', '#d8641e', -.34); tent(24, -4, .8, '#3f9be4', '#2a6cb8', .38)
    for a in (.4, -.5, 1.5): tube([(6 - cos(a) * 6, -23 - sin(a) * 4, TOP + 1), (6 + cos(a) * 6, -23 + sin(a) * 4, TOP + 2)], 1.5, mat('#8a5630', .7))
    for i in range(9): a = 2 * pi * i / 9; ball(6 + cos(a) * 8, -23 + sin(a) * 6, TOP + 1, 2, mat('#b4b0ba', .8), 1, 1, .8)
    for s, c, g in ((1, '#ff7a26', .9), (.62, '#ffd04a', 1.4)): lathe([(0, 0), (4.6 * s, 1.6 * s), (4.8 * s, 5 * s), (2.6 * s, 9.6 * s), (0, 15 * s)], mat(c, .5, glow=g), 6, -23 - (1 - s) * 5, TOP + 1.4)
    PL.bloom(-32, -20, TOP, '#ffffff', 1.1); PL.bloom(29, -24, TOP, '#ff7aa8', 1.1); PL.tuft(-20, -28, TOP)


def harbour():
    """Half land, half water: a pier of wood, a sail boat with a red hull, a store house, a red and white bollard."""
    edge = lambda x, y: y - (2 + 3 * sin(x * .08 + .4) + (12 if x > 12 else 0) * PL.step(12, 26, x))
    def h(x, y): q = edge(x, y); return .4 * PL.nz(x, y, 0, .1) if q > 1.4 else -3.6 + (3.6 * PL.step(-1.4, 1.4, q)) + (.3 * sin(y * .7 + x * .12) if q < -2 else 0)
    def col(x, y):
        q = edge(x, y)
        if q < -.4: return PL.ripple(x, y, PL.blend(PL.FOAM if q > -2.4 else PL.WATER2, PL.WATER, PL.step(-3, -14, q) if q < -3 else 0)[:3] + [1], .55)
        return PL.blend('#ecd8a4', PL.grass(x, y), PL.step(2, 5, q))[:3] + [0]
    PL.land(49, 38, TOP, h, col, seed=24, N=90, M=320); wood, dk = [mat(c, .7, bump=.3) for c in ('#c98f56', '#b97f48', '#d49c64')], mat('#8a5630', .7)
    for i in range(9): box(-20, 6 - i * 4.5, TOP + 3.4, 16, 4, 2.4, wood[i % 3], .7)
    for y in (2, -12, -26):
        for k in (-1, 1): cyl(-20 + k * 7.6, y, TOP + 1.6, 1.7, 15, dk, bevel=.6, n=20); ball(-20 + k * 7.6, y, TOP + 9.4, 1.9, mat('#fff3dc', .6), 1, 1, .6)
    def store():
        W, D, H = 28, 20, 19; w = mat('#ffe2ac', .7); box(0, 0, H / 2, W, D, H, w, .9); box(0, 0, 2, W + 1.4, D + 1.4, 4, mat('#b8743e'), .7); reds = [mat(c, .5, coat=.3) for c in ('#d8553a', '#c84a32', '#e2654a')]
        flat([(-W / 2, 0), (0, 12), (W / 2, 0)], D - 1, w, z=H, bevel=.4)
        for k in (-1, 1): group(lambda k=k: PL.slope(D + 6, 17.4, 14.6, reds, side=k, rows=3, tile=6.5, seed=k + 3), 0, 0, H + 14.4)
        tube([(0, -D / 2 - 3, H + 15), (0, D / 2 + 3, H + 15)], 1.5, reds[1]); box(0, -D / 2 - .8, 8, 13, 2, 15, mat('#4f9ac8', .5), .6); [box(k * 3.1, -D / 2 - 1.8, 8, 5.4, 1, 13, mat('#6cb4de', .5), .4) for k in (-1, 1)]; ring(0, -D / 2 - 1.6, H + 4.4, 3, 1.1, mat('#ffffff'), rot=UP)
    group(store, -27, 18, TOP, 1.04, rot=(0, 0, .16))
    def boat():
        n, m = 26, []; vs, fs = [], []; P = [(-1, .72), (-.94, .82), (-.6, .98), (0, 1.02), (.5, .84), (.82, .46), (1, 0.02)]
        for z, k in ((-1, .56), (3, .8), (8.4, 1), (10, 1.02)):
            for x, y in P: vs.append((x * 22 * (.9 + .1 * k), y * 8.4 * k, z + max(0, x) ** 2 * 3))
            for x, y in P[::-1]: vs.append((x * 22 * (.9 + .1 * k), -y * 8.4 * k, z + max(0, x) ** 2 * 3))
        q = 14
        for r in range(3):
            for j in range(q): a = r * q + j; b = r * q + (j + 1) % q; fs.append((a, b, b + q, a + q))
        fs.append(list(range(3 * q, 4 * q)))
        me = bpy.data.meshes.new('h'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, mat('#e2402c', .35, coat=.6), False); B._bevel(o, .7, 2, .5)
        o = tube([(x * 22, -y * 8.6, 9.8 + max(0, x) ** 2 * 3) for x, y in P], 1.1, mat('#fff6e2', .5)); tube([(x * 22, y * 8.6, 9.8 + max(0, x) ** 2 * 3) for x, y in P], 1.1, mat('#fff6e2', .5))
        cyl(-1, 0, 32, 1.2, 48, dk, r2=.9, bevel=.3); box(-9, 0, 14.6, 11, 10, 8, mat('#fff3dc', .6), 1.6); box(-9, 0, 19.4, 13, 12, 2, mat('#4f9ac8', .5), .8); box(-9, -5.2, 15.4, 6, 1, 4, mat('#6cc4f0', .2), .4)
        flat([(1.6, 14.6), (1.6, 53), (10, 42), (17, 28), (19.6, 14.6)], 2, mat('#fffaf0', .7), bevel=.6); flat([(-3.6, 23), (-3.6, 50), (-10, 38), (-14.6, 23)], 2, mat('#ffc23a', .7), bevel=.6); flat([(0, 0), (9, -3), (0, -6)], 1.2, mat('#3f9be4', .5), x=-1, z=59, bevel=.3)
    group(boat, 17, -13, TOP - 2, 1.1, rot=(.03, -.03, .1))
    for x, y in ((-35, 1), (-31, -1.5)): cyl(x, y, TOP + 3.4, 3.2, 7, mat('#a8683a', .6), bevel=1); [ring(x, y, TOP + z, 3.3, .5, mat('#5c6478', .4, metal=.4)) for z in (1.8, 5.2)]
    PL.tree(33, 21, TOP, .92, seed=4); PL.bush(20, 24, TOP, .8)


def fruit(x, y, z, r, c): ball(x, y, z, r, mat(c, .3, coat=.8), 1, 1, .94)
def market():
    isle(25, path=lambda x, y: .9 * (1 - PL.step(.72, .8, math.hypot(x / 44, (y + 8) / 30)))); red, wh = mat('#e2422e', .7), mat('#fff6e6', .7); wd, w2 = mat('#c98a50', .6, bump=.3), mat('#8a5630', .6)
    def stall(w, cols, goods, n=7):
        for k in (-1, 1): [cyl(k * (w / 2 - 2), y, 20, 1.5, 40, w2, bevel=.4, n=16) for y in (-9, 9)]
        for i in range(n):          # the cloth: strips that hang over in round ends
            q = w + 8; x = -q / 2 + q * (i + .5) / n; m = cols[i % 2]; s = q / n; box(x, -2, 45, s - .1, 29, 2, m, .7, rot=(.36, 0, 0)); flat([(-s / 2, 0), (-s / 2, -4)] + [(-cos(pi * j / 6) * s / 2, -4 - sin(pi * j / 6) * 3) for j in range(1, 6)] + [(s / 2, -4), (s / 2, 0)], 1.8, m, x=x, y=-16, z=40.6, bevel=.5)
        box(0, 0, 8, w, 22, 15, wd, 1); [box(0, -11.4, z, w + 1, 1.4, 4, wd if z > 7 else w2, .5) for z in (3.4, 8, 12.4)]; box(0, -1, 16, w + 3, 26, 2.2, mat('#e8b878', .6), .8)
        g = w / len(goods)
        for i, c in enumerate(goods):
            x = -w / 2 + g * (i + .5); b = box(x, -6, 18.6, g - 1.6, 13, 5, w2, 1, rot=(.3, 0, 0)); r = g * .185
            for a in (-1, 0, 1):
                for d in (0, 1): fruit(x + a * r * 1.6, -9.6 + d * r * 1.7, 22 + d * 1.6, r, c)
            for a in (-.5, .5): fruit(x + a * r * 1.6, -7, 25.4, r, B.lighter(c, .12))
    group(lambda: stall(60, (red, wh), ('#ee3a2c', '#ffb52e', '#6cc24a', '#9a56cc')), -2, 2, TOP, 1.06, rot=(0, 0, -.14))
    for x, y, c in ((33, -16, '#ff9a2e'), (-30, -23, '#6cc24a')):
        lathe([(0, 0), (6, 0), (7.4, 6), (8, 7), (6.6, 7)], mat('#d9a35c', .8, bump=.6, bump_size=20), x, y, TOP); [fruit(x + cos(a) * 3.4, y + sin(a) * 3, TOP + 7.4, 2.8, c) for a in (.4, 1.9, 3.4, 4.9)]; fruit(x, y - 1, TOP + 10, 2.8, c)
    PL.bush(-39, 14, TOP, .9); PL.bush(38, 13, TOP, 1)


def library():
    """White columns, a blue roof and a big open book over the door."""
    isle(26, path=lambda x, y: 1 - PL.step(10, 11, abs(x - 2)) if y < -14 else 0); w, s, bl = mat('#fff4e0', .6), mat('#d9cfc0', .7, bump=.2), [mat(c, .45, coat=.3) for c in ('#4a86c4', '#3f78b4', '#5a96d0')]
    def one():
        for i, (a, d) in enumerate(((78, 44), (74, 40), (70, 36))): box(0, 0, 1.6 + i * 2.8, a, d, 3.2, s, .7)
        box(0, 4, 24, 60, 22, 32, mat('#f3dcb4', .7), .8); PL.door(0, -7.6, 8.4, 13, 21, '#9a5630', '#fffdf6'); [PL.window(x, -7.4, 24, 7, 13, '#6cc4f0', arch=True) for x in (-20, 20)]
        for x in (-29, -14, 14, 29):
            lathe([(4.6, 0), (4.6, 2), (3.7, 2.6), (3.6, 14), (3.2, 28), (4.4, 29), (4.8, 31)], w, x, -13, 8.4, curve=False, n=28); box(x, -13, 40, 10, 10, 2.4, w, .6)
        box(0, -3, 43, 71, 36, 5, w, 1); flat([(-36, 0), (0, 20), (36, 0)], 32, w, y=-3, z=45, bevel=.6)
        for k in (-1, 1):
            L = math.hypot(39, 21.6); g = math.atan2(21.6, 39)
            for i in range(5): q = (i + .5) / 5; box(k * 39 * (1 - q), -3, 46 + 21.6 * q, L / 5 + 1, 38, 3, bl[i % 3], .9, rot=(0, k * g, 0))
        def book():
            for k in (-1, 1): box(k * 7.4, 0, 0, 15.4, 2.6, 12.6, mat('#d8442e', .5), 1, rot=(0, k * -.12, 0)); box(k * 7, -1.8, .7, 13.4, 2.6, 11, mat('#fffef8', .6), .8, rot=(0, k * -.12, 0)); [box(k * 7, -3.3, z, 8.6, .5, 1.1, mat('#8a94a8'), .2, rot=(0, k * -.12, 0)) for z in (3.2, .4, -2.4)]
            box(0, -1.8, .2, 1.4, 3, 11.6, mat('#b8321e'), .5)
        group(book, 0, -20.6, 52.4, .98)
    group(one, 0, 3, TOP, .98, rot=(0, 0, -.14))
    PL.bush(-41, -9, TOP, .8); PL.bush(42, -11, TOP, .8); PL.bloom(-20, -27, TOP, '#ff7aa8', 1.2); PL.bloom(24, -27, TOP, '#ffd23e', 1.2)


def station():
    """A small steam train in front of the house with the clock tower: nobody takes it for the school."""
    isle(27, path=lambda x, y: .85 * (1 - PL.step(7, 8, abs(y + 22)))); w, d = mat('#f4c67a', .7), mat('#b8743e', .7); bl = [mat(c, .45, coat=.3) for c in ('#3f86b8', '#3678a8', '#4c96c8')]
    def house():
        box(-8, 0, 12, 52, 22, 24, w, .9); box(-8, 0, 2, 53.6, 23.6, 4, d, .7)
        for y, r, rot in ((-9, 1, .5), (9, -1, -.5)): [box(-8 - 27 + i * 9.1 + 4.5, y - r * 0, 29, 8.8, 26, 2.8, bl[i % 3], .9, rot=(rot, 0, 0)) for i in range(6)]
        tube([(-37, 0, 35), (21, 0, 35)], 1.7, bl[1]); [PL.window(x, -11.6, 14, 8, 9, '#6cc4f0', sill='#d08c50') for x in (-27, -1.6)]; PL.door(-14, -11.8, 0, 10, 17, '#8a5230')
        box(26, 0, 26, 17, 18, 52, mat('#fbdc9e', .7), .9); box(26, 0, 52, 19.6, 20.6, 3, mat('#fff6e2'), .8); o = lathe([(15.4, 0), (15, 1.4), (6, 11), (0, 20)], bl[0], 26, 0, 53, curve=False, n=4, smooth=False, rot=(0, 0, pi / 4)); ball(26, 0, 74.4, 1.8, gold())
        cyl(26, -9.4, 40, 7.6, 2.2, d, rot=UP, bevel=.6); cyl(26, -10.2, 40, 6.3, 2.2, mat('#fffdf6', .4), rot=UP, bevel=.4); k = mat('#3a2418'); tube([(26, -11.8, 40), (26, -11.8, 44.4)], .8, k); tube([(26, -11.8, 40), (29.2, -11.8, 38.6)], .8, k); PL.window(26, -9.6, 20, 7, 10, '#6cc4f0', arch=True)
    group(house, 0, 12, TOP, .96, rot=(0, 0, -.12))
    y = -23; [box(-40 + i * 7.3, y, TOP + .7, 3, 15, 2, mat('#8a5630', .8), .6) for i in range(12)]; [box(0, y + k * 4.4, TOP + 2.4, 84, 1.4, 1.8, mat('#c4cad6', .3, metal=.5), .4) for k in (-1, 1)]
    def train():
        g, r, k, b = mat('#2f9a56', .35, coat=.6), mat('#d8402c', .4, coat=.5), mat('#3a3440', .5), gold()
        box(0, 0, 6.6, 40, 10.6, 3.4, r, .9); cyl(6, 0, 14.6, 6.2, 24, g, rot=(0, pi / 2, 0), bevel=1); [ring(x, 0, 14.6, 6.3, .8, b, rot=(0, pi / 2, 0)) for x in (0, 11)]; cyl(18.4, 0, 14.6, 5.2, 2, k, rot=(0, pi / 2, 0), bevel=.6)
        cyl(12.6, 0, 24, 2.2, 9, k, r2=2.9, bevel=.6); ring(12.6, 0, 28.6, 2.7, 1, b); ball(3.4, 0, 20.6, 3, b); box(-12.6, 0, 17.6, 13, 11.6, 19, g, 1.3); box(-12.6, -5.4, 20.6, 8, 1.6, 7, mat('#cdeffc', .2), .6); box(-12.6, 0, 27.8, 16.6, 14.6, 2.6, r, 1.1)
        for x, R in ((-13, 5), (0, 3.8), (9.6, 3.8)):
            for q in (-6, 6): cyl(x, q, R - .4, R, 2.4, k, rot=UP, bevel=.6); cyl(x, q - 1, R - .4, R * .5, 2, r, rot=UP, bevel=.4)
        flat([(0, 0), (6, 0), (0, 6)], 11, r, x=20, z=1.4, bevel=.6)
        for x, z, q in ((9, 35, 3.4), (4.6, 39.4, 4.4), (-2, 43, 5.2)): ball(x, 0, z, q, mat('#f6f4f8', .9, glow=.1))
    group(train, -8, y, TOP + 2.6, 1.02)
    PL.bush(42, -8, TOP, .7)


def park():
    isle(28, '#62b03c', '#8ed452', path=lambda x, y: 1 - PL.step(0, 1.2, abs(math.hypot(x / 21, (y + 4) / 15) - 1) * 16 - 4.6) if not (abs(x) < 4.4 and y < -18) else 1)
    PL.tree(-30, 14, TOP, 1.42, seed=2); PL.tree(29, 15, TOP, 1.34, '#2f8a40', '#86d458', seed=5); PL.tree(3, 27, TOP, 1.06, '#2f8050', '#6cc878', seed=8)
    s, wt = mat('#e4dcf0', .5, coat=.2), mat('#4fc4f0', .12, coat=1, glow=.08)          # the fountain
    def f():
        lathe([(14.6, 0), (15.6, 1), (15, 6.6), (13.4, 7), (12.6, 5)], s, curve=False); cyl(0, 0, 4.6, 13, 1.4, wt, bevel=.2); lathe([(3.4, 4), (2.4, 9), (2, 15), (8, 18.4), (8.6, 20), (7.4, 20)], s); cyl(0, 0, 19, 7.4, 1.2, wt, bevel=.2); lathe([(1.6, 19), (1.2, 25), (2.6, 27), (0, 28)], s)
        w = mat('#dff6ff', .15, coat=1, glow=.25)
        for i in range(9): a = 2 * pi * i / 9 + .2; tube([(0, 0, 27), (cos(a) * 4.6, sin(a) * 4.6, 32), (cos(a) * 9.6, sin(a) * 9.6, 26), (cos(a) * 11.6, sin(a) * 11.6, 6)], [.8, .9, .8, .5], w)
    group(f, 0, -4, TOP, 1.0)
    def bench():
        for z, y in ((5, 0), (9.6, 2.6), (12.6, 3.2)): box(0, y, z, 17, 4 if z < 6 else 1.4, 1.6 if z < 6 else 2.4, mat('#c98a50', .6), .6)
        for k in (-1, 1): box(k * 6.6, 1, 3, 1.6, 4, 6, mat('#4a5468', .5), .5)
    group(bench, -28, -15, TOP, 1, (0, 0, .5)); cyl(29, -15, TOP + 11, .9, 22, mat('#4a5468', .5), bevel=.2); ball(29, -15, TOP + 24, 3.2, mat('#fff0b8', .4, glow=.4)); cyl(29, -15, TOP + 1, 2, 2, mat('#4a5468'), bevel=.5)
    for i in range(12): a = pi + pi * (i + .5) / 12; x, y = cos(a) * 41, sin(a) * 30 - 1; abs(x) > 7 and PL.bloom(x, y, TOP, ('#ff5f9a', '#ffd23e', '#ffffff', '#b47af0')[i % 4], 1.35)


def lighthouse():
    """On a high grey cliff, waves at its foot."""
    def h(x, y): q = math.hypot(x / 34, (y - 5) / 23) * (1 + .1 * sin(4 * math.atan2(y - 5, x) + 1) + .06 * sin(9 * math.atan2(y - 5, x))); return -3 + (17 + 1.6 * PL.nz(x, y, 1, .2)) * (1 - PL.step(.72, 1.06, q)) + (.3 * sin(q * 22) if q > 1.1 else 0)
    def col(x, y):
        z = h(x, y); q = math.hypot(x / 34, (y - 5) / 23) * (1 + .1 * sin(4 * math.atan2(y - 5, x) + 1) + .06 * sin(9 * math.atan2(y - 5, x)))
        if q > 1.04: return PL.ripple(x, y, PL.blend(PL.FOAM, PL.blend(PL.WATER2, PL.WATER, PL.step(1.16, 1.4, q)), PL.step(1.09, 1.13, q))[:3] + [1], .6)
        return PL.blend(PL.blend('#8c8494', '#b4aab4', PL.step(-.2, .3, PL.nz(x, y, z, .16))), PL.grass(x, y), PL.step(10.6, 13, z))[:3] + [0]
    PL.land(49, 38, TOP, h, col, seed=29, N=110, M=360); z = TOP + 13.4
    def t():
        w, r = mat('#fffaf2', .5, coat=.2), mat('#e23c2a', .5, coat=.3); R = lambda q: 12.6 - 4.4 * q; H = 45
        for i in range(5): a, b = i / 5, (i + 1) / 5; cyl(0, 0, H * (a + b) / 2, R(a), H / 5 + .1, r if i % 2 else w, r2=R(b), bevel=.15)
        cyl(0, 0, 1, 14, 3, mat('#cbbfb4', .8), bevel=.8); cyl(0, 0, H + 1, 11.6, 2.6, mat('#46536c', .5), bevel=.8); [cyl(cos(a) * 10.6, sin(a) * 10.6, H + 4.6, .6, 6, mat('#46536c'), bevel=.1, n=10) for a in [2 * pi * i / 12 for i in range(12)]]; ring(0, 0, H + 7.4, 10.6, .7, mat('#46536c'))
        cyl(0, 0, H + 8.4, 6, 12, mat('#ffe27a', .2, glow=1.1), bevel=.6); [cyl(cos(a) * 6.2, sin(a) * 6.2, H + 8.4, .7, 12.4, mat('#fffaf2'), bevel=.1, n=10) for a in [2 * pi * (i + .5) / 8 for i in range(8)]]
        lathe([(9, 0), (8.8, 1.4), (5, 7), (0, 10.4)], r, z=H + 14); ball(0, 0, H + 25.4, 1.7, gold()); PL.door(0, -12.6, 0, 8, 13, '#4f86b8', '#fffdf6'); PL.window(0, -9.9, 27, 4.6, 6.4, '#5a4038', '#fffdf6', bars=False, arch=True)
    group(t, 5, 5, z - .6, 1.04)
    def hut():
        box(0, 0, 6, 17, 13, 12, mat('#fff0d2', .7), .7); flat([(-8.5, 0), (0, 8), (8.5, 0)], 12, mat('#fff0d2', .7), z=12, bevel=.3)
        for k in (-1, 1): box(k * 5.2, 0, 16.4, 13.6, 17, 2, mat('#4a86c4', .5, coat=.3), .8, rot=(0, k * .76, 0))
        PL.window(0, -6.9, 6.6, 5, 5, '#ffd76a', glow=.3)
    group(hut, -19, 4, z - .8, 1, (0, 0, .2)); PL.bush(25, -3, z - 1.4, .7)
    for x, y, r in ((-33, -22, 5), (-26, -28, 3.4), (31, -23, 4.4), (4, -33, 2.8)): PL.stone(x, y, TOP - 2, r, '#9a92a0', int(x) % 7 + 1)
    for x, y in ((-28, -20), (0, -24), (24, -21)): [ball(x + i * 4.4, y - abs(i) * -.6, TOP - 2 + (1 - abs(i) * .3), 2.6 - abs(i) * .5, mat('#ffffff', .7), 1, .7, .7) for i in (-2, -1, 0, 1, 2)]


PLACES = {n: (f, P1) for n, f in dict(farm=farm, mill=mill, camp=camp, harbour=harbour, market=market, library=library, station=station, park=park, lighthouse=lighthouse).items()}
# ---------------------------------------------------------------- the vehicles: the units of the old drawing, the ground at z = 0
def wheel(R=7.4):
    k, m = mat('#3a3642', .7), mat('#e4e8f0', .3, metal=.35, coat=.4); cyl(0, 0, 0, R, 6, k, rot=UP, bevel=1.6); cyl(0, -2.6, 0, R * .56, 2.4, m, rot=UP, bevel=.8); cyl(0, -3.8, 0, R * .2, 1.4, mat('#e8452e', .4), rot=UP, bevel=.4)
    for i in range(5): a = 2 * pi * i / 5; ball(cos(a) * R * .38, -3.9, sin(a) * R * .38, R * .085, mat('#8a94a8', .4))


def side(pts, depth, m, y=0, bevel=1.2, n=3, k=.22):
    """A shape cut out of a thick board with its corners rounded."""
    out = []
    for i, p in enumerate(pts):
        a, b = pts[i - 1], pts[(i + 1) % len(pts)]; A = (p[0] + (a[0] - p[0]) * k, p[1] + (a[1] - p[1]) * k); C = (p[0] + (b[0] - p[0]) * k, p[1] + (b[1] - p[1]) * k); out += [tuple((1 - t) ** 2 * A[q] + 2 * t * (1 - t) * p[q] + t * t * C[q] for q in (0, 1)) for t in [j / n for j in range(n + 1)]]
    return flat(out, depth, m, y=y, bevel=bevel)


def truck():
    red, dk, wh, gl = mat('#e8392a', .35, coat=.7), mat('#b8281e', .5), mat('#fff6e4', .45, coat=.4), mat('#c4ecfa', .12, coat=1)
    box(-1, 0, 5.4, 60, 15, 4, mat('#4a4654', .5), 1.2); box(-10.5, 0, 10.6, 41, 19, 8.4, red, 2); box(-10.5, 0, 15.8, 42.4, 20.4, 3.4, wh, 1.3); box(-10.5, 1.5, 18, 37, 14, 1.6, mat('#6a4a3a', .8), .5)
    side([(9, 4), (9, 31), (25, 31), (30.6, 19), (30.6, 4)], 20, red, bevel=2, k=.18); side([(13, 15.6), (13, 27.6), (23.6, 27.6), (27.6, 18.6), (27.6, 15.6)], 1.6, wh, y=-10, bevel=.6, k=.12); side([(14.2, 16.8), (14.2, 26.4), (22.8, 26.4), (26.4, 18.4), (26.4, 16.8)], 1.6, gl, y=-10.8, bevel=.4, k=.12)
    box(20, -10.4, 11, 8, 1, 1.4, wh, .4); box(30.6, 0, 6, 4, 20, 4.4, wh, 1.4); ball(30.8, -5.6, 11, 2.7, mat('#fff0a0', .2, coat=1, glow=.5), .6, 1, 1)
    for k in (-19, 18): cyl(k, -8.4, 4, 8.6, 4, mat('#7a1c18', .7), rot=UP, bevel=.4)
    for a, b, q in ((8.6, 2.8, 0), (2.8, 8.6, .2)): box(-22.6, -10.2 - q, 10.8, a, 1.8, b, mat('#ffffff', .4, coat=.4), .6)          # a white cross
    box(-2, -9.9, 10.8, 16, 1, 2, mat('#ffcf3e', .4), .5); box(18.5, 0, 32, 13, 9, 2.4, mat('#e4e8f0', .4, metal=.3), .8); lathe([(4.8, 0), (4.8, 3), (3.4, 6), (0, 7.2)], mat('#3f8cf0', .15, coat=1, glow=.25), 18.5, 0, 33)
    tube([(-29, 6, 19), (-29, 6, 25), (-26, 6, 27)], .9, mat('#e4e8f0', .3, metal=.4)); cyl(-32, -5, 8, 1.8, 3, mat('#ff9a3a', .3, glow=.3), rot=(0, pi / 2, 0), bevel=.6)
def wheels_truck(): wheel(7.4)


def bus():
    ye, wh, gl, k = mat('#ffc42a', .35, coat=.7), mat('#fff8e8', .45, coat=.4), mat('#c4ecfa', .12, coat=1), mat('#4a4654', .5)
    box(0, 0, 5.6, 80, 16, 4, k, 1.2); side([(-42, 5), (-42, 34), (38, 34), (43, 20), (43, 5)], 24, ye, bevel=2.6, k=.16); box(-1, 0, 34, 76, 20, 3, wh, 1.4); box(0, -12.2, 11, 84.6, 1.2, 3.2, mat('#ee6a2c', .4, coat=.4), .5)
    for x in (-29.5, -12.5, 4.5): box(x, -12, 22.4, 15.6, 1.4, 13.6, wh, 1); box(x, -12.6, 22.4, 13, 1.4, 11, gl, .7)
    side([(21, 13), (21, 29.4), (34.6, 29.4), (39.4, 19), (39.4, 13)], 1.4, wh, y=-12, bevel=.5, k=.14); side([(22.4, 14.4), (22.4, 28), (33.8, 28), (38, 18.6), (38, 14.4)], 1.4, gl, y=-12.7, bevel=.4, k=.14)
    for x in (-24, 24): cyl(x, -10.6, 5, 9.4, 4, mat('#8a5a14', .7), rot=UP, bevel=.4)
    box(42.6, 0, 7, 4, 23, 4.4, wh, 1.4); ball(42.4, -7, 13, 2.7, mat('#fff0a0', .2, coat=1, glow=.5), .6, 1, 1); [box(-26 + i * 8, 0, 36.6, 6, 12, 4.6, mat(c, .7), 1.4) for i, c in enumerate(('#c8583f', '#4a8cc4', '#7a9a4a'))]; tube([(-32, -7, 36), (-32, -7, 39.6), (0, -7, 39.6), (0, -7, 36)], .7, mat('#8a94a8', .4, metal=.4))
def wheel_bus(): wheel(8)


def heli():
    """Without its blades: the game turns them. Middle of the cabin at (0, 0)."""
    ye, wh, gl, k, r = mat('#ffc42a', .3, coat=.8), mat('#fff8e8', .45, coat=.4), mat('#bfe8f8', .1, coat=1), mat('#4a4654', .5), mat('#e8392a', .4, coat=.5)
    tube([(10, 2, 3), (26, 2, 5.4), (41, 2, 8.6)], [6.4, 3.4, 1.8], ye); flat([(36, 6), (45, 20), (40, 20), (32, 8)], 2.6, r, y=2, bevel=.8); lathe([(0, -26), (6.4, -24.4), (11.4, -18), (14.4, -7), (14.4, 3), (11.6, 12), (5.6, 18.6), (0, 21)], ye, -3, 0, 2, rot=(0, pi / 2, 0))
    lathe([(0, -26.6), (6.8, -25), (11.9, -18.4), (14.9, -7.6), (14.9, -5.4)], gl, -3, 0, 2.2, rot=(0, pi / 2, 0)).scale = (1, 1, 1); ring(-9.6, 0, 2, 14.7, .9, wh, rot=(0, pi / 2, 0)); box(3, -13.4, 2.4, 13, 3, 12.6, wh, 1.4); box(3, -14.4, 2.6, 10.4, 2.4, 10, gl, 1); box(-1, 0, -7.6, 34, 22, 2.4, r, 1)
    cyl(0, 0, 17.4, 5.4, 4.6, r, bevel=1.4); cyl(0, 0, 21.4, 1.4, 7, k, bevel=.3)
    for y in (-10, 10): tube([(-19, y, -16.4), (-15, y, -19.6), (14, y, -19.6), (17, y, -18.6)], 1.3, k); [tube([(x, y * .6, -10), (x, y, -19.4)], 1.1, k) for x in (-9, 8)]


def rotor():          # seen from the side: four blades with red ends
    w, r = mat('#5a5668', .5), mat('#ffcf3e', .4)
    for i in range(2): a = .22 + i * pi / 2; box(0, 0, 0, 82, 5.4, 1.4, w, .5, rot=(0, 0, a)); [box(cos(a) * q * 38, sin(a) * q * 38, .1, 7, 5.8, 1.7, r, .5, rot=(0, 0, a)) for q in (-1, 1)]
    cyl(0, 0, 0, 3.4, 4, mat('#e8392a', .4), bevel=1)


# ---------------------------------------------------------------- the ways: one piece from place to place (136 and 99 units), the kit puts them together
def way(L_, down=False):
    """Seen from above (pitch 52): trodden sand with a border of small stones. The sand is a zone, so that it can lie in the snow and in the night."""
    k = 1 / sin(math.radians(52)); r = random.Random(int(L_)); s = tint('col', '#f2d9a0', rough=.95, bump=.5, bump_size=5); e = tint('edge', '#b98a4c', rough=.95, bump=.4, bump_size=6)
    def lane(w, z, m, n=70):
        P = []; hw = w / 2
        for q in (1, -1):
            for i in range(n + 1): t = i / n if q > 0 else 1 - i / n; P.append((-L_ / 2 + L_ * t, q * (hw + .5 * sin(t * L_ * .33 + q) + .4 * sin(t * L_ * .77 + 2 * q))))
        P = [(P[0][0] - .5, P[0][1])] + P[1:]; vs = [((x if not down else y), (y if not down else x) * (k if True else 1), 0) for x, y in P]; vs = [(x, y, zz) for zz in (0, z) for x, y, _ in vs]; c = len(P); fs = [list(range(c)), list(range(c, 2 * c))[::-1]] + [(i, (i + 1) % c, c + (i + 1) % c, c + i) for i in range(c)]
        me = bpy.data.meshes.new('w'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m, False); bpy.context.view_layer.objects.active = o; me.validate(); return o
    lane(19, .6, e); lane(14.6, 1.3, s)
    for i in range(int(L_ / 7)):
        t = -L_ / 2 + 4 + i * 7 + r.uniform(-2, 2)
        for q in (-1, 1):
            if r.random() < .55: x, y = (t, q * 8.6) if not down else (q * 8.6, t); PL.stone(x, y * k, 1, r.uniform(1.1, 1.9), r.choice(['#e8dcc4', '#c8b498', '#d8c8ac']), r.randint(1, 90))
        x, y = (t, r.uniform(-5, 5)) if not down else (r.uniform(-5, 5), t); ball(x, y * k, 1.2, r.uniform(.6, 1.3), e, 1.3, 1, .3)
def way_h(): way(136)
def way_v(): way(99, True)


# ---------------------------------------------------------------- what a danger leaves on a place: a patch of about 116 x 78, its middle at (0, 0), seen from above
PD = 42
def patch(h, col, seed, m=None, rx=53, ry=None, wob=.13, N=80, M=300):
    """h(x, y, q), col(x, y, q): q 0 in the middle, 1 at the edge; x and y as they are seen."""
    k = 1 / sin(math.radians(PD)); ry = ry or 34; vs, fs, cs = [], [], []
    rim = lambda a: 1 + wob * (.55 * sin(3 * a + seed) + .4 * sin(5 * a + seed * 2.3) + .3 * sin(8 * a + seed * 3.1))
    for i in range(N + 1):
        q = (i / N) ** .8
        for j in range(M):
            a = 2 * pi * j / M; x, y = cos(a) * rx * rim(a) * q, sin(a) * ry * rim(a) * q; vs.append((x, y * k, h(x, y, q))); cs.append(col(x, y, q))
    for i in range(N):
        for j in range(M): b = (j + 1) % M; fs.append((i * M + j, (i + 1) * M + j, (i + 1) * M + b, i * M + b))
    return PL.mesh(vs, fs, cs, m or PL.painted(.8, .12, .5, 9., 'patch', coat=.7))
st, bl = PL.step, PL.blend
def veins(x, y, s=.075, z=0):
    v = PL.noise.voronoi(PL.Vector((x * s, y * s * 1.35, z)))[0]; return v[1] - v[0]          # 0 on the lines between the plates


def on_lava():
    def col(x, y, q):
        v = veins(x + 2 * sin(y * .2), y, .07, 3); c = bl('#ffd04a', '#ff6a1a', st(.02, .09, v)); c = bl(c, '#b02c1a', st(.08, .24, v)); c = bl(c, '#742824', st(.26, .6, v)); c = bl(c, '#5a2a2a', st(.84, .93, q)); return c[:3] + [.55 * (1 - st(.08, .24, v)) * (1 - st(.8, .9, q))]
    m = PL.painted(.7, .3, .3, 9., 'lava', coat=.4); nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes['Attribute'] if 'Attribute' in nt.nodes else [n for n in nt.nodes if n.type == 'ATTRIBUTE'][0]; nt.links.new(a.outputs['Color'], b.inputs['Emission Color']); q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = 1.1; nt.links.new(a.outputs['Alpha'], q.inputs[0]); nt.links.new(q.outputs[0], b.inputs['Emission Strength'])
    patch(lambda x, y, q: 5.4 * st(1.02, .82, q) * 0 + (6 * st(.76, .88, q) * (1 - st(.92, 1, q)) + 2.6 * (1 - st(.8, .9, q)) + 1.5 * PL.nz(x, y, 1, .12)), col, 1.3, m)
    for i, (x, y) in enumerate(((-34, 6), (30, -10), (8, 16), (-12, -16), (38, 10))): PL.stone(x, y * 1.45, 3, 3.6 + i % 3, '#5a3a3a', i + 2)


def on_water(deep='#2486cc', light='#6cc8ee', foam='#f2fcff', seed=2.1):
    def col(x, y, q):
        w = 1 - st(.01, .04, abs(PL.nz(x * .5, y * 1.5, seed, .06))); c = bl(deep, light, st(.35, .86, q)); c = bl(c, foam, .5 * w * st(.0, .3, q)); f = st(.86, .885, q + .02 * sin(x * .5)); return bl(c, foam, f)[:3] + [1 - .6 * f]
    patch(lambda x, y, q: 2 + .5 * PL.nz(x, y * 2, seed, .09) + 3.4 * st(.8, .9, q) * (1 - st(.94, 1, q)) - 2 * st(.94, 1, q), col, seed, PL.painted(.6, .42, .2, 9., 'pond', coat=0))
def on_flood(): on_water('#3f7c86', '#7db0ae', '#eef8f2', 2.1)
def on_wave():
    on_water('#1f86c4', '#62ccea', '#ffffff', 3.7)
    for i in range(22): a = 2 * pi * i / 22; ball(cos(a) * 50 * (1 + .06 * sin(3 * a + 3.7)), sin(a) * 32 * 1.45, 3, 4 + 1.6 * sin(i * 2.6), mat('#ffffff', .8, glow=.08), 1.2, 1, .8)


def on_snow():
    r = random.Random(3); m = mat('#b4c8de', .95, bump=.2); B.blob([(cos(a) * 41, sin(a) * 25 * 1.4, 2, 12 + 4 * sin(a * 3.7)) for a in [2 * pi * i / 13 for i in range(13)]] + [(cos(a) * 22, sin(a) * 13 * 1.4, 4, 17) for a in [2 * pi * i / 6 for i in range(6)]] + [(0, 0, 5, 18)], m, res=1.8, stiff=2)
    for i in range(20): a = r.uniform(0, 6.3); ball(cos(a) * 52, sin(a) * 33 * 1.45, 1, r.uniform(1.2, 2.6), m)
def on_ash():
    c = [mat(k, .95, bump=.5, bump_size=10, second=q) for k, q in (('#9a94a4', '#b4aebc'), ('#aca6b6', '#c4bfcc'))]
    B.blob([(cos(a) * 41, sin(a) * 24 * 1.4, 3, 13 + 4 * sin(a * 4.3 + 1)) for a in [2 * pi * i / 12 for i in range(12)]] + [(cos(a) * 20, sin(a) * 12 * 1.4, 6, 17) for a in [2 * pi * i / 6 for i in range(6)]], c[0], res=1.8, stiff=2); r = random.Random(8)
    for i in range(30): a = r.uniform(0, 6.3); q = r.uniform(.4, 1.2); ball(cos(a) * 46 * q, sin(a) * 29 * 1.45 * q, 14 * (1 - q) + 6, r.uniform(1, 2.4), mat('#6a6474', .9))
def on_storm():
    def col(x, y, q): w = 1 - st(.02, .06, abs(PL.nz(x * .5, y * 1.3, 6, .07))); c = bl('#4c6088', '#7488b0', st(.3, .9, q)); c = bl(c, '#c8daf0', .55 * w); f = st(.88, .92, q); return bl(c, '#566a52', f)[:3] + [1 - f]
    patch(lambda x, y, q: 1.6 * st(.84, .92, q) * (1 - st(.94, 1, q)), col, 5.2, PL.painted(.8, .4, .3, 9., 'wet', coat=0)); r = random.Random(5)
    for i in range(12): a = r.uniform(0, 6.3); q = r.uniform(.3, 1); ball(cos(a) * 44 * q, sin(a) * 28 * 1.45 * q, 2.6, 2.6, mat(('#7cae54', '#c89a44')[i % 2], .7), 1.6, .8, .3, rot=(0, .2, a))


def on_quake():
    def crack(x, y): return veins(x + 3 * PL.nz(x, y, 3, .2), y + 3 * PL.nz(x, y, 8, .2), .05, 1.7)
    def h(x, y, q): v = crack(x, y); return 3 + 1.4 * PL.nz(x, y, 2, .05) - 11 * (1 - st(.05, .15, v)) * (1 - .5 * q) - 3 * st(.9, 1, q)
    patch(h, lambda x, y, q: bl('#381c10', bl('#c08a58', '#d8a672', st(-.2, .3, PL.nz(x, y, 4, .12))), st(.06, .15, crack(x, y)))[:3] + [0], 4.1); r = random.Random(4)
    for i in range(12): a = r.uniform(0, 6.3); q = r.uniform(.55, 1); PL.stone(cos(a) * 46 * q, sin(a) * 29 * 1.45 * q, 3, r.uniform(1.8, 4.4), '#b4946c', i + 1)
def on_fire():
    def col(x, y, q): c = bl('#33241e', '#5a4030', st(-.3, .4, PL.nz(x, y, 4, .1))); c = bl(c, '#ff8a2a', .8 * st(.12, .3, PL.nz(x, y, 9, .22)) * (1 - q)); return bl(c, '#8a7640', st(.84, 1, q))[:3] + [0]
    patch(lambda x, y, q: 1.6 + 1.6 * PL.nz(x, y, 2, .2) - 1.6 * st(.9, 1, q), col, 2.7); r = random.Random(9)
    for x, y, a in ((-38, 16, .4), (34, 20, -.5), (4, 27, .1), (-20, -22, 2.8), (30, -18, 2.6)): tube([(x - cos(a) * 9, (y - sin(a) * 5) * 1.45, 3), (x + cos(a) * 9, (y + sin(a) * 5) * 1.45, 4)], 2.6, mat('#3a2a26', .9, bump=.6)); ball(x + cos(a) * 9, (y + sin(a) * 5) * 1.45, 4, 2.2, mat('#ff8a3a', .6, glow=.6))
def on_rocks():
    patch(lambda x, y, q: 3 + 2 * PL.nz(x, y, 2, .12) - 3 * st(.88, 1, q), lambda x, y, q: bl('#a48a68', '#c8ae88', st(-.3, .3, PL.nz(x, y, 4, .12)))[:3] + [0], 3.3); r = random.Random(12)
    for i in range(30):
        a = 2 * pi * i / 30 + r.uniform(-.1, .1); q = r.uniform(.72, 1.0); s = r.choice([3.4, 4.6, 6, 7.6, 9.4]); PL.stone(cos(a) * 47 * q, sin(a) * 30 * 1.45 * q, s * .5, s, r.choice(['#b4a490', '#9c8a78', '#c4b49c', '#a89684']), i + 1, .85)


# ---------------------------------------------------------------- signs
def flag_(p):
    def f():
        c = tint('col', '#2f9a4e', rough=.55, coat=.2); n, k, vs, fs = 28, 12, [], []
        for i in range(n + 1):
            t = i / n; y = -2.4 * t ** .7 * sin(t * 6 - p * pi / 2); d = 1.7 * t * sin(t * 4.6 - p * pi / 2 + 1)
            for j in range(k + 1): vs.append((1 + 28 * t, y, 44 - 21 * j / k + d))
        for i in range(n):
            for j in range(k): a = i * (k + 1) + j; fs.append((a, a + 1, a + k + 2, a + k + 1))
        me = bpy.data.meshes.new('f'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, c); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 1.4; s.offset = 0; B._bevel(o, .4, 2)
        cyl(0, 0, 22, 1.7, 46, mat('#fff3dc', .4, coat=.4), bevel=.5); ball(0, 0, 46.4, 2.9, gold()); lathe([(4.6, -1), (4.2, 1.4), (2, 2.6), (0, 2.8)], mat('#b98a5c', .8))
    return f
def compass():
    lathe([(0, -2), (17, -2), (18.6, 0), (18, 2), (16, 2.4), (15.4, 1.2), (0, 1.2)], mat('#e8b04a', .3, metal=.35, coat=.5), rot=UP); cyl(0, -1, 0, 15.6, 2.4, mat('#fff8e4', .5), rot=UP, bevel=.4)
    for i in range(4):
        a = i * pi / 2; q = lambda x, z: (x * cos(a) + z * sin(a), -x * sin(a) + z * cos(a)); flat([q(-3.9, 0), q(0, 13), q(0, 0)], 2, mat('#e8392a' if not i else '#b8a47c', .5), y=-3, bevel=.3); flat([q(0, 0), q(0, 13), q(3.9, 0)], 2, mat('#b8241c' if not i else '#8a7852', .5), y=-3, bevel=.3)
    ball(0, -4.4, 0, 2.6, gold())
def bar():
    w, r, k = mat('#ffffff', .4, coat=.4), mat('#ee3a2c', .4, coat=.4), mat('#8a5630', .6)
    for x in (-13, 13): tube([(x, 4, -10), (x, 1, 3)], 1.5, k); tube([(x, -6, -10), (x, 0, 3)], 1.5, k)
    box(0, -2, 5, 41, 4, 12.4, w, 2.2)
    for i in range(4): x = -15 + i * 10; flat([(x - 4.4, -5.4), (x + .4, -5.4), (x + 5.4, 5.4), (x + .6, 5.4)], 1.4, r, y=-4.2, z=5, bevel=.3)
    for x in (-15, 15): ball(x, -2, 13.6, 2.8, mat('#ffb52e', .2, coat=1, glow=.6))
def horn():
    g = mat('#ffcb35', .22, metal=.45, coat=.8); lathe([(4.6, -9), (5, 0), (5.8, 6), (8.4, 12), (14.6, 18), (15.4, 18.6), (14.4, 18.4), (7.6, 12.6), (0, 6)], g, rot=(0, pi / 2, 0)); ring(-8, 0, 0, 5, 1.3, g, rot=(0, pi / 2, 0)); ball(-15.4, 0, 0, 9, mat('#d8402c', .5, coat=.5), 1.1, 1, 1)
def warn():
    side([(-17, -12), (0, 17), (17, -12)], 5, mat('#6a3a1c', .5), bevel=1.6, k=.14); side([(-13.6, -10), (0, 13.2), (13.6, -10)], 5, tint('col', '#ffd84a', rough=.4, coat=.5), y=-1.6, bevel=1, k=.12)
def home_sign(): m = mat('#ffffff', .5); flat([(-9, 0), (0, 9), (9, 0), (6, 0), (6, -8), (2, -8), (2, -2.6), (-2, -2.6), (-2, -8), (-6, -8), (-6, 0)], 2.4, m, bevel=.5)


# ---------------------------------------------------------------- what the helpers bring (100 units) and what the animals wear (50 units)
def t_key():
    def go():
        g = mat('#ffc832', .22, metal=.5, coat=.8); ring(-17, 0, 0, 13, 5, g, rot=UP); cyl(14, 0, 0, 4.6, 44, g, rot=(0, pi / 2, 0), bevel=1.6); box(24, 0, -9, 8, 7, 14, g, 1.8); box(35, 0, -8, 7.4, 7, 12, g, 1.8); cyl(-2, 0, 0, 6.4, 5, g, rot=(0, pi / 2, 0), bevel=1.4)
    group(go, rot=(0, -.7, 0))
def t_ladder():
    def go():
        w, k = mat('#f0b04a', .5, coat=.3, bump=.2), mat('#ffe0a0', .5)
        for x in (-12, 12): box(x, 0, 0, 6.4, 6, 90, w, 2)
        for z in (-34, -17, 0, 17, 34): cyl(0, 0, z, 3.2, 24, k, rot=(0, pi / 2, 0), bevel=.6)
    group(go, rot=(0, .16, 0))
def t_tools():
    r, k, s = mat('#e8412e', .35, coat=.6), mat('#ff7460', .35, coat=.6), mat('#ccd4e0', .3, metal=.5); tube([(-17, 6, 4), (-17, 6, 18), (-12, 6, 23), (12, 6, 23), (17, 6, 18), (17, 6, 4)], 3.2, s); box(0, 0, -14, 68, 34, 34, r, 4); box(0, 0, 0, 72, 38, 10, k, 3); box(0, -19.4, -4, 15, 4, 12, mat('#ffcf3e', .3, coat=.6), 1.6)
    group(lambda: (cyl(0, 0, 0, 3.6, 32, s, bevel=.6), ring(0, 0, 20, 7, 3.4, s, rot=UP)), 25, 4, 14, rot=(0, .45, 0))
def t_medicine():
    w, r, s = mat('#ffffff', .35, coat=.6), mat('#ee3a2c', .4, coat=.4), mat('#aab4c4', .3, metal=.4); tube([(-14, 4, 12), (-14, 4, 22), (-9, 4, 27), (9, 4, 27), (14, 4, 22), (14, 4, 12)], 3.4, s); side([(-34, -32), (-34, 13), (34, 13), (34, -32)], 30, w, bevel=4, k=.16); box(0, -14.6, -9.6, 10.4, 4, 31, r, 1.4); box(0, -14.4, -9.6, 31, 4, 10.4, r, 1.4); [box(x, -15, 9, 7, 2.4, 7, s, 1) for x in (-22, 22)]


def w_hat():
    m = mat('#ffd05a', .8, bump=.7, bump_size=26); lathe([(0, -.4), (26, -1.6), (27.6, -.2), (25, 1.6), (15.4, 2.4), (15.2, 10), (11.4, 19), (5, 21.6), (0, 21)], m, z=16, rot=(.12, 0, 0)).scale = (1, .62, 1); o = lathe([(15.7, 2), (16.2, 5), (15.6, 8.6)], mat('#ee3a2c', .5), z=16, rot=(.12, 0, 0), curve=False); o.scale = (1, .63, 1)
def w_glasses():
    k = mat('#2c4a70', .3, coat=.7); [ring(x, 0, 1, 9.4, 2.1, k, rot=UP) for x in (-11, 11)]; tube([(-2.4, -.6, 2.4), (0, -1, 4), (2.4, -.6, 2.4)], 1.7, k); [tube([(x - 3, -1.4, 3), (x + 1.4, -1.4, 7)], .9, mat('#ffffff', .3, glow=.5)) for x in (-11, 11)]
def w_flower():
    p = mat('#ff78b0', .5, soft=.2, coat=.2)
    for i in range(5): a = 2 * pi * i / 5 + .3; ball(-13 + cos(a) * 9.4, 0, 18 + sin(a) * 9.4, 7.6, p, 1, .5, 1)
    ball(-13, -3, 18, 6, mat('#ffcf3e', .5, bump=.6, bump_size=30), 1, .7, 1); [ball(-13 + x, 2, 18 + z, 6, mat('#4fae48', .5), 1.3, .4, .6) for x, z in ((14, -9), (-13, -10))]
def w_bell():
    tube([(-17, 3, 6), (-8, -3, -1), (8, -3, -1), (17, 3, 6)], 3.8, mat('#ee3a2c', .5, coat=.3)); g = mat('#ffc832', .2, metal=.5, coat=.8); lathe([(13.4, -9), (13, -7), (9.8, -2), (9, 5), (6, 11), (0, 13)], g, 0, -4, -14); ring(0, -4, -22.6, 12.8, 1.5, g); ball(0, -5, -25, 4, mat('#b8781c', .4, metal=.4)); ring(0, -4, .4, 2.6, 1.3, g, rot=UP)
def w_scarf():
    m = mat('#3d8eea', .85, bump=.6, bump_size=26, stripes=('#ffffff', .085, 'X')); ring(0, 0, 0, 14.4, 5.6, m).scale = (1, .55, 1.05); o = side([(3, -2), (15, 0), (19.4, -27), (6.4, -29)], 5, mat('#3d8eea', .85, bump=.6, bump_size=26), y=-7, bevel=1.8, k=.12); [box(11.4 + i * .8, -10, -10 - i * 8, 12.4, 1.4, 3.4, mat('#ffffff', .8), .6, rot=(0, .15, 0)) for i in range(2)]; ball(8, -8, -1, 6.4, mat('#3d8eea', .85, bump=.6, bump_size=26), 1.1, .7, 1)
def w_bow():
    m, d = mat('#aa60e0', .5, coat=.4), mat('#8a3ac4', .5, coat=.4)
    for k in (-1, 1): lathe([(1.6, 0), (6, 7), (11.4, 17), (12, 22), (8, 24.4), (0, 24)], m, 0, 0, -2, rot=(0, k * (pi / 2 - .06), 0)).scale = (1, .46, 1); tube([(k * 6, -3.4, -1), (k * 14, -5, -1.4), (k * 19, -4.6, -1.6)], [1.2, .9, .3], d)
    ball(0, -3, -2, 6.6, d, 1, .8, 1.15)


def big_wave():
    """The giant wave, seen from the side: its foot at z = 0, it breaks to the right. x -150..150."""
    prof = [(-150, 0), (-150, 128), (-120, 141), (-70, 152), (-20, 156), (24, 148), (56, 130), (72, 106), (74, 84), (64, 68), (58, 84), (44, 98), (22, 100), (2, 90), (-8, 68), (0, 40), (24, 18), (70, 5), (110, 0)]
    def smooth(p, n=6):
        out = []
        for i in range(len(p) - 1):
            a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
            for q in range(n): t = q / n; out.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
        return out + [p[-1]]
    P = smooth(prof[1:]); n = len(P); vs, fs, cs = [], [], []; Y = 14
    for j in range(Y + 1):
        y = -34 + 90 * j / Y
        for i, (x, z) in enumerate(P):
            w = PL.nz(x * .6, z + y * 2, 3, .05); q = i / n; vs.append((x + 5 * PL.nz(y, z, 2, .04), y, z + 3 * PL.nz(x, y, 5, .04))); c = bl('#2f8fc0', '#7fd8e6', st(.25, .7, q) * .8 + .5 * w); c = bl(c, '#e8fbff', .8 * (1 - st(.03, .09, abs(PL.nz(x * .5 + z * .2, y * 1.2, 4, .06))))); cs.append(c[:3] + [1])
    for j in range(Y):
        for i in range(n - 1): a = j * n + i; fs.append((a, a + 1, a + n + 1, a + n))
    m = PL.painted(.6, .12, .3, 6., 'sea', coat=.7); PL.mesh(vs, fs, cs, m)
    C = [P[i] for i in range(n)] + [(-150, 0)]; vs, fs, cs = [], [], []; W_, H_ = 150, 90          # the side of it: a wall of water with light bands that follow the curl
    import mathutils.geometry as G
    from mathutils import Vector as V
    tri = G.delaunay_2d_cdt([V(p) for p in C] + [V((x + 3 * PL.nz(x, z, 9, .3), z + 3 * PL.nz(z, x, 9, .3))) for x in range(-148, 100, 3) for z in range(2, 155, 3)], [], [list(range(len(C)))], 1, .01)
    for v in tri[0]:
        x, z = v; d = min(math.hypot(x - a, z - b) for a, b in P); band = sin(d * .3 + .4 * sin(x * .05)); c = bl('#1f78ac', '#4fb4d6', st(0, 150, z) * .6 + .4 * st(-.4, .9, band)); c = bl(c, '#dff8ff', .85 * st(.93, .99, band) * (1 - st(40, 74, d))); c = bl(c, '#ffffff', 1 - st(1, 4, d)); vs.append((x, -34 - 7 * st(0, 14, d), z)); cs.append(c[:3] + [1])
    PL.mesh(vs, [tuple(f) for f in tri[2]], cs, m); foam = mat('#ffffff', .8, soft=.1, glow=.06); r = random.Random(3); crest = [p for p in smooth(prof[1:10], 3)]
    B.blob([(x + r.uniform(-4, 4), r.uniform(-42, 4), z + r.uniform(-3, 5), 9.5 + 4 * sin(i * 2.1) + (3 if x > 20 else 0)) for i, (x, z) in enumerate(crest) for _ in range(2)], foam, res=2, stiff=2)
    for i in range(26): a = r.uniform(-.4, 1.5); q = r.uniform(4, 26); ball(66 + cos(a) * q, -38 + r.uniform(-6, 6), 104 + sin(a) * q * 1.5, r.uniform(1.4, 4), foam)
    B.blob([(-150 + i * 12.5, -44, 2 + 3 * sin(i * 1.9), 9 + 3 * sin(i * 2.7)) for i in range(22)], foam, res=2, stiff=2)


def logs():
    for a, y in ((.3, 0), (-.35, -2), (pi / 2 + .2, 2)): c, s = cos(a) * 20, sin(a) * 9; tube([(-c, y - s, 3), (c, y + s, 5)], 4.4, mat('#8a5630', .8, bump=.6)); ball(c, y + s, 5, 3.9, mat('#e8bd80', .7))
    for i in range(11): a = 2 * pi * i / 11; PL.stone(cos(a) * 27, sin(a) * 18, 2, 5, ('#b4b0ba', '#9c98a6')[i % 2], i + 1)
    for x, y in ((-4, -5), (6, -4), (0, 3)): ball(x, y, 5, 3, mat('#ff7a26', .6, glow=1.4))


BIG = (-70, -70, 70, 70)
def add(names, box, px, pitch=10): return {'re_' + (n if isinstance(n, str) else n[0]): (n[1] if isinstance(n, tuple) else globals()[n], pitch, box, px) for n in names}
ALL = {**{'re_' + n: (f, p, BIG, None) for n, (f, p) in PLACES.items()},
       **add(['truck'], (-38, -6, 38, 46), 5, 8), **add([('wheel', wheels_truck), 'wheel_bus'], (-11, -11, 11, 11), 5, 4), **add(['bus'], (-48, -6, 50, 46), 4.4, 8), **add(['heli'], (-36, -26, 52, 30), 4.4, 8), **add(['rotor'], (-46, -10, 46, 10), 3.6, 12),
       **add(['way_h'], (-72, -14, 72, 14), 2.6, 52), **add(['way_v'], (-14, -54, 14, 54), 2.6, 52), **add(['on_' + k for k in ('lava', 'flood', 'wave', 'snow', 'ash', 'storm', 'quake', 'fire', 'rocks')], (-66, -50, 66, 54), 2.6, PD),
       **add([('flag~%d' % i, flag_(i)) for i in range(4)], (-8, -4, 34, 52), 4), **add(['compass'], (-22, -22, 22, 22), 4.4, 6), **add(['bar'], (-26, -15, 26, 20), 4.4, 14), **add(['horn'], (-30, -20, 24, 20), 4.4), **add(['warn'], (-21, -17, 21, 21), 4.4, 6),
       **add(['t_key', 't_ladder', 't_tools', 't_medicine'], (-52, -52, 52, 52), 2), **add(['w_hat', 'w_glasses', 'w_flower', 'w_bell', 'w_scarf', 'w_bow'], (-34, -36, 34, 44), 3.2), **add(['big_wave'], (-158, -10, 130, 186), 2.2, 6), **add(['logs'], (-36, -16, 36, 24), 3.6, 20)}

if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(ALL)
    for n in names: f, p, b, px = ALL[n]; print(n, flush=True); B.render(n, f, out, pitch=p, box=b, px=px and px * float(os.environ.get('K', '1')), outline=1.1 if b == BIG else .8, light=.94)
    if os.environ.get('SHEET'): B.look(out, names, os.path.join(out, os.environ['SHEET']), cols=int(os.environ.get('COLS', '3')), cell=300)
