// Task 4: dynamic environmental weathering, phase 1. WebGL2 standard PBR.
const clamp01=x=>Math.max(0,Math.min(1,x));
export const GROUND_COLORS=new Set(['#53595a','#a7a39b','#a49887','#929087','#f5f2e5','#d8ba56','#e0ddd3']);
export function advanceSurfaceWeather(current,weather,dt){
 const step=(v,t,tau)=>v+(t-v)*(1-Math.exp(-Math.max(0,Math.min(dt,.1))/tau));
 const snow=clamp01((weather.snow??0)/.8),wet=clamp01((weather.rain??0)/.82);
 const s=step(current.snow,snow,snow>current.snow?23:48);
 const w=step(current.wet,wet,wet>current.wet?4:21);
 return {snow:s<.001?0:s,wet:w<.001?0:w};
}
// One static top-down shelter mask. Rotated footprints use local axes, not AABBs.
export function makeShelterMask(batches,bounds,size=512,extra=[]){
 const data=new Uint8Array(size*size), {minX,minZ,maxX,maxZ}=bounds;
 const dx=(maxX-minX)/size,dz=(maxZ-minZ)/size;
 const stamp=(x,z,w,d,yaw=0)=>{
  const c=Math.cos(yaw),s=Math.sin(yaw),hx=(Math.abs(c)*w+Math.abs(s)*d)/2,hz=(Math.abs(s)*w+Math.abs(c)*d)/2;
  const loX=Math.max(0,Math.floor((x-hx-minX)/dx)),hiX=Math.min(size-1,Math.floor((x+hx-minX)/dx));
  const loZ=Math.max(0,Math.floor((z-hz-minZ)/dz)),hiZ=Math.min(size-1,Math.floor((z+hz-minZ)/dz));
  for(let j=loZ;j<=hiZ;j++)for(let i=loX;i<=hiX;i++){
   const u=minX+(i+.5)*dx-x,v=minZ+(j+.5)*dz-z;
   if(Math.abs(c*u-s*v)<=w/2&&Math.abs(s*u+c*v)<=d/2)data[j*size+i]=255;
  }
 };
 // Only broad overhead structures, not poles, vehicles, or ground slabs.
 for(const items of batches.values())for(const [x,y,z,w,h,d,yaw=0] of items){
  if(y+h/2>=2.1&&w>=2&&d>=2&&h>=.12)stamp(x,z,w,d,yaw);
 }
 for(const {x,z,w,d,yaw=0} of extra)stamp(x,z,w,d,yaw);
 return data;
}
export function createSurfaceWeathering(T,{batches,bounds,shelters=[]}){
 const tex=new T.DataTexture(makeShelterMask(batches,bounds,512,shelters),512,512,T.RedFormat,T.UnsignedByteType);
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
 const snow={value:0},wet={value:0},mask={value:tex};
 const domain={value:new T.Vector4(bounds.minX,bounds.minZ,bounds.maxX-bounds.minX,bounds.maxZ-bounds.minZ)};
 const installed=new WeakSet();
 function attach(mat,{ground=true,existingRoadWetness=false}={}){
  if(!mat?.isMeshStandardMaterial||installed.has(mat))return;
  installed.add(mat);
  const previous=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>cache+'|task4-surface-v1-'+Number(ground)+Number(existingRoadWetness);
  mat.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer);
   Object.assign(shader.uniforms,{t4Snow:snow,t4Wet:wet,t4Shelter:mask,t4Domain:domain});
   shader.vertexShader='varying vec3 t4World;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 t4Position=vec4(transformed,1.0);
    #ifdef USE_INSTANCING
      t4Position=instanceMatrix*t4Position;
    #endif
    t4World=(modelMatrix*t4Position).xyz;
   `);
   shader.fragmentShader=`varying vec3 t4World;
    uniform float t4Snow,t4Wet;
    uniform sampler2D t4Shelter;
    uniform vec4 t4Domain;
    float t4Hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float t4Noise(vec2 p){
     vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(t4Hash(i),t4Hash(i+vec2(1,0)),f.x),mix(t4Hash(i+vec2(0,1)),t4Hash(i+vec2(1,1)),f.x),f.y);
    }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float t4Cover=0.,t4Damp=0.;
    if(t4Snow>.001||t4Wet>.001){
     vec3 t4N=normalize(cross(dFdx(t4World),dFdy(t4World)));
     float t4Up=smoothstep(.30,.82,t4N.y);
     vec2 t4UV=(t4World.xz-t4Domain.xy)/t4Domain.zw;
     float t4Open=${ground?'(1.-smoothstep(.15,.65,texture2D(t4Shelter,t4UV).r))*(1.-smoothstep(.3,.55,t4World.y))':'1.'};
     float t4Grain=mix(t4Noise(t4World.xz*1.8),t4Noise(t4World.xz*5.7),.25);
     t4Cover=t4Up*t4Open*smoothstep(.02,.35,t4Snow)*smoothstep(t4Grain-.22,t4Grain+.12,t4Snow);
     t4Damp=${existingRoadWetness?'0.':'t4Wet*t4Up*t4Open*(1.-t4Cover)'};
     diffuseColor.rgb*=mix(1.,.70,t4Damp);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.82,.86),t4Cover*.94);
    }
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(mix(roughnessFactor,.29,t4Damp),.92,t4Cover);
   `);
  };
  mat.needsUpdate=true;
 }
 function update(dt,weather){
  const next=advanceSurfaceWeather({snow:snow.value,wet:wet.value},weather,dt);
  snow.value=next.snow;wet.value=next.wet;
 }
 return {attach,update,get state(){return {snow:snow.value,wet:wet.value};}};
}
