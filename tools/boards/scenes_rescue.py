"""Rescue Run: the village under the volcano (one picture for each danger, one in peace), the land of the map seen from above, the long night.
  tools/boards/blend.sh tools/boards/scenes_rescue.py [name,...]      PX=1 SAMPLES=10 OUT=<folder> for a look
The village (560 x 560, the heights from below: 560 - y of the board): the mountain has its hole at (357, 183), the houses stand on y 330, the people from y 345 down."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random
import b3d as B, scene as S, places as PL, desert_kit as D, wood_kit as W, sky_kit as SK
from mathutils import Vector, noise
from math import pi, sin, cos
FAR = 3400
step, blend = PL.step, PL.blend
nz = lambda x, y, s=.02, z=0.: noise.noise(Vector((x * s, y * s, z + 4.7)))
L = lambda y: S.T['h'] - y          # a line of the board -> units over the lower edge
def seen(line, far): return D.seen(0, 0, line, far)


# ---------------------------------------------------------------- the parts
def mountain(cx, foot, rx, h, R0, rock='#8b86a0', dark='#5f5a78', far=FAR, seed=1, snow=None, lava=0, hole=None, ribs=9, scar=None, lit=None):
    """A volcano: cx, foot, rx, h as they are seen (foot: a line from below), R0: the half width of the hole. snow (colour): how deep it lies comes from the ribs. scar(a, q): 0-1 fresh stones."""
    z0 = seen(foot, far); H = S.up(h); n, k = 220, 60; vs, fs, cs = [], [], []; hole = hole or B.darker(dark, .5); dep = .5
    rib = lambda a: abs(sin(a * ribs / 2 + .7 * sin(a * 2 + seed)))
    for i in range(k + 1):
        q = i / k
        for j in range(n):
            a = 2 * pi * j / n; r = R0 + (rx - R0) * (1 - q) ** 1.75; g = rib(a) ** .7; f = (1 - q) ** .5 * min(1, 5 * (1 - q)) * step(0, .12, q); r *= 1 - .13 * (1 - g) * f + .07 * nz(cos(a) * 90, sin(a) * 90 + q * 60, .03, seed) * (1 - q)
            z = z0 + H * q + (nz(cos(a) * 40, sin(a) * 40, .05, seed + 3) * 5 + 2.2 * sin(a * 5 + seed) if q > .97 else 0) * (rx / 230)
            c = blend(dark, rock, min(1, .18 + .82 * g) * (.75 + .5 * nz(a * 60, q * 160, .05, seed)))
            if scar: c = blend(c, '#d2b48a', scar(a, q))
            if snow: w = .46 + .13 * (1 - g) - .1 * nz(a * 40, 1, .09, seed) + .06 * sin(a * 13); c = blend(c, snow, step(w, w + .03, q))
            if lava: c = blend(c, '#ff7a2c', lava * .5 * step(.8, 1, q))
            vs.append((cx + cos(a) * r, far + sin(a) * r * dep, z)); cs.append(c[:3] + [.0])
    for i in range(1, 9):          # the hole
        for j in range(n): a = 2 * pi * j / n; r = R0 * (1 - .8 * i / 8); vs.append((cx + cos(a) * r, far + sin(a) * r * dep, z0 + H - i * 2.6 * R0 / 35)); cs.append(blend(hole, '#ff9a34' if lava else hole, lava)[:3] + [0])
    for i in range(k + 8):
        for j in range(n): b = (j + 1) % n; fs.append((i * n + j, i * n + b, (i + 1) * n + b, (i + 1) * n + j))
    PL.mesh(vs, fs, cs, PL.painted(.95, .6, .5, 1.6, 'mount', coat=0))
    if lava: B.lathe([(R0 * .8, 0), (0, .5)], B.mat('#ffb03a', .5, glow=1.6), cx, far, z0 + H - 9 * R0 / 35, curve=False).scale = (1, dep, 1)


def ridge(line, h, col, far, seed=1, wave=90, w=1100, top=None):
    """Far hills: one long soft wall; line: where its foot is seen, h: how high."""
    z0 = seen(line, far); vs, fs, cs = [], [], []; n, k = 200, 12; cx = S.T['w'] / 2
    for i in range(k + 1):
        for j in range(n + 1):
            x = cx - w / 2 + w * j / n; H = S.up(h) * (.62 + .5 * nz(x, seed * 99, 1 / wave) + .22 * nz(x, seed * 31, 2.6 / wave)); q = i / k; vs.append((x, far - 60 * cos(q * pi / 2) + 6 * nz(x, i * 9, .06), z0 - 20 + (H + 20) * sin(q * pi / 2))); cs.append(blend(B.darker(col, .1), top or B.lighter(col, .14), q * .8 + .5 * nz(x, i * 14, .03))[:3] + [0])
    for i in range(k):
        for j in range(n): a = i * (n + 1) + j; fs.append((a, a + 1, a + n + 2, a + n + 1))
    PL.mesh(vs, fs, cs, PL.painted(.95, .6, .3, 2., 'ridge', coat=0))


def clouds(places, col, far=3900, glow=.16):
    for x, line, s in places:
        def go(): SK.cloud(col, int(x) % 31, glow)
        B.group(go, x, far, seen(line, far), (s, s * .8, s))


def cottage(x, line, h, wall, roof, turn=0., tilt=0., snow=False, lit=0., wide=1., broken=False):
    """A house of the valley; h: how high it is seen."""
    def go():
        SK.house(wall, roof, snow, lit, wide=wide)
        if broken:
            k = B.mat('#4a3020', .9)
            for p in ([(-30, 44), (-22, 34), (-27, 24), (-16, 12), (-20, 2)], [(20, 60), (14, 50), (20, 42)]): B.tube([(a, -37.6, z) for a, z in p], [1.7] * (len(p) - 1) + [.5], k, smooth=False)
            for a, b, r in ((-14, 74, .5), (17, 62, -.8), (30, 52, .3)): B.box(a, -30, b, 13, 9, 3, B.mat(B.darker(roof, .5), .8), 1, rot=(.3, .7 if a < 0 else -.7, r))
        B.box(0, 0, 1, 90 * wide + 5, 78, 7, B.mat('#a89a90', .85, bump=.4), 2.4)
    B.group(go, x, S.y_of(line) + h * .4, 0, S.up(h) / 100, rot=(0, tilt, turn))


def floor(line, lo, hi, patch=None, wave=6, size=.006, wide=800, deep=None, nx=270, ny=330):
    """The meadow, fine enough for a clean edge of the path. deep(x, l): (colour, how much of it, how far the ground sinks) or None."""
    y1 = S.y_of(line); vs, fs, cs = [], [], []; p = math.radians(S.T['pitch']); cx = S.T['w'] / 2
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = cx - wide / 2 + wide * i / nx, -120 + (y1 + 120) * j / ny; l = y * sin(p); c = blend(lo, hi, max(0, min(1, .5 + .6 * nz(x * 1.6, l * 3.2, size, 3) + .2 * nz(x, l * 2, .035, 9)))); q = patch(x, l) if patch else None
            if q: c = blend(c, q[0], q[1] * (.9 + .4 * nz(x, l * 2, .06, 5)))
            k = deep(x, l) if deep else None; c = blend(c, k[0], k[1]) if k else c
            vs.append((x, y, wave * nz(x, y * .5, .012, 1) - (k[2] if k else 0))); cs.append(c[:3] + [0])
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    return PL.mesh(vs, fs, cs, PL.painted(.95, .4, .25, 3., 'floor', coat=0))


def farland(lo, hi, woods, roofs=('#dc5238', '#e08a3c'), fields_=(), line=238, h=46, seed=3, snow=False):
    """The land between the houses and the mountain: a low hill with fields, small woods and two or three tiny farms."""
    far = 1500; z0 = seen(line - 12, far); vs, fs, cs = [], [], []; n, k = 260, 60; top = lambda x: S.up(h) * (.75 + .5 * nz(x, seed * 70, .009)); F = [(x - w / 2, x + w / 2, c) for x, w, c in fields_]
    for i in range(k + 1):
        for j in range(n + 1):
            x = -120 + 800 * j / n; q = i / k; c = blend(lo, hi, .3 + .5 * q + .5 * nz(x, q * 60, .03))
            for a, b, fc in F:
                if a < x + 14 * q < b and .22 < q + .05 * nz(x, 1, .05) < .72: c = blend(c, fc, .75 * (.75 + .25 * sin((x + 14 * q) * 1.6)))
            vs.append((x, far - 200 * cos(q * pi / 2), z0 + top(x) * sin(q * pi / 2))); cs.append(c[:3] + [0])
    for i in range(k):
        for j in range(n): a = i * (n + 1) + j; fs.append((a, a + 1, a + n + 2, a + n + 1))
    PL.mesh(vs, fs, cs, PL.painted(.95, .5, .3, 3., 'far', coat=0)); r = random.Random(seed); at = lambda x, q: (far - 200 * cos(q * pi / 2) - 6, z0 + top(x) * sin(q * pi / 2))
    tr = [B.mat(c, .9, bump=.5, bump_size=14) for c in (woods if isinstance(woods, tuple) else (woods, B.lighter(woods, .12)))]
    for g in range(9):
        cx = 20 + g * 66 + r.uniform(-16, 16); q0 = r.uniform(.55, .95)
        for i in range(r.randint(4, 8)):
            x = cx + r.gauss(0, 13); y, z = at(x, min(1, q0 + r.uniform(-.12, .06))); s = r.uniform(7, 11)
            if snow or i % 4 == 0: B.lathe([(s * .8, 0), (0, s * 2.7)], tr[i % 2], x, y, z - 1, curve=False)
            else: B.ball(x, y, z + s * .7, s, tr[i % 2], 1.1, 1, 1.05)
    for i, x in enumerate((236, 300, 402)):
        if i < len(roofs): y, z = at(x, .5); B.group(lambda: SK.house('#fff0cc', roofs[i], snow), x, y, z + 9, .26, rot=(0, 0, .3 - i * .3))


def people_place(x, l, col, k=.8):
    """A trodden place in the middle of the ground where the people stand, with a path that comes to the front."""
    a = 1 - step(.8, 1.06, math.hypot((x - 280) / 196, (l - 196) / 19) + .16 * nz(x, l * 3, .03)); c = 280 + 60 * sin((l - 60) * .02) - 60 * sin(136 * .02); b = (1 - step(22 + (190 - l) * .1, 30 + (190 - l) * .13, abs(x - c - 6 * nz(x, l, .05)))) if l < 196 else 0
    return (col, k * max(a, b))


def scatter(kind, n, l0, l1, seed, keep=lambda x, l: True, **k):
    r = random.Random(seed); done = 0
    while done < n:
        x, l = r.uniform(4, 556), r.uniform(l0, l1); done += 1
        if keep(x, l): kind(x, l, r, **k)
free = lambda x, l: abs(x - 280) > 196 or l < 172


def daisy(x, l, r, cols=('#ffffff', '#ffe066', '#ff9cc2')): PL.bloom(x, S.y_of(l), 2.4, r.choice(cols), r.uniform(1.6, 2.2))
def pebble(x, l, r, col='#b9b2b4', s=(1.6, 4.4)): PL.stone(x, S.y_of(l), .6, r.uniform(*s), col, r.randint(1, 90))


def oak(x, line, h, lo, hi, seed=1): W.oak(x, line, h, None, lo, hi, seed=seed)
def bare(x, line, h, seed=1): W.dry_tree(x, line, h, seed)


HOMES = {'hill': [(58, 84), (136, 66), (506, 84)], 'shelter': [(118, 78), (462, 74)], 'roof': [(64, 92), (172, 74), (418, 76), (510, 92)], 'table': [(62, 90), (150, 70), (418, 70), (504, 90)], 'lake': [(56, 84), (508, 84)], 'road': [(56, 88), (138, 68)], 'tower': [(420, 76), (506, 92)], 'hut': [(60, 88), (146, 70), (506, 88)], 'calm': [(58, 90), (142, 70), (430, 70), (508, 90)]}
WALLS, ROOFS = ['#fff0cc', '#f8d8b8', '#e6f0dc', '#f6e0e8'], ['#dc5238', '#e08a3c', '#4a8cc4', '#9468bc']


def homes(id, line=232, **k):
    for i, (x, s) in enumerate(HOMES[id]): cottage(x, line - (4 if s > 80 else 0), s * .86, WALLS[i % 4], ROOFS[i % 4], turn=(.34 if x < 280 else -.34), **{q: (v[i] if isinstance(v, (list, tuple)) else v) for q, v in k.items()})


def village(rock, dark, **k): mountain(352, 226, 236, 150, 35, rock, dark, **k)


# ---------------------------------------------------------------- one picture for each danger
def calm():
    S.stage(sky=('#5fb8ee', '#fdf0cf', .62), ground=None); D.hour('#fff0d0', 2.9, '#e6f0ff', .62)
    village('#a49cc0', '#6f6890', snow='#fbfaff'); ridge(226, 44, '#8fbcae', 3000, 2, 130); ridge(230, 42, '#86c47a', 2400, 5, 90); farland('#7cbc58', '#a4d870', '#4f9a4c', fields_=((268, 44, '#ecd890'), (344, 40, '#c8d868'), (426, 40, '#ecd890'), (210, 34, '#c8d868')))
    clouds([(196, 492, .34), (468, 470, .42), (310, 436, .24), (40, 430, .3), (560, 420, .3), (160, 416, .2)], '#ffffff'); SK_sun(84, 490, 24)
    floor(236, '#69b045', '#9ad45e', lambda x, l: people_place(x, l, '#ecd49c', .75)); homes('calm')
    for x, h, lo, hi, s in ((206, 84, '#3f8f3c', '#8fd658', 2), (478, 70, '#3a8a44', '#7ccc5c', 5), (8, 96, '#3a8a3c', '#84d052', 7), (556, 90, '#3f8f3c', '#8fd658', 9), (376, 56, '#3a8a44', '#7ccc5c', 4)): oak(x, 230, h, lo, hi, s)
    W.hedge(90, 112, 226, 16, dots='#ff8ab8'); W.hedge(168, 186, 226, 14); W.hedge(456, 474, 224, 13, dots='#ffd23e'); S.fence(238, 228, 96, 14, '#f0d8b0'); W.bale(334, 226, 24); W.bale(352, 224, 20, .4)
    W.blades(2600, 0, 226, '#5ea63e', '#a4dc66', (4, 8), 3, lambda x, l: (0 if people_place(x, l, '', 1)[1] > .2 else .55)); scatter(daisy, 60, 4, 150, 5, lambda x, l: people_place(x, l, '', 1)[1] < .1 and (abs(x - 280) > 120 or l < 30)); scatter(pebble, 26, 4, 180, 8, lambda x, l: .1 < people_place(x, l, '', 1)[1] < .7)


def SK_sun(x, line, r, col='#ffe27a', glow=1.1):
    B.ball(x, 3950, seen(line, 3950), r, B.mat(col, .6, glow=glow))


def hill():
    """The volcano breaks out: a dark red evening."""
    S.stage(sky=('#33203c', '#f49a4c', .62), ground=None); D.hour('#ffb888', 2.5, '#dcb4c0', .72)
    village('#6e4a56', '#3a2636', lava=1); ridge(226, 40, '#6a4452', 3000, 2, 130, top='#8a5658'); ridge(230, 38, '#8a6a4c', 2400, 5, 90); farland('#8a7c40', '#b09c54', '#6a6a34', ('#b84a34', '#b8702c'), ((268, 44, '#c8a45c'), (426, 40, '#c8a45c'))); D.glow(352, 3300, seen(400, 3300), '#ff7a2c', 14, 40)
    clouds([(30, 470, .62), (196, 486, .5), (520, 476, .66), (420, 500, .4), (330, 512, .5), (60, 392, .6), (186, 372, .4), (524, 396, .6), (240, 412, .5)], '#5a3c4c', 3900, .1)
    floor(236, '#84803c', '#b8ac58', lambda x, l: people_place(x, l, '#e0c088', .8)); homes('hill', lit=.9)
    for x, h, s in ((206, 62, 2), (556, 80, 9), (6, 84, 5)): oak(x, 230, h, '#4a5a2c', '#94903c', s)
    for x, l, r in ((250, 226, 9), (268, 224, 6), (448, 226, 11), (468, 224, 7), (432, 222, 6)): W.boulder(x, l, r, '#6e5a62', int(x))
    ground_dry()


def ground_dry(lo='#7c7638', hi='#b0a652', seed=3, stone='#8a7a78'):
    W.blades(1500, 0, 226, lo, hi, (3, 7), seed, lambda x, l: 0 if people_place(x, l, '', 1)[1] > .2 else .5); scatter(pebble, 46, 4, 200, 8, free, col=stone)


def shelter():
    """The storm: a low dark sky, wet grass, the trees lean."""
    S.stage(sky=('#3c4a68', '#b4c6cc', .66), ground=None); D.hour('#dfe8ff', 1.7, '#c4d2ea', .62)
    village('#717a9c', '#4a5272'); ridge(226, 42, '#6a8a90', 3000, 2, 130); ridge(230, 40, '#5f8f68', 2400, 5, 90); farland('#558c54', '#7cae64', '#38704a', fields_=((268, 44, '#a8b070'), (344, 40, '#8cb060')))
    clouds([(20, 420, .7), (130, 440, .62), (246, 428, .66), (352, 446, .74), (456, 424, .68), (552, 440, .7), (80, 478, .8), (300, 486, .9), (500, 484, .85)], '#5c6a88', 3700, .1)
    floor(236, '#4c8a48', '#7cb45e', lambda x, l: people_place(x, l, '#b8a684', .75)); homes('shelter', lit=[.8, .8])
    W.hedge(60, 92, 226, 18, '#3a7a44', '#74b45e'); W.hedge(486, 512, 226, 17, '#3a7a44', '#74b45e'); S.fence(236, 228, 84, 14, '#c8a884')
    W.blades(2200, 0, 226, '#4a8a44', '#8cc868', (4, 9), 3, lambda x, l: 0 if people_place(x, l, '', 1)[1] > .2 else .5); scatter(pebble, 20, 4, 180, 8, free, col='#8a8e9c')


def water_floor(edge, deep, light, foam, bed, lo, hi, patch=None, shine=.5):
    """The ground with water behind the bank: water where the line is higher than edge(x)."""
    y1 = S.y_of(238); nx, ny = 150, 260; vs, fs, cs = [], [], []; p = math.radians(S.T['pitch'])
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = -240 + 1040 * i / nx, -120 + (y1 + 120) * j / ny; l = y * sin(p); q = l - edge(x) + 1.2 * nz(x, 3, .06)
            if q > 0: c = blend(foam, light, step(.8, 1.8, q)) if q < 4 else blend(light, deep, step(3, 17, q)); w = abs(nz(x * .3, y * .9, .05, 2)); c = blend(c, foam, .42 * (1 - step(.015, .05, w))); c = c[:3] + [shine]; z = -5
            else:
                c = blend(lo, hi, max(0, min(1, .5 + nz(x, l * 2, .012, 3) + .3 * nz(x, l * 2, .05, 9)))); g = patch(x, l) if patch else None; c = blend(c, g[0], g[1]) if g else c; c = blend(bed, c, step(0, 5, -q))[:3] + [0]; z = -5 + 6 * step(0, 3, -q) + 3 * nz(x, y, .01)
            vs.append((x, y, z)); cs.append(c)
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    PL.mesh(vs, fs, cs, PL.painted(.9, .14, .3, 3., 'water', coat=.6))
BANK = lambda x: 560 - 330 - ((x - 280) / 280) ** 2 * 10          # the edge of the front layer of ui/art/rescue.js


def roof():
    """The flood: brown water round the houses as high as their windows."""
    S.stage(sky=('#4c6684', '#d4dfd8', .66), ground=None); D.hour('#e8f0ff', 1.8, '#ccdaec', .64)
    village('#7f8aa6', '#58627e'); ridge(230, 46, '#7f9a92', 3000, 2, 130); ridge(232, 44, '#76a468', 2400, 5, 90); farland('#6a9c58', '#92bc6c', '#3f7c4c', fields_=((300, 44, '#b8b878'),))
    clouds([(20, 420, .7), (150, 436, .62), (262, 424, .66), (372, 440, .74), (476, 424, .68), (90, 474, .8), (320, 480, .9), (520, 476, .85)], '#7488a0', 3700, .12)
    water_floor(BANK, '#94744c', '#b8956a', '#ecdcc0', '#8a6844', '#4e9444', '#86c45c', lambda x, l: people_place(x, l, '#c4ac80', .75))
    for i, (x, s) in enumerate(HOMES['roof']): cottage(x, 226, s * .84, WALLS[i % 4], ROOFS[i % 4], .34 if x < 280 else -.34, (-.05, .04, -.04, .05)[i])
    oak(240, 231, 66, '#2f7a40', '#6cb854', 3); oak(352, 232, 58, '#2f7a40', '#6cb854', 6); oak(4, 230, 80, '#2f7a40', '#6cb854', 8); oak(556, 230, 74, '#2f7a40', '#6cb854', 9)
    W.blades(2400, 0, 214, '#4a8f40', '#92d062', (4, 9), 3, lambda x, l: 0 if people_place(x, l, '', 1)[1] > .2 else .5); scatter(pebble, 20, 4, 180, 8, free, col='#a49a8c')


def cracks(lines):
    """Open cracks in the ground, for floor(deep=…). lines: [(points (x, line), half width at its start)…]; each one gets thinner to its end."""
    segs = []
    for pts, w in lines:
        n = len(pts) - 1
        for i in range(n): (a, b), (c, d) = pts[i], pts[i + 1]; segs.append((a, b, c - a, d - b, (c - a) ** 2 + (d - b) ** 2 or 1, w * (1 - i / n * .75), w * (1 - (i + 1) / n * .75) - (.8 if i == n - 1 else 0), min(a, c) - 12, max(a, c) + 12, min(b, d) - 9, max(b, d) + 9))
    def deep(x, l):
        best = 9.
        for a, b, u, v, q, w0, w1, x0, x1, l0, l1 in segs:
            if x0 < x < x1 and l0 < l < l1: t = max(0, min(1, ((x - a) * u + (l - b) * v) / q)); best = min(best, math.hypot(x - a - u * t, (l - b - v * t) * 1.25) - (w0 + (w1 - w0) * t) - .9 * nz(x, l, .16, 6))
        if best > 4: return None
        return (blend('#3a2012', '#d9b578', step(-.4, 1.2, best)), 1 - step(1.6, 4, best), 9 * (1 - step(-1.4, .4, best)))
    return deep


def table():
    """After the earthquake: dust in the air, crooked houses, cracks in the earth."""
    S.stage(sky=('#c49a60', '#fbe8ba', .64), ground=None); D.hour('#ffe4b0', 2.5, '#fff0d8', .58)
    village('#a88876', '#775a4e'); ridge(226, 40, '#c0a878', 3000, 2, 130); ridge(230, 40, '#b4ac64', 2400, 5, 90); farland('#a8a050', '#ccc070', '#7c843c', fields_=((268, 44, '#e0c888'), (344, 40, '#c8b868'))); clouds([(60, 470, .5), (470, 486, .6), (250, 502, .44), (70, 384, .44), (196, 402, .56), (522, 394, .52), (270, 366, .3)], '#fbe6bc', 3900, .12)
    floor(236, '#9ea24e', '#ccc46a', lambda x, l: people_place(x, l, '#e8cc94', .8), nx=760, ny=560, deep=cracks([([(84, 228), (100, 212), (92, 198), (116, 184), (108, 168), (130, 150), (124, 138)], 4.6), ([(480, 228), (458, 212), (470, 196), (444, 182), (456, 164), (432, 146), (438, 134)], 4.6), ([(98, 198), (128, 191), (140, 184)], 2.4), ([(452, 187), (426, 180), (414, 184)], 2.4), ([(470, 197), (500, 190), (516, 180)], 2.6), ([(98, 197), (62, 188), (44, 178)], 2.6), ([(20, 120), (56, 104), (50, 88), (92, 70)], 3.4), ([(548, 118), (508, 98), (518, 82), (470, 60)], 3.4)]))
    homes('table', tilt=[-.11, .09, -.08, .12], broken=True)
    for x, h, s in ((208, 64, 2), (470, 60, 5)): oak(x, 230, h, '#6a7a34', '#b0b050', s)
    r = random.Random(4)
    for x in (34, 96, 176, 392, 446, 536): [B.box(x + r.uniform(-12, 12), S.y_of(222) + r.uniform(-30, 30), 3, 8, 6, 5, B.mat(r.choice(ROOFS + WALLS), .8), 1, rot=(r.random(), r.random(), r.random() * 3)) for _ in range(4)]
    ground_dry('#8a8a3e', '#cac464', 3, '#b8a488')


def lake():
    """The wood burns: an orange sky, black trees, embers in the grass."""
    S.stage(sky=('#5c3040', '#ffb45c', .62), ground=None); D.hour('#ffc48a', 2.5, '#e8c0a8', .7)
    village('#7a5254', '#4a3038'); ridge(226, 40, '#a05c48', 3000, 2, 130, top='#c4744c'); ridge(230, 38, '#8a5c38', 2400, 5, 90)
    clouds([(40, 462, .6), (190, 480, .5), (400, 470, .6), (520, 490, .56), (300, 508, .5), (40, 398, .6), (184, 408, .56), (300, 398, .4), (520, 402, .64)], '#8a4a48', 3900, .12)
    floor(236, '#7c7434', '#aca04a', lambda x, l: ('#4a3826', .75 * step(206, 224, l)) if l > 206 else people_place(x, l, '#d8b67a', .8)); homes('lake')
    for x, h, s in ((112, 96, 1), (150, 74, 2), (188, 104, 3), (232, 70, 4), (276, 90, 5), (322, 76, 6), (372, 104, 7), (414, 72, 8), (452, 92, 9)): bare(x, 230 - s % 3, h, s)
    for i, x in enumerate(range(116, 456, 34)): D.glow(x, S.y_of(226), 14, '#ff7a2a', .16, 6)
    ground_dry('#7a7032', '#b8a84c', 3, '#7a6a66')


def road():
    """The landslide: a brown lane of stones comes down from the top."""
    S.stage(sky=('#8296a4', '#f4e8cc', .64), ground=None); D.hour('#fff0d4', 2.4, '#eef2f6', .6)
    village('#9c8472', '#6a5448', scar=lambda a, q: (1 - step(.3, .52, abs(((a + pi / 2 + .28 + pi) % (2 * pi)) - pi) + .1 * sin(q * 20))) * (1 - step(.84, .96, q))); ridge(226, 34, '#96ae84', 3000, 2, 130); ridge(230, 30, '#8cb062', 2400, 5, 90); clouds([(70, 476, .5), (480, 480, .6), (210, 500, .4), (70, 380, .44), (190, 402, .52), (510, 396, .5)], '#eef0ee', 3900, .12)
    floor(236, '#6e9c48', '#a0c464', lambda x, l: people_place(x, l, '#e0c894', .8)); homes('road'); r = random.Random(6)
    for i in range(46): x = r.gauss(316, 56); q = r.uniform(4, 13) * (1.3 if abs(x - 316) < 40 else .8); W.boulder(x, r.uniform(224, 233), q, r.choice(['#b09a80', '#a08870', '#c0ac90', '#94806c']), i + 1)
    for x, l, q in ((470, 206, 20), (512, 192, 14), (438, 190, 11), (544, 210, 16), (498, 176, 8), (90, 60, 9), (40, 96, 7)): W.boulder(x, l, q, '#b0a294', int(x))
    for x, h, s in ((206, 66, 2), (6, 84, 5), (452, 64, 7), (520, 86, 9)): oak(x, 230, h, '#4a8a3c', '#94cc58', s)
    W.blades(2000, 0, 226, '#649a40', '#aad06a', (4, 8), 3, lambda x, l: 0 if people_place(x, l, '', 1)[1] > .2 else .5); scatter(pebble, 50, 4, 210, 8, free, col='#b4a694')


def tower():
    """The giant wave: a sandy beach, the sea behind it."""
    S.stage(sky=('#3a8cb4', '#e8f6e6', .64), ground=None); D.hour('#fff4dc', 2.6, '#e2f2fa', .62)
    village('#8498b4', '#5c708c'); clouds([(312, 408, .4), (500, 396, .46), (430, 450, .34), (180, 470, .4)], '#f8fdfd', 3900, .16)
    water_floor(BANK, '#2f8cba', '#6fcadc', '#ffffff', '#d2b078', '#ecd094', '#fae6b4', lambda x, l: ('#e2c284', .5 * people_place(x, l, '', 1)[1]))
    for i, (x, s) in enumerate(HOMES['tower']): cottage(x, 226 if s < 80 else 222, s * .86, WALLS[i], ROOFS[i], -.34)
    S.palm(462, 222, 86, .06); S.palm(554, 218, 96, -.1, '#5cb050'); r = random.Random(5)
    for x, l in ((60, 130), (500, 140), (450, 60), (110, 40)): s = B.star(0, 0, 0, 11, B.mat(r.choice(['#ff8a4a', '#f26a6a']), .6, bump=.3), depth=5, dip=.48, bevel=2); s.location = (x, S.y_of(l), 4); s.rotation_euler = (.2, 0, r.random())
    scatter(pebble, 40, 4, 200, 8, free, col='#f2dccc'); W.blades(260, 150, 212, '#7aa850', '#bcd878', (6, 14), 3, lambda x, l: 1 if x > 470 or x < 20 else 0)


def hut():
    """The snowstorm."""
    S.stage(sky=('#6e8cae', '#eef5f8', .66), ground=None); D.hour('#eaf2ff', 2., '#d8e6fa', .62)
    village('#92a4c0', '#6a7c9c', snow='#fafdff'); ridge(226, 40, '#c4d6e6', 3000, 2, 130, top='#e8f2fa'); ridge(230, 38, '#dce8f2', 2400, 5, 90, top='#f6fbff'); farland('#dce8f4', '#fafdff', '#5c9484', ('#c86a5a', '#c88a5a'), snow=True)
    clouds([(20, 424, .66), (140, 438, .6), (250, 426, .62), (470, 428, .66), (560, 444, .6), (90, 478, .8), (320, 490, .9), (520, 484, .8)], '#c2d2e2', 3700, .14)
    floor(236, '#dce8f4', '#fbfdff', lambda x, l: people_place(x, l, '#c8d8e8', .55), 9); homes('hut', snow=True, lit=.9)
    for x, h in ((208, 78), (444, 88), (6, 100), (232, 52), (468, 56), (558, 92)): S.pine(x, 230 if h > 70 else 227, h, '#3c8068', True)
    for x, l, r in ((40, 200, 46), (522, 204, 52), (60, 90, 60), (500, 70, 66), (280, 30, 80)): B.ball(x, S.y_of(l) + 14, -r * .3, r, B.mat('#f6faff', .9, bump=.2), 1.3, 1, .42)
    S.fence(236, 226, 84, 15, '#c8a07c'); [B.ball(236 + i * 12, S.y_of(226), S.up(15.6), 3.4, B.mat('#ffffff', .9), 1, 1, .6) for i in range(8)]; W.snowman(500, 196, 34)


# ---------------------------------------------------------------- the land of the map from above: the ways cross at (76 + 136 i, 152 + 99 j)
def fields(kinds, base, blade, seed=3, stones='#b4b0b4', tufts=900, bushes=None, extra=None):
    """Meadows and small fields between the ways; kinds: [(colour a, colour b, how: rows | patches | plain)…] in turn."""
    S.stage(sky=None, ground=None); p = math.radians(S.T['pitch']); nx, ny = 460, 520; vs, fs, cs = [], [], []; rnd = lambda i: (sin(i * 91.7 + seed) * 4378.5) % 1
    def cell(x, y):          # y of the board; returns the number of the field and how far inside it is
        i, j = math.floor((x - 76) / 136), math.floor((y - 152 - 6) / 99); u, v = x - 76 - i * 136, y - 158 - j * 99; X, Y = min(u, 136 - u) - 21, min(v, 99 - v) - 17; return i, j, min(X, Y) if X > 0 and Y > 0 else -1, u, v
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, Y = -90 + 740 * i / nx, -120 + 800 * j / ny; y = 560 - Y; f, g, e, u, v = cell(x, y); q = nz(x, Y, .008, seed) * 1.1 + nz(x, Y, .04, seed + 5) * .4 + .5; c = blend(base[0], base[1], max(0, min(1, q))); h = 5 * nz(x, Y, .01, seed)
            e -= 3.4 * nz(x, Y, .05, 7) + 1; n = int((f + 3) * 5 + (g + 2) * 3 + rnd(f * 7 + g * 13) * 2.99) % len(kinds); a, b, how = kinds[n]
            if e > 0 and how != 'plain':
                k = step(0, 3, e); w = sin((u * .5 + v * (.24 if n % 2 else -.24)) * (.92 if how == 'rows' else .4)) if how != 'patches' else nz(x, Y, .05, n) * 3; c = blend(c, blend(a, b, step(-.7, .7, w) if how == 'rows' else step(-1.7, 1.7, w)), .8 * k); h += k * (1.2 + (1.3 * w if how == 'rows' else 0))
            vs.append((x, Y / sin(p), h)); cs.append(c[:3] + [0])
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    PL.mesh(vs, fs, cs, PL.painted(.95, .4, .3, 4., 'fields', coat=0)); r = random.Random(seed)
    calm_ = lambda x, l: min(abs((x - 76 + 68) % 136 - 68), abs((560 - l - 166 + 49.5) % 99 - 49.5)) > 15
    if tufts: W.blades(tufts, 60, 470, *blade, (4, 7), seed, lambda x, l: .8 if calm_(x, l) else .12)
    if stones:
        for _ in range(26): x, l = r.uniform(0, 560), r.uniform(90, 460); calm_(x, l) and PL.stone(x, S.y_of(l), .5, r.uniform(1.4, 3.6), stones, r.randint(1, 90))
    if bushes:
        for x, y, s in ((14, 122, 18), (30, 208, 15), (12, 306, 19), (548, 128, 17), (536, 214, 14), (550, 312, 19), (30, 392, 20), (120, 398, 14), (212, 400, 16), (330, 398, 15), (548, 398, 19), (12, 470, 22), (548, 470, 22), (10, 552, 26), (552, 554, 26), (280, 556, 22), (150, 560, 20), (420, 560, 20), (200, 118, 11), (350, 116, 12), (480, 118, 10)): bushes(x, 560 - y, s, r)
    if extra: extra(r)


def shrub(lo, hi, snow=False):
    def go(x, l, s, r):
        if r.random() < .3 and s > 13: S.pine(x, l - 6, s * 2.1, '#3c8068' if snow else lo, snow); return
        W.crown([(x + a * s * .5, S.y_of(l) + b * s * .5, s * .28, s * q) for a, b, q in ((-1, 0, .36), (0, .5, .46), (1, .1, .38), (.1, -.7, .34))], lo, hi, .12)
        if snow: B.blob([(x + a * s * .5, S.y_of(l) + b * s * .5, s * .5, s * q) for a, b, q in ((-1, 0, .27), (0, .5, .36), (1, .1, .29))], B.mat('#ffffff', .9), res=1.4)
    return go


def map_green():
    D.hour('#fff2d8', 2.5, '#eef4ff', .66, (.5, .5, -1)); fields([('#c4d474', '#d6e08a', 'rows'), ('#9ccc62', '#b4dc78', 'patches'), ('', '', 'plain'), ('#e4d488', '#efe2a2', 'rows'), ('#8cc460', '#a6d874', 'rows')], ('#86c058', '#a8d874'), ('#70b048', '#b4e080'), 3, bushes=shrub('#3f8f40', '#8fd05c'), extra=lambda r: [PL.bloom(x, S.y_of(l), 2, r.choice(['#ffffff', '#ffe066', '#ff9cc2']), 1.9) for x, l in ((r.uniform(0, 560), r.uniform(100, 450)) for _ in range(46)) if 24 < (x - 76) % 136 < 112])


def map_dry():
    D.hour('#ffe4bc', 2.4, '#fff0e0', .62, (.5, .5, -1)); fields([('#d8bc74', '#ecd698', 'rows'), ('#b2b868', '#c6cc80', 'patches'), ('', '', 'plain'), ('#cc9c64', '#e0b680', 'rows')], ('#acb060', '#cccc84'), ('#8e9848', '#dcdc94'), 5, '#b8aaa0', 700, shrub('#6e8434', '#b4bc58'))


def map_snow():
    D.hour('#f4f6ff', 2., '#dce8fc', .56, (.5, .5, -1)); fields([('#b8cce0', '#d8e6f2', 'rows'), ('#c4d6e8', '#e0ecf6', 'patches'), ('', '', 'plain')], ('#c2d4e6', '#dfeaf5'), ('#a8bccc', '#dce8f0'), 7, '#b4c0d0', 90, shrub('#4a8a74', '#9cc8b4', True))


def map_night():
    D.hour('#c4d4ff', 2.3, '#a4b8e8', .74, (.5, .5, -1)); fields([('#6c9a7c', '#80ae8c', 'rows'), ('#5f9074', '#74a486', 'patches'), ('', '', 'plain'), ('#8a9a78', '#9cac88', 'rows')], ('#568a70', '#74a884'), ('#4a7e66', '#88b896'), 9, '#8a94b0', 800, shrub('#2f6a58', '#6aa884'))


# ---------------------------------------------------------------- the long night (level 6): 762 x 286, the foot of the mountain at (236, 46 from below), its hole at 137 over it
def night():
    S.stage(sky=('#121838', '#b85a44', .86), ground=None); D.hour('#ffa87c', 1.8, '#8c8ac8', .62, (-.5, .8, -.7)); r = random.Random(2)
    D.star_field(70, 0, 762, 150, 284, 4, 4000); mountain(236, 46, 158, 137, 37, '#6e4a5c', '#38243a', lava=1, seed=3, ribs=8); D.glow(236, 3250, seen(150, 3250), '#ff7a2c', 9, 30); D.glow(200, 3200, seen(90, 3200), '#ff6a24', 4, 20)
    ridge(48, 34, '#4a3a5c', 3000, 3, 120, 1500, '#6e4c5c'); ridge(44, 20, '#3c5a54', 2400, 6, 80, 1500, '#54746a')
    W.ground(48, '#4a7a62', '#6aa47c', None, .008, wide=1500, wave=5)
    for x, h in ((20, 50), (52, 40), (330, 34), (352, 44), (560, 40), (590, 52), (624, 44), (700, 54), (736, 44)): S.pine(x, 42, h, '#2a5a54')
    for x, s in ((92, 26), (302, 22), (662, 26)): cottage(x, 42, s, '#c8a890', '#8a4a4c', .3, lit=1.3); D.glow(x, S.y_of(40), 8, '#ffb050', .02, 3)
    for x in (30, 150, 280, 450, 540, 690): W.boulder(x, r.uniform(8, 34), r.uniform(4, 9), '#5a5270', x)
    W.blades(1500, 0, 42, '#3a6854', '#6a9c78', (3, 7), 4, None, 0, 762)


def rain():
    """The third part: rain washes the ash away. 526 x 222; the foot at (130, 40 from below), its hole 96 over it."""
    S.stage(sky=('#2c3c5a', '#8aa6b4', .82), ground=None); D.hour('#d0e0f6', 1.9, '#b4c6e6', .68)
    mountain(130, 40, 110, 96, 25, '#66607c', '#443e58', lava=.35, seed=3, ribs=8); ridge(42, 26, '#5a7484', 3000, 3, 120, 1100); ridge(40, 16, '#5a8a74', 2400, 6, 80, 1100); W.ground(42, '#5a9864', '#82bc82', None, .008, wide=1100, wave=5)
    clouds([(40, 196, .5), (150, 188, .56), (270, 200, .62), (390, 190, .6), (500, 200, .56)], '#7e90ac', 3700, .1)
    for x, h in ((14, 48), (240, 36), (262, 44), (510, 50)): S.pine(x, 36, h, '#2f6a58')
    W.blades(1000, 0, 38, '#4a8458', '#84b880', (3, 7), 4, None, 0, 526)


def dawn():
    """The morning after: the sun is up, the mountain sleeps with a little smoke. 560 x 560; the ground from y 392 down."""
    S.stage(sky=('#7c9ee0', '#ffc88c', .74), ground=None); D.hour('#ffd49c', 2.9, '#f6e8f4', .66, (-.5, .8, -.62)); SK_sun(420, L(328), 40, '#ffd264', .95)
    mountain(112, L(396), 118, 96, 25, '#9a88ac', '#6c5c84', seed=3, ribs=8); ridge(L(396), 40, '#a4a4bc', 3000, 3, 120, 1100, '#d8c0b4'); ridge(L(398), 26, '#84b08c', 2400, 6, 80, 1100, '#c4d09c')
    clouds([(330, L(190), .4), (60, L(150), .42), (520, L(120), .5), (190, L(90), .36)], '#fff4ec', 3900, .2)
    floor(L(388), '#64a848', '#9cd260', lambda x, l: ('#e8d09a', .75 * (1 - step(.84, 1.02, math.hypot((x - 280) / 150, (l - 50) / 34) + .14 * nz(x, l * 3, .03)))))
    for x, h, s in ((20, 104, 2), (546, 96, 5), (164, 54, 6), (396, 50, 8)): oak(x, L(396) if h > 60 else L(392), h, '#3f8f3c', '#a4d85c', s)
    W.hedge(200, 226, L(394), 15, dots='#ff8ab8'); W.hedge(352, 372, L(394), 14, dots='#ffd23e')
    W.blades(2600, 0, 168, '#5aa03e', '#b0dc68', (4, 8), 3, lambda x, l: 0 if math.hypot((x - 280) / 160, (l - 50) / 38) < 1 else .55); scatter(daisy, 50, 4, 120, 5, lambda x, l: abs(x - 280) > 190 or l < 8)


def lawn():
    """The small pictures of the idea cards, 420 x 168: a calm meadow, bushes only at the edges."""
    D.hour('#fff2d8', 2.5, '#eef4ff', .68, (.5, .5, -1)); S.stage(sky=None, ground=None); W.ground(190, '#94c868', '#b0dc84', None, .01, wide=700, wave=3); go = shrub('#4a9a44', '#98d464'); r = random.Random(4); [go(x, l, s, r) for x, l, s in ((6, 150, 17), (412, 156, 18), (2, 10, 16), (418, 8, 17), (122, 164, 12), (300, 166, 12))]
    W.blades(500, 0, 168, '#84bc5a', '#bce490', (3, 5), 3, None, 0, 420); [PL.bloom(x, S.y_of(l), 1.6, c, 1.5) for x, l, c in ((26, 60, '#ffffff'), (18, 36, '#ffe066'), (404, 60, '#ff9cc2'), (398, 100, '#ffffff'), (30, 128, '#ff9cc2'))]


ALL = {**{'rescue_' + k: (globals()[k], 560, 560, 14) for k in ('calm', 'hill', 'shelter', 'roof', 'table', 'lake', 'road', 'tower', 'hut', 'dawn')}, **{'rescue_' + k: (globals()[k], 560, 560, 52) for k in ('map_green', 'map_dry', 'map_snow', 'map_night')}, 'rescue_night': (night, 762, 286, 14), 'rescue_rain': (rain, 526, 222, 14), 'rescue_lawn': (lawn, 420, 168, 52)}

if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): f, w, h, p = ALL[n]; bpy.app.handlers.render_init.clear(); S.scene(n, f, w, h, p, out=os.environ.get('OUT'), quality=int(os.environ.get('Q', '82')))
