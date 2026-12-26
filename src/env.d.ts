/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare module 'occt-import-js' {
  interface Mesh {
    attributes: { position: { array: number[] } };
    index: { array: number[] };
    /** Red, green and blue from 0 to 1. */
    color?: [number, number, number];
  }
  interface Occt {
    ReadStepFile(content: Uint8Array, params: object | null): { success: boolean; meshes: Mesh[] };
  }
  export default function occtImport(options: { locateFile: () => string }): Promise<Occt>;
}
