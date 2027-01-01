import test from 'node:test';
import assert from 'node:assert/strict';
import {PLAYER_AVATARS,DEFAULT_AVATAR_ID,validAvatar,createAvatarView} from '../public/task21-player-avatars.js';
import {createGuestRelay} from '../guest-online.mjs';
import {createServer} from 'node:http';
import * as T from 'three';
import {loadFloorRobotRear,ROAD_SURFACE_Y,FLOOR_ROBOT_ROAD_CLEARANCE} from '../public/task21-floor-robot.js';
test('approved names and ordering, with no Year One exclusions added',()=>{
 assert.deepEqual(PLAYER_AVATARS.map(a=>a.name),['Black Boy','Blue Walker','Boy 1','Girl 3','Girl 4','Girl 1','Boy 2','Girl 2','Blue Boy One','Jedi Man','Baby Number Three','King','Blue Block Walker']);
 assert.equal(DEFAULT_AVATAR_ID,40);assert.equal(PLAYER_AVATARS[0].id,DEFAULT_AVATAR_ID);assert.equal(PLAYER_AVATARS[1].id,2);assert.equal(validAvatar(40),true);assert.equal(validAvatar(2),true);assert.equal(validAvatar(19),false);assert.equal(validAvatar(39),false);
});
test('avatar appearance uses independent player mesh and no mutation to pedestrian',()=>{
 const scene=new T.Scene(),pedestrians=new T.Group(),camera=new T.PerspectiveCamera();
 const npc=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial());npc.name='Character 2 — Blue Walker / Grant';npc.position.set(40,0,20);pedestrians.add(npc);
 const view=createAvatarView(T,scene,pedestrians,()=>new T.Group());view.select(2);
 assert.equal(view.tick({x:1,y:0,z:2,yaw:0,camera,dt:.05}),true);
 assert.deepEqual(view.root.position.toArray(),[1,0,2]);assert.deepEqual(npc.position.toArray(),[40,0,20]);
 assert.notEqual(view.root.children[0],npc);assert.equal(view.tick({visible:false}),false);assert.equal(view.root.visible,false);
 view.select(18);assert.equal(view.tick({x:0,y:0,z:0,yaw:0,camera,dt:.05}),true);
});
test('two no-login guests exchange selected avatars, expire and cannot update one another without token',async()=>{
 let now=100000;const relay=createGuestRelay({now:()=>now});
 const server=createServer(async(req,res)=>{if(!await relay(req,res)){res.writeHead(404);res.end();}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+'/api/guest/';
 const call=(path,body,token)=>fetch(base+path,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
 const state={x:0,y:0,z:0,yaw:0,avatar:2,visible:true,stance:'stand'};
 try{
 const a=await (await call('join',{state})).json(),b=await(await call('join',{state:{...state,avatar:18}})).json();
 assert.ok(a.token);assert.equal(b.players[0].avatar,2);assert.equal(b.players[0].token,undefined);
 const sync=await(await call('sync',{state:{...state,x:4}},a.token)).json();assert.equal(sync.players[0].avatar,18);
 assert.equal((await call('sync',{state},'invalid')).status,401);
 assert.equal((await call('sync',{state:{...state,avatar:39}},a.token)).status,400);
 await call('leave',{},b.token);assert.equal((await(await call('sync',{state},a.token)).json()).players.length,0);
 now+=16000;assert.equal((await call('sync',{state},a.token)).status,401);
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});
test('C floor stance uses a hidden true 3D tracked robot and restores the prior avatar',()=>{
 const scene=new T.Scene(),pedestrians=new T.Group(),camera=new T.PerspectiveCamera();
 const npc=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial());npc.name='Character 2 — Blue Walker / Grant';pedestrians.add(npc);
 const view=createAvatarView(T,scene,pedestrians,()=>new T.Group());view.select(2);
 const tick=stance=>view.tick({x:0,y:0,z:0,yaw:0,stance,camera,dt:.05});
 assert.equal(tick('stand'),true);const prior=view.root.children[0];
 assert.equal(tick('prone'),true);const robot=view.root.getObjectByName('Hidden floor-mode rover');
 assert.ok(robot.visible);assert.equal(prior.visible,false);view.root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(robot),size=bounds.getSize(new T.Vector3());
 assert.ok(Math.abs(bounds.min.y-ROAD_SURFACE_Y-.0508)<1e-6);assert.ok(Math.abs(size.x-.0508)<1e-6);assert.ok(Math.abs(size.y-.0508)<1e-6);assert.ok(Math.abs(size.z-.0762)<1e-6);
 view.tick({x:0,y:.17,z:0,yaw:0,stance:'prone',camera,dt:.05});view.root.updateMatrixWorld(true);
 assert.ok(Math.abs(new T.Box3().setFromObject(robot).min.y-.17-.00635)<1e-6);
 assert.equal(tick('sit'),true);assert.equal(robot.visible,false);assert.equal(prior.visible,true);
 assert.equal(PLAYER_AVATARS.length,13);
 view.remove();
});

test('local floor mode holds the same centered rear view at two inches over asphalt; other stances hide it',async()=>{
 const scene=new T.Scene(),pedestrians=new T.Group(),camera=new T.PerspectiveCamera();
 const rear=await loadFloorRobotRear({...T,TextureLoader:class{async loadAsync(){return new T.Texture();}}});
 assert.equal(FLOOR_ROBOT_ROAD_CLEARANCE,.0508);
 const npc=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial());npc.name='Character 2 — Blue Walker / Grant';pedestrians.add(npc);
 const view=createAvatarView(T,scene,pedestrians,()=>new T.Group(),()=>rear);view.select(2);
 const tick=(stance,yaw)=>view.tick({x:0,y:0,z:0,yaw,stance,camera,dt:.05});
 tick('prone',1);assert.equal(rear.visible,true);assert.equal(rear.position.x,0);assert.equal(view.root.getObjectByName('Hidden floor-mode rover').visible,false);
 tick('prone',-1);assert.equal(view.root.children.filter(c=>c===rear).length,1);
 assert.ok(Math.abs(rear.getWorldPosition(new T.Vector3()).y-ROAD_SURFACE_Y-.0508)<1e-6);
 view.tick({x:0,y:.17,z:0,yaw:0,stance:'prone',camera,dt:.05});
 assert.ok(Math.abs(rear.getWorldPosition(new T.Vector3()).y-.17-.00635)<1e-6);
 tick('stand',0);assert.equal(rear.visible,false);
});
test('floor form allows locomotion and stance exit but consumes other keys',async()=>{
 const {floorRobotExitKey}=await import('../public/player-stance.js');
 const keys={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',run:'ShiftLeft'};
 for(const code of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft','KeyZ','KeyX','KeyC','Space'])assert.equal(floorRobotExitKey('prone',code,keys),false,code);
 for(const code of ['KeyE','KeyM','KeyV','Escape','KeyT'])assert.equal(floorRobotExitKey('prone',code,keys),true,code);
 assert.equal(floorRobotExitKey('stand','KeyE',keys),false);
});
