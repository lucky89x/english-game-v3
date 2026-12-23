"""Backgrounds of Bazaar Bargain."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B, scene as S

def bazaar_town():
    """The town and a lot of sand before it: the houses stand 330 under the top, 400 over the lower edge. The board shows the part that it needs."""
    F = 338      # what the lines below were first made for: a picture whose houses stand on 62
    S.stage(sky=('#6fc0ea', '#ffeccb', .8), ground='#f0d29c', horizon=F + 100, second='#e6c284')
    S.hill(90, F + 92, 420, 26, '#f0cd92', 300); S.hill(420, F + 92, 480, 34, '#f4d6a0', 340); S.cloud(250, F + 190, .7); S.cloud(470, F + 206, .6); S.cloud(90, F + 300, 1.); S.cloud(380, F + 330, .9)
    S.mudhouse(18, F + 62, 70, 62, '#eec58e', dome='#4fb0ba', door=.2, windows=2); S.mudhouse(143, F + 62, 66, 52, '#f5d8aa', door=-.18); S.mudhouse(210, F + 66, 74, 76, '#e6b07c', dome='#e2845a'); S.mudhouse(283, F + 62, 62, 46, '#f5d8aa', door=0, windows=2)
    S.mudhouse(350, F + 66, 82, 80, '#eabd86'); S.mudhouse(420, F + 62, 62, 50, '#f7dfb6', door=-.15, windows=2); S.mudhouse(508, F + 62, 112, 70, '#e6b07c', dome='#4fb0ba', door=.24)
    for x, c in ((120, '#d8483a'), (258, '#3f9a94'), (392, '#e2a02a')):
        for k in range(5): B.box(x - 20 + k * 10, S.y_of(F + 62) - 12, 34, 10, 26, 2, B.mat(c if k % 2 == 0 else '#fff0d2', .7), .6, rot=(.5, 0, 0))
        for k in (-22, 22): B.cyl(x + k, S.y_of(F + 62) - 22, 14, 1.3, 30, B.mat('#8a5a34', .7))
    S.palm(20, F + 40, 122, .05); S.palm(538, F + 40, 100, -.06)
    for x, l, w in ((92, 40, 20), (104, 34, 15), (466, 38, 22)): S.crate(x, F + l, w)
    for x, l in ((318, 36), (330, 32)): B.lathe([(0, 0), (6, 0), (10, 8), (8, 18), (4.6, 22), (6, 25)], B.mat('#c8683a', .6), x, S.y_of(F + l), 0)

def bazaar_desk():
    """The counter from a little above: planks for the baskets, a rail, a woven cloth that hangs down in front (564 wide, 356 high; the top is 140 of it)."""
    front, back = S.y_of(216), S.y_of(354); wood = [B.mat(c, .55, coat=.25, bump=.25, bump_size=3, second=B.darker(c, .1)) for c in ('#cf9558', '#c4874b', '#d6a064')]; n = 5; d = (back - front) / n
    for i in range(n): B.box(280, front + d * (i + .5), -6, 640, d - 1.6, 12, wood[i % 3], 1.6)
    B.box(280, front + 206, -40, 640, 400, 50, B.mat('#5a3018', .9), 0); B.cyl(280, front - 3, -2, 8, 640, B.mat('#dfa766', .4, coat=.5), rot=(0, 1.5708, 0), bevel=1)
    y = front - 2; H = lambda line: (line - y * S.math.sin(S.math.radians(S.T['pitch']))) / S.math.cos(S.math.radians(S.T['pitch'])); up = lambda h: h / S.math.cos(S.math.radians(S.T['pitch']))
    B.box(280, y + 3, H(100), 640, 6, up(230), B.mat('#b8443a', .95, bump=.6, bump_size=60, second='#a83a34'), 0)
    def row(line, col, h): B.box(280, y - .6, H(line), 640, 3, up(h), B.mat(col, .95, bump=.6, bump_size=60), 1)
    for line in (194, 12):
        row(line, '#7d2830', 30); row(line - 17, '#f2ddb0', 3.6); row(line + 17, '#f2ddb0', 3.6)
        for i in range(24): B.box(12 + i * 24.4, y - 3, H(line), 14, 2.4, up(14), B.mat('#f0b444' if i % 2 else '#3a9a92', .9, bump=.5, bump_size=60), .8, rot=(0, .7854, 0))
    for k, line in enumerate((150, 104, 58)):
        for i in range(13): B.box(i * 47 + (23 if k == 1 else 0), y - 1.4, H(line), 8, 2.4, up(8), B.mat('#d2665a', .9), .8, rot=(0, .7854, 0)); B.box(i * 47 + (23 if k == 1 else 0), y - 2.4, H(line), 3.4, 2.4, up(3.4), B.mat('#f2ddb0', .9), .4, rot=(0, .7854, 0))

ALL = {'bazaar_town': (bazaar_town, 560, 730, 14), 'bazaar_desk': (bazaar_desk, 560, 356, 40)}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): f, w, h, p = ALL[n]; S.scene(n, f, w, h, p, out=os.environ.get('OUT'))
