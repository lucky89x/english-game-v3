"""The figures on the roads of levels 4 and 5 of Night Mail (src/ui/deep/courier_art2.js): a cow that sleeps across two lanes, a snow heap, a snowman, a snowball.
  tools/boards/blend.sh tools/boards/b_courier2.py <folder> [name,...]      then: python tools/boards/pack.py <folder> b_courier2"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B
pi, cos, sin = math.pi, math.cos, math.sin
SNOW = lambda c='#eef4ff': B.mat(c, .85, bump=.3, bump_size=8)


def cow(awake):
    """She lies on her side of the road, the head to the right."""
    w, d, pk, horn = B.mat('#fbf4ea', .7, bump=.15, bump_size=12), B.mat('#4a4250', .7, bump=.15, bump_size=12), B.mat('#eda9a4', .5, coat=.2), B.mat('#e8d6ac', .4, coat=.4)
    B.blob([(-62, 0, 0, 23), (-38, 2, 3, 27), (-8, 2, 4, 28), (22, 1, 4, 26), (42, 0, 5, 20)], w, res=2.2, stiff=2.)
    for x, y, z, r, a in ((-52, -8, 17, 15, 1.2), (-10, -16, 18, 15, 1.35), (22, -4, 23, 13, 1.2), (-32, 10, 24, 12, 1.4)): B.ball(x, y, z, r, d, a, 1, .72)
    for x, y, q in ((-56, -24, 1), (-26, -28, 1), (20, -27, 1), (46, -22, 1)): B.tube([(x - 9, y + 3, -12), (x, y - 5, -14), (x + 11, y - 4, -15)], [7, 6.4, 5.6], w); B.ball(x + 15, y - 4, -15, 6, d, 1, .95, .85)
    B.tube([(-83, 2, 4), (-94, -4, 0), (-98, -14, -8), (-92, -22, -13)], [3.2, 2.6, 2.4, 2.2], w); B.ball(-90, -24, -13, 5, d, 1.3, 1, .9)
    def head():
        B.ball(0, 0, 0, 18, w, .96, 1, 1.02); B.ball(-7, -7, 8, 11, d, .9, .9, 1); B.ball(0, -10, -10, 13, pk, 1.15, .8, .74)
        for k in (-1, 1):
            B.ball(k * 22, 1, 7, 9, d if k < 0 else w, 1.15, .45, .62, rot=(0, k * .3, 0)); B.tube([(k * 9, 0, 15), (k * 13, -1, 22), (k * 11, -2, 29)], [3.6, 3, 1.4], horn); B.ball(k * 5, -20.4, -9, 2.3, B.mat('#8a4a50', .6), .8, .5, 1)
            if awake: B.ball(k * 8, -15.6, 3, 3.7, B.mat('#231a16', .12, coat=1), 1, .6, 1.25); B.ball(k * 8 + 1.2, -17.6, 5, 1.2, B.mat('#ffffff', .3, glow=.6))
            else: B.tube([(k * 8 - 4.6, -16.4, 3.4), (k * 8, -17.6, .8), (k * 8 + 4.6, -16.4, 3.4)], 1.1, B.mat('#231a16', .5))
        if awake: B.ball(0, -18, -16, 5, B.mat('#a8464e', .6), 1.2, .5, .8)
    B.group(head, 66, -10, 18 if awake else 5, 1., (0, .02 if awake else .16, .12)); B.ring(54, -6, 6 if awake else 0, 15, 2.6, B.mat('#d8402e', .5, coat=.4), rot=(0, 1.1, 0)); B.ball(60, -24, -8 if awake else -11, 5.6, B.mat('#f2c23a', .25, metal=.5, coat=.8))
def drift():
    B.blob([(-26, 0, -12, 12), (-10, 2, -7, 17), (10, 1, -8, 16), (27, -1, -12, 11), (0, -9, -11, 13), (16, -9, -13, 10), (-18, -8, -13, 10)], SNOW(), res=1.6, stiff=2.2); [B.ball(x, y, z, r, SNOW('#ffffff')) for x, y, z, r in ((-34, -10, -17, 4), (33, -9, -17, 4.6), (4, -20, -17, 3.6))]
    B.tube([(14, 0, 4), (20, 2, 16), (18, 3, 24)], [1.7, 1.4, .8], B.mat('#6b4a34', .8)); B.tube([(20, 2, 15), (27, 2, 21)], [1.2, .7], B.mat('#6b4a34', .8))
def snowman():
    w = SNOW(); k = B.mat('#26263a', .5, coat=.4); B.ball(0, 0, -16, 21, w, 1, 1, .88); B.ball(0, 0, 9, 15.4, w); B.ball(0, -1, 29, 11.4, w)
    B.lathe([(13, 0), (13, 2), (8.4, 2.4), (8, 14), (0, 14.6)], k, 0, 0, 37, curve=False); B.ring(0, 0, 40.6, 8.3, 1.5, B.mat('#d8402e', .5)); B.ring(0, -.6, 20, 10.6, 3.4, B.mat('#3f8a5c', .8, bump=.3, bump_size=20)); B.box(7, -12, 12, 6, 3.4, 15, B.mat('#3f8a5c', .8, bump=.3, bump_size=20), 1.6, rot=(0, .16, 0))
    B.lathe([(2.8, 0), (1.6, 7), (0, 13)], B.mat('#f07a2c', .5), 0, -11, 28.6, rot=(pi / 2, 0, 0)); [B.ball(q * 4.4, -11.2, 32.4, 1.7, k) for q in (-1, 1)]; [B.ball(0, -15.2 - q * .3, 12 - q * 7, 1.8, k) for q in (0, 1)]
    for q in (-1, 1): B.tube([(q * 13, 0, 12), (q * 26, -2, 18), (q * 33, -3, 27)], [1.7, 1.4, 1], B.mat('#6b4a34', .8)); B.tube([(q * 26, -2, 18), (q * 34, -3, 18)], [1.2, .8], B.mat('#6b4a34', .8))
def ball():
    B.ball(0, 0, 0, 22, SNOW()); [B.ball(cos(a) * r, -18 + abs(cos(a)) * 2, sin(a) * r, 5 + i % 3 * 1.6, SNOW('#ffffff'), 1, .5, 1) for i, (a, r) in enumerate(((.4, 12), (1.7, 9), (2.8, 13), (4., 10), (5.2, 13), (3.3, 3)))]; B.flat([(-4, -2), (0, 5), (4, -2), (0, -5)], 1.4, B.mat('#8a5a34', .7), y=-21.4, bevel=.4, x=7, z=6)


ALL = {'co2_cow1': (lambda: cow(False), 34, (-108, -44, 100, 54)), 'co2_cow2': (lambda: cow(True), 34, (-108, -44, 100, 62)), 'co2_drift': (drift, 34, (-46, -30, 46, 34)), 'co2_snowman': (snowman, 24, (-42, -42, 42, 58)), 'co2_ball': (ball, 10, (-28, -28, 28, 28))}
if __name__ == '__main__':
    out = sys.argv[1]
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ALL): f, p, b = ALL[n]; B.render(n, f, out, box=b, pitch=p, px=float(os.environ.get('PX', 2.4)), light=1.05); print(n, flush=True)
