"""The 29 sheets of the course: a spiral stair of printed paper that gathers into one stack.
blender -b --factory-startup -P 3d/sheets.py -- stills <colourway> <w> <h> <samples> name:t ...
blender -b --factory-startup -P 3d/sheets.py -- film <outdir> <colourway> <w> <h> <samples>
t: 0 = open stair, 1 = one stack.
"""
import bpy, math, sys, os, random, time
from mathutils import Vector, Matrix

A = sys.argv[sys.argv.index('--') + 1:]
HERE = os.path.dirname(os.path.abspath(__file__))
N = 29
STAGE = [0]*5 + [1]*8 + [2]*5 + [3]*3 + [4]*3 + [5]*5

def lin(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c] + [1]

def mixc(a, b, t):
    return [x + (y-x)*t for x, y in zip(a, b)]

CY, BL, IN = lin('#5ebcfa'), lin('#226ded'), lin('#3a2fd2')
def grad(i):
    t = i/(N-1)
    return mixc(CY, BL, t*2) if t < .5 else mixc(BL, IN, t*2-1)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
random.seed(4)

def sheet_mesh(i):
    """An A4 sheet, long side outward along +Y, printed face up, with the soft bend of real paper."""
    nx, ny, w, l = 14, 26, 1.0, 1.414
    droop, twist = .10 + random.random()*.05, (random.random()-.5)*.05
    vs, fs, uvs = [], [], []
    for j in range(ny+1):
        for k in range(nx+1):
            u, v = k/nx, j/ny
            x, y = (u-.5)*w, v*l
            z = -droop*v*v + twist*(u-.5)*v + .018*math.sin(v*3.1)*math.cos((u-.5)*3)
            vs.append((x, y, z)); uvs.append((1-u, 1-v))
    for j in range(ny):
        for k in range(nx):
            a = j*(nx+1)+k
            fs.append((a, a+1, a+nx+2, a+nx+1))
    me = bpy.data.meshes.new(f's{i}')
    me.from_pydata(vs, [], fs)
    uv = me.uv_layers.new(name='uv')
    for lp in me.loops:
        uv.data[lp.index].uv = uvs[lp.vertex_index]
    for p in me.polygons:
        p.use_smooth = True
    # the flat version of the same sheet, for the stack
    return me, [(x, y, 0.0) for x, y, z in vs]

def material(i, way):
    m = bpy.data.materials.new(f'm{i}'); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; L = nt.links; n.clear()
    out = n.new('ShaderNodeOutputMaterial')
    geo = n.new('ShaderNodeNewGeometry')
    img = n.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(os.path.join(HERE, 'tex', 's', f'{i:02d}.png'))
    img.extension = 'CLIP'
    c = grad(i)
    white, ink = lin('#fbfcff'), lin('#0f1f4a')
    face, back, print_ = {'white': (white, c, ink), 'blue': (c, white, lin('#ffffff')), 'pale': (white, lin('#dfeaff'), lin('#226ded'))}[way]
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs[6].default_value = face; mix.inputs[7].default_value = print_
    L.new(img.outputs['Alpha'], mix.inputs[0])
    side = n.new('ShaderNodeMix'); side.data_type = 'RGBA'
    L.new(geo.outputs['Backfacing'], side.inputs[0]); L.new(mix.outputs[2], side.inputs[6]); side.inputs[7].default_value = back
    b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .55
    b.inputs['Specular IOR Level'].default_value = .35
    L.new(side.outputs[2], b.inputs['Base Color'])
    tr = n.new('ShaderNodeBsdfTranslucent'); L.new(side.outputs[2], tr.inputs['Color'])
    ms = n.new('ShaderNodeMixShader'); ms.inputs[0].default_value = .22
    L.new(b.outputs[0], ms.inputs[1]); L.new(tr.outputs[0], ms.inputs[2]); L.new(ms.outputs[0], out.inputs['Surface'])
    return m

ease = lambda x: x*x*x*(x*(x*6-15)+10)
clamp = lambda x: max(0., min(1., x))
sheets = []
def build(way):
    for i in range(N):
        me, flat = sheet_mesh(i)
        o = bpy.data.objects.new(f'sheet{i}', me); sc.collection.objects.link(o)
        me.materials.append(material(i, way))
        o.shape_key_add(name='b'); k = o.shape_key_add(name='flat')
        for v, p in zip(k.data, flat): v.co = p
        sheets.append(o)

STEP, RISE, R0 = math.radians(24), .15, .10
mid = (N-1)/2
def focus(t):
    """Which sheet stands in front: the whole stair at first, then down it one sheet at a time."""
    return (N-1)*clamp((t-.10)/.66)

def pose(t):
    f = focus(t)
    g = clamp((t-.76)/.24)                       # the gathering, once the last sheet has been read
    for i, o in enumerate(sheets):
        e = ease(clamp(g*1.5 - ((N-1-i)/(N-1))*.0 - (1-i/(N-1))*.5))   # the last sheets land first, the cover last
        ang = math.pi + (i-f)*STEP*(1-e) + math.radians(1.8*math.sin(i*2.3))*e
        z = (mid-i)*RISE*(1-e) + (-1.2 + (N-1-i)*.0085)*e
        # the sheet whose turn it is slides out toward the reader and lifts its face to them
        p = ease(clamp(1.0 - abs(i-f))) * ease(clamp((t-.05)/.08)) * (1-ease(clamp(g*3)))
        r = R0*(1-e) - .707*e + 1.2*p
        o.matrix_world = (Matrix.Translation((0, 0, z)) @ Matrix.Rotation(ang, 4, 'Z') @ Matrix.Translation((0, r, 0))
                          @ Matrix.Rotation(math.radians(-15*p), 4, 'X'))
        o.data.shape_keys.key_blocks['flat'].value = e

def light(name, loc, size, power, col, target=(0, 0, 0)):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.energy = power; d.color = col[:3]
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

def stage():
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = lin('#cfe0ff'); bg.inputs[1].default_value = .42
    light('key', (4.2, -4.6, 6.8), 1.6, 640, (1, .985, .96))
    light('fill', (-6, -4, 1.0), 5, 170, lin('#bcd6ff'))
    light('back', (-2, 6, 3), 3, 260, (1, 1, 1))
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    cam.lens = 62
    return co

INTRO, PER, GATHER = 14, 3, 27      # frames: the approach, each sheet to the next, the gathering
def film_t(f):
    """Frame -> t. Frame INTRO + 3n is exactly episode n in front; the page uses the same numbers."""
    if f <= INTRO: return .10*f/INTRO
    f -= INTRO
    if f <= PER*(N-1): return .10 + .66*f/(PER*(N-1))
    return .76 + .24*(f-PER*(N-1))/GATHER

def camera(co, t):
    a = ease(clamp(t/.13))                       # whole stair -> close to the sheet in front
    g = ease(clamp((t-.76)/.24))                 # -> above the finished stack
    f = focus(t); z = (mid-f)*RISE
    mixn = lambda x, y, k: x + (y-x)*k
    el = mixn(mixn(27, 40, a), 56, g); d = mixn(mixn(8.1, 6.0, a), 4.3, g)
    tz = mixn(mixn(-.05, z-.25, a), -1.05, g); ty = mixn(mixn(0, -1.15, a), 0, g)
    el = math.radians(el); tgt = Vector((0, ty, tz))
    co.location = tgt + Vector((0, -d*math.cos(el), d*math.sin(el)))
    co.rotation_euler = (tgt-co.location).to_track_quat('-Z', 'Y').to_euler()

def settings(w, h, samples):
    r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = w, h; r.film_transparent = True
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    c = sc.cycles; c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6
    r.use_persistent_data = True
    p = bpy.context.preferences.addons['cycles'].preferences   # factory start-up: nothing is saved
    p.compute_device_type = 'CUDA'; p.get_devices()
    for dv in p.devices: dv.use = dv.type == 'CUDA'
    c.device = 'GPU'

if A[0] == 'stills':   # stills <colourway> <w> <h> <samples> name:t name:t ... (one start-up for all)
    build(A[1]); co = stage(); settings(*map(int, A[2:5]))
    for x in A[5:]:
        name, t = x.split(':'); t0 = time.time(); pose(float(t)); camera(co, float(t))
        if name == 'still': co.data.lens = 54; co.location.z -= .12   # the whole stair, nothing cut
        sc.render.filepath = os.path.join(HERE, 'out', name + '.png'); bpy.ops.render.render(write_still=True); print('TOOK', name, round(time.time()-t0, 1))
else:   # film <outdir> <colourway> <w> <h> <samples>: resumes, and renders the frames that matter first
    _, out, way, w, h, s = A
    build(way); co = stage(); settings(int(w), int(h), int(s))
    total = INTRO + PER*(N-1) + GATHER + 1
    keys = [0, total-1] + [INTRO + PER*k for k in range(N)]
    order = keys + [f for f in range(total) if f not in keys]
    for f in order:
        path = os.path.join(HERE, 'out', out, f'{f:03d}.png')
        if os.path.exists(path): continue
        t = film_t(f); pose(t); camera(co, t)
        sc.render.filepath = path; bpy.ops.render.render(write_still=True)
    print('DONE', total)
