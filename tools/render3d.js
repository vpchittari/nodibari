// =============================================================
// tools/render3d.js — turn 3D models (.glb, e.g. Kenney packs)
// into 2D sprites drawn from the game's camera angle.
//
//   const { canvas, w, h } = await renderSprite(spec);
//
// spec = {
//   parts: [{ model: 'models/nature/tree_oak.glb', pos: [x, y, z], rot: 0 (deg),
//             scale: 1, tint: '#ffffff', anim: 'idle' }],
//   unitPx: 64,     // logical pixels per model unit (1 map cell = 64)
//   width: 60,      // OR: fit the result to this many logical px wide
//   height: 80,     // OR: fit to this height
//   icon: true,     // make a 64x64 inventory icon instead of a map sprite
//   shadow: true,   // soft ground shadow under map sprites
//   elevation: 52,  // camera tilt in degrees (game view ≈ 52)
//   turn: 0,        // spin the whole thing (degrees)
// }
// =============================================================

import * as THREE from 'three';
import { GLTFLoader } from '../lib/three/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const bufferCache = new Map();
let renderer = null;

function getRenderer() {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
  }
  return renderer;
}

/** Load a .glb fresh each time (so skinned characters can be posed independently). */
async function loadModel(url) {
  if (!bufferCache.has(url)) {
    bufferCache.set(url, fetch(url).then((r) => {
      if (!r.ok) throw new Error(`Model not found: ${url}`);
      return r.arrayBuffer();
    }));
  }
  const buf = await bufferCache.get(url);
  const base = url.slice(0, url.lastIndexOf('/') + 1);
  return new Promise((res, rej) => loader.parse(buf, base, res, rej));
}

// Kenney packs use different units. These factors make 1 unit ≈ 1 map
// cell for every pack, so models from different packs can be combined
// in one sprite at believable sizes. Add your own packs here.
export const PACK_SCALE = {
  nature: 1, fantasy: 1.2, survival: 2, food: 0.28, furniture: 2, pets: 0.15, chars: 1.6,
};
function packScale(url) {
  const m = /models\/([^/]+)\//.exec(url);
  return (m && PACK_SCALE[m[1]]) ?? 1;
}

async function buildGroup(spec) {
  const group = new THREE.Group();
  for (const p of spec.parts) {
    const gltf = await loadModel(p.model);
    const obj = gltf.scene;
    if (p.anim && gltf.animations?.length) {
      const clip = gltf.animations.find((a) => a.name === p.anim) ?? gltf.animations[0];
      const mixer = new THREE.AnimationMixer(obj);
      mixer.clipAction(clip).play();
      mixer.setTime(p.animTime ?? 0.2);
    }
    obj.traverse((o) => {
      if (o.isMesh) {
        o.frustumCulled = false;
        if (p.tint || p.color) {
          o.material = o.material.clone();
          if (p.color) o.material.map = null; // replace texture with a flat colour
          o.material.color = new THREE.Color(p.color ?? p.tint);
        }
      }
    });
    const s = p.scale ?? 1;
    const k = packScale(p.model);
    obj.scale.set(...(Array.isArray(s) ? s : [s, s, s]).map((v) => v * k));
    obj.rotation.set(THREE.MathUtils.degToRad(p.rotX ?? 0), THREE.MathUtils.degToRad(p.rot ?? 0), THREE.MathUtils.degToRad(p.rotZ ?? 0));
    // centre each part on its own footprint (Kenney origins vary), base on y = 0
    if (p.center !== false) {
      obj.updateMatrixWorld(true);
      const b = boundsOf(obj);
      const c = b.getCenter(new THREE.Vector3());
      obj.position.set(-c.x, -b.min.y, -c.z);
    }
    const pos = p.pos ?? [0, 0, 0];
    obj.position.x += pos[0]; obj.position.y += pos[1]; obj.position.z += pos[2];
    group.add(obj);
  }
  group.rotation.y = THREE.MathUtils.degToRad(spec.turn ?? 0);
  group.updateMatrixWorld(true);
  return group;
}

/** Bounding box of everything, including posed skinned meshes. */
function boundsOf(group) {
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  group.traverse((o) => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 4000));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i);
      if (o.isSkinnedMesh) o.applyBoneTransform(i, v);
      v.applyMatrix4(o.matrixWorld);
      box.expandByPoint(v);
    }
  });
  return box;
}

export async function renderSprite(spec, { res = 2 } = {}) {
  const r = getRenderer();
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x8a7a66, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(-4, 7, 5); // top-left, like the painted art
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffe2c4, 0.5);
  fill.position.set(5, 2, 3);
  scene.add(fill);

  const group = await buildGroup(spec);
  scene.add(group);

  // camera looking from the south, tilted down
  const el = THREE.MathUtils.degToRad(spec.elevation ?? 52);
  const box = boundsOf(group);
  const center = box.getCenter(new THREE.Vector3());
  const camDir = new THREE.Vector3(0, Math.sin(el), Math.cos(el));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 1000);
  cam.position.copy(center).addScaledVector(camDir, 50);
  cam.lookAt(center);
  cam.updateMatrixWorld(true);

  // project the box corners into camera space to get the 2D extent
  const inv = cam.matrixWorldInverse;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
    const p = new THREE.Vector3(x, y, z).applyMatrix4(inv);
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  const wu = maxX - minX, hu = maxY - minY;

  let ppu; // logical px per model unit
  if (spec.icon) ppu = 52 / Math.max(wu, hu);
  else if (spec.width) ppu = spec.width / wu;
  else if (spec.height) ppu = spec.height / hu;
  else ppu = spec.unitPx ?? 64;

  const pad = 2;
  const shadowPad = spec.icon || spec.shadow === false ? 0 : 6;
  const W = spec.icon ? 64 : Math.ceil(wu * ppu + pad * 2);
  const H = spec.icon ? 64 : Math.ceil(hu * ppu + pad * 2 + shadowPad);

  // frame the camera so the model lands in the right place
  const halfW = W / 2 / ppu, halfH = H / 2 / ppu;
  const cx = (minX + maxX) / 2;
  const cy = spec.icon ? (minY + maxY) / 2 : minY - (pad + shadowPad) / ppu + halfH;
  cam.left = cx - halfW; cam.right = cx + halfW; cam.top = cy + halfH; cam.bottom = cy - halfH;
  cam.updateProjectionMatrix();

  r.setPixelRatio(1);
  r.setSize(W * res, H * res, false);
  r.render(scene, cam);

  // composite: shadow first, then the model
  const out = document.createElement('canvas');
  out.width = W * res; out.height = H * res;
  const g = out.getContext('2d');
  if (!spec.icon && spec.shadow !== false) {
    const sw = Math.min(W - 4, wu * ppu * 0.9) * res / 2;
    const sh = Math.max(5, sw * 0.28);
    const sx = W * res / 2, sy = (H - shadowPad - pad - 1) * res;
    const grad = g.createRadialGradient(sx, sy, 0, sx, sy, sw);
    grad.addColorStop(0, 'rgba(30,20,10,0.38)');
    grad.addColorStop(0.6, 'rgba(30,20,10,0.16)');
    grad.addColorStop(1, 'rgba(30,20,10,0)');
    g.save(); g.translate(sx, sy); g.scale(1, sh / sw); g.translate(-sx, -sy);
    g.fillStyle = grad; g.beginPath(); g.arc(sx, sy, sw, 0, Math.PI * 2); g.fill(); g.restore();
  }
  if (spec.icon) {
    g.shadowColor = 'rgba(40,25,10,0.35)';
    g.shadowBlur = 4 * res;
    g.shadowOffsetY = 2 * res;
  }
  g.drawImage(r.domElement, 0, 0);

  // dispose GPU memory
  group.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); } });
  return { canvas: out, w: W, h: H, sizeUnits: { w: wu, h: hu, depth: box.max.z - box.min.z } };
}

/** Size of a model's bounding box in model units: { x, y, z } (for tuning specs). */
export async function measureModel(url) {
  const g = await buildGroup({ parts: [{ model: url }] });
  const b = boundsOf(g);
  const s = b.getSize(new THREE.Vector3());
  return { x: +s.x.toFixed(3), y: +s.y.toFixed(3), z: +s.z.toFixed(3), minY: +b.min.y.toFixed(3) };
}
