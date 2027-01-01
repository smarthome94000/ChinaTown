import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {patchThreeXR} from './three-xr-compat.mjs';
await mkdir('dist/vendor',{recursive:true});
await cp('public','dist',{recursive:true});

 // Version the celestial dependency chain from its actual contents, so browsers
 // cannot retain older Night-mode animation modules after a static-site release.
 const hash=source=>createHash('sha256').update(source).digest('hex').slice(0,12);
 const versionDependency=(source,path,version)=>{
  const needle="'"+path+"'";
  if(!source.includes(needle))throw new Error('Missing module dependency '+path);
  return source.replace(needle,"'"+path+'?v='+version+"'");
 };
 const artConfig=await readFile('dist/sky-art-config.js','utf8');
 const galaxySource=versionDependency(await readFile('dist/milky-way.js','utf8'),'./sky-art-config.js',hash(artConfig));
 await writeFile('dist/milky-way.js',galaxySource);
 const cycleSource=versionDependency(await readFile('dist/day-night-cycle.js','utf8'),'./milky-way.js',hash(galaxySource));
 await writeFile('dist/day-night-cycle.js',cycleSource);
 const gameSource=versionDependency(await readFile('dist/game.js','utf8'),'./day-night-cycle.js',hash(cycleSource));
 await writeFile('dist/game.js',gameSource);
 const indexSource=await readFile('dist/index.html','utf8');
 const entry=/src="\.\/game\.js(?:\?[^"]*)?"/;
 if(!entry.test(indexSource))throw new Error('Missing game module entry');
 await writeFile('dist/index.html',indexSource.replace(entry,'src="./game.js?v='+hash(gameSource)+'"'));

const three=await readFile('node_modules/three/build/three.module.js','utf8');
await writeFile('dist/vendor/three.module.js',patchThreeXR(three));
await cp('node_modules/three/LICENSE','dist/vendor/THREE-LICENSE');

const obj=await readFile('node_modules/three/examples/jsm/loaders/OBJLoader.js','utf8');
await writeFile('dist/vendor/OBJLoader.js',obj.replace("from 'three'","from './three.module.js'"));

// Copy the loader and its single utility dependency for the saved GLB avatar assets.
for(const path of ['loaders/GLTFLoader.js','utils/BufferGeometryUtils.js','utils/SkeletonUtils.js']){
 await mkdir('dist/vendor/'+path.split('/')[0],{recursive:true});
 const source=await readFile('node_modules/three/examples/jsm/'+path,'utf8');
 await writeFile('dist/vendor/'+path,source.replaceAll("from 'three'","from '../three.module.js'"));
}
await cp('assets/block-avatars/models','dist/assets/block-avatars/models',{recursive:true});

await cp('assets/task16-storefronts/original','dist/assets/task16-storefronts',{recursive:true});
