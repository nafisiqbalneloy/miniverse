import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Same lights for the live 3D figure and the still pictures. */
export function setupScene(canvas: HTMLCanvasElement, opts: { preserve?: boolean } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: opts.preserve });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;
  pm.dispose();
  const key = new THREE.DirectionalLight("#fff6e8", 2.4);
  key.position.set(-3, 6, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 5, bottom: -1 });
  const rim = new THREE.DirectionalLight("#cfe6ff", 1.6);
  rim.position.set(4, 4, -4);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  return { renderer, scene, camera, env };
}
export function castShadows(o: THREE.Object3D) {
  o.traverse((c) => {
    if (c instanceof THREE.Mesh) c.castShadow = c.receiveShadow = true;
  });
}
