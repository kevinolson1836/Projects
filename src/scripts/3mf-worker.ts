import { read3mf } from './read-3mf';

self.onmessage = async (e: MessageEvent<string>) => {
  try {
    const response = await fetch(e.data);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const model = read3mf(new Uint8Array(await response.arrayBuffer()));
    const buffers = model.shapes.flatMap((s) => [s.positions.buffer, s.index.buffer]);
    self.postMessage({ model }, { transfer: buffers as ArrayBuffer[] });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
