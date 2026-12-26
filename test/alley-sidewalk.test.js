import test from 'node:test';
import assert from 'node:assert/strict';
import {ALLEY_SIDEWALK_WIDTH,grantSidewalkSegments,commercial,northSouthAlleys,alleyLots,laneCenters,nsRules,ewRules,EW_SIDEWALK_WIDTH} from '../public/road-rules.js';
import {GRANT_ROAD_HALF,GRANT_BUILDING_EDGE,STEP_X,GATE_COL,blocked} from '../public/layout.js';

test('all three alleys retain two southbound lanes and Grant-width pedestrian clearance',()=>{
  assert.equal(ALLEY_SIDEWALK_WIDTH,GRANT_BUILDING_EDGE-GRANT_ROAD_HALF);
  assert.equal(EW_SIDEWALK_WIDTH,7);
  assert.equal(northSouthAlleys.length,3);
  for(const a of northSouthAlleys){
    assert.deepEqual(a.directions,['south']);
    assert.equal(a.lanes,2);assert.equal(a.half,4);assert.deepEqual(laneCenters(a),[-2,2]);
    const lots=alleyLots(a);
    const west=lots[a.westSlots-1],east=lots[a.westSlots];
    assert.equal(a.x-a.half-(west.x+west.width/2),4);
    assert.equal(east.x-east.width/2-(a.x+a.half),4);
    assert.equal(lots[0].x-lots[0].width/2,a.col*STEP_X+(a.col===GATE_COL?8:15));
    assert.equal(lots.at(-1).x+lots.at(-1).width/2,(a.col+1)*STEP_X-(a.col===GATE_COL-1?8:15));
    assert.ok(lots.every(l=>l.width>=15));
    const rects=lots.map(l=>({x:l.x,w:l.width,z:0,d:24}));
    for(const sign of [-1,1]){
      assert.equal(blocked(a.x+sign*(a.half+2),0,rects),false);
      assert.equal(blocked(a.x+sign*(a.half+4.5),0,rects),true);
    }
    assert.equal(blocked(a.x,0,rects),false);
  }
  assert.equal(nsRules[GATE_COL].half,4);
  assert.equal(ewRules[4].half,4);
});

test('Grant concrete reaches the cross-street curb and preserves Commercial opening',()=>{
 for(let row=0;row<10;row++)for(const side of [-1,1]){
  const parts=grantSidewalkSegments(row,side);
  assert.equal(parts[0][0],-(row+1)*80+ewRules[row+1].half);
  assert.equal(parts.at(-1)[1],-row*80-ewRules[row].half);
  assert.ok(parts.every(([lo,hi])=>hi>lo));
  if(row===4&&side===1){
   assert.equal(parts.length,2);
   assert.equal(parts[0][1],-commercial.row*80-commercial.half);
   assert.equal(parts[1][0],-commercial.row*80+commercial.half);
  }else assert.equal(parts.length,1);
 }
});
