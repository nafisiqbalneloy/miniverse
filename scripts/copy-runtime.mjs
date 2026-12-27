// Puts the program that runs the cut-out model where browsers can fetch it. Runs before dev and build.
import { copyFileSync } from "node:fs";

for (const end of ["mjs", "wasm"])
  copyFileSync(
    new URL(`../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.${end}`, import.meta.url),
    new URL(`../public/cutout/runtime.${end}`, import.meta.url),
  );
