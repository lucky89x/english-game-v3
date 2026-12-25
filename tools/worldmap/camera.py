# The light and the cameras (run by build_worldmap.py)
def light(rot, e, color, ang=6): d = bpy.data.lights.new('sun', 'SUN'); d.energy = e; d.color = color; d.angle = math.radians(ang); o = link(bpy.data.objects.new('sun', d)); o.rotation_euler = [math.radians(a) for a in rot]; return o
light((42, 0, -42), 2.9, (1.0, 0.93, 0.80)); light((60, 0, 150), 0.5, (0.75, 0.85, 1.0), 40)
w = bpy.data.worlds.new('w'); SC.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.80, 1.0, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.68
R_ = SC.render; R_.engine = 'CYCLES'; SC.cycles.samples = SPP; SC.cycles.use_denoising = True; SC.cycles.max_bounces = 5; SC.cycles.use_adaptive_sampling = True; R_.threads_mode = 'FIXED'; R_.threads = 3
SC.view_settings.view_transform = 'Standard'; SC.view_settings.look = 'None'; R_.image_settings.file_format = 'PNG'
def camera(ortho=None, lens=None): c = bpy.data.cameras.new('cam'); c.clip_end = 2000; o = link(bpy.data.objects.new('cam', c)); SC.camera = o; c.type = 'ORTHO' if ortho else 'PERSP'; c.ortho_scale = ortho or 1; c.lens = lens or 50; return o
if WHAT == 'map':
    o = camera(W); o.location = (0, -CP * 400, SP * 400); o.rotation_euler = (math.pi / 2 - PITCH, 0, 0); R_.resolution_x = RES; R_.resolution_y = RES * 9 // 16; R_.filepath = OUT + '/world_map.png'; bpy.ops.render.render(write_still=True)
else:
    AIM = {'sky': (*ground(0.15, 0.47, 14), 15), 'dream': (*ground(0.905, 0.44, 13), 15)}
    LOOK = {'village': (0, 3, 3.4), 'harbor': (1, 4, 4), 'forest': (2, 4, 5.4), 'desert': (1, 5, 5), 'mountain': (0, 7, 8), 'ruins': (0, 4, 3.6), 'fairy': (0, 4, 5), 'volcano': (0, 5, 7), 'crystal': (0, 5, 4.4), 'city': (0, 5, 7)}
    R_.resolution_x = 720; R_.resolution_y = 480
    for k in (AT if WHAT == 'lands' else WHAT.split(',')):
        if k in AIM: x, y, z = AIM[k][0], AIM[k][1], AIM[k][2]
        else: dx, dy, z = LOOK[k]; x, y = C[k][0] + dx, C[k][1] + dy
        o = camera(lens=60); o.data.clip_start = 44 if k == 'fairy' else 0.1; t = Vector((x, y, z)); dirn = Vector((0.10, -math.cos(math.radians(27)), math.sin(math.radians(27)))).normalized(); o.location = t + dirn * 62; o.rotation_euler = (-dirn).to_track_quat('-Z', 'Y').to_euler(); R_.filepath = f'{OUT}/world_{k}.png'; bpy.ops.render.render(write_still=True)
sys.stdout.flush(); os._exit(0)          # bpy falls over when it tidies up
