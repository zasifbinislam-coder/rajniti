// Wrapper to load real 3D character models (.glb/.gltf) from Mixamo, Ready Player Me, etc.
// To use: drop .glb files in assets/models/ and reference them in characters.js
// via `appearance.realModel = '/assets/models/<name>.glb'`.

import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const _loader = new GLTFLoader();
const _modelCache = new Map();

export function loadGLTF(url) {
    if (_modelCache.has(url)) {
        // Clone the cached scene to allow multiple instances
        return Promise.resolve(_modelCache.get(url).clone(true));
    }
    return new Promise((resolve, reject) => {
        _loader.load(url,
            (gltf) => {
                _modelCache.set(url, gltf.scene);
                resolve(gltf.scene.clone(true));
            },
            undefined,
            (err) => reject(err)
        );
    });
}

// Apply animations from a separate Mixamo .glb to a Ready Player Me / other model.
// Useful when you have a character GLB without animations and Mixamo animation GLBs.
export async function attachMixamoAnim(targetScene, mixamoUrl, mixer) {
    const gltf = await new Promise((resolve, reject) =>
        _loader.load(mixamoUrl, resolve, undefined, reject));
    return mixer.clipAction(gltf.animations[0]);
}
