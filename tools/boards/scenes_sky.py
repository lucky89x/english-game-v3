"""Backgrounds of Snow Slide (slide_*) and Balloon Ride (balloon_*).   tools/boards/blend.sh tools/boards/scenes_sky.py [name,…]   (preview: SAMPLES=10 PX=1 OUT=<folder>)"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, random
import numpy as np
import b3d as B, scene as S, sky_kit as Q
from sky_kit import rgb, noise, smooth, mixc, near, curve, put, behind, at
PI = math.pi

# ---------------------------------------------------------------- Snow Slide: the crest is seen at 206 from the top, the run is 336 wide there and 512 at the lower edge
HOURS = {
    'day': dict(sky=dict(stops=[(0, '#4f9fe0'), (110, '#a4d6f4'), (206, '#fdf0dc')], sun=(470, 126, 19, '#ffe27a')), light=('#fff0d4', 2.42, '#c9deff', .66, (.8, .75, -.82)), snow='#f3f7fb', side='#dce9f5', rock='#8fa3c4', dark='#7488ad', cap='#f5f9fd', wood='#3a7f66', line='#a9cdea', lit=0, cloud='#ffffff'),
    'dusk': dict(sky=dict(stops=[(0, '#4c6cc0'), (70, '#8f86cf'), (118, '#f2a59c'), (158, '#ffc983'), (206, '#ffe6b0')], sun=(404, 132, 23, '#fff0b0')), light=('#ffcf9a', 2.7, '#c3cdfa', .74, (-.95, .6, -.62)), snow='#fdf7f0', side='#dfdcf4', rock='#9a88b4', dark='#7d6c9e', cap='#fbeef0', wood='#4a7a70', line='#b9b4e0', lit=.9, cloud='#ffe6d8'),
    'grey': dict(sky=dict(stops=[(0, '#6fa3c9'), (120, '#c3d8e6'), (206, '#eef3f4')], sun=(96, 124, 15, '#fff3cf')), light=('#f2f3f4', 1.35, '#c8d8ea', .92, (.5, .7, -1)), snow='#edf3f8', side='#d5e2ee', rock='#8a9bb2', dark='#74869f', cap='#f0f5f9', wood='#41776c', line='#a3c3dd', lit=.8, cloud='#e6edf3'),
    'night': dict(sky=dict(stops=[(0, '#0b1338'), (120, '#26306e'), (206, '#56599c')], moon=(486, 128, 17, '#ffeec0'), stars=(110, 200, 4), aurora=True), light=('#d5dcfa', 1.5, '#98a2d0', .5, (-.7, .75, -.8)), snow='#bac5ee', side='#a0addc', rock='#5f6ea8', dark='#4d5a94', cap='#c3d0f2', wood='#2a5668', line='#8c9ce0', lit=2.6, cloud=None),
}
def pylon(): m = B.mat('#55617e', .6); B.cyl(0, 0, 50, 3.6, 100, m, r2=2.4); B.box(0, 0, 98, 34, 5, 5, m, 1.5); [B.cyl(k * 13, -2, 94, 3.4, 4, B.mat('#46536e', .5), rot=(PI / 2, 0, 0)) for k in (-1, 1)]

def slope(o):
    Q.view(560, 560, pitch=30); Q.V['sky'] = o['sky']; Q.light(*o['light']); r = random.Random(7); s = math.sin(Q.V['a']); snow, side, line = rgb(o['snow']), rgb(o['side']), rgb(o['line'])
    half = lambda Y: 168 + 88 * (354 - Y * s) / 358
    def hf(X, Y):
        u = np.abs(X - 280) - half(Y); q = np.clip((354 - Y * s) / 354, 0, 1); out = smooth(0, 26, u); rib = np.cos((X - 280) / half(Y) * PI * 30) * .28 * smooth(8, -6, u)
        return rib + smooth(0, 14, u) * (5 + 6 * q) + out * (noise(X / 46, Y / 60, 2) * 9 + noise(X / 19, Y / 30, 3) * 3.4) * (.45 + .55 * q) + smooth(20, 110, u) * 14 - smooth(338, 356, Y * s) * 9 * smooth(-60, 60, u)
    def cf(X, Y, Z):
        u = np.abs(X - 280) - half(Y); C = mixc(np.broadcast_to(snow, X.shape + (3,)), side, smooth(-3, 9, u)); lane = np.abs(np.abs(X - 280) - (50 + 29 * (354 - Y * s) / 354)); C = mixc(C, line, smooth(2.6, 1.2, lane) * .85); C = mixc(C, line, smooth(7, 2, np.abs(u + 1)) * .55); return C
    Q.land(hf, cf, 206, 590, 1.5, 40, m=Q.painted(.95, bump=.12, bump_size=9))
    # the valley: a snowy slope with wood, a village, mountains
    f0 = 354 / s; wood = [B.mix(o['wood'], c, .3) for c in ('#1c4a4a', '#5a9a7a', '#2f6a6a')]
    Q.mountains([(-6, 84, 90), (74, 104, 96), (168, 74, 80), (252, 98, 92), (352, 112, 104), (446, 76, 84), (540, 98, 96)], f0 + 520, 212, o['rock'], o['cap'], o['dark'], .36, seed=3)
    Q.mountains([(20, 46, 70), (120, 58, 80), (214, 44, 74), (306, 60, 84), (410, 50, 78), (500, 62, 84), (580, 48, 70)], f0 + 330, 214, B.mix(o['rock'], o['dark'], .6), o['cap'], B.mix(o['dark'], o['wood'], .3), .34, seed=8, deep=60)
    for x, w, h in ((60, 300, 26), (300, 360, 18), (510, 280, 28)): e = B.ball(0, 0, 0, 1, B.mat(o['side'], .95, bump=.2)); a = Q.V['a']; far = f0 + 130; e.location = (x, far, (346 - far * s) / math.cos(a)); e.scale = (w / 2, 50, h)
    for row, (py, n, h, far) in enumerate(((190, 44, 21, f0 + 96), (199, 40, 25, f0 + 60), (212, 36, 29, f0 + 22))):
        for i in range(n):
            x = (i + .5) * 600 / n - 20 + r.uniform(-6, 6); k = abs(x - 280) / 280
            if row and 176 < x < 262 or (row == 2 and 262 < x < 392) or r.random() < .12: continue
            behind(Q.pine, x, py + r.uniform(-2, 3) - (4 * k if row < 2 else 0), h * r.uniform(.8, 1.3), far + r.uniform(-9, 9), leaf=wood[i % 3], snow=(i + row) % 3 > 0)
    wall = ('#c8915c', '#b87c4c', '#dba870')
    for i, (x, py, h) in enumerate(((186, 205, 17), (204, 207, 19), (243, 206, 18), (258, 208, 16), (286, 209, 18), (352, 209, 19), (372, 207, 16))): behind(Q.house, x, py, h, f0 + 30 - i % 2 * 8, turn=(.3, -.25, .15)[i % 3], wall=wall[i % 3], snow=True, lit=o['lit'], wood=True)
    behind(Q.church, 226, 206, 33, f0 + 34, turn=.12, wall='#efc07c', roof='#b8543c', lit=o['lit'])
    for x in (44, 516): behind(pylon, x, 206, 206 - (150 + (x + 10) * 36 / 580) + 1, f0 + 50)
    if o['cloud']:
        for i, (x, py, h) in enumerate(((60, 124, 34), (372, 112, 28), (226, 100, 20), (548, 100, 22))): behind(Q.cloud, x, py, h, f0 + 1500, col=o['cloud'], seed=i, glow=.3)

def lift():
    """The picture on the card between two runs (396 x 156): the slope climbs to the right, the line of the lift goes from (0, 86) to (396, -18)."""
    o = HOURS['day']; Q.view(396, 156, pitch=14); Q.V['sky'] = dict(stops=[(0, '#5fb0ea'), (90, '#b8e2f8'), (156, '#fff2de')]); Q.light(*o['light'])
    top = lambda x: np.interp(x, [-40, 0, 120, 260, 396, 440], [20, 22, 40, 72, 98, 106])
    Q.mountains([(30, 84, 80), (120, 108, 96), (228, 118, 100), (340, 96, 90)], 900, 150, o['rock'], o['cap'], o['dark'], .42, seed=5)
    a = Q.V['a']
    X, Y = np.meshgrid(np.arange(-30, 430, 2.), np.arange(-440, 330, 2.)); Z = top(X) - np.maximum(Y, 0) * .12 + noise(X / 44, Y / 60, 2) * 4 - 22; Q.V['hf'] = None; Q.net(X, Y, Z, mixc(np.broadcast_to(rgb(o['snow']), X.shape + (3,)), rgb(o['side']), smooth(-.3, .8, noise(X / 50, Y / 80, 4))), Q.painted(.95, bump=.12))
    z = lambda x, y: float(top(x) - y * .12 + noise(np.array([x / 44]), np.array([y / 60]), 2)[0] * 4 - 22)
    for x, y, h, i in ((22, 150, 50, 0), (52, 190, 40, 1), (96, 230, 36, 2), (178, 260, 40, 0), (236, 210, 58, 1), (262, 250, 44, 2), (344, 240, 46, 0), (376, 150, 66, 1)): B.group(lambda: Q.pine(('#3a7f66', '#2f6f62', '#4a8a70')[i], i < 2), x, y, z(x, y) - 1, h / 100)
    B.group(lambda: Q.house('#c8915c', snow=True, wood=True, lit=.7), 140, 170, z(140, 170) - 1, .36, rot=(0, 0, .3))
    for x in (70, 320): h = (156 - (86 - x * .263) - 120 * math.sin(a)) / math.cos(a) - z(x, 120); B.group(pylon, x, 120, z(x, 120), (h / 100,) * 3)

def slide_map():
    """The ground of the level map: a wide snow field; the way of the levels goes over it between 200 and 330, a card covers what is below 350."""
    o = HOURS['day']; Q.view(560, 560, pitch=30); Q.V['sky'] = o['sky'] | dict(stops=[(0, '#4f9fe0'), (90, '#a4d6f4'), (180, '#fdf0dc')], sun=(486, 112, 19, '#ffe27a')); Q.light('#fff0d4', 2.3, '#bcd6ff', .62, (.85, .75, -.8)); s = .5; snow, side = rgb('#f1f6fc'), rgb('#dfeaf7')
    hf = lambda X, Y: noise(X / 150, Y / 130, 2) * 15 + noise(X / 60, Y / 70, 3) * 1.6 - smooth(366, 384, Y * s) * 10
    def cf(X, Y, Z):
        C = mixc(np.broadcast_to(snow, X.shape + (3,)), side, smooth(-.3, .9, noise(X / 80, Y / 90, 5)))
        for q in (-3, 3): C = mixc(C, rgb('#b9d4ec'), smooth(1.7, .5, np.abs(near(X, Y, curve([(120, 770), (230, 690), (180, 600), (330, 540), (560, 520), (620, 470)])) + q)) * .7)
        return C
    Q.land(hf, cf, 178, 590, 1.6, 40, m=Q.painted(.95, bump=.12, bump_size=9)); f0 = 382 / s
    Q.mountains([(-6, 74, 90), (74, 98, 96), (168, 70, 80), (252, 88, 92), (352, 104, 104), (446, 72, 84), (540, 92, 96)], f0 + 420, 184, o['rock'], o['cap'], o['dark'], .36, seed=3)
    Q.mountains([(20, 40, 70), (120, 50, 80), (214, 40, 74), (306, 52, 84), (410, 44, 78), (500, 54, 84), (580, 40, 70)], f0 + 260, 186, B.mix(o['rock'], o['dark'], .6), o['cap'], '#6f86a4', .34, seed=8, deep=60); r = random.Random(5)
    for row, (py, n, h) in enumerate(((174, 46, 17), (181, 40, 21))):
        for i in range(n):
            if r.random() > .16: behind(Q.pine, (i + .5) * 600 / n - 20 + r.uniform(-6, 6), py + r.uniform(-1, 3), h * r.uniform(.8, 1.3), f0 + 50 - row * 30, leaf=('#3a7f66', '#2f6f62', '#4a8a70')[i % 3], snow=(i + row) % 3 > 0)
    for i, (x, py, h) in enumerate(((28, 208, 88), (66, 196, 60), (96, 190, 40), (534, 210, 92), (496, 196, 60), (462, 190, 42), (332, 342, 60), (536, 344, 76), (8, 344, 70), (300, 196, 34), (46, 246, 70), (516, 250, 74), (262, 200, 30), (558, 300, 84), (-4, 300, 86))): put(Q.pine, x, py, h, leaf=('#3a7f66', '#2f6f62', '#4a8a70')[i % 3])
    for i, (x, py, h, t) in enumerate(((150, 194, 36, .3), (194, 200, 40, -.2), (392, 196, 38, .2), (424, 204, 34, -.3))): put(Q.house, x, py, h, t, wall=('#c8915c', '#b87c4c', '#dba870')[i % 3], snow=True, lit=.7, wood=True)
    put(Q.church, 236, 196, 56, .1, wall='#f2cd90', roof='#c0583f', lit=.7)
    x, y, z, _ = at(152, 340); m = B.mat('#f6fafd', .95, bump=.2); B.ball(x, y, z + 11, 15, m); B.ball(x, y, z + 30, 10.5, m); B.ball(x, y, z + 45, 8, m); B.tube([(x, y - 8, z + 44), (x + 1, y - 15, z + 43)], 1.6, B.mat('#f08a2c', .6), .3); B.ring(x, y, z + 38, 7.4, 2, B.mat('#d8443a', .8)); B.cyl(x, y, z + 52, 8.6, 1.6, B.mat('#3a3f56', .6)); B.cyl(x, y, z + 57, 5.8, 9, B.mat('#3a3f56', .6))
    for k in (-1, 1): B.ball(x + k * 2.8, y - 7.4, z + 47, 1.1, B.mat('#2a2430', .3)); B.tube([(x + k * 9, y, z + 32), (x + k * 19, y - 1, z + 40)], .9, B.mat('#7a5230', .8))
    for i, (x, py, h) in enumerate(((58, 112, 20), (366, 100, 17), (232, 92, 13))): behind(Q.cloud, x, py, h, f0 + 1500, seed=i, glow=.3)

# ---------------------------------------------------------------- Balloon Ride: layers that move. The upper part of the land is clear, the sky is drawn by the game
CROPS = [rgb(c) for c in ('#8fcb5c', '#eccb5e', '#74b84e', '#c9dc6e', '#e8b355', '#a4d468', '#b99ad6', '#7fc257')]
def patches(X, Y, size=62, seed=1, crops=CROPS):
    """Fields like a quilt: (colour, height, how near the hedge)."""
    x, y = X / size + noise(X / 150, Y / 150, seed) * .7, Y / size * .8 + noise(X / 130, Y / 130, seed + 1) * .7; y0 = np.floor(y); x = x + y0 * .43; x0 = np.floor(x); u, v = x - x0, y - y0; kind = ((np.sin(x0 * 12.9 + y0 * 78.2 + seed) * 43758.5) % 1 * len(crops)).astype(int) % len(crops)
    edge = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)); turn = (x0 + y0) % 2; q = np.where(turn > 0, u, v) * 9 % 1; row = np.abs(q - .5) * 2; plain = kind % 4 == 0; row = np.where(plain, .5, row)
    C = np.array(crops)[kind]; C = C * (1.05 - .17 * row[..., None]); return C, (1 - row) * 1.6, edge

def fields():
    """Level 1 (and the first stage of level 4): a quilt of fields, a river, a village, woods. 560 x 250, the land begins at about 40."""
    Q.view(560, 250, horizon=-60, f=560); Q.light('#fff0d2', 2.5, '#dfeeff', .62, (.7, .6, -.95)); P = lambda px, py: tuple(float(v) for v in Q.ground(px, py))
    river = curve([P(330, 34), P(318, 56), P(372, 74), P(352, 98), P(300, 118), P(338, 146), P(420, 168), P(436, 200), P(470, 262)]); road = curve([P(-60, 120), P(60, 112), P(150, 122), P(238, 104), P(300, 96), P(420, 96), P(520, 116), P(640, 106)])
    lake = P(196, 74); wd = lambda Y: 15 - 0 * Y; pond = lambda X, Y: np.hypot((X - lake[0]) / 44, (Y - lake[1]) / 60) + noise(X / 26, Y / 30, 6) * .14
    hf = lambda X, Y: noise(X / 210, Y / 190, 4) * 15 * smooth(14, 80, near(X, Y, river)) * smooth(1, 2.2, pond(X, Y)) + smooth(520, 820, Y) * (24 + 22 * noise(X / 120, Y / 400, 9)) - 5 * smooth(17, 10, near(X, Y, river)) - 5 * smooth(1.1, .95, pond(X, Y))
    def hh(X, Y): C, h, e = patches(X, Y); return hf(X, Y) + h * smooth(24, 34, near(X, Y, river)) + 5 * smooth(.055, .02, e) * smooth(26, 40, near(X, Y, river)) * smooth(1.1, 1.3, pond(X, Y))
    def cf(X, Y, Z):
        C, h, e = patches(X, Y); d, w = near(X, Y, river), pond(X, Y); C = mixc(C, rgb('#4f9a45') * (1 + .12 * noise(X / 6, Y / 6, 2))[..., None], smooth(.07, .035, e)); C = mixc(C, rgb('#e9d3a0'), smooth(7, 4.6, near(X, Y, road))); C = mixc(C, rgb('#7cc25a'), smooth(34, 26, d)); C = mixc(C, rgb('#7cc25a'), smooth(1.35, 1.25, w)); C = mixc(C, rgb('#f0dfae'), np.maximum(smooth(20, 17, d), smooth(1.12, 1.06, w))); C = mixc(C, rgb('#4fb4e2'), np.maximum(smooth(16, 13.5, d), smooth(1.03, .97, w))); return mixc(C, rgb('#8fc4d8'), smooth(450, 900, Y) * .55)
    Q.land(hh, cf, 26, 300, 1.3, 40, wet=lambda X, Y: (near(X, Y, river) < 14.5) | (pond(X, Y) < 1)); Q.V['hf'] = hf; r = random.Random(3); G = ('#4f9f48', '#5db350', '#3f8a4a', '#74bf56')
    roofs = ('#d9583c', '#4a86b8', '#e0803c', '#c8483c', '#6a5aa8')
    for i, (x, py, h, t) in enumerate(((58, 122, 38, .3), (92, 112, 34, -.2), (94, 144, 42, .15), (136, 136, 40, -.35), (170, 112, 32, .2), (28, 108, 31, -.1), (452, 108, 34, .25), (486, 122, 37, -.25), (526, 104, 32, .1), (506, 144, 42, .3), (258, 88, 26, .2))): put(Q.house, x, py, h, t, roof=roofs[i % 5], wall=('#fdf0d6', '#f6dcb0', '#ffffff')[i % 3])
    put(Q.church, 128, 108, 58, .15); m = B.mat('#e8c25a', .9, bump=.8, bump_size=22)
    for x, py in ((222, 168), (240, 176), (212, 182), (520, 182), (540, 176)): X, Y, Z, k = at(x, py); B.cyl(X, Y, Z + 5, 6, 9, m, rot=(0, PI / 2, .4), bevel=1.5)
    def bridge():
        st = B.mat('#d8c8b0', .85, bump=.3); B.flat([(-50, 0), (-50, 20), (-26, 30), (0, 33), (26, 30), (50, 20), (50, 0), (24, 0), (17, 13), (0, 19), (-17, 13), (-24, 0)], 34, st, bevel=2)
    put(bridge, 306, 99, 44)
    for x, py, n, w in ((24, 84, 7, 40), (430, 76, 8, 46), (548, 84, 6, 34), (276, 60, 7, 50), (100, 60, 8, 60), (210, 144, 4, 26), (384, 124, 4, 24), (24, 168, 4, 30), (556, 168, 4, 26), (470, 62, 7, 50)):
        for i in range(n): X = x + r.uniform(-w, w) * .5; Y = py + r.uniform(-6, 6); put(Q.tree, X, Y, (15 + (Y - 30) * .15) * r.uniform(.85, 1.25), leaf=G[r.randrange(4)], seed=i)
    for i in range(11): put(Q.bush, i * 58 - 14 + r.uniform(-8, 8), 238 + r.uniform(-3, 8), 56, leaf=G[i % 4], dots=('#ffffff', '#f6c445', '#ec7a8c')[i % 3] if i % 2 else None)
    for x, py, c in ((262, 126, 'w'), (276, 131, 'b'), (250, 134, 'w'), (180, 150, 'b')):
        X, Y, Z, k = at(x, py); w = B.mat('#fffaf2' if c == 'w' else '#8a5a3c', .8); B.ball(X, Y, Z + 5, 4.4, w, 1.5, 1, 1); B.ball(X - 7, Y, Z + 7, 2.8, w); [B.cyl(X + a * 3.4, Y, Z + 1.4, .9, 3, w) for a in (-1, 1)]

ISLE = [rgb(c) for c in ('#f4dfa6', '#86c45c', '#5fa84c')]
def isles(list_, deep, mid, shallow, foam='#ffffff', far='#cfe6f0', fog=(500, 1100)):
    """A sea with islands [(px, py, half width, depth, height, seed)]. Gives (hf, cf, wet)."""
    L = [(*[float(v) for v in Q.ground(px, py)], w, d, h, sd) for px, py, w, d, h, sd in list_]
    def both(X, Y):
        d, H = np.full(X.shape, 9.), np.zeros(X.shape)
        for x, y, w, e, h, sd in L: q = np.hypot((X - x) / w, (Y - y) / e) + noise(X / w * 2.2, Y / e * 2.2, sd) * .16; H = np.where(q < d, h, H); d = np.minimum(d, q)
        return d, H
    wave = lambda X, Y: noise(X / 13 + noise(X / 40, Y / 40, 3), Y / 9, 7) * .8 + noise(X / 34, Y / 20, 8) * 1.1
    def hf(X, Y): d, H = both(X, Y); return np.where(d < 1.02, smooth(1.02, .1, d) ** .8 * H * (1 + .25 * noise(X / 22, Y / 22, 5)) + 1.5, wave(X, Y) * .9)
    def cf(X, Y, Z):
        d, H = both(X, Y); C = mixc(rgb(mid), rgb(deep), smooth(-.5, .7, noise(X / 120, Y / 60, 11))); C = mixc(C, rgb(shallow), smooth(1.75, 1.05, d) * .9); C = mixc(C, rgb('#ffffff'), smooth(.55, .95, noise(X / 24, Y / 5.5, 13)) * .45 * smooth(1.1, 1.4, d)); C = mixc(C, rgb(foam), smooth(1.13, 1.08, d + noise(X / 9, Y / 9, 4) * .03) * .9)
        s = mixc(ISLE[0], ISLE[1], smooth(.86, .8, d)); s = mixc(s, ISLE[2], smooth(-.1, .5, noise(X / 26, Y / 26, 6)) * smooth(.8, .7, d)); C = np.where((d < 1.04)[..., None], s, C); return mixc(C, rgb(far), smooth(*fog, Y) * .75)
    return hf, cf, lambda X, Y: both(X, Y)[0] > 1.05

def boat(hull='#e0583e', sail='#fffaf0', stripe=None):
    m = B.mat(hull, .4, coat=.5); B.blob([(-26, 0, 9, 10), (-10, 0, 8, 12), (8, 0, 8, 12), (24, 0, 10, 9), (34, 0, 13, 5)], m, res=2.4); B.box(0, 0, 15, 58, 20, 4, B.mat('#c98f52', .6), 2); B.cyl(0, 0, 56, 1.8, 84, B.mat('#8a5a34', .6)); s = B.mat(sail, .85)
    B.flat([(3, 22), (3, 96), (36, 26)], 3, s, bevel=1.2, y=1); B.flat([(-3, 26), (-3, 84), (-25, 28)], 3, B.mat(stripe or sail, .85), bevel=1.2, y=-1); B.flat([(1, 97), (1, 107), (17, 102)], 2, B.mat('#f2b632', .7), bevel=.6)
def lighthouse(lit=1.):
    w, r = B.mat('#fff8ea', .5, coat=.3), B.mat('#e0482f', .5, coat=.3); B.cyl(0, 0, 2, 26, 8, B.mat('#b9a58c', .9, bump=.4), bevel=2)
    for i in range(5): a, b = 17 - i * 1.7, 17 - (i + 1) * 1.7; B.cyl(0, 0, 13 + i * 13, a, 13.2, r if i % 2 else w, r2=b, bevel=0)
    B.cyl(0, 0, 73, 13, 3.4, B.mat('#5a4a44', .6), bevel=1); B.cyl(0, 0, 80.5, 7, 12, B.mat('#ffe08a', .3, glow=lit)); B.cyl(0, 0, 91, 10.5, 11, r, r2=.8, bevel=.6); B.ball(0, 0, 97, 2, B.mat('#f2c23a', .3)); B.box(0, -16, 12, 9, 5, 15, B.mat('#8a5430', .6), 2); B.box(0, -13, 44, 5, 4, 8, B.mat('#7ab6d8', .3), 1)
def rocks(col='#b3a79a'): [B.rough(B.ball(x, y, h * .22, w * .62, B.mat(col, .9, bump=.3), 1, .85, h / w * .95), w * .16, .045, i, 1) for i, (x, y, w, h) in enumerate(((-30, 0, 44, 52), (12, -6, 56, 84), (46, 4, 34, 36)))]

def glitter(cf, wet, px, w=40, col='#fff0b8'):
    """The path of the low sun on the water, at px from the left."""
    def go(X, Y, Z):
        C = cf(X, Y, Z); x, y = Q.pix(X, Y); q = np.exp(-((x - px) / (w * (.6 + y / 160))) ** 2) * smooth(-.6, .25, noise(X / 17, Y / 5, 21) + .5 * noise(X / 7, Y / 3.4, 22)) * wet(X, Y); return mixc(C, rgb(col), q * .85)
    return go

def evening():
    """Level 2: the sea in the evening, islands with palms, a lighthouse at (404, 28-100)."""
    Q.view(560, 250, horizon=-30, f=560); Q.light('#ffcf98', 2.7, '#b4c4f4', .8, (-.8, .6, -.72)); I = [(96, 102, 88, 74, 24, 1), (438, 120, 122, 84, 26, 2), (262, 178, 78, 40, 14, 3), (300, 66, 90, 60, 20, 5), (18, 66, 80, 60, 26, 6), (566, 76, 80, 60, 28, 7)]
    hf, cf, wet = isles(I, '#2f6fb0', '#4c95c6', '#86dcd4', '#fff1de', '#ffc49a', (330, 900)); Q.land(hf, glitter(cf, wet, 474), 40, 300, 1.3, 40, wet=wet)
    Q.V['hf'] = lambda X, Y: hf(X, Y)
    put(lighthouse, 404, 104, 76); put(Q.house, 446, 112, 30, -.2, roof='#4a86b8', lit=.8); put(Q.house, 474, 122, 32, .25, lit=.8)
    for x, py, h, l in ((60, 96, 46, .1), (82, 88, 38, -.08), (118, 98, 42, .1), (134, 104, 34, -.12), (256, 172, 42, .12), (274, 178, 34, -.14), (292, 62, 24, .1), (314, 64, 22, -.1), (500, 122, 44, -.1), (524, 116, 36, .1), (20, 62, 28, .1)): put(lambda: S.palm(0, 0, 100, l, '#4f9a48'), x, py, h)
    for x, py, h in ((104, 88, 30), (428, 96, 26), (486, 104, 30)): put(Q.tree, x, py, h, leaf='#5a9f4a', seed=int(x))
    for x, py, h, c, t in ((182, 132, 40, '#e0583e', .2), (334, 96, 26, '#3f8fd6', -.2), (530, 200, 60, '#3f8fd6', -.15), (214, 80, 19, '#f2b632', .1), (60, 176, 46, '#7a5ac8', .15)): put(boat, x, py, h, t, sink=4, hull=c, sail='#fff2e0', stripe='#ffd9a0')
    for x, py, h in ((346, 138, 18), (158, 176, 16), (376, 214, 24)): put(rocks, x, py, h, sink=10, col='#9a8f98')

MILLS = [(84, 92, 1), (214, 70, .72), (420, 84, .9), (512, 122, 1.15)]
def mill(): 
    w, r = B.mat('#fff6e6', .7, bump=.1), B.mat('#d0583f', .6, coat=.2); B.cyl(0, 0, 3, 24, 7, B.mat('#c9b59a', .9, bump=.3), bevel=2); B.cyl(0, 0, 41, 21, 78, w, r2=13.5, bevel=1); B.ring(0, 0, 58, 17.6, 2.2, r); B.lathe([(17, 0), (17.4, 3), (13, 13), (6, 21), (0, 24)], r, 0, 0, 79); B.box(0, -20, 15, 13, 6, 26, B.mat('#8a5430', .6), 3); B.box(0, -17.4, 45, 9, 5, 12, B.mat('#7ab6d8', .3, coat=.4), 1.6); B.cyl(0, -17, 84, 3.4, 9, B.mat('#8a5430', .6), rot=(PI / 2, 0, 0))
def windy():
    """Level 3: windy hills. The four mills stand where the game turns their sails (MILLS: foot, size; the hub is 41 higher)."""
    Q.view(560, 250, horizon=-70, f=560); Q.light('#f8f3e2', 2., '#cfe0f0', .8, (.6, .7, -.95)); crops = [rgb(c) for c in ('#98bf6c', '#e2cd6c', '#86b45e', '#cbd67c', '#e2bc62', '#a9c978')]; r = random.Random(11)
    hf = lambda X, Y: noise(X / 170, Y / 150, 14) * 26 + smooth(420, 760, Y) * (30 + 24 * noise(X / 110, Y / 300, 9)); path = curve([tuple(float(v) for v in Q.ground(*p)) for p in ((-60, 176), (90, 150), (210, 136), (300, 156), (420, 132), (620, 150))])
    def cf(X, Y, Z): C, h, e = patches(X, Y, 84, 5, crops); C = mixc(C, rgb('#6fa04e'), smooth(.05, .025, e)); C = mixc(C, rgb('#e6d6ae'), smooth(7, 4.6, near(X, Y, path))); C = mixc(C, rgb('#a5cf7a'), smooth(.2, .8, noise(X / 9 + Y / 30, Y / 40, 4)) * .35); return mixc(C, rgb('#a9c6cf'), smooth(400, 850, Y) * .6)
    Q.land(lambda X, Y: hf(X, Y) + patches(X, Y, 84, 5, crops)[1], cf, 24, 300, 1.3, 40); Q.V['hf'] = hf
    for x, py, s in MILLS: put(mill, x, py, 49 * s, sink=3)
    for i, (x, py, h, t) in enumerate(((112, 98, 28, .3), (240, 74, 21, -.2), (446, 92, 27, .2), (470, 100, 28, -.3), (386, 146, 38, .2), (180, 152, 38, -.2))): put(Q.house, x, py, h, t, roof=('#d9583c', '#4a86b8', '#e0803c')[i % 3])
    for i in range(34): x, py = r.uniform(-10, 570), r.choice((60, 66, 110, 116, 160, 166, 172)) + r.uniform(-4, 4); (min(abs(x - m[0]) for m in MILLS) > 22 or py > 150) and put(Q.tree, x, py, (14 + (py - 30) * .16) * r.uniform(.8, 1.2), leaf=('#5a9a48', '#6fae54', '#4a8a4a')[i % 3], seed=i)
    def tulips(c): B.box(0, 24, 1, 206, 92, 8, B.mat('#8a5f3c', .95, bump=.6, bump_size=20), 3); [B.group(lambda: (B.cyl(0, 0, 14, 1.6, 28, B.mat('#4f9a45', .7)), B.lathe([(0, 24), (8, 28), (9, 38), (6, 46)], B.mat(c, .5, coat=.2))), a * 26 + (b % 2) * 12, b * 24, 0) for a in range(-3, 4) for b in range(3)]
    for x, py, c in ((60, 214, '#ec5a5a'), (150, 222, '#f6c445'), (330, 206, '#ec7ab0'), (420, 216, '#ec5a5a'), (520, 208, '#f6c445'), (240, 210, '#ffffff')): put(tulips, x, py, 24, c=c)
    for i in range(11): put(Q.bush, i * 58 - 14 + r.uniform(-8, 8), 242 + r.uniform(-3, 8), 54, leaf=('#5a9a48', '#6fae54', '#4a8a4a')[i % 3])

def far_land():
    """Blue mountains far away with wooded hills before them, 560 x 330; it goes on far below, so there is no hole between it and the fields."""
    Q.view(560, 330, pitch=22); Q.light('#fff0dc', 2.1, '#d6e6ff', .8, (.7, .7, -.9)); a = Q.V['a']; s = math.sin(a)
    Q.mountains([(-10, 90, 100), (76, 122, 104), (190, 88, 90), (286, 128, 116), (404, 100, 100), (520, 124, 108)], 1500, 150, '#93afd6', '#f4f8fd', '#7f9cc8', .4, seed=13, deep=120); Q.mountains([(20, 52, 80), (140, 70, 90), (236, 54, 76), (350, 66, 90), (452, 60, 80), (560, 66, 84)], 1200, 158, '#86a9cf', '#eef4fb', '#7397c4', .3, seed=21, deep=80)
    hf = lambda X, Y: noise(X / 90, Y / 110, 4) * 16 + noise(X / 40, Y / 60, 6) * 4
    def cf(X, Y, Z): k = smooth(150, 480, Y); C = mixc(rgb('#9fd08a'), rgb('#7fbf80'), smooth(-.4, .6, noise(X / 50, Y / 60, 9))); C = mixc(C, rgb('#6aa980'), smooth(.1, .3, noise(X / 34, Y / 44, 12)) * .8); return mixc(C, rgb('#9cc6d6'), k * .9)
    Q.land(hf, cf, 148, 350, 2, 30); r = random.Random(2)
    for i in range(420):
        x, py = r.uniform(-10, 570), 158 + 130 * r.random() ** 1.5
        if noise(np.array([x / 52]), np.array([py / 26]), 5)[0] > .06: put(Q.pine if i % 3 else Q.tree, x, py, 10 + (py - 160) * .13, leaf=B.mix(('#5a9a78', '#4f9070', '#6aae7a')[i % 3], '#9cc6d6', float(smooth(240, 160, py)) * .6), **({'snow': False} if i % 3 else {}))

def cloud_sea():
    """A bank of clouds from side to side, 576 x 210: its top is soft and begins at about 14."""
    Q.view(576, 210, pitch=16); Q.light('#fff0dc', 1.9, '#cfd8ff', .74, (.8, .5, -.75), .3); r = random.Random(4); a = Q.V['a']
    for py, far, n, q, c in ((62, 900, 13, 34, '#eaf0fb'), (96, 620, 11, 42, '#f6f8fd'), (136, 340, 10, 50, '#ffffff'), (184, 60, 9, 58, '#ffffff')):
        L = []; z0 = (210 - py - far * math.sin(a)) / math.cos(a)
        for i in range(n):
            x = i * 680 / (n - 1) - 52 + r.uniform(-14, 14); R = q * r.uniform(.6, 1.); L.append((x, far + r.uniform(-14, 14), z0 - R * .55 + r.uniform(-5, 5), R))
            for t in (.45, 1.2, 1.95, 2.7): e = R * r.uniform(.46, .62); L.append((x + math.cos(t) * R * .74, far - 4, z0 - R * .55 + math.sin(t) * R * .56, e))
        B.blob(L, B.mat(c, .95, glow=.03, soft=.15), res=4, stiff=2); B.box(288, far + 30, z0 - 130, 720, 40, 190, B.mat(c, .95), 10)

# ---- level 4: the lands of the long flight, 760 x 250 (the first one is balloon_fields)
G3 = ('#4f9f48', '#5db350', '#3f8a4a', '#74bf56')
def coast():
    """The end of the land: a green shore with a village and a lighthouse (151, 4-104), a beach, the sea on the right."""
    Q.view(760, 250, horizon=-50, f=760); Q.light('#fff0d2', 2.4, '#dcedff', .64, (.7, .6, -.95)); r = random.Random(4); sx, sy = [-90, 0, 120, 210, 300, 430, 500, 640, 740, 850], [84, 84, 86, 96, 116, 134, 152, 172, 178, 192]
    def d(X, Y): px, py = Q.pix(X, Y); return py - np.interp(px, sx, sy) + 5 * noise(px / 30, py / 60, 3)
    def hf(X, Y): q = d(X, Y); return smooth(8, 60, q) * (10 + noise(X / 90, Y / 90, 5) * 10) + smooth(-4, 14, q) * 2 + (q < -2) * (noise(X / 14, Y / 9, 7) * .8 + noise(X / 34, Y / 22, 8))
    def cf(X, Y, Z):
        q = d(X, Y); px, py = Q.pix(X, Y); C = mixc(rgb('#3f9fd0'), rgb('#2f86be'), smooth(-.4, .7, noise(X / 110, Y / 60, 11))); C = mixc(C, rgb('#7fd8dc'), smooth(-34, -6, q)); C = mixc(C, rgb('#ffffff'), smooth(.5, .9, noise(X / 24, Y / 6, 13)) * .5 * smooth(-10, -30, q)); C = mixc(C, rgb('#ffffff'), smooth(-7, -4, q + 1.6 * noise(X / 9, Y / 9, 2)))
        g = mixc(rgb('#8fcf62'), rgb('#67b04c'), smooth(-.3, .6, noise(X / 60, Y / 60, 6))); f, h, e = patches(X, Y, 66, 3); g = np.where(((py > 120) & (px < 250))[..., None], mixc(f, rgb('#5a9f48'), smooth(.07, .03, e)), g); C = np.where((q > 0)[..., None], mixc(rgb('#f6e2ae'), g, smooth(17, 21, q)), C); return mixc(C, rgb('#cfe9f2'), smooth(500, 1100, Y) * .7)
    Q.land(hf, cf, 40, 300, 1.5, 50, wet=lambda X, Y: d(X, Y) < -7); Q.V['hf'] = hf
    put(lighthouse, 151, 104, 100)
    for i, (x, py, h, t) in enumerate(((66, 118, 42, .2), (32, 106, 34, -.2), (102, 132, 40, .3), (222, 150, 42, -.2), (186, 128, 36, .1), (258, 172, 42, .25), (22, 152, 44, .1))): put(Q.house, x, py, h, t, roof=('#4a86b8', '#d9583c', '#e0803c')[i % 3])
    for i, (x, py, h) in enumerate(((20, 128, 38), (110, 104, 32), (280, 186, 40), (310, 198, 42), (200, 160, 40), (150, 142, 36), (58, 150, 40), (84, 158, 34), (238, 194, 44), (130, 182, 48), (360, 218, 46), (4, 190, 50), (62, 200, 46), (470, 232, 46), (180, 206, 42))): put(Q.tree, x, py, h, leaf=G3[i % 4], seed=i)
    for x, py, h, l in ((352, 158, 48, .1), (372, 162, 40, -.12), (470, 188, 50, .1), (590, 208, 52, -.1), (612, 212, 44, .12)): put(lambda: S.palm(0, 0, 100, l), x, py, h)
    def shade(c):
        B.cyl(0, 0, 40, 2.4, 80, B.mat('#fffaf0', .5), rot=(0, .12, 0)); n = 8
        for k in range(n): t = 2 * PI * k / n; q = 2 * PI / n; vs = [(4.8, 0, 96)] + [(4.8 + math.cos(t + q * j / 4) * 46, math.sin(t + q * j / 4) * 46, 72) for j in range(5)]; me = B.bpy.data.meshes.new('u'); me.from_pydata(vs, [], [(0, j + 1, j + 2) for j in range(4)]); me.update(); o = B._add(me, B.mat(c if k % 2 else '#fff8ea', .7), False); w = o.modifiers.new('s', 'SOLIDIFY'); w.thickness = 3
        B.box(30, -34, 4, 26, 54, 4, B.mat(c, .8), 1.6, rot=(0, 0, .3))
    for x, py, c in ((404, 156, '#ec5a4a'), (440, 166, '#3f8fd6'), (516, 180, '#f2b632'), (556, 186, '#ec5a4a'), (650, 196, '#5ab87a')): put(shade, x, py, 24, c=c)
    for x, py, h, c, t in ((560, 92, 34, '#3f8fd6', .2), (662, 132, 50, '#e0583e', -.15), (430, 86, 24, '#f2b632', .1), (724, 86, 26, '#7a5ac8', .2), (330, 74, 20, '#e0583e', -.1)): put(boat, x, py, h, t, sink=5, hull=c)
    for i in range(12): put(Q.bush, i * 40 - 10, 244 + r.uniform(-3, 6), 56, leaf=G3[i % 4], dots=('#ffffff', '#f6c445', '#ec7a8c')[i % 3] if i % 2 else None)

def open_sea():
    """The open sea with sailing boats; the whale of the game swims near (440, 90-110)."""
    Q.view(760, 250, horizon=-40, f=760); Q.light('#fff2d8', 2.3, '#dcedff', .7, (.7, .6, -.95)); hf, cf, wet = isles([(120, 86, 60, 34, 16, 1), (640, 76, 84, 44, 20, 2), (330, 62, 50, 40, 14, 4)], '#2f86c4', '#45a4da', '#86dfe0'); Q.land(hf, cf, 32, 300, 1.5, 50, wet=wet); Q.V['hf'] = hf
    for x, py, h in ((106, 80, 24), (126, 82, 28), (610, 68, 22), (636, 70, 28), (668, 72, 24), (330, 58, 16)): put(lambda: S.palm(0, 0, 100, .1), x, py, h)
    put(lighthouse, 690, 76, 40); put(Q.house, 652, 80, 16, .2)
    for x, py, h, c, t in ((230, 104, 34, '#f2b632', .2), (330, 134, 44, '#e0583e', -.2), (556, 104, 32, '#5ab87a', .15), (690, 160, 62, '#3f8fd6', -.15), (60, 158, 54, '#7a5ac8', .2), (190, 214, 70, '#e0583e', .1), (470, 72, 17, '#fffaf0', .1), (250, 66, 15, '#e0583e', .1), (590, 226, 66, '#f2b632', -.2)): put(boat, x, py, h, t, sink=5, hull=c, stripe='#ffd9a0' if h > 40 else None)
    for x, py, h in ((410, 208, 26), (520, 164, 20), (120, 132, 18)): put(rocks, x, py, h, sink=10)

def islands():
    """Islands in the evening with a sleeping volcano; its mouth is at (466, 17): the game draws the smoke."""
    Q.view(760, 250, horizon=-30, f=760); Q.light('#ffcf98', 2.6, '#bccaf4', .82, (-.8, .6, -.72)); hf, cf, wet = isles([(470, 116, 172, 84, 16, 1), (120, 106, 112, 74, 20, 2), (246, 184, 128, 54, 18, 3), (650, 180, 122, 54, 18, 4), (300, 62, 70, 50, 16, 6), (690, 74, 90, 60, 20, 7), (20, 72, 60, 40, 16, 8)], '#2f78b4', '#4c9cc8', '#8adcd4', '#fff1de', '#ffcf9c', (330, 900)); Q.land(hf, glitter(cf, wet, 150), 40, 300, 1.5, 50, wet=wet); Q.V['hf'] = hf
    x, y, z, k = at(466, 112); H = 96 / k; an = np.linspace(0, 2 * PI, 140); rr = np.linspace(.02, 1, 46); A, R = np.meshgrid(an, rr); prof = np.where(R < .17, .86 + R * .4, np.minimum(1, (1 - (R - .17) / .83)) ** 1.35 * .93); rid = 1 + .14 * noise(A * 3.2, R * 2, 5) * smooth(.15, .5, R); X = x + np.cos(A) * R * 128 / k * rid; Yy = y + 24 + np.sin(A) * R * 84 / k * rid; Zz = z - 16 + prof * (H + 10); lava = np.maximum(smooth(.05, .3, noise(A * 2.6, R * .7, 9) - (R - .2) * .62) * .8, np.exp(-((A - 4.55 + .16 * np.sin(R * 9)) / (.2 - .12 * R)) ** 2) * smooth(.74, .5, R)) * smooth(.1, .17, R)
    C = mixc(mixc(rgb('#9a7f74'), rgb('#7a6460'), smooth(-.4, .5, noise(A * 6, R * 5, 3))), rgb('#6aa858'), smooth(.62, .82, R + .1 * noise(A * 5, R * 4, 6))); C = mixc(C, rgb('#ff8a3c'), lava); C = mixc(C, rgb('#ff7a30'), smooth(.15, .1, R)); Q.net(X, Yy, Zz, C, Q.painted(.9, bump=.4, bump_size=8)); r = random.Random(6)
    for i, (px, py, h) in enumerate(((70, 98, 50), (100, 90, 56), (160, 100, 46), (190, 172, 56), (236, 168, 66), (300, 176, 52), (606, 168, 58), (656, 164, 66), (706, 174, 50), (570, 116, 42), (380, 118, 42), (130, 110, 40), (270, 190, 44), (300, 58, 24), (322, 60, 20), (670, 68, 28), (712, 72, 24), (540, 126, 38), (18, 68, 24))): put(lambda: S.palm(0, 0, 100, .12 if i % 2 else -.12, '#4f9f48'), px, py, h)
    for i, (px, py, h, t) in enumerate(((132, 98, 26, .2), (264, 180, 30, -.2), (634, 176, 32, .2))): put(Q.house, px, py, h, t, wall='#f2d9a0', roof='#c8944a', lit=.9)
    for px, py, h, c, t in ((380, 154, 42, '#e0583e', .2), (34, 158, 40, '#f2b632', -.2), (470, 206, 58, '#3f8fd6', .15), (210, 82, 20, '#fffaf0', .1), (580, 76, 18, '#e0583e', .1), (100, 214, 52, '#7a5ac8', -.1)): put(boat, px, py, h, t, sink=5, hull=c, sail='#fff2e0', stripe='#ffd9a0')

def snow_peaks():
    """Mountains with snow, pines and two lonely houses."""
    Q.view(760, 250, pitch=22); Q.light('#ffe9d2', 2., '#c6d2ff', .74, (.75, .7, -.8)); o = HOURS['day']; s = math.sin(Q.V['a'])
    Q.mountains([(-10, 104, 110), (110, 140, 120), (232, 112, 104), (352, 146, 130), (490, 118, 112), (610, 142, 120), (740, 108, 110)], 900, 156, '#8d9ccb', '#f3f5fd', '#7385ba', .52, seed=31, deep=120); Q.mountains([(50, 76, 90), (180, 92, 100), (300, 78, 90), (430, 96, 104), (556, 80, 90), (690, 94, 104)], 640, 178, '#7587bd', '#eef1fc', '#6273aa', .42, seed=37, deep=80)
    snow, side = rgb('#f3f6fc'), rgb('#d5dff2'); hf = lambda X, Y: noise(X / 100, Y / 80, 4) * 14 + noise(X / 36, Y / 50, 6) * 3; Q.land(hf, lambda X, Y, Z: mixc(np.broadcast_to(snow, X.shape + (3,)), side, smooth(-.3, .7, noise(X / 60, Y / 60, 5))), 164, 280, 1.8, 40, m=Q.painted(.95, bump=.12)); r = random.Random(8); L = ('#3a7f66', '#2f6f62', '#4a8a70')
    for i in range(70): x, py = r.uniform(-10, 770), 170 + 14 * r.random(); put(Q.pine, x, py, 20 + r.uniform(-5, 10), leaf=L[i % 3], snow=i % 3 > 0)
    for i, (x, py, h) in enumerate(((36, 202, 56), (74, 212, 68), (190, 204, 52), (312, 210, 64), (346, 202, 48), (470, 210, 60), (590, 204, 54), (630, 216, 70), (724, 206, 58), (126, 232, 60), (400, 236, 66), (690, 240, 66), (12, 242, 60), (540, 240, 54))): put(Q.pine, x, py, h, leaf=L[i % 3])
    for x, py, h, t, c in ((250, 208, 50, .25, '#c8915c'), (520, 208, 46, -.25, '#b87c4c'), (216, 216, 38, -.2, '#dba870')): put(Q.house, x, py, h, t, wall=c, snow=True, wood=True, lit=1.)

def hall():
    """The hall behind the gate: a red carpet, pillars and a tall window with the evening sun; seen when the doors stand open."""
    z0 = 30 / math.cos(Q.V['a']); wall, stone, gold = B.mat('#f3d9a4', .8, glow=.22, bump=.1), B.mat('#fff0d8', .6, glow=.15), B.mat('#f2bd3a', .35, metal=.4, coat=.4, glow=.25); B.box(280, 330, z0 + 76, 236, 8, 156, wall, 0); B.box(280, 180, z0 - 6, 236, 320, 8, B.mat('#e2c096', .4, coat=.4, glow=.12), 0); B.box(280, 186, z0 - 1.4, 62, 288, 2.4, B.mat('#d6473a', .85, glow=.12), .6)
    B.box(280, 19, z0 - 22, 236, 4, 40, stone, 0)
    for k in (-1, 1): B.box(280 + k * 29, 186, z0, 4, 288, 2.6, gold, .5)
    for i, y in enumerate((96, 176, 256)):
        for k in (-1, 1): x = 280 + k * (76 - i * 13); B.cyl(x, y, z0 + 58, 8 - i, 116, stone, r2=7 - i, bevel=0); B.box(x, y, z0 + 4, 21 - i * 2, 20, 8, stone, 2); B.box(x, y, z0 + 118, 22 - i * 2, 20, 8, gold, 2)
    B.flat([(280 - 24, z0 + 74)] + [(280 - math.cos(PI * k / 12) * 24, z0 + 132 + math.sin(PI * k / 12) * 24) for k in range(13)] + [(280 + 24, z0 + 74)], 4, B.mat('#fff3c0', .5, glow=1.3), y=322, bevel=1); [B.box(280 + k * 12, 317, z0 + 112, 2.6, 3, 78, gold, .5) for k in (-1, 0, 1)]; B.box(280, 317, z0 + 112, 48, 3, 2.6, gold, .5)
    B.box(280, 300, z0 + 22, 40, 26, 44, gold, 5); B.box(280, 287, z0 + 34, 28, 8, 26, B.mat('#c8405a', .8, glow=.1), 4); B.ball(280, 298, z0 + 50, 7, B.mat('#e5583e', .3, coat=.7, glow=.2))

def gate():
    """The castle in the clouds, 560 x 310: the way in is 172 wide in the middle (194-366, from 86 down to 280). Doors, locks and flags (on the towers, 253 - 252 from the top) are drawn by the game."""
    Q.view(560, 310, pitch=8); Q.light('#ffe6d6', 1.9, '#c9c6ff', .8, (.62, .72, -1)); c8 = math.cos(Q.V['a']); w, w2, r, l = B.mat('#dccff2', .8, bump=.15, bump_size=3, second='#cfc0ea'), B.mat('#c6b6e4', .8, bump=.15, bump_size=3, second='#baa8dc'), B.mat('#8a5fc8', .45, coat=.4), B.mat('#ffdf86', .4, glow=.9); Z = lambda py: (310 - py) / c8
    arch = lambda a, top, foot, n=14: [(280 - a, Z(foot)), (280 - a, Z(top + a * .86))] + [(280 + math.cos(PI - PI * k / n) * a, Z(top + a * .86) + math.sin(PI * k / n) * a * .86 / c8) for k in range(1, n)] + [(280 + a, Z(top + a * .86)), (280 + a, Z(foot))]
    B.flat([(150, Z(290)), (150, Z(74)), (410, Z(74)), (410, Z(290))], 40, w2, y=30, bevel=2, holes=[arch(88, 92, 288)]); [B.box(163 + i * 29.2, 14, Z(66), 19, 12, 20, w2, 3) for i in range(9)]; B.flat(arch(98, 82, 288), 10, B.mat('#f0e4fb', .7), y=8, bevel=2.6, holes=[arch(86, 94, 287)]); hall()
    for i in range(9): t = PI * (i + .5) / 9; B.box(280 + math.cos(t) * 92, 2, Z(94 + 74) + math.sin(t) * 79, 9, 8, 13, B.mat('#cdb9ee', .7), 2, rot=(0, PI / 2 - t, 0))
    rr = random.Random(2)
    for i in range(34):
        x, py = rr.uniform(158, 402), rr.uniform(92, 270)
        if abs(x - 280) > 106 or py < 84: B.box(x, 9.6, Z(py), 22, 3, 10, w, 2)
    for x in (166, 394): B.flat([(x - 10, Z(96)), (x + 10, Z(96)), (x + 10, Z(146)), (x, Z(158)), (x - 10, Z(146))], 3, B.mat('#e5583e' if x < 280 else '#3f8fd6', .85), y=2, bevel=1); B.star(x, -1, Z(118), 7, B.mat('#ffd24a', .4), 3, bevel=.8)
    for x, y, b, h, foot in ((120, 14, 62, 214, 300), (440, 14, 62, 214, 300)): B.cyl(x, y, Z(foot) + h / 2, b / 2, h, w, r2=b * .47, bevel=1); B.cyl(x, y, Z(foot) + h + 3, b * .57, 10, w, bevel=2); [B.box(x + math.cos(a) * b * .5, y + math.sin(a) * b * .5, Z(foot) + h + 13, 13, 9, 13, w, 2.4, rot=(0, 0, a + PI / 2)) for a in [k * PI / 5 for k in range(10)]]; B.lathe([(b * .5, 0), (b * .47, 6), (b * .2, 34), (0, 58)], r, x, y, Z(foot) + h + 12); [B.box(x, y - b * .47, Z(foot) + h * q, 13, 6, 24, l, 6) for q in (.72, .4)]; [B.ring(x, y, Z(foot) + h * q, b * .485, 2.4, B.mat('#f0e4fb', .7)) for q in (.12, .56, .92)]
    for x, b, h in ((36, 54, 128), (524, 54, 128)): Q.tower(x, -22, Z(296), b, h, w, r, l)
    for x, b, h in ((196, 34, 236), (364, 34, 236)): Q.tower(x, 90, Z(290), b, h, w2, r, l)
    r2 = random.Random(5); B.blob([(i * 44 - 20, -60 + (i % 2) * 14, Z(300) + r2.uniform(-6, 5), r2.uniform(24, 34)) for i in range(15)], B.mat('#ddd6f4', .95, glow=.06), res=4, stiff=2)

def weather(clear):
    """Level 5: the sky of the Storm King and the same sky when it is blue again; the castle stands in the middle on 470. The upper part is calm: words lie there."""
    Q.view(560, 560, pitch=8); s, c = math.sin(Q.V['a']), math.cos(Q.V['a']); r = random.Random(3)
    if clear: Q.V['sky'] = dict(stops=[(0, '#3f9fe6'), (300, '#a4dbf7'), (560, '#fff0cf')]); Q.light('#fff0d6', 1.9, '#d3e3fb', .66, (.8, .5, -.8)); cols = ('#eaf5fc', '#f4fafe', '#f6f9fd', '#fbfcfe')
    else: Q.V['sky'] = dict(stops=[(0, '#1f2342'), (230, '#3f4474'), (430, '#77749f'), (560, '#9a92b0')]); Q.light('#e6e0ff', 2.1, '#a9add0', .62, (.7, .62, -.9)); cols = ('#6a6e92', '#7c80a4', '#9a9cba', '#aaacc6')
    seen = lambda py, far: (560 - py - far * s) / c
    def bank(py, far, q, col, n, gap=None):
        L = []
        for i in range(n): x = i * 640 / (n - 1) - 40 + r.uniform(-12, 12); R = q * r.uniform(.6, 1.05); (gap and abs(x - 280) < gap) or L.append((x, far + r.uniform(-20, 20), seen(py, far) + r.uniform(-8, 8), R))
        B.blob(L, B.mat(col, .95, glow=.02), res=5, stiff=2)
    if not clear:      # the white clouds of the blue sky are drawn by the game, so nothing shines through while the storm goes
        bank(216, 1500, 44, cols[0], 15); bank(246, 1440, 40, cols[0], 15); bank(272, 1300, 46, cols[1], 13); bank(300, 1280, 26, cols[1], 17)
    B.group(lambda: Q.castle(*(() if clear else ('#c4c0de', '#8a78b8', '#ffd46a', 1.6, '#a4a8c6', .02))), 280, 700, seen(470, 700), 1.5)
    r.seed(4); bank(500, 420, 40, cols[2], 14, 110); bank(536, 200, 50, cols[3], 15); bank(566, 120, 54, cols[3], 14); B.box(280, 230, seen(600, 230), 760, 60, 80, B.mat(cols[3], .95, glow=.02), 20)

ALL = {'slide_day': (lambda: slope(HOURS['day']), 560, 560, {}), 'slide_dusk': (lambda: slope(HOURS['dusk']), 560, 560, {}), 'slide_grey': (lambda: slope(HOURS['grey']), 560, 560, {}), 'slide_night': (lambda: slope(HOURS['night']), 560, 560, {}),
       'slide_lift': (lift, 396, 156, {}), 'slide_map': (slide_map, 560, 560, {}), 'balloon_fields': (fields, 560, 250, dict(alpha=True, px=2.4)), 'balloon_evening': (evening, 560, 250, dict(alpha=True)), 'balloon_windy': (windy, 560, 250, dict(alpha=True)),
       'balloon_far': (far_land, 560, 330, dict(alpha=True)), 'balloon_clouds': (cloud_sea, 576, 210, dict(alpha=True)),
       'balloon_coast': (coast, 760, 250, dict(alpha=True)), 'balloon_sea': (open_sea, 760, 250, dict(alpha=True)), 'balloon_islands': (islands, 760, 250, dict(alpha=True)), 'balloon_peaks': (snow_peaks, 760, 250, dict(alpha=True)), 'balloon_gate': (gate, 560, 310, dict(alpha=True)),
       'balloon_storm': (lambda: weather(False), 560, 560, {}), 'balloon_blue': (lambda: weather(True), 560, 560, {})}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): f, w, h, k = ALL[n]; Q.shot(n, f, w, h, **k)
