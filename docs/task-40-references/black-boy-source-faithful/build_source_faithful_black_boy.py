"""Build original user-provided 64x32 skin into an articulated glTF 2.0 GLB."""
from pathlib import Path
import struct, json, math, io, sys
from PIL import Image
src=Path(sys.argv[1]); dst=Path(sys.argv[2])
im=Image.open(src).convert('RGBA')
assert im.size in [(64,32),(64,64)], im.size
H=im.height; modern=H==64; name=dst.stem
png=io.BytesIO(); im.save(png,format='PNG')
S=1.76/32
nodes=[{"name":name,"children":[1,2]},{"name":name+"_Mesh","mesh":0,"skin":0},{"name":"hips","translation":[0,12*S,0]}]
positions={'hips':(0,12,0)}; jointids={'hips':2}
def bone(name,parent,xyz):
    i=len(nodes); jointids[name]=i; positions[name]=xyz
    nodes.append({'name':name,'translation':[(a-b)*S for a,b in zip(xyz,positions[parent])]})
    nodes[jointids[parent]].setdefault('children',[]).append(i)
bone('spine','hips',(0,16,0)); bone('chest','spine',(0,20,0)); bone('neck','chest',(0,24,0)); bone('head','neck',(0,24,0))
for side,sgn in [('left',1),('right',-1)]:
    bone(side+'Shoulder','chest',(sgn*4,23.5,0))
    bone(side+'UpperArm',side+'Shoulder',(sgn*6,24,0))
    bone(side+'LowerArm',side+'UpperArm',(sgn*6,18,0))
    bone(side+'Hand',side+'LowerArm',(sgn*6,14,0))
    bone(side+'UpperLeg','hips',(sgn*2,12,0))
    bone(side+'LowerLeg',side+'UpperLeg',(sgn*2,6,0))
    bone(side+'Foot',side+'LowerLeg',(sgn*2,2,0))
joints=list(jointids.values()); jindex={n:i for i,n in enumerate(jointids)}
buf=bytearray(); views=[]; acc=[]
def view(raw,target=None):
    while len(buf)%4:buf.append(0)
    d={'buffer':0,'byteOffset':len(buf),'byteLength':len(raw)}
    if target:d['target']=target
    views.append(d);buf.extend(raw);return len(views)-1
def accessor(vals,typ,ctype=5126,target=None,bounds=False):
    flat=[x for v in vals for x in v] if isinstance(vals[0],(tuple,list)) else vals
    fmt={5126:'f',5123:'H',5125:'I'}[ctype]
    d={'bufferView':view(struct.pack('<'+fmt*len(flat),*flat),target),'componentType':ctype,'count':len(vals),'type':typ}
    if bounds:
        vv=vals if isinstance(vals[0],(tuple,list)) else [[v] for v in vals]
        d.update(min=[min(q) for q in zip(*vv)],max=[max(q) for q in zip(*vv)])
    acc.append(d);return len(acc)-1
geo=[dict(p=[],n=[],uv=[],j=[],w=[],ix=[]) for _ in range(2)]
# The model faces +Z. Texture atlas uses the classic user-supplied cuboid unwrap.
def smooth(t):
    t=max(0,min(1,t));return t*t*(3-2*t)
def skin_weights(part,y):
    if part=='head':pairs=[('head',1)]
    elif part=='body':
        if y>20: pairs=[('chest',1)]
        elif y>=16:
            t=smooth((y-16)/4);pairs=[('spine',1-t),('chest',t)]
        else:
            t=smooth((y-12)/4);pairs=[('hips',1-t),('spine',t)]
    else:
        side,kind=part.split(':')
        if kind=='arm':
            if y>=16:
                t=smooth((y-16)/4);pairs=[(side+'LowerArm',1-t),(side+'UpperArm',t)]
            else:
                t=smooth((y-12.5)/3);pairs=[(side+'Hand',1-t),(side+'LowerArm',t)]
        else:
            if y>=4:
                t=smooth((y-4)/4);pairs=[(side+'LowerLeg',1-t),(side+'UpperLeg',t)]
            else:
                t=smooth((y-.6)/2.8);pairs=[(side+'Foot',1-t),(side+'LowerLeg',t)]
    pairs=[(jindex[b],w) for b,w in pairs if w>1e-8];pairs+= [(0,0)]*(4-len(pairs))
    return tuple(i for i,w in pairs),tuple(w for i,w in pairs)
def rounded(part,cx,top,bottom,w,d,atlas,total,layer=0,radius=.8):
    x,y=atlas; cy=(top+bottom)/2;grow=.20 if layer else 0
    hx,hy,hz=w/2+grow,(top-bottom)/2+grow,d/2+grow
    a,b=cx-hx,cx+hx;c,e=-hz,hz;top,bottom=cy+hy,cy-hy
    r=radius+grow
    faces=[
      ([(a,top,e),(a,bottom,e),(b,bottom,e),(b,top,e)],'front'),
      ([(b,top,c),(b,bottom,c),(a,bottom,c),(a,top,c)],'back'),
      ([(a,top,c),(a,bottom,c),(a,bottom,e),(a,top,e)],'right'),
      ([(b,top,e),(b,bottom,e),(b,bottom,c),(b,top,c)],'left'),
      ([(a,top,c),(a,top,e),(b,top,e),(b,top,c)],'top'),
      ([(a,bottom,e),(a,bottom,c),(b,bottom,c),(b,bottom,e)],'bottom')]
    rects={'right':(x,y+d,d,total),'front':(x+d,y+d,w,total),'left':(x+d+w,y+d,d,total),'back':(x+2*d+w,y+d,w,total),'top':(x+d,y,w,d),'bottom':(x+d+w,y,w,d)}
    g=geo[layer]
    for vs,face in faces:
        u,v,uw,vh=rects[face]
        def vertex(s,t):
            p=[(1-s)*(1-t)*vs[0][k]+(1-s)*t*vs[1][k]+s*t*vs[2][k]+s*(1-t)*vs[3][k] for k in range(3)]
            center=(cx,cy,0);q=[p[k]-center[k] for k in range(3)]
            h=(hx,hy,hz);cl=[max(-h[k]+r,min(h[k]-r,q[k])) for k in range(3)]
            delta=[q[k]-cl[k] for k in range(3)];l=math.sqrt(sum(k*k for k in delta));n=tuple(k/l for k in delta)
            pos=tuple((center[k]+cl[k]+r*n[k])*S for k in range(3))
            js,ws=skin_weights(part,p[1])
            return pos,n,js,ws
        # Two subdivisions per original texel preserve the supplied artwork and round the silhouette.
        steps=2
        for i in range(uw*steps):
            for j in range(vh*steps):
                if layer:
                    rgba=im.getpixel((u+i//steps,v+j//steps))
                    if rgba[3]<128 or rgba[:3]==(255,255,255):continue
                s0,s1=i/(uw*steps),(i+1)/(uw*steps);t0,t1=j/(vh*steps),(j+1)/(vh*steps)
                base=len(g['p'])
                for ss,tt in [(s0,t0),(s0,t1),(s1,t1),(s1,t0)]:
                    p,n,js,ws=vertex(ss,tt);g['p'].append(p);g['n'].append(n);g['j'].append(js);g['w'].append(ws)
                    g['uv'].append(((u+.006+ss*(uw-.012))/64,(v+.006+tt*(vh-.012))/H))
                g['ix'] += [base,base+1,base+2,base,base+2,base+3]
rounded('head',0,32,24,8,8,(0,0),8,radius=2.65)
rounded('head',0,32,24,8,8,(32,0),8,layer=1,radius=2.65)
rounded('body',0,24,12,8,4,(16,16),12,radius=1.25)
rounded('body',0,24,12,8,4,(16,32),12,layer=1,radius=1.25)
for side,sgn in [('left',1),('right',-1)]:
    left=side=='left'
    rounded(side+':arm',sgn*5.8,24,12,4,4,(32,48) if left else (40,16),12,radius=1.35)
    rounded(side+':arm',sgn*5.8,24,12,4,4,(48,48) if left else (40,32),12,layer=1,radius=1.35)
    rounded(side+':leg',sgn*2,12,0,4,4,(16,48) if left else (0,16),12,radius=1.2)
    rounded(side+':leg',sgn*2,12,0,4,4,(0,48) if left else (0,32),12,layer=1,radius=1.2)
# Weld shared vertices within each UV island, keeping UV seams and smoothing intact.
for idx,g in enumerate(geo):
    new={k:[] for k in g};lookup={};remap=[]
    for i in range(len(g['p'])):
        key=tuple(round(x,7) for k in ('p','n','uv','j','w') for x in g[k][i])
        if key not in lookup:
            lookup[key]=len(new['p'])
            for k in ('p','n','uv','j','w'):new[k].append(g[k][i])
        remap.append(lookup[key])
    new['ix']=[remap[i] for i in g['ix']];geo[idx]=new
prims=[]
for layer,g in enumerate(geo):
    if not g['p']:continue
    attrs={}
    for key,attr,typ,ctype in [('p','POSITION','VEC3',5126),('n','NORMAL','VEC3',5126),('uv','TEXCOORD_0','VEC2',5126),('j','JOINTS_0','VEC4',5123),('w','WEIGHTS_0','VEC4',5126)]:
        attrs[attr]=accessor(g[key],typ,ctype,34962,key=='p')
    prims.append({'attributes':attrs,'indices':accessor(g['ix'],'SCALAR',5125,34963),'material':layer})
ibm=[]
for bone_name in jointids:
    x,y,z=(k*S for k in positions[bone_name])
    ibm.append([1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1])
ibma=accessor(ibm,'MAT4')
def quat(axis,theta):
    v=[0.,0.,0.,math.cos(theta/2)];v[axis]=math.sin(theta/2);return v
animations=[]
def clip(name,ts,tracks):
    time=accessor(ts,'SCALAR',bounds=True);samplers=[];channels=[]
    for bn,(path,values) in tracks.items():
        i=len(samplers);samplers.append({'input':time,'output':accessor(values,'VEC4' if path=='rotation' else 'VEC3'),'interpolation':'LINEAR'})
        channels.append({'sampler':i,'target':{'node':jointids[bn],'path':path}})
    animations.append({'name':name,'samplers':samplers,'channels':channels})
def rot(axis,vs):return ('rotation',[quat(axis,t) for t in vs])
clip('Idle',[0,1,2],{'chest':rot(2,[0,.025,0]),'head':rot(1,[0,.06,0])})
t=[i*.125 for i in range(9)];ph=[2*math.pi*i/8 for i in range(9)];walk={}
for side,sgn in [('left',1),('right',-1)]:
    wave=[sgn*math.sin(p) for p in ph]
    walk[side+'UpperLeg']=rot(0,[.38*v for v in wave])
    walk[side+'LowerLeg']=rot(0,[max(0,-v)*.55 for v in wave])
    walk[side+'Foot']=rot(0,[-max(0,-v)*.2 for v in wave])
    walk[side+'UpperArm']=rot(0,[-.30*v for v in wave])
    walk[side+'LowerArm']=rot(0,[-.12-.10*max(0,v) for v in wave])
clip('Walk',[round(x,3) for x in t],walk)
run={}
for side,sgn in [('left',1),('right',-1)]:
    wave=[sgn*math.sin(p) for p in ph]
    run[side+'UpperLeg']=rot(0,[.68*v for v in wave])
    run[side+'LowerLeg']=rot(0,[max(0,-v)*.91 for v in wave])
    run[side+'Foot']=rot(0,[-max(0,-v)*.25 for v in wave])
    run[side+'UpperArm']=rot(0,[-.61*v for v in wave])
    run[side+'LowerArm']=rot(0,[-.35-.25*max(0,v) for v in wave])
clip('Run',[i*.085 for i in range(9)],run)
clip('Reach',[0,.5,1.4,2],{'leftUpperArm':rot(0,[0,-1.05,-1.05,0]),'leftLowerArm':rot(0,[0,-.45,-.45,0]),'rightUpperArm':rot(0,[0,-.85,-.85,0]),'rightLowerArm':rot(0,[0,-.35,-.35,0])})
clip('Wave',[0,.4,.8,1.2,1.6,2],{'rightUpperArm':rot(2,[0,-1.9,-1.9,-1.9,-1.9,0]),'rightLowerArm':rot(2,[0,-.60,-.95,-.35,-.80,0]),'rightHand':rot(2,[0,-.1,.2,-.2,.1,0])})
crouch={'hips':('translation',[[0,12*S,0],[0,9.6*S,0],[0,9.6*S,0],[0,12*S,0]])}
for side in ('left','right'):
    crouch[side+'UpperLeg']=rot(0,[0,-.65,-.65,0]);crouch[side+'LowerLeg']=rot(0,[0,1.15,1.15,0]);crouch[side+'Foot']=rot(0,[0,-.5,-.5,0])
clip('Crouch',[0,.5,1.5,2],crouch)
imageview=view(png.getvalue())
doc={'asset':{'version':'2.0','generator':'Chinatown Task 40 source-faithful rounded avatar builder'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'meshes':[{'name':name+'_Skin','primitives':prims}], 'skins':[{'name':name+'_Humanoid','joints':joints,'inverseBindMatrices':ibma,'skeleton':2}], 'animations':animations,'materials':[{'name':'Original Skin','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1}},{'name':'Original Skin Outer Layer','alphaMode':'MASK','alphaCutoff':0.5,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1}}], 'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9728,'minFilter':9728,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':imageview,'mimeType':'image/png'}], 'buffers':[{'byteLength':len(buf)}],'bufferViews':views,'accessors':acc}
j=json.dumps(doc,separators=(',',':')).encode();j+=b' ' *((-len(j))%4);buf.extend(b'\0'*((-len(buf))%4))
dst.write_bytes(struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
print(dst, len(nodes), 'nodes;',len(joints),'joints;',sum(len(g['ix'])//3 for g in geo),'triangles;',len(animations),'clips;',dst.stat().st_size,'bytes')
