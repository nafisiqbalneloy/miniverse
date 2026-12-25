import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Emblem, FigureSpec } from "./specs";

/**
 * Builds one MiniVerse figure out of simple 3D shapes. The figure is our own
 * design (big soft head, mitten hands), not a copy of any toy brand's.
 */

const plastic = (color: string, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.22, ...extra });

function box(w: number, h: number, d: number, r: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, r), mat);
  m.position.set(x, y, z);
  return m;
}
function put(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}
const cyl = (rt: number, rb: number, h: number) => new THREE.CylinderGeometry(rt, rb, h, 48);
const ball = (r: number) => new THREE.SphereGeometry(r, 40, 28);

/** Prints a simple shape on the chest. */
function print(kind: Emblem, color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = g.strokeStyle = color;
  g.lineWidth = 16;
  g.lineJoin = g.lineCap = "round";
  const path = (pts: number[][]) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
    g.stroke();
  };
  if (kind === "star")
    path(Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 40 : 84, a = -Math.PI / 2 + (i * Math.PI) / 5;
      return [128 + r * Math.cos(a), 128 + r * Math.sin(a)];
    }));
  if (kind === "bolt") path([[150, 36], [76, 142], [124, 142], [104, 222], [182, 110], [134, 110]]);
  if (kind === "moon") {
    g.beginPath(); g.arc(128, 128, 82, 0, 7); g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(164, 108, 68, 0, 7); g.fill();
  }
  if (kind === "leaf") {
    g.beginPath(); g.moveTo(60, 200); g.quadraticCurveTo(40, 60, 204, 52); g.quadraticCurveTo(206, 206, 60, 200); g.fill();
    g.globalCompositeOperation = "destination-out"; g.lineWidth = 10;
    g.beginPath(); g.moveTo(70, 192); g.lineTo(168, 88); g.stroke();
  }
  if (kind === "heart") {
    g.beginPath(); g.moveTo(128, 212); g.bezierCurveTo(-20, 110, 70, 10, 128, 84); g.bezierCurveTo(186, 10, 276, 110, 128, 212); g.fill();
  }
  if (kind === "buttons") for (const y of [48, 128, 208]) { g.beginPath(); g.arc(128, y, 17, 0, 7); g.fill(); }
  if (kind === "stripes") for (const y of [40, 104, 168]) g.fillRect(0, y, 256, 34);
  if (kind === "panel") {
    g.lineWidth = 12; g.strokeRect(34, 44, 188, 168);
    [[78, 92], [128, 92], [178, 92]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); });
    g.fillRect(62, 134, 132, 14); g.fillRect(62, 166, 88, 14);
  }
  if (kind === "cross") { g.fillRect(100, 48, 56, 160); g.fillRect(48, 100, 160, 56); }
  if (kind === "collar") { path([[20, 10], [128, 96], [110, 10]]); path([[236, 10], [128, 96], [146, 10]]); path([[114, 104], [142, 104], [154, 210], [128, 236], [102, 210]]); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.4, clearcoat: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
}

function addHat(head: THREE.Group, s: FigureSpec) {
  const m = plastic(s.hatColor);
  const t = plastic(s.trim);
  const add = (...o: THREE.Object3D[]) => head.add(...o);
  /** a shell around the top, back and sides of the head */
  const shell = (h: number, y: number, z = -0.13) => box(1.46, h, 1.14, 0.36, m, 0, y, z);
  switch (s.hat) {
    case "helmet": {
      add(shell(1.24, 0.06));
      const ring = put(new THREE.TorusGeometry(0.52, 0.09, 16, 48), t, 0, -0.56, 0);
      ring.rotation.x = Math.PI / 2;
      add(ring, box(0.16, 0.3, 0.8, 0.07, t, 0, 0.66, -0.12));
      for (const x of [-0.75, 0.75]) { const e = put(cyl(0.2, 0.2, 0.12), t, x, 0, -0.1); e.rotation.z = Math.PI / 2; add(e); }
      break;
    }
    case "visor":
      add(shell(1.0, 0.2), box(1.3, 0.38, 0.2, 0.1, plastic(s.trim, { transmission: 0, roughness: 0.08, clearcoat: 1 }), 0, 0.03, 0.55));
      break;
    case "hood": {
      add(shell(1.26, 0.05, -0.15));
      const p = put(new THREE.ConeGeometry(0.4, 0.62, 40), m, 0, 0.66, -0.42); p.rotation.x = -0.75; add(p);
      break;
    }
    case "cowl":
      add(shell(1.2, 0.09), box(1.32, 0.42, 0.12, 0.06, m, 0, 0.22, 0.53));
      for (const x of [-0.46, 0.46]) { const e = put(new THREE.ConeGeometry(0.17, 0.5, 4), m, x, 0.84, -0.1); e.rotation.y = Math.PI / 4; add(e); }
      break;
    case "wizard": {
      const brim = put(cyl(0.98, 0.98, 0.09), m, 0, 0.42, -0.02);
      const cone = put(cyl(0.3, 0.64, 0.72), m, 0, 0.8, -0.02);
      const tip = put(new THREE.ConeGeometry(0.3, 0.72, 48), m, 0.12, 1.45, -0.08); tip.rotation.z = -0.36;
      add(brim, cone, tip, put(cyl(0.63, 0.66, 0.15), t, 0, 0.52, -0.02));
      break;
    }
    case "crown":
      add(put(cyl(0.56, 0.52, 0.28), m, 0, 0.62, 0));
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + Math.PI / 2;
        add(put(new THREE.ConeGeometry(0.15, 0.34, 24), m, Math.cos(a) * 0.45, 0.9, Math.sin(a) * 0.45), put(ball(0.065), t, Math.cos(a) * 0.45, 1.09, Math.sin(a) * 0.45));
      }
      break;
    case "cap": {
      const d = put(new THREE.SphereGeometry(0.76, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.22, -0.06); d.scale.y = 0.72;
      const b = put(cyl(0.52, 0.52, 0.07), t, 0, 0.27, 0.6); b.scale.set(1.1, 1, 0.9);
      add(d, b, put(ball(0.08), t, 0, 0.78, -0.06));
      break;
    }
    case "chef":
      add(put(cyl(0.58, 0.54, 0.44), m, 0, 0.66, 0));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(put(ball(0.33), m, Math.cos(a) * 0.36, 1.02, Math.sin(a) * 0.36)); }
      add(put(ball(0.4), m, 0, 1.16, 0));
      break;
    case "straw": {
      const d = put(new THREE.SphereGeometry(0.62, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.42, 0);
      add(put(cyl(1.08, 1.12, 0.08), m, 0, 0.42, 0), d, put(cyl(0.63, 0.64, 0.14), t, 0, 0.52, 0));
      break;
    }
    case "knight": {
      add(shell(1.24, 0.06), box(1.34, 0.18, 0.2, 0.08, m, 0, 0.3, 0.5), box(0.15, 0.6, 0.16, 0.06, m, 0, 0.06, 0.54));
      for (let i = 0; i < 4; i++) add(put(ball(0.21 - i * 0.02), t, 0, 0.82 - i * 0.13, 0.12 - i * 0.24));
      break;
    }
    case "antenna":
      for (const x of [-0.3, 0.3]) { const r = put(cyl(0.035, 0.035, 0.5), m, x * 1.15, 0.72, 0); r.rotation.z = -x * 0.7; add(r, put(ball(0.13), t, x * 1.5, 0.98, 0)); }
      break;
    case "headphones": {
      add(shell(0.72, 0.32));
      const b = put(new THREE.TorusGeometry(0.8, 0.07, 16, 48, Math.PI), t, 0, 0.02, 0.02); add(b);
      for (const x of [-0.8, 0.8]) { const e = put(cyl(0.27, 0.27, 0.2), t, x, -0.02, 0.02); e.rotation.z = Math.PI / 2; add(e); }
      break;
    }
    case "bun":
      add(shell(0.78, 0.3), put(ball(0.33), m, 0, 0.88, -0.2));
      break;
    case "long":
      add(shell(0.78, 0.3), box(1.4, 1.35, 0.4, 0.2, m, 0, -0.2, -0.5));
      break;
    case "tuft": {
      add(shell(0.62, 0.36));
      for (const [x, r] of [[-0.24, 0.5], [0.05, 0.1], [0.32, -0.35]]) { const c = put(new THREE.ConeGeometry(0.2, 0.48, 24), m, x, 0.78, 0.1); c.rotation.z = r; add(c); }
      break;
    }
  }
}

export interface BuiltFigure {
  root: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
}

export function buildFigure(s: FigureSpec): BuiltFigure {
  const root = new THREE.Group();
  const skin = plastic(s.skin);
  const torso = plastic(s.torso);
  const legs = plastic(s.legs);
  const ink = plastic("#17201c", { roughness: 0.2 });

  // legs and shoes (feet stand on y = 0)
  for (const x of [-0.31, 0.31]) root.add(box(0.56, 0.78, 0.6, 0.12, legs, x, 0.41, 0), box(0.58, 0.26, 0.78, 0.11, plastic(s.shoes ?? s.legs), x, 0.13, 0.08));
  root.add(box(1.2, 0.3, 0.64, 0.1, plastic(s.trim), 0, 0.86, 0));

  // tapered body
  const g = new RoundedBoxGeometry(1.3, 1.08, 0.7, 6, 0.14);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - 0.13 * (p.getY(i) / 0.54 + 1)));
  g.computeVertexNormals();
  root.add(put(g, torso, 0, 1.47, 0));
  if (s.emblem) root.add(put(new THREE.PlaneGeometry(0.62, 0.62), print(s.emblem, s.emblemColor ?? s.trim), 0, 1.5, 0.353));

  const arm = (side: number) => {
    const a = new THREE.Group();
    a.position.set(side * 0.56, 1.84, 0);
    a.add(put(new THREE.CapsuleGeometry(0.19, 0.5, 10, 24), plastic(s.arms ?? s.torso), 0, -0.3, 0));
    const h = put(ball(0.21), plastic(s.gloves ?? s.skin), 0, -0.76, 0.02);
    h.scale.set(0.9, 1, 1.05);
    a.add(h, put(cyl(0.2, 0.2, 0.09), plastic(s.trim), 0, -0.58, 0));
    a.rotation.z = side * 0.3;
    root.add(a);
    return a;
  };
  const armL = arm(-1);
  const armR = arm(1);

  if (s.cape) {
    const cg = new RoundedBoxGeometry(1.5, 1.85, 0.09, 8, 0.04);
    const cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const y = cp.getY(i), k = (0.92 - y) / 1.85, x = cp.getX(i);
      cp.setX(i, x * (0.62 + 0.5 * k));
      cp.setZ(i, cp.getZ(i) - 0.26 * k + 0.12 * x * x);
    }
    cg.computeVertexNormals();
    root.add(put(cg, plastic(s.cape), 0, 1.13, -0.44));
  }
  const inHand = (o: THREE.Object3D) => { o.position.y = -0.76; armR.add(o); armR.rotation.x = -0.45; };
  if (s.item === "staff") {
    const o = new THREE.Group();
    o.add(put(cyl(0.055, 0.055, 2.5), plastic("#7a4a25"), 0, 0.45, 0.12), put(ball(0.2), plastic(s.trim, { emissive: s.trim, emissiveIntensity: 0.35 }), 0, 1.8, 0.12));
    o.rotation.x = 0.45; o.rotation.z = -0.3; inHand(o);
  }
  if (s.item === "spoon") {
    const o = new THREE.Group();
    const b = put(ball(0.2), plastic("#c98b4e"), 0, 0.85, 0.12); b.scale.z = 0.4;
    o.add(put(cyl(0.05, 0.05, 1), plastic("#c98b4e"), 0, 0.3, 0.12), b);
    o.rotation.z = -0.3; inHand(o);
  }
  if (s.item === "shield") {
    const o = new THREE.Group();
    const d = put(cyl(0.52, 0.52, 0.1), plastic(s.trim), 0, 0.1, 0.32); d.rotation.x = Math.PI / 2;
    const e = put(cyl(0.38, 0.38, 0.14), plastic(s.torso), 0, 0.1, 0.32); e.rotation.x = Math.PI / 2;
    const b = put(ball(0.13), plastic(s.trim), 0, 0.1, 0.4);
    o.add(d, e, b); inHand(o); o.rotation.x = 0.45;
  }

  // head
  const head = new THREE.Group();
  head.position.y = 2.58;
  head.add(box(1.28, 1.08, 1.06, 0.34, skin));
  root.add(put(cyl(0.3, 0.3, 0.2), skin, 0, 2.05, 0), head);
  const z = 0.535;
  for (const x of [-0.25, 0.25]) {
    const e = put(ball(0.1), s.eyes ? plastic(s.eyes, { emissive: s.eyes, emissiveIntensity: 0.6 }) : ink, x, 0.03, z);
    e.scale.set(0.8, s.face === "calm" ? 0.35 : 1.15, 0.3);
    const shine = put(ball(0.028), plastic("#ffffff"), x + 0.025, 0.08, z + 0.03);
    head.add(e);
    if (!s.eyes && s.face !== "calm") head.add(shine);
    if (s.face === "stern") { const b = box(0.24, 0.055, 0.05, 0.02, ink, x, 0.22, z); b.rotation.z = x > 0 ? 0.28 : -0.28; head.add(b); }
  }
  const mouth = put(new THREE.TorusGeometry(s.face === "grin" ? 0.17 : 0.12, 0.026, 10, 28, Math.PI), ink, 0, s.face === "stern" ? -0.3 : -0.17, z);
  if (s.face === "stern") mouth.scale.y = 0.45; else mouth.rotation.z = Math.PI;
  head.add(mouth);
  if (s.face === "grin") { const c = put(new THREE.CircleGeometry(0.17, 28, Math.PI, Math.PI), plastic("#ffffff"), 0, -0.17, z - 0.004); head.add(c); }
  if (s.beard) { const b = box(1.16, 0.62, 0.34, 0.16, plastic(s.beard), 0, -0.5, 0.45); head.add(b); mouth.position.z += 0.1; mouth.position.y = -0.24; }
  addHat(head, s);

  return { root, head, armL, armR };
}

export function disposeFigure(o: THREE.Object3D) {
  o.traverse((c) => {
    if (c instanceof THREE.Mesh) {
      c.geometry.dispose();
      const m = c.material as THREE.MeshPhysicalMaterial;
      m.map?.dispose();
      m.dispose();
    }
  });
}
