// Task 73: positional pigeon calls, continuous flight, and landing flutter.
export const PIGEON_URLS=Object.freeze({
 coo:new URL('./assets/sound/wildlife/pigeon-coo.mp3?v=1',import.meta.url),
 flight:new URL('./assets/sound/wildlife/pigeon-flight-loop.mp3?v=1',import.meta.url),
 landing:new URL('./assets/sound/wildlife/pigeon-landing.mp3?v=1',import.meta.url)
});
export const MAX_PIGEON_VOICES=2,PIGEON_RANGE=20;
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
export function pickPigeonClip(flying){return flying?'flight':'coo';}
export function pigeonTarget(point,listener,forward,sheltered=false){
 if(!point||!listener||!forward)return null;
 const dx=point.x-listener.x,dz=point.z-listener.z,dy=(point.y??0)-(listener.y??0),distance=Math.hypot(dx,dy,dz);
 if(!Number.isFinite(distance)||distance>=PIGEON_RANGE)return null;
 const planar=Math.hypot(dx,dz),heading=Math.hypot(forward.x,forward.z)||1;
 return {point,distance,gain:.9*(1-clamp((distance-1)/(PIGEON_RANGE-1)))**1.4*(sheltered?.25:1),pan:planar>0?clamp((dx*(-forward.z)+dz*forward.x)/(planar*heading),-1,1):0};
}
export function collectPigeonTargets(groups,listener,forward,sheltered=false){
 const result=[];for(const group of groups??[]){if(!group.mesh?.visible)continue;for(const p of group.soundPoints??[]){const t=pigeonTarget(p,listener,forward,sheltered);if(t)result.push(t);}}return result;
}
export function createPigeonSound({fetcher=globalThis.fetch,storage,random=Math.random}={}){
 let context=null,loaded=null,muted=false,last=-Infinity,nextCoo=null,previousFlight=new WeakMap();
 const buffers={},voices=[],landings=new Map();
 try{muted=storage?.getItem('ct-pigeon-sound-muted')==='yes'}catch{}
 function load(ctx){
  if(loaded)return loaded;context=ctx;
  loaded=Promise.allSettled(Object.entries(PIGEON_URLS).map(async([key,url])=>{const res=await fetcher(url);if(!res.ok)return;const buffer=await context.decodeAudioData(await res.arrayBuffer());if(Number.isFinite(buffer?.duration)&&buffer.duration>0)buffers[key]=buffer;}));
  return loaded;
 }
 function fade(v,value,pan=v.lastPan){if(Math.abs(value-v.lastGain)>.004){v.gain.gain.setTargetAtTime(value,context.currentTime,.12);v.lastGain=value;}if(v.pan&&Math.abs(pan-v.lastPan)>.02){v.pan.pan.setTargetAtTime(pan,context.currentTime,.12);v.lastPan=pan;}}
 function stop(v,landingTransition=false){if(v.stopping)return;v.stopping=true;if(landingTransition){v.gain.gain.setTargetAtTime(0,context.currentTime,.04);v.lastGain=0;}else fade(v,0);try{v.source.stop(context.currentTime+(landingTransition?.25:.65))}catch{}}
 function silence(){if(context)for(const v of voices)stop(v);nextCoo=null;landings.clear();previousFlight=new WeakMap();}
 const playing=p=>voices.some(v=>v.point===p);
 function play(target,key){
  const buffer=buffers[key];if(!buffer||voices.length>=MAX_PIGEON_VOICES||playing(target.point))return false;
  const source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner?.();source.buffer=buffer;source.loop=key==='flight';gain.gain.value=0;source.connect(gain);if(pan){gain.connect(pan);pan.connect(context.destination);}else gain.connect(context.destination);
  if(source.loop&&source.playbackRate)source.playbackRate.value=.94+.12*random();
  const voice={source,gain,pan,point:target.point,key,lastGain:0,lastPan:0,stopping:false};voices.push(voice);source.onended=()=>{const i=voices.indexOf(voice);if(i>=0)voices.splice(i,1);source.disconnect?.();gain.disconnect?.();pan?.disconnect?.();};fade(voice,target.gain,target.pan);
  if(source.loop)source.start(0,buffer.duration*random());else source.start();return true;
 }
 const randomPick=list=>{const loudest=Math.max(...list.map(t=>t.gain));const nearby=list.filter(t=>t.gain>=loudest*.5);return nearby[Math.min(nearby.length-1,Math.floor(random()*nearby.length))];};
 function update({pigeonGroups,listener,forward,active=true,sheltered=false}={}){
  if(!context)return;if(!active||muted){silence();return;}
  const now=context.currentTime;if(now-last<.1)return;last=now;
  const targets=collectPigeonTargets(pigeonGroups,listener,forward,sheltered);
  const present=new Map(targets.map(t=>[t.point,t]));
  for(const group of pigeonGroups??[]){if(!group.mesh?.visible)continue;for(const p of group.soundPoints??[]){
   const flying=!!p.flying;
   if(!flying&&previousFlight.get(p)&&present.has(p))landings.set(p,now+1.5);
   if(flying)landings.delete(p);
   previousFlight.set(p,flying);
  }}
  for(const v of voices){if(v.stopping)continue;const t=present.get(v.point);if(!t||(v.key==='flight'&&!v.point.flying)||(v.key!=='flight'&&v.point.flying))stop(v,!!t&&v.key==='flight'&&!v.point.flying);else fade(v,t.gain,t.pan);}
  for(const [p,expiry] of landings){if(now>expiry||!present.has(p)||p.flying){landings.delete(p);continue;}if(!playing(p)&&play(present.get(p),'landing'))landings.delete(p);}
  const flying=targets.filter(t=>t.point.flying&&!playing(t.point)).sort((a,b)=>b.gain-a.gain);
  for(const t of flying){if(voices.length<MAX_PIGEON_VOICES)play(t,'flight');else{const quiet=voices.find(v=>!v.stopping&&v.key==='coo');if(quiet)stop(quiet);}}
  if(!targets.length){nextCoo=null;return;}
  if(nextCoo===null)nextCoo=now+1.5+random()*2;
  if(now>=nextCoo){const grounded=targets.filter(t=>!t.point.flying&&!playing(t.point)&&!landings.has(t.point));if(grounded.length&&voices.length<MAX_PIGEON_VOICES)play(randomPick(grounded),pickPigeonClip(false));nextCoo=now+4+random()*5;}
 }
 function setMuted(v){muted=Boolean(v);try{storage?.setItem('ct-pigeon-sound-muted',muted?'yes':'no')}catch{}if(muted)silence();}
 return {load,update,setMuted,get muted(){return muted;}};
}
