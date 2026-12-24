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


# ---------------------------------------------------------------- levels 4 and 5 (src/ui/deep/crane_art3.js): the blocks and what is on them, the room with the lamp, the ship, Ellie, the piano, the suitcase
BLOCKS = {'red': '#d92320', 'blue': '#3d8ce8', 'green': '#3fb25a', 'yellow': '#ffcf2e', 'white': '#fffaf0', 'purple': '#9c66da', 'orange': '#ff7d10'}
def brick(col):
    """56 wide, 28 high, its foot at z = 0."""
    m = M(BLOCKS[col], .42, .5); B.box(0, 0, 14, 55, 26, 27.2, m, 4.2); B.box(0, -12.4, 14, 47, 3, 19.4, M(B.lighter(BLOCKS[col], .16) if col != 'white' else '#ffffff', .5, .3), 2.6)
def plate(r=12.2, sx=1.): B.cyl(0, 0, 0, r, 3, M('#fff6e0', .5, .3), rot=(PI / 2, 0, 0)).scale.x = sx; B.ring(0, -1.2, 0, r - .4, 1.1, M('#8a5a2c', .5), rot=(PI / 2, 0, 0), sx=sx)
def m_door():
    B.box(0, 0, 0, 18, 4, 25, M('#6a3c18', .6), 3); B.box(0, -2, -.6, 14, 3, 21, M('#b06a30', .5, .3), 2); [B.box(x, -3.8, z, 4.8, 1.6, 7.4, M('#d08a48', .5, .3), .8) for x in (-3.2, 3.2) for z in (4.4, -5)]; B.ball(5.2, -5, -.4, 1.6, M('#ffd23a', .2, .8, metal=.3))
def m_window():
    B.box(0, 0, 0, 29, 4, 23, M('#fffdf4', .5, .3), 2.6); [B.box(x, -2, z, 11, 1.8, 8, B.mat('#8fdcff', .12, coat=1, glow=.25), 1) for x in (-6.4, 6.4) for z in (-4.8, 4.8)]; B.box(0, -2.6, -11, 31, 5, 3, M('#8a5a2c', .5), 1.2)
def m_clock():
    B.cyl(0, 0, 0, 12.6, 4, M('#ffc12a', .35, .6), rot=(PI / 2, 0, 0)); B.cyl(0, -1.4, 0, 10.2, 3, M('#fffdf6', .5), rot=(PI / 2, 0, 0)); k = M(INK, .4); [B.ball(math.cos(i * PI / 2) * 8, -3.2, math.sin(i * PI / 2) * 8, 1, k) for i in range(4)]; B.box(0, -3.6, 3.2, 1.9, 1, 7.6, k, .8); B.box(2.4, -3.9, -1.2, 6, 1, 1.9, M('#e0382c', .4), .8, (0, .42, 0))
def m_star(): plate(); B.star(0, -3, -.4, 10, M('#ffbe12', .3, .7), depth=5, bevel=1.5)
def m_heart(): plate(); B.flat([(0, -7.6), (-4.6, -3.6), (-7.8, .6), (-7.2, 4.8), (-3.8, 6.2), (0, 3.4), (3.8, 6.2), (7.2, 4.8), (7.8, .6), (4.6, -3.6)], 5, M('#f0382f', .3, .7), y=-3, bevel=1.8, curve=True)
def m_fish(): plate(12, 1.28); b = M('#2f86ea', .35, .6); B.flat([(3, 0), (11.6, 6), (9.6, 0), (11.6, -6)], 3, b, y=-3, bevel=.9); B.ball(-2.4, -3.2, 0, 6, b, 1.45, .5, .92); B.ball(-7.4, -6, 1.6, 1.5, M('#ffffff', .3)); B.ball(-7.7, -7.2, 1.6, .8, M(INK, .2)); B.flat([(-1, -2.4), (4, -1), (1, 2)], 1.6, M('#ffcf3a', .4), y=-6.4, bevel=.5)
def m_bell(): plate(); g = M('#ffbe12', .25, .8); B.ball(0, -3, -6.6, 2.5, M('#9a5a10', .4)); B.lathe([(8, -5.6), (6.6, -4), (5.2, -.4), (4.8, 3.4), (2.8, 6.4), (0, 7.2)], g, 0, -2, 0); B.ball(0, -2.4, 8.2, 1.7, g)
def lamproom(on):
    k, r = M('#4d5a72', .5, .3), M('#ee4436', .4, .5); B.box(0, 0, 2.6, 56, 30, 5.2, k, 2); B.cyl(0, 0, 17, 14, 24, B.mat('#ffe84a' if on else '#bfe6f2', .1, coat=1, glow=1.5 if on else .1), n=36)
    [B.cyl(math.sin(a) * 14.4, -math.cos(a) * 14.4, 17, 1.3, 25, k) for a in (-1.25, -.62, 0, .62, 1.25)]; [B.tube([(x, -13, 5), (x, -13, 13)], .9, k) for x in (-25, -19, 19, 25)]; [B.tube([(s * 26, -13, 12.6), (s * 17, -13, 12.6)], .9, k) for s in (-1, 1)]; B.cyl(0, 0, 29.6, 18.4, 3, k); B.lathe([(19.4, 31), (13, 37), (5, 42.6), (0, 44.4)], r); B.ball(0, 0, 46, 2.7, M('#ffd23a', .25, .8))
HULL = [(-172, 58), (177, 64), (169, 24), (158, -4), (138, -26), (-150, -26), (-164, -10), (-171, 20)]
def cut(z0, z1):
    """The part of the hull between two heights, as points."""
    out = []
    for i, (x, z) in enumerate(HULL):
        u, w = HULL[(i + 1) % len(HULL)]
        if z0 <= z <= z1: out.append((x, z))
        for h in sorted((z0, z1), key=lambda q: abs(q - z)):
            if (z - h) * (w - h) < 0: out.append((x + (u - x) * (h - z) / (w - z), h))
    return out
def big_ship():
    """The water line is z = 0, the deck 56 above it; the back is on the left."""
    red, cream, blue, wood = M('#dc3228', .38, .6), M('#fff4dc', .5, .3), M('#3d8ce8', .4, .5), M('#c98a4a', .6, .1); B.flat(HULL, 70, red, y=0, bevel=5); B.flat(cut(-26, 6), 74, M('#7d2634', .55, .2), y=0, bevel=3); B.box(2, 0, 56.4, 336, 58, 3, wood, 1, (0, -.017, 0)); B.tube([(-170, -36, 53), (0, -36, 56), (174, -36, 60)], 3.1, cream, smooth=False); B.tube([(-164, -35.6, 12), (160, -35.6, 12)], 1.7, cream, smooth=False)
    B.box(0, 2, 88, 51, 44, 64, cream, 5); B.box(0, 2, 121, 61, 52, 8, blue, 3.4); B.box(0, -19.6, 108, 40, 4, 3, blue, 1)
    [(B.ring(x, -20.6, 97, 8.2, 1.9, blue, rot=(PI / 2, 0, 0)), B.cyl(x, -20.2, 97, 7.8, 1.6, B.mat('#a6e8ff', .1, coat=1, glow=.3), rot=(PI / 2, 0, 0))) for x in (-13, 13)]; B.box(0, -20.4, 71, 15, 3, 27, M('#b06a30', .5, .3), 2.4); B.ball(4.6, -22.6, 70, 1.4, M('#ffd23a', .3))
    B.cyl(13, 6, 134, 8.4, 24, M('#ee4436', .4, .5)); B.cyl(13, 6, 135, 8.9, 7, cream); B.cyl(13, 6, 146.4, 9, 3, M('#3a4152', .5)); B.tube([(-15, 4, 124), (-15, 4, 142)], 1.3, M('#8a5a2c')); B.ball(-15, 4, 143.4, 2.4, M('#ffd23a', .3))
    for x, z in ((-162, 56), (156, 62)): B.tube([(x, 0, z), (x, 0, z + 42)], 1.8, M('#8a5a2c')); B.flat([(x - 1, z + 41), (x - 1, z + 28), (x - 21, z + 35)], 2.4, M('#ffc92e', .5), y=0, bevel=.8)
def elephant(shut):
    """Ellie, 50 wide, 44 high, looks to the left."""
    g, d, p = M('#a9bdd6', .55, .15, soft=.05), M('#8ea4c0', .6, .1), M('#ffb3c4', .6, .1); [B.cyl(x, y, 6.4, 5.2, 12.8, m, bevel=2.2) for x, y, m in ((14, 6, d), (-1, 6, d), (17, -5, g), (2, -5, g))]; [B.ball(x + t, -9.6, 1.8, 1.2, M('#fff4e6', .4)) for x in (17, 2) for t in (-3, 0, 3)]
    B.ball(8, 0, 20.4, 14, g, 1.18, .92, .94); B.tube([(23, 0, 24), (27, -2, 18), (26, -2, 12)], [1.7, 1.2, 1], d); B.ball(26, -2, 11, 1.9, M('#5f7390')); B.ball(-9, -3, 28, 12.4, g, 1, .95, .98)
    B.tube([(-18, -7, 27), (-25, -8, 19), (-25.6, -8, 11), (-21, -8, 7.6)], [5.4, 4.2, 3.2, 2.9], g); B.ball(-3, 6, 31, 9, d, .6, .34, 1.1, (0, .3, 0)); B.ball(2.4, -13, 28.4, 10.6, g, .82, .3, 1.02, (0, .16, 0)); B.ball(2, -15.4, 28, 7.8, p, .8, .26, 1, (0, .16, 0))
    if shut: B.tube([(-14.6, -14.6, 30.4), (-12.6, -15.4, 29.6), (-10.4, -15, 30.4)], .7, M(INK))
    else: B.ball(-12.8, -14, 30.6, 2.5, M(INK, .08, 1), .85, .5, 1.15); B.ball(-13.4, -15.4, 31.8, .85, B.mat('#ffffff', .2, glow=1))
    B.ball(-9.4, -14.4, 25, 2.2, p, 1.1, .4, .7); B.tube([(-10, 0, 39.6), (-11, 0, 43), (-14, 0, 44)], [1.3, 1, .7], d); B.tube([(-7.4, 0, 39.6), (-7, 0, 43), (-9, 0, 45)], [1.2, 1, .7], d)
def piano():
    w, l = M('#7a4526', .35, .8), M('#985a34', .4, .6); B.box(0, 4, 23, 42, 18, 37, w, 3); B.box(0, -5.4, 33, 34, 2, 12, l, 1.4); B.box(0, -4, 21, 46, 20, 5, w, 2); B.box(0, -7, 24.2, 41, 11, 2.4, M('#fffdf4', .3, .6), .7); [B.box(-15.6 + i * 5.2, -5, 26, 2.4, 6, 1.8, M(INK, .3), .5) for i in range(7) if i != 2]
    [B.box(x, -10, 10, 4, 4, 20, w, 1.4) for x in (-20, 20)]; [B.ball(x, -8, 2.4, 2.4, M('#ffc92e', .3, .6)) for x in (-18, 18)]; B.box(0, 4, 42.6, 45, 21, 3, l, 1.3); B.box(0, -7.6, 35, 15, 1.4, 9, M('#fff8e6', .6), .6)
def suitcase():
    m, k = M('#e07c3a', .45, .4), M('#8a4a1e', .5, .3); B.box(0, 0, 12.4, 35, 14, 23, m, 4); [B.box(x, 0, 12.4, 4.6, 15.4, 23.8, k, 1.6) for x in (-10, 10)]; B.tube([(-6, 0, 24), (-5, 0, 29), (5, 0, 29), (6, 0, 24)], 1.7, k); [B.box(x, -8, 17, 5.6, 1.8, 4.6, M('#ffd23a', .3, .6), 1) for x in (-10, 10)]; B.star(0, -7.6, 10, 4.6, M('#fff4dc', .5), depth=1.6, bevel=.5)


PICS = {'c2_gull': (gull, (-28, -4, 28, 34), 8), 'c2_gull~fly': (gullfly, (-30, -6, 30, 46), 20), 'c2_parrot': (lambda: parrot(False), (-28, -22, 30, 74), 8), 'c2_parrot~talk': (lambda: parrot(True), (-28, -22, 30, 74), 8), 'c2_cat': (catnap, (-26, -8, 28, 28), 12), 'c2_radio': (radio, (-20, -4, 20, 64), 8)}
PICS.update({f'c2_b_{c}': ((lambda c=c: brick(c)), (-31, -3, 31, 31), 3) for c in BLOCKS})
PICS.update({f'c2_m_{n}': (f, (-20, -17, 20, 17), 2) for n, f in dict(door=m_door, window=m_window, clock=m_clock, star=m_star, heart=m_heart, fish=m_fish, bell=m_bell).items()})
PICS.update({'c2_lamproom': (lambda: lamproom(False), (-32, -4, 32, 52), 6), 'c2_lamproom~on': (lambda: lamproom(True), (-32, -4, 32, 52), 6), 'c2_ship': (big_ship, (-190, -34, 186, 154), 4, 2.6), 'c2_ellie': (lambda: elephant(False), (-34, -4, 34, 50), 7), 'c2_ellie~blink': (lambda: elephant(True), (-34, -4, 34, 50), 7), 'c2_piano': (piano, (-28, -4, 28, 50), 9), 'c2_suitcase': (suitcase, (-22, -4, 22, 36), 9)})
if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'all' else list(PICS)
    for n in names: f, box, pitch, *px = PICS[n]; B.render(n, f, out, outline=.9, pitch=pitch, box=box, px=px[0] if px else 5); print(n, flush=True)
    if len(sys.argv) > 3: B.look(out, names, sys.argv[3], cols=6, cell=200)
