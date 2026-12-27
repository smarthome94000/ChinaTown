import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {patchThreeXR} from './three-xr-compat.mjs';
await mkdir('dist/vendor',{recursive:true});
await cp('public','dist',{recursive:true});
const three=await readFile('node_modules/three/build/three.module.js','utf8');
await writeFile('dist/vendor/three.module.js',patchThreeXR(three));
await cp('node_modules/three/LICENSE','dist/vendor/THREE-LICENSE');

const obj=await readFile('node_modules/three/examples/jsm/loaders/OBJLoader.js','utf8');
await writeFile('dist/vendor/OBJLoader.js',obj.replace("from 'three'","from './three.module.js'"));

// Copy the loader and its single utility dependency for the saved GLB avatar assets.
for(const path of ['loaders/GLTFLoader.js','utils/BufferGeometryUtils.js']){
 await mkdir('dist/vendor/'+path.split('/')[0],{recursive:true});
 const source=await readFile('node_modules/three/examples/jsm/'+path,'utf8');
 await writeFile('dist/vendor/'+path,source.replaceAll("from 'three'","from '../three.module.js'"));
}
await cp('assets/block-avatars/models','dist/assets/block-avatars/models',{recursive:true});

await cp('assets/task16-storefronts/original','dist/assets/task16-storefronts',{recursive:true});
