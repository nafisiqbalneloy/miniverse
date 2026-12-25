// Draws every figure in src/lib/figure/specs.ts to public/figures/<key>.webp
// Run: CHROME=/path/to/chrome node scripts/render-figures.mjs   (needs: npm i --no-save playwright-core)
import { writeFileSync } from "node:fs";
import { build } from "esbuild";
import { chromium } from "playwright-core";

const W = 440,
  H = 600;
const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: "ts",
    contents: `
      import { FIGURES } from "./src/lib/figure/specs";
      import { buildFigure } from "./src/lib/figure/build";
      import { setupScene, castShadows } from "./src/lib/figure/scene";
      const c = document.createElement("canvas");
      const { renderer, scene, camera } = setupScene(c, { preserve: true });
      renderer.setPixelRatio(1); renderer.setSize(${W}, ${H});
      camera.aspect = ${W / H}; camera.position.set(0, 2.85, 11.4); camera.lookAt(0, 2.29, 0); camera.updateProjectionMatrix();
      window.keys = Object.keys(FIGURES);
      window.shot = (k) => { const f = buildFigure(FIGURES[k]); castShadows(f.root); f.root.rotation.y = -0.36; scene.add(f.root); renderer.render(scene, camera); scene.remove(f.root); return c.toDataURL("image/webp", 0.86); };`,
  },
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
  define: { "process.env.NEXT_PUBLIC_ASSET_BASE": '""' },
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e));
await page.addScriptTag({ content: outputFiles[0].text });
for (const k of await page.evaluate("keys")) {
  const url = await page.evaluate((k) => window.shot(k), k);
  writeFileSync(`public/figures/${k}.webp`, Buffer.from(url.split(",")[1], "base64"));
}
await browser.close();
