// Night window lighting pools: only the Stockton–Grant blocks bounded by
// Sacramento (row 4) and Jackson (row 7) use per-block 82.5% coverage.
import {STEP_X,STEP_Z,northSouth,eastWest} from './layout.js';
const col=northSouth.indexOf('Stockton St'),south=eastWest.indexOf('Sacramento St'),north=eastWest.indexOf('Jackson St');
export const DISTRICT_WINDOW_RATE=.825,CITY_WINDOW_RATE=.75;
export const HILTON_STAIR_GLASS='#536a7b';
export const HILTON_WINDOW_GLASS='#526779',HILTON_WINDOW_RATE=.88;
export const isWindowGlass=color=>[HILTON_STAIR_GLASS,HILTON_WINDOW_GLASS,'#4a6268','#46585b','#526b80','#25383e','#263f43','#47575a','#47605d','#638b8e','#385454','#36494c'].includes(color);
export function windowPool(x,z,color){
 if(color===HILTON_STAIR_GLASS)return 'hilton-stair';
 if(color===HILTON_WINDOW_GLASS)return 'hilton';
 const row=Math.floor(-z/STEP_Z);
 return x>col*STEP_X&&x<(col+1)*STEP_X&&row>=south&&row<north?'stockton-grant-'+row:'city';
}
export function windowLightSampler(groups,random=Math.random){
 const budgets=new Map();
 for(const group of groups)for(const pool of group.pools){
  const b=budgets.get(pool)||{remaining:0,lit:0};b.remaining++;budgets.set(pool,b);
 }
 for(const [pool,b] of budgets)b.lit=Math.round(b.remaining*(pool==='hilton-stair'?1:pool==='hilton'?HILTON_WINDOW_RATE:pool==='city'?CITY_WINDOW_RATE:DISTRICT_WINDOW_RATE));
 return pool=>{
  const b=budgets.get(pool),active=random()*b.remaining<b.lit;
  b.remaining--;if(active)b.lit--;return active;
 };
}

