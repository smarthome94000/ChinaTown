// Task 49 model and passenger controls. Vehicle local forward is -Z.
export const BUS_SEATS=Object.freeze([
 ['Behind driver',-.95,1.99,-3.15],
 ['Rear left',-.95,1.99,4.43],
 ['Rear right',.95,1.99,4.43],
 ['Rear middle',0,1.99,4.43]
].map(Object.freeze));
export const BUS_ASSET=new URL('./assets/task49/Task49_CityBus.glb.gz',import.meta.url);
export async function decodeCityBus(bytes){
 if(bytes[0]===0x1f&&bytes[1]===0x8b){
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
 }
 return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
}
export async function loadCityBus(){
 const response=await fetch(BUS_ASSET);
 if(!response.ok)throw new Error('City bus asset HTTP '+response.status);
 const data=await decodeCityBus(new Uint8Array(await response.arrayBuffer()));
 if(new DataView(data).getUint32(0,true)!==0x46546c67)throw new Error('Invalid city bus GLB');
 const {GLTFLoader}=await import('./vendor/loaders/GLTFLoader.js');
 const {scene}=await new GLTFLoader().parseAsync(data,new URL('./assets/task49/',import.meta.url).href);
 const wheels=['front_left','front_right','rear_left','rear_right'].map(name=>scene.getObjectByName('Wheel_'+name));
 if(wheels.some(w=>!w))throw new Error('City bus wheel pivots missing');
 scene.userData.roll=distance=>{for(const wheel of wheels)wheel.rotation.x-=distance/.51;};
 scene.name='Task 49 City Bus';
 return scene;
}
// Door clearance is checked at passenger stops only, not at a crosswalk.
export function busCurbPoint(p,offset=4.2){
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw);
 return {x:p.x+offset*c,z:p.z-offset*s};
}
export function canBoardBus(bus,player,clear){
 if(!bus.atPassengerStop||bus.actualSpeed>.05)return false;
 const curb=busCurbPoint(bus.pose??{x:bus.g.position.x,z:bus.g.position.z,yaw:bus.g.rotation.y});
 return Math.hypot(player.x-curb.x,player.z-curb.z)<3&&clear(curb);
}
