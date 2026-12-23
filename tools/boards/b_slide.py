"""Figures of Snow Slide (atlas b_slide): the child on the sledge, the gates, the Yeti, the penguin and what stands on the snow. Names start with sl_.
tools/boards/blend.sh tools/boards/b_slide.py <folder> [name,…]   The numbers are those of the flat drawings in src/ui/deep/slide_art.js and slide_art2.js."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, random, b3d as B, sky_kit
PI = math.pi; P = {}
def pic(box=(-70, -70, 70, 70), px=2.4, pitch=10, name=None, **k):
    def go(f): P['sl_' + (name or f.__name__.replace('__', '~'))] = (f, box, px, pitch, k); return f
    return go
snow = lambda: B.mat('#f6fbff', .9, soft=.15)
wood = lambda c='#d99a52': B.mat(c, .6, coat=.2, bump=.25, bump_size=5, second=B.darker(c, .1))
steel = lambda: B.mat('#7f8ca6', .35, metal=.4)
RED, BLUE, GOLD = '#e5482f', '#2f7fc4', '#ffcf3a'
def mound(w): B.blob([(0, -4, -2, w * .5), (-w * .42, -3, -2, w * .3), (w * .45, -3, -2, w * .34), (-w * .1, -7, -1, w * .36), (w * .2, -7, -2, w * .34)], snow(), res=1.4, stiff=2)
def heap(list_): B.blob([(x, y, z, r) for x, y, z, r in list_], snow(), res=1.6, stiff=2)

# ---------------------------------------------------------------- the child, seen from behind; the snow under the sledge is z = 0
@pic((-52, -12, 52, 62), 3)
def sledge():
    r = B.mat(RED, .3, coat=.6)
    for k in (-1, 1): B.tube([(k * 37, -10, 1), (k * 35, 0, 1.5), (k * 33, 30, 4), (k * 31, 44, 22), (k * 25, 44, 38), (k * 15, 44, 40)], 3.1, r); B.tube([(k * 33, 6, 3), (k * 30, 10, 14)], 2.4, r); B.tube([(k * 32, 28, 5), (k * 29, 30, 16)], 2.4, r)
    B.tube([(-15, 44, 40), (15, 44, 40)], 2.8, r)
    for i in range(5): w = 38 - i * 1.7; B.box(0, -8 + i * 10.4, 12 + i * 2.2, w * 2, 9, 5, wood('#eab56e' if i % 2 else '#dba055'), 2, rot=(.22, 0, 0)); [B.ball(k * (w - 5), -8 + i * 10.4, 14.8 + i * 2.2, 1.5, steel()) for k in (-1, 1)]
def limbs(up, front=False):
    c, m = B.mat(BLUE, .75, bump=.15), B.mat(RED, .8, bump=.4, bump_size=20)
    for k in (-1, 1):
        if up: B.tube([(k * 14, 0, 51), (k * 27, -2, 58), (k * 32, -3, 80)], [6, 6, 5.4], c); B.cyl(k * 32, -3, 80, 6.4, 4, B.mat('#fff6e2', .9), rot=(0, k * .1, 0)); B.ball(k * 32.6, -3, 87, 7, m, .9, .8, 1.1); B.ball(k * 26.6, -4, 86, 2.8, m)
        else: B.tube([(k * 14, 0, 52), (k * 26, -4, 45), (k * 29, -9, 33)], [6.4, 6, 5.4], c); B.cyl(k * 29, -9.4, 32, 6.2, 4, B.mat('#fff6e2', .9)); B.ball(k * 29, -11, 26, 6.8, m)
def body(front=False):
    c = B.mat(BLUE, .75, bump=.15); prof = [(12, 4), (22, 7), (25, 17), (23.4, 30), (21, 44), (15, 57), (6, 62)]; B.lathe(prof, c).scale = (1, .82, 1); w = B.mat('#ffffff', .8)
    B.lathe([(23.9, 31), (24.3, 34), (23.2, 38)], w, curve=False).scale = (1, .83, 1); B.lathe([(24.6, 26), (24.8, 28), (24.2, 30)], B.mat(RED, .8), curve=False).scale = (1, .83, 1); B.ring(0, 0, 8, 22, 2.4, B.mat(B.darker(BLUE, .3), .8)).scale = (1, .82, 1)
    for k in (-1, 1): B.tube([(k * 9, 8, 14), (k * 18, 26, 18), (k * 21, 36, 20)], [8, 7, 6.4], B.mat('#3d4a78', .8)); B.blob([(k * 22, 38, 22, 7), (k * 23, 39, 31, 6.4), (k * 23, 36, 35, 5)], B.mat('#6e3f26', .6, coat=.2), res=1.6)
    if front:
        B.box(0, -19, 34, 2.4, 3, 46, B.mat(B.darker(BLUE, .35), .7), 1)
        for z in (44, 22): B.ball(3.4, -20.6, z, 1.7, B.mat('#f3c34c', .4, coat=.4))
    B.ring(0, 0, 57, 12, 4.6, B.mat('#ffc93a', .85, bump=.6, bump_size=24)).scale = (1.12, .95, 1.1)
def hat(z=0, turn=0):
    m, w = B.mat(RED, .85, bump=.25, bump_size=20), B.mat('#fff4de', .95, bump=.6, bump_size=26); B.lathe([(22.4, 80), (22.6, 88), (19, 97), (11, 104), (0, 106.5)], m, 0, 0, z); n = 26
    for i in range(n): a = 2 * PI * i / n; B.tube([(math.cos(a) * 23, math.sin(a) * 23, 76 + z), (math.cos(a) * 23.4, math.sin(a) * 23.4, 84 + z)], 2.9, w)
    B.rough(B.ball(0, 0, 109 + z, 7.6, w), 1.5, .3, 1, 2)
def head():
    s, h = B.mat('#f6c9a0', .5, soft=.2), B.mat('#7a4526', .6, coat=.15, bump=.3); B.ball(0, 0, 78, 20.4, s); [B.ball(k * 20.6, 0, 74, 4.8, s, .7, .8, 1.2) for k in (-1, 1)]
    B.ball(0, -1.4, 80, 21, h, 1, .99, .94); [B.tube([(x, -19.4 + abs(x) * .22, 74), (x * 1.04, -17.6 + abs(x) * .3, 64 - (i % 2) * 2), (x * 1.02, -14.6 + abs(x) * .3, 59.5 - (i % 2) * 2)], [5, 4.2, 1.2], h) for i, x in enumerate((-15, -9, -3, 3, 9, 15))]
BODY = (-46, -6, 46, 122)
@pic(BODY, 3)
def rider(): body(); limbs(0); head(); hat()
@pic(BODY, 3)
def rider__up(): body(); limbs(1); head(); hat()
@pic((-46, -6, 46, 100), 2.6)
def front(): body(True); limbs(0)
@pic((-46, -6, 46, 100), 2.6)
def front__up(): body(True); limbs(1)
@pic((-10, -30, 54, 20), 2.8)
def tail():
    """The ends of the scarf; they start at (0, 0) and blow to the right."""
    for pts, c in (([(0, 3, 0), (14, 2, 3), (28, 1, -2), (38, 0, 1)], '#ffc93a'), ([(0, 1, -1), (12, 0, -7), (23, -1, -10), (32, -2, -17)], '#f59a2e')): B.tube(pts, [3.4, 4.4, 4.8, 4.4], B.mat(c, .85, bump=.6, bump_size=24)); [B.tube([(pts[-1][0] + 2, pts[-1][1], pts[-1][2] + q), (pts[-1][0] + 7, pts[-1][1], pts[-1][2] + q * 1.4 - 1)], 1.1, B.mat(c, .85)) for q in (-3, 0, 3)]
@pic((-34, -30, 34, 34), 2.6, name='hat')
def hat_alone(): hat(-90)
@pic((-60, -16, 60, 122), 2.6)
def snowed():
    m = snow(); B.rough(B.ball(0, 0, 21, 33, m, 1.24, 1, .8), 1.6, .05, 1, 2); B.rough(B.ball(0, -2, 63, 25, m, 1, 1, .94), 1.2, .06, 2, 2); hat(-1); d = B.mat('#2a2020', .25, coat=.6)
    for q in (-1, 1): B.ball(q * 9, -25.4, 67, 4, d, .9, .5, 1.1); B.ball(q * 9 + 1.2, -28, 69, 1.2, B.mat('#ffffff', .4, glow=.4)); B.ball(q * 15.4, -20, 57, 4.2, B.mat('#f2a0a8', .8), 1, .4, .7); B.tube([(q * 9 - 5 * q, -25, 74), (q * 9 + 4 * q, -24, 77)], 1.2, B.mat('#7a4526', .7)); B.tube([(q * 22, 0, 36), (q * 34, -4, 40), (q * 43, -6, 48)], [6, 5.4, 5], B.mat(BLUE, .8)); B.ball(q * 45, -7, 52, 6.6, B.mat(RED, .85))
    B.tube([(-6, -25.4, 50), (0, -26, 53), (6, -25.4, 50)], 1.3, d); B.ring(0, 0, 41, 19, 4.4, B.mat('#ffc93a', .85, bump=.6, bump_size=24)); heap([(-34, -10, 3, 9), (-20, -16, 2, 10), (28, -12, 3, 10), (40, -4, 2, 7), (4, -18, 1, 9)])

# ---------------------------------------------------------------- gates
SEG = 24
def pole(h, w=13, seg=24):
    """A pole of coloured and white rings, its foot at z = 0. The colour is chosen by the game."""
    n = max(2, round(h / seg * 2)); q = h / n
    for i in range(n): B.cyl(0, 0, q * (i + .5), w / 2, q + .1, B.tint('col', '#e5482f', .35, coat=.5) if i % 2 == 0 else B.mat('#fbfbf6', .4, coat=.4), bevel=0)
for h_ in (72, 108, 144): pic((-18, -14, 18, h_ + 6), 2.4, name='post_%d' % h_)(lambda h=h_: (pole(h), mound(13)))
for m_ in range(1, 6): pic((-16, -13, 16, m_ * 17 + 12), 2.4, name='pole_%d' % m_)(lambda m=m_: (pole(m * 17 + 4, 11, 22), mound(11)))
for w_ in (76, 110, 148): pic((-w_ / 2 - 6, -14, w_ / 2 + 6, 14), 2.2, name='beam_%d' % w_)(lambda w=w_: (B.box(0, 0, 0, w, 14, 18, B.tint('col', '#e5482f', .35, coat=.5), 4), [B.ball(k * (w / 2 - 8), -7, 0, 2.2, steel()) for k in (-1, 1)]))
def gatepost(c):
    B.cyl(0, 0, 82, 5.6, 164, wood('#c08246'), r2=5, bevel=1); [B.cyl(0, 0, 58 - q * 16, 6.1, 7, B.mat(c, .4, coat=.4), rot=(0, .22, 0), bevel=.6) for q in range(3)]; B.cyl(0, 0, 158, 6.4, 5, B.mat(c, .4, coat=.4), bevel=1); heap([(-4, -1, 164, 5), (3, -1, 165, 6)]); heap([(-9, -4, 1, 7), (2, -6, 1, 9), (12, -3, 0, 6), (-16, -1, 0, 4)])
@pic((-26, -14, 26, 176), 2.2)
def gate__red(): gatepost(RED)
@pic((-26, -14, 26, 176), 2.2)
def gate__blue(): gatepost('#3f8fd6')
@pic((-4, -6, 92, 124), 2.2, outline=.8)
def door():
    """One wing of a farm gate, 84 x 114, its hinges on the left; its lower left corner is (0, 0)."""
    for i in range(5): B.box(8.6 + i * 16.8, 2, 56, 15.8, 5, 108 + (i % 2) * 3, wood(('#c08a50', '#b07a42')[i % 2]), 1.8)
    for z in (22, 90): B.box(42, -3, z, 84, 4, 11, wood('#8f6236'), 1.6); [B.ball(8 + k * 17, -5.4, z, 1.8, B.mat('#4a5068', .35, metal=.4)) for k in range(5)]
    B.box(42, -3, 56, 94, 3.6, 10, wood('#8f6236'), 1.6, rot=(0, -.68, 0)); heap([(x, 0, 111 + (k % 2) * 2, 5 + (k * 7 % 3)) for k, x in enumerate(range(5, 84, 9))])
def board(w, h):
    B.box(0, 0, 0, w, 7, h, B.tint('col', '#ffe2a6', .7, bump=.1, bump_size=8), 5); d = B.tint('edge', '#c98d47', .6); q, p = w / 2 - 4.4, h / 2 - 4.4
    for k in (-1, 1): B.box(0, -4, k * p, w - 7, 2.4, 2, d, .9); B.box(k * q, -4, 0, 2, 2.4, h - 7, d, .9)
    r = random.Random(int(w)); L = [(-w / 2 + 3 + i * (w - 6) / 13, 0, h / 2 + 1.5 + r.uniform(-.8, 1.2), r.uniform(4.6, 7)) for i in range(14)]; heap(L + [(x + 3, -3, h / 2 - 2 - r.uniform(0, 3.4), 3.2) for x, _, _, q in L[::3]])
@pic((-80, -42, 80, 60), 2.2)
def board__sign():
    for k in (-1, 1): B.tube([(k * 56, 0, 32), (k * 56, 0, 54)], 1.8, B.mat('#7a5a44', .8))
    board(146, 68)
@pic((-78, -60, 78, 64), 2.2)
def board__trail(): board(142, 106)
@pic((-256, -14, 256, 192), 1.5)
def finish():
    for k in (-1, 1): B.cyl(k * 236, 0, 86, 7, 172, wood('#c08246'), bevel=1.5); [B.cyl(k * 236, 0, 20 + q * 22, 7.6, 10, B.mat(RED if q % 2 else '#ffffff', .4, coat=.4), bevel=.6) for q in range(5)]; heap([(k * 236 - 9, -4, 1, 10), (k * 236 + 4, -8, 1, 12), (k * 236 + 14, -3, 0, 7)]); B.ball(k * 236, 0, 176, 8, B.mat(GOLD, .25, coat=.6, metal=.3))
    B.box(0, 0, 145, 474, 8, 47, B.mat(RED, .55, coat=.3), 5)
    for i in range(24):
        for q in (0, 1):
            if (i + q) % 2: B.box(-224 + i * 19.5, -4, 160.5 - q * 8, 19.2, 2, 8, B.mat('#ffffff', .5), .4)
    heap([(-230 + i * 23, 0, 169 + (i * 7 % 3), 7 + (i * 5 % 4)) for i in range(21)])
@pic((-26, -4, 26, 46), 2.6)
def flag__red(): B.cyl(0, 0, 20, 1.5, 42, B.mat('#8a5a3c', .7)); B.flat([(1, 40), (20, 33), (1, 24)], 3, B.mat(RED, .7), bevel=1); B.ball(0, 0, 42, 2.4, B.mat('#fffaf0', .5))
@pic((-26, -4, 26, 46), 2.6)
def flag__gold(): B.cyl(0, 0, 20, 1.5, 42, B.mat('#8a5a3c', .7)); B.flat([(1, 40), (20, 33), (1, 24)], 3, B.mat('#f6c02c', .7), bevel=1); B.ball(0, 0, 42, 2.4, B.mat('#fffaf0', .5))
def lampost(c):
    d = B.mat('#4a3630', .6, coat=.2); B.cyl(0, 0, 18, 2.2, 38, d); B.box(0, 0, 36, 17, 14, 3, d, 1); B.box(0, 0, 46, 13, 11, 17, B.mat(c, .4, glow=1.), 2); [B.box(k * 7, -5, 46, 1.8, 1.8, 18, d, .6) for k in (-1, 0, 1)]; B.lathe([(12, 55), (8, 59), (2, 65), (0, 66)], d, n=4, curve=False, smooth=False, rot=(0, 0, PI / 4)); heap([(-4, 0, 60, 3.6), (3, 0, 61, 4)]); mound(12)
@pic((-20, -14, 20, 72), 2.6)
def lamp__gold(): lampost('#ffd25a')
@pic((-20, -14, 20, 72), 2.6)
def lamp__orange(): lampost('#ff9a5a')
@pic((-78, -20, 78, 66), 2.2, 24)
def ramp():
    """A ramp of ice blocks and snow; its foot is on z = -10, its edge 40 higher and farther away."""
    b, d = B.mat('#bfe2f8', .25, coat=.6, soft=.2), B.mat('#5aa8e0', .4, coat=.5); B.flat([(-58, -8), (-50, -8), (50, -8), (58, -8), (49, 36), (-49, 36)], 20, b, y=24, bevel=4); B.box(0, 12, 38, 102, 26, 9, d, 3.4); B.box(0, 13, 9, 98, 5, 44, B.mat('#eaf6ff', .8), 3)
    for z in (4, 20): B.flat([(0, z + 12), (24, z - 2), (18, z - 8), (0, z + 2), (-18, z - 8), (-24, z - 2)], 6, B.mat('#f7932e', .4, coat=.4), y=8, bevel=1.4)
    heap([(-58, 6, -8, 10), (-46, 0, -9, 8), (57, 6, -8, 10), (46, -1, -9, 8), (-20, -2, -11, 7), (18, -2, -11, 7)]); heap([(-48, 12, 44, 5), (-38, 12, 45, 4), (44, 12, 44, 5)])

# ---------------------------------------------------------------- penguin, Yeti
def bird(oh=False):
    m = B.mat('#33456a', .55, coat=.35); w = B.mat('#fffaf0', .8); o = B.mat('#f6a02c', .5, coat=.3); B.lathe([(0, 2), (20, 4), (29, 22), (29, 44), (23, 62), (22, 76), (14, 87), (0, 90)], m).scale = (1, .82, 1); B.ball(3, -9, 34, 22, w, .95, .9, 1.32); B.ball(3, -6, 70, 18.6, w, 1, .82, .8)
    for k in (-1, 1): B.ball(4 + k * 7, -20.6, 70, 4.2 if oh else 3.2, B.mat('#1c2436', .15, coat=1), .9, .6, 1.2); B.ball(5 + k * 7, -23, 71.8, 1.1, B.mat('#ffffff', .4, glow=.5)); B.ball(4 + k * 12.4, -18, 61, 3.4, B.mat('#f4a6b0', .8), 1, .5, .7); B.tube([(k * 25, 0, 56), (k * (40 if oh else 34), -2, 46 if oh else 40), (k * (52 if oh else 36), -3, 50 if oh else 22)], [6, 8, 3], m)
    B.lathe([(6, 0), (5, 4), (0, 11)], o, 4, -20, 61, rot=(PI / 2 + .3, 0, 0)); r = B.mat(RED, .85, bump=.5, bump_size=24); B.ring(0, 0, 51, 23, 4.6, r).scale = (1, .84, 1); B.tube([(12, -20, 50), (17, -24, 40), (18, -23, 31)], [4.4, 5, 5], r)
@pic((-58, -4, 58, 96), 2.4)
def penguin(): bird()
@pic((-64, -4, 66, 96), 2.4)
def penguin__oh(): bird(True)
@pic((-16, -8, 16, 10), 2.6)
def foot(): m = B.mat('#f6a02c', .5, coat=.3); B.ball(0, 4, 0, 6, m, 1.3, 1.2, .7); [B.ball(q * 6, -4, -2, 4, m, .9, 1.3, .7) for q in (-1, 0, 1)]
FUR = lambda: B.mat('#eef6ff', .95, soft=.1, second='#d8e8f8'); SKY = lambda: B.mat('#7fb0dc', .55, coat=.25)
def shag(cx, cz, rx, ry, rz, n=9, lo=-1., hi=.92, s=1., skip=None):
    """A shape covered with locks of fur that hang down."""
    m = FUR(); B.ball(cx, 0, cz, 1, m, rx * .93, ry * .93, rz * .95); g = PI * (3 - math.sqrt(5)); N = int(n * n * 1.5)
    for i in range(N):
        v = lo + (hi - lo) * (i + .5) / N; q = math.sqrt(1 - v * v); a = i * g; x, y, z = cx + math.cos(a) * q * rx, math.sin(a) * q * ry, cz + v * rz
        if y > ry * .5 or (skip and skip(x, y, z)): continue
        ox, oy = math.cos(a) * q, math.sin(a) * q; B.tube([(x - ox * 2, y - oy * 2, z + 4 * s), (x + ox * 1.6 * s, y + oy * 1.6 * s, z), (x + ox * 2.4 * s, y + oy * 2.4 * s, z - 6 * s)], [2.4 * s, 3.4 * s, .7 * s], m)
def toes(k, x, z, r):
    B.ball(k * x, -8, z, r, SKY(), 1.1, 1.3, .72); [B.ball(k * x + q * 5.4, -8 - r * 1.1, z + (0 if r < 13 else 1), 3.2, B.mat('#dcefff', .5, coat=.3), 1, .8, 1) for q in (-1, 0, 1)]
YB = (-52, -14, 52, 82)
@pic(YB, 2.6)
def yeti(): [toes(k, 14, 5, 12) for k in (-1, 1)]; shag(0, 40, 30, 22, 35); B.ball(1, -10, 29, 18, B.mat('#ffffff', .95), 1, .82, 1.12)
@pic(YB, 2.6)
def yeti__sit(): shag(0, 25, 31, 24, 30); B.ball(1, -12, 16, 17, B.mat('#ffffff', .95), 1, .82, 1.05); [toes(k, 25, 6, 13) for k in (-1, 1)]
@pic((-34, -30, 34, 34), 2.8)
def yhead():
    """Its middle is the middle of the face; eyes, brows and mouth are drawn by the game."""
    horn = B.mat('#f4dfae', .5, coat=.3)
    for k in (-1, 1): B.tube([(k * 14, 2, 16), (k * 20, 2, 25), (k * 28, 1, 29)], [6, 4.4, 1.2], horn)
    shag(0, 0, 26, 21, 23, 8, s=.86, skip=lambda x, y, z: y < -4 and (x / 18) ** 2 + ((z + 1) / 15.5) ** 2 < 1); B.ball(0, -10, -1, 17, B.mat('#a9d2f2', .7, soft=.15), 1.02, .72, .88); [B.tube([(k * 5, -15, 21), (k * 2, -21, 15), (k * -1, -21, 11)], [3.6, 3.4, .8], FUR()) for k in (-1, 0.2, 1)]
ARMS = {'down': [(25, 50), (36, 38), (37, 23)], 'up': [(24, 50), (40, 66), (41, 89)], 'cross': [(26, 48), (35, 36), (9, 34)], 'hold': [(26, 48), (36, 36), (20, 28)]}
def arms(kind):
    for k in (-1, 1):
        p = ARMS['down' if kind == 'point' else kind] if not (kind == 'point' and k > 0) else [(24, 50), (40, 56), (56, 62)]; y = (-4, -10, -26) if kind in ('cross', 'hold') else (-3, -6, -9); pts = [(k * x, yy, z) for (x, z), yy in zip(p, y)]; B.tube(pts, [7, 7.4, 6.6], FUR()); r = random.Random(3)
        for i in range(26): t = .1 + .8 * i / 26; a = i * 2.4; j = 0 if t < .5 else 1; u = t * 2 - j; q = [pts[j][n] * (1 - u) + pts[j + 1][n] * u for n in range(3)]; dx, dy = math.cos(a) * 5.6, math.sin(a) * 5.6; B.tube([(q[0] + dx, q[1] + dy, q[2] + 4), (q[0] + dx * 1.4, q[1] + dy * 1.4, q[2]), (q[0] + dx * 1.5, q[1] + dy * 1.5, q[2] - 5)], [2, 2.8, .6], FUR())
        x, yy, z = pts[2]; B.ball(x, yy - 2, z, 8.6, SKY(), 1, .9, .95); [B.ball(x + (q * 4.4 if kind != 'point' or k < 0 else 7), yy - 6, z + ((5 if kind == 'up' else -5) if kind != 'point' or k < 0 else q * 4), 3, SKY()) for q in (-1, 0, 1)]
for n_ in ('down', 'up', 'point', 'cross', 'hold'): pic((-58, 0, 70, 106), 2.4, name='yarms_' + n_)(lambda n=n_: arms(n))

# ---------------------------------------------------------------- loads and the rest
@pic((-46, -4, 46, 58), 2.6)
def basket():
    """The basket of a passenger: its rim is at z = 43, its foot at z = 12, 68 wide."""
    a, b = B.mat('#dba560', .75, bump=.4, bump_size=30), B.mat('#bd8340', .75, bump=.4, bump_size=30); n = 26
    for j in range(5):
        z, R = 15 + j * 5.4, 28 + j * 1.5
        for k in range(n):
            t = 2 * PI * k / n
            if t < PI - .2: continue
            q = R + (1.2 if (k + j) % 2 else -.6); B.box(math.cos(t) * q, math.sin(t) * q * .7, z, 2 * PI * R / n + 1.4, 3, 5.6, a if (k + j) % 2 else b, 1.7, rot=(0, 0, t + PI / 2))
    B.tube([(math.cos(PI + PI * i / 20) * 36, math.sin(PI + PI * i / 20) * 25, 43) for i in range(21)], 3.2, B.mat('#f0c37c', .6, bump=.5, bump_size=30)); [B.tube([(k * 27, -14, 42), (k * 24, -18, 26), (k * 22, -15, 13)], 1.9, B.mat('#8a5426', .7)) for k in (-1, 1)]
@pic((-54, -54, 54, 54), 1.6, 0)
def box():
    """A box of 100 x 100, its wood in the colour of the game."""
    w, d = B.tint('col', '#d3924c', .7, bump=.3, bump_size=4), B.tint('edge', '#a66a30', .7, bump=.2); B.box(0, 6, 0, 94, 20, 94, w, 3); [B.box(0, -4, z, 78, 3, 24, w, 1.4) for z in (-27, 0, 27)]
    B.box(0, -7, 0, 104, 5, 13, d, 1.4, rot=(0, -PI / 4, 0))
    for k in (-1, 1): B.box(k * 42.5, -8, 0, 13, 7, 98, d, 2.4); B.box(0, -8, k * 42.5, 98, 7, 13, d, 2.4)
    [B.ball(a * 42, -12, c * 42, 2.6, steel()) for a in (-1, 1) for c in (-1, 1)]
@pic((-70, -14, 70, 118), 2.)
def cloth():
    """A big cloth over the load, tied with a rope; the ground is z = 0."""
    m = B.mat('#c8506f', .9, bump=.2, bump_size=6, second='#b84262'); n = 90; prof = [(1.06, 0), (1.03, 18), (.98, 44), (.94, 72), (.86, 90), (.62, 101), (.3, 104), (0, 104.5)]; vs, fs = [], []; pp = []
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]): pp += [(r0 + (r1 - r0) * k / 5, z0 + (z1 - z0) * k / 5) for k in range(5)]
    pp.append(prof[-1])
    for r, z in pp:
        for k in range(n): t = 2 * PI * k / n; f = 1 + .045 * math.sin(t * 13) * (1 - z / 110) + .02 * math.sin(t * 5 + 1); vs.append((56 * r * f * abs(math.cos(t)) ** .72 * (1 if math.cos(t) > 0 else -1), 34 * r * f * abs(math.sin(t)) ** .72 * (1 if math.sin(t) > 0 else -1), z + math.sin(t * 13 + 1) * 1.6 * (1 - z / 110)))
    for i in range(len(pp) - 1):
        for k in range(n): q = (k + 1) % n; fs.append((i * n + k, i * n + q, (i + 1) * n + q, (i + 1) * n + k))
    me = B.bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); me.update(); B._add(me, m); rope = B.mat('#f0d294', .8, bump=.6, bump_size=30); B.tube([(56.5 * math.cos(t) ** 1 * 1.0, -35 * math.sin(t) - 1.4, 17) for t in [PI * i / 24 for i in range(25)]], 2.4, rope)
    B.ball(0, -37, 17, 4.6, rope); B.tube([(0, -38, 17), (-9, -40, 10), (-13, -40, 3)], 1.9, rope); B.tube([(0, -38, 17), (8, -40, 11), (11, -40, 2)], 1.9, rope)
@pic((-44, -12, 44, 12), 2.4)
def log():
    m = B.mat('#a8692c', .85, bump=.7, bump_size=7, second='#8a5224'); B.cyl(0, 0, 0, 8, 70, m, rot=(0, PI / 2, 0), bevel=1); B.cyl(-35.4, 0, 0, 7, 2, B.mat('#eebd7c', .7), rot=(0, PI / 2, 0)); [B.ring(-36.6, 0, 0, r, .5, B.mat('#c08a4c', .7), rot=(0, PI / 2, 0)) for r in (2.2, 4.6)]; B.tube([(14, -6, 5), (20, -8, 11)], [2.6, 2], m); heap([(-14, -2, 7, 4), (-6, -2, 8, 4.4), (24, -1, 7, 4)])
@pic((-20, -30, 20, 6), 3)
def cabin():
    """The cabin of the lift, hanging at (0, 0)."""
    r = B.mat(RED, .35, coat=.6); B.box(0, 0, -5, 2.4, 2.4, 10, steel(), .8); B.cyl(0, 0, 0, 2.6, 3, steel(), rot=(PI / 2, 0, 0)); B.box(0, 0, -17, 22, 14, 15, r, 4.6); B.box(0, -5.4, -15.6, 17, 4, 7, B.mat('#c8ecfa', .1, coat=1, glow=.15), 1.6); B.box(0, 0, -9, 24, 16, 2.6, B.mat('#fff4e0', .6), 1.2); B.box(0, -7.2, -15.6, 1.4, 1, 7, r, .3)
@pic((-32, -72, 32, 4), 2.8)
def chair():
    """The chair of the lift, hanging at (0, 0): the back and the seat; the child's face is drawn between."""
    r = B.mat(RED, .4, coat=.5); B.tube([(0, 6, 0), (0, 6, -26)], 1.8, steel()); B.box(0, 6, -43, 44, 5, 27, r, 5); B.ball(0, -2, -45, 11, B.mat(BLUE, .8), 1, .8, 1.1)
    for k in (-1, 1): B.tube([(k * 6, -4, -53), (k * 8, -14, -56), (k * 8.6, -15, -65)], [4.6, 4, 3.6], B.mat('#3d4a78', .8)); B.ball(k * 9, -17, -67, 4.4, B.mat('#6e3f26', .6), 1, 1.3, .8); B.tube([(k * 23, 5, -36), (k * 25, -12, -42), (k * 24, -12, -53)], 1.6, steel())
    B.box(0, -4, -55, 50, 22, 5, r, 2.4)

if __name__ == '__main__':
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else P): f, box_, px, pitch, k = P[n]; B.render(n, f, sys.argv[1], box=box_, px=px * float(os.environ.get('PXK', 1)), pitch=pitch, **k); print(n, flush=True)
