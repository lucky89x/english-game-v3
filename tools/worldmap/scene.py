# What stands in every land (run by build_worldmap.py): the game's own models, placed by hand. dx to the right, dy away from us, from the middle of the land (behind its plate).
def scatter(names, n, inside, hs=(3, 4.4), gap=1.7, z=None, tries=40):
    """trees and stones where nothing stands: inside(x, y) = how much this spot wants one (0..1)"""
    done = 0
    for _ in range(n * tries):
        if done >= n: break
        x, y = random.uniform(-W / 2 - 2, W / 2 + 2), random.uniform(ys[0], ys[-1] - 6); q = inside(x, y)
        if q <= 0 or random.random() > q or at_grid(shore, x, y) > -1.6 or at_grid(road, x, y) < 2.1: continue
        if any((x - a) ** 2 + (y - b) ** 2 < (r + gap * 0.6) ** 2 for a, b, r in BUSY): continue
        if any(abs(x - fx_) < 11 and -5.5 < y - fy_ < 2.5 for fx_, fy_ in PLATES): continue          # the plate with the name lies there
        put(random.choice(names), x, y, random.uniform(*hs), random.uniform(0, 360), keep=gap * 0.6); done += 1
PLATES = list(FOOT.values())
wg = lambda k: (lambda x, y: float(at_grid(WGT[k], x, y)))

# 1 the village: the square with the fountain, the houses round it, the windmill by the fields
on('village', 'prop_plaza_fountain_v01', -1, -1.5, 5.4)
on('village', 'bld_hall_blue_v02', -2, 9, 10, 0); on('village', 'bld_cottage_red_v02', -12, 4, 7.4, 28); on('village', 'bld_house_blue_v02', -13, -5, 7.6, 40); on('village', 'bld_shop_orange_v02', 9, 7, 7.6, -22); on('village', 'bld_lily_house', -10, 13, 7, 14)
on('village', 'vil_windmill_v01', 13, 1.5, 9.5, -14); on('village', 'stall_fruit', 5.5, -1.5, 2.9, -25); on('village', 'stall_flowers', -7, -3, 2.9, 30); on('village', 'bld_cottage_red_v02', 5, 15, 6.6, -10)
for dx, dy in [(-5, 3.6), (4.6, 3.8), (-16.5, 0), (-8, 8.8)]: on('village', 'nat_blossom_v01', dx, dy, 4.6, dx * 20)
# the bridges over the river, where the roads cross it
for (a, b), n in ((('village', 'forest'), 0), (('mountain', 'ruins'), 0)):
    p = ROADS[(a, b)]; k = min(range(1, 40), key=lambda i: at_grid(rd, *p[i]) if True else 0); (ax, ay), (bx, by) = p[k - 1], p[k + 1]; put('prop_bridge_curved_v02', *p[k], 2.6, math.degrees(math.atan2(by - ay, bx - ax)) + 90, z=0.9)
# 2 the harbour: the lighthouse on its rock, the coloured houses, the pier, the big ship and the crane
hx, hy = C['harbor']; put('lighthouse_isle_v01', hx - 10.5, hy + 9.5, 17, 12, z=-0.3, keep=6)
on('harbor', 'harbor_house_yellow_v02', -4, 3, 6.4, 14); on('harbor', 'harbor_house_blue_v02', 3.5, 6.5, 6.8, -8); on('harbor', 'harbor_house_cafe_v01', 0.5, 13, 7, 6); on('harbor', 'harbor_fish_shop_v02', -8, -3, 4.6, 24); on('harbor', 'harbor_house_salon_v01', 9, 10.5, 6.2, -20)
on('harbor', 'harbor_crane_v01', 12, 4, 7, 90, z=1.2); put('harbor_cargo_ship_v01', *ground(0.262, 0.93), 8.5, -28, z=-0.8)
for i, c in enumerate(('red', 'blue', 'orange', 'green')): on('harbor', f'harbor_container_{c}_v01', 9 + (i % 2) * 0.6, 1.5 - (i // 2) * 2.4, 1.7, 5, dz=0)
for dx, dy, r in [(-13, -8, 40), (13, -8.5, -60), (-17.5, 1, 100)]: put('harbor_rowboat_v02', hx + dx, hy + dy, 1.5, r, z=-0.1)
for dx, dy in [(-1, -4.5), (5, 0.4), (-12, 2.6), (7, 5.6)]: on('harbor', 'harbor_palm_v02', dx, dy, 4.8, dx * 31)
WOOD = mat('wood', 0xb98552)
def box(m, x, y, z, sx, sy, sz, ry=0): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(0, 0, math.radians(ry))); o = bpy.context.object; o.scale = (sx, sy, sz); o.data.materials.append(m); return o
for i in range(13): box(WOOD, hx + 9.6 + i * 0.92, hy - 3.6 - i * 0.18, 0.95, 0.8, 2.3, 0.22, -11)
for i in range(0, 13, 4):
    for s in (-1, 1): box(WOOD, hx + 9.6 + i * 0.92, hy - 3.6 - i * 0.18 + s * 1.15, 0.6, 0.3, 0.3, 1.9)
# 3 the forest: the ancient tree, the gate, the camp, big mushrooms and many, many trees
on('forest', 'for_tree_ancient_v01', 2, 6, 16, 0, keep=6.5); on('forest', 'prop_forest_gate_v02', -8.5, -3.2, 5.6, 14); on('forest', 'for_waterfall_v01', 13, 11, 9.5, -14); on('forest', 'for_camp_v01', 9, -1.5, 3.2, -10)
for dx, dy, h in [(-4.5, -0.5, 3.6), (-6.6, 1.2, 2.6), (12.6, 3, 3.6), (14.6, 1.4, 2.6), (4.4, -2.6, 2.4)]: on('forest', 'nat_mushroom_big_v01', dx, dy, h, 20)
# 4 the desert: pyramids, the sphinx, the oasis with palms, the blue domes, camels
on('desert', 'desert_pyramid_big_v01', 9, 10, 13, 14, keep=8); on('desert', 'desert_pyramid_big_v01', -4, 15, 9.6, 8, keep=5); on('desert', 'desert_sphinx_v01', -1.5, 4.5, 8, -20); on('desert', 'desert_temple_v01', -12.5, 7, 8.4, 20); on('desert', 'desert_house_dome_v01', -14, -2, 5.8, 26); on('desert', 'desert_house_tower_v01', -9, 1.2, 6.6, 12)
on('desert', 'map3_oasis_pool_v01', 7, -2.4, w=9, ry=6); on('desert', 'desert_camel_v01', -3.6, -2.8, 3.3, 0); on('desert', 'desert_camel_v01', 0.6, -4, 3.1, 8); on('desert', 'desert_obelisk_v01', 4.3, 3, 5.2)
for dx, dy, h in [(2.6, -0.6, 5.4), (11.6, -0.2, 6), (12.6, -4, 5), (-16.5, 4, 5), (3.6, -4.6, 4.2)]: on('desert', 'desert_palm_v01', dx, dy, h, dx * 40)
# 5 the snowy peaks: the lodge, the watchtower, the ice cave
on('mountain', 'mountain_lodge_v01', -5, 1.5, 6.6, 12); on('mountain', 'snow_watchtower_v01', 11.5, 2.2, 8.6, -14); on('mountain', 'snow_ice_cave_v01', 3.5, 4.5, 6.2, -6); on('mountain', 'ev_snowman_v01', 0.2, -1.6, 2.6, 8)
# 6 the ancient ruins: broken halls, the library, the owl of stone, columns
on('ruins', 'ruins_library_v01', -9, 7, 9, 14); on('ruins', 'ruins_hall_v01', 2.5, 9.5, 8.4, -6); on('ruins', 'ruins_tower_fallen_v01', 12, 4.5, 7.4, -18); on('ruins', 'ruins_statue_v01', -0.6, 0.6, 5.8, 0)
for i, a in enumerate((205, 235, 305, 335, 20, 160)): on('ruins', 'ruins_column_v01', -0.6 + 6.6 * math.cos(math.radians(a)), 1 + 4.6 * math.sin(math.radians(a)), (4.6, 3.2, 4.6, 2.6, 4.8, 4)[i], a)
on('ruins', 'for_ruins_v01', -13, -1, 4, 20)
# 7 the sky kingdom: islands in the air over the sea, the cloud palace, the bell tower
sx, sy = AT['sky']; SKYZ = 11
def sky(u, v, z): return ground(u, v, z)
x, y = sky(0.150, 0.505, SKYZ); o, t = isle(x, y, SKYZ, 11.5, depth=0.8); put('cloud_palace_v01', x - 0.5, y + 1.5, 17, 0, z=t - 0.6); put('sky_star_gazebo_v01', x + 9, y - 3.4, 4.6, -10, z=t); put('nat_blossom_v01', x - 8.6, y - 4, 4, 30, z=t); put('prop_tree_round_v01', x - 5.5, y - 6.4, 3, 30, z=t); put('nat_blossom_v01', x + 5.2, y - 6, 3.4, 80, z=t)
x2, y2 = sky(0.045, 0.45, SKYZ + 2); o, t = isle(x2, y2, SKYZ + 2, 5.6); put('sky_bell_tower_v01', x2, y2 + 0.4, 10.5, 8, z=t - 0.5)
x3, y3 = sky(0.262, 0.455, SKYZ + 1); o, t = isle(x3, y3, SKYZ + 1, 4.6); put('sky_lookout_v01', x3, y3 + 0.3, 8, -10, z=t - 0.2)
cloud(x - 11, y - 7, SKYZ - 5, 5); cloud(x + 10, y - 7.5, SKYZ - 6, 5.4); cloud(x + 1, y - 9.5, SKYZ - 7, 4.4); cloud(x2 - 2, y2 - 4, SKYZ - 4, 3.4); cloud(x3 + 4, y3 - 2, SKYZ - 4, 3)
# 8 the fairy isle: the glowing tree, mushroom houses, the petal mill, the falls
on('fairy', 'fairy_tree_crystal_v01', -1, 5.5, 12, 0, keep=5); on('fairy', 'fairy_mushroom_house_v01', -8.5, 0.6, 6.6, 18); on('fairy', 'fairy_windmill_v01', 8.8, 3.6, 8.6, -16); on('fairy', 'fairy_waterfall_v01', 7, 10.5, 7, -10); on('fairy', 'crystal_mushroom_house_v01', -7, 9.4, 5.4, 10)
for dx, dy in [(3.4, 0.2), (-3.6, -0.6), (11.2, -0.6), (-11.4, 4.6)]: on('fairy', 'nat_blossom_v01', dx, dy, 4, dx * 25)
# 9 the volcano: lava, the gate of the forge, the watchtower, the ash cave, smoke
on('volcano', 'volcano_forge_gate_v01', -1.6, -3, 5.8, 0); on('volcano', 'volcano_watchtower_v01', -11, 0.6, 6.6, 14); on('volcano', 'volcano_ash_cave_v01', 8.2, -0.4, 5.6, -14)
SM = [mat(f'smoke{i}', c, 1, 0xff8a50, e) for i, (c, e) in enumerate(((0xc08a86, 0.35), (0xa98f9c, 0.12), (0xb9adbd, 0.05)))]; R = random.Random(4)
for i in range(16): t = i / 15; ball(SM[min(2, int(t * 3.2))], VX + 1.2 * math.sin(i * 1.7) + t * 7.5, VY + 0.5 + t * 1.5, 10.6 + t * 9.5, 1.5 + t * 2.4 + R.random() * 0.7, 0.85)
# 10 the crystal cave: a hill of purple rock with a shining mouth, giant crystals, the mine
CAVE = mat('cave', 0x2b1c5c, 1, 0x58b8ff, 1.3); on('crystal', 'crystal_gate_v01', 0, 4.6, 8.6, 0, keep=5); ball(CAVE, kx, ky + 7.6, 3.6, 4.4, 1.0)
on('crystal', 'crystal_giant_blue_v01', -8.8, 4.4, 9.2, 10); on('crystal', 'crystal_giant_purple_v01', 9, 4.6, 8.6, -10); on('crystal', 'crystal_mine_entrance_v01', -13, -2, 5, 22); on('crystal', 'crystal_miner_hut_v01', 13.4, -0.8, 5, -16); on('crystal', 'crystal_mine_cart_v01', -6.2, -2.8, 2.3, 10); on('crystal', 'crystal_giant_purple_v01', 0.6, 13.6, 7, 20, dz=-1.5); on('crystal', 'crystal_giant_blue_v01', 12, 12, 7, 0, dz=-1)
for i in range(16): a = R.random() * 6.283; q = 8 + R.random() * 8; on('crystal', 'crystal_cluster_round_v01', q * math.cos(a), 3 + q * 0.7 * math.sin(a), 1.8 + R.random() * 1.6, R.random() * 360)
# 11 the city of tomorrow: towers, the dome, the solar tower, the tram, flying cars
on('city', 'city_tower_twist_v01', -5.5, 8, 15.5, 0, keep=3.4); on('city', 'city_tower_glass_v01', 5, 9, 14, 20, keep=3.6); on('city', 'city_tower_terrace_v01', 13, 5.5, 10, -16, keep=4); on('city', 'city_dome_mall_v01', -12.5, 3.4, 7.2, 14, keep=4.6); on('city', 'city_solar_tower_v01', 1.6, 2.4, 9, 0, keep=3.4); on('city', 'city_lab_v01', 8.6, -0.8, 5, -12); on('city', 'future_station_v01', -4.6, -2.6, 4, 8)
put('city_hovercar_v01', C['city'][0] - 1, C['city'][1] + 1, 1.9, 20, z=11); put('city_hovercar_v01', C['city'][0] + 9.6, C['city'][1] + 3, 1.7, -30, z=13)
# 12 the dream kingdom: a castle of stars on pink clouds
DZ = 9; x, y = ground(0.905, 0.475, DZ); o, t = isle(x, y, DZ, 12.4, SUGAR, DREAMR, 0.72); put('star_castle_v01', x + 0.4, y + 2.6, 18.5, 0, z=t - 0.2); put('dream_house_moon_v01', x - 8, y - 2.6, 6.2, 16, z=t); put('dream_house_candy_v01', x + 8, y - 2.4, 5.6, -16, z=t); put('dream_house_teapot_v01', x + 2.4, y - 6.8, 4.4, -6, z=t); put('dream_rainbow_bridge_v01', x - 15.4, y - 1.6, w=9.5, ry=-24, z=t - 2.2)
for dx, dy in [(-4.4, -5.8), (6.4, -6.2), (-10.6, 2), (10.4, 2.4)]: put('nat_blossom_v01', x + dx, y + dy, 3.8, dx * 30, z=t)
cloud(x - 10, y - 7, DZ - 4.6, 5.2, PINK); cloud(x + 9, y - 8, DZ - 5, 5, PINK); cloud(x - 1, y - 10.4, DZ - 6, 4.8); cloud(x + 13, y + 1, DZ - 2, 4, PINK); cloud(x - 14, y + 1, DZ - 3, 3.6)
# ------------------------------------------------------------------ the woods between
BR = ['nat_oak_a_v01', 'nat_oak_b_v01', 'nat_oak_c_v01', 'prop_tree_round_v01']
scatter(BR + ['nat_pine_a_v01', 'nat_pine_b_v01'], 150, wg('forest'), (4, 6), 1.5)
def low(k): return lambda x, y: float(at_grid(WGT[k], x, y)) * (at_grid(SLOPE, x, y) < 0.9)
scatter(['nat_pine_a_v01', 'nat_pine_b_v01', 'nat_pine_c_v01'], 64, lambda x, y: (at_grid(WGT['mountain'], x, y) > 0.12) * (at_grid(SLOPE, x, y) < 0.8) * (height(x, y) < 8), (3.4, 5), 1.7)
scatter(BR, 34, low('village'), (3.4, 4.8), 2.6); scatter(BR + ['nat_bush_a_v01', 'nat_pine_a_v01'], 34, low('ruins'), (2.6, 4.6), 2.6); scatter(['nat_blossom_v01', 'prop_tree_round_v01', 'nat_blossom_v01'], 12, low('fairy'), (3, 4), 2.4); scatter(['prop_tree_round_v01', 'nat_blossom_v01'], 20, low('city'), (2.6, 3.6), 2.8)
scatter(['map3_cactus_a_v01', 'map3_cactus_b_v01', 'map3_dune_rock_a_v01', 'desert_palm_v01'], 22, wg('desert'), (2, 3.6), 3.2); scatter(['harbor_palm_v02'], 7, wg('harbor'), (3.6, 4.6), 3)
scatter(['nat_rock_a_v01', 'nat_rock_b_v01', 'nat_rock_c_v01'], 30, lambda x, y: 0.8 if at_grid(shore, x, y) > -3 else 0.05, (0.7, 1.5), 2)
for _ in range(34):          # rocks in the sea at the foot of the coasts
    for _t in range(60):
        x, y = random.uniform(-W / 2, W / 2), random.uniform(ys[0], ys[-1])
        if 0.7 < at_grid(sea, x, y) < 2.4: put(random.choice(['nat_rock_a_v01', 'nat_rock_b_v01']), x, y, random.uniform(1, 2.2), random.uniform(0, 360), z=-0.4); break
# clouds on the edges, so that the world ends in the sky and not at a line
for u, v, z, r in [(0.0, 0.02, 6, 7), (0.235, 0.02, 9, 5), (0.44, -0.005, 12, 6), (0.655, 0.0, 12, 6), (0.885, 0.0, 12, 7), (1.0, 0.10, 10, 7), (1.0, 0.30, 10, 5.5), (0.0, 0.68, 6, 5.4), (0.0, 1.0, 8, 6.5), (0.31, 1.03, 8, 5), (0.47, 1.0, 6, 4.6), (0.745, 1.01, 8, 5), (1.0, 1.0, 8, 6), (1.0, 0.70, 7, 4.5)]:
    x, y = ground(u, v, z); cloud(x, y, z, r, n=14)
# small life at sea and in the air: sailing boats, a whale, a balloon
SAIL, HULL, RED = mat('sail', 0xfffaf0), mat('hull', 0x9a5a34), mat('redm', 0xe8503a)
def poly(m, pts): me = bpy.data.meshes.new('p'); me.from_pydata(pts, [], [tuple(range(len(pts)))]); me.materials.append(m); return link(bpy.data.objects.new('p', me))
def sailboat(u, v, s=1.0, m=RED):
    x, y = ground(u, v); h = ball(HULL, x, y, 0.35 * s, 1.0 * s, 0.7); h.scale = (2.1 * s, 0.85 * s, 0.75 * s); box(HULL, x, y, 2.6 * s, 0.14 * s, 0.14 * s, 4.6 * s)
    poly(SAIL, [(x + 0.2 * s, y - 0.1, 1.2 * s), (x + 2.2 * s, y - 0.5 * s, 1.3 * s), (x + 1.4 * s, y - 0.4 * s, 2.9 * s), (x + 0.2 * s, y - 0.1, 4.7 * s)]); poly(m, [(x - 0.15 * s, y - 0.1, 1.3 * s), (x - 1.7 * s, y - 0.3 * s, 1.3 * s), (x - 0.15 * s, y - 0.1, 4.0 * s)])
sailboat(0.245, 0.40, 1.15); sailboat(0.955, 0.24, 1.1, mat('bluem', 0x3f8fe0)); sailboat(0.05, 0.955, 1.2, mat('yell', 0xf5b82e)); sailboat(0.79, 0.60, 0.95)
x, y = ground(0.285, 0.55); WH = mat('whale', 0x4a7fc0); b = ball(WH, x, y, 0.1, 1); b.scale = (2.8, 1.6, 1.3)
for s_ in (-1, 1): t = ball(WH, x + 3.5, y + s_ * 0.8, 1.5, 1); t.scale = (0.9, 0.7, 0.24); t.rotation_euler = (0, -0.6, s_ * 0.6)
t = ball(WH, x + 2.7, y, 0.8, 1); t.scale = (1.2, 0.5, 0.45); t.rotation_euler = (0, -0.8, 0)
for i in range(5): ball(SAIL, x - 0.9 + math.sin(i * 2.1) * 0.35 * i * 0.6, y, 1.7 + i * 0.5, 0.18 + i * 0.09)
x, y = ground(0.835, 0.40, 16); import bmesh
for i in range(12):          # the balloon: twelve gores, red and cream
    bm = bmesh.new(); prof = [(0.0, 3.6), (1.5, 3.25), (2.6, 2.1), (2.8, 0.8), (2.2, -0.8), (1.1, -2.2), (0.6, -2.7)]; V_ = [[bm.verts.new((math.cos((i + e) / 12 * 6.283) * r, math.sin((i + e) / 12 * 6.283) * r, z)) for r, z in prof] for e in (0, 1)]
    for k in range(6): bm.faces.new((V_[0][k], V_[0][k + 1], V_[1][k + 1], V_[1][k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('gore'); bm.to_mesh(me); me.materials.append((RED, SAIL)[i % 2]); o = link(bpy.data.objects.new('gore', me)); o.location = (x, y, 16)
box(HULL, x, y, 11.6, 1.3, 1.3, 1.0)
for a in (-1, 1): box(HULL, x + a * 0.55, y - 0.5, 12.8, 0.07, 0.07, 1.6)
