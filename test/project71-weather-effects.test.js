import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';import {createWeatherEffects,transitionWeather,WEATHER_PRESETS,RAIN_MAX,SNOW_MAX} from '../public/weather-effects.js';import {readFileSync} from 'node:fs';
test('manual preset transition is smooth and clear default is preserved',()=>{let s={...WEATHER_PRESETS.clear};const n=transitionWeather(s,WEATHER_PRESETS.rain,.05);assert.ok(n.cloud>0&&n.cloud<.94&&n.rain>0&&n.rain<.82);for(let i=0;i<100;i++)s=transitionWeather(s,WEATHER_PRESETS.rain,.05);assert.ok(s.cloud>.93&&s.rain>.81);});
test('cloud sky and rain use bounded world-space geometry, respect camera and sheltered view, and return to clear',()=>{
 const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,1,900);const camera=new T.PerspectiveCamera();camera.position.set(21,2,-12);
 const sky=createWeatherEffects(T,scene,{random:()=>.5});assert.equal(sky.mode,'clear');assert.equal(sky.clouds.visible,false);
 sky.setMode('cloudy');for(let i=0;i<100;i++)sky.update(.05,camera);assert.equal(sky.clouds.visible,true);assert.equal(sky.rain.visible,false);assert.deepEqual(sky.clouds.position.toArray(),camera.position.toArray());
 sky.setMode('rain');for(let i=0;i<100;i++)sky.update(.05,camera,{night:true});assert.equal(sky.rain.visible,true);assert.ok(sky.rain.geometry.drawRange.count<=RAIN_MAX*2);assert.ok(sky.rain.geometry.attributes.position.array.every(Number.isFinite));
 const first=sky.rain.geometry.attributes.position.array.slice(0,6);sky.update(.05,camera);assert.notDeepEqual(sky.rain.geometry.attributes.position.array.slice(0,6),first);
 sky.update(.05,camera,{showRain:false});assert.equal(sky.rain.visible,false);assert.equal(sky.rain.geometry.drawRange.count,0);
 assert.equal(sky.setMode('bad'),false);sky.setMode('clear');for(let i=0;i<160;i++)sky.update(.05,camera);assert.equal(sky.clouds.visible,false);assert.equal(sky.rain.visible,false);
});
test('existing light cycle and weather are independent; preview lives in existing Controls',()=>{const g=readFileSync('public/game.js','utf8');assert.match(g,/Weather preview/);assert.match(g,/weatherEffects\.update\(dt,viewCamera/);assert.match(g,/showRain:mode!=='orbit'&&!riding&&!inChessRoom\(\)/);assert.ok(g.indexOf('const cycleState=dayNight.update')<g.indexOf('weatherEffects.update(dt,viewCamera'));});

test('HUD reports only Clear, Cloudy, Rainy, Snowy and updates when the active weather changes',()=>{
 const seen=[],sky=createWeatherEffects(T,new T.Scene(),{onConditionChange:word=>seen.push(word)});
 assert.deepEqual(seen,['Clear']);sky.setMode('cloudy');sky.setMode('rain');
 assert.equal(sky.setMode('invalid'),false);sky.setMode('rain');sky.setMode('snow');sky.setMode('clear');
 assert.deepEqual(seen,['Clear','Cloudy','Rainy','Snowy','Clear']);
 const g=readFileSync('public/game.js','utf8');
 assert.ok(g.includes("onConditionChange:word=>{$('localWeatherCondition').textContent=word;}"));
});

test('Snow mode displays drifting flakes, no rain, bounded geometry and no indoor precipitation',()=>{
 const sky=createWeatherEffects(T,new T.Scene(),{random:()=>.51}),camera=new T.PerspectiveCamera();
 sky.setMode('snow');for(let i=0;i<100;i++)sky.update(.05,camera);
 assert.ok(sky.snow.visible);assert.equal(sky.rain.visible,false);assert.ok(sky.snow.geometry.drawRange.count<=SNOW_MAX);
 const positions=sky.snow.geometry.attributes.position.array;assert.ok(positions.every(Number.isFinite));const y=positions[1];sky.update(.05,camera);assert.ok(positions[1]<y);
 sky.update(.05,camera,{showRain:false});assert.equal(sky.snow.visible,false);
 sky.setMode('clear');for(let i=0;i<160;i++)sky.update(.05,camera);assert.equal(sky.snow.visible,false);
});

test('sun rays are removed in every non-clear mode; the face remains and recovers in clear',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),weather=createWeatherEffects(T,scene);
 assert.equal(weather.sunArtworkOpacity,1);assert.equal(weather.sunRaysVisible,true);
 for(const mode of ['cloudy','rain','snow']){
  assert.ok(weather.setMode(mode));assert.equal(weather.sunRaysVisible,false);assert.ok(weather.sunArtworkOpacity>0&&weather.sunArtworkOpacity<1);
  for(let i=0;i<100;i++)weather.update(.05,camera);
  assert.equal(weather.sunRaysVisible,false);assert.ok(weather.sunArtworkOpacity>0&&weather.sunArtworkOpacity<1);
  weather.setMode('clear');assert.equal(weather.sunRaysVisible,false);
  let prior=0;for(let i=0;i<160;i++){weather.update(.05,camera);assert.ok(weather.sunArtworkOpacity>=prior-1e-10);prior=weather.sunArtworkOpacity;}
  assert.equal(prior,1);assert.equal(weather.sunRaysVisible,true);
 }
 const game=readFileSync('public/game.js','utf8');assert.ok(game.includes('sunArtworkOpacity:weatherEffects.sunArtworkOpacity,sunRaysVisible:weatherEffects.sunRaysVisible'));
});
