// Preserve game simulation and use a smaller render buffer only when needed.
// Prefer the headset runtime's native recommended render size. Keep the old
// low-cost path available if a headset cannot sustain the clearer profile.
export const VR_FRAMEBUFFER_SCALE=1;
export const VR_FOVEATION=.1;
export function vrRenderQuality(search=''){
 const performance=new URLSearchParams(search).get('vrQuality')==='performance';
 return performance?{scale:.7,foveation:.85,detail:false}:{scale:VR_FRAMEBUFFER_SCALE,foveation:VR_FOVEATION,detail:true};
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
