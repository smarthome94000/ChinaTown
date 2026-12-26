import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {patchThreeXR} from './three-xr-compat.mjs';
await mkdir('dist/vendor',{recursive:true});
await cp('public','dist',{recursive:true});
const three=await readFile('node_modules/three/build/three.module.js','utf8');
await writeFile('dist/vendor/three.module.js',patchThreeXR(three));
await cp('node_modules/three/LICENSE','dist/vendor/THREE-LICENSE');

const obj=await readFile('node_modules/three/examples/jsm/loaders/OBJLoader.js','utf8');
await writeFile('dist/vendor/OBJLoader.js',obj.replace("from 'three'","from './three.module.js'"));
