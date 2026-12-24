"""The places of Torchlight Tag with levels (src/ui/deep/torch_art.js forest, torch_art2.js ground, mapScene): the map of the wood with the stream and the hedge, the camp, the wood at night for the stones.
  tools/boards/blend.sh tools/boards/scenes_deep_torch.py [torch_way,torch_camp,torch_map]
The numbers of torch_way are those of core/deep/torch.js: OPEN 150 and 410, STREAM y 384, HEDGE y 232, the feet of the things y 462, 340, 196. line = 560 - y."""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B, scene as S, wood_kit as W
from b_torch2 import tent
sin, cos = math.sin, math.cos
OPEN = (150, 410); soft = lambda d: max(0, min(1, d))


def torch_way():
    W.hour('#e4ecff', 2.4, '#b4ccf4', .8, (-.5, .8, -1)); S.T['sky'] = ('#4c74a8', '#9cc4c8', .5); SAND = '#dcbc84'; low, high = (lambda x: 155 + 3 * sin(x / 34.)), (lambda x: 191 + 3 * sin(x / 41. + 1))
    def way(x, l):
        d = [abs(l - (203 + 3 * sin(x / 60.))) / 11 if 24 < x < 536 else 9, abs(l - (346 + 3 * sin(x / 50.))) / 11 if 24 < x < 536 else 9]
        for o in OPEN: d += [abs(x - o - 3 * sin(l / 22.)) / 17 if 190 < l < 352 else 9, abs(x - o) / 19 if 120 < l < 160 else 9]
        d.append(math.hypot((x - 280) / 92, (l - 88) / 42)); w = 280 + (OPEN[0] - 280 if x < 280 else OPEN[1] - 280) * soft((l - 88) / 44.); d.append(abs(x - w) / 21 if 84 < l < 140 else 9); return min(d)
    def patch(x, l): d = way(x, l); return (SAND, soft((1.2 - d) / .45) * .9) if d < 1.2 else (('#4a9054', .45) if l > 330 else None)
    W.ground(470, '#569c4c', '#8ecc6a', patch, size=.008, wave=2.); y = S.y_of
    pts = [(x, y(low(x))) for x in range(-30, 600, 14)] + [(x, y(high(x))) for x in range(590, -40, -14)]; o = B.flat(pts, 1, B.mat('#2f86c8', .08, coat=1, bump=.4, bump_size=1.4), bevel=0); o.rotation_euler = (0, 0, 0); o.location.z = 4
    r = random.Random(5); foam = B.mat('#a8dcf8', .3, glow=.35)
    for i in range(30): x = i * 19 + r.uniform(-6, 6); l = 162 + r.random() * 22; n = r.uniform(5, 11); B.tube([(x - n, y(l), 6), (x, y(l + 1.6), 6.4), (x + n, y(l), 6)], [.3, 1., .3], foam)
    W.stones([(x + r, (low if q else high)(x) + (-2 if q else 2), 3 + (x * 7 % 5)) for q in (0, 1) for x, r in [(k * 19 - 4, k * 5 % 7) for k in range(31)] if all(abs(x - a) > 30 for a in OPEN)], '#b4bccb')
    for a, b in ((-24, OPEN[0] - 40), (OPEN[0] + 42, OPEN[1] - 42), (OPEN[1] + 40, 584)): W.hedge(a, b, 310, 36, '#28703e', '#74c060', seed=int(a) + 40)
    for i in range(11): W.oak(i * 56 + (i * 37 % 11) - 4, 444 + (i % 2) * 8, 110, 8, '#2c7450', '#6cc076', '#80583c', '#5e3e2a', seed=i + 2, flat=True)
    on = lambda x, l: 0 if way(x, l) < 1.12 or 148 < l < 206 or 300 < l < 336 else .8
    W.blades(5600, -10, 430, '#3c8040', '#a2d87c', (4, 8), 3, on, w=1.6); W.flowers(40, 14, 420, ('#ffffff', '#ffe27a', '#d8b0f4'), 5, 1.0, lambda x, l: on(x, l) > 0)
    for x, l, h in ((26, 128, 12), (36, 122, 8), (534, 120, 13), (222, 272, 9), (540, 262, 11), (18, 284, 10)): W.toadstool(x, l, h, '#e2442f')
    W.fern(6, 60, 1., '#48a058', seed=3); W.fern(552, 58, 1., '#48a058', seed=5)


def torch_camp():
    W.hour('#e0e8ff', 2.4, '#b4ccf4', .8, (-.5, .8, -1)); S.T['sky'] = ('#4c74a8', '#9cc4c8', .5); y = S.y_of
    def patch(x, l): d = math.hypot((x - 280) / 272, (l - 206) / 132) + .05 * sin(x / 23.) * sin(l / 17.); return ('#d2ae7c', soft((1.08 - d) / .22) * .92) if d < 1.08 else None
    W.ground(420, '#4c9448', '#82c464', patch, size=.008, wave=2.)
    for i in range(10): W.oak(i * 62 + (i * 31 % 13) - 6, 428, 130, 7, '#3c7a6a', '#6ab890', '#6a5a58', '#54464a', seed=i, flat=True)
    W.fog(424, '#8cc0c0', .25)
    for x in (-6, 122, 188, 254, 410, 462, 566): W.oak(x, 400, 130, 10, '#2c7450', '#6cc076', '#80583c', '#5e3e2a', seed=x)
    W.hedge(-20, 580, 394, 22, '#2f7c4a', '#78c870', seed=2); tent(60, y(364), 1.2, .5, '#f0913a'); tent(330, y(376), 1.1, .5, '#4a9ad0')
    for i in range(12): B.ball(96 + i * 17, y(378) - 26, 78 - 9 * sin(i / 11 * math.pi) + i * .5, 2.8, B.mat(('#ffd46a', '#ff9a5a', '#9ae0a0')[i % 3], .3, glow=1.3))
    B.tube([(94 + i * 17, y(378) - 26, 83 - 9 * sin(i / 11 * math.pi) + i * .5) for i in range(13)], .8, B.mat('#3a3040', .8)); on = lambda x, l: 0 if math.hypot((x - 280) / 272, (l - 206) / 132) < 1.04 else .8
    W.blades(4200, -10, 384, '#3c8040', '#9ad478', (4.5, 9), 3, on, w=1.7); W.flowers(30, 10, 376, ('#ffffff', '#ffe27a', '#d8b0f4'), 5, 1.1, lambda x, l: on(x, l) > 0)
    W.stones([(280 + cos(i * .21) * 268, 206 + sin(i * .21) * 128, 3 + i * 7 % 4) for i in range(30)], '#b8b4ae')
    for x, l, h in ((22, 92, 15), (34, 84, 10), (538, 96, 15), (526, 88, 10), (16, 330, 11)): W.toadstool(x, l, h, '#e2442f')
    W.fern(10, 40, 1.2, '#48a058', seed=3); W.fern(548, 44, 1.2, '#48a058', seed=6); W.stump(26, 292, 12, 15)


def torch_map():
    W.hour('#a8c4ff', 1.9, '#2f5a9a', .8, (-.4, .8, -1)); S.T['sky'] = ('#0d1c46', '#2c6090', .55); y = S.y_of; path = lambda l: 280 + 74 * sin(l / 58. + .6)
    def patch(x, l): d = abs(x - path(l)) / (40 - l * .06); return ('#a89a86', soft((1.15 - d) / .35) * .85) if d < 1.15 else None
    W.ground(350, '#1f5a50', '#3f8a68', patch, size=.008, wave=3.); W.star_field(60, 0, 560, 430, 556, 7)
    for i in range(10): W.oak(i * 62, 356, 130 + i * 29 % 40, 7, '#24566e', '#3f7c8c', '#33506a', '#2a4058', seed=i, flat=True)
    W.fog(352, '#4f94a8', .34)
    for x, h in ((14, 190), (92, 160), (180, 140), (386, 142), (470, 166), (548, 196)): W.oak(x, 334, h, 10, '#1a5450', '#3f9478', '#4a4858', '#38384a', seed=x)
    W.hedge(-20, 580, 326, 20, '#1c5a4e', '#48a07c', seed=2); tent(214, y(276), .8, 1, '#f0913a'); tent(396, y(268), .8, 1, '#4a9ad0'); tent(30, y(286), .72, 1, '#e8607a')
    for x, l in ((66, 252), (296, 236), (532, 250)): W.paper_lantern(x, l, 20); W.glow(x, y(l) - 20, 44, '#ffb45a', .4, 12)
    on = lambda x, l: 0 if abs(x - path(l)) < 48 - l * .06 else .8; W.blades(4200, -10, 320, '#1f6450', '#5cb488', (5, 10), 3, on, w=1.8); W.flowers(34, 10, 310, ('#d8e8ff', '#ffe27a', '#c8a8f4'), 5, 1.2, lambda x, l: on(x, l) > 0)
    for x, l, h in ((40, 212, 20), (58, 202, 13), (520, 200, 22), (502, 190, 14)): W.toadstool(x, l, h, '#ff8a5a', '#ffeec0', lit=.6)
    W.log(76, 150, 60, 10, .3); W.fern(10, 214, 1.1, '#2f8a60', seed=4)


ALL = {'torch_way': (torch_way, 560, 560, 34), 'torch_camp': (torch_camp, 560, 560, 30), 'torch_map': (torch_map, 560, 560, 20)}
if __name__ == '__main__':
    import traceback
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL):
        f, w, h, p = ALL[n]
        try: S.scene(n, f, w, h, p, out=os.environ.get('OUT'), quality=int(os.environ.get('Q', 72)))
        except Exception: traceback.print_exc()
