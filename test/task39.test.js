import test from 'node:test';import assert from 'node:assert/strict';
import {task39Plan,buildTask39} from '../public/task39-site.js';
test('Task 39 fits all six separate buildings in the current lot and Washington fronts face north',()=>{
 const p=task39Plan(287,18,-469,-411);
 assert.deepEqual(p.map(b=>b.id),['B6','B5','B4','B3','B2','B1']);
 for(const b of p){assert.ok(b.x-b.w/2>=278&&b.x+b.w/2<=296);assert.ok(b.z-b.d/2>=-469&&b.z+b.d/2<=-411);}
 for(const b of p.slice(0,3))assert.equal(b.front,'north');
 for(const b of p.slice(3))assert.ok(Math.abs(b.w-17.92)<1e-8);
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)assert.ok(Math.abs(p[i].x-p[j].x)>=(p[i].w+p[j].w)/2||Math.abs(p[i].z-p[j].z)>=(p[i].d+p[j].d)/2);
});
test('Bank has three green roof tiers and north-facing storefront label',()=>{
 const p=task39Plan(287,18,-469,-411),labels=[],roofs=[],colliders=[];
 buildTask39({}, {box(){},rect(...a){colliders.push(a)},label(...a){labels.push(a)},pagodaTier(...a){roofs.push(a)},modelEmpressOfChina(T,api,x,z,w,d){api.rect(x,z,w,d)}},p);
 assert.equal(colliders.length,6);assert.equal(roofs.length,3);
 const bank=labels.find(a=>a[1]==='EAST WEST BANK');assert.ok(bank);assert.equal(bank[7],Math.PI);assert.ok(bank[4]<p[1].z-p[1].d/2);
 const tea=labels.find(a=>a[0]==='GREAT TEA');assert.equal(tea[7],Math.PI);
});
