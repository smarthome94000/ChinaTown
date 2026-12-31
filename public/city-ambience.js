// Task 73: nine user-approved neighborhood beds, one stable shuffled clip per area.
import {bounds} from './layout.js';
export const AMBIENCE_COLS=3, AMBIENCE_ROWS=3, AMBIENCE_TRANSITION=18, AMBIENCE_GAIN=.55;
export const ZONE_CLIPS=Object.freeze([7,2,10,4,1,9,3,6,5]);
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const smooth=x=>x*x*(3-2*x);
const url=clip=>new URL('./assets/sound/ambience/city-zone-'+String(clip).padStart(2,'0')+'.mp3?v=1',import.meta.url);
function axisWeights(value,min,max,count){
 const size=(max-min)/count,local=clamp(value,min,max)-min;
 const idx=Math.min(count-1,Math.floor(local/size));
 const within=local-idx*size, half=AMBIENCE_TRANSITION/2;
 if(idx>0&&within<half){const a=smooth((within+half)/(2*half));return [[idx-1,1-a],[idx,a]];}
 if(idx<count-1&&within>size-half){const a=smooth((within-size+half)/(2*half));return [[idx,1-a],[idx+1,a]];}
 return [[idx,1]];
}
export function ambienceTargets(listener,{active=true,muted=false,sheltered=false}={}){
 if(!active||muted||!Number.isFinite(listener?.x)||!Number.isFinite(listener?.z))return [];
 const columns=axisWeights(listener.x,bounds.minX,bounds.maxX,AMBIENCE_COLS);
 const rows=axisWeights(-listener.z,-bounds.maxZ,-bounds.minZ,AMBIENCE_ROWS);
 return rows.flatMap(([r,wz])=>columns.map(([c,wx])=>({clip:ZONE_CLIPS[r*AMBIENCE_COLS+c],gain:AMBIENCE_GAIN*(sheltered?.35:1)*Math.sqrt(wx*wz)}))).filter(t=>t.gain>0);
}
export function createCityAmbience({fetcher=globalThis.fetch,storage}={}){
 let context,loaded,muted=false,lastUpdate=-Infinity,input={active:false};
 const buffers=new Map(),voices=new Map();
 try{muted=storage?.getItem('ct-city-ambience-muted')==='yes'}catch{}
 function setGain(v,value){if(Math.abs(value-v.target)>.002){v.gain.gain.setTargetAtTime(value,context.currentTime,.22);v.target=value;}}
 function render(force=false){
  if(!context)return;
  const now=context.currentTime;
  if(!force&&now-lastUpdate<.08)return;
  lastUpdate=now;
  const targets=new Map(ambienceTargets(input.listener,{...input,muted}).map(t=>[t.clip,t.gain]));
  for(const [clip,v] of voices){
   if(!targets.has(clip)){setGain(v,0);v.release??=now+1.5;if(now>=v.release){v.source.stop();v.source.disconnect();v.gain.disconnect();voices.delete(clip);}}
   else v.release=null;
  }
  for(const [clip,target] of targets){
   if(!buffers.has(clip))continue;
   let v=voices.get(clip);
   if(!v){const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers.get(clip);source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(context.destination);source.start(0,(now+clip*1.37)%source.buffer.duration);v={source,gain,target:0,release:null};voices.set(clip,v);}
   setGain(v,target);
  }
 }
 function load(ctx){
  if(loaded)return loaded;
  context=ctx;
  loaded=Promise.allSettled(ZONE_CLIPS.map(async clip=>{const res=await fetcher(url(clip));if(!res.ok)return;const buffer=await context.decodeAudioData(await res.arrayBuffer());if(!Number.isFinite(buffer?.duration)||buffer.duration<=0)return;buffers.set(clip,buffer);render(true);}));
  return loaded;
 }
 function update(next){input=next??{active:false};render(!input.active);}
 function setMuted(value){muted=Boolean(value);try{storage?.setItem('ct-city-ambience-muted',muted?'yes':'no')}catch{}render(true);}
 return {load,update,setMuted,get muted(){return muted;}};
}
