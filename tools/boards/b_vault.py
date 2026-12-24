"""The pictures of The Card Vault (src/ui/deep/vault_art2.js, atlas b_vault): what is drawn on the cards, the candle, the round door (brass for the Village, crystal for the cave).
  tools/boards/blend.sh tools/boards/b_vault.py <folder> [names]      then python3 tools/boards/pack.py <folder> assets/ui/boards/b_vault
Key, bat, shield and potion come from b_wood.py, so that the cards look like the ones of the old game."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B, b_wood as V
pi, cos, sin = math.pi, math.cos, math.sin
FACE = (pi / 2, 0, 0)


def gold(c='#f0b43a', r=.3): return B.mat(c, r, coat=.5, metal=.35)
def ink(): return B.mat('#2a1c30', .2, coat=1)
def eyes(x, z, y, r=4.4, look=0):
    for q in (-1, 1): B.ball(q * x, y, z, r, B.mat('#fffdf4', .2, coat=1), 1, .6, 1.15); B.ball(q * x + look, y - r * .5, z - .4, r * .55, ink(), 1, .5, 1.1); B.ball(q * x + look + r * .2, y - r * .8, z + r * .25, r * .2, B.mat('#ffffff', .2, glow=.8))
def cheeks(x, z, y, c='#f2a0b0'): [B.ball(q * x, y, z, 3.6, B.mat(c, .7), 1, .4, .7) for q in (-1, 1)]


def ghost():
    m = B.mat('#ccd8fa', .5, coat=.4, soft=.3, glow=.08); balls = [(0, 0, 12, 24), (0, 0, 2, 24), (0, 0, -8, 23)] + [(cos(i * pi / 3) * 14, sin(i * pi / 3) * 9, -25 - (i % 2) * 4, 9.5) for i in range(6)] + [(-27, -4, -2, 7), (27, -4, 2, 7), (-32, -6, 3, 5.4), (32, -6, 8, 5.4)]
    B.blob(balls, m, res=1.3); [B.ball(q * 9, -24.4, 13, 4.6, ink(), 1, .6, 1.4) for q in (-1, 1)]; [B.ball(q * 9 + 1.3, -27.6, 16, 1.5, B.mat('#ffffff', .2, glow=1)) for q in (-1, 1)]; B.ball(0, -25.6, 1.6, 4.6, B.mat('#5a4a78', .5), 1, .5, 1.25); cheeks(16, 5, -22.6, '#f4a4c8')


def person(skin='#f4c89c'): B.ball(0, 0, 4, 25, B.mat(skin, .55, soft=.35), 1, .92, .98); B.ball(0, -23, 1, 3.4, B.mat(B.darker(skin, .1), .55, soft=.3)); [B.ball(q * 24.6, 1, 3, 5.4, B.mat(skin, .55, soft=.3), .6, 1, 1.1) for q in (-1, 1)]
def doctor():
    person(); hair = B.mat('#cfd3dc', .7, bump=.4, bump_size=12); w = B.mat('#ffffff', .55, coat=.15)
    B.blob([(-21, 5, 14, 9), (21, 5, 14, 9), (-24, 7, 3, 7.4), (24, 7, 3, 7.4), (-14, 4, 23, 10), (14, 4, 23, 10), (0, 9, 20, 17), (0, 12, 0, 19)], hair, res=1.4)
    B.lathe([(18, 0), (22, 3), (23, 11), (18, 16), (0, 18)], w, 0, 2, 24, curve=False, rot=(.12, 0, 0)); r = B.mat('#e0463c', .4, coat=.5); B.box(0, -21.2, 33.4, 10.4, 2.4, 3.6, r, .8); B.box(0, -21.2, 33.4, 3.6, 2.4, 10.4, r, .8)
    eyes(9, 7, -20.6, 4); [B.ring(q * 9, -23.4, 7, 7.2, 1.1, B.mat('#4a5a9a', .3, coat=.8), rot=FACE) for q in (-1, 1)]; B.tube([(-2, -24, 8), (2, -24, 8)], 1, B.mat('#4a5a9a', .3)); B.tube([(-7, -21.6, -7), (0, -22.6, -10), (7, -21.6, -7)], 1.3, B.mat('#a8443c', .5)); cheeks(16, -2, -18)
    B.lathe([(25, -40), (22, -28), (12, -20), (0, -18)], w); B.tube([(-12, -18, -24), (-8, -23, -33), (0, -24, -37), (8, -23, -33), (12, -18, -24)], 1.5, B.mat('#3f5a78', .4)); B.cyl(0, -25, -38, 4, 3, B.mat('#c8d4e2', .25, metal=.6), rot=FACE)
def thief():
    person('#eebf92'); cap = B.mat('#39466e', .8, bump=.5, bump_size=18); B.lathe([(25.6, 11), (26.4, 15), (24, 27), (14, 36), (0, 39)], cap, 0, 2, 0); B.ring(0, 2, 14, 25.2, 3.6, B.mat('#e0a83a', .7)); m = B.mat('#24202e', .6)
    B.ball(0, -7, 7.4, 21.6, m, 1.06, .86, .42); eyes(9, 7.4, -24, 4.6, 1.6); B.tube([(-8, -21.6, -7), (1, -22.8, -9.6), (9, -20.8, -5)], 1.3, B.mat('#8a4034', .5)); [B.ball(x, -21.4 + abs(x) * .12, z, .9, B.mat('#8a6a50', .8)) for x, z in ((-8, -13), (-3, -15), (4, -15), (9, -12), (0, -12.4))]
    st = B.mat('#f4efe4', .7), B.mat('#39466e', .7)
    for i in range(3): B.lathe([(16 + i * 4, -26 - i * 5), (19 + i * 4, -28.6 - i * 5), (19 + i * 3.6, -31.4 - i * 5)], st[i % 2], curve=False)
    B.ball(0, 0, -30, 14, st[0], 1.2, 1, .7); g = B.mat('#c09058', .85, bump=.5, bump_size=20); B.ball(27, -9, -24, 11.6, g, 1, .9, 1.05); B.cyl(25, -9, -12, 4.4, 5, g, r2=6.6); B.ring(25.4, -9, -13.6, 4.8, 1.3, B.mat('#8a5a2a', .7)); B.star(27, -19.6, -25, 6, gold('#ffd968'), 2, .5, 5, .6)
def wind():
    c = B.mat('#f2f8ff', .6, soft=.3); B.blob([(-16, 4, 12, 15), (2, 4, 18, 19), (20, 4, 11, 14), (0, 4, 5, 17), (-27, 5, 4, 9), (30, 5, 4, 8)], c, res=1.4); [B.tube([(q * 9 - 5, -15.4, 13), (q * 9 - 1, -16.6, 15.4), (q * 9 + 3, -15.4, 13)], 1.3, ink()) for q in (-1, 1)]
    B.ball(-1, -14.4, 3.4, 3.4, B.mat('#5a6a9a', .6), 1.1, .5, 1); cheeks(15, 7, -12.6, '#f6b8c4'); b = B.mat('#7fc4f0', .25, coat=.8)
    B.tube([(-36, -8, -12), (-14, -10, -9), (10, -10, -13), (27, -9, -10), (33, -9, -17), (26, -9, -22), (21, -9, -17)], [1.6, 2.6, 3, 2.8, 2.6, 2.2, 1.4], b); B.tube([(-28, -8, -24), (-10, -9, -21), (6, -9, -25), (14, -9, -30), (8, -9, -34), (3, -9, -30)], [1.4, 2.4, 2.6, 2.4, 2, 1.2], b); B.tube([(16, -8, -33), (26, -8, -30), (36, -8, -32)], [1.2, 2, 1.2], b)
def cloak():
    r, d, g = B.mat('#c23a54', .6, bump=.15, bump_size=6), B.mat('#7a2038', .7), gold(); P = [(-9, 32), (9, 32), (17, 24), (24, 4), (34, -32), (22, -36), (11, -32), (0, -37), (-11, -32), (-22, -36), (-34, -32), (-24, 4), (-17, 24)]; B.flat(P, 10, r, bevel=4, curve=True)
    for x0, x1 in ((-5, -21), (5, 21), (-1.6, -8), (1.6, 8)): B.tube([(x0, -5, 22), ((x0 + x1) / 2 * 1.04, -6.6, -4), (x1, -5.6, -30)], [1.4, 2.8, 3.8], r)
    B.lathe([(12, 26), (17, 31), (16, 41), (9, 47), (0, 48)], r, 0, 3, 0); B.ball(0, -10, 37, 9.6, d, 1, .6, 1.1); B.ball(0, -10.4, 27, 5, g, 1, .7, 1); B.ball(0, -14, 27, 2.6, B.mat('#58c8e8', .1, coat=1, glow=.4)); [B.star(x, -8.6, z, 4.6, g, 1.6, .5, 5, .5) for x, z in ((-15, -10), (14, -20), (-22, -28), (9, 4))]
def mirror():
    g = gold('#e8a63a')
    n = 40; B.tube([(cos(2 * pi * i / n) * 22, 0, 12 + sin(2 * pi * i / n) * 26) for i in range(n)], 4.6, g, closed=True); B.flat([(cos(2 * pi * i / n) * 21, 12 + sin(2 * pi * i / n) * 25) for i in range(n)], 3, B.mat('#bfe6f6', .08, coat=1, glow=.25), y=1, bevel=.6)
    for a, b, w in ((-12, 6, 2.6), (-5, 13, 1.6)): B.tube([(a, -2.4, 4 + b * .2), (a + 14, -2.4, 26 + b * .2)], w, B.mat('#ffffff', .2, glow=.5, alpha=.75))
    B.lathe([(5, -16), (4, -22), (5.4, -28), (4.4, -36), (6.4, -41), (0, -44)], g); B.ball(0, -2, 39.6, 5.4, B.mat('#e0506a', .1, coat=1, glow=.2)); [B.ball(q * 22, -3, 12, 3.8, B.mat('#58b8e0', .1, coat=1, glow=.2)) for q in (-1, 1)]
def bell():
    g = gold('#f4b83a', .24); B.lathe([(31, -24), (32, -21), (26, -14), (21, -2), (19, 12), (14, 22), (7, 26), (0, 27)], g); B.ring(0, 0, -21, 30.4, 2.6, gold('#d8902a')); B.ring(0, 0, 7, 20.4, 1.8, gold('#d8902a')); B.ball(0, -4, -27, 7.4, gold('#c07a24')); B.ring(0, 0, 31, 6, 2.6, gold('#d8902a'), rot=FACE)
    r = B.mat('#d8405a', .5, coat=.3); [B.flat([(0, 0), (q * 15, 9), (q * 17, -4)], 4, r, y=-9, z=27, bevel=1.8) for q in (-1, 1)]; B.ball(0, -10, 27, 4.4, r)
def star_():
    g = gold('#ffc83a', .22); B.cyl(0, 6, 0, 37, 4, B.mat('#c8782a', .4, coat=.4), rot=FACE, bevel=1.6, n=64); B.ring(0, 2, 0, 35, 3, g, rot=FACE); [B.tube([(cos(a) * 26, 2, sin(a) * 26), (cos(a) * 32, 2, sin(a) * 32)], 1.4, B.mat('#ffeaa0', .3, glow=.4)) for a in [i * pi / 6 for i in range(12)]]; B.star(0, -4, 1, 27, g, 10, .5, 5, 3.4); B.ball(-7, -11, 7, 2.6, B.mat('#ffffff', .2, glow=1), 1.4, .4, .7, (0, .6, 0))

def wax():      # one piece: from z 0 to 15, 19 wide each side; a little drop runs over the edge
    m = B.mat('#fff0d2', .5, coat=.35, soft=.5); B.lathe([(17.6, 0), (19, 2.4), (19, 12.6), (17.8, 15), (0, 15.4)], m, curve=False); B.ring(0, 0, .6, 17.8, .9, B.mat('#e0b684', .7)); B.ball(-9, -17, 11, 2.6, m, 1, .7, 1.7); B.ball(7, -17.6, 9.4, 2.2, m, 1, .7, 2)
def stick(cold=False):      # the candle stands on (0, -6): the top of the small plate
    g = gold('#e2a040') if not cold else B.mat('#7fd0d8', .14, coat=1, glow=.12); d = gold('#b87428') if not cold else B.mat('#4a98ac', .2, coat=.8); B.lathe([(0, -17), (34, -16), (37, -12), (36, -10), (30, -12), (10, -12), (9, -9), (22, -7.4), (23, -5.6), (0, -5.4)], g, curve=False); B.ring(35, 0, -10, 6.6, 2, d, rot=FACE)

# levels 4 and 5: the cards that change cards, the Warden and what he lost
def broom():
    w = B.mat('#a9683a', .55, coat=.3, bump=.2, bump_size=4); st = [B.mat(c, .8) for c in ('#f2c45a', '#e6b044', '#f8d47a')]; a = .5; g = lambda x, z: (x * cos(a) + z * sin(a), -x * sin(a) + z * cos(a))
    T = lambda pts, r, m: B.tube([(g(x, z)[0] - 2, y, g(x, z)[1] + 2) for x, y, z in pts], r, m); T([(0, 0, 44), (0, 0, 0), (0, 0, -10)], 3.6, w)
    for i in range(26): u = (i % 13 - 6) / 6; y = -5 if i < 13 else 4; T([(u * 6, y * .6, -6), (u * 12, y, -22), (u * 21, y * 1.2, -43 + abs(u) * 5)], [2.4, 3, 1.7], st[i % 3])
    T([(-9, -7, -14), (0, -10, -14.6), (9, -7, -14)], 2.6, B.mat('#d8405a', .5, coat=.4)); T([(-10.6, -7.4, -20), (0, -11, -20.6), (10.6, -7.4, -20)], 2.6, B.mat('#d8405a', .5, coat=.4))
    [B.ball(x, -6, z, r, B.mat('#e4dcee', .8, soft=.3)) for x, z, r in ((24, -31, 7), (33, -34, 5), (30, -25, 4.4), (39, -37, 3))]
def wand():
    B.tube([(-28, 0, -34), (10, 0, 6)], 4.6, B.mat('#5a3a8c', .25, coat=1)); g = gold(); [B.tube([(x, 0, z), (x + 5, 0, z + 5.2)], 5.8, g) for x, z in ((-30, -36), (3, -1.4))]
    B.star(17, -3, 15, 22, gold('#ffcf3a', .22), 10, .5, 5, 3, rot=(0, .3, 0)); s = B.mat('#ffffff', .2, glow=1.2); [B.star(x, -7, z, r, s, 2, .3, 4, .5) for x, z, r in ((-16, 27, 9), (36, -14, 8), (-4, 39, 5), (39, 37, 5), (-32, 8, 5))]
def moon():
    n = 24; A = [1.0 + i * (2 * pi - 2.0) / n for i in range(n + 1)]; B.tube([(cos(t) * 25 - 2, 0, sin(t) * 29) for t in A], [1.6 + 11.4 * math.sin(pi * i / n) ** .8 for i in range(n + 1)], B.mat('#ffd866', .35, coat=.5, glow=.12))
    B.tube([(-32, -11.6, 4), (-28, -13, 1), (-24, -12.4, 4)], 1.4, ink()); B.ball(-32, -10, -5, 3, B.mat('#f4a08a', .7), 1, .4, .7); B.tube([(-27, -12.6, -8), (-24, -12.6, -10.4), (-21, -11, -8.6)], 1.3, B.mat('#a8603a', .5))
    b = B.mat('#8fb0ff', .3, coat=.6, glow=.15)
    for x, z, r in ((7, -6, 5), (21, 7, 7), (33, 24, 7.4)): B.tube([(x - r, -4, z + r), (x + r, -4, z + r), (x - r, -4, z - r), (x + r, -4, z - r)], r * .27, b, smooth=False)
def copycat():
    c, d, w = B.mat('#f09a4a', .7, soft=.2, bump=.25, bump_size=14), B.mat('#c86c26', .7), B.mat('#fff2dc', .7, soft=.2); B.blob([(0, 2, 6, 25), (-9, 0, -2, 18), (9, 0, -2, 18), (0, 6, -26, 19), (-10, 2, -34, 11), (10, 2, -34, 11)], c, res=1.5)
    for q in (-1, 1): B.lathe([(11, 0), (7, 12), (0, 22)], c, q * 17, 1, 22, rot=(0, q * .32, 0)); B.lathe([(6, 0), (3.6, 8), (0, 14)], B.mat('#f7b8a8', .7), q * 17.4, -7, 23, rot=(0, q * .32, 0)); B.ball(q * 6, -21, -5.4, 7.4, w, 1, .6, .8); [B.tube([(q * 13, -22, -4 + k), (q * 32, -20, -6 + k * 2.4)], .8, B.mat('#fffaf0', .4)) for k in (0, 3)]; B.tube([(q * 15, -17, -20), (q * 20, -20, -30), (q * 12, -24, -34)], 5, c)
    [B.tube([(x, -18, 29 - abs(x) * .3), (x * .9, -22.6, 20)], 1.9, d) for x in (-7, 0, 7)]; eyes(9.6, 6, -20.6, 6.4, 1.8); B.ball(0, -25.4, -1.4, 2.4, B.mat('#e0607a', .4, coat=.6), 1.3, .7, .9); [B.tube([(0, -26.4, -4.6), (q * 2.6, -26.6, -7), (q * 6.4, -25, -5.4)], 1.1, ink()) for q in (-1, 1)]
    B.box(0, -27, -35, 22, 1.6, 15, B.mat('#fffbee', .6), .8); B.box(5.6, -28.2, -35, 6.4, .6, 9, B.mat('#8a6cc8', .5), .5); B.box(-5.6, -28.2, -35, 6.4, .6, 9, B.mat('#8a6cc8', .5), .5)
def warden():
    s, d, g = B.mat('#a9b6cc', .28, coat=.5, metal=.45), B.mat('#6d7a94', .35, coat=.4, metal=.45), gold(); B.lathe([(27, -40), (28, -36), (25, -30), (25, 4), (23, 18), (15, 29), (0, 34)], s); B.lathe([(29, -44), (30, -40), (27, -34)], g, curve=False); B.box(0, -23, 3, 40, 8, 13, B.mat('#1c1626', .8), 4)
    [B.ball(q * 9, -27.6, 3, 4, B.mat('#ffe27a', .2, glow=1.2), 1, .5, 1.1) for q in (-1, 1)]; B.tube([(-22, -17, 12), (0, -27, 12), (22, -17, 12)], 2.6, d); B.tube([(-22, -17, -6), (0, -27, -6), (22, -17, -6)], 2.6, d); B.tube([(0, -26, 12), (0, -17, 27), (0, 2, 35)], 2.2, g)
    [B.box(x, -25 + abs(x) * .34, -20, 2.6, 3, 13, B.mat('#2a2234', .8), 1) for x in (-14, -7, 0, 7, 14)]; m = B.mat('#e4e0ee', .75, soft=.2, bump=.3, bump_size=14); B.blob([(q * x, -26 + x * .4, -9 - x * .12, r) for q in (-1, 1) for x, r in ((4, 4.8), (10, 5), (16, 4), (21, 2.8))], m, res=1.2)
    B.tube([(0, 2, 34), (6, 5, 44), (20, 8, 45), (32, 9, 35), (35, 9, 25)], [4.4, 7, 7.6, 6.4, 2.6], B.mat('#d8385a', .7, soft=.2, bump=.4, bump_size=12))
def eraser():
    a = (0, -.42, 0); u, v = (cos(.42), sin(.42)), (-sin(.42), cos(.42)); at = lambda t, h=0: (t * u[0] + h * v[0], t * u[1] + h * v[1])
    for t, w, m in ((-20, 30, B.mat('#f08aa4', .7, soft=.35)), (14, 42, B.mat('#4a7fd8', .5, coat=.3))): x, z = at(t); B.box(x, 0, z, w, 28 if t > 0 else 26, 27 if t > 0 else 25, m, 5 if t < 0 else 2.6, rot=a)
    x, z = at(6); B.box(x, -.4, z, 6, 28.6, 27.6, B.mat('#fff6e4', .5), 1, rot=a); [B.ball(x, -8, z, r, B.mat('#f08aa4', .8), 1.3, 1, .8) for x, z, r in ((-34, -31, 3.2), (-24, -35, 2.4), (-14, -32, 2.8), (-40, -25, 2))]


R = 88
def lockplate(m, d): B.box(0, -13, -44, 104, 7, 36, m, 5); [B.ball(x, -17.4, z, 1.8, d) for x in (-47, 47) for z in (-58, -30)]
def door():
    br, dk, br2 = gold('#e2a244'), gold('#a4662c', .4), gold('#c98a3a'); B.cyl(0, 6, 0, R, 12, dk, rot=FACE, bevel=3, n=96); B.ring(0, -1, 0, R - 7, 6.6, br, rot=FACE); B.cyl(0, 0, 0, R - 16, 8, br2, rot=FACE, bevel=2, n=96); B.ring(0, -5, 0, R * .6, 2.6, br, rot=FACE)
    for i in range(20): a = 2 * pi * i / 20 + .157; B.ball(cos(a) * (R - 7), -8, sin(a) * (R - 7), 3.2, gold('#ffd98a'), 1, .7, 1)
    for i in range(8):
        a = i * pi / 4 + pi / 8
        for k in (-1, 1): t = lambda q, e: (cos(a + e) * R * q, -5, sin(a + e) * R * q); B.tube([t(.74, 0), t(.71, k * .17), t(.63, k * .2), t(.62, k * .08)], [2.4, 2.2, 1.9, 1.7], br)
    for i in range(3): a = i * pi / 3 + pi / 6; B.tube([(-cos(a) * R * .5, -15, 12 - sin(a) * R * .5), (cos(a) * R * .5, -15, 12 + sin(a) * R * .5)], 4.4, br); [B.ball(q * cos(a) * R * .52, -16, 12 + q * sin(a) * R * .52, 6.4, gold('#ffc65a')) for q in (-1, 1)]
    B.ring(0, -13, 12, R * .33, 3.6, br, rot=FACE); B.cyl(0, -14, 12, 16, 8, dk, rot=FACE, bevel=2); B.ball(0, -18, 12, 13, B.mat('#b070ff', .08, coat=1, glow=.55), 1, .55, 1); B.ball(-4.6, -25, 17, 2.8, B.mat('#ffffff', .2, glow=1), 1.2, .3, .8); lockplate(gold('#d89a44'), gold('#ffe0a0'))
def door_c():
    st, ds, c1, c2 = B.mat('#6fc4cc', .16, coat=1, glow=.1), B.mat('#3d7d92', .3, coat=.7), B.mat('#a8f0ee', .08, coat=1, glow=.28), B.mat('#8f7ae0', .1, coat=1, glow=.25); B.cyl(0, 6, 0, R, 12, ds, rot=FACE, bevel=3, n=96); B.ring(0, -1, 0, R - 7, 6.6, st, rot=FACE); B.cyl(0, 0, 0, R - 16, 8, B.mat('#4fa2b2', .25, coat=.9), rot=FACE, bevel=2, n=96)
    gem = lambda x, z, l, w, a, m: B.flat([(-w, -l * .3), (0, -l * .5), (w, -l * .3), (w, l * .2), (0, l * .5), (-w, l * .2)], 9, m, y=-6, x=x, z=z, rot=(0, a, 0), bevel=3)
    for i in range(12): a = 2 * pi * i / 12; gem(sin(a) * (R - 26), cos(a) * (R - 26), 30 if i % 2 else 22, 6.6 if i % 2 else 5, a, c1 if i % 2 else c2)
    for i in range(24): a = 2 * pi * i / 24; B.ball(cos(a) * (R - 7), -8, sin(a) * (R - 7), 2.6, c1, 1, .7, 1)
    for i in range(6): a = i * pi / 3; gem(sin(a) * 25, 12 + cos(a) * 25, 34, 7.4, a, st)
    B.ball(0, -16, 12, 14, B.mat('#ffb0e0', .08, coat=1, glow=.5), 1, .6, 1); B.ball(-5, -24, 17, 2.8, B.mat('#ffffff', .2, glow=1), 1.2, .3, .8); lockplate(B.mat('#58b4c0', .2, coat=1), c1)


Q = (-46, -48, 46, 48)
ALL = {'vt_key': (V.key, Q, 8), 'vt_bat': (V.bat, (-48, -46, 48, 46), 8), 'vt_shield': (V.shield2, Q, 8), 'vt_potion': (V.potion, Q, 8), 'vt_ghost': (ghost, Q, 8), 'vt_doctor': (doctor, Q, 6), 'vt_thief': (thief, Q, 6), 'vt_wind': (wind, Q, 8), 'vt_cloak': (cloak, (-46, -44, 46, 54), 6), 'vt_mirror': (mirror, Q, 6), 'vt_bell': (bell, Q, 10), 'vt_gold': (star_, Q, 6),
       'vt_broom': (broom, (-48, -48, 48, 50), 8), 'vt_wand': (wand, Q, 6), 'vt_moon': (moon, Q, 6), 'vt_copycat': (copycat, (-46, -48, 46, 50), 6), 'vt_warden': (warden, (-46, -48, 46, 54), 6), 'vt_eraser': (eraser, Q, 14),
       'vt_wax': (wax, (-22, -6, 22, 22), 14), 'vt_stick': (stick, (-46, -28, 46, 4), 14), 'vt_stick_c': (lambda: stick(True), (-46, -28, 46, 4), 14), 'vt_door': (door, (-92, -92, 92, 92), 0), 'vt_door_c': (door_c, (-92, -92, 92, 92), 0)}
if __name__ == '__main__':
    out = sys.argv[1]
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ALL): f, box, p = ALL[n]; B.render(n, f, out, box=box, pitch=p, px=float(os.environ.get('PX', 2.4)), light=1.05); print(n, flush=True)
