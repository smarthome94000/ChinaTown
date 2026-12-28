import {test} from 'node:test';
import assert from 'node:assert/strict';
import {allowBusinessBalcony,businessFor} from '../public/business-signs.js';
import {GATE_X,GATE_COL,GATE_ROW} from '../public/layout.js';
import {frontage} from '../public/road-rules.js';
test('Bush and Grant: second-floor balconies are omitted on all buildings, including General Supplies',()=>{
 const x=GATE_X+18,z=frontage(GATE_ROW,0).center;
 assert.equal(x,288);assert.equal(z,-107);assert.equal(businessFor(x,z,null).en,'GENERAL SUPPLIES');assert.equal(businessFor(GATE_COL*90+41.5,z,null).en,'CLOTHING');
 assert.equal(allowBusinessBalcony(x,z,0),false);assert.equal(allowBusinessBalcony(x,z,1),true);assert.equal(allowBusinessBalcony(x,z,2),true);
 for(const [px,pz] of [[311.5,z],[335,z],[252,z],[288,-53],[288,-133]]){
  assert.equal(allowBusinessBalcony(px,pz,0),false);
  assert.equal(allowBusinessBalcony(px,pz,1),true);
  assert.equal(allowBusinessBalcony(px,pz,2),true);
 }
});
