import { Group, LoadingManager, Mesh, MeshStandardMaterial, type Texture, type WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import transcoder from 'three/examples/jsm/libs/basis/basis_transcoder.js?url';
import wasm from 'three/examples/jsm/libs/basis/basis_transcoder.wasm?url';

export function loadServiceSpoon(group: Group, renderer: WebGLRenderer, invalidate: () => void) {
  let disposed = false;
  let spoon: Group | undefined;
  let grain: Texture | undefined;
  const manager = new LoadingManager();
  manager.setURLModifier(url => url.endsWith('basis_transcoder.js') ? transcoder : url.endsWith('basis_transcoder.wasm') ? wasm : url);
  const textures = new KTX2Loader(manager).setWorkerLimit(1).detectSupport(renderer);
  const release = (model: Group) => model.traverse(node => {
    if (node instanceof Mesh) {
      node.geometry.dispose();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach(material => material.dispose());
    }
  });

  void new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/serving-spoon.glb').then(async asset => {
    if (disposed) { release(asset.scene); return; }
    spoon = asset.scene;
    spoon.position.set(1.29, .16, .4);
    spoon.rotation.y = 2.8;
    group.add(spoon);
    invalidate();
    const map = await textures.loadAsync('/models/brass-grain.ktx2');
    if (disposed) { map.dispose(); return; }
    grain = map;
    spoon.traverse(node => {
      if (node instanceof Mesh && node.material instanceof MeshStandardMaterial) {
        node.material.roughnessMap = map;
        node.material.needsUpdate = true;
      }
    });
    invalidate();
  }).catch(() => { /* The procedural place setting is independently usable. */ });
  return () => {
    disposed = true;
    if (spoon) { group.remove(spoon); release(spoon); }
    grain?.dispose();
    textures.dispose();
  };
}
