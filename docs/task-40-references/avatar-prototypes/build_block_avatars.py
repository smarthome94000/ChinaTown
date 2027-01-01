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
def box(bn,cx,top,bottom,w,d,atlas,segment_top,segment_bottom,total,layer=0,mirror=False):
    x,y=atlas; a,b=cx-w/2,cx+w/2; c,e=-d/2,d/2
    grow=.25 if layer else 0
    a-=grow;b+=grow;c-=grow;e+=grow
    top+=grow if segment_top==0 else 0;bottom-=grow if segment_bottom==total else 0
    # vertex order: top-left, bottom-left, bottom-right, top-right (outward winding)
    faces=[
      ([(a,top,e),(a,bottom,e),(b,bottom,e),(b,top,e)],(0,0,1),'front'),
      ([(b,top,c),(b,bottom,c),(a,bottom,c),(a,top,c)],(0,0,-1),'back'),
      ([(a,top,c),(a,bottom,c),(a,bottom,e),(a,top,e)],(-1,0,0),'right'),
      ([(b,top,e),(b,bottom,e),(b,bottom,c),(b,top,c)],(1,0,0),'left'),
      ([(a,top,c),(a,top,e),(b,top,e),(b,top,c)],(0,1,0),'top'),
      ([(a,bottom,e),(a,bottom,c),(b,bottom,c),(b,bottom,e)],(0,-1,0),'bottom')]
    rects={'right':(x,y+d,d,total),'front':(x+d,y+d,w,total),'left':(x+d+w,y+d,d,total),'back':(x+2*d+w,y+d,w,total),'top':(x+d,y,w,d),'bottom':(x+d+w,y,w,d)}
    g=geo[layer]
    for vs,n,face in faces:
        if layer and ((face=='top' and segment_top!=0) or (face=='bottom' and segment_bottom!=total)):continue
        f=({'left':'right','right':'left'}.get(face,face) if mirror else face)
        u,v,uw,vh=rects[f]
        if face not in ('top','bottom'):v+=segment_top;vh=segment_bottom-segment_top
        elif (face=='top' and segment_top!=0) or (face=='bottom' and segment_bottom!=total):
            u,v,uw,vh=rects['front']; v+=max(0,min(total-1,segment_top if face=='top' else segment_bottom-1));vh=1
        u0,u1=(u+.005)/64,(u+uw-.005)/64;v0,v1=(v+.005)/H,(v+vh-.005)/H
        if mirror:u0,u1=u1,u0
        def quad(vs,uvs):
            start=len(g['p'])
            g['p'] += [tuple(k*S for k in p) for p in vs];g['n'] += [n]*4
            g['uv'] += uvs
            g['j'] += [(jindex[bn],0,0,0)]*4;g['w'] += [(1,0,0,0)]*4
            g['ix'] += [start,start+1,start+2,start,start+2,start+3]
        if layer:
            # The supplied Black Boy atlas uses opaque white as empty outer-layer padding.
            # Keep its original bytes; omit padding geometry instead of altering the texture.
            def sample(a,b):
                return tuple((1-a)*(1-b)*vs[0][k]+(1-a)*b*vs[1][k]+a*b*vs[2][k]+a*(1-b)*vs[3][k] for k in range(3))
            for ix in range(uw):
                for iy in range(vh):
                    rgba=im.getpixel((u+ix,v+iy))
                    if rgba[3]<128 or rgba[:3]==(255,255,255):continue
                    a,b=ix/uw,iy/vh; aa,bb=(ix+1)/uw,(iy+1)/vh
                    U0,U1=(u+ix+.005)/64,(u+ix+.995)/64;V0,V1=(v+iy+.005)/H,(v+iy+.995)/H
                    quad([sample(a,b),sample(a,bb),sample(aa,bb),sample(aa,b)],[(U0,V0),(U0,V1),(U1,V1),(U1,V0)])
        else:quad(vs,[(u0,v0),(u0,v1),(u1,v1),(u1,v0)])
box('head',0,32,24,8,8,(0,0),0,8,8)
if modern:box('head',0,32,24,8,8,(32,0),0,8,8,layer=1)
for bn,top,bot in [('chest',24,20),('spine',20,16),('hips',16,12)]:
    box(bn,0,top,bot,8,4,(16,16),24-top,24-bot,12)
    if modern:box(bn,0,top,bot,8,4,(16,32),24-top,24-bot,12,layer=1)
for side,sgn in [('left',1),('right',-1)]:
    left=side=='left'
    for bn,top,bot in [('UpperArm',24,18),('LowerArm',18,14),('Hand',14,12)]:
        box(side+bn,sgn*6,top,bot,4,4,(32,48) if modern and left else (40,16),24-top,24-bot,12,mirror=left and not modern)
        if modern:box(side+bn,sgn*6,top,bot,4,4,(48,48) if left else (40,32),24-top,24-bot,12,layer=1)
    for bn,top,bot in [('UpperLeg',12,6),('LowerLeg',6,2),('Foot',2,0)]:
        box(side+bn,sgn*2,top,bot,4,4,(16,48) if modern and left else (0,16),12-top,12-bot,12,mirror=left and not modern)
        if modern:box(side+bn,sgn*2,top,bot,4,4,(0,48) if left else (0,32),12-top,12-bot,12,layer=1)
prims=[]
for layer,g in enumerate(geo):
    if not g['p']:continue
    attrs={}
    for key,attr,typ,ctype in [('p','POSITION','VEC3',5126),('n','NORMAL','VEC3',5126),('uv','TEXCOORD_0','VEC2',5126),('j','JOINTS_0','VEC4',5123),('w','WEIGHTS_0','VEC4',5126)]:
        attrs[attr]=accessor(g[key],typ,ctype,34962,key=='p')
    prims.append({'attributes':attrs,'indices':accessor(g['ix'],'SCALAR',5123,34963),'material':layer})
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
clip('Wave',[0,.4,.8,1.2,1.6,2],{'rightUpperArm':rot(2,[0,-1.9,-1.9,-1.9,-1.9,0]),'rightLowerArm':rot(2,[0,-.60,-.95,-.35,-.80,0]),'rightHand':rot(2,[0,-.1,.2,-.2,.1,0])})
crouch={'hips':('translation',[[0,12*S,0],[0,9.6*S,0],[0,9.6*S,0],[0,12*S,0]])}
for side in ('left','right'):
    crouch[side+'UpperLeg']=rot(0,[0,-.65,-.65,0]);crouch[side+'LowerLeg']=rot(0,[0,1.15,1.15,0]);crouch[side+'Foot']=rot(0,[0,-.5,-.5,0])
clip('Crouch',[0,.5,1.5,2],crouch)
imageview=view(png.getvalue())
doc={'asset':{'version':'2.0','generator':'Chinatown Task 40 articulated block avatar builder'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'meshes':[{'name':name+'_Skin','primitives':prims}], 'skins':[{'name':name+'_Humanoid','joints':joints,'inverseBindMatrices':ibma,'skeleton':2}], 'animations':animations,'materials':[{'name':'Original Skin','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1}},{'name':'Original Skin Outer Layer','alphaMode':'MASK','alphaCutoff':0.5,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1}}], 'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9728,'minFilter':9728,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':imageview,'mimeType':'image/png'}], 'buffers':[{'byteLength':len(buf)}],'bufferViews':views,'accessors':acc}
j=json.dumps(doc,separators=(',',':')).encode();j+=b' ' *((-len(j))%4);buf.extend(b'\0'*((-len(buf))%4))
dst.write_bytes(struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
print(dst, len(nodes), 'nodes;',len(joints),'joints;',sum(len(g['ix'])//3 for g in geo),'triangles;',len(animations),'clips;',dst.stat().st_size,'bytes')
