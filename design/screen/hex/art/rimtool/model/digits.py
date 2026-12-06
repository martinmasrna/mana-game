"""The strength number carved into the drawer and filled, one font at a time (Blender, Cycles).

    Blender -b -P digits.py -- WOOD_TEXTURE FONT_FILE OUT.png

Builds the scene of build.py (same wood, light, bevels and stain), then lays ten copies of the drawer in a row and cuts the
digits 0 to 9 into them: a groove CUT px deep in the digit's shape, filled with a cream lacquer that sits FILL px under the
wood's surface, so the fill reads as set into the piece and the groove's edge catches the light. Each digit's ink is the same
share of the drawer's height (FILL_SHARE, the tool's "Number fill"), centred in the drawer as the tool centres it. post_digits.py
cuts the row into one image per digit, the drawer's own shape, to lay over the frame's drawer.
"""
import math, sys
import bpy

argv = sys.argv[sys.argv.index('--') + 1:]
WOOD, FONT, OUT_ROW = argv[0], argv[1], argv[2]
PLAIN = len(argv) > 3 and argv[3] == 'plain'   # kept before build.py's exec redefines argv
sys.argv = [sys.argv[0], '--', WOOD, '/dev/null']
here = __file__.rsplit('/', 1)[0]
src = open(here + '/build.py').read().replace("bpy.ops.render.render(write_still=True)", "pass").replace("slab('rim', rim, rim_kind, wood('rim_wood', 0, 0))", "")
src = src.replace("slab('drawer', drawer, drawer_kind, wood('drawer_wood', math.pi / 2, DRAWER_DARK))", "")
exec(compile(src, 'build.py', 'exec'))

CUT, FILL, FILL_SHARE, STEP = 4.0, 1.2, .55, 200.0
hexH = H - NOTCH; yc = H - hexH / 2
dwood = wood('drawer_wood', math.pi / 2, DRAWER_DARK)
cream = bpy.data.materials.new('cream'); cream.use_nodes = True
b = cream.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.83, .76, .60, 1); b.inputs['Roughness'].default_value = .5
font = bpy.data.fonts.load(FONT)


def text_mesh(ch, depth):
    cu = bpy.data.curves.new('t' + ch, 'FONT'); cu.body = ch; cu.font = font; cu.size = 1; cu.extrude = depth / 2; cu.resolution_u = 24
    ob = bpy.data.objects.new('t' + ch, cu); scene.collection.objects.link(ob)
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(ob); return me


# one scale for every digit: the '0' fills FILL_SHARE of the drawer's height; every digit shares its baseline
z0 = text_mesh('0', 1)
ys = [v.co.y for v in z0.vertices]; h0 = max(ys) - min(ys); scale = FILL_SHARE * hexH * U / h0; mid0 = (max(ys) + min(ys)) / 2
for i in range(10):
    ox = i * STEP
    pts = [(x + ox, y) for x, y in drawer]
    d = slab(f'drawer{i}', pts, drawer_kind, dwood)
    if PLAIN: continue   # the drawers alone, to compare with digits laid on top
    for name, depth, ztop, mat in (('cut', CUT + 2, THICK + 2, None), ('fill', CUT - FILL, THICK - FILL, cream)):
        me = text_mesh(str(i), 1)
        import bmesh as _bm
        bm = _bm.new(); bm.from_mesh(me); _bm.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); _bm.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        xs = [v.co.x for v in me.vertices]; box_mid = (max(xs) + min(xs)) / 2
        # optical centring: half by the outline's box, half by where the ink's weight sits (the area centroid of its face)
        zt = max(v.co.z for v in me.vertices); A = Cx = 0.0
        for f in me.polygons:
            if f.normal.z > .9 and abs(f.center.z - zt) < 1e-4: A += f.area; Cx += f.area * f.center.x
        midx = .5 * box_mid + .5 * (Cx / A if A else box_mid)
        zs = [v.co.z for v in me.vertices]; zmin, zmax = min(zs), max(zs)
        for v in me.vertices:   # centred on the drawer, the baseline shared, the extrusion from ztop - depth to ztop
            v.co.x = (CX + ox) * U + (v.co.x - midx) * scale
            v.co.y = -yc * U + (v.co.y - mid0) * scale
            v.co.z = (ztop - depth) * U + (v.co.z - zmin) / max(zmax - zmin, 1e-6) * depth * U
        ob = bpy.data.objects.new(f'{name}{i}', me); scene.collection.objects.link(ob)
        if name == 'cut':
            ob.hide_render = True; ob.hide_viewport = True
            m = d.modifiers.new('carve', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = ob; m.solver = 'EXACT'; m.use_self = True; m.use_hole_tolerant = True   # font outlines overlap; the exact solver needs both
        else:
            me.materials.append(mat)

cam = scene.camera; span = STEP * 10
cam.data.ortho_scale = span * U; cam.location = ((CX - STEP / 2 + span / 2) * U, -yc * U, 20)
scene.render.resolution_x = int(span * 2); scene.render.resolution_y = int(STEP * 2 * span / span * 1)
scene.render.resolution_y = int((hexH + 20) * 2)
scene.render.filepath = OUT_ROW
bpy.ops.render.render(write_still=True)
print('rendered', OUT_ROW)
