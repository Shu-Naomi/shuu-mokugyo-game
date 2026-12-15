"""黒渦の正面モデルを作り、顎の開き方を変えて20枚の透過PNGを出力する。

Blender 4.3.2 のバックグラウンドモードで実行する。外部素材は不要。
    blender -b -t 3 --python-exit-code 1 --python tools/render-kurouzu-252-148.py -- --output seq

出力は 00.png（閉じかけ）から 19.png（全開）まで。1枚だけ確認する場合は
末尾に --frame 19 を追加する。シート化には tests の開発用依存関係を使う。
    node tools/pack-kurouzu-252-148.cjs seq
"""
import argparse
import random
import sys
from math import cos, pi, sin
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

FRAME_COUNT = 20
RESOLUTION = 256
SAMPLES = 20
CORNER = -21
BOTTOM = -49

# 喉の奥から歯茎、唇、吻、後頭部までつながる断面。
# 半幅、両端の高さ、上下端の高さ、両端と上下端の奥行き、色の順。
# body は皮膚の模様を割り当てる範囲。
RINGS = [
    (0.2, -22, -21, -22, -35, -35, -35, '000000'),
    (21, -22, -11, -33, -27, -25, -25, '030106'),
    (32, -21, -7, -36, -9, 5, 2, '100513'),
    (34, -20, -3, BOTTOM + 11, -7, 16, 10, '270a1a'),
    (36, -19, -8, BOTTOM + 10, -5, 23, 14, '12040a'),
    (38, CORNER, -5, BOTTOM + 5, 1, 30, 21, '5d1722'),
    (39, CORNER, -4.3, BOTTOM + 3, 3, 32, 25, '933036'),
    (40, CORNER, -3.3, BOTTOM + 2, 5, 35, 28, '64121d'),
    (41, CORNER, -2.8, BOTTOM + 1, 6, 36, 30, 'a85351'),
    (42, CORNER, -1, BOTTOM, 7, 38, 31, '431220'),
    (43, CORNER, 0, BOTTOM - 1.5, 8, 42, 32, 'bbb9aa'),
    (44, CORNER + 0.4, 1.4, BOTTOM - 3, 9, 43, 33, 'd0d1c2'),
    (45, CORNER + 0.5, 3, BOTTOM - 5, 10, 43, 33, 'e3dfce'),
    (46, CORNER + 1, 7, BOTTOM - 7.5, 11, 46, 32, 'body'),
    (47, CORNER + 2, 10, BOTTOM - 9, 12, 47, 29, 'body'),
    (49, CORNER + 4, 15, BOTTOM - 10.5, 13, 46, 24, 'body'),
    (51, CORNER + 7, 19, BOTTOM - 11, 13, 44, 19, 'body'),
    (52, CORNER + 11, 24, BOTTOM - 11.5, 12, 41, 12, 'body'),
    (53, CORNER + 16, 28, BOTTOM - 12, 10, 38, 6, 'body'),
    (54, CORNER + 21, 34, BOTTOM - 12.5, 6, 33, 0, 'body'),
    (55, CORNER + 25, 46, BOTTOM - 13, 0, 18, -8, 'body'),
    (55, CORNER + 27, 53, BOTTOM - 13, -4, 7, -16, 'body'),
    (54, CORNER + 28, 58, BOTTOM - 11, -14, -4, -24, 'body'),
    (51, CORNER + 28, 61, BOTTOM - 8, -22, -12, -33, 'body'),
    (43, CORNER + 27, 61, BOTTOM, -31, -22, -37, 'body'),
    (32, CORNER + 27, 56, BOTTOM + 7, -41, -32, -48, 'body'),
]


def material(name, col, rough=0.38, noise=0, color=False, glow=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes = m.node_tree.nodes
    link = m.node_tree.links.new
    b = nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    if glow:
        b.inputs['Emission Color'].default_value = (*col, 1)
        b.inputs['Emission Strength'].default_value = glow
    if color:
        v = nodes.new('ShaderNodeAttribute')
        v.attribute_name = 'tint'
        link(v.outputs['Color'], b.inputs['Base Color'])
    if noise:
        n = nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = 110
        n.inputs['Detail'].default_value = 4
        a = nodes.new('ShaderNodeBump')
        a.inputs['Strength'].default_value = noise
        a.inputs['Distance'].default_value = 0.43
        link(n.outputs['Fac'], a.inputs['Height'])
        link(a.outputs[0], b.inputs['Normal'])
    return m


def mesh(name, vs, fs, m, cols=None):
    d = bpy.data.meshes.new(name)
    d.from_pydata(vs, [], fs)
    d.update()
    o = bpy.data.objects.new(name, d)
    bpy.context.collection.objects.link(o)
    for p in d.polygons:
        p.use_smooth = True
    if cols is not None:
        att = d.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT')
        att.data.foreach_set('color', np.asarray(cols, dtype=np.float32).reshape(-1))
    d.materials.append(m)
    return o


def oval(name, p, s, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=p)
    o = bpy.context.object
    o.name = name
    o.scale = s
    o.rotation_euler = rot
    o.data.materials.append(m)
    for q in o.data.polygons:
        q.use_smooth = True
    return o


def light(loc, energy, radius, color):
    bpy.ops.object.light_add(type='AREA', location=loc)
    lamp = bpy.context.object
    lamp.data.energy = energy
    lamp.data.shape = 'DISK'
    lamp.data.size = radius
    lamp.data.color = color
    lamp.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def ramp(u):
    return np.clip(u, 0, 1)


def rgb(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]) ** 2.2


def mix(q, a, b):
    return np.array(a) * (1 - q[..., None]) + np.array(b) * q[..., None]


def build_head(gape):
    """カメラは +Z から原点を向く。+Y は上、X が左右。"""
    skin = material("seal", (0, 0, 0), 0.51, 0.30, True)

    # 周方向の角度 T と、断面間を9分割した位置 P の格子。
    N = 512
    R = 9
    T = np.arange(N) * 2 * pi / N
    P = np.arange(0, len(RINGS) - 1, 1 / R)
    u = np.sin(T)[None, :]
    v = np.cos(T)[None, :]
    w, y, a, b, z, p, q = [
        np.interp(P, np.arange(len(RINGS)), col)[:, None] for col in list(zip(*RINGS))[:7]
    ]
    X = w * u
    exponent = np.where(v >= 0, 0.98 - 0.09 * ramp((P[:, None] - 13) / 9), 0.93)
    Y = y + np.where(v >= 0, a - y, y - b) * np.sign(v) * np.power(np.abs(v), exponent)
    Z = z + np.where(v >= 0, p - z, q - z) * np.abs(v) ** 1.4
    X *= 1 - 0.185 * ramp((-Y - 15) / 30) * ramp((P[:, None] - 10) / 8)
    # 吻の高さは保ち、頭頂と顎の輪郭を広げる。
    X *= 1 + 0.044 * ramp((Y - 19) / 23)
    Y -= gape * ramp(-v) * (1 - v ** 2) * (5.4 + 2.8 * ramp((P[:, None] - 10) / 10))
    Y += np.sin(X * 0.47 + 2.4) * 0.16 + np.sin(X * 0.17 - 0.3) * 0.26

    # 眼窩と鼻孔の窪み、鼻先の張り出し、口角のくぼみ。
    ax = np.abs(X)

    def gauss(a, b, c, d):
        return np.exp(-((ax - a) / b) ** 2 - ((Y - c) / d) ** 2)

    Z += ramp((P[:, None] - 10) / 3) * (
        -2.6 * gauss(46, 4.9, 20, 4.1)
        + 2.25 * gauss(43, 7.4, 24, 2.7)
        - 4.1 * gauss(25, 5.7, 9, 2.3)
        + 8.1 * gauss(0, 21, 13, 8.7)
        - 1.2 * gauss(29, 6, 14, 2.9)
        + 1.52 * gauss(26, 5.2, 12, 1.6)
        + 1.8 * gauss(24, 5.3, 5.5, 1.5)
        - 0.6 * gauss(13, 5.7, 7, 1.6)
        - 0.95 * gauss(36, 6, 8, 3)
        + 0.65 * gauss(34, 4, 5, 3)
        - 0.9 * gauss(38, 6, 15, 3)
    )

    # 歯の根元に沿った歯茎の凹凸。
    phase = (T + 0.06) * 2 * pi / 0.1875
    gingiva = (np.sin(phase) + 0.14 * np.cos(phase * 2.07 + 0.2))[None, :] * np.exp(
        -((P[:, None] - 7) / 2.47) ** 2
    )
    Z += 0.79 * gingiva
    Y += 0.52 * gingiva * v
    Z += (
        0.25 * np.sin(X * 0.72 + Y * 0.48) * np.sin(Y * 0.7 - X * 0.23)
        * ramp((P[:, None] - 4) / 2)
        * ramp((13 - P[:, None]) / 2)
    )

    # 背と腹の境界を波打たせ、暗紺の皮膚をまだらにする。
    base = np.array([rgb(r[-1]) if r[-1] != 'body' else rgb('dddcd2') for r in RINGS])
    C = np.stack([np.interp(P, np.arange(len(RINGS)), col) for col in base.T], 1)[:, None, :]
    level = (
        Y - 6 + 0.007 * X ** 2 + np.sin(X * 0.34) * 0.9
        + np.sin(X * 0.82) * 0.44 + np.sin(X * 1.3) * 0.23
    )
    level += np.sin(X * 0.13) * 1.75
    s = mix(ramp((Y - 5) / 25), rgb('030817'), rgb('091a2e'))
    s *= (
        1 + (0.17 * np.sin(X * 0.61 + Y * 0.18) * np.sin(Y * 0.41)
        + 0.1 * np.cos(X * 1.35 - Y * 0.41)
        + 0.1 * np.sin(T * 32))[..., None]
    )
    s *= 1 - (gauss(46, 6.7, 20, 5) * 0.86)[..., None]

    # 傷の位置、傾き、長さ、幅。線の片側を窪ませ、反対側に縁を作る。
    scars = [
        (23, 28, -0.56, 14, 0.67),
        (28, 29, -0.62, 11, 0.44),
        (32, 30, -0.71, 8, 0.34),
        (-39, 14, 0.56, 5, 0.4),
        (-21, 11, 0.74, 6, 0.48),
        (-19.3, 11, 0.61, 4.9, 0.33),
        (27.1, 6.15, -0.35, 3.4, 0.32),
        (24.4, 5.9, -0.5, 2.8, 0.22),
        (-8, 9, -0.74, 3, 0.29),
        (-16, 32, 1.43, 5.8, 0.49),
        (-18, 30, 1.74, 3.4, 0.38),
        (-32.3, 20, -1.53, 3.2, 0.43),
        (13, 14, 0.43, 3.8, 0.26),
        (14.5, 15, 0.47, 2.6, 0.23),
        (34, 8, 1.23, 4.6, 0.48),
    ]
    for x, y, sl, length, d in scars:
        k = X - x - sl * (Y - y) + np.sin(Y * 1.9) * 0.09 + np.sin(Y * 0.85 + x) * 0.17
        f = np.exp(-((Y - y) / length) ** 4)
        cut = np.exp(-(k / d) ** 2) * f
        s = mix(cut * 0.7, s, rgb('73838a'))
        Z -= cut * 0.64 * ramp((P[:, None] - 11) / 3)
        Z += np.exp(-((k + 0.62) / d) ** 2) * f * 0.23 * ramp((P[:, None] - 11) / 3)
        s *= 1 - 0.9 * (np.exp(-((k + 0.7) / d) ** 2) * f)[..., None]

    # 小さな感覚孔と皮膚の色むら。乱数は全コマで固定する。
    pore = (
        gauss(11, 11, 10, 3.2)
        * (0.5 + 0.5 * np.sin(5 * X + Y + 0.66 * np.sin(X))) ** 5
        * (0.5 + 0.5 * np.sin(6 * Y - 0.52 * X)) ** 4
    )
    Z -= 0.49 * pore * ramp((P[:, None] - 11) / 4)
    s *= 1 - 0.87 * pore[..., None]
    B = mix(ramp((level + 1.4) / 2.2), rgb('9b9b9a'), s)
    C = C * (1 + 0.33 * gingiva[..., None])
    C = mix(ramp((P[:, None] - 11) / 1.65), C, B)
    C *= 1 + np.random.default_rng(99).normal(0, 0.078, X.shape)[..., None]

    # 口角を支点に下顎だけを動かす。歯列にも同じ変位を適用する。
    drop = 29 * (1 - gape)
    Y = Y + drop * np.clip(-v, 0, 1) ** 1.7
    Z = Z + 6 * (1 - gape) * np.clip(-v, 0, 1) ** 1.55
    V = np.stack([X, Y, Z], 2)
    C = np.concatenate([np.maximum(C, 0), np.ones((*X.shape, 1))], 2)
    F = [
        (j * N + i, (j + 1) * N + i, (j + 1) * N + (i + 1) % N, j * N + (i + 1) % N)
        for j in range(len(P) - 1) for i in range(N)
    ]
    # 最奥の輪郭を塞いで、喉の中央に背景が透ける隙間が残らないようにする。
    F.append(tuple(range(N)))
    mesh('body', V.reshape((-1, 3)).tolist(), [f[::-1] for f in F], skin, C)
    return X, Y, Z, R


def add_eyes_and_nares(X, Y, Z, R):
    """額に続く面を探して目と鼻孔の位置を決める。"""
    irism = material('amber', (1, 0.125, 0.012), 0.31, 0, False, 1.48)
    black = material('onyx', (0.001, 0.002, 0.003), 0.29)
    black.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.14
    spark = material('reflection', (0.84, 0.97, 1), 0.08, 0, False, 3)
    lid = material('rim', (0.001, 0.005, 0.011), 0.41, 0.07)
    nostril = material('nares', (0.002, 0.004, 0.008), 0.63)

    def sample(x, y):
        d = (X - x) ** 2 + (Y - y) ** 2
        d[:R * 12] = 100000000.0
        d[R * 21:] = 100000000.0
        return Z.flat[d.argmin()]

    for side in [-1, 1]:
        x = 46 * side
        y = 18
        z = sample(x, y)
        oval('eye', (x, y, z - 0.12), (3.96, 4.3, 4.4), black)
        oval('ember', (x - side * 0.33, y + 0.09, z + 3.8), (2.29, 1.98, 0.96), irism)
        oval('pupil', (x - side * 0.17, y + 0.58, z + 4.22), (2.21, 2, 0.88), black)
        oval('shine', (x - side * 0.78, y + 0.51, z + 5.12), (0.31, 0.24, 0.11), spark)
        oval('lid', (x, y + 2.52, z + 2.87), (4.04, 1.63, 1.75), lid, (0, side * 0.45, side * 0.23))
        x = 25 * side
        y = 8.5
        z = sample(x, y)
        oval('slit', (x, y, z + 2.1), (5.16, 1.1, 1.32), nostril, (0, side * 0.41, side * 0.15))


def add_teeth(gape):
    """前後の歯列をずらし、奥の列は陰になるようにする。"""
    rng = random.Random(141)
    enamel = material('ivory', (0.8, 0.68, 0.45), 0.29, 0.06, True)
    rear = material('shadow enamel', (0.41, 0.34, 0.22), 0.36, 0.08, True)
    for lower in [False, True]:
        for back in [False, True]:
            for i in range(8):
                for sign in [-1, 1]:
                    add_tooth(gape, lower, back, i, sign, rng, enamel, rear)


def add_tooth(gape, lower, back, i, sign, rng, enamel, rear):
    """根元から先端まで6段の断面を作り、ばらつきのある歯を組む。"""
    t = (i + 0.5 + back * 0.46) * 1.5 / 8
    y = CORNER + ((BOTTOM + 3 if lower else -3.8) - CORNER) * cos(t)
    z = 4 + ((28 if lower else 35) - 4) * cos(t) ** 1.4
    x = 39.9 * sin(t)
    if lower:
        y -= gape * 5.4 * cos(t) * (1 - cos(t) ** 2)
        y += 29 * (1 - gape) * cos(t) ** 1.7
        z += 6 * (1 - gape) * cos(t) ** 1.55
    irregularity = random.Random(143 * i + 19 * sign + 31 * lower + 11 * back)
    w = 3.55 * (1.0 if not lower else 0.85) * irregularity.uniform(0.83, 1.14)
    cant = irregularity.uniform(-0.125, 0.105)
    h = (10.6 if lower else 12.9) * (0.58 + 0.42 * cos(t)) * rng.uniform(0.68, 1.29)
    h *= 0.55 + 0.45 * gape
    if back:
        y += (-1 if lower else 1) * 0.2
        z -= 2.9
        x -= 1.7 * sin(t)
        h *= 0.91
    # 口角付近では上下の奥歯を前後にずらし、最後の歯を小さくして噛み合わせる。
    if i >= 6:
        z += -0.92 if lower else 0.92
    if i == 7:
        h *= 0.43
        w *= 0.70
    # 上下1本ずつ、異なる位置で歯の先端を欠けさせる。
    broken = not back and (
        (i == 2 and sign == 1 and not lower)
        or (i == 4 and sign == -1 and lower)
    )
    verts = []
    cols = []
    profile = [
        (-0.16, 0.86, -0.35), (0, 1, 0), (0.15, 0.89, 0.15),
        (0.52, 0.49, 0.37), (0.85, 0.144, 0.59), (1, 0.01, 0.7)
    ]
    if broken:
        profile = profile[:3] + [(0.36, 0.68, 0.32), (0.46, 0.62, 0.35), (0.49, 0.57, 0.35)]
    for vtx, (t2, k, deep) in enumerate(profile):
        root = rgb('8f6756' if lower else '9f7855')
        body = rgb('f8eccc' if lower else 'fff0d9')
        col = mix(ramp((t2 + 0.011) * 4), root, body)
        col *= 0.99 + 0.076 * sin(i * 3.2 + sign * 1.7) - 0.27 * back
        for j in range(8):
            off = cos(2 * pi * j / 8) * w * k
            thick = sin(2 * pi * j / 8) * k * 1.2
            chip = 0
            if broken and vtx >= 4:
                chip = 0.082 * cos(2 * pi * j / 8) * sign + 0.038 * sin(j * 6.75)
            tone = 1 - 0.3 * abs(cos(2 * pi * j / 8)) ** 4 - 0.16 * broken * (vtx > 3)
            cols.append((*col * tone, 1))
            angle = 0.09 + 0.34 * sin(t) - 0.18 * cos(i * 1.95 + sign * 0.24) + cant * t2
            verts.append((
                sign * (x + cos(t) * off + sin(t) * thick - h * t2 * angle),
                y + (1 if lower else -1) * (h * (t2 + chip) - off * 0.34 * sin(t)),
                z + cos(t) * thick - sin(t) * off + deep,
            ))
    fs = [
        (j * 8 + k, (j + 1) * 8 + k, (j + 1) * 8 + (k + 1) % 8, j * 8 + (k + 1) % 8)
        for j in range(5) for k in range(8)
    ]
    fs.append(tuple(range(40, 48)))
    mesh('fang', verts, fs, rear if back else enamel, cols)


def set_camera_and_lighting():
    """青白い上方光と左右の逆光、顎の赤い反射光。"""
    bpy.ops.object.camera_add(location=(0, 1, 260))
    cam = bpy.context.object
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 128
    cam.data.clip_end = 600
    bpy.context.scene.camera = cam
    light((-49, 126, 65), 366000, 61, (0.58, 0.83, 1))
    light((106, 51, -53), 215000, 44, (0.25, 0.76, 1))
    light((-65, -42, 127), 128000, 83, (0.52, 0.8, 1))
    light((71, -61, 28), 44000, 49, (1, 0.35, 0.23))
    light((-84, 63, -58), 360000, 36, (0.22, 0.72, 1))


def render_frame(index, output):
    # Blenderの既定シーンを読み直して、フレーム間でマテリアルを共有しない。
    bpy.ops.wm.read_factory_settings(use_empty=False)
    scene = bpy.context.scene
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = SAMPLES
    scene.cycles.max_bounces = 3
    scene.cycles.use_denoising = False
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = RESOLUTION
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.filepath = str(output / f'{index:02d}.png')
    scene.world.color = (0.003, 0.006, 0.01)
    scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.06, 0.09, 0.13, 1)
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.exposure = -0.85
    scene.view_settings.look = 'AgX - Medium High Contrast'

    gape = index / (FRAME_COUNT - 1)
    add_eyes_and_nares(*build_head(gape))
    add_teeth(gape)
    set_camera_and_lighting()
    bpy.ops.render.render(write_still=True)


def main():
    if not bpy.app.background:
        raise RuntimeError("バックグラウンドモード（blender -b）で実行してください。")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("seq"))
    parser.add_argument("--frame", type=int, choices=range(FRAME_COUNT))
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    frames = range(FRAME_COUNT) if args.frame is None else [args.frame]
    for index in frames:
        render_frame(index, output)


if __name__ == "__main__":
    main()
