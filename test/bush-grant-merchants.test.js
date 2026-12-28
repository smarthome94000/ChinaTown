import test from 'node:test';
import assert from 'node:assert/strict';
import {shops,GATE_X,BUSH_Z,GATE_ROW,GATE_COL} from '../public/layout.js';
import {frontage} from '../public/road-rules.js';
import {createStorefrontPhotos} from '../public/storefront-photos.js';

test('eight original merchants plus three distinct Bush-facing corner shops',()=>{
 assert.equal(shops.length,11);
 assert.deepEqual(shops.slice(0,8).map(s=>s.name),['Jade Garden Tea','Golden Harvest Market','Lotus Bakery','Red Lantern Books','Pearl Noodle House','Cloud Mountain Gifts','Good Fortune Florist','Moon Bridge Café']);
 const target=shops.filter(s=>s.corner);
 assert.deepEqual(target.map(s=>[s.corner,s.row,s.col,s.half,s.slot]),[
  ['NE',GATE_ROW,GATE_COL,0,0],['SW',GATE_ROW-1,GATE_COL-1,1,2],['SE',GATE_ROW-1,GATE_COL,1,0]
 ]);
 for(const s of target){
  const {center,depth}=frontage(s.row,s.half);
  const front=s.half?-1:1,entry=center+front*(depth/2+1.6);
  assert.ok(Math.abs(entry-BUSH_Z)<Math.abs(center-BUSH_Z));
  assert.equal(Math.sign(s.x-GATE_X),s.corner==='SW'?-1:1);
  assert.equal(front,s.corner==='NE'?1:-1);
  assert.ok(s.items.length&&s.greeting);
 }
});
test('clear corner photo reservation keeps later storefront variants unchanged',()=>{
 const a=createStorefrontPhotos({},{}),b=createStorefrontPhotos({},{});
 a.begin(10,20,true,null);b.begin(10,20,true,null,true);
 const panel=[10,1.45,25,4,2.7,.17,'#47605d'];
 assert.deepEqual(a.capture(...panel),b.capture(...panel));
 a.end();b.end();
 a.begin(30,20);b.begin(30,20);
 assert.deepEqual(a.capture(30,1.45,25,4,2.7,.17,'#47605d'),b.capture(30,1.45,25,4,2.7,.17,'#47605d'));
});
