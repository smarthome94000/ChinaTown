import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createParkChessGlow,PARK_CHESS_GLOW} from '../public/park-chess-night-glow.js';
const material=()=>({emissive:{set(n){this.value=n}},emissiveIntensity:1});
test('both park surfaces and both piece materials start inactive; night turns them on and day restores them',()=>{
 const glow=createParkChessGlow(),map={},types=['table','lawn','body','face'],mats=types.map(kind=>glow.register(material(),map,kind));
 for(const m of mats){assert.equal(m.emissiveIntensity,0);assert.equal(m.emissiveMap,map);assert.equal(m.emissive.value,0xffffff);}
 glow.setNight(true);for(let i=0;i<mats.length;i++){assert.equal(mats[i].emissiveIntensity,PARK_CHESS_GLOW[types[i]]);assert.ok(mats[i].emissiveIntensity<.5);}
 const late=glow.register(material(),{},'face');assert.equal(late.emissiveIntensity,PARK_CHESS_GLOW.face);
 glow.setNight(false);for(const m of [...mats,late])assert.equal(m.emissiveIntensity,0);
});
test('park tabletop, lawn cross and shared piece textures use the same night-only glow controller',()=>{
 const p=readFileSync(new URL('../public/park-vr-chess-table.js',import.meta.url),'utf8');
 const v=readFileSync(new URL('../public/park-chess-piece-visuals.js',import.meta.url),'utf8');
 const g=readFileSync(new URL('../public/game.js',import.meta.url),'utf8');
 assert.match(p,/glow\.register\(new T\.MeshStandardMaterial\(\{map,transparent:true[^\n]+,map,'table'\)/);
 assert.match(p,/glow\.register\(new T\.MeshStandardMaterial\(\{map:rugMap,roughness:\.92\}\),map,'lawn'\)/);
 assert.match(p,/createPieceVisuals\(T,radius,glow\)/);assert.match(p,/setNight:glow\.setNight/);
 assert.match(v,/glow\.register\(material,map,'body'\)/);assert.match(v,/glow\.register\(material,map,'face'\)/);
 assert.match(p,/const copy=g\.clone\(\);rug\.add\(copy\)/);
 assert.match(g,/night=!night;setWindowLights\(night\);waymoLights\.setNight\(night\);parkVRChess\?\.setNight\(night\)/);
 assert.doesNotMatch(g,/marketChess\?\.setNight\(/);
});
