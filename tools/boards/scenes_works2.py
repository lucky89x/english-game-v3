"""More places of the group "works" (see scenes_works.py): the fair, the map of the robots, the building yard of Max by day, in the evening and at night, among the ruins, its maps, the clock workshop."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B, scene as S, harbour_kit as H, works_kit as W, b_robot as R
from works_kit import boxes, z_at, PI, TAU
from PIL import Image
FRONT = (PI / 2, 0, 0)
COLS = ['#e8604a', '#f5be2e', '#4a97dc', '#5cae58', '#b06cc8', '#f28ab0']


def striped(profile, a, b, x, y, z, n=12, seg=4):
    """A turned shape with stripes in two materials."""
    N = n * seg
    for m, odd in ((a, 0), (b, 1)):
        vs, fs = [], []
        for r, h in profile: vs += [(r * math.cos(TAU * k / N), r * math.sin(TAU * k / N), h) for k in range(N)]
        for i in range(len(profile) - 1): fs += [(i * N + k, i * N + (k + 1) % N, (i + 1) * N + (k + 1) % N, (i + 1) * N + k) for k in range(N) if (k // seg) % 2 == odd]
        me = bpy.data.meshes.new('st'); me.from_pydata(vs, [], fs); me.update(); B._add(me, m).location = (x, y, z)


def tent(x, w, h, col, y=40, foot=4, built=True, lit=False):
    z = z_at(foot, y); h = S.up(h); r = w / 2; a, b = B.mat(col, .7, glow=.5 if lit else 0), B.mat('#fff4e0', .7, glow=.42 if lit else 0); wo = R.wood()
    if not built:
        for i in range(8): t = i * TAU / 8 + .2; B.tube([(x + math.cos(t) * r * .86, y + math.sin(t) * r * .8, z), (x + math.cos(t) * r * .86, y + math.sin(t) * r * .8, z + h * .56), (x, y, z + h * .98)], 2, wo, smooth=False)
        B.cyl(x, y, z + h * .5, 2.6, h, wo); B.ring(x, y, z + h * .56, r * .86, 1.8, wo)
        for i, (dx, c) in enumerate(((-.2, a), (.24, b), (.02, a))): B.cyl(x + dx * w, y - r - 4, z + 7 + (12 if i == 2 else 0), 7, w * .52, c, rot=(0, PI / 2, 0), bevel=2)
        return
    striped([(r * .93, 0), (r * .93, h * .48)], a, b, x, y, z); striped([(r * 1.12, h * .43), (r * 1.13, h * .47), (r * .72, h * .64), (r * .34, h * .82), (r * .05, h)], b, a, x, y, z); striped([(r * 1.1, h * .36), (r * 1.13, h * .47)], a, b, x, y, z, 24, 2)
    B.flat([(-11, 0), (-9, h * .34), (0, h * .4), (9, h * .34), (11, 0)], 5, B.mat('#ffe08a' if lit else '#5a3a5a', .8, glow=1.6 if lit else 0), y=y - r * .95, x=x, z=z, bevel=.6)
    B.cyl(x, y, z + h + 9, 1.2, 20, R.pale(), bevel=.2); B.flat([(0, 0), (19, -6), (0, -12)], 1.6, B.mat('#e5482f', .5), y=y, x=x + 1, z=z + h + 19, bevel=.3)


def clocktower(x, h, y=70, foot=4, lit=False):
    z = z_at(foot, y); h = S.up(h); b = B.mat('#e0b184', .8, bump=.2); t = B.mat('#fff2dc', .6); B.box(x, y, z + h / 2, 44, 40, h, b, 2.4); q = random.Random(3)
    boxes([(x - 16 + k * 11 + (r % 2) * 5, y - 20.2, z + 12 + r * 12, 9, 1.6, 6) for r in range(int(h // 12) - 5) for k in range(3) if q.random() < .5], B.mat('#cf9a6a', .85), .8)
    for zz, w in ((3, 52), (h - 54, 50), (h, 54)): B.box(x, y, z + zz, w, w - 4, 6, t, 2)
    B.cyl(x, y - 20, z + h - 26, 18, 6, t, rot=FRONT); B.cyl(x, y - 23, z + h - 26, 14.6, 4, B.mat('#fffbe8', .4, glow=.9 if lit else .1), rot=FRONT); B.box(x, y - 26, z + h - 21, 2.4, 2, 11, B.mat('#3a2a26', .5), .6); B.box(x + 4, y - 26, z + h - 27, 9, 2, 2.4, B.mat('#3a2a26', .5), .6)
    for zz in (.3, .52): B.flat([(-6.4, -10), (-6.4, 5), (0, 11), (6.4, 5), (6.4, -10)], 3, t, y=y - 20.6, x=x, z=z + h * zz, bevel=.8); B.flat([(-4.4, -8), (-4.4, 4), (0, 8.4), (4.4, 4), (4.4, -8)], 3, B.mat('#ffd86a' if lit else '#7a96b4', .3, coat=.5, glow=1.8 if lit else 0), y=y - 21.6, x=x, z=z + h * zz, bevel=.4)
    B.lathe([(33, 0), (31, 3), (3, 44), (0, 46)], B.mat('#c65a42', .55, coat=.2), x, y, z + h + 3, n=4, curve=False, smooth=False, rot=(0, 0, PI / 4)); B.ball(x, y, z + h + 51, 3.6, R.yellow())


def lamps(x0, x1, line, dip, n, y=0, lit=False):
    p = lambda k: (x0 + (x1 - x0) * k, y, z_at(line, y) - math.sin(k * PI) * dip); B.tube([p(i / 10) for i in range(11)], .8, B.mat('#5a4a44', .7))
    for i in range(n + 1): a = p(i / n); c = ['#ffe36e', '#ff8a6a', '#7fd8ff', '#a8ec7e'][i % 4]; B.ball(a[0], a[1], a[2] - 4.6, 4., B.mat(c, .15, coat=1, glow=2.4 if lit else .25), sz=1.2); B.cyl(a[0], a[1], a[2] - .4, 1.8, 3, B.mat('#5a4a44', .6), bevel=.4)


def booth(x, y, lit=False):
    """A small cart for popcorn with its umbrella."""
    z = z_at(4, y); r = B.mat('#e8504a', .4, coat=.5); B.box(x, y, z + 18, 40, 20, 18, r, 3); B.box(x, y, z + 28, 44, 23, 3, B.mat('#fff2dc', .5), 1.2); [B.cyl(x + k * 13, y - 11, z + 8, 8, 3, R.pale(), rot=FRONT) for k in (-1, 1)]; B.box(x, y + 2, z + 38, 32, 15, 18, B.mat('#fff0b8', .1, coat=1, glow=1.4 if lit else .2), 2)
    B.blob([(x + i * 5 - 10, y - 3, z + 44 + (i % 2) * 3, 4.6) for i in range(5)], B.mat('#fff6d8', .8), res=1.2); [B.cyl(x + k * 18, y, z + 44, 1.2, 34, R.steel(), bevel=.3) for k in (-1, 1)]; striped([(29, 0), (28, 3), (0, 15)], r, B.mat('#fff6e6', .6), x, y, z + 60, 12, 4)


def balloons(x, y):
    z = z_at(4, y); q = [(-9, 66, 0), (8, 72, 1), (0, 84, 2), (-15, 82, 3), (15, 88, 4)]
    for dx, h, i in q: B.tube([(x, y, z + 24), (x + dx, y, z + h - 9)], .4, B.mat('#8a7a70', .6)); B.ball(x + dx, y, z + h, 8.6, B.mat(COLS[i], .14, coat=1), sz=1.14)
    B.lathe([(0, 0), (9, 0), (6, 10), (2.4, 14), (2, 24), (0, 25)], R.pale(), x, y, z)


def fair(mode):
    built, lit = mode != 'morning', mode == 'lit'; clocktower(512, 196, lit=lit); tent(66, 120, 112, COLS[0], lit=lit); tent(398, 112, 96, COLS[2], built=built, lit=lit); tent(622, 118, 116, COLS[3], built=built, lit=lit)
    if built: lamps(66, 200, 132, 22, 7, lit=lit); lamps(398, 512, 120, 18, 6, lit=lit); lamps(512, 640, 146, 20, 6, lit=lit); booth(326, 0, lit); balloons(146, 0); balloons(562, 0)
    else: [S.crate(x, 4, w) for x, w in ((312, 30), (345, 24), (566, 28), (540, 20))]; B.cyl(330, 30, z_at(4, 30) + 36, 8, 34, B.mat('#fff4e0', .7), rot=(0, PI / 2, .2)); B.tube([(470, -10, z_at(4, -10)), (482, 20, z_at(4, 20) + 96)], 2, R.wood()); B.tube([(482, -10, z_at(4, -10)), (494, 20, z_at(4, 20) + 96)], 2, R.wood()); boxes([(476 + i * 2, -8 + i * 4, z_at(4, -8) + 12 + i * 14, 12, 2, 2.4) for i in range(6)], R.wood(), .6)
    if lit:
        for x in (66, 398, 622): W.lamp(x, -70, z_at(40, -70), 5e5, '#ffc070', 30)


def do_fair():
    W.save('fair_day_x', Image.new('RGB', (2, 2))) if 0 else None
    for m, k in (('day', dict(sun=2.4, sky=.7)), ('morning', dict(sun=2.3, sky=.75, col='#ffe6c0')), ('lit', dict(sun=.9, sky=.6, col='#ffd0a8', world='#7a80d8'))): W.save('robot_fair_' + m, W.shot('fair', lambda: fair(m), 700, 428, 6, **k), alpha=True, quality=80)


# ---------------------------------------------------------------- the map of the robots
def meadow(line, col='#86c95c', second='#97d56c'): f = S.y_of(line); B.box(280, f / 2 - 300, -10, 1700, f + 600, 20, B.mat(col, .95, bump=.3, bump_size=2.4, second=second), 0)
def trail(pts, w, col='#e6d3a6', z=.4): B.tube([(x, S.y_of(l), z - 5) for x, l in pts], w, B.mat(col, .95, bump=.25, bump_size=4)).scale = (1, 1, .3)
def tufts(n, lo, hi, seed=2, col='#62b046'):
    q = random.Random(seed); m = B.mat(col, .9)
    for i in range(n): x, y = q.random() * 560, S.y_of(lo + q.random() * (hi - lo)); [B.cyl(x + k * 1.6, y, 3, .9, 7, m, r2=.1, rot=(0, k * .3, 0), n=8, bevel=0) for k in (-1, 0, 1)]
def flower(x, line, c, s=1.):
    y = S.y_of(line)
    for dx, h in ((0, 13), (8, 9), (-7, 8)): B.cyl(x + dx * s, y, h * s / 2, .8 * s, h * s, B.mat('#4f9a3e', .7), bevel=0); [B.ball(x + dx * s + math.cos(t * TAU / 5) * 3 * s, y, h * s + math.sin(t * TAU / 5) * 3 * s, 2.2 * s, B.mat(c, .6)) for t in range(5)]; B.ball(x + dx * s, y - 1.6 * s, h * s, 1.9 * s, B.mat('#f7b32a', .5))


def robomap():
    meadow(414); up = lambda x, l, fn, s, r=0: B.group(fn, x, S.y_of(l), 0, s, rot=(0, 0, r)); tufts(46, 200, 404)
    up(446, 392, R.stairs, .34); up(212, 392, R.brickwall, .34); up(338, 392, R.pond, .36, 0); up(338, 398, lambda: [B.group(R.reeds, k * 98, 10, 8, 1.) for k in (-1, 1)], .34)
    up(300, 398, lambda: R.goal(), .3); S.bush(30, 398, 44); S.bush(120, 404, 36); S.tree(14, 392, 62, seed=1); S.tree(156, 402, 46, seed=4); S.bush(548, 380, 40); S.tree(258, 404, 40, seed=6)
    F = S.y_of(413); B.group(lambda: (R.legs_(), R.ring(), R.hub(), [B.group(R.cabin, math.cos(i * TAU / 10 + .2) * 104, 0, math.sin(i * TAU / 10 + .2) * 104) for i in range(10)]), 482, F, 38, .27)
    for x, w, h, c in ((440, 34, 34, COLS[0]), (524, 34, 36, COLS[2])): tent(x, w, h, c, y=F, foot=413)
    for x, l, c in ((22, 226, '#ff9ac0'), (222, 226, '#ffd84a'), (342, 224, '#ff9ac0'), (540, 226, '#ffffff'), (80, 352, '#ffffff'), (274, 352, '#ffd84a'), (470, 350, '#ff9ac0')): flower(x, l, c)
    for x, l, w in ((104, 226, 13), (296, 232, 11), (500, 334, 12), (12, 330, 14)): W.stone(x, S.y_of(l), w * 1.2, seed=int(x))


def do_robomap():
    im = W.shot('rmap', robomap, 560, 560, 24, sun=2.6, sky=.6); u = im.width / 560; p = os.path.join(os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/boards/scenes'), 'robot_sky_day.webp'); c = Image.open(p).convert('RGBA')
    c = c.crop((0, round(c.height * .42), round(c.width * .66), c.height)); s = .42; c = c.resize((round(700 * .66 * s * u), round(430 * .58 * s * u)), Image.LANCZOS); y0 = round((151 - 430 * .58 * s) * u); bg = W.sky(560, 560, [(0, '#5db6ea'), (70, '#9ad6f2'), (150, '#d3eff8'), (560, '#d3eff8')]).resize(im.size)
    # the same city three times, every second time as in a mirror, so that the edges fit; its sky goes softly into the sky above
    import numpy as np
    A = np.asarray(c).copy(); h = round(30 * u); A[:h, :, 3] = np.linspace(0, 255, h)[:, None]; c = Image.fromarray(A, 'RGBA'); w = c.width
    for i in range(3): bg.alpha_composite(c if i % 2 == 0 else c.transpose(Image.FLIP_LEFT_RIGHT), (i * w, y0)) if i * w < bg.width else None
    W.save('robot_map', Image.alpha_composite(bg, im))


# ---------------------------------------------------------------- the building yard: the ground begins 128 above the foot of the picture
def bricks(x, line, n=4, rows=4, s=1., col='#dd8258', y=None):
    y = S.y_of(line) if y is None else y; c = [B.mat(B.mix(col, q, .18), .8, bump=.2, bump_size=14) for q in ('#ffffff', '#b04a28', col)]; L = [[], [], []]
    for r in range(rows):
        for k in range(n - (r == rows - 1)): L[(r * 2 + k) % 3].append((x + (k - n / 2 + .5 + (r % 2) * .22) * 15 * s, y, (4 + r * 8) * s, 14 * s, 18 * s, 7.4 * s))
    [boxes(L[i], c[i], 1.3 * s) for i in range(3) if L[i]]
def sand(x, line, w, col='#e9c98a'): B.lathe([(w * .5, 0), (w * .4, w * .08), (w * .2, w * .26), (w * .05, w * .35), (0, w * .36)], B.mat(col, .95, bump=.5, bump_size=14), x, S.y_of(line), 0)
def mixer(x, line, s=1.):
    y = S.y_of(line); o = B.mat('#f59a2e', .35, coat=.6); g = B.mat('#5a6780', .5, coat=.2)
    def m():
        B.lathe([(8, 0), (17, 5), (20, 15), (17, 25), (11, 33), (10, 35), (8, 33)], o, 0, 0, 0, rot=(.2, -.62, 0)); B.ring(-20, -4, 28, 10, 2, R.steel(), rot=(.2, -.62, 0))
    B.group(m, x, y, 24 * s, s); boxes([(x + k * 14 * s, y + 4, 12 * s, 5 * s, 20 * s, 26 * s) for k in (-1, 1)], g, 1.6); [B.cyl(x + k * 15 * s, y - 9 * s, 7 * s, 7 * s, 5 * s, B.mat('#39445a', .7), rot=FRONT) for k in (-1, 1)]; [B.cyl(x + k * 15 * s, y - 12 * s, 7 * s, 3 * s, 2, R.yellow(), rot=FRONT, bevel=.5) for k in (-1, 1)]
def barrow(x, line, s=1.):
    y = S.y_of(line); r = B.mat('#3f8ad0', .35, coat=.6); B.flat([(-16 * s, 24 * s), (18 * s, 24 * s), (9 * s, 9 * s), (-9 * s, 9 * s)], 18 * s, r, y=y, x=x, bevel=1.4); B.ball(x + 1 * s, y, 24 * s, 13 * s, B.mat('#e9c98a', .95, bump=.5, bump_size=14), 1.1, .6, .5); B.cyl(x + 16 * s, y, 6 * s, 6.4 * s, 4 * s, B.mat('#39445a', .7), rot=FRONT); B.tube([(x + 8 * s, y - 9 * s, 10 * s), (x - 32 * s, y - 9 * s, 19 * s)], 1.4 * s, R.wood()); B.box(x - 10 * s, y - 8 * s, 5 * s, 2.4 * s, 2.4 * s, 11 * s, R.wood(), .6)
def crane(x, line, h, arm=100, back=34, col='#f5c74a', y=None, left=False, at=.72, rope=34):
    """A building crane far away. left: its arm looks to the left."""
    if left: return B.group(lambda: crane(0, line, h, arm, back, col, y, at=at, rope=rope), x, s=(-1, 1, 1))
    y = S.y_of(line) if y is None else y; z0 = z_at(line, y); h = S.up(h); m = B.mat(col, .5, coat=.3); L = []; w = 9
    for sx in (-1, 1): L.append((x + sx * w / 2, y, z0 + h / 2, 1.8, 1.8, h))
    n = int(h // 12); boxes(L + [(x, y, z0 + i * h / n, w, 1.6, 1.4) for i in range(n + 1)], m, .3); [B.tube([(x + (w / 2 if i % 2 else -w / 2), y, z0 + i * h / n), (x + (-w / 2 if i % 2 else w / 2), y, z0 + (i + 1) * h / n)], .6, m) for i in range(n)]
    zt = z0 + h; boxes([(x + (arm - back) / 2, y, zt + q, arm + back, 1.8, 1.8) for q in (0, 8)], m, .3); k = int((arm + back) // 10); [B.tube([(x - back + i * 10, y, zt + (8 if i % 2 else 0)), (x - back + (i + 1) * 10, y, zt + (0 if i % 2 else 8))], .6, m) for i in range(k)]
    B.box(x, y - 2, zt - 7, 13, 10, 13, B.mat(B.mix(col, '#ffffff', .4), .4), 2); B.box(x + 1, y - 7.4, zt - 6, 9, 1, 7, B.mat('#8ac4de', .2, coat=.8), .6); B.box(x - back + 8, y, zt - 5, 14, 8, 12, B.mat('#8a93a4', .8), 2); B.tube([(x, y, zt + 26), (x + arm * .8, y, zt + 8)], .5, m); B.tube([(x, y, zt + 26), (x - back * .8, y, zt + 8)], .5, m); B.cyl(x, y, zt + 16, 1.4, 22, m)
    B.tube([(x + arm * at, y, zt), (x + arm * at, y, zt - rope)], .5, B.mat('#6a7484', .6)); B.box(x + arm * at, y, zt - rope - 6, 17, 9, 11, B.mat('#dd8258', .8), 1.4)
def cone(x, line, s=1.): y = S.y_of(line); B.lathe([(6, 0), (1.6, 17), (0, 17.6)], B.mat('#f2762e', .4, coat=.4), x, y, 1, curve=False).scale = (s, s, s); B.box(x, y, 1, 15 * s, 13 * s, 2.4, B.mat('#e5641e', .5), 1); B.cyl(x, y, 9 * s, 4.4 * s, 4 * s, B.mat('#fff6e6', .5), r2=3 * s, bevel=.2)
def hills(cols, hz, seed=1):
    for x, w, h, c in cols: S.hill(x, hz, w, h, c, far=120)


def village(mode, hz=128, wide=0):
    lit = mode == 'night'; meadow(hz, '#8bcd60', '#9bd870'); far = 700; hills([(90, 420, 74, '#b2dd92'), (420, 520, 58, '#a9d888'), (570, 300, 92, '#bfe3a0')], hz); S.hill(260, hz, 460, 30, '#97cf74', far=40)
    y = S.y_of(hz) - 20; soft = lambda c: B.mix(c, '#d4ecd8', .26)
    for i, (x, w, h, c, r) in enumerate([(28, 46, 52, '#f6dfb8', '#d2604a'), (82, 40, 46, '#e6eef0', '#5a94b8'), (128, 48, 58, '#f3d2b0', '#c9694a'), (196, 42, 46, '#f7ecc8', '#6aa06a'), (246, 34, 40, '#f3dcc8', '#c8584a'), (524, 38, 42, '#f7ecc8', '#5a94b8'), (560, 34, 48, '#f6dfb8', '#d2604a')]): W.house(x, hz + 1, w, h, soft(c), soft(r), lit=lit, y=y + (i % 3) * 14)
    for i, (x, h) in enumerate([(4, 52), (58, 40), (106, 44), (166, 54), (222, 44), (268, 36), (498, 38), (542, 32)]): S.tree(x, hz + (i % 2) * 2 - 1, h, ['#6fbd5c', '#7cc668', '#62b254'][i % 3], seed=i)
    crane(538, hz + 4, 196, 104, 26, '#f0b83a', y=S.y_of(hz) + 60, left=True, at=.5, rope=18)
    S.fence(330, hz - 1, 160, 13, '#e6c794', 15); S.bush(270, hz - 4, 26); bricks(540, hz - 8, 3, 3, .62); mixer(40, hz - 14, .8); bricks(96, hz - 15, 4, 3, .8); sand(152, hz - 10, 48); barrow(208, hz - 17, .72); cone(246, hz - 18, .8); cone(12, hz - 22, .8); tufts(26, 6, hz - 8, 3)
    for x, l, c in ((30, 84, '#ff9ac0'), (118, 62, '#ffd84a'), (206, 88, '#ffffff'), (64, 30, '#ffffff'), (246, 34, '#ff9ac0'), (300, 74, '#ffd84a'), (398, 92, '#ffffff'), (548, 90, '#ff9ac0')): flower(x, l, c)


def column(x, line, h, w=16, col='#ecd3a4', broken=False):
    y = S.y_of(line); m = B.mat(col, .85, bump=.25, bump_size=10); H0 = S.up(h); B.box(x, y, 3, w * 1.7, w * 1.5, 6, m, 1.6); B.lathe([(w * .5, 0), (w * .46, H0 * .5), (w * .44, H0)], m, x, y, 5, curve=False)
    for i in range(1, int(H0 // 15)): B.ring(x, y, 5 + i * 15, w * .47, .9, B.mat(B.darker(col, .18), .9))
    if broken: B.rough(B.box(x, y, H0 + 5, w * .9, w * .8, 8, m, 2), 1.6, .1, int(x), 2)
    else: B.box(x, y, H0 + 7, w * 1.6, w * 1.4, 7, m, 1.8); B.box(x, y, H0 + 13, w * 1.9, w * 1.6, 6, m, 1.6)
def pyramid(x, hz, w, h, col, far=300, steps=7):
    y = S.y_of(hz) + far; z = z_at(hz - 2, y); H0 = S.up(h); m, n = B.mat(col, .9, bump=.25, bump_size=6), B.mat(B.lighter(col, .14), .9)
    for i in range(steps): s = w * (1 - i / (steps + .6)); B.box(x, y, z + H0 / steps * (i + .5), s, s, H0 / steps + 1, m if i % 2 else n, 2)
    B.box(x, y - w * .5, z + H0 * .24, w * .13, w * .3, H0 * .5, n, 1.4); B.box(x, y, z + H0 + 5, w * .17, w * .17, 14, n, 1.6)


def ruins(mode, hz=128):
    night = mode == 'night'; meadow(hz, '#ecc587', '#f3d199'); hills([(120, 520, 34, '#e6b877'), (470, 460, 26, '#dfae6c')], hz)
    pyramid(110, hz, 170, 96, '#dfa866'); pyramid(330, hz, 200, 112, '#e3ae6e', 360); pyramid(530, hz, 130, 74, '#d9a060')
    for x, h, b in ((14, 66, 0), (44, 40, 1), (184, 60, 0), (214, 60, 0), (552, 78, 0), (362, 34, 1)): column(x, hz - 5, h, 13, broken=b)
    B.box(199, S.y_of(hz - 5), S.up(60) + 23, 62, 20, 9, B.mat('#ecd3a4', .85, bump=.2), 2); S.palm(526, hz - 4, 96, -.05); S.palm(76, hz - 8, 74, -.06); S.bush(262, hz - 7, 26, '#8aa04e'); S.bush(500, hz - 6, 22, '#8aa04e')
    for x, l, w in ((60, hz - 14, 14), (150, hz - 16, 17), (170, hz - 18, 10), (250, hz - 18, 10), (556, hz - 14, 14)): W.stone(x, S.y_of(l), w * 1.25, '#dcbd88', int(x))
    bricks(112, hz - 14, 4, 3, .8, '#d9b27a'); barrow(222, hz - 20, .7); q = random.Random(4); [B.ball(q.random() * 560, S.y_of(8 + q.random() * (hz - 34)), 0, 3 + q.random() * 3, B.mat('#d8b076', .9), sz=.5) for _ in range(26)]
    if night:
        for x in (184, 214, 552): y = S.y_of(hz - 9) - 8; B.cyl(x, y, 26, 2, 10, R.wood()); B.lathe([(3, 0), (4.6, 4), (3, 9), (0, 14)], B.mat('#ffb03a', .5, glow=4), x, y, 31); W.lamp(x, y - 12, 38, 5e4, '#ffa040', 6)


LIGHT = {'day': dict(sun=2.6, sky=.62), 'eve': dict(sun=2.1, sky=.56, col='#ffb070', world='#ffd8c8', dirn=(.9, .5, -.62)), 'dusk': dict(sun=2.4, sky=.6, col='#ffd9a0', world='#ffe9d2', dirn=(.8, .62, -.8)), 'night': dict(sun=.62, sky=.62, col='#a8c0ff', world='#5a74c8')}
SKY = {'day': [(0, '#5fb8ec'), (240, '#a4dcf4'), (432, '#fff3d8')], 'eve': [(0, '#e8785e'), (230, '#f7ab78'), (432, '#ffe9b8')], 'dusk': [(0, '#f4a862'), (230, '#f9cd8c'), (432, '#fff0cc')], 'night': [(0, '#141d4c'), (260, '#34458c'), (432, '#8677b4')]}


def back(mode, theme, at=432):
    s = W.sky(560, 560, [(y * at / 432, c) for y, c in SKY[mode]] + [(560, SKY[mode][-1][1])], 90 if mode == 'night' else 0, 5, at * .8)
    if mode == 'eve': s = W.disc(s, 516, at - 66, 22, '#fff0a8', 80, '#ffe08a')
    if mode == 'dusk': s = W.disc(s, 512, at - 190, 24, '#fff4bc', 90, '#fff0b0')
    return s


def do_yard():
    jobs = [('blocks_' + t + '_' + m, fn, m) for t, fn, ms in (('yard', village, ('day', 'eve', 'night')), ('ruins', ruins, ('dusk', 'eve', 'night'))) for m in ms]; only = os.environ.get('ONLY')
    for n, fn, m in jobs:
        if only and only not in n: continue
        def go():
            fn(m); c = {'day': '#ffffff', 'dusk': '#fff0dc', 'eve': '#ffd8c4'}.get(m)
            if c: [W.cloud(x, z, s, col=c) for x, z, s in ((398, 338, .62), (470, 372, .42), (120, 340, .8), (212, 300, .5))]
        W.save(n, W.over(back(m, n), W.shot('yard', go, 560, 560, 14, **LIGHT[m])))


def yardmap():
    hz = 356; meadow(hz, '#8bcd60', '#9bd870'); hills([(80, 420, 66, '#b2dd92'), (430, 520, 54, '#a9d888')], hz); y = S.y_of(hz)
    for i, (x, w, h, c, r) in enumerate([(22, 44, 50, '#f6dfb8', '#d2604a'), (74, 38, 44, '#e6eef0', '#5a94b8'), (122, 40, 50, '#f3d2b0', '#c9694a'), (316, 40, 46, '#f7ecc8', '#6aa06a'), (368, 42, 52, '#f6dfb8', '#5a94b8')]): W.house(x, hz - 2, w, h, c, r)
    for i, (x, h) in enumerate([(48, 48), (98, 42), (154, 54), (190, 46), (292, 50), (342, 42), (398, 50), (534, 56), (556, 44)]): S.tree(x, hz - 4 - i % 3, h, ['#5fb04e', '#6fbd5c', '#58a84a'][i % 3], seed=i)
    crane(484, hz, 118, 60, 22, y=y - 10); mixer(132, 214, .86); bricks(236, 212, 4, 3, .84); sand(290, 218, 50); barrow(348, 212, .9); cone(168, 214); cone(386, 214); bricks(30, 330, 4, 3, .8); S.crate(530, 330, 24); S.crate(549, 324, 18); cone(498, 326); S.bush(270, 330, 34); S.bush(110, 336, 30); tufts(44, 206, 348)
    for x, l, c in ((14, 222, '#ff9ac0'), (548, 222, '#ffd84a'), (440, 216, '#ffffff'), (60, 214, '#ffd84a')): flower(x, l, c)
    for i, (x, l) in enumerate(((14, 262), (550, 268))): S.bush(x, l, 36)
def ruinmap():
    hz = 336; meadow(hz, '#ecc587', '#f3d199'); hills([(120, 520, 34, '#e6b877'), (470, 460, 28, '#dfae6c')], hz); pyramid(92, hz, 170, 104, '#dfa866'); pyramid(330, hz, 210, 112, '#e3ae6e', 360); pyramid(540, hz, 120, 70, '#d9a060')
    for x, l, h, b in ((18, 326, 62, 0), (172, 330, 60, 0), (202, 330, 60, 0), (384, 330, 56, 0), (408, 328, 36, 1), (546, 326, 70, 0)): column(x, l, h, 14, broken=b)
    B.box(187, S.y_of(330), S.up(60) + 23, 64, 20, 9, B.mat('#ecd3a4', .85, bump=.2), 2); S.palm(300, 326, 92, .05); S.palm(56, 316, 76, -.05); S.palm(512, 318, 70, .04); S.bush(284, 322, 30, '#8aa04e'); bricks(240, 214, 4, 4, .9, '#d9b27a'); barrow(340, 212, .9); sand(290, 220, 50, '#f3dcaa'); S.crate(196, 214, 26); S.crate(176, 210, 19); cone(386, 214); S.bush(20, 226, 40, '#8aa04e'); S.bush(546, 226, 38, '#8aa04e')
    for x, l, w in ((60, 216, 15), (440, 216, 13), (118, 322, 15), (450, 322, 16), (270, 306, 11)): W.stone(x, S.y_of(l), w * 1.25, '#dcbd88', int(x))
    q = random.Random(4); [B.ball(q.random() * 560, S.y_of(206 + q.random() * 110), 0, 3 + q.random() * 3, B.mat('#d8b076', .9), sz=.5) for _ in range(22)]


def do_maps():
    for n, fn, m, at in (('blocks_map', yardmap, 'day', 204), ('blocks_map_ruins', ruinmap, 'dusk', 224)): W.save(n, W.over(W.sky(560, 560, [(60, SKY[m][0][1]), (150, SKY[m][1][1]), (at, SKY[m][2][1]), (560, SKY[m][2][1])]), W.shot('bmap', fn, 560, 560, 22, **LIGHT[m])))


# ---------------------------------------------------------------- the clock workshop, 560 x 324: the window at (79, 142), the clock at (305, 83), the bag at (485, 200)
def clockroom():
    Y = S.y_of(84); z = lambda t: z_at(324 - t, Y); wood, deep, brass = B.mat('#a8683a', .55, coat=.2, bump=.15, bump_size=12), B.mat('#7c4a2a', .6, coat=.15), B.mat('#f0b440', .25, metal=.6, coat=.4); wall = B.mat('#55898f', .85, bump=.12, bump_size=8, second='#4c7c86'); pap = B.mat('#fbeccb', .8)
    def slab(l, r, t, b): W.slab((l + r) / 2, Y + 10, (z(t) + z(b)) / 2, r - l, 20, z(t) - z(b), wall)
    slab(-60, 18, -60, 400); slab(142, 640, -60, 400); slab(18, 142, 168, 400); slab(18, 142, -60, 62)
    for q in ((18, 115, 9, 116), (142, 115, 9, 116), (80, 115, 5, 110)): B.box(q[0], Y - 2, z(q[1]), q[2], 14, S.up(q[3]), wood, 2.4)
    for t, h in ((60, 9), (112, 4), (170, 9)): B.box(80, Y - 2, z(t), 134, 14, h, wood, 2.4)
    B.box(80, Y - 12, z(172), 150, 34, 6, wood, 2.4)
    cloth = B.mat('#c8503e', .9, bump=.1); [B.tube([(80 + k * (76 - i * 7), Y - 15 - (i % 2) * 3, z(56)), (80 + k * (76 - i * 7), Y - 16, z(96)), (80 + k * (78 - i * 3.6), Y - 17, z(128)), (80 + k * (80 - i * 5), Y - 15, z(166 - i * 3))], [5, 5.4, 4, 5.6], cloth) for k in (-1, 1) for i in range(4)]; [B.ring(80 + k * 72, Y - 17, z(128), 9, 2, brass, sx=1.1) for k in (-1, 1)]
    B.cyl(80, Y - 16, z(54), 3, 176, brass, rot=(0, PI / 2, 0))
    # on the sill: flowers, a book, a note
    B.lathe([(0, 0), (8, 0), (11, 14), (12, 15), (0, 15)], B.mat('#d97443', .6), 40, Y - 18, z(168), curve=False); B.blob([(34, Y - 18, z(148), 7), (45, Y - 18, z(146), 8), (39, Y - 20, z(141), 7)], B.mat('#b58ae0', .8, bump=.6, bump_size=26), res=1.4); B.box(114, Y - 18, z(166), 26, 16, 5, B.mat('#3f7fc4', .5), 1.2); B.box(112, Y - 18, z(161), 23, 15, 5, B.mat('#e0a03a', .5), 1.2)
    # the great clock
    cx, cz = 305, z(86); B.box(cx, Y - 12, z(112), 104, 26, 150, wood, 7); B.box(cx, Y - 14, z(190), 116, 32, 12, deep, 4); B.lathe([(0, -6), (52, -6), (55, 0), (52, 6), (0, 6)], brass, cx, Y - 28, cz, rot=FRONT, curve=False, n=64); B.cyl(cx, Y - 34, cz, 46, 4, B.mat('#fff6e0', .4, coat=.4, glow=.1), rot=FRONT, n=64)
    boxes([(cx + math.sin(i * PI / 6) * 38, Y - 37, cz + math.cos(i * PI / 6) * 38, 3 if i % 3 else 5, 2, 3 if i % 3 else 9) for i in range(12) if i % 3 == 0], deep, .6); [B.ball(cx + math.sin(i * PI / 6) * 38, Y - 37, cz + math.cos(i * PI / 6) * 38, 1.9, deep) for i in range(12) if i % 3]
    [B.box(cx + math.sin(a) * l / 2, Y - 39, cz + math.cos(a) * l / 2, w, 2, l, deep, .8, rot=(0, a, 0)) for a, l, w in ((-1.05, 24, 4), (.95, 34, 3))]
    B.flat([(-22, -20), (22, -20), (22, 20), (-22, 20)], 3, B.mat('#33202a', .8), y=Y - 25, x=cx, z=z(162), bevel=1); B.tube([(cx, Y - 28, z(146)), (cx + 6, Y - 28, z(166))], 1.4, brass); B.cyl(cx + 7, Y - 29, z(170), 8, 4, brass, rot=FRONT)
    # gears and drawings on the wall, the shelves with books, letters, jars
    def cog(x, t, r, c, y=Y - 5): B.group(lambda: [B.ring(0, 0, 0, r * .74, r * .16, c, rot=FRONT), B.cyl(0, 0, 0, r * .24, 5, c, rot=FRONT)] + [B.box(math.cos(i * TAU / 10) * r * .92, 0, math.sin(i * TAU / 10) * r * .92, r * .24, 4, r * .24, c, .8, rot=(0, -i * TAU / 10, 0)) for i in range(10)] + [B.box(0, 0, 0, r * 1.4, 3, r * .16, c, .6, rot=(0, k * PI / 3, 0)) for k in range(3)], x, y, z(t))
    cog(182, 92, 21, brass); cog(212, 122, 15, B.mat('#c9d2dc', .3, metal=.5)); cog(178, 142, 12, B.mat('#d98a4a', .3, metal=.5))
    for x, t, w, h, r in ((228, 82, 26, 32, .06), (386, 88, 24, 30, -.07)): B.box(x, Y - 1, z(t), w, 1.6, h, pap, .5, rot=(0, r, 0)); B.ring(x, Y - 2.4, z(t), 7, .7, deep, rot=FRONT)
    sx, sw = 482, 136
    for x in (sx - sw / 2, sx + sw / 2): B.box(x, Y - 14, z(110), 8, 32, 140, deep, 2)
    B.box(sx, Y, z(110), sw, 3, 138, B.mat('#5e3622', .8), 0); q = random.Random(6); bc = ['#c8503e', '#3f7fc4', '#e0a03a', '#4a9a6a', '#8a5ac0', '#e8d8b0']
    for k, t in enumerate((68, 108, 148, 186)): B.box(sx, Y - 14, z(t), sw, 32, 6, wood, 2)
    for t, a, b in ((108, 420, 474), (148, 482, 545)):
        x = a
        while x < b: w, h = 5 + q.random() * 4, 22 + q.random() * 9; B.box(x + w / 2, Y - 16, z(t) + 3 + h / 2, w - .5, 20, h, B.mat(bc[int(q.random() * 6)], .6, coat=.2), 1); x += w
    [B.box(496 + i * 5, Y - 16, z(108) + 4 + i * 5, 34 - i * 4, 20, 4.4, pap if i % 2 else B.mat('#e8c890', .8), .8) for i in range(4)]; [B.cyl(430 + i * 17, Y - 18, z(148) + 11, 6.6, 16, B.mat(c, .15, coat=1), bevel=2) for i, c in enumerate(('#7fc4c0', '#e8b04a', '#d87a6a'))]; [B.cyl(430 + i * 17, Y - 18, z(148) + 20, 5.4, 3, deep, bevel=.8) for i in range(3)]
    # the desk with what lies on it
    dy = S.y_of(60); zt = 60; D = 118; f = dy - D / 2; top = z_at(98, dy) ; B.box(280, dy, top, 640, D, 10, wood, 3); B.box(280, dy + 6, top - 60, 620, D - 20, 112, deep, 2)
    for x in (70, 210, 350, 490): B.box(x, f + 14, top - 34, 124, 6, 44, wood, 3); B.box(x, f + 11.4, top - 34, 108, 2, 30, B.mat('#b97848', .5, coat=.3), 1); B.lathe([(0, 0), (4, 0), (7, 5), (5, 9), (0, 10)], brass, x, f + 10, top - 34, rot=FRONT); [B.ring(x + k * 34, f + 9, top - 34, 5, 1.3, brass, rot=FRONT) for k in (-1, 1)]
    P = lambda x, t: (x, (lambda yy: yy)(dy + (t - 0)), top + 5)
    x, y, zz = P(485, 10); red = B.mat('#c8432f', .35, coat=.5); B.box(x, y, zz + 21, 62, 26, 42, red, 9); B.box(x, y - 4, zz + 33, 65, 25, 24, B.mat('#a8331f', .4, coat=.5), 8); B.box(x, y - 17, zz + 22, 9, 4, 13, brass, 1.6); B.tube([(x - 22, y, zz + 40), (x - 18, y, zz + 58), (x + 18, y, zz + 58), (x + 22, y, zz + 40)], 2.6, B.mat('#7c2416', .5)); B.box(x - 12, y - 1, zz + 47, 30, 2, 18, pap, .6, rot=(0, -.2, 0))
    x, y, zz = P(398, 12); B.lathe([(13, 0), (14, 5), (6, 9), (5, 16), (10, 20), (10, 24), (0, 25)], brass, x, y, zz); B.lathe([(8, 0), (12, 9), (8, 22), (6, 30)], B.mat('#ffd76a', .1, coat=1, glow=2.6), x, y, zz + 25); W.lamp(x - 4, y - 60, zz + 62, 5.5e5, '#ffb860', 26)
    x, y, zz = P(160, 6); B.box(x, y, zz + 1, 66, 40, 1.4, pap, .4, rot=(0, 0, .12)); B.cyl(x - 12, y - 6, zz + 4, 13, 5, brass); B.cyl(x - 12, y - 6, zz + 7, 10.6, 1.6, B.mat('#fff6e0', .3), bevel=.4); B.group(lambda: cog(0, 0, 9, B.mat('#c9d2dc', .3, metal=.5), 0), x + 20, y - 4, zz + 3 - z(0), 1)
    x, y, zz = P(250, 14); B.cyl(x, y, zz + 6, 8, 12, B.mat('#34507a', .2, coat=.8), bevel=3); B.tube([(x, y, zz + 10), (x + 6, y, zz + 28), (x + 20, y, zz + 46)], [1, 3.4, .6], B.mat('#ffffff', .7)); x = 318; [B.box(x + i * 3, y - 6 + i * 3, zz + 2 + i * 1.4, 36, 24, 1.4, pap, .4, rot=(0, 0, .2 - i * .24)) for i in range(3)]; B.cyl(x + 6, y - 4, zz + 7, 4.4, 1.6, B.mat('#d0402e', .4, coat=.5), bevel=.5)
    x, y, zz = P(60, 12); [B.box(x, y, zz + 4 + i * 8, 50 - i * 6, 30, 7.4, B.mat(c, .5, coat=.2), 1.6, rot=(0, 0, .1 * i)) for i, c in enumerate(('#4a9a6a', '#c8503e', '#3f7fc4'))]; B.ring(x + 2, y - 4, zz + 28, 9, 1.6, brass, rot=(1.2, 0, 0)); B.tube([(x + 11, y - 6, zz + 29), (x + 24, y - 12, zz + 25)], 2, deep)
    # a small clock and a glass bell on the desk, a chair in front of it
    x, y, zz = P(206, 16); B.cyl(x, y, zz + 17, 15, 9, brass, rot=FRONT, bevel=2); B.cyl(x, y - 5, zz + 17, 12, 2, B.mat('#fff6e0', .3, coat=.6), rot=FRONT, bevel=.4); B.box(x, y - 6.6, zz + 21, 1.6, 1, 8, deep, .3); B.box(x + 3, y - 6.6, zz + 17, 6, 1, 1.6, deep, .3); [B.ball(x + k * 9, y, zz + 33, 5, brass) for k in (-1, 1)]; [B.cyl(x + k * 9, y, zz + 2, 2, 5, brass, bevel=.5) for k in (-1, 1)]
    cy = f - 34; cz = z_at(-6, cy); cw = B.mat('#b8743f', .45, coat=.35); [B.tube([(116 + k * 34, cy, cz), (116 + k * 32, cy, cz + 58), (116 + k * 36, cy, cz + 92)], [4.4, 4.4, 3.4], cw) for k in (-1, 1)]; B.box(116, cy, cz + 86, 74, 6, 15, cw, 4); B.box(116, cy, cz + 40, 66, 6, 8, cw, 2.4); [B.cyl(116 + i * 13, cy, cz + 61, 2.2, 40, cw) for i in (-1.5, -.5, .5, 1.5)]
    W.lamp(280, Y - 260, z(-10), 2.9e6, '#ffc988', 60); W.lamp(110, Y - 60, z(100), 3e5, '#9ab8ff', 30)


def do_clock():
    im = W.shot('clock', clockroom, 560, 324, 10, sun=.75, sky=.5, col='#ffe0b8', world='#d8c8e8', bounces=6); u = im.width / 560
    v = W.disc(W.sky(560, 324, [(0, '#14204e'), (110, '#2f4488'), (180, '#8a7fbc')], 120, 9, 140), 112, 82, 11, '#fff3cc', 26, '#c8d4ff'); from PIL import ImageDraw; d = ImageDraw.Draw(v); q = random.Random(2)
    for i in range(8): x = (14 + i * 18) * 2; h = (14 + q.random() * 20) * 2; y = 170 * 2; c = (38, 50, 96, 255); d.rectangle([x, y - h, x + 30, y], fill=c); d.polygon([(x - 5, y - h), (x + 15, y - h - 24), (x + 35, y - h)], fill=(30, 40, 82, 255)); d.rectangle([x + 9, y - h + 8, x + 17, y - h + 18], fill=(255, 214, 110, 255))
    W.save('workshop_room', W.over(v, im))


ALL = {'fair': do_fair, 'robomap': do_robomap, 'yard': do_yard, 'maps': do_maps, 'clock': do_clock}
