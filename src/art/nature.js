// =============================================================
// art/nature.js — outdoor plants, rubble, trees and map-boundary
// fillers for the lush, rain-soaked Bengal garden after the monsoon.
// =============================================================
import { svg, lin, rad, shadow, shade, P, scatter, rng, f } from './lib.js';

const TAU = Math.PI * 2;
const pt = (x, y) => `${f(x)} ${f(y)}`;

// ---------- small geometry helpers ----------

/** Smooth closed path through points (quadratic through midpoints). */
function smooth(pts) {
  const n = pts.length;
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${pt(...m(pts[n - 1], pts[0]))}`;
  for (let i = 0; i < n; i++) d += `Q${pt(...pts[i])} ${pt(...m(pts[i], pts[(i + 1) % n]))}`;
  return d + 'Z';
}

/** Soft lumpy blob. */
function lump(cx, cy, rx, ry, n, jit, r) {
  const pts = [];
  const off = r() * TAU;
  for (let i = 0; i < n; i++) {
    const a = off + (i / n) * TAU;
    const k = 1 + (r() - 0.5) * 2 * jit;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(pts);
}

/** Scalloped "cauliflower" outline — the classic storybook foliage clump. */
function scallop(cx, cy, rx, ry, n, r, jit = 0.12, bulge = 0.62) {
  const pts = [];
  const off = r() * TAU;
  for (let i = 0; i < n; i++) {
    const a = off + (i / n) * TAU + (r() - 0.5) * 0.25;
    const k = 1 + (r() - 0.5) * 2 * jit;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  let d = `M${pt(...pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const rr = Math.hypot(q[0] - p[0], q[1] - p[1]) * bulge * (0.9 + r() * 0.3);
    d += `A${f(rr)} ${f(rr)} 0 0 1 ${pt(...q)}`;
  }
  return d + 'Z';
}

/** Leaf outline pointing "up" (towards -y) from its base at 0,0. */
const leafD = (l, w) => `M0 0Q${f(w)} ${f(-l * 0.42)} 0 ${f(-l)}Q${f(-w)} ${f(-l * 0.42)} 0 0Z`;

/** Leaf placed at x,y, rotated by a degrees (0 = pointing up). */
function leaf(x, y, l, w, a, fill, op = 1, vein = '') {
  const tr = `translate(${f(x)} ${f(y)}) rotate(${f(a)})`;
  let s = `<path d="${leafD(l, w)}" transform="${tr}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  if (vein) s += `<path d="M0 0L0 ${f(-l * 0.85)}" transform="${tr}" stroke="${vein}" stroke-width="0.5" fill="none" opacity="0.7"/>`;
  return s;
}

/** Heart-shaped creeper leaf pointing up from its stalk at 0,0. */
const heartD = (l, w) =>
  `M0 0C${f(-w * 0.5)} ${f(l * 0.12)} ${f(-w)} ${f(-l * 0.2)} ${f(-w * 0.8)} ${f(-l * 0.5)}Q${f(-w * 0.45)} ${f(-l * 0.88)} 0 ${f(-l)}Q${f(w * 0.45)} ${f(-l * 0.88)} ${f(w * 0.8)} ${f(-l * 0.5)}C${f(w)} ${f(-l * 0.2)} ${f(w * 0.5)} ${f(l * 0.12)} 0 0Z`;

/** Four-point twinkle. */
const star = (x, y, s) =>
  `M${pt(x, y - s)}Q${pt(x + s * 0.16, y - s * 0.16)} ${pt(x + s, y)}Q${pt(x + s * 0.16, y + s * 0.16)} ${pt(x, y + s)}Q${pt(x - s * 0.16, y + s * 0.16)} ${pt(x - s, y)}Q${pt(x - s * 0.16, y - s * 0.16)} ${pt(x, y - s)}Z`;

/** Three foliage gradients (light / mid / dark), each a lit-from-top-left sphere. */
function mix(a, b, t) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const c = (s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t);
  return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
}

/** Three foliage gradients (light / mid / dark), each a lit-from-top-left sphere.
 *  Highlights shift toward warm yellow-green (not white) so leaves stay lush. */
function folGrads(pre, base, hi = 0.32) {
  const g = (id, c) => rad(id, [[0, mix(c, '#d6ec7a', hi * 1.5)], [0.5, c], [1, mix(shade(c, -0.45), '#10301c', 0.2)]], { cx: 0.36, cy: 0.3, r: 0.8 });
  return g(pre + '0', mix(base, '#9ccc4a', 0.35)) + g(pre + '1', base) + g(pre + '2', shade(base, -0.25));
}

/**
 * A painterly canopy: dark silhouette, overlapping lit clumps, edge leaves,
 * highlight leaves and wet glints.
 */
function canopy(o) {
  const {
    cx, cy, rx, ry, n = 14, seed = 1, pre = 'c', sil, cr = [0.24, 0.38], lobes = 9,
    edge = 26, hi = 22, leafL = 7, leafW = 2.4, edgeCol, hiCol, glints = 6, flat = 1,
  } = o;
  const r = rng(seed);
  let s = `<path d="${scallop(cx, cy, rx, ry, 18, r, 0.07, 0.6)}" fill="${sil}"/>`;
  // edge leaves breaking the silhouette
  for (let i = 0; i < edge; i++) {
    const a = (i / edge) * TAU + r() * 0.2;
    const x = cx + Math.cos(a) * rx * 0.97, y = cy + Math.sin(a) * ry * 0.97;
    const deg = (a * 180) / Math.PI + 90 + (r() - 0.5) * 40;
    s += leaf(x, y, leafL * (0.8 + r() * 0.5), leafW, deg, edgeCol || sil);
  }
  const cl = [];
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.74;
    cl.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d * flat, Math.min(rx, ry) * (cr[0] + r() * (cr[1] - cr[0]))]);
  }
  cl.sort((p, q) => p[1] - q[1]);
  for (const [x, y, rr] of cl) {
    const t = ((x - cx) / rx + (y - cy) / ry) * 0.6;
    const id = t < -0.2 ? pre + '0' : t > 0.22 ? pre + '2' : pre + '1';
    s += `<path d="${scallop(x, y, rr * 1.18, rr, lobes, r, 0.1)}" fill="url(#${id})"/>`;
  }
  // highlight clumps in the top-left light
  for (let i = 0; i < 4; i++) {
    const a = -2.3 + (r() - 0.5) * 1.4, d = 0.35 + r() * 0.3;
    const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    const rr = Math.min(rx, ry) * (0.14 + r() * 0.08);
    s += `<path d="${scallop(x, y, rr * 1.2, rr, 7, r, 0.1)}" fill="url(#${pre}0)"/>`;
  }
  // individual highlight leaves, biased to the top-left
  for (let i = 0; i < hi; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.82;
    const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    const lit = (x - cx) / rx + (y - cy) / ry < 0.2;
    s += leaf(x, y, leafL * (0.7 + r() * 0.5), leafW * 0.9, -40 + r() * 80 + (x < cx ? -30 : 30),
      lit ? (hiCol || P.leafLight) : shade(sil, 0.25), lit ? 0.85 : 0.6);
  }
  // wet glints
  for (let i = 0; i < glints; i++) {
    const a = -2.4 + (r() - 0.5) * 1.6, d = 0.2 + r() * 0.6;
    s += `<ellipse cx="${f(cx + Math.cos(a) * rx * d)}" cy="${f(cy + Math.sin(a) * ry * d)}" rx="${f(1.2 + r())}" ry="0.8" fill="#fffbe6" opacity="0.55"/>`;
  }
  return s;
}

/** Tapered bamboo culm as a filled quad; returns [body, nodes]. */
function culm(x0, y0, x1, y1, w0, w1, bend, fill, nodeCol, seg = 14) {
  const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2;
  const P0 = (t) => {
    const u = 1 - t;
    return [u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1];
  };
  const L = [], R = [];
  const N = 8;
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, y] = P0(t), w = (w0 + (w1 - w0) * t) / 2;
    L.push([x - w, y]); R.push([x + w, y]);
  }
  let d = `M${pt(...L[0])}`;
  for (let i = 1; i <= N; i++) d += `L${pt(...L[i])}`;
  for (let i = N; i >= 0; i--) d += `L${pt(...R[i])}`;
  const body = `<path d="${d}Z" fill="${fill}"/>`;
  const len = Math.hypot(x1 - x0, y1 - y0);
  let nd = '';
  for (let s = seg * 0.7; s < len - 4; s += seg * (0.9 + ((s * 7) % 3) * 0.08)) {
    const t = s / len, [x, y] = P0(t), w = (w0 + (w1 - w0) * t) / 2 + 0.4;
    nd += `M${pt(x - w, y + 0.4)}Q${pt(x, y + 1.3)} ${pt(x + w, y + 0.4)}`;
  }
  const nodes = nd ? `<path d="${nd}" stroke="${nodeCol}" stroke-width="0.9" fill="none" stroke-linecap="round"/>` : '';
  return [body, nodes, P0];
}

/** Draw fn(dx) at dx and its wrap-around copies so a 64-wide strip tiles. */
function wrap(x, ext, fn, W = 64) {
  let s = fn(x);
  if (x - ext < 0) s += fn(x + W);
  if (x + ext > W) s += fn(x - W);
  return s;
}

// ---------- the sprites ----------

function weeds() {
  const defs =
    lin('wb', [[0, '#a9cf6a'], [0.55, P.leaf], [1, P.leafDark]]) +
    lin('wd', [[0, '#5f9440'], [1, shade(P.leafDark, -0.35)]]) +
    lin('wy', [[0, '#d2c870'], [0.6, '#7fa646'], [1, P.leafDark]]) +
    lin('ks', [[0, '#e8e2d2', 0.7], [0.5, '#ffffff'], [1, '#ffffff', 0.6]], { x1: 0, y1: 0, x2: 1, y2: 0 });
  const base = 66;
  const blade = (x, h, bend, w, fill) =>
    `<path d="M${pt(x - w, base)}Q${pt(x + bend * 0.25 - w * 0.4, base - h * 0.6)} ${pt(x + bend, base - h)}Q${pt(x + bend * 0.25 + w * 0.3, base - h * 0.55)} ${pt(x + w, base)}Z" fill="${fill}"/>`;
  let b = shadow(32, 66, 25, 6);
  b += scatter(16, 11, (i, r) => {
    const x = 15 + r() * 34;
    return blade(x, 28 + r() * 22, (x - 32) * 0.9 + (r() - 0.5) * 16, 1.5 + r(), 'url(#wd)');
  });
  // white kash-flower plumes (the autumn grass of Bengal)
  const plume = (x, y, h, lean) => {
    const tx = x + lean, ty = y - h;
    const S = (t) => { const u = 1 - t; return [u * u * x + 2 * u * t * (x + lean * 0.2) + t * t * tx, u * u * y + 2 * u * t * (y - h * 0.6) + t * t * ty]; };
    let s = `<path d="M${pt(x, y)}Q${pt(x + lean * 0.2, y - h * 0.6)} ${pt(tx, ty)}" stroke="#8a8a52" stroke-width="0.8" fill="none"/>`;
    const deg = (Math.atan2(ty - S(0.9)[1], tx - S(0.9)[0]) * 180) / Math.PI + 90;
    const [bx, by] = S(0.6);
    s += `<path d="${leafD(h * 0.46, 3.6)}" transform="translate(${f(bx)} ${f(by)}) rotate(${f(deg)})" fill="url(#ks)"/>`;
    let w = '';
    for (let i = 0; i < 8; i++) {
      const sd = i % 2 ? 1 : -1, t = 0.08 + i * 0.1, l = 5 - i * 0.35;
      w += `M${f(sd * 0.6)} ${f(-h * 0.46 * t)}q${f(sd * 2.2)} ${f(-l * 0.5)} ${f(sd * 2.6)} ${f(-l)}`;
    }
    s += `<path d="${w}" transform="translate(${f(bx)} ${f(by)}) rotate(${f(deg)})" stroke="#fff" stroke-width="0.6" fill="none" stroke-linecap="round" opacity="0.9"/>`;
    return s;
  };
  b += plume(24, 52, 44, -8) + plume(38, 50, 46, 7);
  b += scatter(18, 12, (i, r) => {
    const x = 13 + r() * 38;
    return blade(x, 22 + r() * 30, (x - 32) * 1.0 + (r() - 0.5) * 14, 1.4 + r() * 1.1, r() < 0.3 ? 'url(#wy)' : 'url(#wb)');
  });
  b += plume(31, 58, 52, 2);
  // short front tufts
  b += scatter(10, 13, (i, r) => {
    const x = 14 + r() * 36;
    return blade(x, 9 + r() * 10, (x - 32) * 0.6, 1.3, i % 2 ? '#7fb24c' : 'url(#wb)');
  });
  // rain drops
  b += scatter(5, 14, (i, r) => `<circle cx="${f(18 + r() * 28)}" cy="${f(30 + r() * 26)}" r="0.9" fill="#f4ffe8" opacity="0.8"/>`);
  return svg(64, 72, b, defs);
}

function bush() {
  const defs = folGrads('b', '#4c8a38');
  let b = shadow(32, 71, 28, 7.5);
  b += `<path d="M24 70l-2-8M32 71l0-9M40 70l2-8" stroke="${P.woodDark}" stroke-width="1.4" stroke-linecap="round"/>`;
  b += canopy({ cx: 32, cy: 43, rx: 28, ry: 26, n: 12, seed: 21, pre: 'b', sil: '#24461f', edge: 30, hi: 24, leafL: 6.5, leafW: 2.4, hiCol: '#9fd06a' });
  // small white togor flowers
  b += scatter(7, 22, (i, r) => {
    const x = 12 + r() * 40, y = 26 + r() * 30;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="1.9" fill="#fbf7ee"/><circle cx="${f(x - 0.4)}" cy="${f(y - 0.4)}" r="0.7" fill="#e8c34a"/>`;
  });
  return svg(64, 78, b, defs);
}

function branch() {
  const defs = lin('br', [[0, P.woodLight], [0.5, P.wood], [1, P.woodDark]]);
  const main = 'M6 47Q20 40 32 36Q44 31 58 21L59 23.5Q46 34 33 39.5Q20 44 7 50.5Z';
  let b = `<path d="${main}" transform="translate(2 3)" fill="#1e140a" opacity="0.22"/>`;
  b += `<path d="M30 37Q36 44 44 47L43.5 48.6Q35 46 29 39Z" fill="url(#br)"/>`;
  b += `<path d="M18 42Q16 34 20 27L21.3 27.6Q18.5 34 20 41.5Z" fill="url(#br)"/>`;
  b += `<path d="${main}" fill="url(#br)" stroke="${shade(P.woodDark, -0.2)}" stroke-width="0.6"/>`;
  b += `<path d="M12 46.5Q24 41 34 37.5M38 34Q48 28 55 23" stroke="${P.woodLight}" stroke-width="0.6" fill="none" opacity="0.7"/>`;
  b += `<ellipse cx="6.8" cy="48.8" rx="1.4" ry="1.9" fill="${P.woodLight}"/>`;
  const cols = [P.leaf, '#5f9a3e', '#8aa83e', '#c9a43a', P.leafDark, '#a8b04a'];
  const r = rng(31);
  const spots = [[58, 21], [44, 47], [20, 27], [50, 28], [28, 38], [38, 33]];
  for (const [x, y] of spots) {
    for (let k = 0; k < 4; k++) {
      const c = cols[Math.floor(r() * cols.length)];
      b += leaf(x + (r() - 0.5) * 4, y + (r() - 0.5) * 3, 8 + r() * 4, 2.8, r() * 360, c, 1, shade(c, -0.35));
    }
  }
  b += `<ellipse cx="42" cy="30" rx="1.6" ry="0.8" fill="#fff" opacity="0.5"/>`;
  return svg(64, 64, b, defs);
}

function log() {
  const defs =
    lin('lg', [[0, '#8b7a4a'], [0.25, P.woodLight], [0.6, P.wood], [1, P.woodDark]]) +
    rad('lc', [[0, '#e2bf86'], [0.7, '#c49a62'], [1, '#8a5a34']]) +
    folGrads('m', '#6c9a3a', 0.35);
  let b = shadow(64, 54, 60, 9);
  // log body
  b += `<path d="M14 22Q60 19 110 21L110 52Q60 54 14 51Q9 44 10 36Q9 27 14 22Z" fill="url(#lg)" stroke="${shade(P.woodDark, -0.25)}" stroke-width="0.8"/>`;
  // broken jagged left end
  b += `<path d="M14 22L8 25L11 29L6 33L10 37L7 42L11 46L14 51Q12 36 14 22Z" fill="${shade(P.woodDark, -0.1)}"/>`;
  b += `<path d="M8 25L11 29L6 33M10 37L7 42" stroke="${P.woodLight}" stroke-width="0.6" fill="none"/>`;
  // bark grain
  b += scatter(9, 41, (i, r) => {
    const y = 27 + i * 2.8 + r();
    const x0 = 16 + r() * 20, x1 = x0 + 30 + r() * 50;
    return `<path d="M${pt(x0, y)}Q${pt((x0 + x1) / 2, y + (r() - 0.5) * 2.5)} ${pt(Math.min(x1, 106), y + (r() - 0.5))}" stroke="${i < 3 ? P.woodLight : shade(P.woodDark, -0.2)}" stroke-width="${f(0.6 + r() * 0.5)}" fill="none" opacity="0.7"/>`;
  });
  // cut end with rings
  b += `<ellipse cx="110" cy="36.5" rx="7" ry="15.5" fill="url(#lc)" stroke="${P.woodDark}" stroke-width="0.8"/>`;
  b += `<ellipse cx="110.5" cy="36.5" rx="4.6" ry="10.5" fill="none" stroke="#a87a48" stroke-width="0.7"/><ellipse cx="110.8" cy="37" rx="2.4" ry="5.6" fill="none" stroke="#a87a48" stroke-width="0.6"/><path d="M110 22L112 31M106 30l3 4" stroke="${P.woodDark}" stroke-width="0.5"/>`;
  // a broken branch stub
  b += `<path d="M70 22Q72 12 78 9L80 11Q76 15 76 22Z" fill="url(#lg)"/><ellipse cx="79" cy="10" rx="1.7" ry="1.2" fill="#d8b47c"/>`;
  // moss on top
  const r = rng(42);
  for (let i = 0; i < 11; i++) {
    const x = 18 + i * 8 + r() * 4, y = 22 + r() * 3;
    b += `<path d="${lump(x, y, 6 + r() * 4, 3 + r() * 2, 7, 0.25, r)}" fill="url(#m${i % 3})"/>`;
  }
  b += scatter(12, 43, (i, r) => `<path d="M${pt(16 + r() * 88, 26 + r() * 3)}q${f(r() * 4 - 2)} 6 ${f(r() * 2 - 1)} ${f(8 + r() * 8)}" stroke="#5e8a34" stroke-width="1.2" fill="none" opacity="0.7" stroke-linecap="round"/>`);
  // fern sprig
  b += `<path d="M96 22Q98 12 104 8" stroke="${P.leafDark}" stroke-width="0.8" fill="none"/>`;
  b += scatter(6, 44, (i) => leaf(97 + i * 1.2, 20 - i * 2.2, 5 - i * 0.4, 1.4, -70, '#6aa24a') + leaf(97 + i * 1.2, 20 - i * 2.2, 5 - i * 0.4, 1.4, 35, '#4f8a3b'));
  // mushrooms
  const mush = (x, y, s) => `<path d="M${pt(x - 0.8 * s, y)}L${pt(x - 0.5 * s, y - 2.5 * s)}L${pt(x + 0.5 * s, y - 2.5 * s)}L${pt(x + 0.8 * s, y)}Z" fill="#efe2c4"/><path d="M${pt(x - 2.6 * s, y - 2.3 * s)}Q${pt(x, y - 5.6 * s)} ${pt(x + 2.6 * s, y - 2.3 * s)}Z" fill="#c88a4a"/><circle cx="${f(x - 0.8 * s)}" cy="${f(y - 3.4 * s)}" r="${f(0.5 * s)}" fill="#f4dcae"/>`;
  b += mush(24, 52, 1.2) + mush(30, 52.5, 0.9) + mush(88, 53, 1.1);
  b += `<ellipse cx="40" cy="24.5" rx="5" ry="1" fill="#fff" opacity="0.3"/>`;
  return svg(128, 64, b, defs);
}

function leaves() {
  const defs = rad('lp', [[0, '#7a5a34'], [1, '#4a3420']]);
  let b = shadow(32, 40, 28, 13, 0.7);
  b += `<path d="${lump(32, 37, 23, 12, 10, 0.12, rng(51))}" fill="url(#lp)"/>`;
  const cols = ['#c98a3a', '#a86a2c', '#d9a441', '#8a5a2a', '#9a9a3e', '#6f8a36', '#b5552e', '#e0b85a', '#7a4a26'];
  const r = rng(52);
  const L = [];
  for (let i = 0; i < 38; i++) {
    const a = r() * TAU, d = Math.sqrt(r());
    L.push([32 + Math.cos(a) * 22 * d, 37 + Math.sin(a) * 11 * d, d]);
  }
  L.sort((p, q) => q[2] - p[2]);
  for (const [x, y, d] of L) {
    const c = shade(cols[Math.floor(r() * cols.length)], d > 0.7 ? -0.15 : 0.05);
    b += leaf(x, y, 7 + r() * 4, 2.6 + r(), r() * 360, c, 1, d < 0.75 ? shade(c, -0.4) : '');
  }
  b += `<ellipse cx="27" cy="32" rx="2" ry="0.9" fill="#fff" opacity="0.45"/><ellipse cx="37" cy="35" rx="1.3" ry="0.7" fill="#fff" opacity="0.4"/>`;
  return svg(64, 64, b, defs);
}

function vines() {
  const defs =
    lin('bm', [[0, '#d9c98a'], [0.45, '#b8a860'], [1, '#7f7440']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    rad('mg', [[0, '#fbf3ff'], [0.35, '#c89ee8'], [1, '#7b4bb0']]) +
    lin('hl', [[0, '#8cc85a'], [1, '#3f7a30']]) +
    lin('hd', [[0, '#5a9a40'], [1, '#24501f']]);
  let b = shadow(32, 80, 22, 6);
  // trellis: two poles, one snapped
  b += `<path d="M17 80L15.5 22L20.5 22L21.5 80Z" fill="url(#bm)" stroke="#6c6236" stroke-width="0.6"/>`;
  b += `<ellipse cx="18" cy="22" rx="2.5" ry="1.1" fill="#e8dcae" stroke="#6c6236" stroke-width="0.5"/>`;
  b += `<path d="M42 80L42.5 42L44 39L45.5 43L46.5 38.5L47.5 80Z" fill="url(#bm)" stroke="#6c6236" stroke-width="0.6"/>`;
  b += `<path d="M16 35.5L21 36M16 53.5L21.2 54M16.5 70L21.5 70.5M42.5 57L47.2 57.4M42.4 72L47.4 72.3" stroke="#6c6236" stroke-width="0.8"/>`;
  // cross pieces (one hanging loose)
  b += `<path d="M9 45L54 49.5L54 52L9 47.5Z" fill="url(#bm)" stroke="#6c6236" stroke-width="0.5"/>`;
  b += `<path d="M18 62L38 70.5L37.2 72.5L17.4 64Z" fill="url(#bm)" stroke="#6c6236" stroke-width="0.5"/>`;
  b += `<path d="M16.5 44.5l5 2.5M16.5 47.5l5-2.6M42.6 48l4.8 2.5M42.6 51l4.8-2.6" stroke="#8a5a34" stroke-width="0.9"/>`;
  // creeper stems
  const stems = [
    'M20 80C10 70 26 62 18 52S10 38 19 30S24 22 17 16',
    'M44 80C52 70 38 64 45 55S52 44 44 38',
    'M30 79C24 66 40 60 34 50S22 44 30 36S40 32 38 24',
    'M12 78C6 68 14 60 8 50',
    'M50 78C58 66 50 58 56 48',
  ];
  b += stems.map((d, i) => `<path d="${d}" stroke="${i % 2 ? '#3f6b2a' : '#4f7f30'}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`).join('');
  // tendrils
  b += `<path d="M17 16q-3-2-1-4.5t2.5 1M44 38q3-3 1-5t-2 1M38 24q3-1 2.5-3.5t-2 0" stroke="#6a9a40" stroke-width="0.6" fill="none"/>`;
  // heart leaves along stems
  const r = rng(61);
  const spots = [];
  for (let i = 0; i < 34; i++) spots.push([8 + r() * 50, 18 + r() * 60]);
  spots.sort((p, q) => p[1] - q[1]);
  for (const [x, y] of spots) {
    const l = 6 + r() * 4, a = (x < 32 ? -50 : 50) + (r() - 0.5) * 80 + 180 * (r() < 0.25 ? 1 : 0);
    const light = r() < 0.55;
    b += `<path d="${heartD(l, l * 0.62)}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" fill="url(#${light ? 'hl' : 'hd'})"/>`;
    if (light) b += `<path d="M0 0L0 ${f(-l * 0.8)}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" stroke="#2f5e2a" stroke-width="0.4" opacity="0.6"/>`;
  }
  // morning-glory flowers
  const mg = (x, y, s) => `<circle cx="${x}" cy="${y}" r="${f(3.2 * s)}" fill="url(#mg)"/><path d="M${pt(x, y - 3 * s)}L${pt(x, y + 3 * s)}M${pt(x - 3 * s, y)}L${pt(x + 3 * s, y)}" stroke="#fff" stroke-width="0.35" opacity="0.6"/><circle cx="${x}" cy="${y}" r="0.7" fill="#fff6c8"/>`;
  b += mg(26, 33, 1) + mg(48, 46, 0.9) + mg(12, 58, 0.85) + mg(36, 62, 0.8);
  return svg(64, 86, b, defs);
}

function rocks() {
  const defs =
    lin('bt', [[0, '#d8775a'], [1, '#b85a3c']]) +
    lin('bf', [[0, '#9a3e28'], [1, '#6e2a1c']]) +
    rad('st', [[0, '#cfc8bb'], [0.6, P.stone], [1, '#5e584f']], { cx: 0.35, cy: 0.3, r: 0.8 }) +
    rad('st2', [[0, '#b9b2a2'], [0.6, '#857d70'], [1, '#4c463e']], { cx: 0.35, cy: 0.3, r: 0.8 });
  let b = shadow(32, 54, 28, 9);
  b += `<path d="${lump(32, 50, 25, 7, 9, 0.15, rng(71))}" fill="#6b5640" opacity="0.6"/>`;
  // brick: front face + top face, optionally chipped, rotated
  const brick = (x, y, w, h, d, rot, chip = 0) => {
    const tr = `transform="rotate(${rot} ${x + w / 2} ${y})"`;
    const top = chip
      ? `M${x} ${y}L${x + 4} ${y - d}L${x + w + 4 - chip} ${y - d}L${x + w + 4} ${y - d + chip * 0.6}L${x + w} ${y}Z`
      : `M${x} ${y}L${x + 4} ${y - d}L${x + w + 4} ${y - d}L${x + w} ${y}Z`;
    return `<g ${tr}><path d="M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z" fill="url(#bf)"/><path d="M${x + w} ${y}L${x + w + 4} ${y - d}L${x + w + 4} ${y - d + h}L${x + w} ${y + h}Z" fill="#5a2216"/><path d="${top}" fill="url(#bt)"/><path d="M${x + 2} ${y - 1.4}l6 0M${x + w - 5} ${y + h - 1.6}l2 0" stroke="#e8a080" stroke-width="0.6" opacity="0.7"/></g>`;
  };
  const stone = (x, y, rx, ry, seed, id) => {
    const r = rng(seed);
    return `<path d="${lump(x, y, rx, ry, 7, 0.22, r)}" fill="url(#${id})" stroke="#4c463e" stroke-width="0.5"/><path d="M${pt(x - rx * 0.5, y - ry * 0.3)}q${f(rx * 0.3)} ${f(-ry * 0.35)} ${f(rx * 0.6)} ${f(-ry * 0.2)}" stroke="#eee8dc" stroke-width="0.7" fill="none" opacity="0.6"/>`;
  };
  b += stone(18, 40, 8, 6, 72, 'st2');
  b += brick(28, 34, 14, 6, 5, -14, 4);
  b += stone(45, 40, 7, 5.5, 73, 'st');
  b += brick(10, 46, 13, 6, 5, 18);
  b += brick(34, 44, 15, 6, 5, 6, 5);
  b += stone(27, 50, 6, 4.5, 74, 'st');
  b += brick(42, 51, 9, 5, 4, -25);
  b += stone(52, 52, 4, 3, 75, 'st2');
  b += stone(12, 54, 3.5, 2.5, 76, 'st');
  // brick dust & chips
  b += scatter(10, 77, (i, r) => `<path d="M${pt(8 + r() * 48, 50 + r() * 8)}l${f(1 + r() * 2)} -1l1 1.4z" fill="${r() < 0.5 ? '#b85a3c' : '#9c9488'}"/>`);
  // weeds poking through
  b += `<path d="M24 46q-2-8 1-12M25 46q2-7 6-9M50 47q1-6 5-8M8 51q-1-5 2-8" stroke="#5f9a3e" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  b += leaf(24.5, 36, 5, 1.6, -15, '#7fb24c') + leaf(31, 37, 4.5, 1.5, 60, '#5f9a3e') + leaf(55, 39, 4.5, 1.5, 50, '#7fb24c');
  return svg(64, 64, b, defs);
}

function puddle() {
  const defs =
    lin('pw', [[0, '#a9b8b0'], [0.35, '#6f8a7c'], [1, '#4d5a3e']]) +
    rad('pm', [[0, '#5a4430'], [0.8, '#6b5238'], [1, '#7a6040', 0]]);
  const r = rng(81);
  let b = `<path d="${lump(32, 36, 29, 18, 11, 0.1, r)}" fill="url(#pm)"/>`;
  b += `<path d="${lump(32, 36, 24, 13.5, 11, 0.12, r)}" fill="#3e3022"/>`;
  b += `<path d="${lump(32, 35.5, 22.5, 12.5, 11, 0.1, r)}" fill="url(#pw)"/>`;
  // sky reflections
  b += `<path d="M17 31Q26 27 38 28.5" stroke="#e6efe8" stroke-width="1.6" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M22 34Q30 32 36 33" stroke="#e6efe8" stroke-width="0.9" fill="none" opacity="0.35" stroke-linecap="round"/>`;
  // ripples
  b += `<ellipse cx="40" cy="38" rx="5" ry="2.2" fill="none" stroke="#dfe8e0" stroke-width="0.6" opacity="0.6"/><ellipse cx="40" cy="38" rx="8.5" ry="3.8" fill="none" stroke="#dfe8e0" stroke-width="0.4" opacity="0.35"/>`;
  // twig
  b += `<path d="M14 42L36 46M28 44.6L33 41" stroke="${P.woodDark}" stroke-width="1.3" stroke-linecap="round"/><path d="M14 42.6L36 46.6" stroke="#2a1c10" stroke-width="0.6" opacity="0.3"/>`;
  // floating leaves (with dark reflection)
  const fl = (x, y, a, c) => leaf(x + 0.6, y + 1, 8, 3, a, '#2a2418', 0.35) + leaf(x, y, 8, 3, a, c, 1, shade(c, -0.4));
  b += fl(24, 38, 70, '#d9a441') + fl(44, 33, -30, P.leaf) + fl(34, 41, 140, '#b5552e');
  // mud clods on the rim
  b += scatter(9, 82, (i, r) => {
    const a = r() * TAU;
    return `<ellipse cx="${f(32 + Math.cos(a) * 26)}" cy="${f(36 + Math.sin(a) * 16)}" rx="${f(1.5 + r() * 1.5)}" ry="${f(1 + r())}" fill="${r() < 0.5 ? '#7a5e3e' : '#4e3a26'}"/>`;
  });
  b += `<ellipse cx="20" cy="29.5" rx="1.4" ry="0.7" fill="#fff" opacity="0.7"/>`;
  return svg(64, 64, b, defs);
}

function bambooClump() {
  const defs =
    lin('c0', [[0, '#a9c65e'], [0.5, '#7da343'], [1, '#4c7428']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    lin('c1', [[0, '#7f9e45'], [0.5, '#5a8232'], [1, '#34561e']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    folGrads('bf', '#3f6e2c');
  let b = shadow(32, 144, 26, 6);
  // background foliage mass
  const r0 = rng(91);
  b += `<path d="${scallop(22, 50, 14, 12, 8, r0, 0.1)}" fill="url(#bf1)" opacity="0.85"/><path d="${scallop(42, 44, 14, 13, 8, r0, 0.1)}" fill="url(#bf1)" opacity="0.85"/><path d="${scallop(30, 22, 16, 13, 8, r0, 0.1)}" fill="url(#bf1)"/>`;
  const culms = [
    [25, -12, 8, 'c1'], [39, 10, 14, 'c1'], [30, -4, 2, 'c1'], [35, 16, 24, 'c1'],
    [22, -20, 22, 'c0'], [28, -8, 6, 'c0'], [33, 4, 4, 'c0'], [37, 14, 16, 'c0'], [41, 22, 34, 'c0'],
  ];
  const r = rng(92);
  let culmStr = '', leafStr = '';
  for (const [x0, spread, ty, g] of culms) {
    const x1 = Math.max(5, Math.min(59, 32 + spread * 1.35 + (x0 - 32)));
    const [body, nodes, P0] = culm(x0, 142, x1, ty, 4.2, 2.2, spread * 0.25, `url(#${g})`, g === 'c0' ? '#3c5a20' : '#26401a', 15);
    culmStr += body + nodes;
    // leaf sprays on the upper part
    for (let k = 0; k < 3; k++) {
      const t = 0.62 + k * 0.15 + r() * 0.05;
      const [sx, sy] = P0(Math.min(t, 0.98));
      const side = (k + Math.round(x0)) % 2 ? 1 : -1;
      for (let j = 0; j < 5; j++) {
        const a = side * (70 + j * 18) + (r() - 0.5) * 20;
        const c = g === 'c0' ? (j % 2 ? '#7fae48' : '#5f9a3e') : (j % 2 ? '#4f8a3b' : '#3a6a2c');
        leafStr += leaf(sx, sy, 10 + r() * 4, 1.7, a, c);
      }
    }
  }
  b += culmStr + leafStr;
  // highlight streaks on front culms
  b += `<path d="M27.2 140L26.5 60M32.3 140L33 70" stroke="#d8eaa0" stroke-width="0.6" opacity="0.55"/>`;
  // dry leaf litter and sheaths at the foot
  b += scatter(14, 93, (i, r) => leaf(18 + r() * 28, 140 + r() * 5, 6 + r() * 3, 1.6, -90 + r() * 180, r() < 0.5 ? '#b89a56' : '#8a6a3a'));
  b += `<path d="M24 141q-2-9 1-14M40 141q3-8 1-13" stroke="#c4aa6a" stroke-width="2" fill="none" opacity="0.9"/>`;
  return svg(64, 150, b, defs);
}

function bananaPlant() {
  const defs =
    lin('ps', [[0, '#c4cf7a'], [0.4, '#8fae4c'], [1, '#4f7428']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    lin('mo', [[0, '#a44a6a'], [1, '#5a1f3a']], { x1: 0, y1: 0, x2: 1, y2: 1 });
  let b = shadow(32, 124, 22, 5.5);
  // suckers
  b += leaf(16, 124, 16, 4, -30, '#6a9a3e') + leaf(14, 124, 12, 3, -60, '#7fae48');
  b += leaf(48, 124, 13, 3.4, 35, '#5f8f38');
  // a big torn leaf: rib bezier + torn strips each side
  const bleaf = (x0, y0, cxp, cyp, x2, y2, W, cTop, cBot, rib, seed) => {
    const r = rng(seed);
    const B = (t) => {
      const u = 1 - t;
      return [u * u * x0 + 2 * u * t * cxp + t * t * x2, u * u * y0 + 2 * u * t * cyp + t * t * y2];
    };
    const D = (t) => {
      const dx = 2 * (1 - t) * (cxp - x0) + 2 * t * (x2 - cxp), dy = 2 * (1 - t) * (cyp - y0) + 2 * t * (y2 - cyp);
      const l = Math.hypot(dx, dy) || 1;
      return [-dy / l, dx / l];
    };
    const N = 8;
    let out = '';
    for (const side of [1, -1]) {
      let d = '';
      for (let j = 0; j < N; j++) {
        const ta = 0.08 + (j / N) * 0.92, tb = 0.08 + ((j + 1) / N) * 0.92 - 0.012;
        const wa = W * Math.pow(Math.sin(Math.PI * Math.min(ta + 0.1, 0.98)), 0.7) * (0.75 + r() * 0.3);
        const wb = W * Math.pow(Math.sin(Math.PI * Math.min(tb + 0.1, 0.98)), 0.7) * (0.75 + r() * 0.3);
        const [ax, ay] = B(ta), [bx, by] = B(tb), [nax, nay] = D(ta), [nbx, nby] = D(tb);
        const sk = 0.08; // strips sweep slightly toward the tip
        const [eax, eay] = [ax + nax * wa * side + (bx - ax) * sk * 3, ay + nay * wa * side + (by - ay) * sk * 3];
        const [ebx, eby] = [bx + nbx * wb * side + (bx - ax) * sk * 3, by + nby * wb * side + (by - ay) * sk * 3];
        d += `M${pt(ax, ay)}L${pt(eax, eay)}Q${pt((eax + ebx) / 2 + nax * side * 1.2, (eay + eby) / 2 + nay * side * 1.2)} ${pt(ebx, eby)}L${pt(bx, by)}Z`;
      }
      out += `<path d="${d}" fill="${side > 0 ? cTop : cBot}" stroke="${shade(cBot, -0.3)}" stroke-width="0.35"/>`;
    }
    let rd = `M${pt(x0, y0)}Q${pt(cxp, cyp)} ${pt(x2, y2)}`;
    out += `<path d="${rd}" stroke="${rib}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    // dry brown tattered tip
    const [tx, ty] = B(0.97);
    out += `<circle cx="${f(tx)}" cy="${f(ty)}" r="1.3" fill="#a8864a" opacity="0.8"/>`;
    return out;
  };
  // back leaves
  b += bleaf(30, 62, 20, 20, 6, 10, 8, '#4f8a3b', '#2f5e2a', '#9cbc60', 101);
  b += bleaf(32, 60, 46, 18, 58, 6, 8, '#4f8a3b', '#2f5e2a', '#9cbc60', 102);
  // old dry leaf hanging down the stem
  b += `<path d="M30 70Q22 78 20 96Q24 92 26 84Q28 78 31 74Z" fill="#9a7a42" stroke="#6a5028" stroke-width="0.5"/><path d="M29 72Q24 82 22 93" stroke="#6a5028" stroke-width="0.5" fill="none"/>`;
  // pseudostem
  b += `<path d="M25 124Q26 90 28.5 60L34 60Q35 92 36 124Z" fill="url(#ps)" stroke="#3f5e22" stroke-width="0.6"/>`;
  b += `<path d="M27 118Q28 96 29.5 70M33 120Q33 98 32.5 74M25.5 112q4-4 9-2" stroke="#6a4a2a" stroke-width="0.7" fill="none" opacity="0.55"/>`;
  b += `<path d="M26.2 108Q27 88 29.3 64" stroke="#e8efb0" stroke-width="0.7" fill="none" opacity="0.6"/>`;
  // flower stalk, bananas and the purple mocha bud
  b += `<path d="M33 60Q46 58 48 76" stroke="#6f8f3a" stroke-width="1.8" fill="none"/>`;
  b += scatter(6, 103, (i) => `<path d="M${pt(43.5 + (i % 3) * 2.2, 64 + Math.floor(i / 3) * 4.5)}q-2 3 1 6" stroke="#8fae3c" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  b += `<path d="M48 74Q52.5 79 50.5 86Q48.5 91 46.5 86Q44 80 48 74Z" fill="url(#mo)"/><path d="M47.5 76Q46.5 81 47.6 86" stroke="#c87a94" stroke-width="0.6" fill="none"/>`;
  // front leaves
  b += bleaf(31, 61, 12, 44, 4, 66, 7.5, '#5f9a3e', '#3a6a2c', '#b4cc6a', 104);
  b += bleaf(32, 61, 52, 46, 60, 72, 7.5, '#5f9a3e', '#3a6a2c', '#b4cc6a', 105);
  b += bleaf(31, 61, 28, 30, 34, 2, 7, '#6aa848', '#3f7a30', '#c4d880', 106);
  b += `<ellipse cx="20" cy="30" rx="2" ry="0.8" fill="#fff" opacity="0.45"/><ellipse cx="46" cy="28" rx="1.6" ry="0.7" fill="#fff" opacity="0.4"/>`;
  return svg(64, 130, b, defs);
}

function brokenCart() {
  const defs =
    lin('wt', [[0, '#c79a64'], [1, '#8a5a34']]) +
    lin('wf', [[0, '#7a4a28'], [1, '#4a2c16']]) +
    lin('wp', [[0, P.woodLight], [1, P.woodDark]], { x1: 0, y1: 0, x2: 1, y2: 1 });
  let b = shadow(64, 84, 62, 12);
  // spoked wheel helper (ellipse-scaled)
  const wheel = (cx, cy, R, sy, tilt, n = 10) => {
    let s = `<g transform="translate(${cx} ${cy}) rotate(${tilt}) scale(1 ${sy})">`;
    s += `<circle r="${R}" fill="none" stroke="${P.woodDark}" stroke-width="5.5"/><circle r="${R}" fill="none" stroke="#a8784a" stroke-width="3"/>`;
    s += `<circle r="${R - 1}" fill="none" stroke="#d0a674" stroke-width="0.6" opacity="0.7"/>`;
    let sp = '';
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2; sp += `M${pt(Math.cos(a) * 4, Math.sin(a) * 4)}L${pt(Math.cos(a) * (R - 2), Math.sin(a) * (R - 2))}`; }
    s += `<path d="${sp}" stroke="${P.woodDark}" stroke-width="2.4"/><path d="${sp}" stroke="#b98457" stroke-width="1.1"/>`;
    s += `<circle r="5" fill="url(#wp)" stroke="${P.woodDark}" stroke-width="0.8"/><circle r="1.6" fill="#3b2a1e"/>`;
    s += `<path d="M${-R * 0.7} ${-R * 0.72}A${R} ${R} 0 0 1 ${R * 0.3} ${-R * 0.96}" stroke="#ecc894" stroke-width="0.9" fill="none" opacity="0.8"/></g>`;
    return s;
  };
  // far wheel still on the axle
  b += wheel(66, 46, 24, 1, 0);
  // yoke pole resting on the ground
  b += `<path d="M30 54L3 76L6 78.5L33 59Z" fill="url(#wp)" stroke="${P.woodDark}" stroke-width="0.7"/>`;
  b += `<path d="M2 70L16 80L17.5 78L3.5 68Z" fill="url(#wt)" stroke="${P.woodDark}" stroke-width="0.6"/>`;
  // tilted bed: top surface + front face
  b += `<path d="M26 40L102 44L100 64L18 62Z" fill="url(#wt)" stroke="${P.woodDark}" stroke-width="0.8"/>`;
  b += `<path d="M18 62L100 64L100 70L18 67.5Z" fill="url(#wf)"/>`;
  b += scatter(5, 111, (i) => `<path d="M${pt(25 - i * 1.6, 44 + i * 3.6)}L${pt(101.6 - i * 0.4, 47.5 + i * 3.4)}" stroke="#6e4426" stroke-width="0.6" opacity="0.8"/>`);
  b += `<path d="M30 42L44 43" stroke="#ecd0a0" stroke-width="0.7" opacity="0.7"/>`;
  // side stakes and rail (one stake snapped)
  const stakes = [[24, 41], [42, 42], [60, 43], [78, 44], [96, 45]];
  b += stakes.map(([x, y], i) => `<path d="M${x} ${y}L${x + 0.5} ${y - (i === 3 ? 7 : 16)}${i === 3 ? 'l1.5 -1.5l1 2' : ''}L${x + 3} ${y - (i === 3 ? 7 : 16)}L${x + 3} ${y}Z" fill="url(#wp)" stroke="${P.woodDark}" stroke-width="0.5"/>`).join('');
  b += `<path d="M22 26L76 29L76 31.5L22 28.5Z" fill="url(#wt)" stroke="${P.woodDark}" stroke-width="0.5"/>`;
  const fs = [[20, 61], [40, 61.8], [60, 62.6], [80, 63.3]];
  b += fs.map(([x, y]) => `<path d="M${x} ${y}L${x} ${y - 12}L${x + 3} ${y - 12}L${x + 3} ${y}Z" fill="url(#wp)" stroke="${P.woodDark}" stroke-width="0.5"/>`).join('');
  b += `<path d="M17 49L84 51.5L84 54L17 51.5Z" fill="url(#wt)" stroke="${P.woodDark}" stroke-width="0.5"/>`;
  // bare axle end and the brick it slumps on
  b += `<path d="M98 66L106 71L104 73L96 68Z" fill="${P.woodDark}"/>`;
  b += `<path d="M94 70L106 70L106 76L94 76Z" fill="#9a3e28"/><path d="M94 70L97 67L109 67L106 70Z" fill="#d8775a"/><path d="M106 70L109 67L109 73L106 76Z" fill="#5a2216"/>`;
  // the detached wheel lying flat on the ground
  b += wheel(98, 84, 21, 0.38, -6, 10);
  // straw spilling and weeds
  b += `<path d="M60 64q4 8 10 10M66 64q1 7-2 12M50 63q-2 6-6 9" stroke="${P.straw}" stroke-width="1" fill="none"/>`;
  b += `<path d="M10 82q-1-6 2-9M12 82q2-5 5-6M118 90q1-6-1-9M120 90q3-5 6-5" stroke="#5f9a3e" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  return svg(128, 96, b, defs);
}

function hay() {
  const defs =
    lin('hy', [[0, '#f0d58a'], [0.45, '#d6b46a'], [1, '#9a7838']], { x1: 0.2, y1: 0, x2: 0.8, y2: 1 }) +
    lin('pot', [[0, '#e08a5c'], [0.5, P.terracotta], [1, '#7a3a20']], { x1: 0, y1: 0, x2: 1, y2: 0 });
  let b = shadow(32, 70, 28, 6.5);
  // pole
  b += `<path d="M30.6 22L31 8L33 8L33.4 22Z" fill="${P.bamboo}" stroke="#6c6236" stroke-width="0.5"/>`;
  // stack body
  const body = 'M6 68Q5 44 18 30Q26 20 32 19Q39 20 46 30Q59 44 58 68Q32 73 6 68Z';
  b += `<path d="${body}" fill="url(#hy)" stroke="#8a6a30" stroke-width="0.8"/>`;
  // straw strands in three tones (single paths each)
  const r = rng(121);
  const strands = (n, col, w, op) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const y = 24 + r() * 42;
      const half = 2 + ((y - 19) / 49) * 24;
      const x = 32 + (r() - 0.5) * 2 * half * 0.92;
      const dx = (x - 32) * 0.12;
      d += `M${pt(x, y)}q${f(dx + (r() - 0.5) * 2)} ${f(4 + r() * 3)} ${f(dx * 2 + (r() - 0.5) * 2)} ${f(7 + r() * 4)}`;
    }
    return `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op}"/>`;
  };
  b += strands(40, '#8a6a30', 0.7, 0.7) + strands(36, '#f6e3a4', 0.6, 0.8) + strands(14, '#fff4c8', 0.5, 0.9);
  // shade on the front-right, rim light top-left
  b += `<path d="M44 30Q58 44 58 68Q46 70.5 34 71Q50 60 44 30Z" fill="#6a4a1e" opacity="0.25"/>`;
  b += `<path d="M10 56Q11 40 20 31Q26 24 31 22" stroke="#fff6d0" stroke-width="1.3" fill="none" opacity="0.5" stroke-linecap="round"/>`;
  // a rope band
  b += `<path d="M9 50Q32 56 55 50" stroke="#7a5a2a" stroke-width="1.2" fill="none"/>`;
  // inverted clay pot cap keeps the rain out
  b += `<path d="M25 20Q24 12 28 10L36 10Q40 12 39 20Q32 22 25 20Z" fill="url(#pot)" stroke="#6a3018" stroke-width="0.6"/><ellipse cx="32" cy="10" rx="4" ry="1.3" fill="#a8452c"/><path d="M27 18Q32 19.5 37 18" stroke="#f0b090" stroke-width="0.6" fill="none" opacity="0.6"/>`;
  // loose straw at the foot
  b += scatter(12, 122, (i, r) => `<path d="M${pt(6 + r() * 52, 67 + r() * 4)}l${f((r() - 0.5) * 10)} ${f((r() - 0.5) * 2)}" stroke="${r() < 0.5 ? '#d6b46a' : '#f0d58a'}" stroke-width="0.7"/>`);
  return svg(64, 76, b, defs);
}

function digSpot() {
  const defs =
    rad('ds', [[0, '#7a5a3a'], [0.7, '#5a3f26'], [1, '#4a3220', 0.9]], { cx: 0.4, cy: 0.35, r: 0.7 }) +
    rad('gl', [[0, '#fff8d8'], [0.4, '#ffe27a', 0.7], [1, '#e2b33c', 0]]);
  const r = rng(131);
  let b = shadow(32, 40, 26, 11, 0.6);
  b += `<path d="${lump(32, 37, 23, 12, 10, 0.12, r)}" fill="url(#ds)"/>`;
  b += `<path d="${lump(28, 37, 8, 4, 8, 0.15, r)}" fill="#33231a"/>`;
  b += `<path d="M21 34q7-4 14-1" stroke="#9a7a52" stroke-width="0.9" fill="none" opacity="0.7"/>`;
  // clods
  b += scatter(16, 132, (i, r) => {
    const a = r() * TAU, d = 0.4 + r() * 0.7;
    const x = 32 + Math.cos(a) * 24 * d, y = 37 + Math.sin(a) * 12 * d;
    const s = 1.2 + r() * 2;
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s)}" ry="${f(s * 0.7)}" fill="${r() < 0.5 ? '#6b4e32' : '#86664a'}"/><ellipse cx="${f(x - s * 0.3)}" cy="${f(y - s * 0.3)}" rx="${f(s * 0.4)}" ry="${f(s * 0.25)}" fill="#a88a66"/>`;
  });
  // shovel cuts
  b += `<path d="M40 30l5 -1M43 42l5 1" stroke="#2e2016" stroke-width="1.2" stroke-linecap="round"/>`;
  // tiny gold glint peeking from the soil
  b += `<circle cx="37" cy="35" r="7" fill="url(#gl)"/>`;
  b += `<ellipse cx="36.6" cy="36" rx="2.6" ry="1.2" fill="#e2b33c" stroke="#8a6a1a" stroke-width="0.4"/><ellipse cx="36" cy="35.7" rx="1.1" ry="0.45" fill="#fff4b8"/>`;
  b += `<path d="${star(38.5, 33.5, 4.2)}" fill="#fffbe8"/>`;
  return svg(64, 64, b, defs);
}

// ---------- trees ----------

function treeMango() {
  const defs =
    lin('tk', [[0, '#8a6a4a'], [0.4, '#6a4a30'], [1, '#3a2616']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    folGrads('mg', '#3b6e2c', 0.3) +
    rad('mf', [[0, '#e8d860'], [0.6, '#a8b83a'], [1, '#5f7a24']], { cx: 0.35, cy: 0.3, r: 0.8 });
  let b = shadow(85, 200, 62, 13);
  // trunk + main limbs
  b += `<path d="M73 204Q78 180 77 158Q70 140 52 124L58 120Q74 132 82 146Q86 132 96 118L103 122Q92 140 92 160Q91 182 99 204Q86 208 73 204Z" fill="url(#tk)" stroke="#2e1e10" stroke-width="0.9"/>`;
  b += `<path d="M78 200Q82 180 81 160M86 200Q88 182 87 166M80 150Q72 138 58 126" stroke="#9a7a58" stroke-width="0.8" fill="none" opacity="0.6"/>`;
  b += `<path d="M71 204Q76 200 78 194M99 204Q94 200 93 194" stroke="#3a2616" stroke-width="2" fill="none"/>`;
  b += canopy({ cx: 85, cy: 84, rx: 80, ry: 66, n: 20, seed: 141, pre: 'mg', sil: '#1f3d1a', cr: [0.24, 0.36], lobes: 10, edge: 44, hi: 46, leafL: 10, leafW: 2.4, hiCol: '#86b85a', glints: 8 });
  // a few late (Ashwina) mangoes hanging
  const mango = (x, y, a) => `<path d="M${x} ${y - 6}l0 -4" stroke="#4a3a1a" stroke-width="0.8"/><path d="M0 0C4 0 6 4 5 9C4 13 -1 14 -3 10C-5 6 -4 0 0 0Z" transform="translate(${x} ${y - 6}) rotate(${a})" fill="url(#mf)" stroke="#4f6a1e" stroke-width="0.5"/>`;
  b += mango(46, 128, -10) + mango(112, 132, 12) + mango(70, 140, 5) + mango(132, 110, -8);
  return svg(170, 210, b, defs);
}

function treeBanyan() {
  const defs =
    lin('bt', [[0, '#9a8a72'], [0.35, '#7a6a52'], [1, '#463a2a']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    lin('rt', [[0, '#9a8a72'], [0.4, '#7a6a54'], [1, '#463a2c']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    folGrads('bn', '#355f28', 0.3);
  let b = shadow(115, 214, 108, 16);
  // pillar roots that have become secondary trunks
  const pillar = (x, top, base, w, bend) => {
    const m = (top + base) / 2, L = x - w / 2, R = x + w / 2;
    return `<path d="M${L - 4} ${base}Q${L} ${base - 3} ${L} ${base - 10}C${L + bend} ${m + 10} ${x - w * 0.35 - bend} ${m - 10} ${x - w * 0.3} ${top}L${x + w * 0.3} ${top}C${x + w * 0.35 - bend} ${m - 10} ${R + bend} ${m + 10} ${R} ${base - 10}Q${R} ${base - 3} ${R + 4} ${base}Q${x} ${base + 2} ${L - 4} ${base}Z" fill="url(#rt)" stroke="#33281c" stroke-width="0.7"/>` +
      `<path d="M${x - 1} ${base - 2}C${x + bend * 0.5} ${m + 8} ${x - bend * 0.6} ${m - 8} ${x - 1} ${top + 6}M${L + 1.5} ${base - 8}C${L + 2 + bend} ${m} ${L + 2} ${m - 14} ${L + 2} ${top + 8}" stroke="#b0a084" stroke-width="0.6" fill="none" opacity="0.55"/>`;
  };
  b += pillar(36, 100, 206, 9, 3) + pillar(64, 104, 212, 7, -3) + pillar(170, 102, 210, 8, -2) + pillar(198, 98, 204, 9, 3);
  // limbs to the pillars
  b += `<path d="M100 150Q70 126 36 112L38 106Q74 116 104 140ZM130 148Q160 124 198 108L200 114Q164 130 128 156Z" fill="url(#bt)" stroke="#33281c" stroke-width="0.7"/>`;
  // massive fluted trunk
  b += `<path d="M90 218Q98 200 97 180Q96 160 88 140L142 140Q134 162 133 182Q132 202 142 218Q128 224 115 220Q102 224 90 218Z" fill="url(#bt)" stroke="#33281c" stroke-width="1"/>`;
  b += `<path d="M100 214Q106 190 102 150M112 216Q114 186 110 146M124 214Q122 190 126 150M132 212Q128 190 134 152" stroke="#3e3224" stroke-width="1.4" fill="none" opacity="0.7"/>`;
  b += `<path d="M98 210Q103 188 99 150M118 214Q119 188 117 150" stroke="#b8a88e" stroke-width="0.9" fill="none" opacity="0.6"/>`;
  b += `<path d="M88 218Q80 222 76 226M142 218Q150 222 156 225M112 220L112 228" stroke="#463a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  b += canopy({ cx: 115, cy: 78, rx: 110, ry: 62, n: 24, seed: 151, pre: 'bn', sil: '#1c3618', cr: [0.26, 0.4], lobes: 11, edge: 52, hi: 50, leafL: 9, leafW: 3.4, hiCol: '#7fb04e', glints: 8, flat: 0.9 });
  // hanging aerial roots curtain
  const r = rng(152);
  let roots = '';
  for (let i = 0; i < 22; i++) {
    const x = 18 + r() * 194;
    if (Math.abs(x - 115) < 26) continue;
    const y0 = 104 + r() * 26, y1 = y0 + 30 + r() * 52;
    const sw = (r() - 0.5) * 6;
    roots += `<path d="M${pt(x, y0)}Q${pt(x + sw, (y0 + y1) / 2)} ${pt(x + sw * 0.4, y1)}" stroke="${r() < 0.5 ? '#6e5e46' : '#8a7a5e'}" stroke-width="${f(0.8 + r() * 1.1)}" fill="none" stroke-linecap="round"/>`;
    roots += `<path d="M${pt(x + sw * 0.4, y1)}l-1.5 4M${pt(x + sw * 0.4, y1)}l1.2 3.5" stroke="#8a7a5e" stroke-width="0.5"/>`;
  }
  b += roots;
  // red figs
  b += scatter(16, 153, (i, r) => `<circle cx="${f(30 + r() * 170)}" cy="${f(40 + r() * 70)}" r="1.6" fill="#c4462a"/>`);
  return svg(230, 230, b, defs);
}

function treeCoconut() {
  const defs =
    lin('ct', [[0, '#a8957a'], [0.45, '#7e6c56'], [1, '#4a3e30']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    rad('cn', [[0, '#c8c060'], [0.55, '#7a8a2e'], [1, '#3e4a18']], { cx: 0.35, cy: 0.3, r: 0.8 }) +
    rad('cb', [[0, '#c89a5a'], [0.6, '#8a5a2a'], [1, '#4a2c14']], { cx: 0.35, cy: 0.3, r: 0.8 });
  let b = shadow(60, 225, 26, 6);
  b += shadow(52, 222, 46, 9, 0.5);
  // curved ringed trunk
  const x0 = 60, y0 = 226, cxp = 86, cyp = 140, x2 = 54, y2 = 62;
  const B = (t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * cxp + t * t * x2, u * u * y0 + 2 * u * t * cyp + t * t * y2]; };
  const L = [], R = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, [x, y] = B(t), w = 6.5 - t * 2.6 + (i === 0 ? 2.5 : 0);
    L.push([x - w, y]); R.push([x + w, y]);
  }
  let d = `M${pt(...L[0])}`;
  L.slice(1).forEach((p) => (d += `L${pt(...p)}`));
  R.reverse().forEach((p) => (d += `L${pt(...p)}`));
  b += `<path d="${d}Z" fill="url(#ct)" stroke="#3a3024" stroke-width="0.8"/>`;
  let rings = '';
  for (let i = 1; i < 34; i++) {
    const t = i / 34, [x, y] = B(t), w = 6.5 - t * 2.6;
    rings += `M${pt(x - w, y)}Q${pt(x, y + 1.6)} ${pt(x + w, y)}`;
  }
  b += `<path d="${rings}" stroke="#3e3428" stroke-width="0.7" fill="none" opacity="0.75"/>`;
  b += `<path d="M${pt(B(0.05)[0] - 3, B(0.05)[1])}Q${pt(cxp - 4, cyp)} ${pt(x2 - 2, y2 + 6)}" stroke="#d0c0a2" stroke-width="0.9" fill="none" opacity="0.5"/>`;
  // fronds
  const frond = (ang, len, droop, col, dark, seed) => {
    const r = rng(seed);
    const a = (ang * Math.PI) / 180;
    const ex = x2 + Math.cos(a) * len, ey = y2 - 2 + Math.sin(a) * len * 0.75 + droop;
    const cx1 = x2 + Math.cos(a) * len * 0.5, cy1 = y2 - 2 + Math.sin(a) * len * 0.4 - Math.abs(Math.cos(a)) * 14;
    const Bf = (t) => { const u = 1 - t; return [u * u * x2 + 2 * u * t * cx1 + t * t * ex, u * u * (y2 - 2) + 2 * u * t * cy1 + t * t * ey]; };
    let l1 = '', l2 = '';
    for (let i = 2; i < 22; i++) {
      const t = i / 22, [px, py] = Bf(t), [qx, qy] = Bf(Math.min(1, t + 0.02));
      const dx = qx - px, dy = qy - py, ln = Math.hypot(dx, dy) || 1;
      const nx = -dy / ln, ny = dx / ln;
      const ll = (1 - t * 0.65) * 16 * (0.85 + r() * 0.3);
      l1 += `M${pt(px, py)}q${f(nx * ll * 0.5 + dx * 2)} ${f(ny * ll * 0.5 + dy * 2 + 2)} ${f(nx * ll + dx * 3)} ${f(ny * ll + dy * 3 + 5)}`;
      l2 += `M${pt(px, py)}q${f(-nx * ll * 0.5 + dx * 2)} ${f(-ny * ll * 0.5 + dy * 2 + 2)} ${f(-nx * ll + dx * 3)} ${f(-ny * ll + dy * 3 + 5)}`;
    }
    return `<path d="${l2}" stroke="${dark}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="${l1}" stroke="${col}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M${pt(x2, y2 - 2)}Q${pt(cx1, cy1)} ${pt(ex, ey)}" stroke="#c8b870" stroke-width="1.3" fill="none"/>`;
  };
  // back fronds
  b += frond(-150, 50, 6, '#3f6e2c', '#2a4e20', 161) + frond(-30, 50, 6, '#3f6e2c', '#2a4e20', 162) + frond(-105, 40, -4, '#3f6e2c', '#2a4e20', 163);
  // a dry hanging frond
  b += `<path d="M56 64Q64 84 62 104" stroke="#8a6a3a" stroke-width="1.4" fill="none"/>` + scatter(8, 164, (i) => `<path d="M${pt(57.5 + i * 0.6, 70 + i * 4)}l${-5 + i * 0.3} 7M${pt(57.5 + i * 0.6, 70 + i * 4)}l${4 - i * 0.2} 7" stroke="#a8864a" stroke-width="1.2"/>`);
  // front fronds
  b += frond(-175, 54, 16, '#4f8a3b', '#2f5e2a', 165) + frond(-5, 54, 16, '#4f8a3b', '#2f5e2a', 166) + frond(-125, 48, 4, '#5f9a3e', '#3a6a2c', 167) + frond(-55, 50, 4, '#5f9a3e', '#3a6a2c', 168);
  b += frond(150, 44, 20, '#5a9440', '#2f5e2a', 169) + frond(35, 46, 20, '#5a9440', '#2f5e2a', 170);
  b += frond(-90, 38, -2, '#6aa848', '#3a6a2c', 172);
  // coconuts
  const nuts = [[48, 70, 'cn'], [56, 72, 'cn'], [52, 77, 'cb'], [61, 68, 'cn'], [45, 76, 'cn'], [59, 78, 'cn']];
  b += nuts.map(([x, y, g]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="url(#${g})" stroke="#2e3a12" stroke-width="0.5"/>`).join('');
  b += `<path d="M50 63Q54 59 58 63" stroke="#6a5a2a" stroke-width="2" fill="none"/>`;
  return svg(120, 230, b, defs);
}

function treeFlame() {
  const defs =
    lin('ft', [[0, '#9a8268'], [0.4, '#6e5a44'], [1, '#3a2c1e']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    folGrads('fg', '#4a8a36', 0.35) +
    rad('fr0', [[0, '#ffb35a'], [0.5, '#f0662a'], [1, '#b8301a']], { cx: 0.36, cy: 0.3, r: 0.8 }) +
    rad('fr1', [[0, '#ff8a4a'], [0.5, '#e04420'], [1, '#9a2414']], { cx: 0.36, cy: 0.3, r: 0.8 }) +
    rad('fr2', [[0, '#f07040'], [0.5, '#c43018'], [1, '#7a1c10']], { cx: 0.36, cy: 0.3, r: 0.8 });
  let b = shadow(90, 200, 70, 13);
  // fallen petals
  b += scatter(26, 181, (i, r) => `<ellipse cx="${f(30 + r() * 120)}" cy="${f(192 + r() * 16)}" rx="${f(1.2 + r())}" ry="0.8" fill="${r() < 0.5 ? '#e8502a' : '#f08a3a'}" opacity="0.9"/>`);
  // spreading trunk and limbs
  b += `<path d="M80 204Q85 178 84 156Q70 138 36 116L42 110Q74 126 88 144Q92 126 132 104L137 110Q100 132 96 156Q95 180 101 204Q90 208 80 204Z" fill="url(#ft)" stroke="#2e2216" stroke-width="0.9"/>`;
  b += `<path d="M86 150Q88 128 96 110L101 112Q94 130 92 148Z" fill="url(#ft)"/>`;
  b += `<path d="M84 196Q88 176 87 158M58 124Q74 132 84 146" stroke="#b8a084" stroke-width="0.8" fill="none" opacity="0.6"/>`;
  // feathery green umbrella with red-orange blossom clusters
  b += canopy({ cx: 90, cy: 80, rx: 86, ry: 54, n: 16, seed: 182, pre: 'fg', sil: '#2a4e22', cr: [0.24, 0.36], lobes: 12, edge: 46, hi: 20, leafL: 7, leafW: 1.6, hiCol: '#9ccc66', glints: 0, flat: 0.85 });
  const r = rng(183);
  let bl = '';
  const cl = [];
  for (let i = 0; i < 34; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.86;
    cl.push([90 + Math.cos(a) * 82 * d, 78 + Math.sin(a) * 48 * d, 6 + r() * 7]);
  }
  cl.sort((p, q) => p[1] - q[1]);
  for (const [x, y, rr] of cl) {
    const t = (x - 90) / 84 + (y - 78) / 50;
    bl += `<path d="${scallop(x, y, rr * 1.3, rr, 10, r, 0.18, 0.6)}" fill="url(#fr${t < -0.3 ? 0 : t > 0.5 ? 2 : 1})"/>`;
  }
  b += bl;
  // feathery green leaflets peeking through the blossoms
  b += scatter(34, 185, (i, r) => {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.9;
    return leaf(90 + Math.cos(a) * 82 * d, 78 + Math.sin(a) * 48 * d, 6 + r() * 3, 1.4, r() * 360, i % 3 ? '#5f9a3e' : '#8cc05a', 0.95);
  });
  // petal specks: yellow-streaked standard petals and loose florets
  b += scatter(46, 184, (i, r) => {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.95;
    const x = 90 + Math.cos(a) * 84 * d, y = 74 + Math.sin(a) * 52 * d;
    const c = ['#ffd27a', '#ff8a4a', '#fff0b0', '#c8301a'][i % 4];
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(1 + r() * 1.2)}" ry="${f(0.8 + r() * 0.6)}" fill="${c}" opacity="0.95"/>`;
  });
  return svg(180, 210, b, defs);
}

// ---------- map boundary fillers (tile horizontally) ----------

function boundHedge() {
  const defs =
    folGrads('h', '#3f7a30', 0.32) +
    lin('hs', [[0, '#1e140a', 0], [0.45, '#1e140a', 0.32], [1, '#1e140a', 0]]);
  const r = rng(191);
  let b = `<rect x="0" y="72" width="64" height="12" fill="url(#hs)"/>`;
  b += `<rect x="0" y="30" width="64" height="48" fill="#1f3d1a"/>`;
  [0, 16, 32, 48, 64].forEach((x, i) => { b += `<circle cx="${x}" cy="${i % 2 ? 24 : 28}" r="${i % 2 ? 12 : 14}" fill="#1f3d1a"/>`; });
  const rows = [[22, 5, 11, 'h0'], [36, 5, 12, 'h1'], [50, 5, 12, 'h1'], [64, 5, 11, 'h2']];
  for (const [y, n, rr, id] of rows) {
    for (let i = 0; i < n; i++) {
      const x = (i / n) * 64 + r() * 8 + (y % 28 === 22 ? 0 : 6);
      const rad0 = rr * (0.85 + r() * 0.3);
      const d = scallop(0, 0, rad0 * 1.15, rad0, 9, r, 0.1);
      const yy = y + (r() - 0.5) * 4;
      b += wrap(x, rad0 * 1.3, (xx) => `<path d="${d}" transform="translate(${f(xx)} ${f(yy)})" fill="url(#${id})"/>`);
    }
  }
  // leaf specks
  for (let i = 0; i < 26; i++) {
    const x = r() * 64, y = 14 + r() * 58;
    const lit = y < 44;
    const c = lit ? (i % 2 ? '#9fd06a' : '#7fb24c') : '#2f5e2a';
    const a = -60 + r() * 120, l = 5 + r() * 3;
    b += wrap(x, l, (xx) => leaf(xx, y, l, 2, a, c, lit ? 0.9 : 0.8));
  }
  for (let i = 0; i < 4; i++) {
    const x = r() * 64, y = 20 + r() * 20;
    b += wrap(x, 2, (xx) => `<ellipse cx="${f(xx)}" cy="${f(y)}" rx="1.3" ry="0.7" fill="#fffbe6" opacity="0.5"/>`);
  }
  b += `<rect x="0" y="74" width="64" height="4" fill="#173014" opacity="0.6"/>`;
  return svg(64, 84, b, defs);
}

function boundJungle() {
  const defs =
    folGrads('j', '#356a2a', 0.3) +
    lin('jc', [[0, '#8aa84a'], [0.5, '#5e8232'], [1, '#2e4a1a']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    lin('jk', [[0, '#6aa848'], [1, '#2a5a22']], { x1: 0, y1: 0, x2: 1, y2: 1 }) +
    lin('js', [[0, '#1e140a', 0], [0.5, '#1e140a', 0.35], [1, '#1e140a', 0]]);
  const r = rng(201);
  let b = `<rect x="0" y="98" width="64" height="12" fill="url(#js)"/>`;
  b += `<rect x="0" y="22" width="64" height="82" fill="#17331a"/>`;
  [0, 16, 32, 48, 64].forEach((x, i) => { b += `<circle cx="${x}" cy="${i % 2 ? 16 : 22}" r="${i % 2 ? 14 : 13}" fill="#17331a"/>`; });
  // back clumps
  for (let i = 0; i < 5; i++) {
    const x = i * 12.8 + r() * 6, y = 20 + r() * 10, rr = 10 + r() * 3;
    const d = scallop(0, 0, rr * 1.15, rr, 9, r, 0.1);
    b += wrap(x, rr * 1.3, (xx) => `<path d="${d}" transform="translate(${f(xx)} ${f(y)})" fill="url(#j2)"/>`);
  }
  // bamboo culms with leaf sprays
  for (const [x, lean] of [[14, -2], [44, 3]]) {
    const [body, nodes] = culm(0, 104, lean, 2, 4.2, 2.6, lean, 'url(#jc)', '#22381a', 15);
    let lf = '';
    for (let k = 0; k < 4; k++) {
      const y = 8 + k * 12, side = k % 2 ? 1 : -1;
      for (let j = 0; j < 4; j++) lf += leaf(lean * (1 - y / 104), y, 10 + j, 1.7, side * (70 + j * 20), j % 2 ? '#5f9a3e' : '#3f7a30');
    }
    b += wrap(x, 22, (xx) => `<g transform="translate(${f(xx)} 0)">${body}${nodes}${lf}</g>`);
  }
  // mid clumps
  for (let i = 0; i < 5; i++) {
    const x = i * 12.8 + 6 + r() * 6, y = 44 + r() * 14, rr = 11 + r() * 3;
    const d = scallop(0, 0, rr * 1.15, rr, 9, r, 0.1);
    b += wrap(x, rr * 1.3, (xx) => `<path d="${d}" transform="translate(${f(xx)} ${f(y)})" fill="url(#j${i % 2 ? 0 : 1})"/>`);
  }
  // front low clumps
  for (let i = 0; i < 4; i++) {
    const x = i * 16 + r() * 6, y = 96 + r() * 4, rr = 8 + r() * 2;
    const d = scallop(0, 0, rr * 1.2, rr, 8, r, 0.1);
    b += wrap(x, rr * 1.3, (xx) => `<path d="${d}" transform="translate(${f(xx)} ${f(y)})" fill="url(#j${i % 2})"/>`);
  }
  // big kochu (taro) leaves in front
  const kochu = (l, w, a) => `<path d="${heartD(l, w)}" transform="rotate(${a})" fill="url(#jk)"/><path d="M0 0L0 ${f(-l * 0.85)}M0 ${f(-l * 0.4)}l${f(-w * 0.5)} ${f(-l * 0.15)}M0 ${f(-l * 0.4)}l${f(w * 0.5)} ${f(-l * 0.15)}" transform="rotate(${a})" stroke="#a8d080" stroke-width="0.5" opacity="0.6"/>`;
  for (const [x, y, l, a] of [[8, 96, 26, -25], [30, 100, 22, 15], [52, 94, 24, -10]]) {
    b += wrap(x, 20, (xx) => `<path d="M${f(xx)} 106L${f(xx + Math.sin((a * Math.PI) / 180) * l * 0.6)} ${f(y - l * 0.3)}" stroke="#3f6e2c" stroke-width="1.4"/><g transform="translate(${f(xx + Math.sin((a * Math.PI) / 180) * l * 0.6)} ${f(y - l * 0.3)})">${kochu(l, l * 0.7, a + 180)}</g>`);
  }
  // highlight leaves
  for (let i = 0; i < 18; i++) {
    const x = r() * 64, y = 10 + r() * 86, a = -70 + r() * 140, l = 6 + r() * 3;
    b += wrap(x, l, (xx) => leaf(xx, y, l, 2, a, i % 3 ? '#4f8a3b' : '#7fb24c', 0.85));
  }
  return svg(64, 110, b, defs);
}

function boundFence() {
  const defs =
    lin('fs', [[0, '#e6d49a'], [0.5, '#c8b070'], [1, '#8a7442']]) +
    lin('fv', [[0, '#d8c488'], [0.5, '#b8a060'], [1, '#7a6638']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    lin('fp', [[0, '#c8b878'], [0.35, '#a89858'], [1, '#5e5430']], { x1: 0, y1: 0, x2: 1, y2: 0 }) +
    lin('fg', [[0, '#1e140a', 0], [0.5, '#1e140a', 0.3], [1, '#1e140a', 0]]);
  let b = `<rect x="0" y="64" width="64" height="12" fill="url(#fg)"/>`;
  const top = 22, bot = 68, rows = 8, rh = (bot - top) / rows;
  // backing shadow
  b += `<rect x="0" y="${top}" width="64" height="${bot - top}" fill="#4a3e22"/>`;
  // vertical stakes
  for (let c = 0; c < 8; c++) b += `<rect x="${c * 8 + 2}" y="${top - 1}" width="4" height="${bot - top + 2}" fill="url(#fv)"/>`;
  // horizontal strips
  for (let i = 0; i < rows; i++) {
    const y = top + i * rh + 0.5;
    b += `<rect x="0" y="${f(y)}" width="64" height="${f(rh - 1)}" fill="url(#fs)"/>`;
  }
  // stakes passing over strips
  for (let i = 0; i < rows; i++) for (let c = 0; c < 8; c++) {
    if ((i + c) % 2) continue;
    const y = top + i * rh;
    b += `<rect x="${c * 8 + 2}" y="${f(y)}" width="4" height="${f(rh)}" fill="url(#fv)"/><path d="M${c * 8 + 2} ${f(y + 0.3)}h4" stroke="#5e5030" stroke-width="0.5" opacity="0.6"/>`;
  }
  // weathering streaks
  b += `<path d="M0 40h64M0 52.5h64" stroke="#6a5a34" stroke-width="0.4" opacity="0.4"/>`;
  // rails
  const rail = (y) => `<rect x="0" y="${y}" width="64" height="4" fill="url(#fs)"/><path d="M0 ${y + 0.6}h64" stroke="#f4e6b8" stroke-width="0.6" opacity="0.7"/><path d="M0 ${y + 4}h64" stroke="#5e5030" stroke-width="0.6"/><path d="M20 ${y}v4M44 ${y}v4" stroke="#7a6638" stroke-width="0.7"/>`;
  b += rail(19) + rail(65);
  // grass tufts along the foot (periodic)
  const r = rng(211);
  for (let i = 0; i < 9; i++) {
    const x = r() * 64, h = 4 + r() * 6;
    b += wrap(x, 4, (xx) => `<path d="M${f(xx - 2)} 71q1 ${-h * 0.6} ${f(-1)} ${f(-h)}M${f(xx)} 71q0 ${-h * 0.7} ${f(2)} ${f(-h - 1)}M${f(xx + 2)} 71q1 ${-h * 0.5} 3 ${f(-h * 0.8)}" stroke="${i % 2 ? '#5f9a3e' : '#7fb24c'}" stroke-width="1" fill="none" stroke-linecap="round"/>`);
  }
  // posts centred on both edges (halves join into one post when tiled)
  const post = (x) => `<rect x="${x - 4.5}" y="8" width="9" height="66" fill="url(#fp)" stroke="#4a4024" stroke-width="0.6"/><path d="M${x - 4.5} 30q4.5 1.6 9 0M${x - 4.5} 54q4.5 1.6 9 0" stroke="#4a4024" stroke-width="0.9" fill="none"/><ellipse cx="${x}" cy="8" rx="4.5" ry="2" fill="#d8c890" stroke="#4a4024" stroke-width="0.6"/><ellipse cx="${x}" cy="8" rx="2.6" ry="1.1" fill="#4a3e22"/><path d="M${x - 5} 20.5l10 1.5M${x - 5} 22.5l10 -1.5M${x - 5} 66.5l10 1.5M${x - 5} 68.5l10 -1.5" stroke="#7a5a30" stroke-width="1"/>`;
  b += post(0) + post(64);
  return svg(64, 76, b, defs);
}

export default {
  obj_weeds: { w: 64, h: 72, draw: weeds },
  obj_bush: { w: 64, h: 78, draw: bush },
  obj_branch: { w: 64, h: 64, draw: branch },
  obj_log: { w: 128, h: 64, draw: log },
  obj_leaves: { w: 64, h: 64, draw: leaves },
  obj_vines: { w: 64, h: 86, draw: vines },
  obj_rocks: { w: 64, h: 64, draw: rocks },
  obj_puddle: { w: 64, h: 64, draw: puddle },
  obj_bamboo_clump: { w: 64, h: 150, draw: bambooClump },
  obj_banana_plant: { w: 64, h: 130, draw: bananaPlant },
  obj_broken_cart: { w: 128, h: 96, draw: brokenCart },
  obj_hay: { w: 64, h: 76, draw: hay },
  obj_dig_spot: { w: 64, h: 64, draw: digSpot },
  tree_mango: { w: 170, h: 210, draw: treeMango },
  tree_banyan: { w: 230, h: 230, draw: treeBanyan },
  tree_coconut: { w: 120, h: 230, draw: treeCoconut },
  tree_flame: { w: 180, h: 210, draw: treeFlame },
  bound_hedge: { w: 64, h: 84, draw: boundHedge },
  bound_jungle: { w: 64, h: 110, draw: boundJungle },
  bound_fence: { w: 64, h: 76, draw: boundFence },
};
