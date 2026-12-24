"""The small things of Firefly Path (src/ui/deep/fireflies_art2.js): the duck, the hat, the scarf, the open book and the moth.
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


ALL = {'ff_duck': (duck, 8, (-50, -6, 54, 90)), 'ff_hat': (hat, 12, (-28, -10, 28, 28)), 'ff_scarf': (scarf, 14, (-28, -36, 28, 14)), 'ff_book': (book, 10, (-28, -16, 28, 18)), 'ff_moth': (moth, 6, (-54, -34, 54, 42))}
if __name__ == '__main__':
    out = sys.argv[1]
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ALL): f, p, b = ALL[n]; B.render(n, f, out, box=b, pitch=p, px=float(os.environ.get('PX', 2.4)), light=1.05); print(n, flush=True)
