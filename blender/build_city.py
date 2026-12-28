"""Génère la ville du CV : une tour par rôle, regroupée par employeur.
Usage : blender --background --python build_city.py   (ou python build_city.py avec le module bpy)
Sorties : city.blend (à ouvrir et modifier) et city.glb (ce que le site charge).

Convention que le site attend :
- un objet par rôle, nommé <employeur>_<index>  (ex. upgrade_0 = rôle le plus récent chez Upgrade)
- origine de l'objet au centre de sa base, 1 unité Blender = 1 unité dans le site
- les tours d'un employeur forment une rangée derrière sa case, du rôle le plus récent (à gauche) au plus ancien
- la collection « reperes » montre l'emplacement des cases ; elle n'est pas exportée
- matériaux nommés wall, roof, trim, window, accent (le site les remplace par des aplats)
"""
import bpy, bmesh, math, random, os

OUT = os.path.dirname(os.path.abspath(__file__))  # city.glb est à copier ensuite dans ../public/
PW, PH, GAP, ROW_GAP = 5.0, 3.2, 0.6, 1.9   # mêmes valeurs que src/theme.js

# clé, années par rôle (du plus récent au plus ancien), rôle actuel ?
EMPLOYERS = [
    ("profil", [0.6, 0.6], False),
    ("upgrade", [0.8, 4, 2], True),
    ("elementai", [1], False),
    ("appdirect", [0.4, 1, 0.4, 2, 1], False),
    ("morganstanley", [5], False),
    ("formation", [3], False),
]
MATS = {  # nom : (couleur, émission)
    "wall": ((0.012, 0.012, 0.014, 1), 0.0),
    "roof": ((0.045, 0.045, 0.05, 1), 0.0),
    "trim": ((0.80, 0.79, 0.74, 1), 0.6),
    "window": ((0.80, 0.79, 0.74, 1), 2.0),
    "accent": ((0.89, 0.64, 0.01, 1), 2.5),
}
ORDER = list(MATS)

def sub_layout(n):
    cols = min(n, 3); rows = math.ceil(n / cols); pad, gap = 0.28, 0.16
    w = (PW - 2 * pad - (cols - 1) * gap) / cols
    h = (PH - 2 * pad - (rows - 1) * gap) / rows
    return [(w, h, -PW / 2 + pad + w / 2 + (i % cols) * (w + gap), -PH / 2 + pad + h / 2 + (i // cols) * (h + gap)) for i in range(n)]

def box(bm, cx, cy, z0, sx, sy, sz, mat):
    r = bmesh.ops.create_cube(bm, size=1.0)
    for v in r["verts"]:
        v.co.x = v.co.x * sx + cx; v.co.y = v.co.y * sy + cy; v.co.z = (v.co.z + 0.5) * sz + z0
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = ORDER.index(mat)

def tier(bm, rnd, w, d, z0, h, lit_mat, lit=0.6):
    """Un volume avec parapet clair et fenêtres allumées au hasard."""
    box(bm, 0, 0, z0, w, d, h, "wall")
    box(bm, 0, 0, z0 + h, w, d, 0.02, "roof")
    t = 0.035                                   # parapet : le trait d'encre du toit
    for (cx, cy, sx, sy) in [(0, d / 2, w + t, t), (0, -d / 2, w + t, t), (w / 2, 0, t, d + t), (-w / 2, 0, t, d + t)]:
        box(bm, cx, cy, z0 + h - 0.02, sx, sy, 0.07, "trim")
    floors = max(1, int((h - 0.25) / 0.34))
    for (length, axis, sign) in [(w, "x", 1), (w, "x", -1), (d, "y", 1), (d, "y", -1)]:
        cols = max(1, int((length - 0.12) / 0.24))
        for fl in range(floors):
            for c in range(cols):
                if rnd.random() > lit: continue
                u = -length / 2 + (c + 0.5) * length / cols
                z = z0 + 0.18 + fl * 0.34
                if axis == "x": box(bm, u, sign * d / 2, z, length / cols * 0.5, 0.02, 0.17, lit_mat)
                else: box(bm, sign * w / 2, u, z, 0.02, length / cols * 0.5, 0.17, lit_mat)

def tower(name, w, d, h, style, now, seed):
    rnd = random.Random(seed)
    bm = bmesh.new()
    lit = "accent" if now else "window"
    if style == "setback":                      # gradins, façon gratte-ciel années 30
        h1 = h * 0.62; tier(bm, rnd, w, d, 0, h1, lit); tier(bm, rnd, w * 0.68, d * 0.68, h1, h - h1, lit)
        top = h
    elif style == "spire":                      # trois gradins et une flèche
        h1, h2 = h * 0.5, h * 0.3
        tier(bm, rnd, w, d, 0, h1, lit); tier(bm, rnd, w * 0.7, d * 0.7, h1, h2, lit); tier(bm, rnd, w * 0.4, d * 0.4, h1 + h2, h - h1 - h2, lit)
        box(bm, 0, 0, h, 0.035, 0.035, h * 0.3, "trim"); top = h
    else:                                       # barre simple
        tier(bm, rnd, w, d, 0, h, lit); top = h
    if style == "tank":                         # château d'eau sur le toit
        r = min(w, d) * 0.22
        for (lx, ly) in [(-r * .7, -r * .7), (r * .7, -r * .7), (-r * .7, r * .7), (r * .7, r * .7)]:
            box(bm, w * 0.15 + lx, ly, top, 0.025, 0.025, 0.22, "trim")
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=r, radius2=r, depth=0.3)
        for v in g["verts"]: v.co.x += w * 0.15; v.co.z += top + 0.22 + 0.15
        for f in {f for v in g["verts"] for f in v.link_faces}: f.material_index = ORDER.index("roof")
    if style == "antenna" or now:               # antenne ; enseigne jaune pour le rôle actuel
        box(bm, -w * 0.25, d * 0.2, top, 0.03, 0.03, 0.55, "trim")
    if now:
        box(bm, 0, -d / 2 + 0.03, top + 0.12, w * 0.8, 0.03, 0.22, "accent")
        for lx in (-w * 0.3, w * 0.3): box(bm, lx, -d / 2 + 0.03, top, 0.025, 0.025, 0.12, "trim")
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in ORDER: me.materials.append(bpy.data.materials[m])
    return bpy.data.objects.new(name, me)

bpy.ops.wm.read_factory_settings(use_empty=True)
for n, (col, emit) in MATS.items():
    m = bpy.data.materials.new(n); m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = col; b.inputs["Roughness"].default_value = 0.9
    b.inputs["Emission Color"].default_value = col; b.inputs["Emission Strength"].default_value = emit

STYLES = ["setback", "tank", "spire", "antenna", "slab"]
cols, k = 3, 0
guides = bpy.data.collections.new("reperes"); bpy.context.scene.collection.children.link(guides)
towers = []
for i, (key, years, now) in enumerate(EMPLOYERS):
    coll = bpy.data.collections.new(key); bpy.context.scene.collection.children.link(coll)
    # Centre de la case, comme dans src/layout.js (disposition ordinateur : 3 colonnes, 2 rangées)
    ex = ((i % cols) - (cols - 1) / 2) * (PW + GAP)
    ez = ((i // cols) - 0.5) * (PH + ROW_GAP) + ROW_GAP / 2
    # Repère : le contour de la case, pour voir où elle se trouve par rapport aux tours
    me = bpy.data.meshes.new("case_" + key)
    me.from_pydata([(-PW / 2, -PH / 2, 0), (PW / 2, -PH / 2, 0), (PW / 2, PH / 2, 0), (-PW / 2, PH / 2, 0)], [(0, 1), (1, 2), (2, 3), (3, 0)], [])
    g = bpy.data.objects.new("case_" + key, me); g.location = (ex, -ez, 0); g.hide_render = True; guides.objects.link(g)
    n = len(years)
    for j, (cw, ch, dx, dz) in enumerate(sub_layout(n)):
        w, d, h = min(cw * 0.62, 1.5), min(ch * 0.62, 1.5), 0.9 + years[j] * 0.8
        style = "spire" if h > 4 else STYLES[k % len(STYLES)]
        ob = tower(f"{key}_{j}", w, d, h, style, now and j == 0, seed=100 + k)
        tx = ex + (j - (n - 1) / 2) * (PW / n)          # rangée derrière la case, comme towerSlot() dans src/layout.js
        tz = ez - PH / 2 - 0.2 - d / 2
        ob.location = (tx, -tz, 0)                       # Y Blender = -Z du site
        coll.objects.link(ob); towers.append(ob); k += 1

# De quoi regarder la scène dans Blender (non exporté)
w = bpy.data.worlds.new("Nuit"); bpy.context.scene.world = w
w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.002, 0.002, 0.004, 1)
cam = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera")); bpy.context.scene.collection.objects.link(cam)
cam.location = (0, -19, 17); cam.rotation_euler = (math.radians(50), 0, 0); bpy.context.scene.camera = cam
sun = bpy.data.objects.new("Lune", bpy.data.lights.new("Lune", "SUN")); bpy.context.scene.collection.objects.link(sun)
sun.rotation_euler = (math.radians(55), 0, math.radians(30)); sun.data.energy = 1.5

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "city.blend"))
# Seules les tours sont exportées (pas les repères).
bpy.ops.object.select_all(action="DESELECT")
for ob in towers: ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "city.glb"), export_format="GLB", export_apply=True, export_cameras=False, export_lights=False, use_selection=True)
print("OK", len(towers), "tours")
