"""CargeWay tanıtım videosu — Blender sahnesi (yazısız, markasız).
Zaman çizelgesi (30 fps):
 S1   1– 75 keşif (mahalle, yeşil halka)
 S2  76–165 araç girer, tarama, batarya hücreleri
 S3 166–270 ölçü çizgileri, hayalet çerçeve, şarj ünitesi yerine oturur
 S4 271–360 güneş panelleri çatıya yerleşir
 S5 361–450 enerji akışı, şarj, hücreler dolar
 S6 451–510 geniş kapanış
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.fps = 30
S.frame_start, S.frame_end = 1, 510
prefs = bpy.context.preferences.edit

GREEN = (0.02, 0.62, 0.12, 1)

# ---------------- yardımcılar ----------------
def link(o):
    S.collection.objects.link(o)
    return o

def key(o, path, f, v, index=-1):
    setattr_path(o, path, v)
    o.keyframe_insert(path, frame=f, index=index)

def setattr_path(o, path, v):
    if '[' in path:
        name, i = path[:-1].split('[')
        getattr(o, name)[int(i)] = v
    else:
        setattr(o, path, v)

def keyv(o, prop, f, vec):
    setattr(o, prop, vec)
    o.keyframe_insert(prop, frame=f)

def linear_keys(fn):
    prefs.keyframe_new_interpolation_type = 'LINEAR'
    fn()
    prefs.keyframe_new_interpolation_type = 'BEZIER'

def const_keys(fn):
    prefs.keyframe_new_interpolation_type = 'CONSTANT'
    fn()
    prefs.keyframe_new_interpolation_type = 'BEZIER'

def mat(name, color=(0.8, 0.8, 0.8, 1), rough=0.5, metal=0.0, emis=None, es=0.0, coat=0.0, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if emis:
        b.inputs['Emission Color'].default_value = emis
        b.inputs['Emission Strength'].default_value = es
    return m

def emis_mat(name, color=GREEN, strength=5.0, alpha=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = color
    e.inputs['Strength'].default_value = strength
    if alpha is None:
        nt.links.new(e.outputs[0], out.inputs[0])
    else:
        t = nt.nodes.new('ShaderNodeBsdfTransparent')
        mx = nt.nodes.new('ShaderNodeMixShader')
        mx.inputs[0].default_value = alpha  # 1 = tamamen emisyon
        nt.links.new(t.outputs[0], mx.inputs[1])
        nt.links.new(e.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], out.inputs[0])
    m['strength_node'] = e.name
    return m

def box(name, size, loc, m=None, bevel=0.0, segs=3, rot=(0, 0, 0), parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc; o.rotation_euler = rot
    if parent: o.parent = parent
    if m: me.materials.append(m)
    if bevel > 0:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = segs
        md.limit_method = 'ANGLE'
        smooth(o)
    return o

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    try:
        md = o.modifiers.new('sba', 'NODES')
        o.modifiers.remove(md)
    except Exception:
        pass
    # açıya göre düzgün gölgeleme: normal kenarları keskin bırakmak için 'WEIGHTED_NORMAL'
    wn = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); wn.keep_sharp = True

def cyl(name, r, depth, loc, m=None, rot=(0, 0, 0), verts=48, parent=None, bevel=0.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=depth)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc; o.rotation_euler = rot
    if parent: o.parent = parent
    if m: me.materials.append(m)
    if bevel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = True
    if bevel: o.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    else:
        # silindir yan yüzleri yumuşak, kapaklar düz
        for p in me.polygons:
            p.use_smooth = abs(p.normal.z) < 0.5
    return o

def curve(name, pts, depth, m, closed=False, kind='POLY', res=12):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = depth; cu.bevel_resolution = 3; cu.use_fill_caps = True
    sp = cu.splines.new(kind)
    if kind == 'BEZIER':
        sp.bezier_points.add(len(pts) - 1)
        for bp, p in zip(sp.bezier_points, pts):
            bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
        cu.resolution_u = res
    else:
        sp.points.add(len(pts) - 1)
        for sp_p, p in zip(sp.points, pts):
            sp_p.co = (p[0], p[1], p[2], 1)
    sp.use_cyclic_u = closed
    o = link(bpy.data.objects.new(name, cu))
    cu.materials.append(m)
    return o

def show(o, f_on, f_off=None, s=1.0):
    """Nesneyi f_on karesinde görünür, f_off karesinde görünmez yap (ölçek)."""
    def k():
        o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=1)
        if f_on > 1:
            o.keyframe_insert('scale', frame=f_on - 1)
        o.scale = (s, s, s); o.keyframe_insert('scale', frame=f_on)
        if f_off:
            o.keyframe_insert('scale', frame=f_off - 1)
            o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=f_off)
    const_keys(k)

def track_cam(name, lens=35):
    cd = bpy.data.cameras.new(name); cd.lens = lens
    cd.clip_start = 0.05; cd.clip_end = 600
    cam = link(bpy.data.objects.new(name, cd))
    tgt = link(bpy.data.objects.new(name + '_hedef', None))
    c = cam.constraints.new('TRACK_TO'); c.target = tgt
    c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    return cam, tgt

# ---------------- malzemeler ----------------
CLAY = mat('kil', (0.80, 0.80, 0.78, 1), 0.55)
CLAY_N = mat('kil_komsu', (0.30, 0.30, 0.31, 1), 0.7)
GROUND = mat('zemin', (0.010, 0.010, 0.012, 1), 0.85)
ROAD = mat('yol', (0.025, 0.025, 0.028, 1), 0.9)
FLOOR = mat('garaj_zemin', (0.10, 0.10, 0.105, 1), 0.35)
DARKGLASS = mat('cam_koyu', (0.01, 0.012, 0.015, 1), 0.05, coat=1)
WARM = emis_mat('ic_isik', (1.0, 0.72, 0.42, 1), 1.6)
RUBBER = mat('lastik', (0.015, 0.015, 0.015, 1), 0.6)
RIM = mat('jant', (0.35, 0.36, 0.38, 1), 0.28, metal=1.0)
STEEL = mat('celik', (0.55, 0.56, 0.58, 1), 0.35, metal=1.0)
GRAY = mat('gri', (0.30, 0.31, 0.32, 1), 0.45)
CABLE = mat('kablo', (0.02, 0.02, 0.022, 1), 0.45)
PANELM = bpy.data.materials.new('panel'); PANELM.use_nodes = True
_nt = PANELM.node_tree; _b = _nt.nodes['Principled BSDF']
_b.inputs['Roughness'].default_value = 0.12; _b.inputs['Coat Weight'].default_value = 1.0
_br = _nt.nodes.new('ShaderNodeTexBrick')
_br.inputs['Color1'].default_value = (0.008, 0.014, 0.035, 1)
_br.inputs['Color2'].default_value = (0.010, 0.017, 0.040, 1)
_br.inputs['Mortar'].default_value = (0.25, 0.27, 0.30, 1)
_br.inputs['Scale'].default_value = 6.0
_br.inputs['Mortar Size'].default_value = 0.015
_br.offset = 0.0
_tc = _nt.nodes.new('ShaderNodeTexCoord')
_nt.links.new(_tc.outputs['UV'], _br.inputs['Vector'])
_nt.links.new(_br.outputs['Color'], _b.inputs['Base Color'])
G_LINE = emis_mat('yesil_cizgi', GREEN, 6.0)
G_SOFT = emis_mat('yesil_yumusak', GREEN, 2.0)
G_GHOST = emis_mat('yesil_hayalet', GREEN, 3.0, alpha=0.6)
G_SCAN = emis_mat('yesil_tarama', GREEN, 3.0, alpha=0.18)
WHITE_L = emis_mat('far', (1, 1, 1, 1), 12.0)
RED_L = emis_mat('stop', (1, 0.02, 0.02, 1), 4.0)

# ---------------- dünya, ışık, render ----------------
w = bpy.data.worlds.new('dunya'); S.world = w
w.use_nodes = True
bg = w.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (0.006, 0.008, 0.012, 1)
bg.inputs['Strength'].default_value = 1.0

sun = bpy.data.lights.new('gunes', 'SUN'); sun.energy = 3.2; sun.angle = math.radians(6)
sun.color = (1.0, 0.95, 0.88)
so = link(bpy.data.objects.new('gunes', sun)); so.rotation_euler = (math.radians(52), 0, math.radians(-38))
fill = bpy.data.lights.new('dolgu', 'SUN'); fill.energy = 0.35; fill.color = (0.6, 0.75, 1.0)
fo = link(bpy.data.objects.new('dolgu', fill)); fo.rotation_euler = (math.radians(-60), 0, math.radians(150))
fill.use_shadow = False
ceil = bpy.data.lights.new('garaj_tavan', 'AREA'); ceil.energy = 650; ceil.size = 5.5; ceil.color = (1, 0.97, 0.92)
co = link(bpy.data.objects.new('garaj_tavan', ceil)); co.location = (0, 3.0, 3.55); co.visible_camera = False

# ---------------- zemin ve mahalle ----------------
gp = box('zemin', (400, 400, 0.2), (0, 0, -0.1), GROUND)
for i in range(-3, 4):
    box(f'yol_x{i}', (400, 6, 0.02), (0, -9 + i * 20 + 0.0, 0.01), ROAD)
    box(f'yol_y{i}', (6, 400, 0.02), (-14 + i * 22, 0, 0.012), ROAD)
random.seed(7)
for gx in range(-3, 4):
    for gy in range(-3, 4):
        cx, cy = -14 + gx * 22 + 11, -9 + gy * 20 + 10
        if gx == 0 and gy == 0:
            continue  # bizim parsel
        wdt, dep, h = random.uniform(8, 12), random.uniform(7, 10), random.uniform(3.5, 7)
        box(f'komsu_{gx}_{gy}', (wdt, dep, h), (cx + random.uniform(-1.5, 1.5), cy + random.uniform(-1, 1), h / 2), CLAY_N, bevel=0.05, segs=1)
        if random.random() < 0.6:
            box(f'komsu_g_{gx}_{gy}', (4.5, 5, 3), (cx - wdt / 2 - 2.4, cy + 1, 1.5), CLAY_N, bevel=0.05, segs=1)

# ---------------- bizim ev ----------------
TH = math.atan2(1.45, 6.9)
box('garaj_zemin', (7.4, 7.6, 0.06), (0, 2.75, 0.03), FLOOR)
box('arka_duvar', (7.6, 0.3, 4.6), (0, 6.1, 2.3), CLAY, bevel=0.02, segs=2)
box('kolon_sol', (0.22, 0.22, 3.1), (-3.55, -0.45, 1.55), CLAY, bevel=0.01, segs=2)
roof = box('cati', (7.6, 6.95, 0.25), (0, 2.85, 3.85), CLAY, bevel=0.02, segs=2, rot=(TH, 0, 0))
house = box('ev', (8.3, 10.5, 6.2), (7.85, 3.75, 3.1), CLAY, bevel=0.03, segs=2)
box('ev_cati_kenar', (8.5, 10.7, 0.25), (7.85, 3.75, 6.3), CLAY, bevel=0.02, segs=2)
# ön cephe pencereleri (sıcak iç ışık)
for i, (x, z, ww, hh) in enumerate([(6.0, 1.5, 2.6, 2.4), (9.6, 1.5, 2.6, 2.4), (6.0, 4.4, 2.6, 1.6), (9.6, 4.4, 2.6, 1.6)]):
    box(f'pencere_{i}', (ww, 0.08, hh), (x, -1.52, z), WARM)
    box(f'pencere_cerceve_{i}', (ww + 0.12, 0.05, hh + 0.12), (x, -1.49, z), GRAY)

# arka duvardaki ekipman (iç yüz y=5.95)
WY = 5.95
inv = box('inverter', (0.46, 0.18, 0.62), (-3.1, WY - 0.09, 1.65), CLAY, bevel=0.03)
inv_led_m = emis_mat('inverter_led', GREEN, 0.0)
inv_led = box('inverter_led', (0.05, 0.01, 0.05), (-3.1, WY - 0.185, 1.82), inv_led_m)
panel_el = box('elektrik_panosu', (0.52, 0.12, 0.72), (-2.25, WY - 0.06, 1.62), GRAY, bevel=0.015)
box('pano_kapak_cizgi', (0.44, 0.005, 0.01), (-2.25, WY - 0.125, 1.62), STEEL)
# boru hattı (çatıdan invertere, oradan panoya ve üniteye)
conduit_pts = [(-3.1, WY - 0.03, 4.2), (-3.1, WY - 0.03, 1.96), ]
curve('boru_dikey', conduit_pts, 0.022, GRAY)
curve('boru_yatay', [(-2.87, WY - 0.03, 1.5), (-2.51, WY - 0.03, 1.5)], 0.018, GRAY)
curve('boru_yatay2', [(-1.99, WY - 0.03, 1.5), (-1.38, WY - 0.03, 1.5)], 0.018, GRAY)

# şarj ünitesi (wallbox)
WBX, WBZ = -1.2, 1.25
wb = link(bpy.data.objects.new('unite', None)); wb.location = (WBX, WY - 0.08, WBZ)
box('unite_govde', (0.32, 0.14, 0.46), (0, 0, 0), CLAY, bevel=0.05, segs=4, parent=wb)
box('unite_on', (0.26, 0.01, 0.36), (0, -0.07, 0.01), DARKGLASS, bevel=0.0, parent=wb)
wb_led_m = emis_mat('unite_led', GREEN, 3.0)
box('unite_led', (0.012, 0.012, 0.2), (0, -0.077, 0.03), wb_led_m, parent=wb)
cyl('unite_soket', 0.035, 0.05, (0, -0.02, -0.25), CABLE, rot=(0, 0, 0), parent=wb)
ghost = box('hayalet', (0.36, 0.02, 0.5), (WBX, WY - 0.02, WBZ), G_GHOST)
gw = ghost.modifiers.new('tel', 'WIREFRAME'); gw.thickness = 0.012

# ölçü çizgileri (mimari ölçülendirme)
dim = []
def dim_line(name, a, b, tick_axis):
    o = curve(name, [a, b], 0.006, G_LINE)
    t = []
    for i, p in enumerate((a, b)):
        sz = (0.004, 0.004, 0.12) if tick_axis == 'z' else (0.12, 0.004, 0.004)
        t.append(box(f'{name}_tik{i}', sz, p, G_LINE))
    return o, t
d1, d1t = dim_line('olcu_yatay', (-2.25, WY - 0.01, 2.2), (WBX, WY - 0.01, 2.2), 'z')
d2, d2t = dim_line('olcu_dikey', (WBX + 0.38, WY - 0.01, 0.03), (WBX + 0.38, WY - 0.01, WBZ), 'x')
e1 = curve('uzatma1', [(-2.25, WY - 0.01, 2.0), (-2.25, WY - 0.01, 2.3)], 0.003, G_SOFT)
e2 = curve('uzatma2', [(WBX, WY - 0.01, 1.52), (WBX, WY - 0.01, 2.3)], 0.003, G_SOFT)

# ---------------- güneş panelleri ----------------
rf = link(bpy.data.objects.new('cati_cerceve', None))
rf.location = (0, 2.85, 3.85); rf.rotation_euler = (TH, 0, 0)
panels = []
k = 0
for r, ly in enumerate((-1.95, -0.1, 1.75)):
    for c, lx in enumerate((-2.8, -1.68, -0.56, 0.56, 1.68, 2.8)):
        p = link(bpy.data.objects.new(f'panel_{r}_{c}', None)); p.parent = rf
        box(f'panel_cam_{r}_{c}', (1.06, 1.72, 0.035), (0, 0, 0.02), PANELM, parent=p)
        box(f'panel_cerceve_{r}_{c}', (1.10, 1.76, 0.04), (0, 0, 0.0), STEEL, parent=p)
        p['ly'] = ly; p['lx'] = lx
        panels.append(p); k += 1
# ray (montaj)
for lx in (-2.24, 2.24):
    box(f'ray_{lx}', (0.05, 6.0, 0.06), (lx, -0.1, 0.15), STEEL, parent=rf)

# ---------------- araç (markasız) ----------------
car = link(bpy.data.objects.new('arac', None))
prof = [(2.32, 0.30), (2.37, 0.52), (2.30, 0.72), (2.05, 0.83), (1.20, 0.93), (0.78, 0.99), (0.12, 1.42),
        (-0.60, 1.51), (-1.35, 1.47), (-1.95, 1.24), (-2.30, 1.01), (-2.37, 0.80), (-2.37, 0.45), (-2.25, 0.29)]
HW = 0.93
bm = bmesh.new()
vs = [bm.verts.new((-HW, y, z)) for y, z in prof]
f = bm.faces.new(vs)
ex = bmesh.ops.extrude_face_region(bm, geom=[f])
for v in ex['geom']:
    if isinstance(v, bmesh.types.BMVert):
        v.co.x += 2 * HW
for v in bm.verts:
    if v.co.z > 0.97:
        v.co.x *= 0.78
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('govde'); bm.to_mesh(me); bm.free()
body = link(bpy.data.objects.new('govde', me)); body.parent = car
# kemerler
for i, wy in enumerate((1.42, -1.42)):
    cut = cyl(f'kesici{i}', 0.44, 3.0, (0, wy, 0.36), rot=(0, math.radians(90), 0))
    cut.hide_render = True; cut.hide_viewport = True
    bo = body.modifiers.new(f'kemer{i}', 'BOOLEAN'); bo.object = cut; bo.operation = 'DIFFERENCE'; bo.solver = 'EXACT'
bv = body.modifiers.new('bev', 'BEVEL'); bv.width = 0.07; bv.segments = 4; bv.limit_method = 'ANGLE'
bv.angle_limit = math.radians(25)
for p in me.polygons: p.use_smooth = True
body.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True

# gövde malzemesi: boya (alt) + koyu cam (üst) + röntgen (saydamlık)
BODY = bpy.data.materials.new('govde_boya'); BODY.use_nodes = True
nt = BODY.node_tree; nt.nodes.clear()
out = nt.nodes.new('ShaderNodeOutputMaterial')
paint = nt.nodes.new('ShaderNodeBsdfPrincipled')
paint.inputs['Base Color'].default_value = (0.86, 0.87, 0.89, 1)
paint.inputs['Roughness'].default_value = 0.3
paint.inputs['Metallic'].default_value = 0.15
paint.inputs['Coat Weight'].default_value = 1.0
glass = nt.nodes.new('ShaderNodeBsdfPrincipled')
glass.inputs['Base Color'].default_value = (0.006, 0.007, 0.009, 1)
glass.inputs['Roughness'].default_value = 0.04
glass.inputs['Coat Weight'].default_value = 1.0
tc = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
cmp = nt.nodes.new('ShaderNodeMath'); cmp.operation = 'GREATER_THAN'; cmp.inputs[1].default_value = 0.985
nt.links.new(tc.outputs['Object'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], cmp.inputs[0])
# B direği: camda dikey boya şeridi
by = nt.nodes.new('ShaderNodeMath'); by.operation = 'ADD'; by.inputs[1].default_value = 0.12
nt.links.new(sep.outputs['Y'], by.inputs[0])
ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; nt.links.new(by.outputs[0], ab.inputs[0])
pil = nt.nodes.new('ShaderNodeMath'); pil.operation = 'GREATER_THAN'; pil.inputs[1].default_value = 0.065
nt.links.new(ab.outputs[0], pil.inputs[0])
gm = nt.nodes.new('ShaderNodeMath'); gm.operation = 'MULTIPLY'
nt.links.new(cmp.outputs[0], gm.inputs[0]); nt.links.new(pil.outputs[0], gm.inputs[1])
# alt eşik: koyu plastik kaplama
low = nt.nodes.new('ShaderNodeMath'); low.operation = 'LESS_THAN'; low.inputs[1].default_value = 0.43
nt.links.new(sep.outputs['Z'], low.inputs[0])
pcol = nt.nodes.new('ShaderNodeMix'); pcol.data_type = 'RGBA'
pcol.inputs['A'].default_value = (0.86, 0.87, 0.89, 1); pcol.inputs['B'].default_value = (0.03, 0.03, 0.035, 1)
nt.links.new(low.outputs[0], pcol.inputs['Factor'])
nt.links.new(pcol.outputs['Result'], paint.inputs['Base Color'])
mixg = nt.nodes.new('ShaderNodeMixShader')
nt.links.new(gm.outputs[0], mixg.inputs[0]); nt.links.new(paint.outputs[0], mixg.inputs[1]); nt.links.new(glass.outputs[0], mixg.inputs[2])
# röntgen: kenarlar yeşil parlar, yüzeyler saydam
tr = nt.nodes.new('ShaderNodeBsdfTransparent')
lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.25
em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = GREEN; em.inputs['Strength'].default_value = 1.4
xr_mix = nt.nodes.new('ShaderNodeMixShader')
nt.links.new(lw.outputs['Facing'], xr_mix.inputs[0]); nt.links.new(tr.outputs[0], xr_mix.inputs[1]); nt.links.new(em.outputs[0], xr_mix.inputs[2])
xray = nt.nodes.new('ShaderNodeValue'); xray.name = 'xray'; xray.outputs[0].default_value = 0.0
final = nt.nodes.new('ShaderNodeMixShader')
nt.links.new(xray.outputs[0], final.inputs[0]); nt.links.new(mixg.outputs[0], final.inputs[1]); nt.links.new(xr_mix.outputs[0], final.inputs[2])
nt.links.new(final.outputs[0], out.inputs[0])
me.materials.append(BODY)

def key_xray(f, v):
    xray.outputs[0].default_value = v
    xray.outputs[0].keyframe_insert('default_value', frame=f)

wheels = []
for i, (wx, wy) in enumerate([(-0.82, 1.42), (0.82, 1.42), (-0.82, -1.42), (0.82, -1.42)]):
    hub = link(bpy.data.objects.new(f'teker{i}', None)); hub.parent = car; hub.location = (wx, wy, 0.36)
    cyl(f'lastik{i}', 0.36, 0.25, (0, 0, 0), RUBBER, rot=(0, math.radians(90), 0), parent=hub, bevel=0.06)
    side = 1 if wx > 0 else -1
    cyl(f'jant{i}', 0.25, 0.02, (side * 0.125, 0, 0), RIM, rot=(0, math.radians(90), 0), parent=hub)
    for s in range(5):
        a = s * 2 * math.pi / 5
        sp = box(f'kol{i}_{s}', (0.03, 0.04, 0.2), (side * 0.137, 0, 0), STEEL, parent=hub)
        sp.rotation_euler = (a, 0, 0)
        sp.location = (side * 0.137, -math.sin(a) * 0.1, math.cos(a) * 0.1)
    wheels.append(hub)
box('far', (1.45, 0.03, 0.03), (0, 2.335, 0.68), WHITE_L, parent=car)
box('stop', (1.55, 0.03, 0.035), (0, -2.37, 0.9), RED_L, parent=car)
port_m = emis_mat('soket_led', GREEN, 0.0)
box('soket', (0.02, 0.12, 0.12), (-HW - 0.005, 1.62, 0.84), CABLE, parent=car)
port_led = box('soket_led', (0.015, 0.13, 0.13), (-HW - 0.002, 1.62, 0.84), port_m, parent=car)
gwm = port_led.modifiers.new('tel', 'WIREFRAME'); gwm.thickness = 0.01

# batarya hücreleri
CELL = bpy.data.materials.new('hucre'); CELL.use_nodes = True
nt2 = CELL.node_tree; nt2.nodes.clear()
o2 = nt2.nodes.new('ShaderNodeOutputMaterial')
at = nt2.nodes.new('ShaderNodeAttribute'); at.attribute_type = 'OBJECT'; at.attribute_name = 'idx'
fillv = nt2.nodes.new('ShaderNodeValue'); fillv.name = 'fill'; fillv.outputs[0].default_value = 0.0
lt = nt2.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'
nt2.links.new(at.outputs['Fac'], lt.inputs[0]); nt2.links.new(fillv.outputs[0], lt.inputs[1])
mul = nt2.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY_ADD'
mul.inputs[1].default_value = 7.0
nt2.links.new(lt.outputs[0], mul.inputs[0])
cbase = nt2.nodes.new('ShaderNodeValue'); cbase.name = 'cbase'; cbase.outputs[0].default_value = 0.0
nt2.links.new(cbase.outputs[0], mul.inputs[2])
e2n = nt2.nodes.new('ShaderNodeEmission'); e2n.inputs['Color'].default_value = GREEN
nt2.links.new(mul.outputs[0], e2n.inputs['Strength'])
nt2.links.new(e2n.outputs[0], o2.inputs[0])
cells = []
for r in range(8):
    for c in range(4):
        ce = box(f'hucre_{r}_{c}', (0.34, 0.21, 0.07), (-0.6 + c * 0.4, -0.84 + r * 0.24, 0.4), CELL, parent=car)
        ce['idx'] = (r + 0.5) / 8.0
        cells.append(ce)
def key_xray(f, v):
    xray.outputs[0].default_value = v
    xray.outputs[0].keyframe_insert('default_value', frame=f)
    cbase.outputs[0].default_value = 0.7 * v / 0.85
    cbase.outputs[0].keyframe_insert('default_value', frame=f)
def key_fill(f, v):
    fillv.outputs[0].default_value = v
    fillv.outputs[0].keyframe_insert('default_value', frame=f)

# ---------------- kablo ve enerji hattı ----------------
CY = 3.0; CX = 0.6
port_w = (CX - HW - 0.01, CY + 1.62, 0.84)
cable_pts = [(WBX, WY - 0.08, WBZ - 0.27), (WBX - 0.05, WY - 0.35, 0.25), (-0.95, 5.0, 0.08), (-0.55, 4.75, 0.35), (port_w[0] - 0.12, port_w[1], port_w[2]), port_w]
cable = curve('kablo', cable_pts, 0.018, CABLE, kind='BEZIER', res=16)
cable.data.bevel_factor_mapping_end = 'SPLINE'
flow_pts = [(-0.4, 5.2, 4.45), (-3.1, 5.2, 4.45), (-3.1, WY - 0.03, 4.0), (-3.1, WY - 0.03, 1.96), (-3.1, WY - 0.2, 1.65),
            (-2.25, WY - 0.2, 1.5), (WBX, WY - 0.2, 1.5), (WBX, WY - 0.2, WBZ - 0.27), (WBX - 0.05, WY - 0.38, 0.27),
            (-0.95, 5.0, 0.12), (-0.55, 4.75, 0.37), port_w]
flow = curve('enerji_yolu', flow_pts, 0.0, G_SOFT, kind='BEZIER', res=24)
flow.hide_render = True
pulses = []
for i in range(10):
    pu = cyl(f'darbe{i}', 0.035, 0.01, (0, 0, 0), G_LINE, verts=12)
    sm = bpy.data.meshes.new(f'darbe{i}')
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.04); bm.to_mesh(sm); bm.free()
    pu.data = sm; sm.materials.append(G_LINE)
    c = pu.constraints.new('FOLLOW_PATH'); c.target = flow; c.use_fixed_location = True
    pulses.append((pu, c))

# ---------------- S1: keşif ----------------
pin = link(bpy.data.objects.new('isaret', None)); pin.location = (2.0, 3.0, 9.5)
cone = cyl('isaret_koni', 0.6, 1.6, (0, 0, -0.8), G_LINE, verts=32, parent=pin)
cone.data = bpy.data.meshes.new('kon')
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=0.0, radius2=0.75, depth=1.8); bm.to_mesh(cone.data); bm.free()
cone.data.materials.append(G_LINE)
sph = bpy.data.meshes.new('isaret_top'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=0.95); bm.to_mesh(sph); bm.free()
sp_o = link(bpy.data.objects.new('isaret_top', sph)); sp_o.parent = pin; sp_o.location = (0, 0, 0.55); sph.materials.append(G_LINE)
for p in sph.polygons: p.use_smooth = True
keyv(pin, 'location', 8, (2.0, 3.0, 40)); keyv(pin, 'location', 30, (2.0, 3.0, 9.5))
show(pin, 8, 76)
rings = []
for i in range(3):
    tm = bpy.data.meshes.new(f'halka{i}'); bm = bmesh.new()
    bmesh.ops.create_circle(bm, cap_ends=False, segments=96, radius=1.0); bm.to_mesh(tm); bm.free()
    ro = link(bpy.data.objects.new(f'halka{i}', tm)); ro.location = (2.0, 3.0, 0.05)
    wf = ro.modifiers.new('tel', 'SKIN') if False else None
    cu = bpy.data.curves.new(f'halka_c{i}', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.12; cu.bevel_resolution = 2
    spl = cu.splines.new('NURBS'); n = 48; spl.points.add(n - 1)
    for j in range(n):
        a = j / n * 2 * math.pi; spl.points[j].co = (math.cos(a) * 9, math.sin(a) * 9, 0, 1)
    spl.use_cyclic_u = True; spl.order_u = 4
    bpy.data.objects.remove(ro)
    ro = link(bpy.data.objects.new(f'halka{i}', cu)); ro.location = (2.0, 3.0, 0.06)
    rm = emis_mat(f'halka_m{i}', GREEN, 6.0); cu.materials.append(rm)
    f0 = 22 + i * 12
    def k(ro=ro, f0=f0):
        ro.scale = (0, 0, 0); ro.keyframe_insert('scale', frame=1); ro.keyframe_insert('scale', frame=f0 - 1)
    const_keys(k)
    def k2(ro=ro, f0=f0):
        ro.scale = (0.15, 0.15, 1); ro.keyframe_insert('scale', frame=f0)
        ro.scale = (1.6, 1.6, 1); ro.keyframe_insert('scale', frame=f0 + 27)
    linear_keys(k2)
    def k3(ro=ro, f0=f0):
        ro.scale = (0, 0, 0); ro.keyframe_insert('scale', frame=f0 + 28)
    const_keys(k3)
    en = rm.node_tree.nodes[rm['strength_node']]
    en.inputs['Strength'].default_value = 8; en.inputs['Strength'].keyframe_insert('default_value', frame=f0)
    en.inputs['Strength'].default_value = 0; en.inputs['Strength'].keyframe_insert('default_value', frame=f0 + 27)

cam1, t1 = track_cam('kam1', 32)
keyv(cam1, 'location', 1, (1.0, -12.0, 95)); keyv(t1, 'location', 1, (2.0, 2.0, 0))
keyv(cam1, 'location', 75, (-16.0, -26.0, 17)); keyv(t1, 'location', 75, (1.0, 3.0, 2.5))

# ---------------- S2: araç girer + tarama ----------------
cam2, t2 = track_cam('kam2', 30)
keyv(cam2, 'location', 76, (-6.6, 0.4, 1.3)); keyv(t2, 'location', 76, (0.4, 0.9, 0.8))
keyv(cam2, 'location', 165, (-5.7, 1.8, 1.45)); keyv(t2, 'location', 165, (0.6, 2.9, 0.8))
keyv(car, 'location', 1, (CX, -7.5, 0)); keyv(car, 'location', 76, (CX, -7.5, 0)); keyv(car, 'location', 122, (CX, CY, 0))
show(car, 76)
for hub in wheels:
    keyv(hub, 'rotation_euler', 76, (0, 0, 0))
    keyv(hub, 'rotation_euler', 122, (-(CY + 7.5) / 0.36, 0, 0))
scan = box('tarama', (2.6, 0.01, 1.9), (CX, CY + 2.6, 0.95), G_SCAN)
scan_edge = box('tarama_kenar', (2.6, 0.02, 0.02), (0, 0, 0.95), G_LINE, parent=scan)
scan_edge.location = (0, 0, 0)
scan_e2 = box('tarama_kenar2', (0.02, 0.02, 1.9), (1.3, 0, 0), G_LINE, parent=scan)
scan_e3 = box('tarama_kenar3', (0.02, 0.02, 1.9), (-1.3, 0, 0), G_LINE, parent=scan)
show(scan, 128, 163)
keyv(scan, 'location', 128, (CX, CY + 2.7, 0.95)); keyv(scan, 'location', 160, (CX, CY - 2.7, 0.95))
key_xray(1, 0.0); key_xray(130, 0.0); key_xray(146, 0.85); key_xray(165, 0.85);
const_keys(lambda: (key_xray(166, 0.0)))
key_fill(1, 0.0)

# ---------------- S3: ölçü + ünite ----------------
cam3, t3 = track_cam('kam3', 30)
keyv(cam3, 'location', 166, (-3.3, 1.7, 1.75)); keyv(t3, 'location', 166, (-1.85, 6.0, 1.35))
keyv(cam3, 'location', 270, (-2.95, 2.6, 1.65)); keyv(t3, 'location', 270, (-1.75, 6.0, 1.3))
for o in (d1, d2):
    o.data.bevel_factor_end = 0.0
d1.data.keyframe_insert('bevel_factor_end', frame=172); d1.data.bevel_factor_end = 1.0; d1.data.keyframe_insert('bevel_factor_end', frame=192)
d2.data.bevel_factor_end = 0.0; d2.data.keyframe_insert('bevel_factor_end', frame=190); d2.data.bevel_factor_end = 1.0; d2.data.keyframe_insert('bevel_factor_end', frame=210)
for o, fon in ((d1, 172), (d2, 190), (e1, 170), (e2, 170)):
    show(o, fon, 361)
show(d1t[0], 172, 361); show(d1t[1], 192, 361); show(d2t[0], 190, 361); show(d2t[1], 210, 361)
show(ghost, 206, 242)
keyv(wb, 'location', 1, (WBX, WY - 1.2, WBZ))
show(wb, 222)
keyv(wb, 'location', 222, (WBX, WY - 1.0, WBZ)); keyv(wb, 'location', 244, (WBX, WY - 0.08, WBZ))
# ünite ledi: yerleşince yanar
wl = wb_led_m.node_tree.nodes[wb_led_m['strength_node']]
for f, v in ((1, 0.0), (244, 0.0), (250, 5.0)):
    wl.inputs['Strength'].default_value = v; wl.inputs['Strength'].keyframe_insert('default_value', frame=f)

# ---------------- S4: paneller ----------------
cam4, t4 = track_cam('kam4', 32)
keyv(cam4, 'location', 271, (-12.5, -8.5, 10.5)); keyv(t4, 'location', 271, (0.5, 2.8, 3.4))
keyv(cam4, 'location', 360, (-9.0, -10.5, 9.0)); keyv(t4, 'location', 360, (0.8, 2.8, 3.6))
order = sorted(range(len(panels)), key=lambda i: (panels[i]['ly'], panels[i]['lx']))
for n_, i in enumerate(order):
    p = panels[i]; f0 = 276 + n_ * 3
    show(p, f0)
    keyv(p, 'location', 1, (p['lx'], p['ly'], 2.2))
    keyv(p, 'location', f0, (p['lx'], p['ly'], 2.2)); keyv(p, 'location', f0 + 14, (p['lx'], p['ly'], 0.2))

# ---------------- S5: enerji akışı + şarj ----------------
cam5, t5 = track_cam('kam5', 30)
keyv(cam5, 'location', 361, (-10.0, -6.5, 8.5)); keyv(t5, 'location', 361, (-0.6, 3.2, 3.6))
keyv(cam5, 'location', 398, (-5.6, -0.4, 2.15)); keyv(t5, 'location', 398, (-1.3, 4.8, 1.2))
keyv(cam5, 'location', 450, (-5.2, 0.4, 2.0)); keyv(t5, 'location', 450, (-1.2, 4.9, 1.15))
cable.data.bevel_factor_end = 0.0; cable.data.keyframe_insert('bevel_factor_end', frame=1)
cable.data.keyframe_insert('bevel_factor_end', frame=366)
cable.data.bevel_factor_end = 1.0; cable.data.keyframe_insert('bevel_factor_end', frame=388)
pl = port_m.node_tree.nodes[port_m['strength_node']]
for f, v in ((1, 0.0), (386, 0.0), (390, 6.0)):
    pl.inputs['Strength'].default_value = v; pl.inputs['Strength'].keyframe_insert('default_value', frame=f)
il = inv_led_m.node_tree.nodes[inv_led_m['strength_node']]
for f, v in ((1, 0.0), (364, 0.0), (368, 8.0)):
    il.inputs['Strength'].default_value = v; il.inputs['Strength'].keyframe_insert('default_value', frame=f)
# paneller hafifçe yeşil parlar (enerji üretimi)
pg = PANELM.node_tree.nodes['Principled BSDF']
pg.inputs['Emission Color'].default_value = GREEN
for f, v in ((1, 0.0), (362, 0.0), (372, 0.35), (450, 0.35), (470, 0.15)):
    pg.inputs['Emission Strength'].default_value = v; pg.inputs['Emission Strength'].keyframe_insert('default_value', frame=f)
for i, (pu, c) in enumerate(pulses):
    st = 366 + i * 8
    def kk(pu=pu, c=c, st=st):
        c.offset_factor = 0.0; c.keyframe_insert('offset_factor', frame=st)
        c.offset_factor = 1.0; c.keyframe_insert('offset_factor', frame=st + 70)
    linear_keys(kk)
    show(pu, st, min(st + 70, 509))
    # döngü: ikinci tur
    st2 = st + 72
    if st2 + 10 < 505:
        def kk2(c=c, st2=st2):
            c.offset_factor = 0.0; c.keyframe_insert('offset_factor', frame=st2)
            c.offset_factor = 1.0; c.keyframe_insert('offset_factor', frame=st2 + 70)
        const_keys(lambda c=c, st=st: (setattr(c, 'offset_factor', 1.0), c.keyframe_insert('offset_factor', frame=st + 71)))
        linear_keys(kk2)
key_xray(392, 0.0); key_xray(404, 0.8); key_xray(470, 0.8); key_xray(492, 0.0)
key_fill(400, 0.0); key_fill(470, 1.0)

# ---------------- S6: kapanış ----------------
cam6, t6 = track_cam('kam6', 32)
keyv(cam6, 'location', 451, (-8.5, -9.0, 3.6)); keyv(t6, 'location', 451, (1.0, 3.0, 1.8))
keyv(cam6, 'location', 510, (-13.5, -15.0, 6.2)); keyv(t6, 'location', 510, (2.0, 3.0, 2.4))

for f, cam in ((1, cam1), (76, cam2), (166, cam3), (271, cam4), (361, cam5), (451, cam6)):
    m = S.timeline_markers.new(cam.name, frame=f); m.camera = cam
S.camera = cam1

# ---------------- render ayarları ----------------
r = S.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y, r.resolution_percentage = 1280, 720, 100
S.cycles.device = 'CPU'
S.cycles.samples = 6
S.cycles.adaptive_threshold = 0.06
S.cycles.use_denoising = True
S.cycles.max_bounces = 3; S.cycles.diffuse_bounces = 1; S.cycles.glossy_bounces = 1
S.cycles.transmission_bounces = 2; S.cycles.transparent_max_bounces = 6
S.cycles.denoising_prefilter = 'ACCURATE'
S.cycles.caustics_reflective = False; S.cycles.caustics_refractive = False
S.cycles.blur_glossy = 1.0
r.use_persistent_data = True
S.view_settings.view_transform = 'AgX'
try:
    S.view_settings.look = 'AgX - Medium High Contrast'
except Exception as ex:
    print('look', ex)
S.view_settings.exposure = 0.0
r.image_settings.file_format = 'JPEG'
r.image_settings.quality = 95

bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1] if sys.argv[-1].endswith('.blend') else '/home/claude/video/sahne.blend')
print('KAYDEDILDI')
