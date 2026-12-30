import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('Task 13: shared Waymo ride cabin removes all four blue seat-side bars only',()=>{
 const game=readFileSync('public/game.js','utf8');
 const start=game.indexOf('const rideCabin=new T.Group()');
 const end=game.indexOf('function nearestRideCar()',start);
 assert.ok(start>=0&&end>start);
 const cabin=game.slice(start,end);
 assert.doesNotMatch(cabin,/part\('Shoulder belt'|part\('Blue webbing'|#195dce/);
 for(const name of ['Seat base','Front cushion','Seat shell','Seat pad','Headrest','Rear cushion','Rear backrest','Door','Armrest','Buckle','Release','Display bezel']){
  assert.ok(cabin.includes("part('"+name+"'"),name+' retained');
 }
 assert.match(cabin,/display\(0,0,1\.13,-\.716,\.375\)/);
 assert.match(cabin,/display\(s<0\?1:2,x,1\.013,\.382,\.337\)/);
 assert.match(game,/rideCabin\.visible=true;c\.g\.visible=false/);
});
