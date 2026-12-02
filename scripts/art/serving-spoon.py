"""Build the original chased brass spoon. Run with Blender in background mode."""
import bpy
import math
import sys
from mathutils import Vector

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
verts, faces = [], []
def ring_surface(rings, segments):
    start = len(verts)
    for ring in rings:
        verts.extend(ring)
    for i in range(len(rings) - 1):
        for j in range(segments):
            a = start + i * segments + j
            b = start + i * segments + (j + 1) % segments
            faces.append((a, a + segments, b + segments, b))

# Two joined surfaces resolve the concave bowl and rounded lip in silhouette.
rings = []
for r, thickness in [(1 - i / 32, .010) for i in range(32)][::-1] + [(1, .004)] + [(1 - i / 32, -.006) for i in range(32)]:
    row = []
    for j in range(96):
        t = 2 * math.pi * j / 96
        x, y = r * math.cos(t), r * math.sin(t)
        row.append((.182 * x * (1 - y * .13), .28 * y, .083 * r**2.15 + thickness))
    rings.append(row)
ring_surface(rings, 96)
# Tapered shank broadens into a scalloped finial with an embossed axial ridge.
rings = []
for i in range(97):
    u = i / 96
    y = .24 + 1.01 * u
    width = (.021 + .022 * u + .037 * math.exp(-((u-.88)/.075)**2)) * min(1, math.sqrt(max(.0001,1-u)) * 7)
    z = .083 + .034 * math.sin(u * math.pi) + .017 * u
    rings.append([(width * math.cos(t), y, z + .012 * math.sin(t) + .005 * max(0,math.sin(t))**8) for t in [j*2*math.pi/20 for j in range(20)]])
ring_surface(rings,20)
mesh = bpy.data.meshes.new("Hand-finished serving spoon")
mesh.from_pydata(verts, [], faces)
mesh.update()
obj = bpy.data.objects.new("Chased brass serving spoon", mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active = obj
obj.select_set(True)
for poly in mesh.polygons:
    poly.use_smooth = True
uv = mesh.uv_layers.new(name="Brushing")
for loop in mesh.loops:
    co = mesh.vertices[loop.vertex_index].co
    uv.data[loop.index].uv = (co.x * 2.5 + .5, (co.y + .3) / 1.6)
mat = bpy.data.materials.new("Brushed antique brass")
mat.use_nodes = True
p = mat.node_tree.nodes.get("Principled BSDF")
p.inputs["Base Color"].default_value = (.61, .37, .115, 1)
p.inputs["Metallic"].default_value = .86
p.inputs["Roughness"].default_value = .31
mat.use_backface_culling = False
mesh.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=sys.argv[-1], export_format="GLB", export_yup=True)
