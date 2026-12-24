"""Backgrounds of Camels Can Read with levels: the town of 3 x 3 crossings, the way of the level map, the sand of the idea cards.
tools/boards/blend.sh tools/boards/scenes_deep_camels.py camels_town,camels_map,camels_idea"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B, scene as S, desert_kit as D
PI = math.pi
sandy = lambda c, b=.3: B.mat(c, .85, bump=b, bump_size=24, second=B.darker(c, .07))

def camels_town():
    """The numbers are TOWN in src/ui/deep/camels_art.js (y from the top). Cards cover the top 98, the box with the signs everything below 431. Houses, things and signs are put on it by the game."""
    H = 560; xs, ys = [160, 280, 400], [206, 274, 342]; top, foot, edge = 172, 376, 78; q = random.Random(9); L = lambda y: S.y_of(H - y)
    D.hour('#fff0d4', 2.6, '#e8f0ff', .6, (.6, .75, -1)); S.stage(sky=('#74c4ec', '#fff0d0', .3), ground='#ebc388', horizon=H - (top - 34), second='#deb277')
    for p in bpy.data.objects['ground'].data.polygons: p.use_smooth = False
    S.hill(90, H - top + 28, 420, 30, '#f4d79c', 300); S.hill(430, H - top + 28, 480, 40, '#f8e0ae', 420); S.hill(280, H - top + 28, 300, 22, '#eecb8c', 120)
    st = [B.mat(c, .85, bump=.25, bump_size=10) for c in ('#f3dcae', '#ead0a0', '#f8e6c0')]; curb = sandy('#c08f56')
    def slab(x0, y0, x1, y1, m, z=2.4, h=5, r=1.1): B.box((x0 + x1) / 2, (L(y0) + L(y1)) / 2, z - h / 2, x1 - x0, L(y0) - L(y1), h, m, r)
    def pave(x0, y0, x1, y1, nx, ny):
        for i in range(nx):
            for j in range(ny): X, Y, a, b = x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, (x1 - x0) / nx, (y1 - y0) / ny; slab(X + .5, Y + .4, X + a - .5, Y + b - .4, q.choice(st))
    w = 11.5; W = 13.5
    for y in ys: slab(edge - 8, y - W, H - edge + 8, y + W, curb, 1.4); pave(edge - 6, y - w, H - edge + 6, y + w, 28, 2)
    for x in xs: slab(x - W, top - 8, x + W, foot + 60, curb, 1.3); pave(x - w, top - 6, x + w, foot + 58, 2, 17)
    k = math.sin(math.radians(S.T['pitch'])); rim, mid = B.mat('#c98f52', .8, bump=.2), [B.mat(c, .85, bump=.2, bump_size=10) for c in ('#fbeccb', '#f3ddb2')]
    for x in xs:
        for y in ys:
            Y = L(y); B.cyl(x, Y, 2.4, 25.5, 3.4, rim, bevel=.8); B.cyl(x, Y, 3.4, 23.2, 3, mid[0], bevel=.6)
            for i in range(12):
                a = i * PI / 6; B.box(x + math.cos(a) * 18.4, Y + math.sin(a) * 18.4, 4.7, 7.6, 8, 1.6, mid[i % 2], .5, rot=(0, 0, a))
    for e in range(3): slab(xs[e] - 34, top - 22, xs[e] + 34, top + 5, sandy('#dcae70'), 5, 7, 1.6); slab(xs[e] - 32, top - 20, xs[e] + 32, top + 2.6, sandy('#eac68c', .2), 5.8, 3, .8)
    for y in ys:
        for x in (45, 515): slab(x - 33, y + 5, x + 33, y + 29, sandy('#dcae70'), 4, 6, 1.6); slab(x - 31, y + 7, x + 31, y + 26.6, sandy('#eac68c', .2), 4.8, 3, .8)
    a1, b1 = sandy('#d8a468', .35), sandy('#c78f52', .35); y = L(foot + 10); cuts = [-20] + [v for x in xs for v in (x - 15, x + 15)] + [580]
    for a, b in zip(cuts[::2], cuts[1::2]):
        B.box((a + b) / 2, y + 4, S.up(5.5), b - a, 8, S.up(11), a1, 1); n = max(1, round((b - a) / 11))
        for i in range(n): B.box(a + (i + .5) * (b - a) / n, y + 3, S.up(12.6), 6.4, 7, 5, a1, .9)
    for x in xs:
        for s in (-1, 1): X = x + s * 18; B.box(X, y + 2, S.up(8), 9, 11, S.up(16), sandy('#c98a4a'), 1.2); B.box(X, y + 2, S.up(16.4), 11, 13, 2.6, a1, 1); B.lathe([(5.6, 0), (5, 2.6), (0, 7)], B.mat('#3f9fae', .4, coat=.4), X, y + 2, S.up(17.2))
    for i, x in enumerate((220, 340)):
        for j, yy in enumerate((253, 321)):
            if (i + j) % 2: D.pot(x - 10, H - yy, 17); D.pot(x + 6, H - yy + 2, 22, '#d88a4c'); D.pot(x + 19, H - yy, 13, '#8f6a9a')
            else: S.palm(x + 5, H - yy + 2, 36, .03); D.soft(S.bush, x - 12, H - yy, 17, '#7ab05a', '#e8688a')
    for x, l, h in ((22, 128, 40), (538, 126, 36)): S.palm(x, H - l, h, .03 if x < 280 else -.03)
    for x, l, r in ((60, 404, 9), (232, 412, 7), (338, 410, 7), (506, 406, 10)): S.rock(x, H - l, r, '#d2ac74')

def camels_map():
    """The way of the levels goes over the sand between 172 and 236 under the top; a card covers everything below 342."""
    D.hour('#fff0d4', 2.7, '#eaf2ff', .7); D.stage(sky=('#64bbe8', '#fdeccb', .3), ground='#f2d29a', horizon=452, second='#ebc588'); F = 412
    S.hill(100, 446, 420, 30, '#f0cd92', 260); S.hill(450, 446, 500, 46, '#f4d6a0', 340); S.hill(270, 446, 300, 22, '#eac486', 180); D.soft(S.cloud, 420, 530, .6, 700); D.soft(S.cloud, 150, 536, .5, 700)
    for x, w, h, c, k in ((26, 70, 60, '#eec58e', {'dome': '#4fb0ba', 'windows': 2}), (98, 62, 44, '#f5d8aa', {'door': 0, 'windows': 2}), (462, 66, 48, '#f7dfb6', {'door': -.1, 'windows': 2}), (534, 74, 66, '#e6b07c', {'dome': '#e2845a', 'door': -.2})): D.house(x, F, w, h, c, d=40, **k)
    # the gate of the town, in the middle
    y = S.y_of(F - 6); a1 = sandy('#dba668'); a2 = sandy('#c98a4a')
    for k in (-1, 1):
        B.box(280 + k * 46, y, S.up(30), 26, 22, S.up(60), a2, 2); B.box(280 + k * 46, y, S.up(61), 30, 26, 5, a1, 1.6); B.lathe([(13, 0), (12, 7), (0, 19)], B.mat('#3f9fae', .4, coat=.4), 280 + k * 46, y, S.up(63)); B.box(280 + k * 108, y + 3, S.up(15), 98, 12, S.up(30), a1, 1.6)
        for i in range(7): B.box(280 + k * (66 + i * 14), y + 2, S.up(32), 8, 11, 7, a1, 1)
    B.box(280, y, S.up(56), 72, 16, 13, a1, 2); D.flags(234, S.up(52), 326, S.up(52), y - 14, 7, 7)
    S.palm(150, F - 26, 74, .05); S.palm(412, F - 24, 66, -.05); S.palm(12, 292, 132, .05); S.palm(548, 270, 140, -.05); D.stall(196, F - 34, 58, 48, '#d8483a', '#fff0d2', ('orange', 'lemon', 'apple'), 1); D.stall(364, F - 36, 58, 48, '#3f9a94', '#fff0d2', ('fig', 'lime', 'orange'), 2)
    m = B.mat('#e6bd80', .95, bump=.3)
    for i in range(22): t = i / 21; X = 60 + 440 * t; B.box(X, S.y_of(352 - math.sin(t * PI * 2) * 26), .6, 12, 7, 1.6, m, .8, rot=(0, 0, q_(i)))
    for x, l, r in ((90, 262, 14), (470, 250, 16), (330, 238, 9)): S.rock(x, l, r, '#d2ac74')
    D.soft(S.bush, 60, 246, 34, '#7ab05a', '#e8688a'); D.soft(S.bush, 508, 300, 30, '#8aa85a'); D.pot(262, 240, 26); D.pot(282, 236, 18, '#8f6a9a'); D.pot(300, 240, 22, '#d88a4c')
def q_(i): return ((i * 37) % 10 - 5) * .06

def camels_idea():
    """420 x 168: sand, dunes far away at the top; roads, houses and camels are drawn on it."""
    D.hour('#fff0d4', 2.6, '#e8f0ff', .62, (.6, .75, -1)); S.stage(sky=('#74c4ec', '#fff0d0', .3), ground='#ebc388', horizon=118, second='#deb277')
    for p in bpy.data.objects['ground'].data.polygons: p.use_smooth = False
    S.hill(70, 110, 300, 24, '#f4d79c', 200); S.hill(330, 110, 340, 30, '#f8e0ae', 260); S.palm(18, 98, 40, .04); S.palm(300, 104, 24, -.03); S.rock(24, 12, 9, '#d2ac74'); S.rock(404, 10, 8, '#d2ac74')

ALL = {'camels_town': (camels_town, 560, 560, 40), 'camels_map': (camels_map, 560, 560, 24), 'camels_idea': (camels_idea, 420, 168, 34)}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): f, w, h, p = ALL[n]; S.scene(n, f, w, h, p, out=os.environ.get('OUT'))
