// Three.js viewer for STL/OBJ/STEP/3MF/GLB/GLTF (Fusion 360 and slicer exports).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { ModelData } from './read-3mf';

const stlLoader = new STLLoader();
const objLoader = new OBJLoader();
const gltfLoader = new GLTFLoader();

function getExt(url: string): string {
  const path = url.split('?')[0];
  const m = path.match(/\.(stl|obj|glb|gltf|3mf|step|stp)$/i);
  return m ? m[1].toLowerCase() : '';
}

const defaultMaterial = new THREE.MeshPhongMaterial({ color: 0x90a4ae, flatShading: true, side: THREE.DoubleSide });

/** Has a worker read the file, so a slow one doesn't freeze the page. */
function loadInWorker(worker: Worker, url: string, signal: AbortSignal): Promise<THREE.Group> {
  return new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => { worker.terminate(); reject(new Error('Closed')); });
    worker.onerror = () => { worker.terminate(); reject(new Error('Worker failed')); };
    worker.onmessage = (e: MessageEvent<{ model?: ModelData; error?: string }>) => {
      worker.terminate();
      if (!e.data.model) return reject(new Error(e.data.error));
      const { shapes, instances } = e.data.model;
      const geometries = shapes.map((shape) => {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(shape.positions, 3));
        geometry.setIndex(new THREE.BufferAttribute(shape.index, 1));
        return geometry;
      });
      const materials = shapes.map(({ color }) => {
        if (!color) return defaultMaterial;
        const material = defaultMaterial.clone();
        material.color.setRGB(...color, THREE.SRGBColorSpace);
        return material;
      });
      const group = new THREE.Group();
      for (const { shape, matrix } of instances) {
        const mesh = new THREE.Mesh(geometries[shape], materials[shape]);
        if (matrix) mesh.applyMatrix4(new THREE.Matrix4().fromArray(matrix));
        group.add(mesh);
      }
      resolve(group);
    };
    worker.postMessage(new URL(url, window.location.href).href);
  });
}

function loadModel(
  url: string,
  ext: string,
  signal: AbortSignal
): Promise<THREE.Group | THREE.Mesh | THREE.BufferGeometry> {
  if (ext === '3mf') {
    return loadInWorker(new Worker(new URL('./3mf-worker.ts', import.meta.url), { type: 'module' }), url, signal);
  }
  if (ext === 'step' || ext === 'stp') {
    return loadInWorker(new Worker(new URL('./step-worker.ts', import.meta.url), { type: 'module' }), url, signal);
  }
  return new Promise((resolve, reject) => {
    if (ext === 'stl') {
      stlLoader.load(
        url,
        (geom) => resolve(geom),
        undefined,
        (e) => reject(e)
      );
    } else if (ext === 'obj') {
      objLoader.load(
        url,
        (group) => resolve(group),
        undefined,
        (e) => reject(e)
      );
    } else if (ext === 'glb' || ext === 'gltf') {
      gltfLoader.load(
        url,
        (gltf) => resolve(gltf.scene),
        undefined,
        (e) => reject(e)
      );
    } else {
      reject(new Error('Unsupported model format'));
    }
  });
}

/** Loads the model named in data-src and shows it inside the element. */
export function mountViewer(el: HTMLElement): void {
  const src = el.getAttribute('data-src');
  const label = el.getAttribute('data-label') || 'Model';
  if (!src) return;

  const ext = getExt(src);
  if (!['stl', 'obj', 'glb', 'gltf', '3mf', 'step', 'stp'].includes(ext)) return;

  const wrap = document.createElement('div');
  wrap.className = 'embed-3d-wrap';
  const canvas = document.createElement('canvas');
  wrap.appendChild(canvas);
  el.appendChild(wrap);

  const width = el.offsetWidth || 640;
  // The preview has the window to itself, so the model can be larger there.
  const heightFor = (w: number) => 'large' in el.dataset
    ? Math.max(260, Math.min(w * 0.7, window.innerHeight * 0.75))
    : Math.min(360, Math.max(260, w * 0.5));
  const height = heightFor(width);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1e1e1e);
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
  camera.position.set(2, 2, 2);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  const ambient = new THREE.AmbientLight(0xffffff, 1.2);
  scene.add(ambient);
  const dir = new THREE.DirectionalLight(0xffffff, 2);
  dir.position.set(2, 4, 3);
  scene.add(dir);

  const loading = document.createElement('p');
  loading.className = 'embed-3d-error';
  loading.textContent = 'Loading model...';
  wrap.prepend(loading);

  const closed = new AbortController();
  loadModel(src, ext, closed.signal)
    .finally(() => loading.remove())
    .then((result) => {
      const root = result instanceof THREE.BufferGeometry
        ? new THREE.Mesh(result, defaultMaterial)
        : result as THREE.Object3D;
      if (root instanceof THREE.Mesh && !root.material) root.material = defaultMaterial;
      if (root instanceof THREE.Group) {
        root.traverse((child) => {
          if (child instanceof THREE.Mesh && !child.material) child.material = defaultMaterial;
        });
      }
      // CAD and printing files point Z up; Three.js and glTF point Y up.
      if (!['glb', 'gltf'].includes(ext)) root.rotation.x = -Math.PI / 2;
      scene.add(root);
      const box = new THREE.Box3().setFromObject(root);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      root.position.sub(center);
      const maxDim = Math.max(size.x, size.y, size.z);
      if (maxDim > 0) camera.position.multiplyScalar(maxDim * 0.55);
      // Large models would otherwise be cut off in the distance.
      camera.far = Math.max(1000, maxDim * 20);
      camera.updateProjectionMatrix();
      controls.update();
    })
    .catch(() => {
      const msg = document.createElement('p');
      msg.className = 'embed-3d-error';
      msg.textContent = `Could not load model: ${label}`;
      wrap.appendChild(msg);
    });

  function animate() {
    // Stop once the viewer is taken off the page, such as when a preview closes.
    if (!el.isConnected) {
      closed.abort();
      ro.disconnect();
      controls.dispose();
      scene.traverse((child) => { if (child instanceof THREE.Mesh) child.geometry.dispose(); });
      renderer.dispose();
      return;
    }
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(() => {
    const w = el.offsetWidth;
    if (!w) return;
    const h = heightFor(w);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  ro.observe(el);
  animate();
}
