// Reads STEP files with OpenCascade, the CAD engine FreeCAD uses. The engine is about 7.6 MB,
// so it is only downloaded when someone opens a STEP file.
import occtImport from 'occt-import-js';
import wasmUrl from 'occt-import-js/dist/occt-import-js.wasm?url';
import type { ModelData } from './read-3mf';

self.onmessage = async (e: MessageEvent<string>) => {
  try {
    const [occt, response] = await Promise.all([occtImport({ locateFile: () => wasmUrl }), fetch(e.data)]);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = occt.ReadStepFile(new Uint8Array(await response.arrayBuffer()), null);
    if (!result.success || result.meshes.length === 0) throw new Error('No shapes in this file');
    const model: ModelData = {
      shapes: result.meshes.map((mesh) => ({
        positions: new Float32Array(mesh.attributes.position.array),
        index: new Uint32Array(mesh.index.array),
        color: mesh.color,
      })),
      instances: result.meshes.map((_, shape) => ({ shape })),
    };
    self.postMessage({ model });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
