import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localClockDate,approxCoordinates,weatherURL,readTemperature,installLocalInfo,WEATHER_INTERVAL_MS} from '../public/local-info.js';
test('transparent compact HUD is in the brand above location, independent of menu hide',()=>{
 const h=readFileSync('public/index.html','utf8'),c=readFileSync('public/style.css','utf8');
 assert.ok(h.indexOf('CHINATOWN</strong>')<h.indexOf('id="localInfo"'));
 assert.ok(h.indexOf('id="localInfo"')<h.indexOf('id="location"'));
 assert.match(c,/#localInfo\{[^}]*background:transparent/);assert.match(c,/#localTemperature\{[^}]*background:transparent/);
 assert.doesNotMatch(c.match(/body\.menu-hidden #menuControls[^{}]+\{display:none!important\}/)[0],/localInfo/);
 assert.match(h,/localTemperature[^>]*>Enable SF weather/);
 assert.doesNotMatch(h,/src="\.\/local-info\.js/);
 const ids=['localClock','localDate','localWeatherCondition','localTemperature'];
 for(let i=1;i<ids.length;i++)assert.ok(h.indexOf('id="'+ids[i-1]+'"')<h.indexOf('id="'+ids[i]+'"'));
 assert.match(h,/id="localWeatherCondition"[^>]*>Clear<\/span>/);
 assert.match(c,/#localWeatherCondition\{[^}]*min-width:7ch[^}]*margin-inline:3px/);
});
test('temperature is rounded Fahrenheit and request minimizes coordinate precision',()=>{
 assert.deepEqual(approxCoordinates(37.79345,-122.40567),{lat:37.79,lon:-122.41});
 const u=weatherURL(37.79345,-122.40567);assert.equal(u.hostname,'api.open-meteo.com');assert.equal(u.searchParams.get('temperature_unit'),'fahrenheit');assert.equal(u.searchParams.get('current'),'temperature_2m');assert.equal(u.searchParams.get('latitude'),'37.79');
 assert.equal(readTemperature({current:{temperature_2m:56.8},current_units:{temperature_2m:'°F'}}),57);
 assert.throws(()=>readTemperature({current:{temperature_2m:12},current_units:{temperature_2m:'°C'}}));
});
function fixture(){
 const make=()=>({textContent:'',title:'',setAttribute(){},addEventListener(event,fn){this[event]=fn;}});
 const nodes={localClock:make(),localDate:make(),localTemperature:make()};
 return {nodes,doc:{getElementById:id=>nodes[id]}};
}
test('clock continues offline without any request or location prompt, and restarts from current device time',()=>{
 const {nodes,doc}=fixture();let now=Date.parse('2026-12-31T08:00:00Z'),requests=0,prompts=0;
 const nav={onLine:false,geolocation:{getCurrentPosition(){prompts++;}}};
 const controller=installLocalInfo(doc,nav,{now:()=>now,repeat:()=>{},fetchWeather:async()=>{requests++;}});
 const first=nodes.localClock.textContent;now+=60000;controller.tickClock();assert.notEqual(nodes.localClock.textContent,first);
 assert.equal(nodes.localDate.textContent,localClockDate(now).date);assert.equal(requests,0);assert.equal(prompts,0);
 const again=fixture();installLocalInfo(again.doc,nav,{now:()=>now,repeat:()=>{}});assert.equal(again.nodes.localClock.textContent,nodes.localClock.textContent);
});
test('location only on click, fetch cadence is limited, and offline keeps last known Fahrenheit reading',async()=>{
 const {nodes,doc}=fixture();let now=Date.now(),prompts=0,requests=0;
 const nav={onLine:true,geolocation:{getCurrentPosition(ok){prompts++;ok({coords:{latitude:37.79345,longitude:-122.40567}});}}};
 const ctl=installLocalInfo(doc,nav,{now:()=>now,repeat:()=>{},fetchWeather:async u=>{requests++;assert.equal(u.searchParams.get('latitude'),'37.79');return {ok:true,json:async()=>({current:{temperature_2m:55.7},current_units:{temperature_2m:'°F'}})};}});
 assert.equal(prompts,0);assert.equal(requests,0);nodes.localTemperature.click();await new Promise(resolve=>setImmediate(resolve));assert.equal(prompts,1);assert.equal(nodes.localTemperature.textContent,'56°F');assert.equal(requests,1);
 await ctl.refresh();assert.equal(requests,1);now+=WEATHER_INTERVAL_MS;await ctl.refresh();assert.equal(requests,2);
 nav.onLine=false;now+=WEATHER_INTERVAL_MS;await ctl.refresh();ctl.tickClock();assert.equal(requests,2);assert.equal(nodes.localTemperature.textContent,'56°F');assert.match(nodes.localTemperature.title,/Last known/);
});
