import test from 'node:test';
import assert from 'node:assert/strict';
import {alleyForBlock,alleyLots,ALLEY_SIDEWALK_WIDTH} from '../public/road-rules.js';
import {park,parkLot,addPark} from '../public/clay-park.js';
test('plain walkable lawn replaces only four interior/Kearny lots and preserves Walter U Lum',()=>{
 const a=alleyForBlock(3,5);
 assert.equal(a.name,'Walter U Lum Place');
 assert.equal(park.x-park.width/2,a.x+a.half+ALLEY_SIDEWALK_WIDTH);
 assert.equal(park.x+park.width/2,345);
 assert.equal(park.z-park.depth/2,-465);
 assert.equal(park.z+park.depth/2,-415);
 assert.equal(alleyLots(a).filter((_,i)=>parkLot(5,3,i)).reduce((n,l)=>n+l.width,0),park.width);
 let count=0;
 for(let r=0;r<10;r++)for(let c=0;c<6;c++)for(let k=0;k<3;k++)if(parkLot(r,c,k))count+=2;
 assert.equal(count,4);assert.equal(parkLot(5,3,0),false);
});
