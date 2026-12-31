import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';import {createWeatherEffects,transitionWeather,WEATHER_PRESETS,RAIN_MAX} from '../public/weather-effects.js';import {readFileSync} from 'node:fs';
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
