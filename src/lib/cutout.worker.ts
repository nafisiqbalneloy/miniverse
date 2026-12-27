/** Runs the cut-out model away from the page, so the page stays smooth. One 320 by 320 picture in, one mask out. */
import * as ort from "onnxruntime-web/wasm";
import { SIDE } from "./mask";

// several cores at once, which the headers in next.config.ts allow
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
ort.env.wasm.wasmPaths = { mjs: "/cutout/runtime.mjs", wasm: "/cutout/runtime.wasm" };
const model = ort.InferenceSession.create("/cutout/figure.onnx", { executionProviders: ["wasm"] });
model.catch(() => {}); // told to the page when it asks for a picture

let line: Promise<unknown> = model.catch(() => {});
self.onmessage = ({ data }: MessageEvent<{ id: number; input: Float32Array }>) => {
  line = line.then(async () => {
    try {
      const m = await model;
      const out = await m.run({
        [m.inputNames[0]]: new ort.Tensor("float32", data.input, [1, 3, SIDE, SIDE]),
      });
      self.postMessage({ id: data.id, mask: out[m.outputNames[0]].data });
    } catch (e) {
      self.postMessage({ id: data.id, error: String(e) });
    }
  });
};
