import {test} from 'node:test';import assert from 'node:assert/strict';import {BUSINESS_TYPES,SIGN_PALETTES,businessFor,businessFaces,bladePlacement,fasciaPlacement,allowBusinessBalcony} from '../public/business-signs.js';
test('varied traditional Chinese business signs include all requested categories',()=>{assert.ok(SIGN_PALETTES.length>=8);const en=BUSINESS_TYPES.map(b=>b.en).join(' ');for(const name of ['TEA SHOP','RESTAURANT','HAIR SALON','PRINTING','BAKERY','PASTRY','SUPPLIES','SOUVENIR'])assert.ok(en.includes(name));assert.ok(BUSINESS_TYPES.every(b=>/^[\u3400-\u9fff]+$/.test(b.han)));assert.equal(businessFor(25,-27,{han:'茗茶',name:'Jade Garden Tea'}).han,'茗茶');});
test('all 360 buildings have front signs and 240 corner buildings have side signs; blades clear ground',()=>{let fCount=0,bCount=0;const kinds=new Set();for(let r=0;r<10;r++)for(let c=0;c<6;c++)for(let f=0;f<2;f++)for(let k=0;k<3;k++){const x=c*90+25+k*20,z=-r*80-(f?53:27);kinds.add(businessFor(x,z).han);const faces=businessFaces(x,z,20,24,f?-1:1,k===0?-1:k===2?1:0);fCount+=faces.length;bCount++;for(const a of faces){const b=bladePlacement(a);assert.ok(b.body[1]-b.body[4]/2>3.8);assert.equal(b.planes.length,2);assert.ok(Math.abs(Math.abs(b.planes[0].rotation-b.planes[1].rotation)-Math.PI)<1e-9);}}assert.equal(bCount,360);assert.equal(fCount,600);assert.ok(kinds.size>=15)});

test('shop types shuffled uniquely within each block and signs evenly mounted above all canopies',()=>{const orders=new Set();for(let r=0;r<10;r++)for(let c=0;c<6;c++){const names=[];for(let f=0;f<2;f++)for(let k=0;k<3;k++){const x=c*90+25+20*k,z=-r*80-(f?53:27);names.push(businessFor(x,z).han);for(const face of businessFaces(x,z,20,24,f?-1:1,k===0?-1:k===2?1:0)){const [x,y,z,w,h]=fasciaPlacement(face);assert.ok(y-h/2>3.1);assert.ok(y+h/2<4.35);assert.ok(Math.abs(w/h-6)<1e-8);}}assert.equal(new Set(names).size,6);orders.add(names.join(','));}assert.equal(orders.size,60);});

import {sideStorefront,streetSide} from '../public/storefront.js';
test('every north-south horizontal shop sign clears the actual facade trim and canopy geometry',()=>{
 let n=0;
 for(let r=0;r<10;r++)for(let c=0;c<6;c++)for(let f=0;f<2;f++)for(let k=0;k<3;k++){
  const side=streetSide(k);if(!side)continue;
  const x=c*90+25+k*20,z=-r*80-(f?53:27),face=businessFaces(x,z,20,24,f?-1:1,side)[1];
  const [sx,sy,sz,sw,sh]=fasciaPlacement(face);
  const parts=sideStorefront(x,z,20,24,side).parts;
  for(const [px,py,pz,pw,ph,pd] of parts){
   const overlapsY=Math.abs(py-sy)<(ph+sh)/2;
   const overlapsZ=Math.abs(pz-sz)<(pd+sw)/2;
   if(overlapsY&&overlapsZ)assert.ok(side*(sx-px)-pw/2>=.08-1e-9,'Trim must be behind sign at '+x+','+z);
  }
  n++;
 }
 assert.equal(n,240);
});

test('second-floor fire escape balconies are removed citywide while higher floors remain available',()=>{
 for(let r=0;r<10;r++)for(let c=0;c<6;c++)for(let f=0;f<2;f++)for(let k=0;k<3;k++){
  const x=c*90+25+k*20,z=-r*80-(f?53:27);
  assert.equal(allowBusinessBalcony(x,z,0),false);
  for(let floor=1;floor<8;floor++)assert.equal(allowBusinessBalcony(x,z,floor),true);
 }
 assert.equal(allowBusinessBalcony(288,-107,0),false);
});
