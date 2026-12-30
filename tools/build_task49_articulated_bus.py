import bpy, math, os
from mathutils import Vector
from math import pi
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for d in bpy.data.materials: bpy.data.materials.remove(d)
OUT=os.environ.get('CITYBUS_OUT',os.path.abspath('task49-articulated-output'));os.makedirs(OUT,exist_ok=True)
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
bpy.ops.object.empty_add(type='PLAIN_AXES',location=(0,0,0));root=bpy.context.object;root.name='ArticulatedBus_Root'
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

# Original 18.2m articulated trolleybus in metres; +Y front (glTF -Z).
# All dimensions and layout are approximate from the supplied reference views.
bellows=mat('Accordion rubber',(.30,.32,.34),0,.82)
ribmat=mat('Accordion ribs',(.52,.54,.55),.1,.55)
front=group('Front_section');rear=group('Rear_section');joint=group('Accordion_joint')
axles=[6.45,1.35,-6.45]
door_intervals=[(7.38,8.86),(3.12,4.74),(-4.25,-2.62)]
sections=[(-.10,9.10,front),(-9.10,-1.35,rear)]
def subtract(lo,hi,holes):
 spans=[(lo,hi)]
 for a,b in sorted(holes):
  nxt=[]
  for x,y in spans:
   if b<=x or a>=y:nxt.append((x,y));continue
   if a>x:nxt.append((x,a))
   if b<y:nxt.append((b,y))
  spans=nxt
 return [(a,b) for a,b in spans if b-a>.04]
def sill_segment(lo,hi,side,parent):
 x=side*1.215
 box('Silver lower body',(x,(lo+hi)/2,1.00),(.116,hi-lo,.88),silver,.025,parent)
 box('Red lower skirt',(x+side*.013,(lo+hi)/2,.69),(.11,hi-lo,.27),red,.018,parent)
for lo,hi,parent in sections:
 length=hi-lo;mid=(lo+hi)/2
 box('Underframe',(0,mid,.53),(2.34,length-.10,.24),dark,.06,parent)
 box('Passenger floor',(0,mid,.72),(2.28,length-.07,.14),floor,.025,parent)
 box('Rounded roof',(0,mid,3.04),(2.55,length,.34),cream,.145,parent)
 for side in [-1,1]:
  x=side*1.215
  dh=[(a,b) for a,b in door_intervals if a>=lo and b<=hi] if side==1 else []
  wh=[(y-.69,y+.69) for y in axles if lo<y<hi]
  for a,b in subtract(lo+.06,hi-.06,dh+wh):sill_segment(a,b,side,parent)
  for a,b in wh:
   yy=(a+b)/2
   # Opaque recessed wheel tub and actual arch rim, not a flat painted wheel.
   box('Recessed wheel well',(side*.79,yy,.84),(.12,b-a,.82),dark,.025,parent)
   for k in range(16):
    aa=pi*k/16;bb=pi*(k+1)/16
    rod('Wheel arch trim',(x+side*.052,yy+.665*math.cos(aa),.51+.665*math.sin(aa)),(x+side*.052,yy+.665*math.cos(bb),.51+.665*math.sin(bb)),.035,black,parent,8)
   # Arc cap blocks fill above the curved opening.
   for k in range(12):
    a1=yy-.69+k*1.38/12;b1=a1+1.38/12
    m=(a1+b1)/2;top=.51+math.sqrt(max(0,.665**2-(m-yy)**2))
    if top<1.40:box('Arch silver filler',(x,m,(top+1.40)/2),(.112,b1-a1+.008,1.40-top),silver,.008,parent)
  for a,b in subtract(lo+.06,hi-.06,dh):
   box('Window sill',(x,(a+b)/2,1.44),(.13,b-a,.14),silver,.018,parent)
   # actual glazed openings between narrow pillars, never backed by opaque body
   n=max(1,round((b-a)/1.55))
   for j in range(n):
    l=a+(b-a)*j/n;r=a+(b-a)*(j+1)/n;span=r-l;yc=(l+r)/2
    box('Tinted panorama window',(x,yc,2.12),(.034,span-.11,1.12),glass,.012,parent)
    for yy in [l+.03,r-.03]:box('Silver window upright',(x,yy,2.10),(.13,.10,1.31),silver,.014,parent)
    for zz in [1.54,2.70]:box('Window surround',(x,yc,zz),(.12,span,.075),silver,.012,parent)
    box('Sliding division',(x+side*.02,yc,2.40),(.062,span-.08,.052),silver,.008,parent)
  box('Upper red stripe',(x,mid,2.84),(.12,length-.08,.22),red,.016,parent)
  for yy in [lo+.06,hi-.06]:box('End corner pillar',(x,yy,2.11),(.15,.14,1.43),silver,.022,parent)
  for a,b in dh:
   dg=group('Door_pair_'+str(a),doors)
   span=b-a;midD=(a+b)/2
   for j in [-1,1]:
    yy=midD+j*span/4
    box('Door glazing',(x+side*.041,yy,1.78),(.042,span/2-.12,1.84),glass,.012,dg)
    for q in [-1,1]:box('Door vertical frame',(x+side*.063,yy+q*(span/4-.035),1.78),(.085,.055,1.91),silver,.012,dg)
    for zz in [.83,2.71]:box('Door cross rail',(x+side*.064,yy,zz),(.084,span/2-.035,.08),silver,.012,dg)
    rod('Yellow door grip',(x-side*.15,yy-.16,1.18),(x-side*.15,yy+.16,1.83),.024,yellow,dg)
   box('Door header',(x,midD,2.76),(.11,span,.13),silver,.016,dg)
 # roof boxes and raised side rails
 for x in [-.98,.98]:box('Roof equipment rail',(x,mid,3.25),(.18,length-.55,.28),cream,.07,parent)
 for y in [lo+length*.28,lo+length*.70]:box('Roof electrical cover',(0,y,3.24),(1.65,1.70,.22),cream,.065,parent)
 # seat rows, clear aisle and doors
 for i in range(int((length-1.25)/.85)):
  y=lo+.65+i*.85
  if y>7.2:continue
  for side in [-1,1]:
   if side==1 and any(a-.38<y<b+.38 for a,b in dh if False):continue
   if side==1 and any(a-.35<y<b+.35 for a,b in door_intervals):continue
   for xx in [side*.58,side*.94]:
    box('Seat cushion',(xx,y,1.13),(.33,.40,.13),seat,.035,parent)
    box('Seat back',(xx,y-.20,1.40),(.32,.10,.47),seat,.040,parent)
    box('Seat support',(xx,y,.92),(.10,.12,.31),metal,.015,parent)
   if i%2==0:rod('Yellow stanchion',(side*.43,y,.80),(side*.43,y,2.73),.023,yellow,parent,10)
 for x in [-.44,.44]:rod('Ceiling grab rail',(x,lo+.23,2.72),(x,hi-.30,2.72),.025,yellow,parent)
# Open-through accordion bellows with corrugated rectangular cross section.
# A double-sided mesh with an open passenger passage and separate rotating floor.
cross=[(-1.19,.66),(-1.28,.86),(-1.28,2.80),(-1.13,3.10),(-.91,3.21),(.91,3.21),(1.13,3.10),(1.28,2.80),(1.28,.86),(1.19,.66)]
verts=[];faces=[];rings=33
for j in range(rings):
 y=-1.35+1.25*j/(rings-1);t=1.0 if j%2==0 else .94
 for x,z in cross:verts.append((x*t,y,1.85+(z-1.85)*t))
for j in range(rings-1):
 for k in range(len(cross)-1):
  i=j*len(cross)+k;faces.append((i,i+1,i+1+len(cross),i+len(cross)))
me=bpy.data.meshes.new('Bellows folded shell');me.from_pydata(verts,[],faces);me.update()
o=bpy.data.objects.new('Flexible bellows shell',me);bpy.context.collection.objects.link(o);o.parent=joint;o.data.materials.append(bellows)
for j in range(0,rings,2):
 y=-1.35+1.25*j/(rings-1)
 for (x,z),(xx,zz) in zip(cross,cross[1:]):rod('Accordion rib',(x,y,z),(xx,y,zz),.026,ribmat,joint,8)
box('Accordion passage floor',(0,-.725,.72),(2.27,1.27,.14),floor,.025,joint)
cyl('Turntable',(0,-.725,.803),.91,.036,metal,verts=48,parent=joint)
# Front and rear faces with windshield openings.
for direction,parent in [(1,front),(-1,rear)]:
 y=direction*9.01;isfront=direction==1
 box('Rounded end lower shell',(0,y,1.00),(2.51,.24,1.00),silver,.10,parent)
 box('Red lower fascia',(0,y+direction*.055,.66),(2.48,.18,.29),red,.045,parent)
 box('Bumper',(0,y+direction*.125,.49),(2.48,.21,.18),black,.045,parent)
 box('Upper fascia',(0,y,2.84),(2.50,.23,.32),frame if isfront else silver,.05,parent)
 if isfront:
  for x in [-.58,.58]:box('Cab windshield',(x,y+.047,2.10),(1.08,.042,1.32),glass,.021,parent)
  box('Windshield central pillar',(0,y+.07,2.11),(.075,.1,1.38),frame,.014,parent)
  label('Route display','CHINATOWN',(0,y+.13,2.85),.19,sign,(pi/2,0,pi),parent)
  for x in [-.86,.86]:
   box('Headlight',(x,y+.17,1.04),(.38,.06,.19),white,.025,parent)
   box('Indicator',(x,y+.17,1.27),(.25,.05,.08),amber,.015,parent)
   rod('Wiper',(x*.6,y+.12,1.46),(x*.6-.18,y+.12,2.11),.014,black,parent)
   rod('Mirror bracket',(x/abs(x)*1.22,y-.06,2.55),(x/abs(x)*1.49,y+.02,2.43),.025,frame,parent)
   box('Mirror housing',(x/abs(x)*1.49,y+.02,2.35),(.16,.17,.45),black,.035,parent)
 else:
  box('Rear service panel',(0,y-.10,2.13),(2.25,.10,1.30),silver,.06,parent)
  for x in [-1.03,1.03]:
   for z in [.69,.91,1.13,1.35]:cyl('Stacked red rear light',(x,y-.15,z),.076,.06,tail,'Y',16,parent)
  for i in range(5):box('Rear vent',(0,y-.16,1.55+i*.075),(1.06,.025,.034),frame,.008,parent)
 for x in [-1.19,1.19]:box('End pillar',(x,y,2.08),(.15,.22,1.45),silver,.035,parent)
# Driver station and cabin open aisle.
box('Driver chair',(-.70,7.93,1.16),(.47,.46,.17),seat,.045,front)
box('Driver backrest',(-.70,7.72,1.46),(.46,.13,.55),seat,.045,front)
box('Dashboard',(-.62,8.62,1.33),(1.02,.47,.27),dark,.05,front)
rod('Steering column',(-.65,8.44,1.39),(-.65,8.21,1.63),.041,metal,front)
bpy.ops.mesh.primitive_torus_add(major_radius=.185,minor_radius=.022,major_segments=24,minor_segments=8,location=(-.65,8.21,1.63),rotation=(.48,0,0));use(bpy.context.object,black,'Steering wheel',front)
# Three independent axles, six named wheel pivots.
for axle,y in zip(['front','middle','rear'],axles):
 for side in [-1,1]:
  wp=group('Wheel_'+axle+'_'+('right' if side>0 else 'left'),root,(side*1.03,y,.51))
  cyl('Tire',(0,0,0),.51,.30,black,'X',32,wp)
  cyl('Chrome rim',(side*.168,0,0),.31,.055,metal,'X',32,wp)
  cyl('Hub',(side*.205,0,0),.13,.055,dark,'X',20,wp)
  for i in range(8):
   a=2*pi*i/8;cyl('Lug',(side*.215,.21*math.cos(a),.21*math.sin(a)),.021,.022,black,'X',10,wp)
# Twin low-profile trolley poles on the rear roof; yellow as in reference.
for x in [-.38,.38]:
 cyl('Trolley swivel',(x,-2.42,3.47),.24,.16,metal,parent=rear)
 rod('Trolley pole',(x,-2.42,3.56),(x*1.2,-8.85,4.40),.032,yellow,rear)
 rod('Pole shoe',(x*1.2,-8.85,4.40),(x*1.2,-9.03,4.43),.044,black,rear)
 rod('Pole spring',(x,-2.22,3.55),(x,-3.27,3.70),.036,metal,rear)
for s in [-1,1]:
 for y in [6.2,-6.4]:label('Livery lettering','CLEAN AIR',(s*1.285,y,2.84),.125,cream,(pi/2,0,s*pi/2),details)
# Batch by parent and material to keep draw calls reasonable.
batches={}
for o in list(bpy.data.objects):
 if o.type=='MESH' and len(o.data.materials)==1:batches.setdefault((o.parent,o.data.materials[0]),[]).append(o)
for (parent,material),objs in batches.items():
 if len(objs)<2:continue
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join()
 bpy.context.object.name=parent.name+'_'+material.name
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
 if o.type in {'MESH','EMPTY'}:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT+'/Task49_ArticulatedBus.glb',export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_texcoords=False)
# Studio preview not included in GLB.
ground=mat('Studio ground',(.12,.16,.18),0,.73)
box('Ground',(0,0,-.09),(200,200,.1),ground,0,group('Preview_only',None))
bpy.context.scene.world.color=(.30,.30,.30)
def area(name,loc,power,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,1.5))-o.location).to_track_quat('-Z','Y').to_euler()
area('Key',(10,8,13),2400,10);area('Fill',(-8,2,8),1700,9);area('Rim',(1,-11,10),2300,8)
bpy.ops.object.camera_add(location=(12,13,8.3));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.8))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=21.3;bpy.context.scene.camera=cam
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False;sc.render.resolution_x=1200;sc.render.resolution_y=760;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.render.filepath=OUT+'/Task49_ArticulatedBus_Preview.png';sc.view_settings.view_transform='AgX'
bpy.ops.render.render(write_still=True)
