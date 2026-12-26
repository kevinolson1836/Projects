// Reads the shapes out of a .3mf file. Runs in a worker, since large prints take several seconds.
// Three.js has a 3MF loader, but it can't follow the multi-part files that Bambu Studio saves.
import { unzipSync } from 'three/addons/libs/fflate.module.js';

export interface Shape {
  positions: Float32Array;
  index: Uint32Array;
  /** Red, green and blue from 0 to 1. */
  color?: [number, number, number];
}

export interface ModelData {
  shapes: Shape[];
  /** Where each shape goes. Matrices are column-major, as Three.js stores them. */
  instances: { shape: number; matrix?: number[] }[];
}

interface Part {
  path: string;
  id: string;
  matrix: number[];
}

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const MAIN = '3D/3dmodel.model';

function attr(tag: string, name: string): string | undefined {
  const start = tag.indexOf(` ${name}="`);
  if (start < 0) return undefined;
  const from = start + name.length + 3;
  return tag.slice(from, tag.indexOf('"', from));
}

function parseMatrix(text: string | undefined): number[] {
  const m = text?.trim().split(/\s+/).map(Number);
  if (!m || m.length !== 12 || m.some(Number.isNaN)) return IDENTITY;
  return [m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, m[9], m[10], m[11], 1];
}

function multiply(a: number[], b: number[]): number[] {
  const out = new Array(16).fill(0);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k < 4; k++) out[col * 4 + row] += a[k * 4 + row] * b[col * 4 + k];
    }
  }
  return out;
}

export function read3mf(data: Uint8Array): ModelData {
  const files: Record<string, Uint8Array> = unzipSync(data, {
    filter: (file: { name: string }) => /\.model$/i.test(file.name),
  });
  const shapes: Shape[] = [];
  const meshes = new Map<string, number>();
  const components = new Map<string, Part[]>();
  const build: Part[] = [];

  for (const path of Object.keys(files)) {
    const xml = new TextDecoder().decode(files[path]);
    delete files[path];
    const tags = /<(\/?)(?:\w+:)?(object|vertex|triangle|component|item)(?=[\s/>])([^>]*)>/g;
    const part = (tag: string): Part => ({
      path: (attr(tag, 'p:path') ?? path).replace(/^\//, ''),
      id: attr(tag, 'objectid') ?? '',
      matrix: parseMatrix(attr(tag, 'transform')),
    });
    let key = '';
    let positions = new Float32Array(3072);
    let index = new Uint32Array(3072);
    let p = 0;
    let t = 0;
    for (let match = tags.exec(xml); match; match = tags.exec(xml)) {
      const [, closing, name, tag] = match;
      if (name === 'vertex') {
        if (p + 3 > positions.length) {
          const bigger = new Float32Array(positions.length * 2);
          bigger.set(positions);
          positions = bigger;
        }
        positions[p++] = Number(attr(tag, 'x'));
        positions[p++] = Number(attr(tag, 'y'));
        positions[p++] = Number(attr(tag, 'z'));
      } else if (name === 'triangle') {
        if (t + 3 > index.length) {
          const bigger = new Uint32Array(index.length * 2);
          bigger.set(index);
          index = bigger;
        }
        index[t++] = Number(attr(tag, 'v1'));
        index[t++] = Number(attr(tag, 'v2'));
        index[t++] = Number(attr(tag, 'v3'));
      } else if (name === 'object' && !closing) {
        key = `${path}#${attr(tag, 'id')}`;
        p = 0;
        t = 0;
      } else if (name === 'object') {
        if (t > 0) {
          meshes.set(key, shapes.length);
          shapes.push({ positions: positions.slice(0, p), index: index.slice(0, t) });
        }
      } else if (name === 'component' && !closing) {
        const list = components.get(key) ?? [];
        list.push(part(tag));
        components.set(key, list);
      } else if (name === 'item' && !closing && path.toLowerCase() === MAIN.toLowerCase()) {
        build.push(part(tag));
      }
    }
  }

  const instances: ModelData['instances'] = [];
  const place = (item: Part, parent: number[], depth: number) => {
    const key = `${item.path}#${item.id}`;
    const matrix = multiply(parent, item.matrix);
    const shape = meshes.get(key);
    if (shape !== undefined) instances.push({ shape, matrix });
    // The depth limit stops a damaged file that refers to itself.
    if (depth < 16) components.get(key)?.forEach((child) => place(child, matrix, depth + 1));
  };
  build.forEach((item) => place(item, IDENTITY, 0));
  if (instances.length === 0) shapes.forEach((_, shape) => instances.push({ shape, matrix: IDENTITY }));
  if (instances.length === 0) throw new Error('No shapes in this file');
  return { shapes, instances };
}
