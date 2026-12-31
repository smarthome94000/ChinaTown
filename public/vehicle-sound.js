// Task 73: bounded moving vehicle sources. Only the two supplied recordings.
export const CAR_URL=new URL('./assets/sound/vehicles/electric-car-loop.mp3?v=2',import.meta.url);
export const BUS_URL=new URL('./assets/sound/vehicles/electric-bus-loop.mp3?v=1',import.meta.url);
export const MAX_CAR_VOICES=6,MAX_BUS_VOICES=3;
const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
export function vehicleTarget(car,listener,forward,sheltered=false){
 const p=car?.g?.position;if(!p||!listener||!forward||!Number.isFinite(p.x)||!Number.isFinite(p.z))return null;
 if(car.kind==='bus'&&(car.warpRemaining>0||car.warpTargetDistance!=null))return null;
 const speed=car.actualSpeed??car.speed??0;if(!Number.isFinite(speed)||speed<.15)return null;
 const dx=p.x-listener.x,dz=p.z-listener.z,dist=Math.hypot(dx,dz),bus=car.kind==='bus',far=bus?38:30;
 if(!Number.isFinite(dist)||dist>=far)return null;
 const strength=(1-clamp((dist-2)/(far-2)))**2,heading=Math.hypot(forward.x,forward.z)||1;
 const pan=dist>0?clamp((dx*(-forward.z)+dz*forward.x)/(dist*heading),-1,1):0;
 const gain=(bus?.72:.42)*strength*clamp(speed/5,.15,1)*(sheltered?.3:1);
 return {car,bus,dist,gain,pan};
}
export function selectVehicleTargets(cars,listener,forward,{sheltered=false,carsMuted=false,busesMuted=false}={}){
 const c=[],b=[];for(const car of cars??[]){const target=vehicleTarget(car,listener,forward,sheltered);if(!target)continue;if(target.bus){if(!busesMuted)b.push(target);}else if(!carsMuted)c.push(target);}
 const pick=(list,max)=>list.sort((a,b)=>b.gain-a.gain).slice(0,max);
 return {cars:pick(c,MAX_CAR_VOICES),buses:pick(b,MAX_BUS_VOICES)};
}
export function createVehicleSound({fetcher=globalThis.fetch,storage}={}){
 let context=null,loaded=null,carsMuted=false,busesMuted=false,lastUpdate=-Infinity;
 const pools={cars:[],buses:[]};
 try{carsMuted=storage?.getItem('ct-car-sound-muted')==='yes';busesMuted=storage?.getItem('ct-bus-sound-muted')==='yes';}catch{}
 const gainTo=(v,g,p=0)=>{if(Math.abs(v.lastGain-g)>.004){v.gain.gain.setTargetAtTime(g,context.currentTime,v.carLayer?.34:.11);v.lastGain=g;}if(v.pan&&Math.abs(v.lastPan-p)>.02){v.pan.pan.setTargetAtTime(p,context.currentTime,v.carLayer?.24:.09);v.lastPan=p;}};
 function silence(list){for(const v of list){if(v.carLayer&&v.car)v.freeAfter=context.currentTime+.6;gainTo(v,0,v.carLayer?v.lastPan:0);v.car=null;}}
 async function loadPool(name,url,count){
  try{const res=await fetcher(url);if(!res.ok)return;const buffer=await context.decodeAudioData(await res.arrayBuffer());
   if(!buffer||!Number.isFinite(buffer.duration)||buffer.duration<=0)return;
   for(let i=0;i<count;i++){
    const source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner?.();
    source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain);
    if(pan){gain.connect(pan);pan.connect(context.destination);}else gain.connect(context.destination);
    source.start(0,buffer.duration*(i+.5)/count);
    pools[name].push({source,gain,pan,car:null,lastGain:0,lastPan:0,carLayer:name==='cars',freeAfter:0});
   }
  }catch{/* one unavailable recording must not break weather or traffic */}
 }
 function load(ctx){if(loaded)return loaded;context=ctx;loaded=Promise.allSettled([loadPool('cars',CAR_URL,MAX_CAR_VOICES),loadPool('buses',BUS_URL,MAX_BUS_VOICES)]);return loaded;}
 function sync(pool,targets){
  const pending=new Set(targets);
  for(const v of pool){const target=targets.find(t=>t.car===v.car);if(target){gainTo(v,target.gain,target.pan);pending.delete(target);}else{if(v.carLayer&&v.car)v.freeAfter=context.currentTime+.6;gainTo(v,0,v.carLayer?v.lastPan:0);v.car=null;}}
  for(const target of pending){const v=pool.find(v=>!v.car&&(!v.carLayer||context.currentTime>=v.freeAfter));if(!v)break;v.car=target.car;gainTo(v,target.gain,target.pan);}
 }
 function update({cars,listener,forward,active=true,sheltered=false}={}){
  if(!context)return;if(!active){silence(pools.cars);silence(pools.buses);return;}
  const now=context.currentTime;if(now-lastUpdate<.05)return;lastUpdate=now;
  const targets=selectVehicleTargets(cars,listener,forward,{sheltered,carsMuted,busesMuted});
  sync(pools.cars,targets.cars);sync(pools.buses,targets.buses);
 }
 function toggle(category,value){const muted=Boolean(value);if(category==='cars')carsMuted=muted;else busesMuted=muted;try{storage?.setItem(category==='cars'?'ct-car-sound-muted':'ct-bus-sound-muted',muted?'yes':'no')}catch{}if(muted&&context)silence(pools[category]);}
 return {load,update,setCarsMuted:v=>toggle('cars',v),setBusesMuted:v=>toggle('buses',v),get carsMuted(){return carsMuted;},get busesMuted(){return busesMuted;}};
}
