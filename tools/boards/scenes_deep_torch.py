"""The places of Torchlight Tag with levels (src/ui/deep/torch_art.js forest, torch_art2.js ground, mapScene): the map of the wood with the stream and the hedge, the camp, the wood at night for the stones, the wood of level 4, the clearing of level 5.
  tools/boards/blend.sh tools/boards/scenes_deep_torch.py [torch_way,torch_camp,torch_map,torch_sneak,torch_clue]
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


def torch_sneak():
    """Level 4: the hill (the whole top row), the beach on the left, the farm on the right, the fire in the middle. Rows y 216, 338, 460, columns x 58, 168, 280, 392, 502."""
    W.hour('#e4ecff', 2.4, '#b4ccf4', .8, (-.5, .8, -1)); S.T['sky'] = ('#4c74a8', '#9cc4c8', .5); y = S.y_of; w1 = lambda x: 5 * sin(x / 37.) + 3 * sin(x / 13.)
    foot = lambda x: 284 + w1(x); shore = lambda l: 16 + 6 * sin(l / 26.) + 4 * sin(l / 11.)
    def beach(x, l): return max((x - 218 - 6 * sin(l / 24.)) / 26, (l - 262 - 5 * sin(x / 21.)) / 20) if l < 296 else 9
    def farm(x, l): return max((344 - x - 3 * sin(l / 24.)) / 14, (l - 262 - 3 * sin(x / 21.)) / 12) if l < 296 else 9
    def patch(x, l):
        d = math.hypot((x - 280) / 74, (l - 156) / 66) + .04 * sin(x / 9.) * sin(l / 8.)
        if d < 1.1: return ('#d2ae7c', soft((1.1 - d) / .2) * .95)
        h = l - foot(x) - 26 * cos((x - 280) / 300.)
        if -13 < h < 0 and l > foot(x) - 20: return ('#8a6a42' if h > -10 else '#5a5a3a', .92)
        if h >= 0: return ('#b4e27c' if h % 46 < 38 else '#8fc862', .85)
        b = beach(x, l)
        if b < 0: return ('#e0a83c' if x - shore(l) < 20 else '#ffcb52', soft(-b / .5) * .96)
        f = farm(x, l)
        if f < 0: return ('#8e6238' if sin(l / 3.6) > -.1 else '#b98a52', soft(-f / .4) * .94)
        return None
    W.ground(470, '#4f9a4a', '#7cc060', patch, size=.008, wave=2.)
    ls = list(range(-30, 282, 13)); o = B.flat([(shore(l), y(l)) for l in ls] + [(-60, y(280)), (-60, y(-30))], 1, B.mat('#2f86c8', .08, coat=1, bump=.4, bump_size=1.4), bevel=0); o.rotation_euler = (0, 0, 0); o.location.z = 3
    B.tube([(shore(l) + 1, y(l), 4) for l in ls if l < 268], 2.2, B.mat('#e4f6ff', .3, glow=.3)); r = random.Random(4)
    for i in range(24): x = r.uniform(170, 392); W.stones([(i * 25 - 10, foot(i * 25 - 10) + 26 * cos((i * 25 - 290) / 300.) - 13, 4 + i * 7 % 4)], '#a8b0ac') if all(abs(i * 25 - 10 - c) > 17 for c in (58, 168, 280, 392, 502)) else None
    for i in range(11): W.oak(i * 56 + (i * 37 % 11) - 4, 448 + (i % 2) * 8, 110, 8, '#2c7450', '#6cc076', '#80583c', '#5e3e2a', seed=i + 2, flat=True)
    wood = B.mat('#b88450', .7, bump=.3)
    for i in range(10):
        x = 350 + i * 23
        if all(abs(x - c) > 12 for c in (392, 502)): B.cyl(x, y(268), 0, 2.6, 17, wood)
    for a, b in ((350, 374), (411, 487), (516, 570)):
        for h in (7, 13): B.tube([(a, y(268) - 1, h), (b, y(268) - 1, h + .6)], 1.5, wood)
    leaf = B.mat('#5cb04c', .7)
    for x, l in ((366, 198), (446, 194), (548, 200), (366, 72), (448, 78), (540, 66), (446, 148), (548, 140)): B.ball(x, y(l), 6, 8, B.mat('#f0882c', .4, coat=.4), sz=.78); B.cyl(x, y(l), 11, 1.4, 5, leaf); B.ball(x + 7, y(l) - 3, 3, 4, leaf, sz=.4)
    for x, l, c in ((112, 196, '#f6b0b8'), (40, 96, '#ffe0b0'), (118, 84, '#f08a5a'), (196, 218, '#fff2e0'), (112, 140, '#c8a8f0'), (204, 96, '#f6b0b8')):
        if c == '#f08a5a': o = B.star(x, y(l), 3, 9, B.mat(c, .6), depth=4); o.rotation_euler = (math.radians(-90) * 0, 0, .3)
        else: W.stones([(x, l, 5)], c)
    on = lambda x, l: 0 if math.hypot((x - 280) / 74, (l - 156) / 66) < 1.08 or beach(x, l) < .1 or farm(x, l) < .1 or -16 < l - foot(x) - 26 * cos((x - 280) / 300.) < 2 else (.35 if l > foot(x) else .8)
    W.blades(5200, -10, 436, '#3c8040', '#a2d87c', (4, 8), 3, on, w=1.6); W.flowers(44, 8, 420, ('#ffffff', '#ffe27a', '#d8b0f4'), 5, 1.0, lambda x, l: on(x, l) > 0)
    W.stones([(280 + cos(i * .42) * 74, 156 + sin(i * .42) * 66, 3 + i * 7 % 3) for i in range(15)], '#b8b4ae')


def torch_clue():
    """Level 5: two rows of friends (feet y 220 and 324) in a clearing, in front a table of planks for the word tiles (y 338 and below)."""
    W.hour('#e0e8ff', 2.4, '#b4ccf4', .8, (-.5, .8, -1)); S.T['sky'] = ('#4c74a8', '#9cc4c8', .5); y = S.y_of
    def patch(x, l): d = min(abs(l - 338 - 3 * sin(x / 40.)) / 17, abs(l - 236 - 3 * sin(x / 33.)) / 17); return ('#d2ae7c', soft((1.25 - d) / .5) * .85) if d < 1.25 and 14 < x < 546 else None
    W.ground(452, '#4c9448', '#82c464', patch, size=.008, wave=2.)
    for i in range(11): W.oak(i * 56 + (i * 37 % 11) - 4, 440 + (i % 2) * 8, 110, 8, '#2c7450', '#6cc076', '#80583c', '#5e3e2a', seed=i + 2, flat=True)
    W.fog(436, '#8cc0c0', .2); on = lambda x, l: 0 if l < 226 or abs(l - 338) < 20 or abs(l - 236) < 20 else .8
    W.blades(4600, 224, 432, '#3c8040', '#9ad478', (4.5, 9), 3, on, w=1.7); W.flowers(26, 226, 420, ('#ffffff', '#ffe27a', '#d8b0f4'), 5, 1.0, lambda x, l: on(x, l) > 0)
    for i, l in enumerate((203, 164, 125, 86, 47, 8)): B.box(280, y(l), 9, 620, 69.4, 8, B.mat(('#b07a46', '#a87040', '#b88450')[i % 3], .55, bump=.35, bump_size=2.2), r=2)
    B.box(280, y(222) - 1, 12, 620, 9, 9, B.mat('#8a5a30', .6, bump=.3), r=2)


ALL = {'torch_way': (torch_way, 560, 560, 34), 'torch_camp': (torch_camp, 560, 560, 30), 'torch_map': (torch_map, 560, 560, 20), 'torch_sneak': (torch_sneak, 560, 560, 34), 'torch_clue': (torch_clue, 560, 560, 34)}
if __name__ == '__main__':
    import traceback
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL):
        f, w, h, p = ALL[n]
        try: S.scene(n, f, w, h, p, out=os.environ.get('OUT'), quality=int(os.environ.get('Q', 72)))
        except Exception: traceback.print_exc()
