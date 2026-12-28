"""blender -b -t 2 -P tools/regalia.py from project root. Local units follow the head joint."""
import bpy, math, os
from math import sin, cos, pi
bpy.ops.wm.read_factory_settings(use_empty=True)
gold='f5aa46'
edge='ffedac'
iron='273149'
shadow='101225'
def linear(hexcode):
    return tuple((int(hexcode[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
def bake(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    color=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for poly,col in zip(mesh.polygons,colors):
        for k in poly.loop_indices:color.data[k].color=linear(col)
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    vertices.clear();faces.clear();colors.clear()
vertices=[];faces=[];colors=[]
def point(x,y,z):
    vertices.append((x,-z,y))
    return len(vertices)-1
def face(v,c):
    faces.append(v);colors.append(c)
def rings(rows,n=16):
    last=None
    for y,r,z,c in rows:
        ring=[point(sin(i*2*pi/n)*r,y,cos(i*2*pi/n)*r+z) for i in range(n)]
        if last:
            for i in range(n):face((last[i-1],last[i],ring[i],ring[i-1]),c)
        last=ring
def gem(x,y,z,w,h,d,c):
    ring=[point(x+w*sin(i*pi/2),y,z+d*cos(i*pi/2)) for i in range(4)]
    for s in (1,-1):
        tip=point(x,y+s*h,z)
        for i in range(4):face((ring[(i-s)%4],ring[i],tip),c)
def horn(path,c):
    prev=None
    for x,y,z,r in path:
        ring=[point(x+r*cos(i*pi/3),y,z+r*sin(i*pi/3)) for i in range(6)]
        if prev:
            for i in range(6):face((prev[i],prev[i-1],ring[i-1],ring[i]),c)
        prev=ring
for job,base,accent in [('warrior','51405a','ee4618'),('ninja','241c44','ab63ff'),('samurai','7b1728','ff3321'),('heavy','4b3236','ffb31c'),('mage','163872','41ecff'),('lancer','14605e','62ffc7')]:
    band=accent if job=='ninja' else gold
    rings([(.59,.61,0,base),(.65,.64,0,band),(.76,.62,0,base),(.81,.61,0,band),(.99,.51,0,base),(1.12,.31,0,base),(1.17,.01,0,base)])
    gem(0,.76,.64,.16,.2,.1,edge)
    gem(0,.76,.695,.092,.14,.09,accent)
    for s in (-1,1):
        if job=='warrior':
            gem(s*.56,.48,0,.082,.46,.25,gold)
            for i in range(5):gem(0,1.19-i*.045,-.02-i*.16,.14,.42-i*.029,.22,accent)
            break
        if job=='heavy':
            horn([(s*.48,.56,0,.24),(s*.8,.72,0,.19),(s*.96,1,.05,.14),(s*.91,1.37,.28,.008)],edge)
            gem(s*.58,.68,.07,.17,.31,.33,gold)
        if job=='samurai':
            horn([(0,.77,.62,.075),(s*.38,.94,.65,.12),(s*.73,1.25,.59,.085),(s*.92,1.62,.52,.003)],gold)
            for j in range(3):
                gem(s*(.6+j*.055),.54-j*.17,-.1,.12,.17,.47,base)
                gem(s*(.61+j*.055),.47-j*.17,-.1,.12,.055,.46,gold)
        if job=='lancer':
            for j in range(3):
                horn([(s*.5,.48+j*.1,.05,.11),(s*(.74-j*.06),.7+j*.19,-.22,.15),(s*(1.03-j*.1),1+j*.26,-.61,.002)],edge if j!=1 else accent)
        if job=='ninja':
            horn([(0,.67,-.48,.115),(s*.27,.65,-.79,.11),(s*.48,.79,-1.09,.07),(s*.65,.62,-1.45,.004)],accent)
    if job=='warrior':gem(-.56,.48,0,.082,.46,.25,gold)
    if job=='ninja':rings([(.02,.38,0,shadow),(.31,.585,0,shadow),(.4,.57,0,base)])
    if job=='mage':
        rings([(.64,.59,0,base),(.7,.94,0,base),(.76,.95,0,gold),(.88,.57,0,base),(1.2,.43,-.06,base),(1.25,.4,-.07,accent),(1.63,.12,-.26,base),(1.71,.01,-.44,gold)])
        gem(0,1.94,-.44,.14,.2,.14,accent)
    bake('crown-'+job)
# Pleated mantle pivoted at the neck. White panels take the discipline's tint at runtime.
for i in range(10):
    def cloth(j,t):
        return point((j-5)*(.04+t*.03),-t*(.88-abs(j-5)*.036),-t*(.23+.052*(j%2)))
    for a,b,c in [(0,.16,'fff2be'),(.16,.89,'b2b1c1' if i%2 else 'ffffff'),(.89,.95,'fff8bb'),(.95,1,'635d72')]:
        face((cloth(i,a),cloth(i+1,a),cloth(i+1,b),cloth(i,b)),c)
bake('mantle')
bpy.ops.export_scene.gltf(filepath=os.path.abspath('models/regalia.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_animations=False)
