"""The token's frame as a 3D model, rendered from straight above (Blender, Cycles).

    Blender -b -P build.py -- WOOD_TEXTURE OUT.png [thickness key_share window_bevel key_elevation roughness specular]
    then post.py OUT.png frame_m_<team>.webp; the defaults are the frame shown on 2026-11-18 (22 .6 14 42 .4 .45),
    the wood the tool's 'polished with grain' per team (rimtool/mat/wood_grain_<team>.webp)

The rim and the drawer are two separate slabs of the same wood, built from the settled geometry in the token's own pixels
(540 x 624, pointy hexagon, rim 80, the drawer an even hexagon at the bottom point whose top edges meet the window and whose
lower edges are the token's outline, a hairline joint between drawer and rim). Every edge is rounded by the same bevel tool:
the edges that drop into the window rounder, the outline and the joint only eased. Light is a uniform white sky, so all six
sides are lit alike; a shadow catcher under the slabs keeps the soft shadow they throw into the window. The render is
transparent; the window holds only that shadow, for the page to put the painting under.

Bar before Martin sees it (2026-11-18): every rim side 80 px, the drawer's sides vertical; rim and drawer rounded and lit the
same, no side lighter than another; the joint reads as a fitted drawer up close and at board size; depth no stronger than the
lion painting's.
"""
import math, sys
import bpy, bmesh

argv = sys.argv[sys.argv.index('--') + 1:]
TEX, OUT = argv[0], argv[1]
THICK = float(argv[2]) if len(argv) > 2 else 22.0           # slab thickness, token px
KEY = float(argv[3]) if len(argv) > 3 else .6                # share of the light from one soft key, high and toward the top of the screen; the rest is sky
WIN_R_ARG = float(argv[4]) if len(argv) > 4 else 14.0
ELEV_DEG = float(argv[5]) if len(argv) > 5 else 65.0          # the key light's height above the table
ROUGH = float(argv[6]) if len(argv) > 6 else .40              # the lacquer: lower is glossier, its sheen catches the rounded edges
SPEC = float(argv[7]) if len(argv) > 7 else .2 
DEPTH = float(argv[8]) if len(argv) > 8 else 4.0
OUT_R = float(argv[9]) if len(argv) > 9 else 8.0
AZ_DEG = float(argv[10]) if len(argv) > 10 else 90.0           # where the key comes from on screen: 90 = straight up (12 o'clock), 130 = upper left               # the outline's rounding: enough that the piece has an edge, not a cut into nothing               # how far the picture sits below the rim's top: a few px, printed on the piece, not a picture far below a frame
WIN_R, EASE_R, GAP = WIN_R_ARG, 1.6, 1.2                          # bevel radius into the window, elsewhere; the joint's width (px)
DRAWER_DARK = float(argv[11]) if len(argv) > 11 else .38   # per team since 2026-11-18: blue .343, red .276, Martin's drawer tones (blue 15%, red 35% toward the rim) measured into the stain
# the stain is a multiplier in linear light (so stronger than it reads); with its wood and light the drawer renders 15% darker than the rim, as set in the tool

W, H, R = 540.0, 624.0, 312.0
CX, CY = W / 2, H / 2
T = math.tan(math.pi / 6)
RIM = 80.0
AP = W / 2 - RIM; r = AP / math.cos(math.pi / 6)
n = 2 * (H - CY - 2 * AP / math.sqrt(3)) / 1.845
NOTCH = H - .96 * n - .885 * n
LOWR = CY + r / 2
DX = (AP * T + LOWR - NOTCH) / (2 * T)
VY = NOTCH + DX * T
yAt = lambda x: H - abs(x - CX) * T                          # the outline's lower edges
U = .01                                                      # Blender units per token px
P = lambda x, y: (x * U, -y * U)

# the rim: one simple polygon, the outline with the window and the drawer's slot cut out of it (it opens at the bottom point)
g = GAP
rim = [
    (CX + DX + g, yAt(CX + DX + g)),                         # lower-right outline edge, where the slot opens
    (W, CY + R / 2), (W, CY - R / 2), (CX, CY - R), (0, CY - R / 2), (0, CY + R / 2),
    (CX - DX - g, yAt(CX - DX - g)),                         # lower-left outline edge, the slot's other side
    (CX - DX - g, VY - g * T),                               # up the slot's left side to the window
    (CX - AP, LOWR), (CX - AP, CY - r / 2), (CX, CY - r), (CX + AP, CY - r / 2), (CX + AP, LOWR),
    (CX + DX + g, VY - g * T),                               # the window's lower-right edge to the slot, down its right side
]
# which kind each rim edge is (edge i runs from point i to point i+1)
rim_kind = ['out'] * 6 + ['joint', 'win', 'win', 'win', 'win', 'win', 'win', 'joint']
drawer = [(CX, NOTCH), (CX + DX, VY), (CX + DX, yAt(CX + DX)), (CX, H), (CX - DX, yAt(CX - DX)), (CX - DX, VY)]
drawer_kind = ['win', 'joint', 'out', 'out', 'joint', 'win']

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def slab(name, pts, kinds, mat):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bot = [bm.verts.new((*P(x, y), 0)) for x, y in pts]
    top = [bm.verts.new((*P(x, y), THICK * U)) for x, y in pts]
    ft = bm.faces.new(top); fb = bm.faces.new(list(reversed(bot)))
    k = len(pts)
    for i in range(k):
        bm.faces.new([bot[i], bot[(i + 1) % k], top[(i + 1) % k], top[i]])
    bm.normal_update()
    if ft.normal.z < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    # bevel weights: the top edges by kind, nothing else; the weight scales the bevel's width
    att = me.attributes.new('bevel_weight_edge', 'FLOAT', 'EDGE')
    tops = {tuple(round(c, 6) for c in me.vertices[i].co) for i in range(k, 2 * k)}
    lookup = {}
    for i in range(k):
        a = tuple(round(c, 6) for c in me.vertices[k + i].co); b = tuple(round(c, 6) for c in me.vertices[k + (i + 1) % k].co)
        lookup[frozenset((a, b))] = kinds[i]
    for e in me.edges:
        a = tuple(round(c, 6) for c in me.vertices[e.vertices[0]].co); b = tuple(round(c, 6) for c in me.vertices[e.vertices[1]].co)
        kind = lookup.get(frozenset((a, b)))
        att.data[e.index].value = {'win': WIN_R, 'out': OUT_R, 'joint': EASE_R}[kind] / WIN_R if kind else 0.0
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob)
    mod = ob.modifiers.new('bevel', 'BEVEL')
    mod.width = WIN_R * U; mod.segments = 16; mod.profile = .5; mod.limit_method = 'WEIGHT'
    mod.use_clamp_overlap = False; mod.miter_outer = 'MITER_ARC'
    me.materials.append(mat)
    return ob


def wood(name, rot, dark):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    bsdf = N['Principled BSDF']; bsdf.inputs['Roughness'].default_value = ROUGH
    for key in ('Specular IOR Level', 'Specular'):
        if key in bsdf.inputs: bsdf.inputs[key].default_value = SPEC
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
    s = 1 / (6.24)
    mp.inputs['Scale'].default_value = (s, s, s)
    mp.inputs['Rotation'].default_value = (0, 0, rot)
    # x 0..5.4 and y -6.24..0 land in one tile of the texture (6.24 units across); it repeats, so the drawer's turn needs no shift
    im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(TEX); im.extension = 'REPEAT'
    L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], im.inputs['Vector'])
    if dark:
        mul = N.new('ShaderNodeMixRGB'); mul.blend_type = 'MULTIPLY'; mul.inputs['Fac'].default_value = 1
        mul.inputs['Color2'].default_value = (1 - dark, 1 - dark, 1 - dark, 1)
        L.new(im.outputs['Color'], mul.inputs['Color1']); L.new(mul.outputs['Color'], bsdf.inputs['Base Color'])
    else:
        L.new(im.outputs['Color'], bsdf.inputs['Base Color'])
    return m


slab('rim', rim, rim_kind, wood('rim_wood', 0, 0))
slab('drawer', drawer, drawer_kind, wood('drawer_wood', math.pi / 2, DRAWER_DARK))

# the table under it: catches the shadow only
bpy.ops.mesh.primitive_plane_add(size=40, location=(CX * U, -CY * U, (THICK - DEPTH) * U))   # the picture's surface, just under the rim's top
floor = bpy.context.active_object; floor.is_shadow_catcher = True

# the sky: uniform white, so every side is lit the same
world = bpy.data.worlds.new('sky'); scene.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 1 - KEY
# a uniform sky alone shows no form (a sloped edge still sees most of it); a soft key high and toward the top of the screen (Martin, 2026-11-18), where the animal
# paintings are lit from, gives the edges their roundness; sky + key light a flat top face at exactly the wood's own colour
ELEV = math.radians(ELEV_DEG)
sun = bpy.data.lights.new('key', 'SUN'); sun.energy = KEY * math.pi / math.sin(ELEV); sun.angle = math.radians(12)
so = bpy.data.objects.new('key', sun); scene.collection.objects.link(so)
az = math.radians(AZ_DEG)                                    # the direction the light comes from on screen (0 = right, 90 = up)
d = (math.cos(az) * math.cos(ELEV), math.sin(az) * math.cos(ELEV), math.sin(ELEV))   # toward the light, in Blender's x right, y up
import mathutils
so.rotation_euler = mathutils.Vector(d).to_track_quat('Z', 'Y').to_euler()

cam_data = bpy.data.cameras.new('cam'); cam_data.type = 'ORTHO'; cam_data.ortho_scale = H * U
cam = bpy.data.objects.new('cam', cam_data); scene.collection.objects.link(cam)
cam.location = (CX * U, -CY * U, 20); cam.rotation_euler = (0, 0, 0); scene.camera = cam

scene.render.engine = 'CYCLES'; scene.cycles.samples = 96; scene.cycles.use_denoising = True
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences; prefs.compute_device_type = 'METAL'; prefs.get_devices()
    for d in prefs.devices: d.use = True
    scene.cycles.device = 'GPU'
except Exception:
    pass
scene.render.resolution_x, scene.render.resolution_y = int(W * 2), int(H * 2)
scene.render.film_transparent = True
scene.view_settings.view_transform = 'Standard'; scene.view_settings.look = 'None'
scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('rendered', OUT)
