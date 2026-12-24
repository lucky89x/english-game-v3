"""The things on the maps of Torchlight Tag, levels 2 and 3 (src/ui/deep/torch_art.js, torch_art2.js): what stands in the wood, the six ways, the hedgehog, the log to sit on, the fox.
  tools/boards/blend.sh tools/boards/b_torch2.py <folder> [name,...]      then: python tools/boards/pack.py <folder> b_torch2"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B, scene as S, wood_kit as W
pi, cos, sin = math.pi, math.cos, math.sin
WOOD, DARK = '#b87a42', '#7a4c28'
wood = lambda c=WOOD: B.mat(c, .75, second=B.darker(c, .18), bump=.5, bump_size=9)


def tent(x=0, y=0, s=1., lit=0, col='#f0913a'):
    """A small tent, the door to the front; lit: a lamp stands inside."""
    def go():
        a = B.mat(col, .75, bump=.12, bump_size=20, second=B.darker(col, .1), glow=lit * .35); B.flat([(-34, 0), (0, 54), (34, 0)], 52, a, y=0, bevel=1.4); B.flat([(-37.5, -1), (0, 58), (37.5, -1), (31, -1), (0, 48.5), (-31, -1)], 5, B.mat(B.lighter(col, .3), .7, glow=lit * .3), y=-25, bevel=1.2)
        B.flat([(-13, 0), (0, 36), (13, 0)], 2, B.mat('#ffd46a' if lit else '#6a3418', .9, glow=lit * 1.4), y=-26.6, bevel=.4); B.flat([(12, 1), (0, 36), (6.4, 12), (18, 1)], 3, B.mat(B.lighter(col, .5), .7, glow=lit * .3), y=-28.4, bevel=.9)
        B.cyl(0, -26, 57, 2., 12, B.mat('#fff0d0', .5)); [B.tube([(k * 34, -20, 4), (k * 43, -26, 0)], 1., B.mat('#fff0d0', .7)) for k in (-1, 1)]; [B.cyl(k * 43, -26, 0, 1.8, 7, wood(DARK)) for k in (-1, 1)]
    B.group(go, x, y, 0, s)


def tree():
    W.trunk(0, 0, 34, 7, '#9a6a3e', '#6a4024', .02, roots=5, seed=3, knot=False); W.crown([(0, 0, 58, 17), (-18, -2, 42, 15), (18, -2, 43, 15), (-8, -8, 36, 13), (10, -8, 38, 13), (-11, 2, 55, 13), (12, 2, 56, 12)], '#2a7440', '#8ed87a')
def bush():
    r = [(-22, 0, 11, 13), (22, 0, 11, 13), (-9, 2, 23, 16), (12, 2, 23, 16), (0, -7, 12, 15)]; W.crown(r, '#2f7c3e', '#94dc70', .13); [B.ball(x, y, z, 3.5, B.mat('#e8344a', .3, coat=.8)) for x, y, z in ((-23, -13, 12), (-8, -14, 31), (12, -15, 24), (25, -12, 13), (-6, -22, 13), (7, -22, 8), (20, -11, 31))]
def rock():
    W.PL.stone(-3, 4, 13, 31, '#7c88a2', 5, .72); W.PL.stone(20, -7, 6, 15, '#8a95ae', 8, .7); W.crown([(-24, -13, 1, 7), (-15, -17, 0, 6), (31, -14, 0, 5)], '#3f8f40', '#8fd264', .14)
def bridge():
    for i in range(8): B.box(sin(i * 3) * .8, -35 + i * 10, 3 + 5 * sin(i / 7 * pi), 45, 8.6, 3.4, wood(('#cf9650', '#c08544', '#d8a25c')[i % 3]), 1.2)
    for k in (-1, 1):
        B.tube([(k * 24, -40, 14), (k * 24, 0, 20), (k * 24, 38, 14)], 2.6, wood('#9a6434')); [B.cyl(k * 24, y, 8, 3.6, 24, wood('#8a5a2e')) for y in (-40, 38)]; B.cyl(k * 24, 0, 13, 2.4, 14, wood('#8a5a2e'))
def stones(): [W.PL.stone(x, y, 1.5, r, c, i + 3, .5) for i, (x, y, r, c) in enumerate(((-7, -31, 13, '#8e98ac'), (8, -8, 12.5, '#7f8aa0'), (-6, 14, 12, '#949eb2'), (7, 36, 11.5, '#838ea4')))]
def log():
    m = wood('#a06c3a'); B.tube([(-3, -44, 3), (0, 0, 7), (3, 42, 3)], [11, 10.4, 9.6], m); [B.cyl(-3, -54.6 - i * .4, 2, q, 1.6, B.mat(c, .8), rot=(pi / 2, 0, 0), bevel=.3) for i, (q, c) in enumerate(((10, '#ecc894'), (7, '#cc9a5e'), (5.6, '#ecc894'), (2.6, '#cc9a5e')))]
    B.tube([(7, 4, 13), (17, 8, 20), (22, 9, 27)], [3.4, 2.8, 1.6], m); B.ball(23, 9, 28, 4, B.mat('#7cc85a', .7), 1.3, .6, .9); B.blob([(-3, -12, 16, 4), (3, -4, 17, 4.6), (-2, 14, 16, 4)], B.mat('#6cb04a', .9, bump=.6, bump_size=12), 1.2)
def gate():
    for k in (-1, 1): B.cyl(k * 27, 0, 21, 5.2, 50, wood('#a86c36')); B.ball(k * 27, 0, 48, 6.2, wood('#d89a54'), 1, 1, .8)
    def leaf(): [B.box(4 + i * 7.6, 0, 18, 6, 3, 34 + (i % 2) * 2, wood('#e2b070'), 1.2) for i in range(5)]; [B.box(19, 2.6, z, 38, 2.6, 4.6, wood('#a86c36'), 1) for z in (8, 28)]
    B.group(leaf, -23, 0, 0, 1, (0, 0, -1.02))
def branch():
    m = wood('#94602f'); B.tube([(-33, 0, -4), (-32, 0, 26), (-24, 0, 44), (0, 0, 51), (24, 0, 49), (39, 0, 42)], [8.6, 7.6, 7, 6.2, 5, 3.4], m); B.tube([(4, 0, 51), (12, -2, 60), (18, -2, 64)], [4, 3, 2], m); [B.tube([(-33, 0, 2), (-33 + a * 10, b * 9, -3)], [5, 2], m) for a, b in ((-1, -1), (1, -.8), (-1, .6))]
    W.crown([(38, -2, 45, 11), (22, -2, 64, 12), (48, 0, 36, 8), (-8, 0, 58, 8)], '#2f7c3e', '#94dc70', .13)
def lamps():
    for k in (-1, 1):
        x = k * 26; B.cyl(x, 0, 16, 2.2, 40, B.mat('#4a5068', .4, metal=.6)); B.cyl(x, 0, -3, 6, 4, B.mat('#4a5068', .5)); B.cyl(x, 0, 45, 7.4, 17, B.mat('#ffd46a', .3, glow=1.5)); B.lathe([(10.5, 0), (3, 8), (0, 9.4)], B.mat('#4a5068', .4, metal=.5), x, 0, 53, curve=False); B.cyl(x, 0, 36.4, 9, 2.6, B.mat('#4a5068', .4, metal=.5)); [B.cyl(x + a * 7.6, b * 5 - 2, 45, .9, 17, B.mat('#4a5068', .4)) for a, b in ((-1, -.6), (1, -.6))]
def hedgehog():
    s, f = B.mat('#8a6440', .8), B.mat('#f0d0a4', .7); B.ball(-4, 0, 9, 15, B.mat('#6a4a30', .9), 1.15, .95, .92)
    for j in range(5):
        for i in range(9 - j): a, b = -1.2 + (i + j * .5) * 2.9 / (8 - j), .2 + j * .32; x, y, z = -5 + 15 * 1.12 * cos(b) * sin(a - .2), -13 * cos(b) * cos(a - .2) * .9, 9 + 14 * sin(b); B.lathe([(2.1, 0), (1.2, 5), (0, 10)], s if (i + j) % 2 else B.mat('#c09a6a', .8), x, y, z - 1, rot=(.5 - b * .4, (a - .6) * .55 - .5, 0), n=10)
    B.ball(13, -5, 6, 8, f, 1.05, .9, .95); B.lathe([(4.4, 0), (2.6, 6), (1, 9)], f, 18, -6.5, 5, rot=(0, pi / 2, 0), n=20); B.ball(28, -6.5, 5, 2.5, B.mat('#2a1c18', .2, coat=1)); [B.ball(x, y, 9.4, 1.7, B.mat('#1c1412', .1, coat=1)) for x, y in ((14, -11.6), (19, -9))]; B.ball(8, -9, 13, 3, f, 1, .6, 1); [B.ball(x, -10, -4, 3.6, f, 1.3, 1, .7) for x in (-10, 8)]
def bench():
    m = wood('#a5703e'); B.cyl(0, 0, 9, 9.6, 292, m, rot=(0, pi / 2, 0), bevel=2)
    for i, (q, c) in enumerate(((8.4, '#ecc894'), (6, '#cc9a5e'), (5, '#ecc894'), (2.4, '#cc9a5e'))): B.cyl(146.4 + i * .4, 0, 9, q, 1.6, B.mat(c, .8), rot=(0, pi / 2, 0), bevel=.3)
    [B.ball(x, -8.6, 9 + z, 4, B.mat('#7a4c28', .9), 1.5, .3, .8) for x, z in ((-104, 1), (18, -1))]; B.blob([(-134, -2, 17, 5), (-122, -3, 18, 5.6), (-110, -1, 17.4, 4)], B.mat('#6cb04a', .9, bump=.6, bump_size=12), 1.2).name = 'mossb'; B.blob([(62, -4, 17.6, 4), (72, -3, 18, 4.4)], B.mat('#6cb04a', .9, bump=.6, bump_size=12), 1.2); [B.ball(x, -8, -.5, 6, B.mat('#8a5a34', .9), 1.6, .8, .6) for x in (-100, 100)]


def blob(balls, m, res, n): B.blob(balls, m, res).name = n      # another name: Blender melts metaballs whose names begin alike
FUR, CREAM, SOCK = (lambda: B.mat('#f07c2c', .8, bump=.25, bump_size=14)), (lambda: B.mat('#fff2de', .8, bump=.2, bump_size=14)), (lambda: B.mat('#5a3222', .8))
def foxbody():
    blob([(0, 0, 14, 12), (0, 0, 24, 13), (0, 0, 35, 10)], FUR(), 1.3, 'partb'); blob([(1, -6.4, 15, 8), (1, -7.4, 24, 8.4), (1, -5.6, 34, 6.4)], CREAM(), 1.2, 'partc')
    for k in (-1, 1): B.tube([(k * 7, 0, 12), (k * 8, -1, 3)], [5, 4], SOCK()); B.ball(k * 8.6, -5, 0, 5.6, SOCK(), 1, 1.35, .7); B.tube([(k * 10, -2, 34), (k * 16, -4, 26), (k * 17, -6, 19)], [4.2, 3.6, 3.4], FUR()); B.ball(k * 17, -7, 17, 3.9, SOCK())
def foxtail(): B.tube([(0, 6, 2), (-9, 7, 3), (-19, 8, 8), (-27, 8, 18), (-31, 8, 29), (-32, 8, 34)], [4, 7, 9.4, 10, 9.4, 8.6], FUR()); B.tube([(-31.6, 8, 32), (-32, 7.6, 38), (-31, 7.4, 45), (-28, 7, 51)], [9, 7.6, 4.6, 1], CREAM())
def foxhead():
    blob([(0, 0, 18, 17), (-9, -1, 14, 12), (9, -1, 14, 12)], FUR(), 1.4, 'partf'); blob([(-9, -9, 9, 8), (9, -9, 9, 8), (1, -14, 7, 6.6), (1.4, -21, 6.6, 4)], CREAM(), 1.2, 'partg'); blob([(0, -13, 13, 6), (1, -19, 10.6, 3.6)], FUR(), 1.1, 'parth'); B.ball(1.6, -25.6, 9.4, 3.2, B.mat('#2a1a18', .15, coat=1), 1.15, .8, .85)
    for k in (-1, 1): B.flat([(-9, -5), (0, 21), (9, -5)], 6, FUR(), x=k * 13.5, z=32, y=2, bevel=2.4, rot=(0, k * .28, 0)); B.flat([(-5, -3), (0, 13), (5, -3)], 2, SOCK(), x=k * 13.7, z=32.6, y=-2, bevel=.8, rot=(0, k * .28, 0)); B.ball(k * 7.6, -15.4, 19.4, 3., B.mat('#1c1210', .1, coat=1), 1, .6, 1.25); B.ball(k * 7.6 + 1, -17.4, 21, 1, B.mat('#ffffff', .3, glow=.6))


def wild(f, pitch=24):
    def go(): S.T['pitch'] = pitch; f()
    return go
ALL = {'t2_tree': (wild(tree), 24, (-44, -14, 44, 84)), 't2_bush': (wild(bush), 24, (-46, -18, 46, 54)), 't2_rock': (wild(rock), 24, (-46, -20, 46, 54)), 't2_tent': (tent, 20, (-50, -18, 50, 72)), 't2_bridge': (bridge, 38, (-36, -40, 36, 52)), 't2_stones': (stones, 38, (-32, -40, 32, 44)), 't2_log': (log, 38, (-24, -48, 36, 48)),
       't2_gate': (gate, 22, (-40, -14, 40, 56)), 't2_branch': (branch, 22, (-54, -18, 66, 80)), 't2_lamps': (lamps, 22, (-42, -14, 42, 66)), 't2_hedgehog': (hedgehog, 16, (-32, -14, 38, 38)), 't2_bench': (bench, 18, (-158, -14, 158, 32)), 't2_foxbody': (foxbody, 8, (-28, -10, 28, 52)), 't2_foxtail': (foxtail, 8, (-48, -14, 12, 56)), 't2_foxhead': (foxhead, 8, (-34, -8, 34, 60))}
if __name__ == '__main__':
    out = sys.argv[1]
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ALL): f, p, b = ALL[n]; B.render(n, f, out, box=b, pitch=p, px=float(os.environ.get('PX', 2.4)), light=1.05); print(n, flush=True)
