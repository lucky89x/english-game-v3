"""(25/12) The merchants' own stalls of five lands: the Snowy Peaks (Greta), the Ancient Ruins (Milo), the Sky Kingdom (Nimbus), the
Volcano Valley (Cinder) and the Crystal Cave (Flint). They stood behind the same leaf stall of the Forest before.
Run:  /workspace/.bpyenv/bin/python tools/lands/build_stalls.py <out folder: assets/models> [mountain,ruins,sky,volcano,crystal]
Axes of the game: x right, y up, z towards the customer. The merchant stands at z = 0.4 on a low floor (its top = 0.05 + the fourth number
of `at` in game/content.js, so that the shoulders look over the counter) and takes z 0.0-0.8, x -0.6-0.6: that box stays
empty (and nothing higher than 1.05 m in front of it, no roof edge lower than 2.2 m); the counter starts at z 0.86 and is 0.8-0.87 m high."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stallkit import *

def mountain():
    """A snowed-in log hut: a steep roof under a thick quilt of snow, icicles, furs, a red and white cloth, a pot of hot soup."""
    reset(5); LOG, CUT, DARK, SNOW, SHADE = 0xa8683a, 0xe0b47a, 0x6b4226, 0xf6fafe, 0xc6daf0; RED, WHITE = 0xc93a34, 0xf4efe6
    for x in (-1.34, 1.34): rod(LOG, (x, -0.1, -0.85), (x, 2.3, -0.85), 0.1, 0.09, 7, CUT); rod(LOG, (x, -0.1, 0.98), (x, 2.3, 0.98), 0.1, 0.09, 7, CUT)
    for i in range(7): y = 0.1 + i * 0.235; rod(mix(LOG, DARK, 0.25 * (i % 3) / 2), (-1.6 - 0.05 * (i % 2), y, -0.85), (1.6 + 0.04 * (i % 3), y, -0.85), 0.125, seg=7, cap=CUT)
    for s in (-1, 1):
        for i in range(3): y = 0.21 + i * 0.235; rod(LOG, (s * 1.34, y, -1.1), (s * 1.34, y, 1.2 - 0.03 * i), 0.118, seg=7, cap=CUT)
    plate(DARK, [(-1.62, 0), (1.62, 0), (1.62, 0.44), (0, 1.38), (-1.62, 0.44)], 0.08, (0, 1.6, -0.86))
    # the roof: boards, the crossed barge boards in front, then the snow
    top, eave, W = 3.02, 1.98, 1.78; line = lambda x: top - (top - eave) * abs(x) / W
    for s in (-1, 1):
        beam(DARK, (0, top - 0.03, 0.14), (s * W, eave - 0.03, 0.14), 2.36, 0.07)
        for z in (1.31, -1.06): beam(LOG, (-s * 0.3, line(0.3) + 0.46, z), (s * (W - 0.02), eave - 0.1, z), 0.08, 0.17)
        out = lambda a, v: a * (W + 0.1 + 0.06 * math.sin(v * 9 + s) + 0.04 * math.sin(v * 21)); far = lambda a, v: -1.2 + v * (2.66 + 0.05 * math.sin(a * 8))
        puff = lambda a, v: 0.3 * math.sqrt(min(1, (1 - a) * 3.4 + 0.22)) * math.sqrt(min(1, min(v, 1 - v) * 4.5 + 0.3)) + 0.05 * math.sin(a * 7 + v * 5) * (1 - a)
        A = lambda u: 1 - u if s < 0 else u
        sheet(lambda u, v: (s * out(A(u), v), line(out(A(u), v)) + 0.05 + puff(A(u), v), far(A(u), v)), 6, 7, lambda u, v: mix(SNOW, SHADE, 0.12 + 0.12 * math.sin(u * 9 + v * 4)), under=lambda u, v: (s * (out(A(u), v) - 0.05 * (A(u) > 0.99)), line(out(A(u), v)) + 0.02, far(A(u), v) + (0.05 if v < 0.01 else -0.05 if v > 0.99 else 0)), smooth=75)
    for i, (x, h) in enumerate([(-1.55, 0.2), (-1.3, 0.34), (-1.08, 0.18), (-0.8, 0.26), (0.62, 0.16), (0.95, 0.3), (1.2, 0.2), (1.42, 0.36), (1.62, 0.18)]): rod(0xcfeaff, (x, line(x) - 0.06, 1.36), (x, line(x) - 0.12 - h, 1.36), 0.042, 0, 5)
    for s in (-1, 1):
        for z, h in ((-0.8, 0.22), (-0.45, 0.32), (-0.1, 0.16), (0.35, 0.28), (0.8, 0.2)): rod(0xcfeaff, (s * 1.8, 2.0, z), (s * 1.8, 1.92 - h, z), 0.042, 0, 5)
    rod(DARK, (-1.0, 2.42, 1.2), (1.0, 2.42, 1.2), 0.055, seg=6, cap=CUT); plate(0xd9a83e, [(0.17 * math.sin(k * math.pi / 6) * (1 if k % 2 else 0.55), 0.17 * math.cos(k * math.pi / 6) * (1 if k % 2 else 0.55)) for k in range(12, 0, -1)], 0.05, (0, 2.62, 1.24)); lantern((-0.86, 2.4, 1.2), s=1.15)
    box(DARK, (1.7, 0.3, 0.86), (0, 0.15, 0.4), bev=0)      # Greta is small: a high floor
    # the counter: standing half logs, a thick board, the cloth
    for i in range(8): rod(mix(LOG, CUT, 0.15 * (i % 2)), (-1.12 + i * 0.32, -0.08, 1.1), (-1.12 + i * 0.32, 0.7, 1.1), 0.165, seg=7, jit=0.08)
    box(CUT, (2.66, 0.1, 0.52), (0, 0.74, 1.12), bev=0.03)
    n = 9
    for i in range(n):
        a = -0.98 + i * 0.155; c = RED if i % 2 == 0 else WHITE; box(c, (0.155, 0.022, 0.55), (a, 0.8, 1.135), bev=0, jit=0.01); plate(c, [(-0.0775, 0), (-0.0775, -0.3), (0, -0.4), (0.0775, -0.3), (0.0775, 0)], 0.024, (a, 0.81, 1.415), jit=0.01)
    # hot soup, mugs; furs and wool; a hide and a shield on the wall
    lathe(0x444042, [(0.1, 0), (0.19, 0.05), (0.215, 0.15), (0.18, 0.24), (0.21, 0.27)], (-0.86, 0.79, 1.08), 10); lathe(0xf08a3a, [(0.17, 0), (0, 0.015)], (-0.86, 1.04, 1.08), 8, jit=0); rod(CUT, (-0.86, 1.0, 1.08), (-0.98, 1.36, 1.0), 0.018, seg=5)
    for x, z in ((-0.5, 1.22), (-0.55, 1.02)): lathe(0xd98a4a, [(0.055, 0), (0.06, 0.12)], (x, 0.8, z), 7); lathe(0xfff2dc, [(0.05, 0), (0, 0.02)], (x, 0.92, z), 6, jit=0)
    for i, c in enumerate((0x7a5138, 0xf1e4cd, 0x3f7f8c)): box(c, (0.5 - 0.04 * i, 0.1, 0.38 - 0.03 * i), (0.9 + 0.02 * i, 0.84 + i * 0.1, 1.08), (0, 6 * i - 5, 0), bev=0.045, seg=2)
    ball(0xf7f3ea, 0.13, (0.9, 1.18, 1.08), (1, 0.75, 1), jag=0.05); ball(RED, 0.15, (0.9, 1.14, 1.08), (1, 0.5, 1))
    hide = [(-0.12, -0.52), (0.1, -0.5), (0.2, -0.36), (0.42, -0.46), (0.4, -0.26), (0.27, -0.12), (0.28, 0.16), (0.46, 0.34), (0.32, 0.42), (0.14, 0.3), (0.08, 0.46), (-0.1, 0.46), (-0.15, 0.3), (-0.34, 0.4), (-0.46, 0.3), (-0.28, 0.14), (-0.27, -0.14), (-0.42, -0.3), (-0.4, -0.46), (-0.2, -0.36)]
    plate(0xb98a5c, hide, 0.05, (-0.86, 1.47, -0.72), (-3, 0, 6), bev=0.02); shield(0x3f72b8, 0xd9dfe6, 0xe0b23e, 0.34, (0.92, 1.5, -0.735), (0, 0, 0))
    # skis in the snow, a barrel, snow blown against the feet
    for x, r in ((-1.62, -7), (-1.74, 2)): T = turn((-6, 0, r)); beam(RED, Vector((x, 0, 1.0)), Vector((x, 0, 1.0)) + T @ Vector((0, 1.75, 0)), 0.1, 0.03, (0, 0, 1), 0); beam(0xf0c24a, Vector((x, 0, 1.0)) + T @ Vector((0, 1.75, 0)), Vector((x, 0, 1.0)) + T @ Vector((0, 1.95, 0.1)), 0.1, 0.03, (0, 0, 1), 0)
    lathe(lambda p, n: 0x4a4f57 if abs(p.y - 0.14) < 0.05 or abs(p.y - 0.5) < 0.05 else 0x9c6a3c, [(0.2, 0), (0.23, 0.1), (0.24, 0.18), (0.25, 0.32), (0.24, 0.46), (0.23, 0.54), (0.2, 0.64)], (1.68, -0.05, 0.85), 9); ball(SNOW, 0.24, (1.68, 0.6, 0.85), (1, 0.45, 1), smooth=90)
    cloud([(-1.45, -0.05, 1.12, 0.36, 0.5), (-1.7, -0.08, 0.7, 0.3, 0.5), (1.45, -0.06, 1.2, 0.34, 0.45), (1.8, -0.08, 0.5, 0.34, 0.5), (-1.6, -0.05, -0.9, 0.42, 0.6), (1.62, -0.05, -0.95, 0.4, 0.6), (0.7, -0.1, -1.1, 0.4, 0.5)], 260, lambda p, n: mix(SHADE, SNOW, max(0, min(1, n.y * 0.9 + 0.2))), 0.06)

def ruins():
    """Old stones used again: a broken temple corner, a sail tied between a column and two poles, ivy, urns, scrolls, dug-up arms."""
    reset(11); STONE, PALE, DEEP, MOSS, SAIL, OCHRE = 0xc2ae86, 0xe0cf9f, 0x86795c, 0x6f8f45, 0x2f8f8e, 0xe3a83c; TERRA, INK = 0xb9603a, 0x5a3426
    def column(x, z, h, broken=False, r=0.21):
        rough(STONE, (0.62, 0.2, 0.62), (x, 0.04, z)); y = 0.14; lathe(STONE, [(r * 1.3, 0), (r * 1.3, 0.05), (r * 1.05, 0.1)], (x, y, z), 8); y += 0.1; k = 0
        while y < h - 0.05: d = min(0.8, h - y); lathe(PALE if k % 2 else STONE, [(r * 0.95, 0), (r * 1.01, 0.05), (r * 0.98, d)], (x + R.uniform(-0.015, 0.015), y, z), 8, (0, k * 9, 0), smooth=45); y += d; k += 1
        if broken: lathe(DEEP, [(r * 0.95, -0.02), (r * 0.75, 0.13), (r * 0.2, 0.2), (0, 0.05)], (x, y, z), 7, (7, 20, 9), smooth=20)
        else: lathe(PALE, [(r * 0.95, 0), (r * 1.5, 0.12)], (x, y, z), 8); rough(PALE, (0.66, 0.15, 0.66), (x, y + 0.19, z))
    column(-1.3, -0.78, 2.5); column(1.3, -0.8, 1.75, True); rough(DEEP, (0.5, 0.34, 0.42), (1.72, 0.1, -0.35), (0, 24, 8), jag=0.05)
    for a, b in (((-1.5, -0.1, 1.02), (-1.58, 2.62, 1.12)), ((1.5, -0.1, 1.02), (1.6, 2.98, 1.14)), ((1.36, -0.1, -0.5), (1.44, 2.6, -0.72))): rod(0x8a5e38, a, b, 0.06, 0.045, 6, 0xd9b27a)
    # the sail: four corners at four heights, its edges pulled in, its middle sagging
    C = [Vector((-1.4, 2.96, -0.95)), Vector((1.46, 2.5, -0.85)), Vector((-1.56, 2.5, 1.3)), Vector((1.6, 2.88, 1.34))]
    def sail(u, v):
        p = C[0] * (1 - u) * (1 - v) + C[1] * u * (1 - v) + C[2] * (1 - u) * v + C[3] * u * v; bow = 4 * u * (1 - u), 4 * v * (1 - v)
        p.y -= 0.17 * bow[0] * (0.5 + 0.5 * bow[1]) * 0.9; p.z += (0.5 - v) * 0.28 * bow[0]; p.x += (0.5 - u) * 0.26 * bow[1]; return p
    sheet(sail, 8, 5, lambda u, v: OCHRE if u < 0.12 or u > 0.88 or v < 0.18 or v > 0.82 else (0xf0e6cc if 0.37 < u < 0.63 else SAIL), 0.022, smooth=70)
    for i, u in enumerate((0.15, 0.32, 0.5, 0.68, 0.85)): p = sail(u, 1.0); rod(0xc9b48a, p, p - Vector((0, 0.13, 0)), 0.01, seg=4); lathe(OCHRE, [(0.0, -0.19), (0.036, -0.15), (0, -0.12)], p, 5)
    rod(0xd9c79a, C[0], (-1.3, 2.72, -0.7), 0.014, seg=4); ring(0xd9c79a, 0.245, 0.024, (-1.3, 2.62, -0.78), seg=9, side=3)
    for c, q in ((C[2], (-1.58, 2.6, 1.12)), (C[3], (1.6, 2.96, 1.14)), (C[1], (1.44, 2.58, -0.72))): ring(0xd9c79a, 0.065, 0.022, q, (8, 0, 0), 6, 3); rod(0xd9c79a, q, c, 0.014, seg=4)
    # the wall behind, of three uneven courses, with what he dug up
    for y, row in ((0.18, (-0.52, 0.46)), (0.55, (-0.76, -0.04, 0.72)), (0.9, (-0.5, 0.4))):
        for i, x in enumerate(row): rough((STONE, PALE, DEEP)[(i + int(y * 10)) % 3], (0.94 if len(row) == 2 and y < 0.5 else 0.86 if y > 0.8 else 0.7, 0.37, 0.34), (x, y, -0.8), (0, R.uniform(-4, 4), 0))
    shield(0xb88a3a, 0x8a6428, 0xe6c25e, 0.36, (0.8, 1.42, -0.72), (-10, 0, 0)); ring(0x8a6428, 0.24, 0.02, (0.8, 1.43, -0.655), (80, 0, 0), 9, 3)
    sword((-0.86, 1.05, -0.62), (-8, 0, -14), 0.95, 0xa9c4b4); sword((-0.62, 1.05, -0.57), (-10, 0, 9), 0.86, 0xc8b88a)
    rough(DEEP, (1.35, 0.2, 0.78), (0, 0.07, 0.4), jag=0.0, bev=0.02)      # the floor Milo stands on
    # the counter: a carved slab on blocks, a sun in the middle, squares along the edge
    for x in (-0.98, 0.98): rough(STONE, (0.5, 0.74, 0.46), (x, 0.32, 1.09)); rough(DEEP, (0.6, 0.14, 0.54), (x, 0.02, 1.1))
    box(DEEP, (1.52, 0.68, 0.3), (0, 0.32, 1.05), bev=0); lathe(PALE, [(0.2, 0), (0.17, 0.05)], (0, 0.36, 1.2), 12, (90, 0, 0), smooth=20)
    for k in range(8): a = k * math.pi / 4; plate(OCHRE, [(-0.045, 0.23), (0.045, 0.23), (0, 0.34)], 0.04, (0, 0.36, 1.21), (0, 0, k * 45))
    lathe(OCHRE, [(0.1, 0), (0.07, 0.04)], (0, 0.36, 1.25), 8, (90, 0, 0), smooth=20)
    rough(PALE, (2.72, 0.17, 0.54), (0, 0.78, 1.13), jag=0.02, bev=0.035)
    for i in range(9): x = -1.12 + i * 0.28; box(DEEP, (0.13, 0.07, 0.05), (x, 0.78, 1.405), bev=0, jit=0.08)
    # goods: scrolls, an open map, a little amphora, a helmet
    for i, (x, y, z) in enumerate(((-1.02, 0.93, 1.02), (-1.02, 0.93, 1.17), (-1.02, 1.035, 1.095))): rod(0xf3e4bd, (x - 0.2, y, z), (x + 0.22, y, z + 0.02), 0.062, seg=7, cap=0xc9a66a); rod((0xb23a34, 0x3a5fa8, 0x4a8a4a)[i], (x - 0.02, y, z), (x + 0.04, y, z), 0.068, seg=7)
    sheet(lambda u, v: (-0.36 + u * 0.56 + 0.04 * v, 0.875 + 0.09 * max(0, abs(u - 0.5) * 2 - 0.62) ** 1.0 * 1.6, 0.98 + v * 0.36), 6, 1, lambda u, v: 0xf3e4bd, 0.012); box(0xb23a34, (0.08, 0.012, 0.03), (-0.02, 0.892, 1.2), (0, 40, 0), 0); box(0x5a7a4a, (0.16, 0.012, 0.08), (-0.14, 0.892, 1.12), (0, 15, 0), 0)
    urn = lambda at, s, c, d, seg=8: lathe(lambda p, n: d if 0.3 < p.y / s < 0.44 or p.y / s > 0.78 else c, [(0.12 * s, 0), (0.27 * s, 0.3 * s), (0.3 * s, 0.44 * s), (0.22 * s, 0.6 * s), (0.11 * s, 0.7 * s), (0.11 * s, 0.8 * s), (0.17 * s, 0.86 * s), (0.08 * s, 0.84 * s)], at, seg, smooth=50)
    urn((0.52, 0.86, 1.12), 0.34, 0x3f7a86, 0xf0e2b8, 7); lathe(0xc79a45, [(0.17, 0), (0.18, 0.12), (0.12, 0.24), (0, 0.29)], (1.0, 0.86, 1.1), 10); plate(0xb23a34, [(0.2 * math.cos(math.radians(a)), 0.02 + 0.27 * math.sin(math.radians(a)) + 0.12) for a in range(10, 171, 20)] + [(0.13 * math.cos(math.radians(a)), 0.27 * math.sin(math.radians(a)) + 0.05) for a in range(170, 9, -40)], 0.05, (1.0, 0.86, 1.1), (0, 70, 0))
    urn((1.62, -0.05, 1.1), 0.95, TERRA, INK); urn((1.86, -0.05, 0.68), 0.6, 0xd79a5c, 0x7a3a28, 7)
    for s in (-1, 1): ring(TERRA, 0.11, 0.028, (1.62 + s * 0.17, 0.66, 1.1), (90, 0, 0), 7, 3)
    # ivy up the column, over the wall and the counter
    def leaves(path, n, spread, s=0.085):
        for i in range(n):
            t = i / max(1, n - 1) * (len(path) - 1); k = min(int(t), len(path) - 2); p = Vector(path[k]).lerp(Vector(path[k + 1]), t - k) + Vector([R.uniform(-spread, spread) for _ in range(3)]); w = s * R.uniform(0.8, 1.35)
            bm = bmesh.new(); q = [bm.verts.new(v) for v in ((0, -w, 0.03), (w * 0.8, 0.1 * w, 0), (0, w, 0.03), (-w * 0.8, 0.1 * w, 0))]
            bm.faces.new((q[0], q[1], q[2])); bm.faces.new((q[0], q[2], q[3]))
            put(bm, mix(MOSS, 0xa8c850, R.uniform(0, 0.7)), p, (R.uniform(-50, 10), math.degrees(math.atan2(p.x - path[k][0] + 0.001, 1)) + R.uniform(-40, 40), R.uniform(-60, 60)), 90, two=True)
    def vine(pts):      # the stem the leaves grow on
        for a, b in zip(pts, pts[1:]): rod(0x5f6b34, a, b, 0.018, 0.016, 3)
    vine([(-1.14, 0.0, -0.58), (-1.25, 0.8, -0.555), (-1.42, 1.4, -0.59), (-1.24, 2.0, -0.555), (-1.12, 2.62, -0.6)]); vine([(-1.35, 0.88, 1.37), (-1.29, 0.55, 1.34), (-1.12, 0.05, 1.35)]); vine([(1.12, 1.78, -0.64), (1.2, 1.2, -0.6)])
    leaves([(-1.12, 0.1, -0.55), (-1.28, 0.8, -0.52), (-1.45, 1.4, -0.54), (-1.22, 2.0, -0.52), (-1.1, 2.7, -0.5)], 32, 0.05); leaves([(-1.35, 0.9, 1.36), (-1.3, 0.55, 1.4), (-1.1, 0.2, 1.4)], 14, 0.07); leaves([(1.1, 1.75, -0.6), (1.2, 1.2, -0.56)], 8, 0.07)
    # an oil lamp on a chain
    p = sail(0.2, 0.8); lantern((-1.0, 2.34, 1.02), 0x7a5a2a, 0xffb84a, 1.05)
    rod(0x7a5a2a, (-1.0, 2.33, 1.02), (-1.55, 2.4, 1.1), 0.014, seg=4)

def sky():
    """White and gold, round like the palace: a curved counter, slim columns, a striped valance and a cloud for a roof; a star weathervane."""
    reset(3); WHITE, PEARL, GOLD, PERI, DEEPB, PINK = 0xfbfaf6, 0xdfe5f6, 0xe9b83c, 0x8c97e8, 0x5a68c8, 0xf6b8cc; cz = -0.62
    def arc(col, prof, a0, a1, n, zc=cz, **k):      # a curved bar: prof = [(radius, y), ...] counter-clockwise, swept from a0 to a1 degrees round (0, zc)
        bm = bmesh.new(); V = [[bm.verts.new((math.sin(a) * r, y, zc + math.cos(a) * r)) for r, y in prof] for a in (math.radians(a0 + (a1 - a0) * i / n) for i in range(n + 1))]; m = len(prof)
        for i in range(n):
            for j in range(m): bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][(j + 1) % m], V[i][(j + 1) % m]))
        bm.faces.new(V[0]); bm.faces.new(V[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); put(bm, col, smooth=k.pop('smooth', 35), **k)
    arc(PEARL, [(1.55, 0), (1.86, 0), (1.86, 0.76), (1.55, 0.76)], -45, 45, 10); arc(GOLD, [(1.84, -0.05), (1.93, -0.05), (1.93, 0.08), (1.84, 0.1)], -46, 46, 10); arc(GOLD, [(1.84, 0.66), (1.9, 0.68), (1.93, 0.76), (1.84, 0.76)], -46, 46, 10)
    arc(WHITE, [(1.49, 0.76), (1.98, 0.76), (2.0, 0.81), (1.97, 0.86), (1.49, 0.86)], -47, 47, 10)
    for i, a in enumerate((-36, -18, 0, 18, 36)):      # five panels, the middle one with a star
        arc(PERI if i % 2 == 0 else PINK, [(1.85, 0.17), (1.885, 0.17), (1.885, 0.6), (1.85, 0.6)], a - 6.6, a + 6.6, 2, jit=0)
        s = 0.13 if i == 2 else 0.075; r = math.radians(a); star(GOLD, s, (math.sin(r) * 1.9, 0.385, cz + math.cos(r) * 1.9), (0, a, 0), 0.05)
    # columns with gold feet and heads
    P = [(-1.2, -0.8), (1.2, -0.8), (-1.5, 0.72), (1.5, 0.72)]
    for x, z in P: lathe(GOLD, [(0.15, -0.05), (0.15, 0.06), (0.09, 0.12)], (x, 0, z), 8); lathe(WHITE, [(0.08, 0.1), (0.07, 2.3)], (x, 0, z), 8); lathe(GOLD, [(0.085, 2.2), (0.08, 2.27), (0.14, 2.42)], (x, 0, z), 8)
    lathe(PEARL, [(0.72, 0), (0.72, 0.17), (0.0, 0.17)], (0, 0, 0.27), 12)      # the round step Nimbus stands on
    # the back: a low curved screen, a tall banner with a sun between the columns, shelves
    box(WHITE, (2.36, 0.95, 0.08), (0, 0.45, -0.84), bev=0.02); box(GOLD, (2.44, 0.07, 0.14), (0, 0.95, -0.84), bev=0.02); rod(GOLD, (-1.2, 2.2, -0.8), (1.2, 2.2, -0.8), 0.028, seg=6)
    sheet(lambda u, v: (-0.52 + u * 1.04, 2.2 - v * 1.3, -0.8 + 0.05 * math.sin(u * 9.4) * (0.3 + v)), 8, 2, lambda u, v: GOLD if u < 0.13 or u > 0.87 else DEEPB, 0.02, smooth=80)
    star(GOLD, 0.2, (0, 1.98, -0.775), (0, 0, 0), 0.05); star(0xffffff, 0.07, (-0.27, 1.75, -0.755), (0, 0, 10), 0.03); star(0xffffff, 0.07, (0.27, 1.72, -0.755), (0, 0, -10), 0.03)
    sword((-0.88, 0.97, -0.78), (0, 0, 6), 1.02, 0xe9f4ff, GOLD, DEEPB, w=0.045); shield(WHITE, GOLD, PERI, 0.31, (0.86, 1.36, -0.72), (-6, 0, 0))
    for s in (-1, 1): wing(GOLD, s, 0.34, (0.86 + s * 0.2, 1.44, -0.73))
    # the canopy: a gold-edged white ring on the columns, the valance, the cloud, the star vane
    rim = [(math.sin(a) * 1.66, math.cos(a) * 1.22 - 0.02) for a in (k / 20 * math.tau for k in range(20))]
    bm = bmesh.new(); A = [bm.verts.new((x, 2.4, z)) for x, z in rim]; B = [bm.verts.new((x * 1.04, 2.45, z * 1.04)) for x, z in rim]; T = [bm.verts.new((x * 1.02, 2.54, z * 1.02)) for x, z in rim]
    for i in range(20): j = (i + 1) % 20; bm.faces.new((A[i], A[j], B[j], B[i])); bm.faces.new((B[i], B[j], T[j], T[i]))
    bm.faces.new(A[::-1]); bm.faces.new(T); put(bm, lambda p, n: PEARL if n.y < -0.9 else GOLD, smooth=60)
    for i in range(20):
        if i in (9, 10): continue
        x, z = rim[i]; x2, z2 = rim[(i + 1) % 20]; scallops((x * 1.01, z * 1.01), (x2 * 1.01, z2 * 1.01), 2.42, 1, 0.2, [(PERI, WHITE)[i % 2]])
    cloud([(0, 2.72, 0, 0.62, 0.75), (-0.7, 2.68, 0.12, 0.52, 0.8), (0.72, 2.74, 0.05, 0.58, 0.85), (-1.28, 2.6, 0.05, 0.38, 0.8), (1.32, 2.6, 0.12, 0.36, 0.8), (-0.35, 2.66, 0.72, 0.44, 0.8), (0.42, 2.64, 0.78, 0.4, 0.8), (0.95, 2.6, 0.62, 0.34, 0.8), (-0.95, 2.62, 0.6, 0.36, 0.8), (-0.3, 2.68, -0.68, 0.46, 0.8), (0.55, 2.66, -0.7, 0.42, 0.8), (0.36, 3.1, -0.02, 0.42, 0.9), (-0.42, 2.98, 0.1, 0.36, 0.9)], 480, lambda p, n: mix(0xb9c4ee, WHITE, max(0, min(1, 0.74 + n.y * 0.5))), 0.08)
    rod(GOLD, (0.36, 3.3, 0), (0.36, 4.05, 0), 0.026, 0.02, 6); ball(GOLD, 0.07, (0.36, 3.52, 0)); beam(GOLD, (-0.1, 3.68, 0.1), (0.78, 3.68, -0.1), 0.035, 0.035, bev=0); plate(GOLD, [(0, -0.09), (0.18, 0), (0, 0.09)], 0.03, (0.78, 3.68, -0.1), (0, 13, 0)); plate(GOLD, [(-0.16, -0.09), (0.02, 0), (-0.16, 0.09), (-0.08, 0)], 0.03, (-0.08, 3.68, 0.1), (0, 13, 0)); star(0xffd85a, 0.19, (0.36, 4.1, 0), (0, 0, 0), 0.07, glow=True)
    for x, z, d in ((-1.08, 0.88, 0.3), (-0.78, 1.04, 0.14), (0.84, 1.0, 0.2), (1.1, 0.86, 0.34)): rod(GOLD, (x, 2.44, z), (x, 2.28 - d, z), 0.008, seg=4); star(0xffe27a, 0.085, (x, 2.2 - d, z), (0, 0, 0), 0.04, glow=True)
    # goods along the curve: bottles of sky, a winged helmet, quills, folded ribbon
    on = lambda a, r=1.7: (math.sin(math.radians(a)) * r, 0.86, cz + math.cos(math.radians(a)) * r)
    for a, c, h in ((-41, 0x6ac8f2, 0.2), (-35, 0xf49ac0, 0.26), (-29, 0x9a86ea, 0.18)): x, y, z = on(a); lathe(c, [(0.055, 0), (0.09, 0.05), (0.08, 0.11), (0.03, 0.15), (0.03, h)], (x, y, z), 7); ball(GOLD, 0.035, (x, y + h + 0.02, z), sub=1)
    x, y, z = on(33); lathe(lambda p, n: GOLD if p.y < 0.07 else WHITE, [(0.17, 0), (0.175, 0.07), (0.15, 0.18), (0, 0.27)], (x, y, z), 10)
    for s in (-1, 1): wing(0xffffff, s, 0.26, (x + s * 0.13, y + 0.12, z + 0.02))
    x, y, z = on(17); box(PINK, (0.3, 0.07, 0.24), (x, y + 0.035, z), (0, 10, 0), 0.03); box(0x9adcf0, (0.28, 0.07, 0.22), (x, y + 0.105, z), (0, 16, 0), 0.03)
    x, y, z = on(-17); lathe(DEEPB, [(0.06, 0), (0.07, 0.08), (0.035, 0.12)], (x, y, z), 8); plate(0xffffff, [(0, 0), (0.05, 0.08), (0.06, 0.2), (0, 0.3), (-0.02, 0.15)], 0.015, (x, y + 0.08, z), (0, 0, -18))
    cloud([(-1.62, 0.02, 0.62, 0.3, 0.7), (-1.78, 0.0, 0.3, 0.22, 0.7), (-1.42, 0, 0.98, 0.2, 0.7), (1.62, 0.02, 0.6, 0.27, 0.7), (1.44, 0.02, 0.94, 0.2, 0.7), (-1.3, 0, -0.95, 0.3, 0.7), (1.32, 0.02, -0.95, 0.34, 0.7)], 150, lambda p, n: mix(0xb9c4ee, WHITE, max(0, min(1, 0.72 + n.y * 0.5))), 0.06)

def star(col, r, at, rot=(0, 0, 0), t=0.05, n=5, glow=False):
    """A plump star facing +z."""
    bm = bmesh.new(); V = [bm.verts.new((math.sin(k * math.pi / n) * r * (1 if k % 2 == 0 else 0.48), math.cos(k * math.pi / n) * r * (1 if k % 2 == 0 else 0.48), 0)) for k in range(2 * n)]; a, b = bm.verts.new((0, 0, t)), bm.verts.new((0, 0, -t))
    for k in range(2 * n): j = (k + 1) % (2 * n); bm.faces.new((V[j], V[k], a)); bm.faces.new((V[k], V[j], b))
    put(bm, col, at, rot, 15, jit=0, glow=glow)

def volcano():
    """A forge under a horned roof of dark iron: basalt columns, glowing cracks, a hearth with a chimney, an anvil with red-hot steel."""
    reset(9); BAS, LIGHT, IRON, COP, HOT, YEL = 0x7c6a62, 0xa8958c, 0x4d4a4c, 0xc87a3e, 0xff5a1a, 0xffb02e; STEEL = 0xc3c9d2; SOOT = 0x65544a      # SOOT: iron in the shade, where the blue light of the sky turns a grey one navy
    def hexa(x, z, h, r, tint=0.0, y=-0.1): t = R.uniform(-0.05, 0.05); lathe(lambda p, n: mix(LIGHT, 0xffffff, 0.08) if n.y > 0.5 else mix(BAS, LIGHT, tint), [(r * 1.04, 0), (r, h - 0.03), (r * 0.86, h)], (x, y, z), 6, (0, R.uniform(0, 60), 0), smooth=20)
    for x, z, h, r in ((-1.42, -0.9, 2.68, 0.2), (-1.68, -0.62, 1.5, 0.19), (-1.1, -1.02, 1.75, 0.18), (-1.52, -0.3, 0.75, 0.18), (1.45, -0.9, 2.68, 0.2), (1.74, -0.66, 1.25, 0.19), (1.58, -0.34, 0.6, 0.17)): hexa(x, z, h, r, R.uniform(0, 0.5))
    for x in (-1.42, 1.42): hexa(x, 1.02, 0.42, 0.22, 0.3); beam(0x80563a, (x, 0.3, 1.02), (x, 2.66, 1.02), 0.15, 0.15, (0, 0, 1)); box(COP, (0.19, 0.08, 0.19), (x, 0.5, 1.02), bev=0); box(COP, (0.19, 0.08, 0.19), (x, 2.3, 1.02), bev=0)
    for i, x in enumerate((-0.76, -0.38, 0.0, 0.38)): hexa(x, -0.94, 1.15 + 0.22 * ((i * 2) % 3), 0.215, 0.2 * i % 0.5)
    # the roof: three overlapping plates of iron, ridge in the middle, the eaves swept up into horns
    prof = lambda a, d: 2.42 + d + 0.62 * (1 - abs(a)) ** 1.25 + 0.34 * max(0, abs(a) - 0.62) ** 1.5 * 3.2
    for k, (z0, z1, w) in enumerate(((-1.22, -0.35, 1.78), (-0.45, 0.45, 1.84), (0.35, 1.36, 1.9))): sheet(lambda u, v, z0=z0, z1=z1, w=w, k=k: ((u * 2 - 1) * w, prof(u * 2 - 1, 0.045 * k + 0.02 * v), z0 + v * (z1 - z0)), 12, 1, lambda u, v, k=k: mix(IRON, 0x8f8a8c, 0.35 * ((int(u * 12) + k) % 3) / 2), 0.05, smooth=25)
    def lip(u): a = u * 2 - 1; return Vector((a * 1.93, prof(a, 0.1) - 0.02, 1.38))
    for i in range(12): beam(COP, lip(i / 12), lip((i + 1) / 12), 0.07, 0.13, bev=0)
    for i in (1, 3, 5, 7, 9, 11): p = lip(i / 12); lathe(0xf0b878, [(0.04, 0), (0.0, 0.035)], p + Vector((0, 0, 0.045)), 6, (90, 0, 0), smooth=20)
    for s in (-1, 1): rod(COP, lip(0.5 + s * 0.5) + Vector((-s * 0.02, 0, 0)), lip(0.5 + s * 0.5) + Vector((s * 0.12, 0.3, 0.02)), 0.075, 0, 6)
    beam(IRON, (0, 3.08, -1.25), (0, 3.18, 1.46), 0.14, 0.1); beam(0x80563a, (-1.5, 2.34, 1.02), (1.5, 2.34, 1.02), 0.1, 0.13); beam(0x80563a, (0, 2.36, 1.02), (0, 3.1, 1.02), 0.12, 0.1, (0, 0, 1), 0)
    # a flame badge on the gable, hung from the ridge by two chains
    for s in (-1, 1): rod(COP, (s * 0.12, 2.88, 1.42), (s * 0.05, 3.14, 1.42), 0.016, seg=4)
    lathe(IRON, [(0.22, 0), (0.2, 0.05)], (0, 2.72, 1.4), 10, (90, 0, 0), smooth=20); flame = [(0, -0.13), (0.1, -0.07), (0.1, 0.04), (0.05, 0.02), (0.03, 0.17), (-0.05, 0.06), (-0.09, 0.08), (-0.11, -0.04)]; plate(HOT, flame, 0.04, (0, 2.71, 1.46), glow=True, jit=0)
    # the hearth and its chimney, behind on the right
    rough(BAS, (0.74, 0.75, 0.5), (0.92, 0.3, -0.62), jag=0.02); box(LIGHT, (0.84, 0.09, 0.6), (0.92, 0.71, -0.6)); box(BAS, (0.12, 0.5, 0.42), (0.55, 0.98, -0.64)); box(BAS, (0.12, 0.5, 0.42), (1.29, 0.98, -0.64)); box(BAS, (0.84, 0.5, 0.1), (0.92, 0.98, -0.86), bev=0)
    lathe(SOOT, [(0.52, 0), (0.24, 0.5), (0.2, 0.56), (0.2, 2.05)], (0.92, 1.24, -0.66), 8, (0, 22.5, 0), smooth=20); lathe(COP, [(0.23, 0), (0.27, 0.05), (0.27, 0.13), (0.2, 0.16)], (0.92, 3.2, -0.66), 8, (0, 22.5, 0), smooth=20); lathe(HOT, [(0.18, 0), (0, 0.06)], (0.92, 3.35, -0.66), 8, glow=True)
    for i in range(7): ball(YEL if i % 3 == 0 else HOT, 0.09 + 0.02 * (i % 2), (0.7 + 0.075 * i, 0.8 + 0.05 * (i % 2), -0.56 + 0.07 * ((i * 2) % 3 - 1)), sub=1, jag=0.12, smooth=10, glow=True)
    for x, h, c in ((0.8, 0.24, HOT), (0.95, 0.36, YEL), (1.08, 0.2, HOT)): lathe(c, [(0.07, 0), (0.08, 0.06), (0, h)], (x, 0.82, -0.64), 5, glow=True, smooth=20)
    # tools on a rail, a round shield
    rod(COP, (-1.3, 1.92, -0.72), (-0.3, 1.86, -0.72), 0.028, seg=5); rod(COP, (-0.38, 1.86, -0.72), (-0.38, 1.5, -0.86), 0.026, seg=5)
    beam(0x8a5a34, (-1.06, 1.95, -0.67), (-1.06, 1.3, -0.67), 0.055, 0.055, bev=0); box(STEEL, (0.3, 0.15, 0.14), (-1.06, 1.4, -0.67), bev=0.02)
    for s in (-1, 1): beam(0x9a9aa8, (-0.7 + s * 0.05, 1.92, -0.68), (-0.7 - s * 0.03, 1.5, -0.68), 0.028, 0.028, bev=0); beam(0x9a9aa8, (-0.7 - s * 0.03, 1.5, -0.68), (-0.7 + s * 0.05, 1.3, -0.68), 0.03, 0.03, bev=0)
    shield(0xb23a2c, STEEL, YEL, 0.3, (-1.42, 1.38, 1.09), (0, 0, 0))
    box(IRON, (1.3, 0.2, 0.8), (0, 0.07, 0.4), bev=0)      # the plate Cinder stands on
    # the counter of black stone, cracked, with a copper-edged top
    rough(BAS, (1.02, 0.82, 0.44), (0.0, 0.34, 1.08), jag=0.03); rough(mix(BAS, LIGHT, 0.4), (0.62, 0.8, 0.46), (0.82, 0.33, 1.07), jag=0.03); box(SOOT, (1.86, 0.09, 0.53), (0.36, 0.8, 1.125), bev=0.02); box(COP, (1.9, 0.045, 0.56), (0.36, 0.76, 1.13), bev=0.0)
    def crack(pts, z, w=0.035):
        for (a, b), (c, d) in zip(pts, pts[1:]): L = math.hypot(c - a, d - b); nx, ny = -(d - b) / L * w / 2, (c - a) / L * w / 2; plate(YEL if w > 0.04 else HOT, [(a - nx, b - ny), (c - nx * 0.6, d - ny * 0.6), (c + nx * 0.6, d + ny * 0.6), (a + nx, b + ny)], 0.03, (0, 0, z), jit=0, glow=True)
    crack([(-0.4, 0.02), (-0.24, 0.2), (-0.3, 0.36), (-0.06, 0.52), (-0.1, 0.7)], 1.335, 0.05); crack([(-0.3, 0.36), (-0.46, 0.5)], 1.335); crack([(-0.06, 0.52), (0.18, 0.44), (0.3, 0.6)], 1.335); crack([(0.62, 0.02), (0.74, 0.24), (0.66, 0.4), (0.9, 0.66)], 1.335, 0.05); crack([(0.74, 0.24), (1.0, 0.3)], 1.335)
    for a, b, c in ((-1.68, 0.5, -0.415), (1.45, 1.2, -0.715)): beam(HOT, (a, b, c), (a + 0.07, b + 0.34, c), 0.03, 0.03, bev=0, glow=True, jit=0); beam(HOT, (a + 0.07, b + 0.34, c), (a - 0.03, b + 0.62, c), 0.026, 0.026, bev=0, glow=True, jit=0)
    # the anvil on its stump: a hot blade across it, the hammer beside
    lathe(lambda p, n: 0xb98852 if n.y > 0.8 else 0x6a452c, [(0.27, 0), (0.24, 0.46)], (-0.98, -0.05, 1.12), 9, smooth=50); ring(IRON, 0.262, 0.024, (-0.98, 0.28, 1.12), seg=9, side=3)
    box(IRON, (0.3, 0.08, 0.24), (-0.98, 0.45, 1.12), bev=0.02); box(IRON, (0.17, 0.12, 0.15), (-0.98, 0.54, 1.12), bev=0); box(0x6a6874, (0.42, 0.13, 0.22), (-0.98, 0.65, 1.12), bev=0.025); rod(0x6a6874, (-1.17, 0.65, 1.12), (-1.44, 0.69, 1.12), 0.085, 0.0, 7)
    T = (-1.22, 0.735, 1.2); plate(YEL, [(0, -0.03), (0.4, -0.035), (0.4, 0.035), (0, 0.03), (-0.1, 0)], 0.025, T, (-90, 22, 0), glow=True, jit=0); plate(0x5a3a24, [(0.4, -0.03), (0.56, -0.03), (0.56, 0.03), (0.4, 0.03)], 0.04, T, (-90, 22, 0))
    beam(0x8a5a34, (-0.8, 0.0, 1.42), (-0.7, 0.62, 1.32), 0.04, 0.04, bev=0); box(STEEL, (0.24, 0.12, 0.12), (-0.7, 0.62, 1.32), (0, 12, -9), 0.02)
    # goods: a horned helmet, ember ingots, daggers; a barrel of swords
    lathe(0x8f97a6, [(0.17, 0), (0.18, 0.1), (0.13, 0.2), (0, 0.27)], (1.0, 0.845, 1.08), 10); ring(COP, 0.175, 0.022, (1.0, 0.87, 1.08), seg=10, side=4)
    for s in (-1, 1): rod(0xf0e2c4, (1.0 + s * 0.15, 0.98, 1.08), (1.0 + s * 0.28, 1.02, 1.08), 0.045, 0.034, 6); rod(0xf0e2c4, (1.0 + s * 0.28, 1.02, 1.08), (1.0 + s * 0.33, 1.2, 1.08), 0.034, 0, 6)
    for x, y, r in ((0.5, 0.87, 0), (0.66, 0.87, 4), (0.58, 0.945, -6)): box(COP if y > 0.9 else HOT, (0.13, 0.065, 0.26), (x, y, 1.1), (0, r, 0), 0.0, taper=0.75, glow=y < 0.9, jit=0)
    for i, x in enumerate((-0.4, -0.2, 0.0, 0.2)): plate(STEEL, [(-0.03, 0), (0.03, 0), (0.03, 0.2), (0, 0.28), (-0.03, 0.2)], 0.016, (x, 0.855, 1.2), (-90, 0, 0)); box((0xb23a2c, 0x2f6a8c)[i % 2], (0.045, 0.035, 0.12), (x, 0.862, 1.27), bev=0); box(COP, (0.11, 0.035, 0.025), (x, 0.862, 1.205), bev=0)
    lathe(lambda p, n: COP if abs(p.y - 0.12) < 0.04 or abs(p.y - 0.46) < 0.04 else 0x6a452c, [(0.18, 0), (0.205, 0.08), (0.21, 0.16), (0.215, 0.42), (0.21, 0.5), (0.195, 0.56)], (1.68, -0.05, 0.78), 9)
    for x, z, a, b, L in ((1.62, 0.78, 6, 8, 1.1), (1.74, 0.84, 10, -10, 1.0), (1.7, 0.7, -8, -2, 1.18)): sword((x, 0.1, z), (a, 25, b), L, STEEL, COP, 0x5a2a22, w=0.04)

def crystal_():
    """The miner's stall: the timbers of a mine gallery, a plank roof with crystals grown through it, a cart of ore, gems on cushions."""
    reset(21); WOOD, CUT, DARK, IRON, CY, VI, PI_, GR = 0x9a6a44, 0xd9b083, 0x5f4030, 0x4a4c5c, 0x4ad0f4, 0xa06cf0, 0xf76ac4, 0x62eab0; ROCK = 0x6f6a94
    W = 1.36
    for x, z, h in ((-W, 0.98, 2.42), (W, 0.98, 2.62), (-W, -0.86, 2.1), (W, -0.86, 2.3)): beam(WOOD, (x * 1.04, -0.1, z), (x, h, z), 0.18, 0.18, (0, 0, 1), 0.03); box(IRON, (0.22, 0.1, 0.22), (x * 1.03, 0.28, z), bev=0)
    beam(WOOD, (-1.72, 2.32, 0.98), (1.72, 2.55, 0.98), 0.17, 0.2, bev=0.03); beam(DARK, (-1.6, 2.02, -0.86), (1.6, 2.22, -0.86), 0.14, 0.16)
    for s, y in ((-1, 2.3), (1, 2.5)): beam(DARK, (s * 1.34, y - 0.5, 0.98), (s * 0.94, y + 0.03, 0.98), 0.1, 0.11); box(IRON, (0.3, 0.22, 0.21), (s * 1.36, y + 0.04, 0.98), (0, 0, 3), 0.02)
    # the planks of the roof: every one its own length, one slipped
    for i in range(9):
        x = -1.6 + i * 0.4; y = 2.42 + (x + 1.6) * 0.068; a = R.uniform(-0.1, 0.1); beam(mix(WOOD, (CUT, DARK, WOOD)[i % 3], 0.35), (x, y - 0.26 + 0.035 * (i % 2), -1.16 + a), (x + (0.07 if i == 6 else 0), y + 0.12 + 0.035 * (i % 2), 1.36 + R.uniform(-0.1, 0.12)), 0.41, 0.075, bev=0.018, jit=0.1)
    # crystals through the roof and at the feet
    for c, h, r, at, le in ((CY, 1.15, 0.2, (-1.0, 2.44, 0.5), (4, 10, 12)), (VI, 0.8, 0.16, (-1.32, 2.45, 0.66), (14, 0, 30)), (CY, 0.62, 0.13, (-0.66, 2.53, 0.72), (22, 40, -16)), (PI_, 0.5, 0.12, (-1.04, 2.52, 0.92), (30, 0, 6)), (GR, 0.45, 0.1, (-0.74, 2.47, 0.2), (-24, 0, -20)),
                             (PI_, 0.78, 0.16, (1.2, 2.5, -0.35), (-10, 20, -14)), (VI, 0.55, 0.13, (0.94, 2.46, -0.12), (10, 0, 16)), (CY, 0.42, 0.1, (1.46, 2.5, -0.1), (16, 0, -34)),
                             (VI, 0.78, 0.15, (-1.74, -0.1, 0.72), (4, 0, 10)), (CY, 0.52, 0.12, (-1.62, -0.08, 0.94), (16, 0, 2)), (PI_, 0.44, 0.1, (-1.88, -0.08, 0.88), (8, 0, 15))): crystal(c, h, r, at, le)
    for at, r in (((-1.02, 2.5, 0.58), 0.3), ((1.2, 2.55, -0.28), 0.26), ((-1.72, 0.04, 0.78), 0.26)): ball(mix(ROCK, IRON, 0.6), r, at, (1.3, 0.42, 1.2), jag=0.12, smooth=15)
    # back wall of planks, with a pick and a crystal blade; a round sign: crossed picks on the beam
    for i in range(7): x = -1.12 + i * 0.373; beam(mix(DARK, WOOD, 0.2 + 0.25 * (i % 3)), (x, -0.05, -0.88), (x + 0.01, 1.45 + 0.16 * ((i * 2) % 3), -0.88), 0.35, 0.06, (0, 0, 1), 0.015, jit=0.1)
    beam(DARK, (-1.3, 1.2, -0.82), (1.3, 1.24, -0.82), 0.05, 0.12)
    lathe(lambda p, n: DARK if math.hypot(p.x, p.z) > 0.215 else CUT, [(0.27, 0), (0.26, 0.06), (0.21, 0.065), (0, 0.066)], (0.05, 2.39, 1.06), 10, (90, 0, -6), smooth=20); gem(CY, 0.15, (0.05, 2.42, 1.16), (0, 25, -6))
    rod(0xb9824e, (-1.5, 0.0, 1.34), (-1.2, 0.98, 1.36), 0.03, seg=6); T = Matrix.Translation(Vector((-1.21, 0.95, 1.36))) @ turn((0, 12, -17)); bm_plate(0xb9c0d0, [(-0.4, -0.13), (-0.2, -0.02), (0, 0.02), (0.2, -0.02), (0.4, -0.13), (0.22, 0.07), (0, 0.11), (-0.22, 0.07)], 0.07, T)
    sword((-0.9, 0.96, -0.784), (0, 0, 8), 0.98, CY, 0xd9b25a, 0x4a3a6a, glow=True, w=0.05); sword((0.92, 0.98, -0.784), (0, 0, -7), 0.9, VI, 0xd9b25a, 0x4a3a6a, glow=True, w=0.045)
    for z in (0.14, 0.4, 0.66): box(mix(WOOD, DARK, 0.5), (1.1, 0.2, 0.24), (0, 0.07, z), bev=0, jit=0.1)      # the duckboard Flint stands on
    # the counter: a big crate with iron corners
    for i in range(4): beam(mix(WOOD, CUT, 0.3 * (i % 2)), (-1.24, 0.1 + i * 0.2, 1.24), (0.52, 0.1 + i * 0.2, 1.24), 0.05, 0.185, bev=0.015, jit=0.1)
    box(DARK, (1.68, 0.74, 0.34), (-0.36, 0.38, 1.05), bev=0); beam(DARK, (-1.14, 0.12, 1.28), (0.42, 0.68, 1.28), 0.04, 0.11, bev=0)
    for x in (-1.22, 0.5): box(WOOD, (0.13, 0.82, 0.5), (x, 0.37, 1.09), bev=0.02); box(IRON, (0.16, 0.14, 0.54), (x, 0.68, 1.09), bev=0.012); box(IRON, (0.16, 0.12, 0.54), (x, 0.08, 1.09), bev=0.012)
    box(CUT, (1.98, 0.09, 0.54), (-0.36, 0.81, 1.12), bev=0.025)
    for x, c, q in ((-1.08, CY, 0x7a2f5c), (-0.78, PI_, 0x3a3f8a), (-0.48, GR, 0x7a2f5c)): box(q, (0.26, 0.09, 0.26), (x, 0.9, 1.12), (0, 8, 0), 0.035); gem(c, 0.105, (x, 1.04, 1.12), (12, 20, 8))
    lathe(0xf0b93a, [(0.2, 0), (0.2, 0.02), (0.15, 0.03), (0.14, 0.11), (0, 0.18)], (0.3, 0.86, 1.05), 10); lathe(0xfff0b0, [(0.05, 0), (0.045, 0.05)], (0.3, 0.94, 1.18), 8, (80, 0, 0), glow=True)
    # the ore cart on a bit of track
    for z in (0.82, 1.24): beam(IRON, (0.62, 0.0, z), (1.98, 0.0, z), 0.05, 0.07, bev=0)
    for x in (0.78, 1.2, 1.62): beam(DARK, (x, -0.04, 0.68), (x, -0.04, 1.4), 0.12, 0.06, bev=0)
    for x in (0.98, 1.54):
        for z in (0.79, 1.27): lathe(0x8a8da0, [(0.12, -0.03), (0.12, 0.03)], (x, 0.12, z), 9, (90, 0, 0), smooth=20)
    bm = bmesh.new(); B0 = [(-0.32, -0.2), (0.32, -0.2), (0.32, 0.2), (-0.32, 0.2)]; lo = [bm.verts.new((x, 0, z)) for x, z in B0]; hi = [bm.verts.new((x * 1.36, 0.46, z * 1.4)) for x, z in B0]; inn = [bm.verts.new((x * 1.24, 0.46, z * 1.22)) for x, z in B0]; dn = [bm.verts.new((x * 1.15, 0.3, z * 1.12)) for x, z in B0]
    for A, C in ((lo, hi), (hi, inn), (inn, dn)):
        for i in range(4): j = (i + 1) % 4; bm.faces.new((A[i], A[j], C[j], C[i]))
    bm.faces.new(lo[::-1]); bm.faces.new(dn); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); put(bm, 0x6b6f86, (1.26, 0.18, 1.03), smooth=20)
    for x in (-0.24, 0.0, 0.24): beam(IRON, (1.26 + x * 1.0, 0.2, 1.245), (1.26 + x * 1.3, 0.62, 1.325), 0.05, 0.03, (0, 0, 1), 0)
    for i in range(6): ball(mix(ROCK, IRON, 0.3 * (i % 2)), 0.13, (0.98 + 0.115 * i, 0.6 + 0.03 * (i % 2), 0.98 + 0.13 * (i % 2)), (1.1, 0.8, 1), jag=0.16, sub=1, smooth=15)
    for c, h, r, at, le in ((PI_, 0.34, 0.09, (1.1, 0.6, 1.1), (18, 0, 16)), (GR, 0.3, 0.08, (1.36, 0.62, 1.14), (24, 0, -12)), (CY, 0.42, 0.1, (1.28, 0.6, 0.94), (-8, 0, -4)), (VI, 0.26, 0.08, (1.54, 0.58, 1.0), (4, 0, -34))): crystal(c, h, r, at, le)
    lantern((0.92, 2.44, 1.0), IRON, 0xffc45a, 1.15, 0.06); ring(0xd9bd86, 0.12, 0.03, (-1.37, 1.62, 1.09), (90, 0, 0), 9, 4); ring(0xc9a96e, 0.105, 0.03, (-1.37, 1.59, 1.13), (84, 0, 10), 9, 4)

ALL = {'mountain': (mountain, 0.46, 1.9), 'ruins': (ruins, 0.55, 1.9), 'sky': (sky, 0.26, 1.7), 'volcano': (volcano, 0.38, 2.2), 'crystal': (crystal_, 0.4, 1.3)}
if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'assets/models'; only = sys.argv[2].split(',') if len(sys.argv) > 2 else list(ALL)
    for k in only: f, shade, glow = ALL[k]; f(); finish(out, k + '_stall_v01', glow, shade)
