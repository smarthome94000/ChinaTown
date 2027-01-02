// Preserve game simulation and use a smaller render buffer only when needed.
// Prefer the headset runtime's native recommended render size. Keep the old
// low-cost path available if a headset cannot sustain the clearer profile.
export const VR_FRAMEBUFFER_SCALE=1.1;
export const VR_FOVEATION=0;
export function vrRenderQuality(search=''){
 const mode=new URLSearchParams(search).get('vrQuality');
 if(mode==='performance')return {scale:.7,foveation:.85,detail:false};
 if(mode==='balanced')return {scale:1,foveation:.1,detail:true};
 if(mode==='phase2')return {scale:1.1,foveation:0,detail:true};
 if(mode==='phase3')return {scale:1.2,foveation:0,detail:true};
 if(mode==='maximum')return {scale:1.3,foveation:0,detail:true};
 return {scale:VR_FRAMEBUFFER_SCALE,foveation:VR_FOVEATION,detail:true};
}
// Call before setSession; an active XR render layer cannot be resized safely.
export function applyVRRenderQuality(xr,quality){
 xr.setFramebufferScaleFactor(quality.scale);
 xr.setFoveation(quality.foveation);
}
export function createRenderGovernor(dpr=1){
 const max=Math.min(1.6,Math.max(.75,Number.isFinite(dpr)?dpr:1));
 const min=Math.min(max,.75);let scale=max,previous=null,elapsed=0,frames=0,slow=0,fast=0;
 function reset(){previous=null;elapsed=frames=slow=fast=0;}
 function sample(now,active=true){
  if(!active||!Number.isFinite(now)){reset();return null;}
  const delta=previous===null?0:now-previous;previous=now;
  // Ignore tab switches, headset transitions and pauses.
  if(delta<=0||delta>250){elapsed=frames=slow=fast=0;return null;}
  elapsed+=delta;frames++;
  if(elapsed<1500)return null;
  const average=elapsed/frames;elapsed=frames=0;
  slow=average>24?slow+1:0;fast=average<17.5?fast+1:0;
  let next=scale;
  if(slow>=2){next=Math.max(min,scale-.15);slow=fast=0;}
  else if(fast>=4){next=Math.min(max,scale+.1);slow=fast=0;}
  if(Math.abs(next-scale)<1e-6)return null;
  scale=next;return scale;
 }
 return {get scale(){return scale;},sample};
}
// At 174 x 220 pixels a sub-metre movement is effectively imperceptible.
export function shouldRedrawMiniMap(previous,current,visible){
 return !!visible&&(!previous||Math.hypot(current.x-previous.x,current.z-previous.z)>=.75);
}

// Temporarily enhance mipmapped color maps during immersive VR. Never touch video,
// dynamic render targets, unfiltered data textures, or intentionally nearest-filtered maps.
export function createVRTextureClarity(T){
 const originals=new Map();
 function scan(scene,maxAnisotropy){
  const target=Math.min(16,Math.floor(maxAnisotropy)||1);
  if(target<=1)return;
  scene.traverse(object=>{
   for(const material of [].concat(object.material||[])){
    const t=material?.map;
    if(!t?.isTexture||t.isVideoTexture||t.isRenderTargetTexture||t.isDataTexture||t.isCompressedTexture||
       !t.generateMipmaps||t.magFilter!==T.LinearFilter||
       ![T.LinearMipmapLinearFilter,T.LinearMipmapNearestFilter].includes(t.minFilter)||
       !Number.isFinite(t.anisotropy)||originals.has(t))continue;
    const next=Math.max(t.anisotropy,target);
    if(next===t.anisotropy&&t.minFilter===T.LinearMipmapLinearFilter)continue;
    originals.set(t,{anisotropy:t.anisotropy,minFilter:t.minFilter});t.anisotropy=next;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
   }
  });
 }
 function restore(){for(const [t,old] of originals){t.anisotropy=old.anisotropy;t.minFilter=old.minFilter;t.needsUpdate=true;}originals.clear();}
 return {scan,restore};
}
// No VR shadow-map passes. Daytime and non-immersive desktop behavior are unchanged.
export function streetLampCount(desktop,immersive,night,streetView){
 if(!night||!streetView)return 0;
 return desktop?6:immersive?3:0;
}


// Keep full-quality material detail when frame pacing is healthy. On sustained
// missed frame budgets reduce procedural detail first, then peripheral load.
// Never resize the live XR framebuffer or change desktop rendering.
export function createVRFrameGovernor(){
 let level=0,last=null,elapsed=0,count=0,slow=0,fast=0;
 function reset(){level=0;last=null;elapsed=count=slow=fast=0;}
 function sample(now,refreshRate){
  const hz=Number.isFinite(refreshRate)&&refreshRate>=60&&refreshRate<=144?refreshRate:72;
  if(!Number.isFinite(now)){reset();return null;}
  const dt=last===null?0:now-last;last=now;
  if(dt<=0||dt>250){elapsed=count=slow=fast=0;return null;}
  elapsed+=dt;count++;if(elapsed<1200)return null;
  const ratio=(elapsed/count)/(1000/hz);elapsed=count=0;
  slow=ratio>1.25?slow+1:0;fast=ratio<1.08?fast+1:0;
  let next=level;
  if(slow>=2){next=Math.min(2,level+1);slow=fast=0;}
  else if(fast>=4){next=Math.max(0,level-1);slow=fast=0;}
  if(next===level)return null;level=next;return level;
 }
 return {reset,sample,get level(){return level;}};
}
export function vrAdaptiveFoveation(base,level){return Math.max(base,level>=2?.25:0);}
export function vrSharpMapChunk(chunk){
 // A small negative bias requests a little more detail from existing mipmaps.
 // Keep alpha testing, video decoding and color processing in the original chunk.
 const needle='texture2D( map, vMapUv )';
 return typeof chunk==='string'&&chunk.includes(needle)?chunk.replace(needle,'texture2D( map, vMapUv, -0.35 )'):null;
}
// Only selected static street signs and storefront photographs get the VR-only
// shader adjustment. Restore both hooks and cache keys when VR ends.
export function createVRSharpMaps(T){
 const saved=new Map(),replacement=vrSharpMapChunk(T.ShaderChunk?.map_fragment);
 function scan(scene){
  if(!replacement)return;
  scene.traverse(object=>{
   if(!/^(street name: |city shop sign|storefront photo)/.test(object.name||''))return;
   for(const material of [].concat(object.material||[])){
    if(!material?.isMeshBasicMaterial||!material.map?.generateMipmaps||material.map.isVideoTexture||saved.has(material))continue;
    const previous=material.onBeforeCompile,key=material.customProgramCacheKey;
    saved.set(material,{previous,key});const originalKey=key.call(material);
    material.onBeforeCompile=function(shader,renderer){
     previous.call(this,shader,renderer);
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',replacement);
    };
    material.customProgramCacheKey=()=>originalKey+'|vr-static-map-bias-035';material.needsUpdate=true;
   }
  });
 }
 function restore(){for(const [m,s] of saved){m.onBeforeCompile=s.previous;m.customProgramCacheKey=s.key;m.needsUpdate=true;}saved.clear();}
 return {scan,restore};
}

// Intermediate daytime tier: retain coarse surface variation, but never add it
// during the emergency tier, explicit performance mode, or nighttime.
export function surfaceDetailLevel(desktop,immersiveDetail,level,night){
 if(desktop||(immersiveDetail&&level===0))return 1;
 return immersiveDetail&&level===1&&!night ? .35 : 0;
}
