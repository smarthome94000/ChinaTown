import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {BUS_SEATS,decodeCityBus,busCurbPoint,canBoardBus} from '../public/city-bus.js';
import {cityBusPlan} from '../public/traffic.js';
import {createCrossingController,inRoad} from '../public/task26-crossings.js';
test('exact saved model decompresses, with four provisional seat transforms',async()=>{
 const bytes=readFileSync(new URL('../public/assets/task49/Task49_CityBus.glb.gz',import.meta.url));
 const raw=Buffer.from(await decodeCityBus(bytes));
 assert.equal(createHash('sha256').update(raw).digest('hex'),'a4c7eb31e47b457d8bf4496bebe40d059e22fd5856853e46da6b6c2cc8f918db');
 assert.equal(raw.toString('ascii',0,4),'glTF');
 assert.equal(BUS_SEATS.length,4);
 assert.deepEqual(BUS_SEATS.map(s=>s[0]),['Behind driver','Rear left','Rear right','Rear middle']);
});
test('bus boards at clear curbs along its leg and still dwells at regular stops',()=>{
 const bus=cityBusPlan(),c=createCrossingController([bus],()=>.5);
 let held=0,seen=false,departed=false;
 for(let i=0;i<600;i++){
  c.begin();c.advance(.05);
  const curb=busCurbPoint(bus.pose);
  if(bus.atPassengerStop){
   seen=true;held++;assert.equal(bus.actualSpeed,0);assert.equal(inRoad(curb,.65),false);
   assert.ok(canBoardBus(bus,curb,()=>true));assert.ok(!canBoardBus(bus,curb,()=>false));
  }else{assert.ok(canBoardBus(bus,curb,()=>true));if(seen){departed=true;break;}}
 }
 assert.ok(held>=119&&departed);
});
