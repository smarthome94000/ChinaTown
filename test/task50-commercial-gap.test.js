import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {commercialGapFootprint,frontage,commercial,facadeSetback} from '../public/road-rules.js';
test('Task 50 extends Grant-side buildings to the adjoining facade, preserving Grant edge and the neighbor',()=>{
 const old={x:288,width:20},neighbor={x:315,width:20},f=commercialGapFootprint(4,3,0,old.x,old.width);
 assert.equal(f.x-f.width/2,old.x-old.width/2);
 assert.equal(f.x+f.width/2,neighbor.x-neighbor.width/2);
 assert.deepEqual(commercialGapFootprint(4,3,1,neighbor.x,neighbor.width),{...neighbor,extended:false});
 for(let row=0;row<10;row++)for(let col=0;col<6;col++)for(let slot=0;slot<3;slot++){
  assert.equal(commercialGapFootprint(row,col,slot,100,20).extended,row===4&&col===3&&slot===0);
 }
});
test('Task 50 keeps Commercial Street and sidewalks clear on both building halves',()=>{
 const a=frontage(4,0,true),b=frontage(4,1,true);
 assert.equal(a.depth,21);assert.equal(b.depth,21);
 assert.equal((a.center-a.depth/2)-(b.center+b.depth/2),2*facadeSetback(commercial));
 const game=readFileSync('public/game.js','utf8');
 assert.match(game,/for\(let f=0;f<2;f\+\+\)for\(let k=0;k<3;k\+\+\)/);
 assert.match(game,/commercialGapFootprint\(row,col,k,baseX,baseW\)/);
 assert.match(game,/x=footprint\.x,w=footprint\.width/);
 assert.match(game,/footprint\.extended\?\{x:baseX,width:baseW\}:null/);
});
