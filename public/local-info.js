// Project 71: local HUD is independent of the game's simulated San Francisco sky.
export const WEATHER_INTERVAL_MS=15*60*1000;
export const WEATHER_STALE_MS=60*60*1000;
const clockFormat=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',hour12:true});
const dateFormat=new Intl.DateTimeFormat('en-US',{month:'2-digit',day:'2-digit',year:'2-digit'});
export function localClockDate(now=Date.now()){
 const date=new Date(now);
 return {clock:clockFormat.format(date),date:dateFormat.format(date)};
}
export function approxCoordinates(lat,lon){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error('Invalid coordinates');
 return {lat:Math.round(lat*100)/100,lon:Math.round(lon*100)/100};
}
export function weatherURL(lat,lon){
 const p=approxCoordinates(lat,lon),url=new URL('https://api.open-meteo.com/v1/forecast');
 url.search=new URLSearchParams({latitude:String(p.lat),longitude:String(p.lon),current:'temperature_2m',temperature_unit:'fahrenheit',forecast_days:'1'});
 return url;
}
export function readTemperature(data){
 const f=data?.current?.temperature_2m;
 if(typeof f!=='number'||!Number.isFinite(f)||data?.current_units?.temperature_2m!=='°F')throw Error('Invalid temperature response');
 return Math.round(f);
}
export function installLocalInfo(doc,nav,options={}){
 const clock=doc.getElementById('localClock'),date=doc.getElementById('localDate'),temperature=doc.getElementById('localTemperature');
 if(!clock||!date||!temperature)return null;
 const now=options.now??Date.now,fetchWeather=options.fetchWeather??fetch,repeat=options.repeat??setInterval;
 let coords=null,lastReading=null,lastSuccess=0,lastAttempt=-Infinity,requesting=false,locating=false,enabled=false,failed=false,permission=null,generation=0;
 const show=(text,title)=>{temperature.textContent=text;temperature.title=title;temperature.setAttribute('aria-label',title);};
 const displayTemperature=()=>{
  if(lastReading!==null){
   const stale=failed||nav.onLine===false||now()-lastSuccess>=WEATHER_STALE_MS;
   show(lastReading+'°F',stale?'Last known local temperature (offline or weather update unavailable) · Open-Meteo':'Local temperature · Open-Meteo');
  }else if(locating)show('—°F','Waiting for location permission');
  else if(requesting)show('—°F','Loading local temperature · Open-Meteo');
  else if(enabled)show('—°F','Local temperature unavailable. Click to retry.');
  else show('—°F','Click to enable local temperature; approximate location is shared with Open-Meteo.');
 };
 function tickClock(){
  const value=localClockDate(now());clock.textContent=value.clock;date.textContent=value.date;
  displayTemperature();
 }
 async function refresh(force=false){
  if(!coords||requesting||nav.onLine===false||(!force&&now()-lastAttempt<WEATHER_INTERVAL_MS))return;
  requesting=true;const session=generation;lastAttempt=now();displayTemperature();
  try{
   const response=await fetchWeather(weatherURL(coords.lat,coords.lon),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(12000):undefined});
   if(!response.ok)throw Error('Weather HTTP '+response.status);
   const value=readTemperature(await response.json());if(session===generation){lastReading=value;lastSuccess=now();failed=false;}
  }catch{if(session===generation)failed=true;}
  finally{requesting=false;displayTemperature();}
 }
 function enable(){
  if(locating)return;
  if(!nav.geolocation){show('—°F','Location is unavailable in this browser.');return;}
  locating=true;enabled=true;const session=generation;displayTemperature();
  nav.geolocation.getCurrentPosition(position=>{
   locating=false;if(session!==generation)return;try{coords=approxCoordinates(position.coords.latitude,position.coords.longitude);void refresh(true);}catch{failed=true;displayTemperature();}
  },()=>{locating=false;if(session!==generation)return;if(coords){failed=true;void refresh(true);}else enabled=false;displayTemperature();},{enableHighAccuracy:false,timeout:12000,maximumAge:WEATHER_INTERVAL_MS});
 }
 temperature.addEventListener('click',enable);
 // Never open a location prompt at startup. Only reuse an existing browser grant.
 if(nav.permissions?.query){Promise.resolve(nav.permissions.query({name:'geolocation'})).then(result=>{permission=result;if(result.state==='granted')enable();result.addEventListener?.('change',()=>{if(result.state!=='granted'){generation++;coords=null;lastReading=null;enabled=false;displayTemperature();}});}).catch(()=>{});}
 tickClock();repeat(tickClock,1000);repeat(()=>{if(enabled&&permission?.state==='granted'&&nav.onLine!==false)enable();else void refresh();},WEATHER_INTERVAL_MS);
 options.window?.addEventListener('online',()=>{void refresh(true);});options.window?.addEventListener('offline',displayTemperature);
 return {tickClock,refresh,enable,get reading(){return lastReading;}};
}
if(typeof document!=='undefined')installLocalInfo(document,navigator,{window});
