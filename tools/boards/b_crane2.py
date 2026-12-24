"""The new figures of Quayside Crane with levels (src/ui/deep/crane_art.js): the gull, Polly the parrot, the sleeping cat, the hand radio. Everything stands on (0, 0).
  tools/boards/blend.sh tools/boards/b_crane2.py <folder> [names,… | all] [sheet.jpg]      then tools/boards/pack.py <folder> b_crane2 1024"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, b3d as B
from b_blocks import catnap
PI = math.pi
def M(c, r=.45, coat=.4, **k): return B.mat(c, r, coat=coat, **k)
WHITE, GREY, BEAK, INK = '#ffffff', '#93a6be', '#ffa21f', '#20242c'


def head(x, z, w):
    """A gull's head that looks to the left."""
    B.ball(x, -1, z, 6.6, w); B.lathe([(2.5, 0), (2.1, 4), (1.2, 8), (0, 10)], M(BEAK, .35), x - 5, -1, z - 1, rot=(0, -PI / 2 - .12, 0)); [B.ball(x - 2.6, -1 + s * 5.4, z + 1.6, 1.35, M(INK, .1, coat=1)) for s in (-1, 1)]; B.ball(x - 3.1, -7.2, z + 2.2, .5, B.mat('#ffffff', .2, glow=1))
def gull():
    w, g = M(WHITE, .7, 0, soft=.05), M(GREY, .65, .1); [B.tube([(x, y, 5), (x, y, 1), (x - 3.6, y - 1, .6)], 1.1, M('#ff8f2a')) for x, y in ((-1, -3), (4, 3))]
    B.ball(1, 0, 11.4, 8.4, w, 1.45, .95, .92); B.ball(-7, -1, 16, 5.4, w); head(-10, 21, w); B.ball(6, -5.6, 12.6, 7, g, 1.6, .5, .74, (0, .16, 0)); B.tube([(12, -4, 12), (21, -2, 9.4)], [3, .8], M('#4a5668', .6)); B.tube([(12, 1, 11), (20, 1, 11)], [3.4, 1.6], w)
def gullfly():
    w, g = M(WHITE, .7, 0, soft=.05), M(GREY, .65, .1); B.ball(0, 0, 9, 7.4, w, 1.8, .9, .8); head(-14, 13, w); B.tube([(11, 0, 9), (20, 0, 10)], [4, 1.8], w)
    for k in (-1, 1): B.tube([(-1, k * 4, 12), (1 + k * 2, k * 15, 23), (9 + k * 4, k * 30, 27)], [5.4, 4.6, 1.2], g if k < 0 else w); B.tube([(6 + k * 3, k * 26, 26.4), (12 + k * 4, k * 34, 27)], [2, .6], M('#4a5668', .6))


def parrot(talk):
    """Polly, 68 high, looks to the right."""
    r, d, g, u, y = M('#f0402f', .5, .35, soft=.05), M('#c92c22', .5, .35), M('#34b257', .45), M('#2f86e6', .45), M('#ffcf3a', .45)
    for a, z, m in ((-14, -15, u), (-9, -14, r), (-5, -11, u)): B.tube([(-2, 4, 10), (a, 5, z)], [5, 2.8], m)
    B.ball(0, 0, 21, 14.6, r, .98, .9, 1.28); B.ball(5, -5, 17, 9.4, M('#ff7a5a', .5, .2), .78, .86, 1.2); B.ball(-7.6, -8, 21, 7.8, g, .84, .72, 1.75, (0, .26, 0)); B.ball(-9.4, -10.4, 12, 5.4, u, .7, .6, 1.5, (0, .3, 0)); B.ball(-5.4, -12, 27.6, 4.6, y, .9, .4, 1, (0, .26, 0))
    B.ball(2, 0, 45, 13, r, 1.02, .95, .94); B.ball(6.6, -8, 45.6, 6.4, M('#fffaf0', .5), 1, .6, 1.05); B.ball(8.2, -11.8, 46, 2.5, M(INK, .08, 1), .9, .5, 1.1); B.ball(9.1, -13, 47.3, .85, B.mat('#ffffff', .2, glow=1))
    B.tube([(12, -3, 47.4), (20, -4, 45), (21.6, -4, 36.4)], [5.8, 4.8, 1.2], M('#ffc23a', .3, .8)); z = 36 if talk else 40; B.tube([(12, -2, 39.6), (17.4, -3, z)], [3.4, 1.9], M('#d98a1e', .4))
    B.tube([(-1, 0, 56), (-4, 0, 63), (-10, 0, 65)], [3.2, 2.6, 1], y); B.tube([(2, 0, 57), (2, 0, 64), (-3, 0, 69)], [3, 2.4, 1], r); [B.tube([(x, -4, 6), (x, -7, 1.6), (x + 1, -10, .8)], 1.9, M('#c98a4a', .6)) for x in (-4, 5)]
def radio():
    o, k = M('#ffae24', .35, .7), M('#3a4152', .5); B.box(0, 0, 19, 28, 13, 38, o, 4.4); B.box(0, -5.6, 27, 20, 3.4, 11, k, 2); B.box(0, -7, 27, 16.4, 1.4, 7.6, B.mat('#b8f4ff', .1, coat=1, glow=.45), 1); [B.box(0, -6.4, 7 + i * 4.2, 17, 1.6, 2, M('#9a5a10', .6), .8) for i in range(3)]
    B.tube([(9, 2, 37), (9, 2, 54), (14, 2, 57)], 1.8, k, smooth=False) if False else B.cyl(9.6, 1, 47, 1.9, 21, k); B.ball(9.6, 1, 58, 2.9, M('#f0402f', .3)); B.cyl(-7, 1, 39.6, 3.4, 4, k); B.box(-14.8, 0, 22, 2.6, 7, 9, M('#f0402f', .4), 1.2)


PICS = {'c2_gull': (gull, (-28, -4, 28, 34), 8), 'c2_gull~fly': (gullfly, (-30, -6, 30, 46), 20), 'c2_parrot': (lambda: parrot(False), (-28, -22, 30, 74), 8), 'c2_parrot~talk': (lambda: parrot(True), (-28, -22, 30, 74), 8), 'c2_cat': (catnap, (-26, -8, 28, 28), 12), 'c2_radio': (radio, (-20, -4, 20, 64), 8)}
if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'all' else list(PICS)
    for n in names: f, box, pitch = PICS[n]; B.render(n, f, out, outline=.9, pitch=pitch, box=box, px=5); print(n, flush=True)
    if len(sys.argv) > 3: B.look(out, names, sys.argv[3], cols=6, cell=200)
