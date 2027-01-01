import bpy, math, sys
from mathutils import Vector, Quaternion
from pathlib import Path
from math import sin,cos,pi
OUT=Path(sys.argv[sys.argv.index('--')+1]); OUT.mkdir(exist_ok=True,parents=True)
# The reference silhouettes, colors and distinctive outfit motifs are reinterpreted as rounded original meshes.
def make_avatar(name,black=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    def mat(name,col,rough=.64,metal=0):
        m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
        p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
        return m
    skin=mat('Warm skin',(.61,.38,.18) if black else (.63,.40,.24),.56)
    skinwarm=mat('Ear and lips',(.46,.20,.115) if black else (.48,.24,.16))
    hair=mat('Dark hair',(.018,.018,.026) if black else (.035,.020,.012),.42)
    hairhi=mat('Hair highlights',(.042,.044,.059) if black else (.067,.039,.023),.45)
    white=mat('Eye whites',(.91,.89,.83),.32);iris=mat('Brown iris',(.12,.065,.033),.33); pupil=mat('Pupil',(.009,.009,.013),.25)
    highlight=mat('Eye catchlight',(.98,.98,1),.18)
    jacket=mat('Black charcoal shirt' if black else 'Deep navy jacket',(.024,.027,.034) if black else (.009,.032,.135),.7)
    shirt=mat('Black inner fabric' if black else 'Blue undershirt',(.052,.055,.065) if black else (.022,.085,.29),.75)
    trim=mat('Contrast trim',(.075,.078,.09) if black else (.028,.052,.12))
    pants=mat('Dark trousers',(.024,.025,.03) if black else (.036,.054,.079),.8)
    sole=mat('Rubber soles',(.19,.205,.22) if black else (.095,.105,.12),.75)
    shoe=mat('Sneakers',(.045,.05,.058),.62);silver=mat('Metal accents',(.44,.49,.55),.3,.65);cyan=mat('Cyan necklace accents',(.05,.58,.65),.26,.28)
    arm=bpy.data.armatures.new(name+' Skeleton');rig=bpy.data.objects.new(name+' Rig',arm);bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    spec={}
    def bone(n,h,t,parent=None):
        b=arm.edit_bones.new(n);b.head=h;b.tail=t
        if parent:b.parent=arm.edit_bones[parent]
        spec[n]=(Vector(h),Vector(t));return b
    bone('hips',(0,0,.91),(0,0,1.04))
    bone('spine',(0,0,1.04),(0,0,1.22),'hips')
    bone('chest',(0,0,1.22),(0,0,1.44),'spine')
    bone('neck',(0,0,1.44),(0,0,1.535),'chest')
    bone('head',(0,0,1.535),(0,0,1.775),'neck')
    for side,s in [('left',1),('right',-1)]:
        bone(side+'Shoulder',(s*.09,0,1.43),(s*.205,0,1.425),'chest')
        bone(side+'UpperArm',(s*.205,0,1.425),(s*.294,0,1.18),side+'Shoulder')
        bone(side+'LowerArm',(s*.294,0,1.18),(s*.325,-.015,.955),side+'UpperArm')
        bone(side+'Hand',(s*.325,-.015,.955),(s*.339,-.025,.81),side+'LowerArm')
        bone(side+'UpperLeg',(s*.106,0,.935),(s*.112,0,.52),'hips')
        bone(side+'LowerLeg',(s*.112,0,.52),(s*.117,0,.115),side+'UpperLeg')
        bone(side+'Foot',(s*.117,0,.115),(s*.117,-.12,.05),side+'LowerLeg')
    bpy.ops.object.mode_set(mode='OBJECT')
    objs=[]
    def bind(o,weights):
        # Weights are one dictionary per vertex or one bone name for rigid accessories.
        if isinstance(weights,str):weights=[{weights:1.0}]*len(o.data.vertices)
        for n in set(k for w in weights for k in w):
            g=o.vertex_groups.new(name=n)
            for i,w in enumerate(weights):
                if w.get(n,0)>0:g.add([i],w[n],'REPLACE')
        o.parent=rig;mod=o.modifiers.new('Humanoid deformation','ARMATURE');mod.object=rig
        objs.append(o);return o
    def mesh(n,verts,faces,mats,weights,indices=None):
        me=bpy.data.meshes.new(n);me.from_pydata(verts,[],faces);me.update()
        o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o)
        for m in mats:me.materials.append(m)
        for i,p in enumerate(me.polygons):
            p.use_smooth=True
            if indices:p.material_index=indices[i]
        return bind(o,weights)
    def ell(n,loc,scale,material,bn,seg=20,rings=14):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=loc)
        o=bpy.context.object;o.name=n;o.scale=scale
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        o.data.materials.append(material)
        for p in o.data.polygons:p.use_smooth=True
        return bind(o,bn)
    def loft(n,ringdata,mats,weightsFor,materialFor=lambda i,j:0,N=24):
        # Horizontal ellipse ring data: x,y,z, transverse radii.
        v=[];w=[];f=[];mi=[]
        for i,(x,y,z,rx,ry) in enumerate(ringdata):
            for j in range(N):
                a=2*pi*j/N;v.append((x+rx*cos(a),y+ry*sin(a),z));w.append(weightsFor(i))
        for i in range(len(ringdata)-1):
            for j in range(N):
                k=i*N+j;q=i*N+(j+1)%N
                f.append((k,q,q+N,k+N));mi.append(materialFor(i,j))
        f += [tuple(reversed(range(N))),tuple(range((len(ringdata)-1)*N,len(ringdata)*N))];mi += [0,0]
        return mesh(n,v,f,mats,w,mi)
    def mix(a,b,t):return {a:1-t,b:t}
    # Main tailored, rounded torso; open blue jacket represented by its blue inset and dark jacket panels.
    data=[(0,0,.88,.142,.095),(0,0,.93,.164,.108),(0,0,1.02,.163,.104),(0,0,1.10,.155,.100),(0,0,1.21,.172,.112),(0,0,1.31,.194,.123),(0,0,1.39,.215,.114),(0,0,1.44,.19,.095),(0,0,1.47,.085,.067)]
    tw=[{'hips':1},{'hips':1},mix('hips','spine',.35),{'spine':1},mix('spine','chest',.5),{'chest':1},{'chest':1},{'chest':1},mix('chest','neck',.2)]
    def shirtmat(i,j):
        a=2*pi*(j+.5)/32
        if i==0:return 2
        if not black and sin(a)<-.88:return 1
        return 0
    loft('Tailored rounded jacket' if not black else 'Rounded dark shirt',data,[jacket,shirt,trim],lambda i:tw[i],shirtmat,N=32)
    loft('Rounded trouser waist and pelvis',[(0,0,.862,.151,.079),(0,0,.89,.188,.099),(0,0,.93,.201,.103),(0,0,.957,.190,.098),(0,0,.97,.167,.088)],[pants],lambda i:{'hips':1},N=32)
    ell('Neck',(0,0,1.49),(.061,.055,.086),skin,'neck')
    # Legs: continuous cross sections weighted across knees, independently controlled feet.
    for side,s in [('left',1),('right',-1)]:
        x=s*.108
        rings=[(s*.117,0,.105,.058,.058),(s*.117,0,.15,.063,.069),(s*.116,0,.23,.066,.068),(s*.115,0,.35,.078,.076),(s*.113,0,.46,.076,.078),(s*.112,0,.52,.077,.077),(s*.112,0,.57,.081,.081),(x,0,.69,.09,.085),(x,0,.83,.10,.096),(x,0,.915,.102,.10),(x,0,.95,.095,.085)]
        L=side+'LowerLeg';U=side+'UpperLeg';weights=[{L:1},{L:1},{L:1},{L:1},mix(L,U,.15),mix(L,U,.5),mix(L,U,.85),{U:1},{U:1},{U:1},{U:1}]
        loft(side+' smooth trousers',rings,[pants],lambda i:weights[i])
        ell(side+' sneaker', (s*.117,-.061,.075),(.082,.145,.068),shoe,side+'Foot')
        ell(side+' sole',(s*.117,-.063,.022),(.084,.149,.022),sole,side+'Foot')
        ell(side+' sneaker toe detail',(s*.117,-.155,.066),(.067,.042,.033),trim,side+'Foot')
        # Arms in the rest pose angle gently outwards; sleeve/forearm is one continuously skinned mesh.
        def aring(z,rx,ry):
            if z>=1.18:x=s*(.205+(1.425-z)*.089/.245); y=0
            else:x=s*(.294+(1.18-z)*.031/.225);y=-(1.18-z)*.015/.225
            return x,y,z,rx,ry
        zs=[.955,.98,1.005,1.055,1.115,1.155,1.18,1.205,1.245,1.30,1.365,1.405,1.435,1.455]
        rs=[(.043,.039),(.046,.041),(.05,.046),(.057,.052),(.062,.055),(.061,.056),(.062,.058),(.063,.059),(.067,.063),(.074,.069),(.080,.075),(.077,.076),(.064,.065),(.039,.045)]
        weights=[]
        for z in zs:
            upper=max(0,min(1,(z-1.135)/.09));weights.append(mix(side+'LowerArm',side+'UpperArm',upper))
        def sleeve(i,j):
            mid=(zs[i]+zs[i+1])*.5
            if black:return 0 if mid>=1.30 else 2 if mid>=1.28 else 1
            return 0 if mid>=1.01 else 2 if mid>=.985 else 1
        loft(side+' continuous bendable arm',[aring(z,*r) for z,r in zip(zs,rs)],[jacket,skin,trim],lambda i:weights[i],sleeve,N=24)
        hand=side+'Hand'
        ell(side+' hand palm',(s*.333,-.014,.919),(.044,.031,.057),skin,hand)
        # Separate fingers remain attached to the wrist bone, not independently tracked yet.
        for j in range(4):
            x=s*.333+(j-1.5)*.019
            ell(side+' finger '+str(j+1),(x,-.015,.87+abs(j-1.5)*.003),(.0105,.017,.038-abs(j-1.5)*.004),skin,hand,12,10)
        ell(side+' thumb',(s*.288,-.034,.908),(.014,.024,.037),skin,hand,14,10)
    # Human-style rounded head silhouette with narrower chin and curved cheekbones.
    headrings=[(0,-.008,1.515,.052,.058),(0,-.009,1.53,.078,.074),(0,-.004,1.56,.099,.087),(0,0,1.60,.115,.098),(0,.002,1.655,.12,.102),(0,.009,1.70,.114,.104),(0,.012,1.745,.087,.083),(0,.012,1.775,.035,.044),(0,.012,1.78,.006,.006)]
    loft('Rounded face and skull',headrings,[skin],lambda i:{'head':1},N=40)
    for s in (-1,1):
        ell('Ear',(s*.116,.002,1.625),(.022,.025,.039),skin,'head')
        ell('Ear inner',(s*.128,-.012,1.626),(.010,.010,.022),skinwarm,'head',14,10)
        x=s*.046
        ell('Eye white',(x,-.094,1.652),(.030,.010,.019),white,'head')
        ell('Iris',(x,-.103,1.651),(.013,.007,.015),iris,'head')
        ell('Pupil',(x,-.109,1.651),(.0065,.003,.009),pupil,'head',14,10)
        ell('Catchlight',(x-.003,-.112,1.657),(.003,.002,.003),highlight,'head',12,8)
        ob=ell('Eyebrow',(x,-.095,1.683),(.031,.007,.006),hair,'head',16,10)
        ob.rotation_euler.y=s*.12
    ell('Nose bridge',(0,-.101,1.633),(.017,.019,.035),skin,'head')
    ell('Nose tip',(0,-.117,1.615),(.023,.020,.016),skin,'head')
    ell('Lower lip',(0,-.092,1.574),(.030,.007,.005),skinwarm,'head')
    ell('Mouth line',(0,-.098,1.580),(.032,.0028,.0032),skinwarm,'head',20,10)
    # Sculpted cap with asymmetric front hairline, sideburns and subtle tapered hair locks.
    v=[];fs=[];midx=[];N=56;R=14
    for i in range(R+1):
        t=i/R
        for j in range(N):
            a=2*pi*j/N
            front=max(0,-sin(a)); back=max(0,sin(a))
            limit=1.82-.72*front+.25*back
            if black:limit+=.33*front*max(0,cos(a))**1.7
            else:limit+=.23*front*max(0,-cos(a))**1.6
            theta=.015+t*limit
            v.append((.124*sin(theta)*cos(a),.012+.113*sin(theta)*sin(a),1.66+.128*cos(theta)))
    for i in range(R):
        for j in range(N):
            k=i*N+j;q=i*N+(j+1)%N;fs.append((k,k+N,q+N,q));midx.append(1 if j%11==0 else 0)
    mesh('Sculpted swept hair',v,fs,[hair,hairhi],'head',midx)
    for s in (-1,1):
        ell('Sideburn',(s*.112,.001,1.655),(.012,.044,.036),hair,'head',16,10)
    # Rounded collar trim and outfit identifiers based on references.
    if not black:
        for s in [-1,1]:
            ob=ell('Jacket lapel',(s*.067,-.110,1.36),(.021,.011,.097),trim,'chest');ob.rotation_euler.y=s*.26
        for z in [1.10,1.19,1.28]:
            ell('Jacket metal fastening',(.074,-.112,z),(.008,.005,.008),silver,'spine' if z<1.21 else 'chest',12,8)
    else:
        for i in range(9):
            t=i/8;x=-.115+t*.23;z=1.13+t*.25
            ob=ell('Diagonal cyan outfit accent',(x,-.119,z),(.018,.009,.018),cyan if i%3==1 else silver,'spine' if z<1.23 else 'chest',12,8)
            ob.rotation_euler.y=.65
    # Consolidate the many modeled components into one skinned mesh. Material primitives
    # maintain outfit colors while reducing scene nodes and draw submissions.
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.join()
    joined=bpy.context.object;joined.name=name+' Character Mesh'
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    # Build complete independent pose animation clips; every keyed joint uses rest-local axes.
    bpy.context.view_layer.objects.active=rig
    for o in bpy.context.selected_objects:o.select_set(False)
    rig.select_set(True)
    scene=bpy.context.scene;scene.render.fps=30
    def pose(bn,axis,ang):
        pb=rig.pose.bones[bn];pb.rotation_mode='QUATERNION'
        local=pb.bone.matrix_local.to_quaternion().inverted() @ Vector(axis)
        pb.rotation_quaternion=Quaternion(local,ang)
    def reset():
        for pb in rig.pose.bones:pb.rotation_mode='QUATERNION';pb.rotation_quaternion=Quaternion();pb.location=(0,0,0)
    slots=[]
    def clip(n,frames,func):
        action=bpy.data.actions.new(n);rig.animation_data_create();rig.animation_data.action=action
        for frame,p in frames:
            reset();func(p)
            for pb in rig.pose.bones:
                pb.keyframe_insert('rotation_quaternion',frame=frame,group=pb.name)
                if pb.name=='hips':pb.keyframe_insert('location',frame=frame,group=pb.name)
        # stash actions as independent NLA tracks for GLB exporter
        rig.animation_data.action=None;tr=rig.animation_data.nla_tracks.new();tr.name=n;st=tr.strips.new(n,1,action);tr.mute=True
        slots.append(tr)
    X=(1,0,0);Y=(0,1,0);Z=(0,0,1)
    def idle(p):
        pose('head',Z,.065*sin(p));pose('chest',Y,.010*sin(p))
    clip('Idle',[(1,0),(16,pi),(31,2*pi)],idle)
    def locomote(p,amp):
        for side,s in [('left',1),('right',-1)]:
            wave=s*sin(p)
            pose(side+'UpperLeg',X,-amp*wave)
            pose(side+'LowerLeg',X,-max(0,-wave)*amp*1.15)
            pose(side+'Foot',X,max(0,-wave)*amp*.26)
            pose(side+'UpperArm',X,amp*.75*wave)
            pose(side+'LowerArm',X,.18+max(0,wave)*amp*.5)
        pose('chest',Z,.045*sin(p))
    clip('Walk',[(1+i*4,2*pi*i/8) for i in range(9)],lambda p:locomote(p,.42))
    clip('Run',[(1+i*3,2*pi*i/8) for i in range(9)],lambda p:locomote(p,.72))
    def wave(p):
        # right arm raised outward, forearm flexes independently, wrist turns
        pose('rightUpperArm',Y,2.10*p[0]);pose('rightLowerArm',Y,.62*p[0]+.30*p[1]);pose('rightHand',Y,.26*p[1]);pose('head',Y,-.06*p[0])
    clip('Wave',[(1,(0,0)),(12,(1,0)),(20,(1,1)),(28,(1,-1)),(36,(1,1)),(44,(1,-1)),(56,(0,0))],wave)
    def crouch(p):
        pb=rig.pose.bones['hips'];pb.location=pb.bone.matrix_local.to_quaternion().inverted()@Vector((0,0,-.24*p))
        for side in ('left','right'):
            pose(side+'UpperLeg',X,-.65*p);pose(side+'LowerLeg',X,1.15*p);pose(side+'Foot',X,-.5*p)
    clip('Crouch',[(1,0),(16,1),(46,1),(61,0)],crouch)
    def reach(p):
        pose('leftUpperArm',X,-1.0*p);pose('leftLowerArm',X,-.50*p);pose('rightUpperArm',X,-.65*p);pose('rightLowerArm',X,-.65*p)
    clip('Reach',[(1,0),(16,1),(42,1),(60,0)],reach)
    reset();scene.frame_set(1)
    # GLB export uses animated bone weights and standard materials, no runtime dependencies.
    for tr in slots:tr.mute=False
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_apply=False)
    print('SAVED',name,'bones',len(arm.bones),'mesh objects',1,flush=True)
for n,b in [('BlueBoy_Refined',False),('BlackBoy_Refined',True)]:make_avatar(n,b)
