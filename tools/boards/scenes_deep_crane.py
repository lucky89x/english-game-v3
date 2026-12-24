"""The places of Quayside Crane with levels (src/ui/deep/crane_art*.js): the harbour of the level map and of the end, the evening behind level 3, the ground of the idea cards.
  tools/boards/blend.sh tools/boards/scenes_deep_crane.py [crane_map,crane_sea_eve,crane_farm_eve,crane_idea]
crane_map: the edge of the quay at y 330 (the lower card lies on the quay), the horizon at y 150, calm water between them for the stones; the tower stands at the right."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, random, b3d as B, scene as S, harbour_kit as H, b_crane as C, scenes_harbour as Q
PI = math.pi; L = H.at_line; up = lambda line, y: L(line, y)
STONE = ['#e8cfa2', '#dfc292', '#ecd6ae', '#d9ba88', '#e6caa0']


def crane_map():
    y0 = S.y_of(230); y1 = S.y_of(410); sea = B.box(280, (y0 + y1) / 2, -6, 1300, y1 - y0 + 60, 12, H.painted(.45, .4, 0), 0); H.paint(sea, lambda x, y, z: B.mix('#3fa9cf', '#92dde4', H.smooth(.1, 1, (y - y0) / (y1 - y0))))
    r = random.Random(3); foam = B.mat('#d6f4f6', .4, glow=.12)
    for i in range(46): x = r.uniform(4, 556); l = r.uniform(240, 396); n = r.uniform(5, 11) * (1.1 - (l - 230) / 300); B.tube([(x - n, S.y_of(l), 1), (x, S.y_of(l + 1.6), 1.4), (x + n, S.y_of(l), 1)], [.3, 1., .3], foam)
    for x, w, h, col in ((40, 190, 60, '#93cf96'), (210, 160, 34, '#a9dba6'), (420, 220, 54, '#8ccb92'), (560, 130, 40, '#b4e0b0')): H.dome(x, y1 + 60, 0, w, 60, h * 1.2, B.mat(col, .9, bump=.3, bump_size=2, second=B.lighter(col, .16)))
    for x, w, h, col, q in ((20, 30, 34, '#fff0d6', '#e2674a'), (56, 28, 30, '#ffd9c2', '#4f94d0'), (330, 30, 36, '#fbe6b4', '#d8506a'), (366, 26, 28, '#dff0dc', '#e8923a'), (404, 30, 34, '#fff4e4', '#4fa878')): Q.house(x, 404, w, h, col, q)
    for x, h in ((38, 30), (76, 34), (200, 26), (240, 32), (348, 26), (386, 32), (430, 36), (470, 28), (552, 36)): Q.tree(x, 402, h, '#6cbc5a')
    Q.lighthouse(128, y1 - 20, L(398, y1 - 20), 74)
    for i in range(-1, 9): B.box(35 + i * 70, y0 - 40, -18, 68.6, 90, 38, B.mat(STONE[i % 5], .8, coat=.05, bump=.35, bump_size=3), 3)      # the edge of the quay
    for j in range(5):
        for i in range(-1, 9): B.box(20 + i * 74 + (j % 2) * 36, y0 - 130 - j * 160, -20, 72.4, 158, 38, B.mat(STONE[(i * 2 + j) % 5], .85, coat=.03, bump=.4, bump_size=3), 3)
    y = y0 - 20; tw = lambda dx: B.group(C.leg, 500 + dx, y, 0, (1, 1, 1.02)); tw(0); tw(40); [B.tube([(503, y + 2, 34 + k * 44), (537, y + 2, 72 + k * 44)], 2, B.mat('#e06420', .35, coat=.4)) for k in range(4)]; z = 240
    for i in range(4): B.group(C.beam, 556 - 96 * (i + 1), y, z)
    B.group(C.trolley, 376, y - 4, z); B.tube([(376, y - 4, z - 10), (376, y - 4, z - 48)], 1.4, B.mat('#4a3a34', .6)); B.group(C.hook, 376, y - 4, z - 52); B.group(C.crate, 376, y - 14, z - 86, 1.05); [B.tube([(376, y - 4, z - 61), (376 + s * 12, y - 10, z - 69)], 1, B.mat('#6a4a30', .8)) for s in (-1, 1)]
    for x, l, f, s in ((30, 232, C.crate, 1.5), (62, 226, C.sack, 1.4), (104, 224, C.fruit, 1.2)): B.group(f, x, S.y_of(l), 2, s)


def idea():
    """A strip of the quay with calm sky, 420 x 168; the floor at y 142 from the top (line 26)."""
    y1 = S.y_of(48); o = B.box(210, y1 / 2, -6, 700, y1, 12, H.painted(.5, .4, 0), 0); H.paint(o, lambda x, y, z: '#7fd2e0')
    for x, w, h, col in ((40, 150, 30, '#a9dba6'), (330, 200, 40, '#93cf96')): H.dome(x, y1 + 40, 0, w, 40, h, B.mat(col, .9, bump=.3, bump_size=2))
    for i in range(-1, 9): B.box(26 + i * 52, -30, up(26, -30) - 8, 51, 110, 16, B.mat(STONE[i % 5], .8, bump=.35, bump_size=3), 2.6)
    for i in range(-1, 6): B.group(C.beam, i * 96 - 30, -60, up(154, -60))


DAY = dict(sun=2.7, sky=.62, col='#fff0d2'); EVE = dict(sun=2.8, sky=.5, col='#ffbe84', world='#d8c8f0', dirn=(.8, .5, -.62)); PINK = [(0, '#7f86cc'), (110, '#c79ac8'), (200, '#f7b69a'), (300, '#ffdc9c'), (353, '#ffdc9c')]
ALL = {'crane_map': lambda: H.place('crane_map', crane_map, 560, 560, 14, lambda w, h: H.grad(w, h, [(0, '#6fc2ee'), (120, '#cfeef4'), (165, '#fff0d2'), (560, '#fff0d2')]), **DAY),
       'crane_sea_eve': lambda: H.place('crane_sea_eve', lambda: Q.far_shore(False), 760, 352, 12, lambda w, h: H.grad(w, h, PINK), **EVE), 'crane_farm_eve': lambda: H.place('crane_farm_eve', lambda: Q.far_shore(True), 760, 352, 12, lambda w, h: H.grad(w, h, PINK), **EVE),
       'crane_idea': lambda: H.place('crane_idea', idea, 420, 168, 10, lambda w, h: H.grad(w, h, [(0, '#6fc2ee'), (100, '#d6f0f4'), (168, '#fff0d2')]), **DAY)}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): ALL[n]()
