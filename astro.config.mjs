import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.kevinolson.org',
  output: 'static',
  vite: {
    // The 3D viewer loads these on demand. Preparing them up front stops `npm run dev`
    // from reloading the page the first time a model is opened.
    optimizeDeps: {
      include: [
        'three',
        'three/addons/controls/OrbitControls.js',
        'three/addons/loaders/STLLoader.js',
        'three/addons/loaders/OBJLoader.js',
        'three/addons/loaders/GLTFLoader.js',
        'three/addons/libs/fflate.module.js',
        'occt-import-js',
      ],
    },
  },
});
