// Task 73 sound system: weather ambience first; independent categories for future 3D emitters.
import {createVehicleSound} from './vehicle-sound.js?v=2';
import {createPigeonSound} from './pigeon-sound.js?v=3';
import {createCityAmbience} from './city-ambience.js?v=2';
export const SOUND_CATEGORIES=Object.freeze(['weather','vehicles','pedestrians','wildlife','ambience']);
export const WEATHER_SOUND_URL=new URL('./assets/sound/weather/rain-loop.mp3?v=2',import.meta.url);
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
export function distanceGain(distance,near=2,far=25){
 if(!Number.isFinite(distance)||!Number.isFinite(near)||!Number.isFinite(far)||near<0||far<=near)return 0;
 const t=clamp((distance-near)/(far-near));return (1-t)*(1-t);
}
export function weatherGain({rain=0,active=true,sheltered=false,muted=false}={}){
 return !active||muted?0:.465*clamp(Number.isFinite(rain)?rain:0)*(sheltered?.25:1);
}
export function createCitySound({win=globalThis.window,doc=globalThis.document,fetcher=globalThis.fetch,storage}={}){
 let context=null,source=null,gain=null,pending=null,failed=false,desired=0,last=-1,muted=false,vehicleInput=null,pigeonInput=null,ambienceInput=null;
 const vehicleSound=createVehicleSound({fetcher,storage});
 const pigeonSound=createPigeonSound({fetcher,storage});
 const ambience=createCityAmbience({fetcher,storage});
 const ambience2=createCityAmbience({fetcher,storage,variant:2});
 if(!ambience.muted&&!ambience2.muted)ambience2.setMuted(true);
 function syncAmbience(input){if(!context||!input)return;const next={...input,active:input.active&&!doc?.hidden};if(!ambience.muted)void ambience.load(context);if(!ambience2.muted)void ambience2.load(context);ambience.update(next);ambience2.update(next);}
 try{muted=storage?.getItem('ct-weather-sound-muted')==='yes'}catch{}
 function setGain(value){if(!gain||Math.abs(value-last)<.005)return;last=value;gain.gain.setTargetAtTime(value,context.currentTime,.28);}
 async function unlock(){
  const AudioContext=win?.AudioContext??win?.webkitAudioContext;if(!AudioContext)return;
  try{
   if(!context){context=new AudioContext();gain=context.createGain();gain.gain.value=0;gain.connect(context.destination);}
   if(context.state==='suspended')await context.resume();
   if(vehicleInput)void vehicleSound.load(context);
   if(pigeonInput)void pigeonSound.load(context);
   if(ambienceInput)syncAmbience(ambienceInput);
   if(failed)return;
   if(source||pending)return pending;
   pending=(async()=>{const res=await fetcher(WEATHER_SOUND_URL);if(!res.ok)throw Error('rain audio unavailable');const data=await res.arrayBuffer();const buffer=await context.decodeAudioData(data);source=context.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);source.start();setGain(doc?.hidden?0:desired);})();
   try{await pending;}finally{pending=null;}
  }catch{failed=true;}
 }
 win?.addEventListener('pointerdown',unlock,{passive:true});win?.addEventListener('keydown',unlock);
 doc?.addEventListener('visibilitychange',()=>{setGain(doc.hidden?0:desired);if(doc.hidden){vehicleSound.update({active:false});pigeonSound.update({active:false});ambience.update({active:false});ambience2.update({active:false});}});
 return {
  update(input){if(input.listener){ambienceInput=input;if(context)syncAmbience(input);}desired=weatherGain({...input,muted});setGain(doc?.hidden?0:desired);if(input.cars){vehicleInput=input;if(context){void vehicleSound.load(context);vehicleSound.update({...input,active:input.active&&!doc?.hidden});}}if(input.pigeonGroups){pigeonInput=input;if(context){void pigeonSound.load(context);pigeonSound.update({...input,active:input.active&&!doc?.hidden&&!input.wildlifeHidden});}}},
  setAmbienceMuted(value){if(!value)ambience2.setMuted(true);ambience.setMuted(value);syncAmbience(ambienceInput);},get ambienceMuted(){return ambience.muted;},
  setAmbienceTwoMuted(value){if(!value)ambience.setMuted(true);ambience2.setMuted(value);syncAmbience(ambienceInput);},get ambienceTwoMuted(){return ambience2.muted;},
  setPigeonsMuted:pigeonSound.setMuted,get pigeonsMuted(){return pigeonSound.muted;},
  setCarsMuted:vehicleSound.setCarsMuted,setBusesMuted:vehicleSound.setBusesMuted,
  get carsMuted(){return vehicleSound.carsMuted;},get busesMuted(){return vehicleSound.busesMuted;},
  setWeatherMuted(value){muted=Boolean(value);try{storage?.setItem('ct-weather-sound-muted',muted?'yes':'no')}catch{}if(muted)setGain(0);},
  get weatherMuted(){return muted;},
  unlock
 };
}
