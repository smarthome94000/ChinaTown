// Project 71: San Francisco weather and Pacific-time HUD; no player geolocation.
export const SF_ZONE='America/Los_Angeles';
export const WEATHER_INTERVAL=15*60*1000;
export const CACHE_KEY='ct-sf-weather-v1', CONSENT_KEY='ct-sf-weather-consent-v1';
export const DEFAULT_NIGHT=Date.UTC(2026,0,1,8);
const clock=new Intl.DateTimeFormat('en-US',{timeZone:SF_ZONE,hour:'numeric',minute:'2-digit',hour12:true});
const date=new Intl.DateTimeFormat('en-US',{timeZone:SF_ZONE,month:'2-digit',day:'2-digit',year:'2-digit'});
export const pacificClock=t=>({clock:clock.format(t),date:date.format(t)});
export function sfWeatherURL(){
 const url=new URL('https://api.open-meteo.com/v1/forecast');
 url.search=new URLSearchParams({latitude:'37.794',longitude:'-122.407',current:'temperature_2m,weather_code,cloud_cover,wind_speed_10m',temperature_unit:'fahrenheit',wind_speed_unit:'ms',timezone:SF_ZONE,timeformat:'unixtime',forecast_days:'1'});
 return url;
}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const light=[51,56,61,66,80],moderate=[53,63,81],heavy=[55,57,65,67,82,95,96,99],snow=[71,73,75,77,85,86];
export function normalizeWeather(data){
 const c=data?.current;
 if(!c||![c.temperature_2m,c.weather_code,c.cloud_cover,c.wind_speed_10m,c.time].every(Number.isFinite)||data.current_units?.temperature_2m!=='°F'||c.cloud_cover<0||c.cloud_cover>100||c.wind_speed_10m<0)throw Error('Invalid SF weather');
 const code=c.weather_code,cloud=clamp(c.cloud_cover/100,0,1),wind=clamp(c.wind_speed_10m,0,15);
 let mode='clear',label='Clear',rain=0,snowfall=0,coverage=0;
 if([1,2,3,45,48].includes(code)){mode='cloudy';label=code>=45?'Foggy':code===1?'Mostly clear':code===2?'Partly cloudy':'Cloudy';coverage=Math.max(cloud,code===1?.15:code===2?.35:code===3?.8:.85);}
 else if(light.includes(code)||moderate.includes(code)||heavy.includes(code)){mode='rain';rain=light.includes(code)?.28:moderate.includes(code)?.58:.95;label=code>=95?'Thunderstorm':rain<.3?'Light rain':rain<.7?'Moderate rain':'Heavy rain';coverage=Math.max(.7,cloud);}
 else if(snow.includes(code)){mode='snow';snowfall=[71,77,85].includes(code)?.3:[73].includes(code)?.6:.9;label='Snowy';coverage=Math.max(.75,cloud);}
 else if(code!==0)throw Error('Unknown weather code');
 return {mode,label,cloud:coverage,rain,snow:snowfall,wind,temperature:Math.round(c.temperature_2m),observedAt:c.time*1000};
}
export function installSFWeather({doc,nav,win,storage,fetcher=fetch,now=Date.now,repeat=setInterval,onWeather=()=>{}}){
 const read=k=>{try{return storage?.getItem(k)}catch{return null}},write=(k,v)=>{try{storage?.setItem(k,v)}catch{}};
 let enabled=read(CONSENT_KEY)==='yes',cached=null,live=false,inflight=false,lastAttempt=-Infinity,lastTime=null,offset=0;
 try{const raw=JSON.parse(read(CACHE_KEY));if(raw&&Number.isFinite(raw.savedAt)&&Number.isFinite(raw.wallTime)){const weather=normalizeWeather(raw.data);cached={...raw,weather};lastTime=raw.wallTime;}}catch{}
 const clockEl=doc.getElementById('localClock'),dateEl=doc.getElementById('localDate'),temp=doc.getElementById('localTemperature'),condition=doc.getElementById('localWeatherCondition');
 const save=()=>{if(cached){cached.wallTime=lastTime??cached.wallTime;write(CACHE_KEY,JSON.stringify({data:cached.data,savedAt:cached.savedAt,wallTime:cached.wallTime}));}};
 const wallTime=()=>live&&nav.onLine!==false?now()+offset:lastTime??DEFAULT_NIGHT;
 function render(){
  if(live&&nav.onLine!==false)lastTime=wallTime();
  const value=lastTime===null?null:pacificClock(wallTime());
  clockEl.textContent=value?.clock??'--:--';dateEl.textContent=value?.date??'--/--/--';
  const status=live?'Live San Francisco weather · Open-Meteo':cached?'Last known San Francisco weather · offline or unavailable':'Clear-night default · no saved San Francisco weather';
  condition.title=status;temp.title=enabled?status:'Enable San Francisco weather from Open-Meteo; no location permission required.';
  temp.setAttribute('aria-label',temp.title);
  temp.textContent=cached?cached.weather.temperature+'°F':enabled?'—°F':'Enable SF weather';
 }
 if(cached)onWeather(cached.weather);
 async function refresh(){
  if(!enabled||inflight||nav.onLine===false||now()-lastAttempt<WEATHER_INTERVAL)return;
  inflight=true;lastAttempt=now();
  try{
   const response=await fetcher(sfWeatherURL(),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(12000):undefined});
   if(!response.ok)throw Error('Weather HTTP '+response.status);
   const data=await response.json(),weather=normalizeWeather(data);
   if(nav.onLine===false)return;
   const serverDate=Date.parse(response.headers?.get?.('date')??'');
   offset=Number.isFinite(serverDate)?serverDate-now():0;
   live=true;lastTime=now()+offset;cached={data,weather,savedAt:now(),wallTime:lastTime};save();onWeather(weather);
  }catch{live=false;save();}
  finally{inflight=false;render();}
 }
 function enable(){if(!enabled){enabled=true;write(CONSENT_KEY,'yes');lastAttempt=-Infinity;}void refresh();render();}
 temp.addEventListener('click',enable);
 win?.addEventListener('offline',()=>{live=false;save();render();});
 win?.addEventListener('online',()=>{lastAttempt=-Infinity;void refresh();});
 win?.addEventListener('pagehide',save);
 repeat(render,1000);repeat(()=>{void refresh();},WEATHER_INTERVAL);
 render();if(enabled)void refresh();
 return {wallTime,refresh,enable,get live(){return live;},get cached(){return cached;}};
}
