"""Blind cube: 2 x 2 x 3 m cube with venetian blinds on all four sides, on a black stage.

Usage (headless):
  blender -b -P blind_cube.py -- --slat 50 --light inside --tilt -35 --raise 0 --out renders/x.png
Options: see parse_args(). Per-face override: --faces "front:tilt=0,raise=0.5;right:tilt=-80"
Tilt: degrees, negative = outer edge down (light from inside goes to the floor), +-82 = closed.
Raise: 0 = fully down, 1 = fully up.
"""
import bpy, math, sys, argparse
from mathutils import Matrix, Vector

# ---------- parameters ----------
def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--slat", type=float, default=50)          # slat width, mm
    ap.add_argument("--light", default="inside")              # top|inside|back|side|front|floor, joined by +
    ap.add_argument("--tilt", type=float, default=-35)
    ap.add_argument("--raise", dest="raise_", type=float, default=0.0)
    ap.add_argument("--faces", default="")
    ap.add_argument("--finish", default="white")              # white|black|chrome|wood
    ap.add_argument("--camera", default="audience")           # audience|close|wide
    ap.add_argument("--res", default="1920x1080")
    ap.add_argument("--samples", type=int, default=256)
    ap.add_argument("--haze", type=float, default=0.03)       # scattering density per metre
    ap.add_argument("--exposure", type=float, default=0.0)
    ap.add_argument("--out", default="")
    ap.add_argument("--blend", default="")
    ap.add_argument("--anim", default="")                     # output folder for the animation frames
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--seconds", type=float, default=12)
    return ap.parse_args(argv)

A = parse_args()
CUBE_W, CUBE_H = 2.0, 3.0
POST = 0.06                      # corner posts and frame, 60 x 60 mm
HEAD_Z = 2.85                    # underside of the head box
BOTTOM_Z = 0.065                 # bottom rail rests here when fully down
PLANE_D = CUBE_W / 2 - POST / 2  # distance from centre to the blind plane
BLIND_W = CUBE_W - 2 * POST - 0.01
S = A.slat / 1000.0
PITCH = 0.85 * S
STACK = 0.0005 + 0.04 * S        # height of one slat in the raised stack
RAIL_H = 0.016
N = int((HEAD_Z - 0.01 - BOTTOM_Z - RAIL_H) / PITCH)
FACES = {"front": (0, -1), "right": (1, 0), "back": (0, 1), "left": (-1, 0)}

# ---------- scene reset ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.unit_settings.system = "METRIC"

def mat(name, base, rough, metal=0.0, coat=0.0, sheen=0.0, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*base, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    for key, v in (("Coat Weight", coat), ("Sheen Weight", sheen), ("Specular IOR Level", spec)):
        if key in b.inputs:
            b.inputs[key].default_value = v
    return m

FINISH = {
    "white": dict(base=(0.80, 0.80, 0.78), rough=0.32, coat=0.15),
    "black": dict(base=(0.02, 0.02, 0.022), rough=0.38, coat=0.1),
    "chrome": dict(base=(0.95, 0.95, 0.95), rough=0.06, metal=1.0),
    "wood": dict(base=(0.42, 0.24, 0.12), rough=0.55, coat=0.2),
}
M_SLAT = mat("slat", **FINISH[A.finish])
M_FRAME = mat("frame_black_anodised", (0.018, 0.018, 0.02), 0.35, metal=1.0)
M_CORD = mat("cord", (0.75, 0.74, 0.70) if A.finish != "black" else (0.03, 0.03, 0.03), 0.8, sheen=0.5)
M_DRAPE = mat("velour", (0.008, 0.008, 0.009), 1.0, sheen=1.0, spec=0.1)

def floor_material():
    m = mat("stage_floor", (0.012, 0.012, 0.013), 0.3)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 6.0
    ramp = nt.nodes.new("ShaderNodeMapRange")
    ramp.inputs["To Min"].default_value = 0.18
    ramp.inputs["To Max"].default_value = 0.45
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Value"])
    nt.links.new(ramp.outputs["Result"], b.inputs["Roughness"])
    return m

def box(name, size, loc, material, parent=None):
    me = bpy.data.meshes.new(name)
    sx, sy, sz = (v / 2 for v in size)
    v = [(-sx, -sy, -sz), (sx, -sy, -sz), (sx, sy, -sz), (-sx, sy, -sz),
         (-sx, -sy, sz), (sx, -sy, sz), (sx, sy, sz), (-sx, sy, sz)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me.from_pydata(v, [], f)
    me.materials.append(material)
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    if parent:
        ob.parent = parent
    sc.collection.objects.link(ob)
    bev = ob.modifiers.new("bevel", "BEVEL")
    bev.width = min(0.003, min(size) * 0.2)
    bev.segments = 2
    return ob

# ---------- slat mesh: crowned aluminium profile ----------
def slat_mesh():
    me = bpy.data.meshes.new(f"slat_{A.slat:.0f}mm")
    crown, t, seg = 0.06 * S, 0.00022 + 0.0012 * (A.finish == "wood") * (S / 0.05), 10
    half = BLIND_W / 2
    verts, faces = [], []
    for side in (-half, half):
        for k in range(seg + 1):
            y = -S / 2 + S * k / seg
            z = crown * (1 - (2 * y / S) ** 2)
            verts += [(side, y, z), (side, y, z - t)]
    row = 2 * (seg + 1)
    for k in range(seg):
        a, b = 2 * k, 2 * (k + 1)
        faces.append((a, b, row + b, row + a))                    # top
        faces.append((a + 1, row + a + 1, row + b + 1, b + 1))    # bottom
    faces.append((0, row, row + 1, 1))
    faces.append((2 * seg, 2 * seg + 1, row + 2 * seg + 1, row + 2 * seg))
    for k in range(seg):                                           # end caps
        a, b = 2 * k, 2 * (k + 1)
        faces.append((a, a + 1, b + 1, b))
        faces.append((row + a, row + b, row + b + 1, row + a + 1))
    me.from_pydata(verts, [], faces)
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(M_SLAT)
    return me

# ---------- build ----------
def build():
    world = bpy.data.worlds.new("black")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
    sc.world = world

    # stage floor, upstage and side drapes
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 4, 0))
    bpy.context.object.data.materials.append(floor_material())
    for name, loc, rot, width in (("drape_up", (0, 7, 4), (math.pi / 2, 0, 0), 22),
                                  ("leg_L", (-7.5, 1, 4), (math.pi / 2, 0, math.pi / 2), 12),
                                  ("leg_R", (7.5, 1, 4), (math.pi / 2, 0, -math.pi / 2), 12)):
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=int(width * 12), y_subdivisions=4,
                                        size=1, location=loc, rotation=rot)
        d = bpy.context.object
        d.name = name
        d.scale = (width, 8, 1)
        for v in d.data.vertices:                                   # folds
            x = v.co.x * width
            v.co.z = (0.08 * math.sin(x * 2 * math.pi / 0.32) + 0.03 * math.sin(x * 2 * math.pi / 0.11)) / 1
        d.data.materials.append(M_DRAPE)
        for p in d.data.polygons:
            p.use_smooth = True

    # frame: 4 posts, head box ring, bottom ring
    h = CUBE_W / 2 - POST / 2
    for sx in (-1, 1):
        for sy in (-1, 1):
            box("post", (POST, POST, CUBE_H), (sx * h, sy * h, CUBE_H / 2), M_FRAME)
    head_h = CUBE_H - HEAD_Z
    for name, (nx, ny) in FACES.items():
        long = (CUBE_W, POST * 2, head_h) if nx == 0 else (POST * 2, CUBE_W, head_h)
        c = CUBE_W / 2 - POST
        box(f"headbox_{name}", long, (nx * c, ny * c, HEAD_Z + head_h / 2), M_FRAME)
        long_b = (CUBE_W, POST, 0.05) if nx == 0 else (POST, CUBE_W, 0.05)
        box(f"base_{name}", long_b, (nx * h, ny * h, 0.025), M_FRAME)

    # blinds
    me = slat_mesh()
    blinds = {}
    for name, (nx, ny) in FACES.items():
        rig = bpy.data.objects.new(f"blind_{name}", None)
        sc.collection.objects.link(rig)
        ang = math.atan2(-nx, ny)            # local +Y -> outward normal
        rig.matrix_world = Matrix.Translation((nx * PLANE_D, ny * PLANE_D, 0)) @ Matrix.Rotation(ang, 4, "Z")
        slats = []
        for i in range(N):
            ob = bpy.data.objects.new(f"{name}_slat_{i:03d}", me)
            ob.parent = rig
            sc.collection.objects.link(ob)
            slats.append(ob)
        rail = box(f"{name}_bottom_rail", (BLIND_W, S * 0.95, RAIL_H), (0, 0, 0), M_SLAT, rig)
        headrail = box(f"{name}_headrail", (BLIND_W, max(0.03, S * 0.8), 0.045), (0, 0, HEAD_Z + 0.03), M_SLAT, rig)
        cords = []
        ladder_x = [-BLIND_W * 0.43, -BLIND_W * 0.145, BLIND_W * 0.145, BLIND_W * 0.43]
        for lx in ladder_x:
            for side in (-1, 1):
                cords.append(("ladder", lx, side, make_cord(f"{name}_ladder", rig, 0.0004)))
        for lx in (ladder_x[0], ladder_x[3]):
            cords.append(("lift", lx + 0.014, 0, make_cord(f"{name}_lift", rig, 0.0006)))
        blinds[name] = dict(slats=slats, rail=rail, cords=cords)
    return blinds

def make_cord(name, parent, radius):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 1
    sp = cu.splines.new("POLY")
    sp.points.add(N + 1)
    ob = bpy.data.objects.new(name, cu)
    ob.parent = parent
    ob.data.materials.append(M_CORD)
    sc.collection.objects.link(ob)
    return ob

def set_blind(b, tilt_deg, raise_):
    tilt_deg = max(-82, min(82, tilt_deg))
    th = math.radians(tilt_deg)
    raise_ = max(0.0, min(1.0, raise_))
    top_slat = HEAD_Z - 0.01 - PITCH / 2
    nominal = [top_slat - PITCH * i for i in range(N)]
    rail_z = BOTTOM_Z + raise_ * (HEAD_Z - 0.02 - N * STACK - RAIL_H - BOTTOM_Z)
    stack_top = rail_z + RAIL_H
    pose = [None] * N
    for i in range(N - 1, -1, -1):
        if stack_top + STACK / 2 >= nominal[i] - 0.004:
            pose[i] = (stack_top + STACK / 2, 0.0)
            stack_top += STACK
        else:
            pose[i] = (nominal[i], th)
    for ob, (z, a) in zip(b["slats"], pose):
        ob.matrix_basis = Matrix.Translation((0, 0, z)) @ Matrix.Rotation(a, 4, "X")
    b["rail"].location = (0, 0, rail_z + RAIL_H / 2)
    for kind, lx, side, ob in b["cords"]:
        pts = [(lx, side * S / 2 * 0.9, HEAD_Z + 0.04)]
        for z, a in pose:
            if kind == "lift":
                pts.append((lx, 0.0, z))
            else:
                r = S / 2 + 0.0007
                pts.append((lx, side * r * math.cos(a), z + side * r * math.sin(a)))
        pts.append((lx, side * S * 0.45 if kind == "ladder" else 0.0, rail_z + RAIL_H / 2))
        for p, co in zip(ob.data.splines[0].points, pts):
            p.co = (*co, 1.0)

# ---------- lights ----------
def kelvin(k):
    table = {2700: (1.0, 0.66, 0.36), 3200: (1.0, 0.74, 0.48), 4300: (1.0, 0.86, 0.72),
             5600: (1.0, 0.96, 0.92), 7000: (0.90, 0.93, 1.0)}
    return table[k]

def spot(name, loc, target, power, size_deg, color, blend=0.25, radius=0.05):
    li = bpy.data.lights.new(name, "SPOT")
    li.energy, li.spot_size, li.spot_blend, li.color = power, math.radians(size_deg), blend, color
    li.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, li)
    ob.location = loc
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(ob)

def point(name, loc, power, color, radius):
    li = bpy.data.lights.new(name, "POINT")
    li.energy, li.color, li.shadow_soft_size = power, color, radius
    ob = bpy.data.objects.new(name, li)
    ob.location = loc
    sc.collection.objects.link(ob)

def lights(kinds):
    for k in kinds.split("+"):
        if k == "top":
            spot("top", (0, 0, 7.5), (0, 0, 0), 9000, 24, kelvin(5600), 0.15, 0.08)
        elif k == "inside":
            point("inside", (0, 0, 1.55), 650, kelvin(3200), 0.015)
        elif k == "back":
            for x in (-2.2, 2.2):
                spot(f"back{x}", (x, 5.5, 5.0), (x * 0.1, -1, 1.0), 7000, 18, kelvin(7000), 0.2, 0.05)
        elif k == "side":
            spot("side_amber", (-6.5, -0.3, 1.1), (0, 0, 1.3), 7000, 26, (1.0, 0.55, 0.18), 0.3)
            spot("side_blue", (6.5, 0.6, 2.6), (0, 0, 1.4), 7000, 26, (0.25, 0.45, 1.0), 0.3)
        elif k == "front":
            for x in (-4.5, 4.5):
                spot(f"foh{x}", (x, -10, 7.5), (0, 0, 1.4), 16000, 16, kelvin(4300), 0.35, 0.1)
        elif k == "floor":
            for name, (nx, ny) in FACES.items():
                for t in (-0.5, 0.5):
                    px, py = nx * 1.45 + (t if nx == 0 else 0), ny * 1.45 + (t if ny == 0 else 0)
                    spot(f"floor_{name}{t}", (px, py, 0.08), (nx * 1.0 + (t * 0.6 if nx == 0 else 0), ny * 1.0 + (t * 0.6 if ny == 0 else 0), 2.6),
                         900, 30, kelvin(2700), 0.4, 0.04)

def haze(density):
    if density <= 0:
        return
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.5, 4))
    v = bpy.context.object
    v.name = "haze"
    v.scale = (15, 17, 8)
    m = bpy.data.materials.new("haze")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    sc_node = nt.nodes.new("ShaderNodeVolumeScatter")
    sc_node.inputs["Density"].default_value = density
    sc_node.inputs["Anisotropy"].default_value = 0.55
    nt.links.new(sc_node.outputs["Volume"], nt.nodes["Material Output"].inputs["Volume"])
    v.data.materials.append(m)

# ---------- camera & render ----------
def camera(kind):
    cams = {"audience": ((3.9, -8.6, 1.65), (0.0, 0, 1.45), 40),
            "wide": ((5.5, -12.5, 2.2), (0, 0, 1.6), 32),
            "close": ((2.3, -2.6, 1.55), (0.45, -0.97, 1.5), 50)}
    loc, tgt, lens = cams[kind]
    cd = bpy.data.cameras.new("cam")
    cd.lens = lens
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = 2.8 if kind != "close" else 4.0
    ob = bpy.data.objects.new("cam", cd)
    ob.location = loc
    d = Vector(tgt) - Vector(loc)
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    cd.dof.focus_distance = d.length
    sc.collection.objects.link(ob)
    sc.camera = ob

def render_setup():
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    c = sc.cycles
    c.device = "GPU"
    c.samples = A.samples
    c.use_adaptive_sampling = True
    c.use_denoising = True
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 8, 4, 4
    c.transmission_bounces, c.volume_bounces, c.transparent_max_bounces = 0, 0, 4
    c.caustics_reflective = c.caustics_refractive = False
    w, h = (int(x) for x in A.res.split("x"))
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "AgX"
    for look in ("AgX - Medium High Contrast", "Medium High Contrast"):
        try:
            sc.view_settings.look = look
            break
        except TypeError:
            pass
    sc.view_settings.exposure = A.exposure

def face_states(t):
    """Per-face (tilt, raise); t = animation time in seconds, or None for a still."""
    st = {f: (A.tilt, A.raise_) for f in FACES}
    for part in filter(None, A.faces.split(";")):
        f, kv = part.split(":")
        tilt, r = st[f]
        for item in kv.split(","):
            k, v = item.split("=")
            tilt, r = (float(v), r) if k == "tilt" else (tilt, float(v))
        st[f] = (tilt, r)
    if t is None:
        return st
    def ease(x):
        x = max(0.0, min(1.0, x))
        return x * x * (3 - 2 * x)
    out = {}
    for k, f in enumerate(FACES):
        lag = 0.35 * k
        tilt = -82 + 82 * ease((t - 0.5 - lag) / 2.0) - 35 * ease((t - 3.0 - lag) / 1.5)   # closed -> open -> down-angle
        r = 0.6 * ease((t - 5.5 - lag) / 2.5) - 0.6 * ease((t - 9.0 - lag) / 2.0)        # up and down again
        out[f] = (tilt, r)
    return out

blinds = build()
lights(A.light)
haze(A.haze)
camera(A.camera)
render_setup()

if A.anim:
    import os
    os.makedirs(A.anim, exist_ok=True)
    frames = int(A.seconds * A.fps)
    for fr in range(frames):
        path = os.path.join(A.anim, f"f{fr:04d}.png")
        if os.path.exists(path):
            continue
        for f, (tilt, r) in face_states(fr / A.fps).items():
            set_blind(blinds[f], tilt, r)
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
else:
    for f, (tilt, r) in face_states(None).items():
        set_blind(blinds[f], tilt, r)
    if A.blend:
        bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath(A.blend))
    if A.out:
        sc.render.filepath = A.out
        bpy.ops.render.render(write_still=True)
