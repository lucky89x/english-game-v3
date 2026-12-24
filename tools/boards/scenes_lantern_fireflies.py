"""The backgrounds of Firefly Path (src/ui/deep/fireflies_art.js, fireflies_art2.js): a forest glade at night with a pond, a log, a rock and a tree.
  tools/boards/blend.sh tools/boards/scenes_lantern_fireflies.py wide,half,rock,board,map      (SAMPLES=10 PX=1 for a quick look, OUT=<folder>)
Where things stand is in GEO of src/core/deep/fireflies.js (y from the top). The rock comes twice: in the wide picture, and alone without a background, to stand in front of an animal behind it."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, b3d as B, scene as S, desert_kit as D, wood_kit as W
PI, sin, cos = math.pi, math.sin, math.cos
BARK = ('#94684e', '#684634')
def line(y): return S.T['h'] - y
def far_wood(l, h, xs, seed=1):
    r = random.Random(seed)
    for i, x in enumerate(xs): W.oak(x + r.uniform(-8, 8), l + 3, h * r.uniform(.85, 1.15), 4, '#1d4a60', '#3a7a86', '#33506a', '#2a4058', seed=i + seed, flat=True)
    W.fog(l, '#3f8a9c', .3)
def night(sky=('#0f2650', '#2f7690', .6), power=2.75): W.hour('#b8d4ff', power, '#3a78a8', .95, (-.5, .9, -1)); S.T['sky'] = sky
def grass(l, seed=3, keep=None, n=1300, x1=570): W.ground(l, '#256c50', '#5aae72', None); W.blades(n, 2, l - 3, '#24684e', '#62b47a', (4, 8), seed, keep, x1=x1)
def pond(x, y, rx, ry):
    """x, y (from the top), and how wide and high it is in the picture. A bank of earth, still water, three lily pads at the rim, reeds behind."""
    k = 1 / sin(math.radians(S.T['pitch'])); Y = S.y_of(line(y))
    def oval(s, m, z, d=2): o = B.flat([(cos(a) * rx * s * (1 + .03 * sin(3 * a + 1)), sin(a) * ry * k * s * (1 + .03 * sin(3 * a + 1))) for a in [i * PI / 36 for i in range(72)]], d, m, bevel=.4); o.rotation_euler = (0, 0, 0); o.location = (x, Y, z); return o
    oval(1.07, B.mat('#5a5a4a', .9, bump=.5, bump_size=8, second='#3f4a40'), 3); oval(1, B.mat('#2f93ac', .12, coat=1, bump=.3, bump_size=1.2, glow=.16, second='#237a9a'), 5)
    for i, (a, q) in enumerate(((2.7, .82), (5.35, .84), (.75, .85))):
        r = rx * .1; o = B.flat([(cos(t) * r, sin(t) * r * 1.4) for t in [.35 + j * (2 * PI - .7) / 18 for j in range(19)]] + [(0, 0)], 1.2, B.mat('#4fae6a', .5, coat=.4), bevel=.3); o.location = (x + cos(a) * rx * q, Y + sin(a) * ry * k * q, 7); o.rotation_euler = (0, 0, i * 1.7)
        if i == 2: [B.ball(x + cos(a) * rx * q + cos(j) * r * .3, Y + sin(a) * ry * k * q + sin(j) * r * .3, 8 + r * .3, r * .3, B.mat('#ffc4e4', .5, glow=.35), .5, .9, 1, (.5 * sin(j), .5 * cos(j), j)) for j in [n * 2 * PI / 8 for n in range(8)]]
def fallen(x0, x1, top, r=12):
    """The log: animals sit on its upper edge."""
    y = S.y_of(line(top + r * 2.1)); m = B.mat('#c08656', .85, second='#8e5c38', bump=.8, bump_size=7); B.tube([(x0, y, r), ((x0 + x1) / 2, y, r + .6), (x1, y, r)], r, m, smooth=True)
    B.cyl(x1 + .6, y, r, r * .92, 2, B.mat('#ecc890', .7), rot=(0, PI / 2, 0), bevel=.6); [B.ring(x1 + 1.8, y, r, r * q, .5, B.mat('#b07c48', .8), rot=(0, 0, PI / 2)) for q in (.34, .64)]
    B.ball(x0 + 16, y - r * .3, r * 1.72, r * .5, B.mat('#4a9a5a', .9, bump=.6, bump_size=9), 1.7, 1, .4); B.tube([(x0 + 26, y - r * .7, r * 1.3), (x0 + 24, y - r * 1.3, r * 1.75)], r * .28, m)
def stone(x, base, w, h): o = B.blob([(x - w * .2, S.y_of(line(base)) + w * .1, h * .28, w * .34), (x + w * .16, S.y_of(line(base)) + w * .1, h * .3, w * .36), (x - w * .04, S.y_of(line(base)) + w * .14, h * .56, w * .36)], B.mat('#b9b2ac', .85, bump=.6, bump_size=5, second='#928c90'), res=1.6, stiff=2.2); return o
def tree(x, base, top, w, to, by, leaves):
    """The trunk, one long bough to the left whose upper edge is at `by`, the crown above it."""
    y = S.y_of(line(base)); C = cos(math.radians(S.T['pitch'])); z = lambda t: (base - t) / C; m = W.trunk(x, y, z(top), w, *BARK, seed=4); q = w * .42
    B.tube([(x, y, z(by) - q - 7), (x - (x - to) * .4, y, z(by) - q - 1), (to, y, z(by) - q + 1)], [q * 1.3, q, q * .66], m); W.crown([(x + a, y + 6, z(t), r) for a, t, r in leaves], '#1f6450', '#5ab488')
def hang(x, y0, top, s=.42):
    W.hung_lantern(x, y0, top, s, chain=16, lit=.05)


def wide():
    night(); D.star_field(26, 0, 560, 150, 188, 5); L = line(100); far_wood(L, 58, range(10, 440, 40)); D.moon(262, line(17), 11); grass(L, keep=lambda x, l: 0 if ((x - 106) / 116) ** 2 + ((l - 33) / 34) ** 2 < 1 else 1); W.hedge(-20, 580, L - 2, 13, '#1f6450', '#4fa87e', seed=2)
    pond(106, 158, 100, 27); W.reeds(8, line(132), 4, 1); fallen(228, 350, 121); stone(398, 151, 74, 42); tree(516, 158, 8, 13, 440, 73, [(-30, -4, 36), (24, 2, 40), (-72, -10, 28), (60, 10, 30), (-104, -22, 22)])
    [W.toadstool(x, line(y), h, '#ff8a3a', '#ffeec0', lit=.6) for x, y, h in ((214, 182, 13), (224, 186, 9), (352, 184, 11))]; W.fern(438, line(183), .55, '#3f9a78', seed=2)
def half():
    night(); D.star_field(14, 0, 272, 146, 184, 4); L = line(98); far_wood(L, 56, range(6, 210, 36)); D.moon(150, line(14), 10); grass(L, n=700, x1=282, keep=lambda x, l: 0 if ((x - 47) / 52) ** 2 + ((l - 29) / 32) ** 2 < 1 else 1); W.hedge(-20, 292, L - 2, 12, '#1f6450', '#4fa87e', seed=3)
    pond(47, 158, 44, 25); fallen(102, 196, 121, 11.4); tree(264, 156, 8, 10, 204, 75, [(-20, 2, 28), (14, 6, 30), (-48, -8, 20)]); W.toadstool(108, line(180), 11, '#ff8a3a', '#ffeec0', lit=.6)
def rock(): night(); S.T['sky'] = None; stone(398, 151, 74, 42)
def board():
    """The dark pond under the words, seen from high above: quiet in the middle, pads and lights only at the rim."""
    W.hour('#a8c8ff', 1.5, '#2a5a8a', .8, (-.5, .7, -1)); S.T['sky'] = ('#123048', '#123048'); B.box(280, S.y_of(280), -6, 1200, 1600, 12, B.mat('#17506a', .22, coat=.6, bump=.25, bump_size=.8), 0)
    for i, (x, y, q) in enumerate(((6, 262, 17), (556, 248, 15), (2, 402, 15), (556, 376, 18), (553, 498, 17), (6, 508, 18), (166, 560, 15), (286, 560, 14), (548, 556, 17))):
        o = B.flat([(cos(a) * q, sin(a) * q * 1.12) for a in [.35 + k * (2 * PI - .7) / 18 for k in range(19)]] + [(0, 0)], 1.6, B.mat(('#2f7a56', '#3f9468')[i % 2], .5, coat=.4), bevel=.4); o.location = (x, S.y_of(line(y)), 3); o.rotation_euler = (0, 0, i * 1.3)
        if i % 4 == 1: [B.ball(x + cos(j) * q * .3, S.y_of(line(y)) + sin(j) * q * .3, 6 + q * .2, q * .3, B.mat('#e8a8cc', .5, glow=.15), .5, 1, .7, (0, 0, j)) for j in [n * 2 * PI / 8 for n in range(8)]]
def glade():
    """The level map: the stones go over the grass from the lower left to the upper right, the pond with its lanterns is behind them."""
    night(('#0f2650', '#2f7690', .4)); D.star_field(36, 0, 560, 400, 556, 7); L = line(196); far_wood(L, 120, range(4, 570, 52)); W.hedge(-20, 580, L, 20, '#1c5a4e', '#48a07c', seed=2); grass(L, n=3200, keep=lambda x, l: 0 if ((x - 150) / 150) ** 2 + ((l - 326) / 32) ** 2 < 1 else 1)
    pond(150, 234, 136, 24); [W.paper_lantern(x, line(y), h, c, z=8) for x, y, h, c in ((70, 236, 15, '#ffb84a'), (150, 226, 13, '#ff9a5a'), (228, 238, 15, '#ffb84a'))]; W.reeds(20, line(214), 5, 2)
    tree(536, 226, 96, 15, 452, 134, [(-40, 66, 50), (20, 70, 54), (-92, 56, 34)]); [hang(x, S.y_of(line(226)) - 8, W.seen(0, 0, line(y), S.y_of(line(226)) - 8), .5) for x, y in ((470, 172), (500, 160))]
    [W.toadstool(x, line(y), h, '#ff8a3a', '#ffeec0', lit=.7) for x, y, h in ((22, 326, 30), (44, 336, 20), (540, 330, 32), (516, 338, 20))]; [W.fern(x, line(y), 1., '#3f9a78', seed=int(x)) for x, y in ((8, 290), (552, 290))]


def queen():
    """The end of level 5: a round stump in a clearing where the Queen stands, a ring of lit toadstools and lanterns. The card with the score covers the upper half."""
    night(('#152a66', '#5a4a9a', .5)); D.star_field(40, 0, 560, 330, 556, 9); L = line(250); far_wood(L, 170, range(4, 570, 56)); W.hedge(-20, 580, L, 26, '#1c5a4e', '#48a07c', seed=5); W.fog(L, '#6a6ac0', .25); grass(L, seed=6, n=3600, keep=lambda x, l: 0 if ((x - 280) / 150) ** 2 + ((l - 40) / 46) ** 2 < 1 else 1)
    y = S.y_of(line(520)); B.cyl(280, y, 16, 128, 32, B.mat('#8e5c38', .85, bump=.8, bump_size=7, second='#6a4228'), bevel=5); B.cyl(280, y, 33, 118, 4, B.mat('#ecc890', .7, bump=.2, bump_size=3), bevel=1.5); [B.ring(280, y, 35.4, r, .9, B.mat('#c8985c', .8)) for r in (28, 56, 84, 106)]
    for s in (-1, 1):
        tree(280 + s * 262, 300, 40, 17, 280 + s * 196, 110, [(-s * 20, 70, 66), (-s * 74, 54, 44), (s * 10, 130, 50)])
        [W.toadstool(280 + s * x, line(q), h, c, '#ffeec0', lit=.8) for x, q, h, c in ((150, 548, 40, '#ff6a8a'), (186, 530, 56, '#ff8a3a'), (222, 552, 44, '#c07aff'), (252, 536, 62, '#ff8a3a'), (176, 470, 30, '#ff6a8a'))]; [W.fern(280 + s * x, line(q), 1.2, '#3f9a78', seed=int(q)) for x, q in ((262, 470), (214, 440))]
        [W.paper_lantern(280 + s * x, line(q), h, c, z=6) for x, q, h, c in ((120, 420, 22, '#ffb84a'), (168, 404, 18, '#ff9a5a'), (228, 398, 20, '#ffb84a'))]


ALL = {'queen': (queen, 560, 560, 26, 78), 'wide': (wide, 560, 190, 24, 82), 'half': (half, 272, 186, 24, 84), 'rock': (rock, 560, 190, 24, 84), 'board': (board, 560, 560, 62, 78), 'map': (glade, 560, 560, 26, 78)}
if __name__ == '__main__':
    import traceback
    from PIL import Image
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL):
        f, w, h, p, q = ALL[n]
        try:
            if n == 'rock':      # a picture without a background: S.scene throws the transparency away, so it is kept here
                keep = Image.Image.convert; Image.Image.convert = lambda im, mode=None, *a, **k: im if mode == 'RGB' else keep(im, mode, *a, **k)
            S.scene('lantern_fireflies_' + n, f, w, h, p, out=os.environ.get('OUT'), quality=q)
        except Exception: traceback.print_exc()
        finally:
            if n == 'rock': Image.Image.convert = keep
