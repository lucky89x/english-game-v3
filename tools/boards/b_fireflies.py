"""The small things of Firefly Path (src/ui/deep/fireflies_art2.js): the duck, the hat, the scarf, the open book and the moth; for levels 4 and 5 the lanterns, the Queen (body, one wing, her crown).
  tools/boards/blend.sh tools/boards/b_fireflies.py <folder> [name,…]      then: python tools/boards/pack.py <folder> b_fireflies
Units: the box of 100 of an animal, feet of the duck at z = 0; the middle of the brim of the hat and the middle of the scarf are at 0. Zones: col (the colour in the sentence), dark (its shade)."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B
pi, cos, sin = math.pi, math.cos, math.sin


def duck():
    m, d, o = B.tint('col', '#fdf6e8', .55, coat=.2), B.tint('dark', '#e4d6bc', .6, coat=.1), B.mat('#ff9428', .45, coat=.3)
    B.blob([(-6, 0, 20, 21), (-20, 0, 21, 15), (8, 0, 21, 17), (-34, 0, 30, 6), (-40, 0, 36, 3.4), (13, 0, 38, 9)], m, res=1.5, stiff=2); B.ball(16, 0, 59, 18.4, m, 1, .96, .95)
    B.ball(-10, -17, 25, 14, d, 1.25, .5, .74, (0, .16, 0)); B.ball(-25, -16, 29, 5.6, d, 1.5, .6, .7, (0, .5, 0)); B.ball(36, -3, 56.4, 8, o, 1.35, .9, .46, (0, .1, 0)); B.ball(35, -3, 52.6, 6, o, 1.2, .8, .36, (0, .24, 0)); [B.ball(x, y, 2, 6, o, 1.3, 1, .4) for x, y in ((-2, -9), (9, -6))]      # balls, no second blob: Blender melts all blobs of one picture into one
    [B.ball(x, y, z, 2.8, B.mat('#ffb0a0', .6), 1.2, .4, .8) for x, y, z in ((24, -15.4, 51.4),)]; B.tube([(12, -2, 76), (8, -1, 82), (3, -1, 82)], 2.2, m, r2=.8)
def hat():
    m, d = B.tint('col', '#f0402e', .7, bump=.2, bump_size=8), B.mat('#fff2cc', .6); B.lathe([(0, 0), (22, 0), (25, 1.6), (22, 3.4), (14.4, 4), (13.6, 12), (11.4, 18.6), (6, 21.4), (0, 22)], m); B.lathe([(14.6, 4.2), (15.4, 5), (15, 9), (14, 9.6)], d); B.ball(9, -13.4, 8, 3, B.mat('#ffd23a', .4, coat=.6), 1, .5, 1)
def scarf():
    m, w = B.tint('col', '#f0402e', .9, bump=.35, bump_size=14), B.mat('#fff2d8', .9); B.ring(0, 0, 0, 17.6, 5.4, m, sx=1.05); B.box(8, -20, -13, 10.6, 5, 22, m, 2.4, rot=(.05, -.12, 0)); B.box(9.3, -22.8, -18.6, 11, 1.4, 3.2, w, .6, rot=(.05, -.12, 0)); B.ball(7, -21, -1, 6, m, 1.05, .8, .95); [B.box(6 + i * 2.6, -20, -25.6 - i * .3, 1.5, 2, 5, m, .6) for i in range(4)]
    for x in (-12, -4): B.tube([(x - .6, -19.6, 5), (x, -22.6, 0), (x + .6, -19.6, -5)], 1.2, w)
def book():
    c, p, k = B.mat('#d0422f', .55, coat=.4), B.mat('#fff8e4', .8), B.mat('#b09a7c', .8)
    for s in (-1, 1): B.box(s * 11.4, 1, 1, 23, 2, 20, c, .8, rot=(0, 0, s * .3)); B.box(s * 10.6, -1.4, 2, 20.6, 2.4, 17, p, .8, rot=(0, 0, s * .3)); [B.box(s * 10.6, -3.4 , 6 - i * 4, 13, .5, 1, k, .2, rot=(0, 0, s * .3)) for i in range(3)]
    B.ball(-11, .4, 1, 3, B.mat('#ffd23a', .4), 1, .3, 1)
def moth():
    f = lambda c, **q: B.mat(c, .8, bump=.3, bump_size=10, **q); w, w2, b, e = f('#f0dcae'), f('#c99a62'), f('#a8764a'), B.mat('#5a3a2a', .5)
    for s in (-1, 1):
        o = B.flat([(s * x, z) for x, z in ((4, 8), (24, 27), (45, 26), (47, 14), (38, 0), (20, -5), (5, -2))], 3, w, y=1, bevel=1.4, curve=True); o = B.flat([(s * x, z) for x, z in ((4, -2), (22, -4), (32, -14), (26, -27), (12, -24), (4, -10))], 3, w2, y=3, bevel=1.4, curve=True)
        B.ball(s * 32, -1.4, 13, 7, w2, 1, .3, 1); B.ball(s * 32, -3, 13, 3.6, e, 1, .3, 1); B.ball(s * 20, 1, -15, 4, w, 1, .3, 1); B.tube([(s * 3, -2, 20), (s * 9, -3, 31), (s * 17, -4, 34)], 1.5, e); [B.tube([(s * (7 + i * 3), -3, 28 + i * 2), (s * (6 + i * 3.6), -3, 34 + i * 1.6)], .8, e) for i in range(3)]
        B.ball(s * 4.6, -9.6, 14.6, 4.6, B.mat('#ffffff', .2, coat=1)); B.ball(s * 4.2, -13.4, 14.4, 2.3, B.mat('#241812', .1, coat=1))
    B.blob([(0, -2, 13, 10), (0, -1, 0, 8.6), (0, 0, -12, 7), (0, 0, -22, 4.4)], b, res=.9, stiff=2); [B.ring(0, -1, z, r, 1.2, w) for z, r in ((-7, 7.8), (-15, 6.6))]; B.ball(0, -11.6, 7.4, 2.4, B.mat('#7a2f2a', .5), 1.3, .5, 1)


def lamp(on=False):
    """A paper lantern, its middle at 0, 100 high with the cord and the tassel."""
    p = B.tint('lit', '#ffc24a', .5, coat=.2) if on else B.mat('#5468a4', .7, bump=.15, bump_size=14); w, r = B.mat('#8a5a2c', .5, coat=.3), B.mat('#e0503a', .7)
    B.lathe([(11, -31), (20, -25), (26, -9), (26.6, 0), (26, 9), (20, 25), (11, 31)], p); [B.ring(0, 0, z, R, .8, B.mat('#e8902a', .6) if on else B.mat('#3c4c84', .7)) for z, R in ((-22, 22), (-11, 25.6), (0, 26.6), (11, 25.6), (22, 22))]
    B.cyl(0, 0, 33.6, 12.6, 6, w); B.cyl(0, 0, -33.6, 11.6, 6, w); B.tube([(0, 0, 36), (0, 0, 52)], 1.5, B.mat('#c79a4a', .7)); B.ball(0, 0, -38.6, 3.2, r); B.tube([(0, 0, -39), (0, 0, -51)], 2.6, r, r2=3.6)
def queen(glad=False):
    """The Firefly Queen without wings and crown: feet at 0, about 130 high. Her skirt is made of petals and shines like the light of a firefly."""
    skin, hair, gold, violet = B.mat('#ffd6b4', .55, soft=.25), B.mat('#e8823a', .6, bump=.12, bump_size=16), B.mat('#f7b92c', .5, coat=.3), B.mat('#8258cc', .5, coat=.4); dark = B.mat('#3a2010', .2, coat=1)
    B.lathe([(0, 2), (30, 2), (35, 6), (31, 22), (21, 42), (12.6, 58), (0, 60)], B.mat('#ffe27a', .5, glow=.5))
    for k, (n, R, z, h, w, m) in enumerate(((10, 29, 15, 17, 11.4, gold), (8, 25.6, 31, 14, 9.6, B.mat('#ffeaa0', .5, coat=.3))), ):
        for i in range(n): a = 2 * pi * (i + k * .5) / n - pi / 2; B.ball(cos(a) * R, sin(a) * R, z, h, m, w / h, .3, 1, (-.38, 0, a + pi / 2))
    for i in range(7): a = 2 * pi * i / 7 - pi / 2; B.ball(cos(a) * 18.4, sin(a) * 18.4, 46, 12, gold, .6, .3, 1, (-.38, 0, a + pi / 2))
    [B.ball(cos(a) * 32, sin(a) * 32, 3.6, 2.6, B.mat('#fff6b0', .3, glow=1.6)) for a in [2 * pi * (i + .5) / 11 - pi / 2 for i in range(11)]]
    B.lathe([(0, 50), (11, 52), (10.4, 60), (12.6, 70), (12, 77), (6, 81), (0, 82)], violet); B.ring(0, 0, 54, 11, 2, gold); B.ball(0, -12.6, 68, 2.8, B.mat('#7af0c0', .1, coat=1, glow=.6), 1, .6, 1.1); [B.ball(s * 13, 0, 75, 5.4, violet, 1.1, 1, .9) for s in (-1, 1)]
    B.tube([(-13, 0, 73), (-24, -7, 62), (-20, -13, 52)], [4, 3.6, 3.2], skin); B.ball(-19.4, -13.6, 51, 4.4, skin); B.tube([(13, 0, 73), (26, -7, 66), (33, -10, 76)], [4, 3.6, 3.2], skin); B.ball(33.6, -10.6, 77.6, 4.4, skin)
    B.tube([(31, -12, 48), (36.4, -12, 104)], 1.3, B.mat('#c79a4a', .3, coat=.6)); B.star(37, -12, 109, 10, B.mat('#ffe76a', .3, glow=.7), 5)
    B.cyl(0, 0, 83, 4.6, 8, skin); B.ball(0, 5, 105, 26.4, hair, 1.04, .92, 1.02); B.ball(0, -5, 101, 22, skin, 1.03, .86, .96); [B.ball(s * 22.4, -3, 98, 4, skin, .7, .8, 1.2) for s in (-1, 1)]
    B.tube([(-3, -20, 122), (-14, -21, 115), (-22.6, -12, 101)], [7, 7.4, 3], hair); B.tube([(3, -20, 122), (14, -21, 115), (22.6, -12, 101)], [7, 7.4, 3], hair); [B.tube([(s * 21, 2, 100), (s * 27, -2, 84), (s * 22, -6, 68), (s * 26, -8, 60)], [6.4, 6, 4.6, 1.6], hair) for s in (-1, 1)]
    for s in (-1, 1):
        if glad: B.tube([(s * 9 - 4, -23.6, 100), (s * 9, -24.4, 104), (s * 9 + 4, -23.6, 100)], 1.2, dark)
        else: B.ball(s * 9, -22.4, 101, 4.4, dark, .82, .4, 1.14); B.ball(s * 9 + 1.3, -24.4, 103, 1.5, B.mat('#ffffff', .2, glow=.6), 1, .5, 1)
        B.ball(s * 14.6, -20.4, 93.4, 3.6, B.mat('#ff9c98', .7), 1.2, .3, .7); B.tube([(s * 7, -4, 128), (s * 13, -7, 143), (s * 22, -9, 147)], 1.3, B.mat('#8a4a20', .5)); B.ball(s * 23, -9, 147.4, 3.8, B.mat('#fff2a0', .3, glow=1.8))
    B.ball(0, -24.6, 96.6, 1.7, B.mat('#f2b08c', .6)); (B.ball(0, -23.4, 89.6, 4, B.mat('#a83a3a', .5), 1.2, .3, .9) if glad else B.tube([(-4.4, -23.6, 91.4), (0, -24.2, 89.2), (4.4, -23.6, 91.4)], 1.1, B.mat('#a04030', .5)))
def wing():
    """Her right wing, the root at 0: two clear leaves with veins and a light at each tip."""
    g, g2, v = B.mat('#8fd0f4', .3, coat=.6), B.mat('#b8a4ec', .3, coat=.6), B.mat('#e8fbff', .4)
    B.flat([(0, 0), (12, 34), (36, 56), (56, 54), (62, 34), (48, 12), (22, 0)], 1.6, g, bevel=.7, curve=True); B.flat([(0, -2), (22, -4), (44, -12), (48, -26), (36, -36), (18, -26)], 1.6, g2, y=2, bevel=.7, curve=True)
    for q in ([(2, 1), (24, 26), (48, 48)], [(2, 1), (30, 16), (56, 34)], [(14, 13), (22, 34), (36, 50)]): B.tube([(x, -1.4, z) for x, z in q], .8, v, r2=.5)
    B.tube([(2, .4, -2), (22, .4, -14), (40, .4, -28)], .8, v, r2=.5); [B.ball(x, -1.6, z, r, B.mat('#fff6b0', .3, glow=1.4)) for x, z, r in ((50, 47, 3.2), (55, 34, 2.4), (39, -27, 2.6))]
def crown():
    """Her crown, 100 wide, the band at 0: the game puts the stones on the band."""
    g = B.mat('#ffc930', .28, coat=.8, soft=.1); B.lathe([(44, -9), (47, -7), (47, 5), (44, 8)], g).scale = (1, .55, 1)
    for i, (x, h) in enumerate(((-41, 30), (-22, 34), (0, 48), (22, 34), (41, 30))): B.flat([(x - 11, 2), (x + (x * .1), h), (x + 11, 2)], 5, g, y=-(1 - (x / 47) ** 2) ** .5 * 23, bevel=1.6); B.ball(x + x * .1, -(1 - (x / 47) ** 2) ** .5 * 23, h + 3, 5, B.mat('#fff2b0', .2, coat=1, glow=.5))


ALL = {'ff_duck': (duck, 8, (-50, -6, 54, 90)), 'ff_hat': (hat, 12, (-28, -10, 28, 28)), 'ff_scarf': (scarf, 14, (-28, -36, 28, 14)), 'ff_book': (book, 10, (-28, -16, 28, 18)), 'ff_moth': (moth, 6, (-54, -34, 54, 42)),
       'ff_lamp': (lamp, 6, (-30, -56, 30, 54)), 'ff_lamp_on': (lambda: lamp(True), 6, (-30, -56, 30, 54)), 'ff_queen': (queen, 8, (-42, -10, 52, 154)), 'ff_queen_glad': (lambda: queen(True), 8, (-42, -10, 52, 154)), 'ff_wing': (wing, 4, (-6, -44, 68, 64)), 'ff_crown': (crown, 10, (-56, -18, 56, 60))}
if __name__ == '__main__':
    out = sys.argv[1]
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ALL): f, p, b = ALL[n]; B.render(n, f, out, box=b, pitch=p, px=float(os.environ.get('PX', 2.4)), light=1.05); print(n, flush=True)
