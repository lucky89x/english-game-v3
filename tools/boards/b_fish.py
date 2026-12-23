"""The animals of the sea under Barney's pier (100 wide, looking right), the rubbish, the food, and Old Whiskers in parts. What an order says must be seen: 8 arms, 5 arms, stripes, spots."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, b3d as B, harbour_kit as H
from mathutils import Vector
PI, TAU = math.pi, 2 * math.pi; mix, smooth = B.mix, H.smooth


def fish(h, nose=45, col='#c9d6e0', back='#7f9cb0', low='#f2f6f8', dark='#6d8a9e', tail='fork', dorsal='long', r=6.4, draw=None, deep=.62, mouth='#8a3a3a'):
    """h: half its height."""
    st = [(-37, 0, 2.4, 2), (-30, 0, h * .3, h * .22), (-15, 0, h * .74, h * .5), (4, 0, h * 1.02, h * deep), (20, 0, h * .96, h * deep), (nose - 12, 0, h * .68, h * deep * .8), (nose - 3, -1, h * .33, h * .3), (nose, -1.6, .4, .4)]
    def c(x, y, z):
        q = z / h + .12 * math.sin(x * .05); v = mix(low, col, smooth(-.62, -.1, q)); v = mix(v, back, smooth(.18, .62, q)); return draw(x, z, v) if draw else v
    H.loft(st, c)
    if tail == 'fork': H.fin([(-32, 3), (-42, h * .85), (-53, h * 1.18), (-49, h * .5), (-44.5, 0), (-49, -h * .5), (-53, -h * 1.18), (-42, -h * .85), (-32, -3)], dark, (-36, 0), 8, thick=2)
    else: H.fin([(-32, 3), (-42, h * .74), (-51, h * .78), (-53, 0), (-51, -h * .78), (-42, -h * .74), (-32, -3)], dark, (-35, 0), 7, thick=2)
    if dorsal == 'long': H.fin([(18, h * .78), (7, h * 1.4), (-6, h * 1.5), (-13, h * 1.05), (-19, h * .5), (0, h * .7)], dark, (0, h * .72), 7, y=1)
    else: H.fin([(13, h * .82), (6, h * 1.45), (-5, h * 1.85), (-2, h * 1.2), (-4, h * .7)], dark, (4, h * .8), 4, y=1)
    H.fin([(1, -h * .78), (-8, -h * 1.45), (-17, -h * 1.35), (-15, -h * .5)], dark, (-6, -h * .66), 4, y=1); H.fin([(-1, -h * .1), (-10, -h * .02), (-19, -h * .32), (-15, -h * .62), (-3, -h * .42)], B.lighter(dark, .12), (0, -h * .24), 4, y=-h * deep - 1.2)
    x = nose - 13.5; y = -h * deep * .72; H.eye(x, y, h * .2, r, lid=B.darker(back, .15)); B.tube([(nose - 1.5, -h * .2, -3.4), (nose - 5, -h * .36, -5), (nose - 9, -h * .46, -4.6)], .8, B.mat(mouth, .5)); g = B.mat(B.darker(col, .28), .5); B.tube([(16 - h * .12, -h * deep * .97, h * .5), (19.5 - h * .1, -h * deep * 1.03, 0), (15 - h * .12, -h * deep * .93, -h * .52)], .75, g)


def mackerel():
    def d(x, z, v): s = math.sin((x + 4 * math.sin(z * .38)) * .86); return mix(v, '#123c3c', smooth(.05, .4, s) * smooth(-1.5, 1.5, z) * smooth(33, 27, x))
    fish(14, 48, '#8fd2c0', '#3f9f8e', '#f2f8ec', '#4d9384', draw=d)


def spots(ps, c, w=.7): return lambda x, z, v: mix(v, c, max(smooth(r + w, r - w, math.hypot(x - a, z - b)) for a, b, r in ps))


def clown():
    def d(x, z, v):
        for a, w in ((14, 5.4), (-9, 5.6), (-28, 3.4)): q = abs(x - a - 4 * (1 - (z / 21) ** 2)); v = mix(v, '#3a1a10', smooth(w + 2.6, w + 1.6, q)); v = mix(v, '#ffffff', smooth(w + .5, w - .5, q))
        return v
    fish(21, 42, '#ff7f1c', '#ff6a0a', '#ffa244', '#ff7a14', 'fan', r=7.4, draw=d, mouth='#7a2a10')


def sword():
    B.tube([(17, 0, 1.4), (30, 0, 1.4), (48, 0, .8), (66, 0, .4)], 4.2, B.mat('#56677f', .3, coat=.6), r2=.5)
    B.group(lambda: fish(14, 46, '#8fa4be', '#3f5474', '#f3f6f8', '#4d6280', dorsal='one', r=7), -10, 0, 0, .8); H.fin([(3, 8), (-1, 22), (-14, 31), (-8, 17), (-12, 7)], '#4d6280', (-3, 9), 4, y=1)


def puffer():
    H.fin([(-31, 4), (-42, 13), (-51, 11), (-53, -2), (-50, -14), (-42, -14), (-31, -7)], '#f0a51e', (-34, -2), 6, thick=2); s = B.mat('#fff0b8', .4, coat=.4)
    pts = []; n = 70
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; a = i * 2.39996; r = math.sqrt(1 - z * z); x, y = r * math.cos(a), r * math.sin(a)
        if y > .35 or (x > .45 and y < -.1) or (x > .8): continue
        v = Vector((x, y, z)); o = B.cyl(x * 40, y * 34, z * 33, 2.9, 11, s, r2=.3, bevel=.2, n=12); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
    sp = spots([(-20, 9, 5), (-8, 18, 5.6), (6, 21, 4.4), (-14, 0, 4), (0, 9, 4.6), (-27, -3, 3.4), (16, 20, 3)], '#8a4f16', .8)
    H.loft([(-37, 0, 4, 4), (-34, 0, 13, 13), (-22, 0, 25, 24), (0, 0, 30.5, 30), (20, 0, 26, 26), (32, -1, 14, 14), (37, -2, 5, 5)], lambda x, y, z: sp(x, z, mix('#fff8dc', '#ffcb26', smooth(-15, -7, z + x * .06))))
    H.fin([(2, 4), (-10, 5), (-17, -3), (-10, -11), (1, -6)], '#f0a51e', (1, -1), 4, y=-31); H.eye(20, -21, 7, 8.2, lid='#c98a12'); B.ring(36, -4, -4, 3.4, 1.9, B.mat('#f28a68', .3, coat=.6), rot=(PI / 2, 0, .5)); B.ball(11, -28, -5, 3.4, B.mat('#ff9a7a', .7), sy=.3)


def seahorse():
    y1, y2 = '#ffcf26', '#f0a012'; m = B.mat(y1, .3, coat=.7, soft=.1); d = B.mat(y2, .35, coat=.5); H.fin([(-6, 10), (-17, 9), (-19, 0), (-15, -9), (-5, -7)], '#ffe79a', (-6, 1), 6, y=2)
    B.tube([(0, 0, 22), (-5, 0, 12), (-3, 0, 0), (2, 0, -12), (0, 0, -26), (-6, 0, -38), (-15, 0, -40), (-19, 0, -33), (-15, 0, -27), (-10, 0, -31)], [7, 11, 12, 9, 6, 4.6, 3.8, 3.2, 2.7, 1.8], m)
    for i, (z, r) in enumerate(((13, 10.6), (7, 11.8), (1, 12.2), (-5, 11.2), (-11, 9.6), (-17, 8), (-23, 6.8))): B.ring(-4.4 + [0, 0, .8, 2.4, 4.6, 5.4, 5][i], 0, z, r - .6, 1.25, d, rot=(.12, .06, 0))
    B.ball(3, 0, 32, 11.5, m, sx=1.1, sz=.98); B.tube([(10, -1, 30), (20, -1, 28), (30, -1, 26.5)], 4, m, r2=3.2); B.ball(31, -1, 26.4, 4.2, m)
    for a, z, r in ((-7, 41, -.5), (-1, 44, -.15), (5, 44, .2)): o = B.cyl(a, 0, z, 3.4, 11, d, r2=.6, bevel=.4, rot=(0, r, 0), n=16)
    H.eye(5, -9.5, 34, 5.6, lid=y2); B.ball(9, -9, 26, 2.6, B.mat('#ff9a6a', .7), sy=.3)


def squid():
    p, q, w = B.mat('#ff9dbd', .28, coat=.8, soft=.15), B.mat('#ef7fa6', .3, coat=.7, soft=.15), B.mat('#ffc4d8', .3, coat=.7, soft=.15)
    H.fin([(-24, 4), (-22, 14), (-34, 21), (-43, 12), (-44, 0), (-43, -12), (-34, -21), (-22, -14), (-24, -4)], '#f07fa8', (-32, 0), 10, y=3, thick=2.6)
    H.loft([(-48, 0, .6, .6), (-43, 0, 4, 4), (-28, 0, 10.4, 9), (-8, 0, 13, 11), (4, 0, 11.6, 11), (8, 0, 9, 9)], lambda x, y, z: spots([(-30, 4, 1.7), (-22, -3, 1.9), (-14, 6, 1.7), (-8, -5, 1.6), (-20, 5, 1.2), (-2, 5, 1.6), (-34, -2, 1.3)], '#d8527e', .5)(x, z, mix('#ffb6cd', '#ff92b6', smooth(-8, 6, z))))
    B.ball(12, 0, 0, 11, p, sx=.95)
    for i in range(8): u = (i - 3.5) / 3.5; B.tube([(17, 2 - (i % 2) * 5, u * 8), (27, 1 - (i % 2) * 5, u * 12 + (2 if i % 2 else -2)), (35 + (i % 3) * 2, -(i % 2) * 5, u * 15 + (3 if i % 2 else -3))], [3, 2.3, 1.1], p if i % 2 else q)
    for s in (-1, 1): B.tube([(18, -5, s * 3), (34, -7, s * 5.5), (46, -7, s * 8)], 1.9, w); B.ball(49, -7, s * 8.6, 4, w, sx=1.3, sy=.6, sz=.8, rot=(0, -s * .4, 0))
    H.eye(12, -8.6, 2.4, 6.6, lid='#d8628c')


def octopus():
    a, b = B.mat('#b065dc', .28, coat=.8, soft=.12), B.mat('#9747c6', .3, coat=.7, soft=.12); s = B.mat('#f3cdf8', .4, coat=.5)
    for k in (-1, 1):
        for i in range(4):
            y = [-15, -10, -4, 3][i]; ex, ez = k * (8 + i * 13.4), -42 + i * i * 2.1; p = [(k * (4 + i * 5), y * .6, -4), (k * (7 + i * 10), y, -20 + i * 2.4), (k * (9 + i * 12.6), y, -33 + i * 3.4), (ex, y - 1, ez), (ex + k * 5.5, y - 1, ez + 2.4), (ex + k * 5.2, y - 1, ez + 6.4)]
            B.tube(p, [6.6, 5.6, 4.4, 3.4, 2.5, 1.5], a if i % 2 == 0 else b)
            for t in (.28, .5, .7): u = t * 3; j = int(u); f = u - j; v = [p[j][n] + (p[j + 1][n] - p[j][n]) * f for n in range(3)]; B.ball(v[0] - k * 1., v[1] - 5.2 + t * 2.6, v[2], 1.5, s, sy=.5)
    H.loft([(-31, 13, .5, .5), (-29, 14, 11, 10), (-20, 15, 22, 18), (0, 15, 30, 23), (20, 15, 22, 18), (29, 14, 11, 10), (31, 13, .5, .5)], lambda x, y, z: spots([(-14, 36, 2.6), (-6, 40, 1.8), (-20, 29, 1.8), (16, 34, 2.2)], '#d9a0f0', .6)(x, z, mix('#a052cc', '#bd76e6', smooth(-8, 30, z))), B._mats.get(None) or H.painted(.25, .9, .1), nx=120)
    for x in (-10, 10): H.eye(x, -20, 9, 8.2, look=(.1, -.05), iris='#3a2a6a'); B.ball(x * 1.95, -16.5, 0, 3.6, B.mat('#ff9ac8', .7), sy=.3)
    B.tube([(-5, -22.6, -1), (0, -23.6, -4), (5, -22.6, -1)], 1, B.mat('#4a1f5e', .5))


def jelly():
    for i in range(7):
        x = -21 + i * 7; c = '#ff9fdc' if i % 2 else '#d785ea'; B.tube([(x, (i % 3 - 1) * 5, 6), (x + 3, (i % 3 - 1) * 5, -10), (x - 4, (i % 3 - 1) * 5, -24), (x + 2, (i % 3 - 1) * 5, -40 + (i % 2) * 9)], [2.6, 2.2, 1.8, .8], B.mat(c, .25, coat=.7, alpha=.86))
    m = B.mat('#ff9ede', .08, coat=1, soft=.2, alpha=.82); B.lathe([(0, 6), (24, 5), (33, 3), (36, 6), (35, 14), (29, 25), (17, 33), (0, 36)], m)
    for i in range(16): a = TAU * i / 16; B.ball(33.4 * math.cos(a), 33.4 * math.sin(a), 4, 6, B.mat('#f27fd0', .15, coat=1, alpha=.92))
    for a, b in ((-15, 25), (4, 30), (18, 22)): B.ball(a, -24 + abs(a) * .5, b, 3.4, B.mat('#ffd6f2', .3, coat=.8), sy=.4)
    for x in (-9, 9): H.eye(x, -32, 14, 6, look=(.08, -.05), iris='#5a2a6a'); B.ball(x * 1.95, -29, 8, 3, B.mat('#ff6fb4', .7), sy=.3)
    B.tube([(-3.6, -36, 8), (0, -36.6, 6), (3.6, -36, 8)], .9, B.mat('#6a1f56', .5))


def crab():
    m, d = B.mat('#f0442a', .25, coat=.9), B.mat('#c92f1c', .3, coat=.7)
    for k in (-1, 1):
        for a in ((18, -8, 35, -5, 44, -23), (17, -11, 33, -13, 38, -31), (14, -14, 26, -19, 29, -37), (10, -16, 17, -23, 18, -40)): B.tube([(k * a[0], 2, a[1]), (k * a[2], -2, a[3]), (k * a[4], -4, a[5])], [3.8, 3.2, 1], d)
        B.tube([(k * 22, -6, -2), (k * 33, -8, 4), (k * 36, -9, 13)], [3.6, 3.8, 4.4], d); cl = lambda k=k: (H.puff(H.round_off([(-9, -2), (-13, 9), (-9, 21), (-1, 26), (-2, 15), (2, 9), (6, 14), (9, 24), (14, 16), (13, 4), (5, -5)], 3, .2), 7.5, m, mid=(1, 4)),); B.group(cl, k * 37, -11, 18, (k * 1., 1, 1), (0, k * .12, 0))
    H.loft([(-31, -4, .5, .5), (-29, -4, 7, 7), (-18, -4, 15, 14), (0, -4, 18.5, 17), (18, -4, 15, 14), (29, -4, 7, 7), (31, -4, .5, .5)], lambda x, y, z: spots([(-15, 6, 2.4), (-6, 10, 1.7), (15, 7, 2.2), (6, 10, 1.4)], '#ffb08a', .6)(x, z, mix('#ffb58c', '#f0442a', smooth(-17, -10, z))), H.painted(.22, .9, .05), nx=120)
    for k in (-1, 1): B.tube([(k * 8, -8, 9), (k * 9, -9, 20)], 2.4, m); H.eye(k * 9.4, -10, 23, 6.6, look=(-k * .1, -.05)); B.ball(k * 17, -14, -5, 3.4, B.mat('#ffa08a', .7), sy=.3)
    B.tube([(-6, -17.6, -5), (0, -19, -9), (6, -17.6, -5)], 1.05, B.mat('#6a1408', .5))


def claw(m, x, z, r, s): B.group(lambda: H.puff(H.round_off([(-6, -4), (-10, 6), (-3, 12), (9, 13), (20, 5), (11, 4), (6, 1), (12, -1), (19, -4), (10, -10), (-1, -9)], 3, .2), 6.5, m, mid=(1, 1)), x, -12, z, s, (0, -r, 0))
def lobster():
    a, b, d = B.mat('#3a78d8', .22, coat=.9), B.mat('#2a5cb8', .25, coat=.8), B.mat('#1f4690', .3, coat=.7)
    for k in (0, 1):
        for i in range(4): B.tube([(4 + i * 5, 4 - k * 8, -8), (1 + i * 7 + k * 3, 3 - k * 9, -17), (-2 + i * 9 + k * 4, 2 - k * 9, -27 + k * 3)], [2.6, 2.2, .8], b if k else d)
    for z, y in ((10, 0), (13, -4)): B.tube([(33, y, 5), (45, y, z + 13), (31, y, z + 27)], [1.5, 1.2, .5], d)
    for r in (-.55, .55, 0): B.ball(-44, 1 if r else -2, -3 + (7 if r > 0 else -7 if r < 0 else 0), 7.6, a if r else b, sx=1.25, sy=.35, sz=.62, rot=(0, r, 0))
    for i in range(6): B.ball(-35 + i * 6.8, 0, -2 + i * .8, 8.4 + i * .7, a if i % 2 else b, sx=.72, sy=.9)
    H.loft([(-2, 0, 9, 8), (2, 0, 11, 10), (16, 1, 12.4, 11), (28, 1, 8, 7), (38, 1, .6, .6)], lambda x, y, z: mix('#8fc0f8', '#3a78d8', smooth(-11, -3, z)), H.painted(.22, .9, .05)); H.eye(27, -7, 6, 5.6); B.tube([(28, -7, -4), (37, -10, -10)], [3, 3.2], d); claw(b, 41, -15, -.12, .86); B.tube([(23, -9, -6), (30, -13, -16)], [3, 3.2], a); claw(a, 34, -23, -.22, 1.02)


def shrimp():
    a, b, d = B.mat('#ff9a94', .22, coat=.9, soft=.15), B.mat('#ff7f7c', .25, coat=.8, soft=.15), B.mat('#e0605f', .3, coat=.6)
    for k in (0, 1):
        for i in range(5): B.tube([(6 + i * 5.4 + k * 2, 3 - k * 7, -9), (5 + i * 6.4 + k * 5, 2 - k * 8, -19), (1 + i * 7.6 + k * 6, 2 - k * 8, -28 + k * 3)], [1.9, 1.5, .6], b if k else d)
    B.tube([(36, -2, 4), (51, -2, 24), (23, -2, 35)], [1.4, 1, .4], d); B.tube([(37, -5, 2), (55, -5, 15), (44, -5, 36)], [1.4, 1, .4], d)
    for r, q in ((.9, -36), (1.5, -31)): B.ball(q, -1, -29, 8.4, b, sx=1.3, sy=.35, sz=.6, rot=(0, r, 0))
    for i, (x, z, r) in enumerate(((-30, -17, 6.6), (-29, -9, 8), (-24, -1, 9.6), (-16, 4, 11), (-7, 6, 12.2))): B.ball(x, 0, z, r, a if i % 2 else b, sy=.8, sx=.86)
    H.loft([(-6, 4, 11, 9), (2, 4, 13, 10.6), (16, 4, 13, 10), (30, 4, 8, 6.6), (43, 4, .6, .6)], lambda x, y, z: mix('#ffd9cf', '#ff9a94', smooth(-7, 1, z)), H.painted(.2, .9, .15)); B.tube([(24, -1, 12), (40, -1, 11)], [2.6, .5], b); H.eye(27, -7, 6.4, 6)


def starfish():
    o = H.puff(H.round_off(H.star_pts(47, .42), 4, .2), 13, H.painted(.45, .4, .1), z=-3); H.paint(o, lambda x, y, z: mix('#ffb45a', '#ff7a2a', smooth(4, 34, math.hypot(x, z))))
    for i in range(5):
        for k in range(3): a = i * TAU / 5; r = 17 + k * 8.4; B.ball(math.sin(a) * r, -10.6 + k * 2.7, math.cos(a) * r - 3, 2.3 - k * .45, B.mat('#fff0c4', .4, coat=.5), sy=.6)
    for x in (-7, 7): H.eye(x, -12.5, 2, 6, look=(.08, -.05)); B.ball(x * 1.9, -11, -5, 2.8, B.mat('#ff6a4a', .7), sy=.3)
    B.tube([(-4, -13.6, -5), (0, -14, -8), (4, -13.6, -5)], 1, B.mat('#7a2a0c', .5))


def turtle():
    s = B.mat('#8fcc62', .4, coat=.5, second='#74b04c'); r = B.mat('#f3e3a2', .4, coat=.5)
    for x, z, a, l, y in ((-22, -8, .75, 17, -12), (12, -9, 1.02, 27, -15), (-26, -6, .7, 13, 12)): B.ball(x + (-1 if x < 0 else -.3) * l * .42, y, z - l * .42, l * .62, s, sy=.3, sz=.42, rot=(0, -a if x < 0 else -a, 0))
    B.tube([(-32, 0, -2), (-45, 0, -5)], [4, .8], s); B.tube([(20, 0, 0), (32, -1, 4)], 7, s); B.ball(38, -2, 6, 11, s, sx=1.12, sy=.9, sz=.94); B.ball(-4, 0, -7, 33, r, sy=.72, sz=.2)
    def c(x, y, z):
        p = [(-4, 10), (-23, 5), (14, 6), (-14, -5), (6, -5), (-31, -4), (24, -4), (-15, 19), (7, 19)]; ds = sorted(math.hypot((x - a) * .82, z - b) for a, b in p); return mix('#33602c', mix('#7cbc52', '#5a9a3e', smooth(2, 10, ds[0])), smooth(.5, 1.8, ds[1] - ds[0]))
    H.loft([(-37, -5, .6, .6), (-35, -4, 5, 9), (-24, 1, 13, 22), (-4, 4, 19.5, 27), (15, 1, 13.4, 22), (27, -4, 5, 9), (30, -5, .6, .6)], c, H.painted(.25, .8, .02)); B.box(0, 40, 0, .1, .1, .1, s, 0)
    H.eye(39, -11, 8, 6, lid='#6aa244'); B.tube([(42, -11, 1), (46, -8.6, .6), (49, -5, 2.2)], .85, B.mat('#33502a', .5)); B.ball(33.5, -10.5, 2, 2.8, B.mat('#ff9a7a', .7), sy=.3)


# ---- rubbish and food
def bottle(): B.group(lambda: (B.lathe([(0, -30), (12, -30), (13.4, -27), (13.4, -2), (12.4, 2), (13.4, 6), (13, 14), (6, 25), (5, 32), (0, 32)], B.mat('#bfeaf8', .06, coat=1, alpha=.62)), B.cyl(0, 0, -8, 13.9, 20, B.mat('#e8503a', .5), bevel=.6), B.cyl(0, 0, 35, 6.6, 9, B.mat('#2f8ad8', .3, coat=.6)), B.box(-6, -11.6, 9, 2.6, 1, 9, B.mat('#ffffff', .2, alpha=.8), 1.2)), 0, 0, 0, 1.12, (.2, 1.27, 0))
def oldcan(): B.group(lambda: (B.cyl(0, 0, 0, 19, 50, B.mat('#c6ced6', .25, metal=.7, bump=.6, bump_size=3), bevel=2.4), B.cyl(0, 0, -1, 19.5, 27, B.mat('#e0553a', .5, second='#c8432a'), bevel=.5), B.ring(0, 0, 25, 17.6, 1.6, B.mat('#eef2f6', .2, metal=.7)), B.cyl(0, 0, 24.4, 16.6, 1, B.mat('#8e9aa6', .3, metal=.6)), B.ball(-8, -18, 4, 4.6, B.mat('#9a5a2c', .9), sy=.2), B.ball(9, -17.4, -10, 3.4, B.mat('#9a5a2c', .9), sy=.2)), 0, 0, 0, 1, (.35, .35, 0))
def bag():
    m = B.mat('#f2f7fb', .25, coat=.4, alpha=.9); H.puff(H.round_off([(-20, 14), (-27, -10), (-22, -31), (-8, -26), (6, -31), (22, -32), (28, -8), (20, 14), (8, 17), (-6, 13)], 3, .2), 13, m, mid=(0, -6))
    for k in (-1, 1): B.tube([(k * 18, 0, 11), (k * 14, 0, 34), (k * 8, 0, 36), (k * 5, 0, 12)], 2.6, m)
    for x, r in ((-9, .2), (9, -.2), (1, .05)): B.tube([(x, -13, 4), (x + r * 20, -12.6, -18)], .8, B.mat('#b4c8d8', .6))
def weed():
    for r, h, c, y in ((-.42, 34, '#36a24a', 2), (.4, 33, '#2a8a40', 3), (0, 42, '#5cc452', -3)):
        n = 22; L, R = [], []
        for i in range(n): t = i / (n - 1); a = math.sin(t * 9 + r * 4) * 3.4 * t; w = (1.6 + 5.4 * math.sin(PI * min(1, t * .9 + .08)) ** .8) * (1 + .1 * math.sin(t * 30)); L.append((a - w, t * h)); R.append((a + w, t * h))
        B.group(lambda: (B.flat(H.round_off(L + R[::-1], 1), 3, B.mat(c, .3, coat=.7), bevel=1.2, y=y), B.tube([(math.sin(t * 9 + r * 4) * 3.4 * t, y - 2, t * h) for t in (.02, .3, .55, .85)], .6, B.mat(B.darker(c, .25), .5))), 0, 0, -19, 1, (0, r, 0))
    B.ball(0, 0, -20, 8, B.mat('#8a6a44', .8), sz=.42)
def mussel():
    P = H.round_off([(-24, -10), (-19, 9), (-2, 19), (18, 12), (25, -1), (18, -13), (0, -16)], 3, .2); H.puff(P, 9, B.mat('#26345e', .15, coat=1), mid=(4, 0), y=3, z=-3); o = H.puff([(a, b * .92 + 3) for a, b in P], 10, H.painted(.14, 1, 0), mid=(4, 3), y=-3); H.paint(o, lambda x, y, z: mix('#7f9cf0', '#2c3f86', .5 + .5 * math.sin(math.hypot(x + 24, (z + 8)) * .62) * .8))
def worm():
    m = B.mat('#ff93ac', .3, coat=.7, soft=.15); B.tube([(-10, 0, -3), (-5, 0, 4), (0, 0, -1), (5, 0, 5), (10, 0, 1)], [2.6, 3.6, 3.8, 3.6, 3], m)
def boot():
    m = B.mat('#a8703e', .5, coat=.3, bump=.3, second='#8a5830'); s = B.mat('#5a3e24', .7); H.puff(H.round_off([(-23, 38), (10, 38), (10, 2), (30, -4), (40, -16), (40, -34), (-23, -34)], 3, .15), 15, m, mid=(-4, -12), flat=.7); B.box(-7, 0, 38, 38, 32, 11, B.mat('#c49258', .6), 5); B.box(8, 0, -36, 66, 32, 8, s, 3); B.ball(-7, -4, 43, 15, B.mat('#2a1a10', .9), sz=.1)
    for z in (18, 6, -6): B.tube([(-2, -14.6, z), (4, -15.6, z - 2), (10, -13, z - 3)], 1.3, B.mat('#fff0c8', .6))
    B.ball(27, -11, -18, 6.4, B.mat('#6a4a2a', .8), sy=.3); B.tube([(-15, -13.6, 26), (-15, -15, -24)], .8, B.mat('#e0b478', .6))


# ---- Old Whiskers: 236 long; parts that lie on each other
OLD = {'back': '#a8935a', 'low': '#fbf0d2', 'fin': '#85714a', 'plate': '#f6e6b2'}
ST = [(-84, 0, 3, 3), (-78, .6, 8, 5.5), (-60, 1.5, 14.5, 10), (-34, 2.5, 22, 15), (0, 2.8, 28.6, 18), (34, 2.6, 29, 19), (60, 1.6, 24, 17), (80, -3, 16, 13), (98, -7, 7.6, 7), (112, -8, 1.4, 1.4)]
def old_body(spot):
    f = '#ffffff'; sx, sz, rx, rz = (-58, 4, 14, 9) if spot == 'tail' else (39, 20, 14, 8)
    def c(x, y, z):
        v = mix(OLD['low'], OLD['back'], smooth(-9, -3, z + 1.6 * math.sin(x * .12))); v = mix(v, B.darker(OLD['back'], .16), smooth(16, 30, z)); return mix(v, f, smooth(1.12, .9, math.hypot((x - sx) / rx, (z - sz) / rz)))
    H.loft(ST, c, H.painted(.38, .55, .06), nx=230); p = B.mat(OLD['plate'], .3, coat=.7)
    for i in range(7):
        x = 18 - i * 14
        if spot == 'tail' and i > 4: continue
        B.box(x, -17.6 + abs(i - .5) * 1.45, -2.4, 9, 3, 9, p, 2.4, rot=(0, PI / 4, 0))
    for i in range(6): x = 22 - i * 17; B.cyl(x, -2, 33 - abs(i - 1) * 3.6, 6.4, 9, p, r2=1.6, bevel=1.2, n=4, rot=(0, 0, PI / 4)) if not (-40 < x < 6) else None
    B.tube([(44, -17.4, 19), (50, -18.6, 2), (44, -17, -16)], 1.1, B.mat(B.darker(OLD['back'], .3), .5)); H.fin([(20, -9), (10, -8), (-10, -17), (-17, -27), (2, -27), (17, -20)], OLD['fin'], (18, -15), 6, y=-20)
    H.fin([(-27, -19), (-41, -36), (-57, -39), (-52, -26), (-49, -12)], OLD['fin'], (-38, -16), 5, y=-4); H.fin([(-70, 9), (-90, 18), (-112, 51), (-107, 22), (-98, 3), (-102, -13), (-110, -26), (-88, -15), (-70, -7)], OLD['fin'], (-78, 1), 9, y=1, thick=2.6)
def old_fin(whole): H.fin([(5, 24), (-6, 48), (-22, 60), (-41, 67), (-34, 44), (-37, 18)] if whole else [(5, 24), (-3, 43), (-12, 53), (-16.5, 36), (-25, 47), (-28, 33), (-40, 41), (-37, 18)], OLD['fin'], (-16, 22), 7 if whole else 5, y=4, thick=2.8, soft=2 if whole else 1)
def old_hair(long):
    L = 1 if long else .34; m = B.mat('#fffaf0', .4, coat=.4)
    for i, x in enumerate((92, 85, 78, 71)): B.tube([(x, -10, -16 - i * 1.4), (x + 10 * L, -13 - i, -17 - 26 * L), (x - 8 * L, -13 - i, -17 - i * 1.4 - 44 * L), (x - 22 * L, -12, -17 - i * 1.6 - 47 * L)], [2.5, 2.2, 1.7, .7], m)
def old_face(mood):
    ink = B.mat('#4a3018', .5); y = -18.5; w = B.mat('#fffaf0', .5, soft=.05)
    if mood == 'sleep': B.tube([(60, y, 12), (68, y - 1, 6.5), (76, y + 2, 11)], 1.6, ink)
    else: H.eye(68, y + 2, 11.5, 9.6 if mood == 'oh' else 8.8, look=(.2, .02), iris='#6a4a22', lid='#7c6840')
    z = {'oh': 26, 'glad': 24}.get(mood, 21); B.blob([(55, y - 1, z - 1, 3.4), (61, y - 3, z + 3, 4.6), (69, y - 3, z + 3.4, 4.8), (77, y - 1, z + .6, 4), (82, y + 1, z - 2.6, 2.6)], w, res=1.1)
    if mood == 'oh': B.ball(69, y + 1, -17, 5.4, B.mat('#7a342e', .4), sy=.4, sz=1.2)
    else: g = 3.2 if mood == 'glad' else 1; B.tube([(57, y + 1, -8 + g), (66, y + .6, -14 - g), (77, y + 4, -13), (82, y + 6, -10 + g)], 1.35, ink)
    if mood == 'glad': B.ball(58, y - .4, -1, 4.4, B.mat('#f0a070', .7), sy=.25)


def pier():
    """The pier of the old Fishing board, 240 x 170 round (120, 410) of the board: planks, posts, a post with a rope, the bucket."""
    a = math.radians(14); up = lambda v, y: (v - y * math.sin(a)) / math.cos(a); X = lambda x: x - 120; w = [B.mat(c, .85, bump=.3, bump_size=3, second=B.darker(c, .12)) for c in ('#a5652f', '#b2723a', '#99592a')]; p = B.mat('#96613a', .7, bump=.4, bump_size=3, second='#7c5030')
    for x, h in ((26, 96), (104, 104), (178, 92)): t, b = up(18, 30), up(26 - h, 10); B.cyl(X(x), 10, (t + b) / 2, 9.4, t - b, p, bevel=1.6); B.ring(X(x), 10, b + 5, 9.2, 2.6, B.mat('#5f9a58', .9, bump=.5))
    for x0, x1 in ((26, 104), (178, 104)): B.tube([(X(x0), 0, up(-2, 0)), (X(x1), 0, up(-36, 0))], 3.4, p)
    for i in range(6): B.box(X(9 + i * 36), 52, up(26, -4) - 6, 34.6, 112, 10, w[i % 3], 2.6)
    B.box(X(100), -4, up(17, -4), 216, 8, 13, B.mat('#b4753f', .6, coat=.25, bump=.3, bump_size=3), 2.4)
    for i in range(6): B.ball(X(9 + i * 36), -8.4, up(18, -8), 1.7, B.mat('#5c4632', .4, metal=.4))
    B.cyl(X(196), 40, up(50, 40), 6.6, 52, p, bevel=2); B.ball(X(196), 40, up(77, 40), 7.6, w[1], sz=.5); [B.ring(X(196), 40, up(52, 40) + d, 7.4, 1.9, B.mat('#f6e4b6', .8)) for d in (0, 4, 8)]
    b = B.mat('#4f9be0', .3, coat=.8); z = up(36, 20); B.lathe([(0, 0), (13, 0), (17.6, 29), (16, 29), (12, 2), (0, 2)], b, X(40), 20, z); B.ring(X(40), 20, z + 29, 17.4, 1.7, B.mat('#dfe9f4', .3, metal=.4)); B.cyl(X(40), 20, z + 22, 15.4, 1, B.mat('#7fd0ea', .1, coat=1)); B.tube([(X(40) - 17, 18, z + 28), (X(40) - 12, 2, z + 18), (X(40), -2, z + 14), (X(40) + 12, 2, z + 18), (X(40) + 17, 18, z + 28)], 1.1, B.mat('#dfe9f4', .3, metal=.4))


def tank():
    """The glass tank on the pier, 100 wide, 50 high round (0, 0); what swims in it is drawn before."""
    w = B.mat('#c9854a', .5, coat=.4); B.box(0, -4, 24, 104, 34, 6, w, 2.4); B.box(0, -4, -24, 104, 34, 5, w, 2.2)
    for x in (-49, 49): B.box(x, -14, 0, 4, 4, 44, B.mat('#e6f6fb', .2, coat=.8), 1.2)
    B.box(-38, -17, 2, 4, .6, 26, B.mat('#ffffff', .2, alpha=.8), 1.6); B.box(-31, -17, 6, 2, .6, 14, B.mat('#ffffff', .2, alpha=.7), .9)

def hook():
    """Barney's round hook with its float, 3.5 times as big as on the board; (0, 0) is where the shaft begins to turn, 3 units above it."""
    m = B.mat('#dfe8f2', .16, metal=.55, coat=.6); B.tube([(0, 0, 50), (0, 0, 20), (0, 0, -10)] + [(-22.4 + math.cos(a) * 22.4, 0, -10.5 - math.sin(a) * 22.4) for a in [PI * i / 12 for i in range(1, 12)]] + [(-45, 0, -6)], 6, m); B.ball(-45, 0, -5, 6.6, m)
    B.lathe([(0, -23), (9, -20), (17.5, -8), (18.5, 1), (0, 1)], B.mat('#ff4a2e', .2, coat=1), 0, 0, 74); B.lathe([(18.5, 0), (17.5, 8), (10, 19), (0, 22)], B.mat('#fffaf0', .25, coat=1), 0, 0, 74); B.cyl(0, 0, 98, 2.6, 10, B.mat('#7a5a3a', .5)); B.ring(0, 0, 74.5, 18.2, 1.4, B.mat('#c93018', .3, coat=.6))


def kelp(seed=0, n=9):
    """A plant of the sea with leaves, 100 high; its foot is on (0, 0)."""
    x = lambda t: math.sin(t * 5.4 + seed) * 6 * (.3 + t); st = [(x(i / 12), 0, i / 12 * 96) for i in range(13)]; B.tube(st, 2.6, B.tint('col', '#4db45c', .4, coat=.5), r2=1.)
    for i in range(n):
        t = .1 + .86 * i / (n - 1); s = 1 if i % 2 else -1; l = 27 * (1 - .45 * t) * (.7 if i == 0 else 1); P = [(0, 0), (l * .3, l * .24), (l * .72, l * .3), (l, l * .5), (l * .8, l * .02), (l * .36, -l * .1)]
        o = H.puff(H.round_off([(s * a, b) for a, b in P], 3, .22), 2.6, B.tint('col', '#4db45c', .35, coat=.6), y=-2 - i % 3, mid=(s * l * .45, l * .15), flat=.3, x=x(t), z=t * 96, rot=(0, -.25 * s, 0))
    H.puff(H.round_off([(-5, -6), (-6, 6), (0, 20), (6, 6), (5, -6)], 3, .22), 2.6, B.tint('col', '#4db45c', .35, coat=.6), x=x(1), z=92, mid=(0, 4), flat=.3)


def tail():
    """The tail of the fish that got away; it comes out of the water on (0, 0), 58 high."""
    g = lambda a, y, z: mix(mix('#2f7fd0', '#5fb4f0', smooth(4, 40, z)), '#a8dcf8', smooth(44, 60, z)); m = H.painted(.2, 1, .05)
    for k in (-1, 1): H.paint(H.puff(H.round_off([(0, 27), (k * 6, 36), (k * 21, 40), (k * 34, 60), (k * 12, 60), (0, 47)], 3, .2), 4.6, m, mid=(k * 11, 47), flat=.2, y=-1), g); [B.tube([(k * (4 + i * 2), -4.6, 36 + i * 2), (k * (12 + i * 4), -5.2, 44 + i), (k * (17 + i * 5), -3.4, 54 - i)], .7, B.mat('#2a6fc0', .5)) for i in range(3)]
    H.paint(B.lathe([(0, -4), (12, -4), (11, 6), (7, 20), (5.4, 30), (7, 38), (0, 42)], m), g)


def dolphin():
    """A dolphin that jumps, 104 long, looks to the right."""
    c = lambda x, y, z: mix('#f2f8fc', '#5f9bd8', smooth(-6, 0, z + 1.5 * math.sin(x * .06) - .02 * x)); fp = B.mat('#4f88c6', .22, coat=1)
    H.loft([(-42, 3, .6, .6), (-38, 2, 3, 3), (-24, 1, 7.6, 7), (-4, 2, 13, 12), (14, 2, 14, 13), (26, 0, 11.6, 11), (33, -3, 6, 6), (40, -5, 4, 4.4), (48, -5.4, 2.6, 3), (50, -5.4, .6, .6)], c, H.painted(.16, 1, .04))
    H.puff(H.round_off([(-6, 11), (-20, 30), (-27, 31), (-18, 12)], 3, .2), 3, fp, mid=(-14, 18), y=0); H.puff(H.round_off([(12, -8), (2, -26), (-6, -27), (0, -8)], 3, .2), 3, fp, mid=(3, -14), y=-9)
    for z, r in ((13, 1), (-6, -1)): H.puff(H.round_off([(-36, 3), (-47, z + 2), (-62, z + 1), (-52, 3)], 3, .2), 3.4, fp, mid=(-46, 3 + r * 3), y=-1)
    H.eye(24, -9.6, 4, 4.4, look=(.1, 0)); B.tube([(30, -8, -5), (38, -5, -7), (47, -3, -6)], .7, B.mat('#2a5a90', .5)); B.ball(20, -11.6, -2, 2.8, B.mat('#ff9ab0', .7), sy=.3)


PICS = {'fi_hook': hook, 'fi_kelp': kelp, 'fi_kelp~2': lambda: kelp(2.4, 8), 'fi_tail': tail, 'fi_dolphin': dolphin, 'fi_sardine': lambda: fish(12, 45, '#bcd4e8', '#5f8fb4', '#f8fbfd', '#7fa4c0'), 'fi_anchovy': lambda: fish(8.6, 47, '#9fd0c0', '#4f948a', '#f6faf0', '#7fb4a6', r=5.6, draw=lambda x, z, v: mix(v, '#ffffff', smooth(1.9, 1.1, abs(z)) * smooth(34, 30, x))), 'fi_mackerel': mackerel,
        'fi_salmon': lambda: fish(16, 47, '#f2a097', '#a98a9c', '#fff0ea', '#c07884', dorsal='one', draw=spots([(26, 10, 2.1), (17, 12, 2.1), (8, 9, 2.1), (1, 13, 2.1), (-7, 9, 2.1), (-14, 5, 2.1), (-22, 5, 1.9), (12, 4, 2), (-3, 3, 2), (22, 5, 1.8), (-29, 1.6, 1.6)], '#38242e', .5)), 'fi_tuna': lambda: fish(21, 48, '#3f78cc', '#16387c', '#e6eff8', '#24509c', dorsal='one', r=6.6),
        'fi_swordfish': sword, 'fi_sea_bass': lambda: fish(19, 46, '#a9b8b2', '#66787a', '#f4f5ee', '#7a8c8a', 'fan', r=7), 'fi_clownfish': clown, 'fi_pufferfish': puffer, 'fi_seahorse': seahorse, 'fi_squid': squid, 'fi_octopus': octopus, 'fi_jelly': jelly, 'fi_crab': crab, 'fi_lobster': lobster, 'fi_shrimp': shrimp, 'fi_starfish': starfish, 'fi_turtle': turtle,
        'fi_bottle': bottle, 'fi_can': oldcan, 'fi_bag': bag, 'fi_weed': weed, 'fi_mussel': mussel, 'fi_worm': worm, 'fi_boot': boot, 'fi_pier': pier, 'fi_tank': tank,
        'fi_old~tail': lambda: old_body('tail'), 'fi_old~head': lambda: old_body('head'), 'fi_old~whole': lambda: old_fin(True), 'fi_old~broken': lambda: old_fin(False), 'fi_old~long': lambda: old_hair(True), 'fi_old~short': lambda: old_hair(False), **{f'fi_old~{m}': (lambda m=m: old_face(m)) for m in ('calm', 'sleep', 'glad', 'oh')}}
if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'all' else list(PICS)
    for n in names: old = n.startswith('fi_old'); B.render(n, PICS[n], out, outline=1.6 if old else 1.1, pitch=14 if n == 'fi_pier' else 4, box=(-120, -85, 120, 85) if n == 'fi_pier' else (-60, -42, 40, 112) if n == 'fi_hook' else (-44, -10, 44, 116) if n.startswith('fi_kelp') else (-120, -75, 120, 75) if old else (-76, -70, 76, 70)); print(n, flush=True)
    if len(sys.argv) > 3: B.look(out, names, sys.argv[3], cols=6, cell=200)
