import * as T from './vendor/three.module.js';
import {OBJLoader} from './vendor/OBJLoader.js';
const root='./assets/imported/';
export async function loadImportedAssets(){
 const assets=new Map(), loader=new OBJLoader(), textures={};
 try {
  const catalog=await fetch(root+'catalog.json').then(res=>{if(!res.ok)throw Error('asset catalog missing');return res.json()});
  await Promise.all(Object.entries(catalog).map(async ([key,entry])=>{
   try {
    if(!textures[entry.atlas])textures[entry.atlas]=new T.TextureLoader().loadAsync(root+entry.atlas+'.webp').then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,roughness:.85,side:T.DoubleSide,alphaTest:.4});});
    const response=await fetch(root+entry.file); if(!response.ok)throw Error('mesh missing');
    const bytes=await response.arrayBuffer();
    // Hosting may deliver an already-decoded response or a gzip archive.
    const u8=new Uint8Array(bytes);
    const source=u8[0]===31&&u8[1]===139?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(bytes);
    const model=loader.parse(source), material=await textures[entry.atlas];
    model.traverse(node=>{if(node.isMesh)node.material=material;});
    const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
    if(size.x<=0||size.y<=0||size.z<=0)throw Error('invalid model bounds');
    model.position.set(-center.x,-bounds.min.y,-center.z);
    assets.set(key,{model,size});
   } catch(error){console.warn('Imported asset '+key+' unavailable',error);}
  }));
 } catch(error){console.warn('Using procedural fallback',error);}
 return assets;
}
export function placeAsset(assets,name,scene,x,z,{w,h,d,rotation=0}={}){
 const entry=assets.get(name);if(!entry)return false;
 const holder=new T.Group();holder.add(entry.model.clone(true));
 holder.position.set(x,.17,z);holder.rotation.y=rotation;
 const scale=h? h/entry.size.y:1;holder.scale.set(w?w/entry.size.x:scale,scale,d?d/entry.size.z:scale);
 scene.add(holder);return true;
}
