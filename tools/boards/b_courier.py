"""The figures of Night Mail (src/ui/deep/courier_art2.js): what drives and walks on the wet road, seen from behind and above; the small red van from the side.
  tools/boards/blend.sh tools/boards/b_courier.py <folder> [name,…]      then: python tools/boards/pack.py <folder> b_courier
The middle of the thing is the middle of the picture; y is the way it drives (away from us)."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B
pi, cos, sin = math.pi, math.cos, math.sin
TOP = 58
GL = lambda: B.mat('#23304e', .08, coat=1)
RUB = lambda: B.mat('#23232e', .7)
RED = lambda: B.mat('#ff4a38', .3, glow=.8)
SUN = lambda: B.mat('#fff0b0', .3, glow=.9)


def body(w, l, h, m, roof, z=0, r=7, front=.3, back=.12):
    """A toy car: the lower half, the cabin with its windows, wheels and lights. w wide, l long."""
    B.box(0, 0, z + h * .3, w, l, h * .6, m, r); y0, y1 = -l / 2 + l * back, l / 2 - l * front; B.box(0, (y0 + y1) / 2, z + h * .72, w * .84, y1 - y0, h * .56, GL(), r * .8); B.box(0, (y0 + y1) / 2 - 1, z + h * .97, w * .8, (y1 - y0) * .84, 5, roof, 2.4)
    for sx in (-1, 1):
        for q in (-.3, .3): B.cyl(sx * (w / 2 - 1), q * l, z + 4, 6.6, 6, RUB(), rot=(0, pi / 2, 0), bevel=1.6)
        B.box(sx * w * .34, -l / 2 - .4, z + h * .36, w * .2, 3, 5.4, RED(), 1.2); B.box(sx * w * .34, l / 2, z + h * .36, w * .2, 3, 5.4, SUN(), 1.2)
def van():
    m, d = B.mat('#dc3f2e', .3, coat=.9), B.mat('#ba2e24', .35, coat=.7); body(47, 72, 30, m, m, -10, 8, .1, .42); B.box(0, -13, 8, 44, 46, 34, m, 6); B.box(0, -13, 26, 36, 38, 3, d, 1.4)
    B.box(0, -13, 28.4, 25, 17, 1.6, B.mat('#fff8e6', .5), .7); k = B.mat('#7a3a24', .6); B.tube([(-12, -5.4, 29.8), (0, -13.4, 30), (12, -5.4, 29.8)], .9, k, smooth=False); B.tube([(-12, -20.6, 29.8), (-4, -14.4, 29.8)], .7, k, smooth=False); B.tube([(12, -20.6, 29.8), (4, -14.4, 29.8)], .7, k, smooth=False)
    B.box(0, -36.4, 6, 1.4, 1.4, 22, d, .3); [B.box(q * 9, -36.6, 13, 12, 1.4, 9, GL(), 1) for q in (-1, 1)]; [B.ball(q * 25, 18, 8, 4, m, 1, .7, 1) for q in (-1, 1)]
def car():
    m = B.tint('col', '#3f86c8', .3, coat=.9); body(46, 70, 28, m, m, -10)
def bus():
    m, d = B.mat('#c8801a', .4, coat=.5), B.mat('#8f4d1c', .8); B.box(0, 0, 4, 58, 126, 36, m, 8); B.box(0, 0, 9, 59, 112, 12, GL(), 3); B.box(0, 0, 24, 48, 112, 5, d, 3); [B.box(0, -40 + i * 27, 28, 30, 13, 4, B.mat('#e0b46a', .7), 2) for i in range(4)]; B.box(0, -63, 10, 40, 2, 15, GL(), 2)
    for sx in (-1, 1): [B.cyl(sx * 27, q, -8, 8, 7, RUB(), rot=(0, pi / 2, 0), bevel=1.6) for q in (-36, 38)]; B.box(sx * 21, -63.4, -5, 11, 3, 6, RED(), 1.4)
def bike():
    k = B.mat('#26304e', .4, coat=.5, metal=.4); [B.ring(0, y, -4, 9, 1.8, RUB(), rot=(0, pi / 2, 0)) for y in (-17, 18)]; B.tube([(0, -17, -4), (0, -4, 6), (0, 15, 8), (0, 18, -4)], 1.8, k); B.tube([(-11, 13, 14), (0, 17, 12), (11, 13, 14)], 1.7, k)
    c = B.mat('#4ea05c', .7, bump=.2); B.box(0, -4, 17, 19, 16, 23, c, 7, rot=(-.3, 0, 0)); [B.tube([(q * 9, 0, 24), (q * 13, 8, 18), (q * 10, 13, 15)], 3.4, c) for q in (-1, 1)]; [B.tube([(q * 5, -5, 7), (q * 7, 5, 4), (q * 5, 1, -7)], 3.8, B.mat('#3d4a78', .7)) for q in (-1, 1)]
    B.ball(0, 2, 35, 10, B.mat('#f2c23a', .25, coat=1), 1, 1.12, .94); [B.box(q * 4, 1, 44, 1.6, 15, 2, B.mat('#c8922a', .4), .6) for q in (-1, 1)]; B.box(0, -19, 10, 20, 12, 12, B.mat('#c08a52', .8, bump=.6, bump_size=30), 2); B.ball(0, -19, 18, 5, B.mat('#e8583e', .5)); B.ball(6, -18, 17, 4, B.mat('#6cb84e', .5)); B.ball(0, -27, 5, 3, RED())
def cone():
    o, w = B.mat('#f27a2a', .45, coat=.4), B.mat('#fff8ea', .5); [B.box(-35 + i * 14, 0, 8, 14.2, 5, 13, B.mat('#e8483a', .45, coat=.4) if i % 2 else w, 1.4) for i in range(6)]
    for x in (-36, 36): B.box(x, 0, -14, 22, 20, 4, B.mat('#c9561c', .6), 2); B.lathe([(9, 0), (6.8, 10), (4.4, 22), (2, 33), (0, 34)], o, x, 0, -13, curve=False); B.lathe([(6.9, 0), (5.4, 7), (5.2, 7), (6.6, 0)], w, x, 0, -3, curve=False)
    B.ball(-20, 0, 18, 4.4, SUN()); B.ball(20, 0, 18, 4.4, SUN())
def pumpkin():
    m = B.mat('#dd6212', .5, coat=.3); B.ball(0, 0, 0, 17, B.mat('#8a3408', .8), 1, 1, .62); [B.ball(cos(i * pi / 4) * 14, sin(i * pi / 4) * 14.5, 0, 9, m, 1, 1, 1.32) for i in range(8)]; B.tube([(0, 0, 14), (1, -2, 20), (5, -4, 24)], [3.4, 2.8, 2.4], B.mat('#5a8a3a', .7)); B.tube([(2, -3, 17), (10, -8, 19), (15, -6, 14)], [1.4, 1.2, .8], B.mat('#6cae4a', .7))
def puddle():
    w = B.mat('#4a74c4', .04, coat=1); e = B.mat('#7fa4e4', .15, coat=1); pts = [(-46, -2), (-34, 16), (-10, 20), (8, 26), (32, 18), (46, 2), (34, -16), (10, -24), (-16, -20), (-36, -18)]
    B.flat(pts, 2, e, curve=True, bevel=.9, rot=(-pi / 2, 0, 0)); B.flat([(x * .9, y * .86) for x, y in pts], 3, w, curve=True, bevel=1.2, rot=(-pi / 2, 0, 0)); [B.ball(x, y, 1.6, 3, B.mat('#fff0c8', .2, glow=.5), a, .5, .1) for x, y, a in ((-14, 8, 4), (16, -6, 2.4), (-22, -6, 1.6))]
def cat(k):
    m = B.tint('col', '#f0a850', .7, bump=.3, bump_size=20); z = -18
    B.blob([(-14, 0, 0, 10), (-2, 0, 1, 10.5), (9, 0, 2, 10)], m, res=1.4)
    for i, (x, y) in enumerate(((-16, -4), (-13, 5), (9, -4), (13, 5))): f = (6 if (i + k) % 2 else -6); B.tube([(x, y, -2), (x + f * .5, y, -10), (x + f, y, z + 2)], [4.6, 3.8, 3.6], m); B.ball(x + f + 1.6, y, z + 1.6, 3.6, B.mat('#fff4e6', .7), 1.2, 1, .7)
    B.ball(22, -1, 12, 12.4, m, 1.04, 1, .92); [B.flat([(-5, 0), (5, 0), (1, 11)], 4, m, y=y, bevel=1, x=x, z=20) for x, y in ((16, 3), (26, -4))]; [B.flat([(-2.6, 0), (2.6, 0), (.6, 6)], 1, B.mat('#ff9aa0', .6), y=y - 2.6, bevel=.3, x=x, z=21.4) for x, y in ((16, 3), (26, -4))]
    [B.ball(x, y, 13, 2.3, B.mat('#231a16', .15, coat=1), 1, .5, 1.2) for x, y in ((25, -12.2), (32, -6.6))]; B.ball(30.6, -10.6, 9, 1.7, B.mat('#e0707a', .4)); B.ball(29, -9.6, 7.4, 4.2, B.mat('#fff4e6', .7), 1, .8, .7)
    B.tube([(-22, 0, 3), (-31, 1, 10), (-33, 2, 22 + 3 * k), (-28 - 4 * k, 2, 30)], [3.6, 3.6, 3.4, 3], m)
def side():
    m, d = B.mat('#dc3f2e', .3, coat=.9), B.mat('#ba2e24', .35, coat=.7); B.box(-14, 0, 2, 66, 36, 48, m, 8); B.box(27, 0, -6, 38, 36, 32, m, 9); B.box(24, 0, 8, 24, 33, 22, GL(), 7); B.box(0, 0, -21, 92, 37, 6, B.mat('#39405e', .5), 2)
    B.box(-16, -18.6, 4, 36, 1.6, 23, B.mat('#fff8e6', .5), .7); k = B.mat('#7a3a24', .6); B.tube([(-33, -20, 14), (-16, -20, 2), (1, -20, 14)], 1.1, k, smooth=False); B.box(-14, 0, 27, 56, 30, 3, d, 1.4)
    for x in (-28, 27): B.cyl(x, -17, -22, 11.5, 8, RUB(), rot=(pi / 2, 0, 0), bevel=2.4); B.cyl(x, -21.4, -22, 5.4, 3, B.mat('#dfe6f2', .3, metal=.5, coat=.5), rot=(pi / 2, 0, 0), bevel=1)
    B.ball(45, -12, -10, 4.6, SUN(), .7, 1, 1); B.box(-47, -12, -8, 3, 7, 8, RED(), 1)


ALL = {'co_van': (van, TOP, (-40, -52, 40, 52)), 'co_car': (car, TOP, (-40, -52, 40, 52)), 'co_bus': (bus, TOP, (-46, -80, 46, 80)), 'co_bike': (bike, TOP, (-34, -44, 34, 44)), 'co_cone': (cone, 40, (-60, -36, 60, 40)), 'co_pumpkin': (pumpkin, 34, (-34, -34, 34, 36)), 'co_puddle': (puddle, TOP, (-60, -36, 60, 36)),
       'co_cat1': (lambda: cat(0), 24, (-48, -34, 48, 44)), 'co_cat2': (lambda: cat(1), 24, (-48, -34, 48, 44)), 'co_side': (side, 10, (-60, -44, 60, 44))}
if __name__ == '__main__':
    out = sys.argv[1]
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ALL): f, p, b = ALL[n]; B.render(n, f, out, box=b, pitch=p, px=float(os.environ.get('PX', 2.4)), light=1.05); print(n, flush=True)
