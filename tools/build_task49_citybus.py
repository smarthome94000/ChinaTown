import bpy, math, os
from mathutils import Vector
from math import pi
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for d in bpy.data.materials: bpy.data.materials.remove(d)
OUT=os.environ.get('CITYBUS_OUT',os.path.abspath('task49-citybus-output'));os.makedirs(OUT,exist_ok=True)
def mat(name,c,metal=0,rough=.5,alpha=1):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*c,1);n.inputs['Metallic'].default_value=metal;n.inputs['Roughness'].default_value=rough;n.inputs['Alpha'].default_value=alpha;m.diffuse_color=(*c,alpha)
 if alpha<1: m.surface_render_method='DITHERED'
 return m
silver=mat('Warm silver body',(.61,.65,.67),.43,.3)
red=mat('Transit red',(.62,.025,.037),.1,.35)
cream=mat('Roof ivory',(.82,.83,.80),.12,.36)
black=mat('Rubber and seals',(.019,.024,.028),0,.69)
dark=mat('Dark graphite interior',(.09,.11,.125),.08,.52)
floor=mat('Non-slip floor',(.18,.19,.20),0,.9)
glass=mat('Clear light blue glass',(.36,.64,.72),0,.19,.22)
frame=mat('Window frames',(.055,.073,.08),.42,.38)
metal=mat('Brushed aluminum',(.48,.54,.56),.75,.29)
seat=mat('Blue fabric seats',(.035,.17,.28),0,.75)
yellow=mat('Safety yellow',(.95,.61,.035),.1,.4)
white=mat('White lamps',(.96,.93,.79),.1,.27)
amber=mat('Amber lenses',(.9,.36,.04),.2,.31)
tail=mat('Red lenses',(.9,.035,.07),.25,.3)
sign=mat('Destination amber',(.96,.57,.08),0,.42)
inter=mat('Interior walls',(.66,.69,.66),0,.65)
bpy.ops.object.empty_add(type='PLAIN_AXES',location=(0,0,0));root=bpy.context.object;root.name='CityBus_Root'
def group(name,parent=root,loc=(0,0,0)):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=loc;return o
body=group('Body'); cabin=group('Interior'); glazing=group('Glazing'); details=group('Exterior_details'); doors=group('Door_assemblies'); roof=group('Roof_equipment')
def use(o,m,name,parent):
 o.name=name;o.data.materials.append(m);o.parent=parent;return o
def box(name,loc,dim,m,bevel=0,parent=body):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  mod=o.modifiers.new('Soft edge','BEVEL');mod.width=bevel;mod.segments=2;mod.limit_method='ANGLE';bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=mod.name)
  o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return use(o,m,name,parent)
def cyl(name,loc,r,depth,m,axis='Z',verts=24,parent=details):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=loc);o=bpy.context.object
 if axis=='X':o.rotation_euler[1]=pi/2
 elif axis=='Y':o.rotation_euler[0]=pi/2
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return use(o,m,name,parent)
def rod(name,a,b,r,m,parent=details,verts=12):
 a,b=Vector(a),Vector(b);o=cyl(name,(a+b)/2,r,(b-a).length,m,verts=verts,parent=parent);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def label(name,txt,loc,size,m,rot,parent=details):
 curve=bpy.data.curves.new(name,'FONT');curve.body=txt;curve.align_x='CENTER';curve.align_y='CENTER';curve.size=size;curve.extrude=.0008
 o=bpy.data.objects.new(name,curve);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.parent=parent;o.data.materials.append(m)
 bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False);return o
# Dimensions 12.2 x 2.55; front +Y. Open upper side wall, no opaque body behind glazing.
L=12.2; W=2.55; xside=1.235; zlo=1.46; zhi=2.85
box('Chassis plank',(0,0,.56),(2.40,11.94,.28),dark,.09)
box('Cabin floor',(0,0,.74),(2.30,11.8,.14),floor,.025,cabin)
box('Roof crown',(0,0,3.02),(2.55,12.2,.33),cream,.15)
# continuous side skirts with wheel arch recess via segmented panels
axles=[3.78,-3.60]; gaps=[(-4.27,-2.93),(3.11,4.45)]
for side in [-1,1]:
 x=side*xside
 for lo,hi in [(-6.02,gaps[0][0]),(gaps[0][1],gaps[1][0]),(gaps[1][1],6.02)]:
  box('Lower silver panel',(x,(lo+hi)/2,.98),(.10,hi-lo,.89),silver,.035)
  box('Lower red skirt',(x+side*.012,(lo+hi)/2,.69),(.10,hi-lo,.28),red,.02)
 # strip above wheel void
 box('Side window sill',(x,0,1.36),(.12,12.02,.22),silver,.025)
 box('Roof red band',(x,0,2.87),(.115,12.03,.22),red,.025)
 # panels over wheel, leave real arch openings
 for y in axles:
  box('Wheel arch upper panel',(x,y,1.23),(.11,1.35,.22),silver,.025)
  # arch trim as segmented arc
  for i in range(13):
   a=math.radians(12+i*12);b=math.radians(24+i*12)
   rod('Wheel arch rim',(x+side*.064,y+.67*math.cos(a),.50+.67*math.sin(a)),(x+side*.064,y+.67*math.cos(b),.50+.67*math.sin(b)),.035,black)
 # side window sections; right side has two real glazed door panels
 sections=([(-5.86,-4.62,'win'),(-4.55,-2.96,'win'),(-2.88,-1.25,'win'),(-1.17,.49,'win'),(.57,2.16,'win'),(2.24,3.85,'win'),(3.93,5.88,'win')] if side<0 else [(-5.86,-4.61,'win'),(-4.54,-2.91,'win'),(-2.84,-1.29,'door'),(-1.22,.37,'win'),(.44,2.03,'win'),(2.10,3.69,'win'),(3.76,5.85,'door')])
 for j,(a,b,kind) in enumerate(sections):
  mid=(a+b)/2; span=b-a
  if kind=='door':
   dg=group('Rear_door' if mid<0 else 'Front_door',doors,(0,0,0));bottom=.79;top=2.76
   # Cut the lower shell at door area visually by colored door skin and glass above, independent leaf meshes.
   for k in [-1,1]:
    yc=mid+k*span/4
    box('Door leaf lower skin',(x+side*.048,yc,1.08),(.074,span/2-.035,.58),dark,.018,dg)
    box('Door glass',(x+side*.052,yc,1.95),(.036,span/2-.18,1.23),glass,.008,dg)
    for yy in [yc-(span/2-.07)/2,yc+(span/2-.07)/2]:
     box('Door vertical frame',(x+side*.07,yy,1.79),(.085,.07,1.91),frame,.012,dg)
    for zz in [1.34,2.59]:
     box('Door horizontal frame',(x+side*.07,yc,zz),(.085,span/2-.04,.08),frame,.01,dg)
    rod('Door hand grip',(x-side*.06,yc-.12,1.35),(x-side*.06,yc-.12,1.86),.025,yellow,dg)
   box('Door header',(x+side*.06,mid,2.77),(.09,span,.16),frame,.017,dg)
  else:
   box('Side glass',(x,mid,2.16),(.034,span-.10,1.21),glass,.012,glazing)
   for yy in [a+.025,b-.025]:box('Window upright',(x,yy,2.15),(.12,.105,1.39),frame,.015)
   for zz in [1.50,2.80]:box('Window edge',(x,mid,zz),(.13,span,.09),frame,.012)
   box('Sliding window division',(x+side*.025,mid,2.46),(.055,span,.055),frame,.009)
 # edge posts
 for yy in [-5.97,5.97]:box('Corner pillar',(x,yy,2.12),(.16,.17,1.48),silver,.026)
# Front and rear without solid backing to windshields
for s in [-1,1]:
 y=s*6.0;front=s==1
 box('Front lower nose' if front else 'Rear lower body',(0,y,1.0),(2.51,.20,.96),silver,.08)
 box('Red bumper band',(0,y+s*.025,.67),(2.52,.16,.30),red,.06)
 box('Upper destination housing' if front else 'Rear cap',(0,y,2.82),(2.50,.19,.31),frame,.04)
 if front:
  for xx in [-.58,.58]:
   box('Front windshield',(xx,y+s*.05,2.06),(1.08,.035,1.34),glass,.018,glazing)
  box('Windshield divider',(0,y+s*.06,2.06),(.075,.10,1.38),frame,.015)
  label('Destination display','CHINATOWN',(0,y+s*.11,2.84),.20,sign,(pi/2,0,pi))
  for x in [-.83,.83]:
   box('Headlamp housing',(x,y+.11,1.03),(.47,.10,.23),black,.035,details)
   box('Headlamp',(x,y+.18,1.03),(.37,.035,.15),white,.025,details)
   box('Front indicator',(x,y+.17,1.26),(.28,.035,.08),amber,.014,details)
  for xx in [-.52,.52]:
   rod('Wiper arm',(xx,y+.10,1.45),(xx-.22,y+.10,2.05),.016,black)
   rod('Wiper blade',(xx-.32,y+.11,2.05),(xx+.08,y+.11,2.05),.012,black)
  box('Front bumper',(0,y+.13,.56),(2.43,.16,.16),black,.035,details)
 else:
  box('Rear window',(0,y-.06,2.15),(2.10,.034,1.12),glass,.015,glazing)
  for x in [-1.02,1.02]:
   for zz,m in [(1.27,tail),(1.06,amber),(.85,tail)]:cyl('Rear lamp',(x,y-.16,zz),.084,.045,m,'Y',20)
  box('Rear ventilation grille',(0,y-.115,1.17),(1.25,.06,.48),frame,.025,details)
  for z in [1.02,1.10,1.18,1.26,1.34]:box('Grille slat',(0,y-.155,z),(1.14,.022,.021),metal,0,details)
 # end windshield frame
 for x in [-1.19,1.19]:box('End pillar',(x,y,2.13),(.16,.19,1.49),silver,.035)
 box('End window sill',(0,y,1.46),(2.49,.18,.12),frame,.025)
# Wheels separate parent pivots at axle centers (mesh origins zero relative to their own pivot).
for ai,y in enumerate(axles):
 for side in [-1,1]:
  wp=group('Wheel_'+('front' if ai==0 else 'rear')+'_'+('right' if side>0 else 'left'),root,(side*1.03,y,.51))
  tire=cyl('Tire',(0,0,0),.51,.30,black,'X',32,wp)
  rim=cyl('Wheel rim',(side*.166,0,0),.295,.055,metal,'X',32,wp)
  cyl('Hub',(side*.20,0,0),.13,.055,dark,'X',20,wp)
  for i in range(8):
   a=2*pi*i/8;cyl('Wheel lug',(side*.208,.205*math.cos(a),.205*math.sin(a)),.025,.022,black,'X',10,wp)
# Interior, passenger seats with aisle, front driver station
for row,y in enumerate([3.15,2.20,1.26,.32,-.63,-1.58,-2.53,-3.48,-4.43]):
 for side in [-1,1]:
  if side==1 and (y>2.6 or y<-.9 and y>-2.7):continue
  for xx in [side*.58,side*.95]:
   box('Seat bracket',(xx,y,.95),(.085,.07,.36),metal,.015,cabin)
   box('Seat cushion',(xx,y,1.15),(.34,.43,.13),seat,.045,cabin)
   box('Seat back',(xx,y-.21,1.43),(.34,.11,.48),seat,.045,cabin)
   box('Seat grab handle',(xx,y-.24,1.69),(.28,.08,.055),yellow,.018,cabin)
# driver platform, real wheel, instrument console
box('Driver platform',(-.66,4.85,.84),(.85,1.4,.17),floor,.02,cabin)
box('Driver seat base',(-.68,4.63,1.07),(.43,.45,.32),dark,.04,cabin)
box('Driver seat',(-.68,4.63,1.26),(.48,.48,.15),seat,.055,cabin)
box('Driver backrest',(-.68,4.39,1.51),(.46,.15,.57),seat,.06,cabin)
box('Driver dashboard',(-.63,5.58,1.30),(.85,.52,.25),dark,.06,cabin)
rod('Steering column',(-.63,5.34,1.40),(-.63,5.10,1.66),.045,metal,cabin)
bpy.ops.mesh.primitive_torus_add(major_radius=.19,minor_radius=.022,major_segments=32,minor_segments=8,location=(-.63,5.10,1.66),rotation=(.48,0,0));use(bpy.context.object,black,'Steering wheel',cabin)
# standing rails and interior roof lights
for x in [-.48,.48]:
 rod('Overhead rail',(x,-5.27,2.64),(x,4.10,2.64),.026,yellow,cabin)
 for y in [-4.7,-3.0,-.85,1.4,3.4]:
  rod('Stanchion',(x,y,.83),(x,y,2.68),.026,yellow,cabin)
 for y in [-4.7,-3.3,-1.9,-.5,.9,2.3,3.7]:box('Cabin light',(x*1.2,y,2.83),(.18,.90,.045),white,.014,cabin)
box('Rear inside bulkhead',(0,-5.68,1.0),(2.27,.12,.42),inter,.015,cabin)
# roof electrical equipment & dual trolley poles
box('Roof electrical housing',(0,-.5,3.34),(1.63,4.10,.34),dark,.11,roof)
box('Front HVAC housing',(0,3.52,3.30),(1.72,2.1,.24),cream,.08,roof)
for y in [2.90,3.18,3.46,3.74,4.02]:box('HVAC vent',(0,y,3.43),(1.36,.10,.02),frame,.009,roof)
for x in [-.37,.37]:
 cyl('Pole base',(x,-1.45,3.55),.23,.18,metal,parent=roof)
 rod('Trolley pole',(x,-1.45,3.67),(x*1.40,-5.72,3.93),.033,frame,roof)
 rod('Pole end shoe',(x*1.4,-5.72,3.93),(x*1.4,-5.91,3.98),.045,metal,roof)
 rod('Pole spring',(x,-1.30,3.60),(x,-2.10,3.71),.04,metal,roof)
# side mirrors
for s in [-1,1]:
 rod('Mirror bracket',(s*1.23,5.62,2.57),(s*1.52,5.88,2.50),.026,frame)
 box('Mirror shell',(s*1.52,5.88,2.35),(.16,.19,.48),black,.04,details)
 box('Mirror glass',(s*1.52,5.77,2.35),(.13,.028,.38),metal,.022,details)
# side lettering on lower body
for s in [-1,1]:
 label('Side bus lettering','CITY  BUS',(s*1.305,-.15,1.12),.23,cream,(pi/2,0,s*pi/2))
# Batch static geometry by parent and material while retaining independent wheel/door pivots.
batches={}
for o in list(bpy.data.objects):
 if o.type=='MESH' and len(o.data.materials)==1:
  k=(o.parent, o.data.materials[0]);batches.setdefault(k,[]).append(o)
for (parent,material),objs in batches.items():
 if len(objs)<2:continue
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0]
 bpy.ops.object.join()
 combined=bpy.context.object;combined.name=parent.name+'_'+material.name

# Export model only, with named hierarchy and PBR alpha materials.
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
 if o.type in {'MESH','EMPTY'}:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT+'/Task49_CityBus.glb',export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_texcoords=False)
# render exterior, no environment included in exported GLB
ground=mat('Studio ground',(.17,.20,.22),0,.75)
box('Ground',(0,0,-.09),(200,200,.1),ground,0,group('Preview_only',None))
world=bpy.context.scene.world;world.color=(.24,.24,.24)
def area(name,loc,power,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,1.5))-o.location).to_track_quat('-Z','Y').to_euler()
area('Key',(8,7,11),1700,8);area('Fill',(-7,2,7),1300,7);area('Rim',(1,-9,8),1800,6)
bpy.ops.object.camera_add(location=(10.9,15.3,8.8));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.65))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=15.4;bpy.context.scene.camera=cam
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=False;sc.render.resolution_x=1150;sc.render.resolution_y=800;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.render.filepath=OUT+'/Task49_CityBus_Preview.png';sc.view_settings.view_transform='AgX'
bpy.ops.render.render(write_still=True)
