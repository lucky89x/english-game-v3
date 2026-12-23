"""Helpers of the group "dreamland" (Dream Weaver, Fairy Games): painted skies, land between two lines, water, rooms, houses of three kinds.
Places are given in the units of the board: x from the left, `line` = height over the LOWER edge of the picture."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random
import b3d as B, scene as S, places as PL, desert_kit as D, wood_kit as W, harbour_kit as H, sky_kit as SK, nature as N
from mathutils import Vector, noise
PI, TAU = math.pi, 2 * math.pi
seen = D.seen
DAY = dict(sun=2.6, sky=.62, col='#fff0d6', world='#e6eeff')
NIGHT = dict(sun=1.15, sky=.42, col='#b9c4ff', world='#7a7ad8')
DUSK = dict(sun=1.9, sky=.46, col='#ffb48a', world='#a48ae8')
ROOM = dict(sun=2.2, sky=.62, col='#fff0d6', world='#f4ecff')


def sky(stops, sun=None, moon=None, stars=None, rainbow=None, aurora=False):
    """The painted sky for H.place. stops: [(y from the top, colour)]; rainbow: (x, y, r, width, how strong)."""
    def back(w, h):
        import numpy as np
        from PIL import Image
        k = 2; p = SK.paint_sky(w * k, h * k, k, stops, sun=sun, moon=moon, stars=stars, aurora=aurora)
        if rainbow:
            x, y, r, wd, a = rainbow; Y, X = np.mgrid[0:h * k, 0:w * k] / k; q = (np.hypot(X - x, Y - y) - (r - wd / 2)) / wd; cols = [SK.rgb(c) for c in ('#c9a2f4', '#a9b4fa', '#9fdcf6', '#b4ecb0', '#fff0a4', '#ffcc98', '#ff9fb0')]; t = np.clip(q, 0, 1) * (len(cols) - 1)
            c = np.dstack([np.interp(t, range(len(cols)), [v[i] for v in cols]) for i in range(3)]); m = a * np.clip(np.minimum(q, 1 - q) * 5, 0, 1); p = p + (c - p) * m[..., None]
        return Image.fromarray(p.clip(0, 255).astype('uint8')).convert('RGBA')
    return back


def shot(name, fn, w, h, pitch, back, light=DAY, **k): return H.place(name, fn, w, h, pitch, back, **light, **{'quality': 76, **k})


def clear(name, fn, w, h, pitch, light=DAY, quality=86):
    """The same camera and light, but the empty part stays clear (a road that lies on another picture)."""
    from PIL import Image
    keep = {}; conv = Image.Image.convert
    def hook(im, mode=None, *a, **q):
        if mode == 'RGB' and im.mode == 'RGBA': return im
        return conv(im, mode, *a, **q)
    Image.Image.convert = hook
    try: return H.place(name, fn, w, h, pitch, None, **light, quality=quality)
    finally: Image.Image.convert = conv


def strip(l0, l1, xs, col, col2=None, z=.6, n=60, m=12, rough=.9, seed=1, edge=None, size=.035, bump=.2):
    """Land between two lines; xs(line) gives its left and right end. Its colour changes softly from col to col2; edge: a colour at both sides."""
    vs, fs, cs = [], [], []; col2 = col2 or B.darker(col, .1)
    for j in range(n + 1):
        l = l0 + (l1 - l0) * j / n; a, b = xs(l); y = S.y_of(l)
        for i in range(m + 1):
            u = i / m; x = a + (b - a) * u; k = noise.noise(Vector((x * size, l * size * 2, seed * 3.7))) * .8 + .5; c = PL.blend(col, col2, max(0, min(1, k)))
            if edge: c = PL.blend(c, edge, max(0, 1 - min(u, 1 - u) * (b - a) / 7) * .8)
            vs.append((x, y, z)); cs.append(c[:3] + [0])
    for j in range(n):
        for i in range(m): a = j * (m + 1) + i; fs.append((a, a + 1, a + m + 2, a + m + 1))
    return PL.mesh(vs, fs, cs, PL.painted(rough, .3, bump, 5., 'strip', coat=0))


def water(l0, l1, deep='#4a9fd8', pale='#9ad8f0', x0=-20, x1=580, z=-3, lights=30, seed=1, foam=None):
    """Water between two lines with short light waves. foam: the colour of the near edge."""
    r = random.Random(seed); y0, y1 = S.y_of(l0), S.y_of(l1); vs, fs, cs = [], [], []; nx, ny = 90, 60
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, l = x0 + (x1 - x0) * i / nx, l0 + (l1 - l0) * j / ny; k = noise.noise(Vector((x * .012, l * .09, seed))) * .5 + .28 + .45 * j / ny; vs.append((x, S.y_of(l), z + noise.noise(Vector((x * .05, l * .3, 2.))) * .5)); cs.append(PL.blend(deep, pale, max(0, min(1, k)))[:3] + [0])
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    PL.mesh(vs, fs, cs, PL.painted(.35, .2, .1, 5., 'water', coat=0)); m = B.mat(B.lighter(pale, .55), .5)
    for i in range(lights): x, l = r.uniform(x0, x1), r.uniform(l0 + 2, l1 - 1); s = .5 + (l1 - l) / (l1 - l0) * .8; B.ball(x, S.y_of(l), z + .5, 8 * s * r.uniform(.6, 1.4), m, 1, .16 / math.sin(math.radians(S.T['pitch'])) * .3, .06)


def lay(pts, m, z=.5, t=1.):
    """A flat thing that lies on the ground: its outline in board units [(x, line), …]."""
    n = len(pts); P = [(x, S.y_of(l)) for x, l in pts]; a = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)); P = P if a > 0 else P[::-1]
    me = bpy.data.meshes.new('lay'); me.from_pydata([(x, y, z) for x, y in P] + [(x, y, z + t) for x, y in P], [], [tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]); me.update(); return B._add(me, m, False)


def oval(x, line, a, b, m, z=0., h=1., bevel=.4):
    """A round plate on the ground; a, b: half its width and half its height in the picture."""
    p = math.sin(math.radians(S.T['pitch'])); o = B.lathe([(0, 0), (1, 0), (1, h), (.985, h + bevel), (0, h + bevel)], m, x, S.y_of(line), z, curve=False, n=96); o.scale = (a, b / p, 1); return o


def pearls(pts, r=6, cols=('#fff6fb', '#e2cdf6', '#ffd9ea'), z=0):
    """Round smooth stones along a way: pts [(x, line, size)]."""
    for i, (x, l, s) in enumerate(pts): B.ball(x, S.y_of(l), z + r * s * .22, r * s, B.mat(cols[i % len(cols)], .4, coat=.5), 1, .8, .62)


def flower(x, line, h, col, seed=0, leaf='#4f9c40'):
    """A big flower that one sees from the front."""
    y, z = S.y_of(line), S.up(h); r = h * .26; B.tube([(x - h * .05, y, 0), (x + h * .04, y, z * .5), (x, y - 1, z)], h * .03, B.mat(leaf, .7)); [B.ball(x + k * h * .14, y - 1, z * .32, h * .15, B.mat(leaf, .65), 1, .35, .42, (0, -k * .6, 0)) for k in (-1, 1)]
    for i in range(6): a = i * TAU / 6 + seed; B.ball(x + math.cos(a) * r * .62, y - 2, z + math.sin(a) * r * .62, r * .5, B.mat(col, .5, coat=.2), 1, .45, 1)
    B.ball(x, y - 3.4, z, r * .38, B.mat('#ffd24a', .5), 1, .6, 1)


PINK = ('#d85e94', '#ffc0dc')
def blossom(x, line, h, seed=1, lo=PINK[0], hi=PINK[1], w=None, petals=0):
    """A round blossom tree; petals: how many lie on the grass below."""
    W.oak(x, line, h, w, lo, hi, '#a87a64', '#7a5148', seed=seed, wide=1.12); r = random.Random(seed)
    for i in range(petals): a = r.uniform(0, TAU); q = r.uniform(.12, .42) * h; B.ball(x + math.cos(a) * q, S.y_of(line + math.sin(a) * q * .32), 1, 1.7, B.mat('#ffc4de', .6), 1, 1, .3)


def cloud(x, z, s=1., far=700, col='#ffffff', glow=.12, seed=None):
    """A soft cloud in the sky, 46 * s wide."""
    r = random.Random(seed if seed is not None else round(x * 7 + z)); zz = seen(x, 0, z, far); b = [(-20, 0, 8), (-9, 5, 11), (5, 8, 13), (17, 2, 10), (26, -2, 6.5), (0, -3, 10), (-28, -3, 6)]
    B.blob([(x + (a + r.uniform(-2, 2)) * s, far + r.uniform(-4, 4) * s, zz + b_ * s, q * s * r.uniform(.9, 1.1)) for a, b_, q in b], B.mat(col, .95, glow=glow), res=max(1., 1.6 * s), stiff=2)


def bank(x0, x1, line, r, col, rows=2, seed=1, glow=.1, y=None):
    """A bank of clouds on which one can stand: balls melted together, group after group."""
    q = random.Random(seed); m = B.mat(col, .95, glow=glow); st = r * 1.15
    for k in range(rows):
        l = line - k * r * .9; n = int((x1 - x0) / st) + 1
        for g in range(0, n, 5): B.blob([(x0 + (g + i + (k % 2) * .5) * st + q.uniform(-.2, .2) * r, S.y_of(l) + q.uniform(-.3, .3) * r, q.uniform(-.25, .2) * r, r * q.uniform(.8, 1.15)) for i in range(min(6, n - g))], m, res=max(1.4, r * .13), stiff=2)


def fairy_castle(x, line, h, far=0, z=None, wall='#f3ebff', roof='#8f62d0', glow=.4):
    """The castle of the fairies, h units high in the picture."""
    s = S.up(h) / 96; B.group(lambda: SK.castle(wall, roof, '#ffe08a', glow, '#ffffff', .12), x, S.y_of(line) if not far else far, 0 if not far else seen(x, 0, line, far), s)


def room(wall, wall2, floor, line, stripes=24, skirt='#ffffff', planks=8, w=None, dado=None, Y=60):
    """A room: a wall with soft stripes, a skirting board, a floor of planks up to the line. Returns the y of the wall."""
    w = w or S.T['w']; y = S.y_of(line); m = B.mat(wall, .9, stripes=(wall2, 1 / stripes, 'X')) if stripes else B.mat(wall, .9, bump=.1); B.box(w / 2, y + 5, 400, w + 200, 10, 900, m, 0); B.box(w / 2, y - 1.4, 5, w + 200, 4, 10, B.mat(skirt, .55, coat=.2), 1.4)
    if dado: h, c = dado; B.box(w / 2, y - .8, S.up(h) / 2, w + 200, 3, S.up(h), B.mat(c, .7, coat=.1), .4); B.box(w / 2, y - 2, S.up(h), w + 200, 6, 5, B.mat(skirt, .5, coat=.2), 1.6); n = int(w / 34) + 3; [B.box(-20 + i * 34, y - 2.6, S.up(h) * .54, 26, 1.6, S.up(h) * .62, B.mat(B.darker(c, .06), .7), .8) for i in range(n)]
    d = y + 60; k = B.mat(floor, .55, coat=.2, bump=.12, bump_size=3); B.box(w / 2, y / 2 - 60, -6, w + 200, y + 130, 6, B.mat(B.darker(floor, .3), .9), 0); n = planks; pw = (w + 40) / n; r = random.Random(5)
    for i in range(n): B.box(-20 + (i + .5) * pw, y / 2 - 60, -1.5, pw - .9, y + 128, 3, B.mat(B.mix(floor, '#ffffff' if i % 2 else '#5a3020', r.uniform(.01, .09)), .55, coat=.25, bump=.12, bump_size=3), .8)
    return y


def hump(x, y, z, r, c, k=.8): return B.flat([(math.cos(PI * i / 20) * r, math.sin(PI * i / 20) * r * k) for i in range(21)], 1.2, B.mat(c, .9, glow=.15), y=y, x=x, z=z, bevel=.2)      # a round hill that stands on a line


def window(x, z0, w, h, y, frame='#fff6e8', night=False, sill=True, moon=None):
    """A window on the wall; x: its middle, z0: its lower edge (both as seen). The glass shows a small sky."""
    p = math.radians(S.T['pitch']); zz = lambda v, yy=y: (v - yy * math.sin(p)) / math.cos(p); a, b = zz(z0), zz(z0 + h); f = B.mat(frame, .5, coat=.3); g = B.mat('#23266a' if night else '#9fdcff', .3, glow=.5 if night else .55, coat=.2)
    B.box(x, y - 1, (a + b) / 2, w, 2, b - a, g, 0); r = random.Random(3)
    if night:
        for i in range(12): B.ball(x + r.uniform(-.45, .45) * w, y - 2.2, a + (b - a) * r.uniform(.12, .95), .9, B.mat('#fff4c8', .5, glow=2.))
        if moon: B.ball(x + moon[0] * w, y - 2, a + (b - a) * moon[1], moon[2], B.mat('#fff0b8', .5, glow=1.2), 1, .2, 1)
    else: B.blob([(x - w * .1, y - 2, a + (b - a) * .66, w * .1), (x + w * .04, y - 2, a + (b - a) * .7, w * .13), (x + w * .17, y - 2, a + (b - a) * .66, w * .09)], B.mat('#ffffff', .9, glow=.5), res=1); hump(x - w * .22, y - 1.5, a, w * .26, '#8ed070'); hump(x + w * .2, y - 1.8, a, w * .28, '#a6de84')
    for k in (-1, 1): B.box(x + k * w / 2, y - 3, (a + b) / 2, 5, 8, b - a + 5, f, 1.4)
    B.box(x, y - 3, b, w + 5, 8, 5, f, 1.4); B.box(x, y - 3, (a + b) / 2, 2.6, 5, b - a, f, .8); B.box(x, y - 3, (a + b) / 2, w, 5, 2.6, f, .8)
    if sill: B.box(x, y - 6, a - 1, w + 13, 15, 5, f, 1.6)


def curtains(x, z0, w, h, y, col, side=.3):
    p = math.radians(S.T['pitch']); zz = lambda v: (v - y * math.sin(p)) / math.cos(p); a, b = zz(z0), zz(z0 + h); m, r = B.mat(col, .8), B.mat('#c98f52', .5, coat=.3); B.cyl(x, y - 9, b + 6, 1.6, w * 1.5, r, rot=(0, PI / 2, 0)); [B.ball(x + k * w * .76, y - 9, b + 6, 3, B.mat('#f3c34c', .3, metal=.4)) for k in (-1, 1)]
    for k in (-1, 1):
        for i in range(4): u = i / 3; X = x + k * (w * .7 - u * w * side); B.tube([(X, y - 9 + (i % 2) * 2, b + 4), (X + k * u * w * .04, y - 9 + (i % 2) * 2, (a + b) / 2 + 3), (x + k * w * (.66 - u * .1), y - 9, a + (b - a) * .3), (X + k * u * 2, y - 9 + (i % 2) * 2, a - 6)], [w * .058, w * .056, w * .035, w * .062], m, smooth=False)
        B.box(x + k * w * .6, y - 13, a + (b - a) * .3, w * .24, 3, 4, B.mat('#ffd35a', .5), 1.2)


def picture(x, z, w, h, y, paint, frame='#d9a441'):
    """A framed picture on the wall; paint(x, y, z, w, h) puts flat things on it."""
    p = math.radians(S.T['pitch']); zz = (z - y * math.sin(p)) / math.cos(p); B.box(x, y - 2, zz, w + 8, 5, h + 8, B.mat(frame, .4, coat=.4), 1.6); B.box(x, y - 4.4, zz, w, 1.6, h, B.mat('#cfe8fa', .8), .2); paint(x, y - 5.4, zz, w, h)


def run(ALL, names):
    for n in names or ALL:
        try: ALL[n]()
        except Exception as e:
            import traceback; traceback.print_exc(); print(n, 'FAILED', e, flush=True)
