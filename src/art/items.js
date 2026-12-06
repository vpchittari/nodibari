// =============================================================
// art/items.js — inventory icons (64x64), UI button icons and
// treasure chests (64x72) for Monsoon Trails.
// Painterly glossy vector style: light from the top-left, 2-3 tone
// gradients, thin dark-warm outlines, soft highlights.
// =============================================================
import { svg, lin, rad, shadow, shade, P, rng, f } from './lib.js';

const TAU = Math.PI * 2;
const L = (c, a) => shade(c, a);
const D = (c, a) => shade(c, -a);
const ol = (c) => shade(c, -0.55);

// ---------- per-sprite gradient kit ----------
function kit() {
  const defs = [];
  let n = 0, hl = false;
  const k = {
    defs,
    id: () => 'g' + n++,
    lg(stops, dir) { const id = k.id(); defs.push(lin(id, stops, dir)); return `url(#${id})`; },
    rg(stops, opts) { const id = k.id(); defs.push(rad(id, stops, opts)); return `url(#${id})`; },
    tone(c, a = 0.3, dir) { return k.lg([[0, L(c, a)], [0.5, c], [1, D(c, a)]], dir); },
    ball(c, a = 0.4, opts = {}) {
      return k.rg([[0, L(c, a + 0.15)], [0.5, c], [1, D(c, a)]], { cx: 0.35, cy: 0.3, r: 0.85, ...opts });
    },
    clip(shape) { const id = k.id(); defs.push(`<clipPath id="${id}">${shape}</clipPath>`); return `clip-path="url(#${id})"`; },
    gloss(cx, cy, rx, ry, op = 0.7, rot = 0) {
      if (!hl) { hl = true; defs.push(rad('hl', [[0, '#ffffff', 1], [0.6, '#ffffff', 0.45], [1, '#ffffff', 0]])); }
      return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#hl)" opacity="${op}"${rot ? ` transform="rotate(${rot} ${f(cx)} ${f(cy)})"` : ''}/>`;
    },
  };
  return k;
}

// ---------- element helpers ----------
const sk = (stroke, sw) => (stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : '');
const pth = (d, fill, stroke, sw = 1.2, ex = '') => `<path d="${d}" fill="${fill}"${sk(stroke, sw)} ${ex}/>`;
const ell = (cx, cy, rx, ry, fill, stroke, sw = 1.2, ex = '') =>
  `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${sk(stroke, sw)} ${ex}/>`;
const cir = (cx, cy, r, fill, stroke, sw = 1.2, ex = '') => ell(cx, cy, r, r, fill, stroke, sw, ex);
const rct = (x, y, w, h, rx, fill, stroke, sw = 1.2, ex = '') =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}"${sk(stroke, sw)} ${ex}/>`;
const ln = (d, stroke, sw = 1, ex = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
const g = (inner, ex = '') => `<g ${ex}>${inner}</g>`;
const poly = (pts) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';
const spark = (x, y, s, op = 0.95, c = '#ffffff') =>
  `<path d="M${f(x)} ${f(y - s)}Q${f(x)} ${f(y)} ${f(x + s * 0.8)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + s)}Q${f(x)} ${f(y)} ${f(x - s * 0.8)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - s)}Z" fill="${c}" opacity="${op}"/>`;

// closed smooth path through points (quadratic midpoints)
function smooth(pts) {
  const n = pts.length;
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = m(pts[n - 1], pts[0]);
  let d = `M${f(s[0])} ${f(s[1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = m(p, pts[(i + 1) % n]);
    d += `Q${f(p[0])} ${f(p[1])} ${f(q[0])} ${f(q[1])}`;
  }
  return d + 'Z';
}
function blob(cx, cy, rx, ry, n, seed, amt) {
  const r = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, j = 1 + (r() - 0.5) * 2 * amt;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return smooth(pts);
}
// polygon with rounded corners
function roundPoly(pts, rr) {
  const n = pts.length, A = [], B = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const u = (q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); const t = Math.min(rr, l / 2.2) / l; return [p[0] + dx * t, p[1] + dy * t]; };
    A.push(u(a)); B.push(u(b));
  }
  let d = `M${f(A[0][0])} ${f(A[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i], nx = A[(i + 1) % n];
    d += `Q${f(p[0])} ${f(p[1])} ${f(B[i][0])} ${f(B[i][1])}L${f(nx[0])} ${f(nx[1])}`;
  }
  return d + 'Z';
}
function starPts(cx, cy, R, r, n = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180, rr = i % 2 ? r : R;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return pts;
}
function spiral(cx, cy, r0, r1, turns, a0 = 0) {
  const steps = Math.ceil(turns * 36);
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, a = a0 + t * turns * TAU, r = r0 + (r1 - r0) * t;
    d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * r) + ' ' + f(cy + Math.sin(a) * r);
  }
  return d;
}
// script-like squiggle line (no real text)
function script(x, y, w, seed, h = 3) {
  const r = rng(seed);
  let d = `M${f(x)} ${f(y)}`, cx = x;
  const dots = [];
  while (cx < x + w - 4) {
    const t = r();
    if (t < 0.4) { const s = 2 + r() * 3; d += `q${f(s / 2)} ${f(-h * (0.5 + r() * 0.6))} ${f(s)} 0`; cx += s; }
    else if (t < 0.6) { d += `l0 ${f(-h * 1.5)}m0 ${f(h * 1.5)}l1.4 0`; cx += 1.4; }
    else if (t < 0.85) { const s = 3 + r() * 2; d += `q${f(s / 2)} ${f(h * 0.9)} ${f(s)} 0`; cx += s; }
    else { d += `c0 ${f(-h)} 3 ${f(-h)} 2 0l1 0`; cx += 3; }
    if (r() < 0.3) dots.push([cx - 1, y + (r() < 0.5 ? -h * 1.7 : h * 1.1)]);
  }
  return { d, dots };
}
function scriptLines(x, y, w, rows, gap, seed, col, sw = 0.9, h = 2.4) {
  let o = '';
  for (let i = 0; i < rows; i++) {
    const s = script(x, y + i * gap, w - (i % 3 === 2 ? w * 0.3 : 0), seed + i * 7, h);
    o += ln(s.d, col, sw) + s.dots.map((p) => cir(p[0], p[1], sw * 0.55, col)).join('');
  }
  return o;
}
// oblique 3/4 block: front face rect, top face up-right, right side face.
function block(k, x, y, w, h, dx, dy, c, { a = 0.25, line, topFill, frontFill, sideFill } = {}) {
  const o = line || ol(c);
  return (
    pth(poly([[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]]), topFill || k.lg([[0, L(c, 0.35)], [1, L(c, 0.12)]], { x1: 0, y1: 0, x2: 1, y2: 1 }), o, 1.1) +
    pth(poly([[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]]), sideFill || k.lg([[0, D(c, 0.25)], [1, D(c, 0.45)]]), o, 1.1) +
    rct(x, y, w, h, 0.8, frontFill || k.lg([[0, L(c, 0.05)], [1, D(c, a)]]), o, 1.1)
  );
}
// stroked "metal/rope" line in 3 layers: outline, body, highlight
function tube(d, c, w, k, hi = true) {
  return ln(d, ol(c), w + 1.6) + ln(d, k.lg([[0, L(c, 0.3)], [1, D(c, 0.15)]]), w) + (hi ? ln(d, L(c, 0.6), Math.max(0.6, w * 0.25), 'opacity="0.7" transform="translate(-0.4 -0.6)"') : '');
}

// ---------- wrappers ----------
const icon = (fn, sh = [32, 56.5, 21, 4.5]) => ({
  w: 64, h: 64,
  draw: () => { const k = kit(); const body = fn(k); return svg(64, 64, (sh ? shadow(...sh) : '') + body, k.defs.join('')); },
});
const tall = (fn) => ({
  w: 64, h: 72,
  draw: () => { const k = kit(); const body = fn(k); return svg(64, 72, shadow(32, 65, 28, 6) + body, k.defs.join('')); },
});

// ---------- coins ----------
const circD = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}A${r} ${r} 0 1 0 ${f(cx + r)} ${f(cy)}A${r} ${r} 0 1 0 ${f(cx - r)} ${f(cy)}Z`;
function emboss(fn, c) {
  return g(fn(D(c, 0.5)), 'transform="translate(0.7 0.8)" opacity="0.9"') + g(fn(L(c, 0.6)), 'transform="translate(-0.5 -0.6)" opacity="0.9"') + fn(L(c, 0.08));
}
function coin(k, { cx = 32, cy = 29, r = 22, c, th = 4, shape, emblem, beads = 0, ring = true, worn = 0, seed = 3 }) {
  const sd = shape || ((dy) => circD(cx, cy + dy, r));
  let o = '';
  o += pth(sd(th), k.lg([[0, D(c, 0.15)], [0.5, D(c, 0.35)], [1, D(c, 0.55)]], { x1: 0, y1: 0, x2: 1, y2: 0 }), ol(c), 1.3);
  for (let i = -8; i <= 8; i++) { const x = cx + (i / 9) * r * 0.95; o += ln(`M${f(x)} ${f(cy + Math.sqrt(Math.max(0, r * r - (x - cx) ** 2)) * 0.98)}l0 ${th * 0.7}`, D(c, 0.6), 0.6, 'opacity="0.35"'); }
  o += pth(sd(0), k.ball(c, 0.4), ol(c), 1.3);
  const s = (r - 3.6) / r, tr = (sc) => `transform="translate(${f(cx)} ${f(cy)}) scale(${f(sc)}) translate(${f(-cx)} ${f(-cy)})"`;
  if (ring) {
    o += pth(sd(0), 'none', D(c, 0.35), 1.3, tr(s));
    o += pth(sd(0), 'none', L(c, 0.5), 0.8, tr(s - 0.04) + ' opacity="0.8"');
  }
  for (let i = 0; i < beads; i++) {
    const a = (i / beads) * TAU, br = r - 1.8;
    o += cir(cx + Math.cos(a) * br, cy + Math.sin(a) * br, 0.75, L(c, 0.45), D(c, 0.4), 0.4);
  }
  if (emblem) o += emboss(emblem, c);
  if (worn) {
    const R = rng(seed);
    for (let i = 0; i < worn; i++) o += ell(cx + (R() - 0.5) * r * 1.3, cy + (R() - 0.5) * r * 1.3, 2 + R() * 4, 1 + R() * 2, D(c, 0.5), null, 0, `opacity="${f(0.12 + R() * 0.12)}"`);
  }
  o += k.gloss(cx - r * 0.38, cy - r * 0.45, r * 0.5, r * 0.2, 0.6, -35);
  o += spark(cx - r * 0.5, cy - r * 0.55, 3.2) + spark(cx + r * 0.55, cy + r * 0.45, 1.6, 0.7);
  return o;
}

const LOTUS = (col) =>
  pth('M32 16C35.5 20.5 36.5 26 32 32C27.5 26 28.5 20.5 32 16Z', col) +
  pth('M32 33C27 31.5 23 27 22 21.5C27.5 22.5 30.5 27 32 33Z', col) +
  pth('M32 33C37 31.5 41 27 42 21.5C36.5 22.5 33.5 27 32 33Z', col) +
  pth('M31.5 34.5C26 34.5 20.5 32.5 17.5 28C23.5 28 28.5 30.5 31.5 34.5Z', col) +
  pth('M32.5 34.5C38 34.5 43.5 32.5 46.5 28C40.5 28 35.5 30.5 32.5 34.5Z', col) +
  ln('M22.5 38Q32 41.5 41.5 38', col, 1.8);

function scriptEmblem(cx, cy, w, rows, gap, seed, sw = 1.3, h = 2.6) {
  return (col) => scriptLines(cx - w / 2, cy - ((rows - 1) * gap) / 2 + h / 2, w, rows, gap, seed, col, sw, h);
}

const LION = (col) =>
  // sun behind
  cir(39, 21.5, 4.6, col) +
  Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return ln(`M${f(39 + Math.cos(a) * 6)} ${f(21.5 + Math.sin(a) * 6)}L${f(39 + Math.cos(a) * 8.3)} ${f(21.5 + Math.sin(a) * 8.3)}`, col, 1.2); }).join('') +
  // lion walking left
  pth('M19 31C19 27 22 25 25 25.5C27 26 28.5 28 29 29.5L39 29C42 28.8 44 30 44.5 32.5C45.5 31 47 30 47.5 28C49 29.5 48 32.5 45.5 33.8L45.5 39.5L43 39.5L42.5 35.5L37 35.5L36 39.5L33.5 39.5L33.8 35.5L29.5 35.5L28.5 39.5L26 39.5L26.5 34.5C24 34 22.5 33.5 21.5 33L19.5 33.5C18.5 33 18.5 32 19 31Z', col) +
  pth(blob(24.2, 29.2, 5.4, 5.6, 12, 21, 0.18), col);

// ---------- muslin swatch (folded fine fabric) ----------
function muslin(k, { c, op = 1, pattern = '', drape = '', edge = '', line }) {
  // soft folded stack of fine fabric with one end draped down the front
  const x = 8, y = 31, w = 40, dx = 10, dy = 14, fh = 4.6;
  const lc = line || D(c, 0.4), O = op < 1 ? `opacity="${op}"` : '';
  let o = '';
  o += pth(roundPoly([[x + w - 1, y], [x + w + dx, y - dy], [x + w + dx, y - dy + 3 * fh], [x + w - 1, y + 3 * fh]], 2.5), k.lg([[0, D(c, 0.1)], [1, D(c, 0.3)]]), lc, 1, O);
  for (let i = 2; i >= 0; i--) {
    const yy = y + i * fh;
    o += pth(`M${x + 1.5} ${yy}L${x + w - 1} ${yy}Q${x + w + 1.4} ${f(yy + fh / 2)} ${x + w - 1} ${f(yy + fh)}L${x + 1.5} ${f(yy + fh)}Q${x - 1.4} ${f(yy + fh / 2)} ${x + 1.5} ${yy}Z`, k.lg([[0, L(c, 0.4)], [0.45, L(c, 0.08)], [1, D(c, 0.22)]]), lc, 0.9, O);
  }
  const top = roundPoly([[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]], 3);
  o += pth(top, k.lg([[0, L(c, 0.5)], [1, L(c, 0.05)]], { x1: 0, y1: 0, x2: 1, y2: 1 }), lc, 1, O);
  if (pattern) o += g(g(pattern, `transform="matrix(${w} 0 ${dx} ${-dy} ${x} ${y})"`), k.clip(pth(top, '#000')));
  o += ln(`M${x + 9} ${y - 3}Q${x + 26} ${y - 7} ${x + w + 3} ${y - 9}`, L(c, 0.6), 1.1, 'opacity="0.7"') + ln(`M${x + 12} ${y - 1.5}Q${x + 28} ${y - 4.5} ${x + w + 1} ${y - 6.5}`, D(c, 0.2), 0.6, 'opacity="0.5"');
  const dr = `M${x + 8} ${y}C${x + 5} ${y + 6} ${x + 2} ${y + 10} ${x - 1} ${y + 17}C${x - 3} ${y + 21} ${x + 1} ${y + 23.5} ${x + 5} ${y + 22}C${x + 9} ${y + 20.5} ${x + 13} ${y + 24} ${x + 18} ${y + 22.5}C${x + 21} ${y + 21.5} ${x + 21} ${y + 17} ${x + 19.5} ${y + 14}C${x + 18} ${y + 9} ${x + 18} ${y + 4} ${x + 21} ${y}Z`;
  o += pth(dr, k.lg([[0, L(c, 0.45)], [0.55, c], [1, D(c, 0.2)]], { x1: 0, y1: 0, x2: 1, y2: 0 }), lc, 1, O);
  if (drape) o += g(drape, k.clip(pth(dr, '#000')));
  o += ln(`M${x + 12} ${y + 1}Q${x + 7} ${y + 10} ${x + 4} ${y + 21}`, L(c, 0.6), 1, 'opacity="0.7"') + ln(`M${x + 16} ${y + 1}Q${x + 13} ${y + 12} ${x + 14} ${y + 22}`, D(c, 0.25), 0.8, 'opacity="0.6"');
  o += edge;
  o += k.gloss(x + w * 0.5, y - 8, 13, 2.6, 0.55, -14);
  return o;
}
// ---------- padlock ----------
function padlock(k, cx, cy, s, c = '#d2a23a') {
  let o = '';
  const t = (x, y) => [cx + x * s, cy + y * s];
  const [sx1, sy1] = t(-9, 0), [sx2] = t(9, 0), [, top] = t(0, -18);
  const sh = `M${f(sx1)} ${f(sy1)}L${f(sx1)} ${f(top + 9 * s)}A${f(9 * s)} ${f(9 * s)} 0 0 1 ${f(sx2)} ${f(top + 9 * s)}L${f(sx2)} ${f(sy1)}`;
  o += ln(sh, '#3c3f44', 6.4 * s) + ln(sh, k.lg([[0, '#d8dde2'], [1, '#7c848c']], { x1: 0, y1: 0, x2: 1, y2: 0 }), 4.4 * s) + ln(sh, '#ffffff', 1.1 * s, 'opacity="0.6" transform="translate(-0.5 0)"');
  const [bx, by] = t(-15, -2);
  o += rct(bx, by, 30 * s, 26 * s, 5 * s, k.lg([[0, L(c, 0.4)], [0.45, c], [1, D(c, 0.4)]], { x1: 0, y1: 0, x2: 1, y2: 1 }), ol(c), 1.3);
  o += rct(bx + 2 * s, by + 2 * s, 26 * s, 22 * s, 3.6 * s, 'none', L(c, 0.45), 0.9 * s, 'opacity="0.7"');
  const [kx, ky] = t(0, 8);
  o += pth(`M${f(kx - 2.8 * s)} ${f(ky - 4 * s)}a${f(2.8 * s)} ${f(2.8 * s)} 0 1 1 ${f(5.6 * s)} 0a${f(2.8 * s)} ${f(2.8 * s)} 0 0 1 ${f(-1.3 * s)} ${f(2.4 * s)}l${f(s)} ${f(5 * s)}h${f(-4 * s)}l${f(s)} ${f(-5 * s)}a${f(2.8 * s)} ${f(2.8 * s)} 0 0 1 ${f(-1.3 * s)} ${f(-2.4 * s)}z`, '#3a2414', D(c, 0.6), 0.6);
  for (const [x, y] of [[-11, 2], [11, 2], [-11, 20], [11, 20]]) { const [px, py] = t(x, y); o += cir(px, py, 1.1 * s, L(c, 0.5), D(c, 0.5), 0.5); }
  o += k.gloss(bx + 9 * s, by + 6 * s, 9 * s, 3.5 * s, 0.6, -20);
  return o;
}

// ---------- chests ----------
const CH = {
  wood: { w: '#9b6538', b: '#646a72' },
  brass: { w: '#6f3c20', b: '#d4a63e' },
  ornate: { w: '#6d2a24', b: '#e6b648' },
};
function coinHeap(k, d, seed, n, xr, yt, yb) {
  const R = rng(seed);
  let o = pth(d, k.rg([[0, '#ffe58a'], [0.55, '#e0a82e'], [1, '#9a6512']], { cx: 0.45, cy: 0.35, r: 0.7 }), '#7a4e10', 1);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const x = xr[0] + R() * (xr[1] - xr[0]);
    const dome = 1 - ((x - 32) / ((xr[1] - xr[0]) / 2)) ** 2;
    const y = yb - R() * (yb - yt) * Math.max(0.15, dome) * 0.95;
    pts.push([x, y, R()]);
  }
  pts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, t] of pts) {
    const rx = 2.8, ry = 1.4 + t * 0.9;
    o += ell(x, y + 0.6, rx, ry, '#9a6512') + ell(x, y, rx, ry, t > 0.5 ? '#ffd558' : '#efb93a', '#8a5a12', 0.5) + ell(x - 0.6, y - 0.3, rx * 0.5, ry * 0.4, '#fff2b8', null, 0, 'opacity="0.8"');
  }
  return o;
}
function chest(k, kind, open) {
  const { w: W, b: B } = CH[kind];
  const oW = ol(W);
  let o = '';
  const bandFill = k.lg([[0, L(B, 0.35)], [0.5, B], [1, D(B, 0.35)]], { x1: 0, y1: 0, x2: 1, y2: 0 });
  const rivet = (x, y) => cir(x, y, 0.95, L(B, 0.5), D(B, 0.5), 0.5);
  if (kind === 'ornate') { o += ell(13.5, 63.5, 4, 2.4, D(W, 0.3), oW, 1) + ell(50.5, 63.5, 4, 2.4, D(W, 0.3), oW, 1); }

  if (open) {
    if (kind === 'ornate') o += ell(32, 24, 32, 28, k.rg([[0, '#fff6c4', 0.95], [0.45, '#ffd34d', 0.5], [1, '#ffb000', 0]]));
    const lidD = 'M12 31L9 9Q32 1.5 55 9L52 31Z';
    o += pth(lidD, k.lg([[0, D(W, 0.2)], [1, D(W, 0.55)]]), oW, 1.3);
    if (kind === 'ornate') {
      o += pth('M15 29L13 12Q32 6 51 12L49 29Z', k.lg([[0, '#a1262b'], [1, '#5a0f16']]), '#e6b648', 1.2);
      o += scatterDots(18, 46, 11, 28, 14, 9, '#ffd7a0', 0.25);
    } else {
      const cl = k.clip(pth(lidD, '#000'));
      o += g(pth(poly([[16, 31], [21, 31], [19.5, 4], [14.5, 4]]), bandFill) + pth(poly([[48, 31], [43, 31], [44.5, 4], [49.5, 4]]), bandFill), cl);
      o += ln('M13 20Q32 15 51 20', D(W, 0.65), 0.8, 'opacity="0.6"');
    }
    o += ln('M9.5 9Q32 1.5 54.5 9', L(W, 0.25), 1.6);
    o += pth('M9 38L12 31L52 31L55 38Z', k.lg([[0, D(W, 0.75)], [1, D(W, 0.5)]]), oW, 1);
    if (kind === 'ornate') {
      for (let i = 0; i < 5; i++) {
        const xa = 14 + i * 8.5;
        o += pth(poly([[xa, 33], [xa + 6, 33], [xa + 3 + (i - 2) * 7 + 7, -2], [xa + 3 + (i - 2) * 7 - 4, -2]]), k.lg([[0, '#fff3b0', 0], [1, '#ffe27a', 0.75]]), null, 0, 'opacity="0.55"');
      }
    }
    if (kind === 'wood') o += coinHeap(k, 'M12 37C16 32 24 30.5 32 30.5C40 30.5 48 32 52 37Z', 5, 14, [15, 49], 30, 37);
    else o += coinHeap(k, 'M11.5 37.5C13 28 22 24 32 24C42 24 51 28 52.5 37.5Z', kind === 'brass' ? 8 : 9, 24, [13, 51], 24, 37);
    if (kind === 'brass') {
      // pearl strand + gems
      for (let i = 0; i < 9; i++) { const t = i / 8, x = 19 + t * 20, y = 33 + Math.sin(t * Math.PI) * 4.5; o += cir(x, y, 1.6, k.rg([[0, '#ffffff'], [1, '#bdb3c4']], { cx: 0.35, cy: 0.3 }), '#8c8296', 0.4); }
      o += pth('M40 27l3.5 -3l3.5 3l-3.5 3.5z', k.lg([[0, '#ff8a8a'], [1, '#a3121f']]), '#5a0a10', 0.7) + pth('M22 28l3 -2.6l3 2.6l-3 3z', k.lg([[0, '#9ff0b0'], [1, '#13703a']]), '#0b3f20', 0.7);
    }
    if (kind === 'ornate') {
      o += pth('M29 26l3 -4h6l3 4l-6 6z', k.lg([[0, '#ffb0b8'], [0.5, '#d01a30'], [1, '#6a0612']]), '#4a0410', 0.8);
      o += pth('M17 30l2.5 -2.2l2.5 2.2l-2.5 2.6z', k.lg([[0, '#b8d2ff'], [1, '#1f3f9a']]), '#10204a', 0.6);
    }
    o += rct(8.5, 36.5, 47, 3.5, 1, kind === 'wood' ? k.lg([[0, L(W, 0.3)], [1, W]]) : bandFill, oW, 1);
  } else {
    const lidD = 'M9 40L9 29C9 18 55 18 55 29L55 40Z';
    o += pth(lidD, k.lg([[0, L(W, 0.3)], [0.6, W], [1, D(W, 0.25)]]), oW, 1.3);
    if (kind !== 'ornate') {
      o += ln('M9.5 30.5C10 22 54 22 54.5 30.5', D(W, 0.35), 0.8, 'opacity="0.7"') + ln('M9.5 35C10 29 54 29 54.5 35', D(W, 0.35), 0.8, 'opacity="0.7"');
      const cl = k.clip(pth(lidD, '#000'));
      o += g(rct(14, 15, 5, 26, 0, bandFill, ol(B), 1) + rct(45, 15, 5, 26, 0, bandFill, ol(B), 1), cl);
      o += rivet(16.5, 25) + rivet(16.5, 32) + rivet(47.5, 25) + rivet(47.5, 32);
    } else {
      o += ln('M10 31C10 21.5 54 21.5 54 31', B, 1.4) + ln('M10 31.6C10 22.1 54 22.1 54 31.6', D(B, 0.5), 0.6, 'opacity="0.6"');
      o += carvedRosette(k, 32, 28.5, 4.5, W, B);
    }
    o += k.gloss(24, 24, 13, 2.6, 0.55, -6);
  }
  // body
  o += rct(9, 38, 46, 25, 2, k.lg([[0, L(W, 0.12)], [1, D(W, 0.3)]]), oW, 1.3);
  if (kind !== 'ornate') {
    o += ln('M10 46.5L54 46.5', D(W, 0.4), 0.8) + ln('M10 47.3L54 47.3', L(W, 0.2), 0.6, 'opacity="0.6"') + ln('M10 54.5L54 54.5', D(W, 0.4), 0.8) + ln('M10 55.3L54 55.3', L(W, 0.2), 0.6, 'opacity="0.6"');
    o += ln('M24 42q4 -1 8 0M36 51q5 1 9 -0.5M22 58q3 0.8 6 0', D(W, 0.3), 0.6, 'opacity="0.6"');
    o += rct(14, 38, 5, 25, 0, bandFill, ol(B), 1) + rct(45, 38, 5, 25, 0, bandFill, ol(B), 1);
    for (const y of [43, 50, 57]) o += rivet(16.5, y) + rivet(47.5, y);
    if (kind === 'brass') {
      // brass corner plates
      for (const [x, y, sx, sy] of [[9, 38, 1, 1], [55, 38, -1, 1], [9, 63, 1, -1], [55, 63, -1, -1]]) o += pth(`M${x} ${y}l${5 * sx} 0l${-5 * sx} ${5 * sy}z`, bandFill, ol(B), 0.8);
    }
  } else {
    o += rct(11, 40, 42, 21, 1.5, 'none', B, 1.3) + rct(12.3, 41.3, 39.4, 18.4, 1, 'none', D(W, 0.5), 0.7, 'opacity="0.7"');
    o += carvedRosette(k, 19, 51, 5, W, B) + carvedRosette(k, 45, 51, 5, W, B);
    o += ln('M24 45q4 3 0 6t0 6M40 45q-4 3 0 6t0 6', B, 0.8, 'opacity="0.8"');
    for (const [x, y] of [[9, 38], [55, 38], [9, 63], [55, 63]]) o += cir(x, y, 2.2, k.ball(B, 0.4), ol(B), 0.7);
  }
  // lock / front ornament
  if (kind === 'wood') {
    o += rct(28, 35, 8, 10, 1.5, k.lg([[0, '#8b9098'], [1, '#4a4f56']]), '#2c2f34', 1);
    o += pth('M32 38.2a1.3 1.3 0 1 1 0.01 0zM31.3 39.2h1.4l0.4 3h-2.2z', '#1c1a18');
  } else if (kind === 'brass') {
    o += rct(28, 34, 8, open ? 8 : 9, 1.5, bandFill, ol(B), 1);
    if (!open) o += padlock(k, 32, 47, 0.42, B);
    else o += rct(29.5, 40.5, 5, 8, 1, bandFill, ol(B), 0.9);
  } else {
    o += pth('M32 33.5L38 38.5L32 46L26 38.5Z', k.lg([[0, L(B, 0.4)], [1, D(B, 0.3)]]), ol(B), 1);
    o += ell(32, 39.3, 3.2, 3.9, k.rg([[0, '#ff9aa6'], [0.4, '#d6172e'], [1, '#5c0410']], { cx: 0.38, cy: 0.32, r: 0.75 }), '#4a0410', 0.7) + ell(31, 37.8, 1.2, 0.9, '#ffffff', null, 0, 'opacity="0.85"');
  }
  o += k.gloss(20, 41.5, 9, 1.6, 0.35);
  if (open) {
    o += spark(20, 27, 3.6) + spark(42, 23, 2.8) + spark(33, 31, 2.2, 0.85);
    if (kind !== 'wood') o += spark(50, 15, 3, 0.9, '#fff6c0') + spark(14, 18, 2.4, 0.8, '#fff6c0');
  }
  return o;
}
function carvedRosette(k, cx, cy, r, W, B) {
  let o = cir(cx, cy, r, D(W, 0.35), B, 0.9);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; o += ell(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, r * 0.32, r * 0.2, L(W, 0.2), null, 0, `transform="rotate(${f((a * 180) / Math.PI)} ${f(cx + Math.cos(a) * r * 0.5)} ${f(cy + Math.sin(a) * r * 0.5)})"`); }
  return o + cir(cx, cy, r * 0.24, B);
}
function scatterDots(x0, x1, y0, y1, n, seed, c, op) {
  const R = rng(seed);
  let o = '';
  for (let i = 0; i < n; i++) o += cir(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 0.5 + R() * 0.5, c, null, 0, `opacity="${op}"`);
  return o;
}

// ---------- shared shapes ----------
function leaf(k, x, y, len, wd, ang, c, op = 1) {
  const d = `M0 0C${f(len * 0.25)} ${f(-wd)} ${f(len * 0.7)} ${f(-wd * 0.9)} ${f(len)} 0C${f(len * 0.7)} ${f(wd * 0.9)} ${f(len * 0.25)} ${f(wd)} 0 0Z`;
  return g(
    pth(d, k.lg([[0, L(c, 0.3)], [0.55, c], [1, D(c, 0.35)]], { x1: 0, y1: 0, x2: 0, y2: 1 }), D(c, 0.5), 0.9) +
      ln(`M0.5 0Q${f(len * 0.5)} ${f(-wd * 0.12)} ${f(len * 0.95)} 0`, L(c, 0.45), 0.8, 'opacity="0.8"') +
      ln(`M${f(len * 0.3)} ${f(-wd * 0.05)}l${f(len * 0.12)} ${f(-wd * 0.55)}M${f(len * 0.55)} ${f(-wd * 0.06)}l${f(len * 0.12)} ${f(-wd * 0.5)}M${f(len * 0.3)} 0l${f(len * 0.12)} ${f(wd * 0.55)}M${f(len * 0.55)} 0l${f(len * 0.12)} ${f(wd * 0.5)}`, L(c, 0.3), 0.5, 'opacity="0.6"') +
      `<ellipse cx="${f(len * 0.4)}" cy="${f(-wd * 0.45)}" rx="${f(len * 0.25)}" ry="${f(wd * 0.22)}" fill="#ffffff" opacity="0.28"/>`,
    `transform="translate(${f(x)} ${f(y)}) rotate(${ang})"${op < 1 ? ` opacity="${op}"` : ''}`
  );
}
function weave(k, clipShape, c, x, y, w, h, step = 2.4, op = 0.22) {
  let o = '';
  for (let i = 0; i <= w / step; i++) o += ln(`M${f(x + i * step)} ${y}l0 ${h}`, D(c, 0.4), 0.6);
  for (let j = 0; j <= h / step; j++) o += ln(`M${x} ${f(y + j * step)}l${w} 0`, L(c, 0.3), 0.6);
  return g(o, `${k.clip(clipShape)} opacity="${op}"`);
}
function steam(k, x, y, s = 1) {
  const d = (dx, hh) => `M${f(x + dx)} ${f(y)}c${f(-3.5 * s)} ${f(-3 * s)} ${f(3.5 * s)} ${f(-5 * s)} 0 ${f(-8 * s)}s${f(-3.5 * s)} ${f(-5 * s)} 0 ${f(-hh * s)}`;
  const fade = k.lg([[0, '#ffffff', 0], [1, '#ffffff', 0.9]]);
  return [[-6, 8], [5, 10]].map(([dx, hh]) => ln(d(dx, hh), fade, 5, 'opacity="0.35"') + ln(d(dx, hh), fade, 2)).join('');
}
export default {
  // ---------------- currencies ----------------
  item_coin: icon((k) => coin(k, { c: '#e8b030', emblem: LOTUS, beads: 28 }), [32, 56, 21, 4.5]),

  item_pearl: icon((k) => {
    let o = '';
    const sc = '#e9a48c';
    // upper shell (open, behind)
    const up = 'M12 40C9 26 18 13 32 12C46 13 55 26 52 40Z';
    o += pth(up, k.lg([[0, L(sc, 0.35)], [1, D(sc, 0.2)]]), D(sc, 0.5), 1.2);
    o += pth('M15 39C13 28 21 17 32 16C43 17 51 28 49 39Z', k.rg([[0, '#fff4ef'], [0.7, '#f6d6ce'], [1, '#e4b2a8']], { cy: 0.85, r: 0.8 }), null);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + (i / 8) * 0.84); o += ln(`M32 40L${f(32 + Math.cos(a) * 21)} ${f(40 + Math.sin(a) * 25)}`, D(sc, 0.15), 0.7, 'opacity="0.5"'); }
    o += pth(up, 'none', D(sc, 0.5), 1.2);
    // pearl
    o += cir(32, 34, 11.5, k.rg([[0, '#ffffff'], [0.35, '#f7f1ec'], [0.7, '#ddd2da'], [0.92, '#b5a8bf'], [1, '#968aa2']], { cx: 0.38, cy: 0.33, r: 0.7 }), '#7d7088', 1);
    o += ell(36, 39, 6, 3.5, '#f4c6d4', null, 0, 'opacity="0.35" transform="rotate(-30 36 39)"');
    o += k.gloss(28, 29.5, 5, 3, 0.95, -30) + cir(27.5, 29.5, 1.6, '#ffffff');
    // lower shell lip
    const lo = 'M10 41C14 55 50 55 54 41C46 46 18 46 10 41Z';
    o += pth(lo, k.lg([[0, L(sc, 0.25)], [1, D(sc, 0.35)]]), D(sc, 0.5), 1.2);
    for (let i = 1; i < 8; i++) { const x = 10 + i * 5.5; o += ln(`M${f(x)} ${f(44 + Math.sin((i / 8) * Math.PI) * 1.5)}Q${f(32 + (x - 32) * 0.6)} 50 32 53`, D(sc, 0.3), 0.6, 'opacity="0.6"'); }
    o += ln('M12 42.5C20 46.5 44 46.5 52 42.5', L(sc, 0.5), 1, 'opacity="0.8"');
    o += spark(44, 25, 3) + spark(20, 47, 1.8, 0.7);
    return o;
  }, [32, 56, 22, 4]),

  item_energy: icon((k) => {
    let o = ell(32, 32, 30, 30, k.rg([[0, '#ffd24a', 0.7], [0.5, '#ff9a1f', 0.25], [1, '#ff7a00', 0]]));
    const bolt = 'M35 4L13 36L28 36L22 60L51 24L36 24L45 4Z';
    o += pth(bolt, k.lg([[0, '#fff3a0'], [0.4, '#ffc934'], [1, '#f2780f']]), '#9c3e08', 1.8);
    o += pth('M36.5 7L18 34L30 34L27 49L45 27L33 27L40.5 7Z', k.lg([[0, '#fffbe0', 0.9], [1, '#ffd65a', 0]]), null, 0, 'opacity="0.7"');
    o += ln('M35.5 6.5L16 35', '#ffffff', 1.4, 'opacity="0.7"');
    o += spark(51, 10, 3.5) + spark(12, 50, 2.5, 0.8) + spark(53, 44, 2, 0.7);
    return o;
  }),

  item_xp: icon((k) => {
    const cx = 32, cy = 33, pts = starPts(cx, cy, 26, 11.5);
    let o = pth(roundPoly(pts.map(([x, y]) => [x, y + 2.5]), 2), '#8a5410', null);
    const base = '#f0b62e';
    for (let i = 0; i < 10; i++) {
      const p = pts[i], q = pts[(i + 1) % 10];
      const mx = (p[0] + q[0]) / 2 - cx, my = (p[1] + q[1]) / 2 - cy;
      // light from top-left
      const b = (-(mx) * 0.7 - my * 0.7) / Math.hypot(mx, my);
      const cc = b > 0 ? L(base, b * 0.45) : D(base, -b * 0.35);
      o += pth(poly([[cx, cy], p, q]), cc, cc, 0.4);
    }
    o += pth(roundPoly(pts, 2), 'none', '#8a5410', 1.6);
    o += k.gloss(25, 22, 8, 3.5, 0.6, -35) + spark(20, 16, 3.5) + spark(48, 46, 2, 0.8) + spark(52, 14, 2.4, 0.7);
    return o;
  }),

  // ---------------- materials ----------------
  item_bamboo: icon((k) => {
    let o = '';
    const c = '#a9bb58';
    const pole = (x, y, w) => {
      let s = rct(x, y - 3.6, w, 7.2, 2.5, k.lg([[0, '#e2e69a'], [0.45, c], [1, '#5d6a26']]), '#46511c', 1);
      for (let nx = x + 9; nx < x + w - 4; nx += 13) s += rct(nx, y - 3.6, 1.6, 7.2, 0.6, '#6f7d30') + ln(`M${nx + 2.2} ${f(y - 2.6)}l0 5.2`, '#eef0b0', 0.6, 'opacity="0.7"');
      s += ell(x + 0.5, y, 2.3, 3.6, '#efe2a6', '#46511c', 0.9) + ell(x + 0.5, y, 1.1, 2, 'none', '#b8a868', 0.6);
      s += ln(`M${x + 4} ${f(y - 2)}L${x + w - 4} ${f(y - 2)}`, '#ffffff', 0.9, 'opacity="0.45"');
      return s;
    };
    const tw = '#8a6634';
    const twine = (x) => [0, 1.8, 3.6].map((d) => ln(`M${x + d} 12.5L${x + d - 2.2} 48.5`, D(tw, 0.4), 2.2) + ln(`M${x + d} 12.5L${x + d - 2.2} 48.5`, L(tw, 0.25), 1.2)).join('');
    let inner = pole(10, 16, 46) + pole(6, 23, 52) + pole(9, 30, 47) + pole(5, 37, 52) + pole(8, 44, 46);
    inner += twine(19) + twine(45);
    o += g(inner, 'transform="rotate(-28 32 31) translate(1 2)"');
    return o;
  }, [33, 54, 23, 5]),

  item_wood: icon((k) => {
    const c = '#7a4e2c', v = [7, -6];
    const ends = [[18, 45], [40, 45], [29, 26]];
    const n = [0.65, 0.76], r = 11;
    let o = '';
    for (const [x, y] of [ends[1], ends[0], ends[2]]) {
      const a = [x + n[0] * r, y + n[1] * r], b = [x + v[0] + n[0] * r, y + v[1] + n[1] * r];
      const c2 = [x + v[0] - n[0] * r, y + v[1] - n[1] * r], d = [x - n[0] * r, y - n[1] * r];
      o += pth(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}A${r} ${r} 0 0 0 ${f(c2[0])} ${f(c2[1])}L${f(d[0])} ${f(d[1])}Z`, k.lg([[0, '#9a6a40'], [0.5, c], [1, '#3e2614']], { x1: 0, y1: 0, x2: 1, y2: 1 }), '#2e1c0e', 1.1);
      for (let i = -2; i <= 2; i++) o += ln(`M${f(x + n[0] * i * 4 - 2)} ${f(y + n[1] * i * 4 - 3)}l${v[0] + 3} ${v[1] - 2}`, '#3a2312', 0.8, 'opacity="0.55"');
    }
    for (const [x, y] of ends) {
      o += cir(x, y, r, '#4a2e18', '#2e1c0e', 1.1);
      o += cir(x - 0.4, y - 0.4, r - 2.2, k.rg([[0, '#f1d29a'], [0.6, '#d9ab6a'], [1, '#a8723e']], { cx: 0.4, cy: 0.4, r: 0.65 }));
      o += cir(x - 0.4, y - 0.4, 5.6, 'none', '#a8723e', 0.7, 'opacity="0.8"') + cir(x - 0.4, y - 0.4, 2.8, 'none', '#a8723e', 0.7, 'opacity="0.8"') + cir(x - 0.4, y - 0.4, 0.9, '#8a5a30');
      o += ln(`M${x - 0.4} ${y - 0.4}l4.5 -3.5`, '#7a4a22', 0.7);
      o += k.gloss(x - 4, y - 4, 3.5, 2, 0.45, -40);
    }
    return o;
  }),

  item_rope: icon((k) => {
    const c = '#c9a35c';
    const ring = (cy, rx, ry) => {
      const e = (ex = '') => `<ellipse cx="32" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${ex}/>`;
      return e(`stroke="#5e4320" stroke-width="8.4"`) + e(`stroke="${c}" stroke-width="6.4"`) + e(`stroke="#8a6a32" stroke-width="6.4" stroke-dasharray="1.4 2.4" opacity="0.8"`) + e(`stroke="#f2d898" stroke-width="1.2" opacity="0.7" transform="translate(0 -2)"`);
    };
    let o = '';
    o += ring(45, 20, 8.5) + ring(38.5, 20, 8.5);
    o += ell(32, 32, 13.5, 4.6, k.lg([[0, '#3a2810'], [1, '#6a4c22']]));
    o += ring(32, 19.5, 8.2);
    // tail
    const tail = 'M47 49C53 52 55 48 58 53';
    o += ln(tail, '#5e4320', 6.4) + ln(tail, c, 4.6) + ln(tail, '#8a6a32', 4.6, 'stroke-dasharray="1.3 2"');
    o += ln('M58 53l2 1.5M58 53l2.4 -0.6M58 53l1 2.5M58 53l1.4 -2', '#a8843c', 1);
    o += k.gloss(24, 26, 8, 2.2, 0.5, -10);
    return o;
  }),

  item_clay: icon((k) => {
    const c = '#837468';
    const body = (cc) => k.rg([[0, L(cc, 0.4)], [0.5, cc], [1, D(cc, 0.5)]], { cx: 0.38, cy: 0.25, r: 0.9 });
    let o = '';
    o += ell(32, 51, 28, 5.5, k.rg([[0, '#7f9c98', 0.75], [1, '#5d7f73', 0]]));
    const lump = blob(27, 37, 21, 15, 11, 19, 0.13);
    o += pth(lump, body(c), '#3a2e26', 1.3);
    // thumb press + pinch marks
    o += ell(30, 31, 6, 3.4, '#5a4c42', null, 0, 'opacity="0.6" transform="rotate(-12 30 31)"') + ln('M24.5 32.5Q30 37 35.5 31', '#d6cabe', 0.9, 'opacity="0.85"');
    o += ln('M13 40q3 -2 5 1M17 45q3 -2 5 1', '#4e4238', 1.2, 'opacity="0.6"');
    o += k.gloss(18, 27, 6, 2.2, 0.85, -25) + k.gloss(10, 38, 2, 4, 0.55, 20) + k.gloss(40, 27, 3, 1.2, 0.6, 20);
    o += scatterDots(10, 44, 30, 49, 12, 7, '#3e342c', 0.4);
    // small unfired pinch pot of the same clay
    const pc = '#8c7c6e';
    o += pth('M41 40C38 50 42 55 49 55C56 55 60 50 57 40Z', k.lg([[0, L(pc, 0.3)], [0.5, pc], [1, D(pc, 0.45)]], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#3a2e26', 1.1);
    o += ell(49, 40, 8.2, 2.8, L(pc, 0.15), '#3a2e26', 1.1) + ell(49, 40.4, 6.2, 1.8, D(pc, 0.45));
    o += ln('M42.5 44Q43 51 46 53', '#ffffff', 1, 'opacity="0.5"') + ln('M42 47Q49 49 57 46', '#5a4c42', 0.6, 'opacity="0.5"');
    o += cir(8, 52, 1.2, '#c4dcdc', '#5d7f73', 0.4) + cir(36, 54, 1, '#c4dcdc', '#5d7f73', 0.4);
    return o;
  }, [32, 52.5, 26, 4]),

  item_cloth: icon((k) => {
    const c = '#f3ead6', ind = '#2f4f8a', red = '#b3261e';
    let inner = '';
    const tongue = 'M20 37L50 37C52 43 50 47 55 52C46 54.5 34 52 24 55C21 50 23 43 20 37Z';
    const body = 'M16 16L52 16A6 12 0 0 1 52 40L16 40Z';
    inner += pth(body, c, '#7a6a4a', 1.2);
    // checked weave (gamcha style) on the roll
    let chk = '';
    for (const yy of [19, 25, 31, 37]) chk += rct(14, yy, 44, 1.8, 0, red, null, 0, 'opacity="0.75"');
    for (let xx = 20; xx < 56; xx += 6) chk += rct(xx, 14, 1.8, 28, 0, ind, null, 0, 'opacity="0.6"');
    inner += g(chk, k.clip(pth(body, '#000')));
    inner += pth(body, k.lg([[0, '#ffffff', 0.55], [0.35, '#ffffff', 0], [0.75, '#3a2a10', 0.12], [1, '#3a2a10', 0.4]]), '#7a6a4a', 1.2);
    inner += ln('M19 20L50 20', '#ffffff', 1.6, 'opacity="0.55"');
    inner += ell(16, 28, 6, 12, k.lg([[0, '#fffaf0'], [1, '#d8caa8']]), '#7a6a4a', 1.2);
    for (const r of [9.5, 7, 4.5]) inner += ell(16.3, 28.2, r * 0.5, r, 'none', '#b4a47e', 0.7);
    inner += ell(16.5, 28.4, 1.2, 2.2, '#6a5a3a');
    inner += pth(tongue, c, '#7a6a4a', 1.1);
    let tc = '';
    for (const yy of [41, 46, 51]) tc += ln(`M18 ${yy}Q36 ${yy - 1.5} 56 ${yy + 1}`, red, 1.6, 'opacity="0.75"');
    for (let xx = 25; xx < 56; xx += 6) tc += ln(`M${xx} 36L${xx + 1} 56`, ind, 1.6, 'opacity="0.6"');
    inner += g(tc, k.clip(pth(tongue, '#000')));
    inner += pth(tongue, k.lg([[0, '#3a2a10', 0.25], [0.3, '#ffffff', 0.3], [1, '#3a2a10', 0.15]]), '#7a6a4a', 1.1);
    inner += ln('M30 38Q31 45 30 51M40 38Q42 45 41 50', '#8a7a5a', 0.8, 'opacity="0.6"');
    return g(inner, 'transform="rotate(-12 34 34) translate(-1 1)"') + k.gloss(30, 18, 10, 2.2, 0.55, -12);
  }, [33, 55, 25, 4.5]),

  item_brick: icon((k) => {
    const c = '#b4482c';
    const tex = (x, y, w, h, s) => scatterDots(x + 1, x + w - 1, y + 1, y + h - 1, 7, s, '#6e2a18', 0.55) + scatterDots(x + 1, x + w - 1, y + 1, y + h - 1, 5, s + 9, '#e08a6a', 0.6);
    let o = '';
    o += block(k, 4, 41, 24, 12, 8, 7, c) + tex(4, 41, 24, 12, 1);
    o += block(k, 29, 41, 24, 12, 8, 7, D(c, 0.05)) + tex(29, 41, 24, 12, 2);
    o += block(k, 16, 26, 25, 12, 8, 7, L(c, 0.04)) + tex(16, 26, 25, 12, 3);
    o += ln('M17 27.6L40 27.6', '#f0a888', 0.9, 'opacity="0.6"') + ln('M5 42.6L27 42.6', '#f0a888', 0.9, 'opacity="0.6"');
    o += k.gloss(26, 22, 8, 1.6, 0.4, -18);
    o += pth('M41 36l3 -2l1 3z', D(c, 0.4));
    return o;
  }, [33, 54.5, 26, 4.5]),

  // ---------------- ingredients ----------------
  item_milk: icon((k) => {
    const b = '#cfa040';
    let o = '';
    const pot = 'M24 27C10 31 10.5 56 32 56C53.5 56 54 31 40 27L39.5 23L24.5 23Z';
    o += pth(pot, k.lg([[0, '#fff0b0'], [0.22, '#f0cc6a'], [0.55, b], [0.85, '#7d5818'], [1, '#a5782a']], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#5e420e', 1.3);
    o += ln('M14 42Q32 47 50 42', '#8a6418', 0.9, 'opacity="0.7"') + ln('M14.3 43.2Q32 48.2 49.7 43.2', '#ffe49a', 0.7, 'opacity="0.7"');
    o += ln('M20 33Q16 42 20 50', '#ffffff', 2.4, 'opacity="0.55"');
    o += ell(32, 22, 13, 4, k.lg([[0, '#ffe8a0'], [1, '#9a7020']]), '#5e420e', 1.2);
    // milk
    o += pth('M20.5 22C20.5 13.5 43.5 13.5 43.5 22C41 24.5 23 24.5 20.5 22Z', k.rg([[0, '#ffffff'], [0.7, '#f7f1e4'], [1, '#d8cdb8']], { cx: 0.4, cy: 0.3, r: 0.8 }), '#b8ab94', 0.9);
    o += pth('M38 23Q39.5 23.5 39.5 27Q40.5 31 39 32.5Q37.4 31 38 27Z', '#fbf7ee', '#c8bba4', 0.7);
    o += ell(28, 17.5, 5, 1.6, '#ffffff', null, 0, 'opacity="0.9"') + cir(37, 19, 1.3, 'none', '#d8cdb8', 0.5) + cir(25, 20.5, 0.9, 'none', '#d8cdb8', 0.5);
    o += spark(18, 31, 2.6, 0.9);
    return o;
  }),

  item_tea_leaves: icon((k) => {
    let o = '';
    // dried tea heap
    o += pth('M30 55C31 44 39 38 46 38C53 38 60 46 60 55Z', k.rg([[0, '#7a4a28'], [0.6, '#4a2c18'], [1, '#2a180c']], { cx: 0.4, cy: 0.3, r: 0.8 }), '#24140a', 1);
    const R = rng(31);
    for (let i = 0; i < 26; i++) {
      const x = 33 + R() * 25, y = 41 + R() * 13;
      if (Math.hypot((x - 46) / 14, (y - 55) / 16) > 1) continue;
      o += ell(x, y, 1.4, 0.6, R() > 0.5 ? '#8a5530' : '#1e1008', null, 0, `transform="rotate(${f(R() * 180)} ${f(x)} ${f(y)})"`);
    }
    o += k.gloss(42, 42, 4, 1.4, 0.35, -20);
    // sprig
    const c = '#3f8a34';
    o += ln('M14 56Q22 38 37 10', '#5a6a28', 2.2) + ln('M14 56Q22 38 37 10', '#8aa048', 1, 'transform="translate(-0.5 0)"');
    o += leaf(k, 17, 47, 20, 6.5, 200, c);
    o += leaf(k, 22, 37, 22, 7, -20, D(c, 0.05));
    o += leaf(k, 25, 30, 20, 6.5, 205, c);
    o += leaf(k, 31, 20, 16, 5, -35, L(c, 0.15));
    o += leaf(k, 33, 17, 13, 4.2, 230, L(c, 0.3));
    o += pth('M37 10C38.5 5 41 4 41 4C41 8 40 10 37 12Z', k.lg([[0, '#c8e88a'], [1, '#6aa840']]), '#3f6a22', 0.8);
    o += spark(48, 22, 2.2, 0.7);
    return o;
  }, [37, 56, 24, 4]),

  item_rice: icon((k) => {
    const c = '#c4a066';
    let o = '';
    const body = 'M13 30C9 44 11 56 32 57C53 56 55 44 51 30Z';
    o += pth(body, k.lg([[0, '#e2c48a'], [0.55, c], [1, '#7e6030']], { x1: 0, y1: 0, x2: 1, y2: 0.3 }), '#5a4220', 1.3);
    o += weave(k, pth(body, '#000'), c, 8, 26, 48, 32, 2.2, 0.35);
    o += ln('M20 36Q18 46 22 53M44 36Q47 46 42 53', '#7a5a2a', 0.9, 'opacity="0.55"');
    // rim back
    o += ell(32, 29, 20, 6.5, '#6e5226', '#4a3418', 1);
    // rice heap
    o += pth('M14 29.5C16 17 26 14 32 14C38 14 48 17 50 29.5Z', k.rg([[0, '#ffffff'], [0.7, '#efe9da'], [1, '#c9bfa8']], { cx: 0.42, cy: 0.3, r: 0.8 }), '#a89c84', 0.9);
    const R = rng(77);
    for (let i = 0; i < 46; i++) {
      const x = 16 + R() * 32, y = 15 + R() * 15;
      const top = 29.5 - 15 * Math.sqrt(Math.max(0, 1 - ((x - 32) / 17) ** 2));
      if (y < top + 1) continue;
      o += ell(x, y, 1.5, 0.75, R() > 0.3 ? '#fbf8f0' : '#e2d8c2', '#b0a48a', 0.35, `transform="rotate(${f(R() * 180)} ${f(x)} ${f(y)})"`);
    }
    o += k.gloss(27, 19, 6, 2.4, 0.8, -15);
    // rim front (rolled burlap)
    o += ln('M12 29.5Q32 41 52 29.5', '#5a4220', 6) + ln('M12 29.5Q32 41 52 29.5', k.lg([[0, '#ecd4a0'], [1, '#a88450']]), 4.2) + ln('M12 29.5Q32 41 52 29.5', '#8a6a3a', 4.2, 'stroke-dasharray="0.7 1.6" opacity="0.6"');
    // spilled grains
    o += ell(54, 55, 1.5, 0.75, '#fbf8f0', '#b0a48a', 0.4, 'transform="rotate(30 54 55)"') + ell(57.5, 53.5, 1.5, 0.75, '#fbf8f0', '#b0a48a', 0.4, 'transform="rotate(-20 57.5 53.5)"') + ell(52, 58, 1.5, 0.75, '#fbf8f0', '#b0a48a', 0.4);
    return o;
  }),

  item_flour: icon((k) => {
    let o = '';
    // flour spill
    o += pth('M6 56C8 50 14 48 19 50C23 51 25 54 26 56Z', k.rg([[0, '#ffffff'], [1, '#e4dccb']], { cy: 0.3 }), '#c2b8a2', 0.8);
    const body = 'M17 31C8 43 12 57 32 57C52 57 56 43 47 31C43 28 40 27.5 37.5 27L26.5 27C24 27.5 21 28 17 31Z';
    o += pth(body, k.lg([[0, '#ffffff'], [0.5, '#f1ece0'], [1, '#bdb29a']], { x1: 0, y1: 0, x2: 1, y2: 0.4 }), '#8a7e66', 1.3);
    o += ln('M27 28Q22 40 21 54M37 28Q42 40 44 54M31 28L30 44', '#a89c80', 0.8, 'opacity="0.6"');
    // stamped wheat ear
    o += g(ln('M32 52L32 38', '#4a6aa8', 1.2) + [40, 43.5, 47].map((y) => ell(30, y, 1.6, 2.6, '#4a6aa8', null, 0, `transform="rotate(-25 30 ${y})"`) + ell(34, y, 1.6, 2.6, '#4a6aa8', null, 0, `transform="rotate(25 34 ${y})"`)).join('') + ell(32, 37, 1.4, 2.4, '#4a6aa8'), 'opacity="0.75"');
    // ruffled top + tie
    o += pth('M27 26L21.5 14Q25 16 27 11.5Q30 15.5 32.5 10.5Q35 15 37.5 11.5Q39 15.5 43 14L37 26Z', k.lg([[0, '#ffffff'], [1, '#d6cdb8']]), '#8a7e66', 1);
    o += ln('M27 13L29 24M33 12L32.5 24M38 13L35.5 24', '#b0a48a', 0.7, 'opacity="0.7"');
    o += ell(32, 26.2, 7.5, 2.4, '#8a5a2a', '#4e3214', 1);
    o += ln('M37 27Q43 30 41 35M37 27Q39 32 35 34', '#7a4e22', 1.4);
    o += k.gloss(23, 38, 4, 8, 0.6, 15);
    o += scatterDots(4, 28, 46, 54, 9, 3, '#ffffff', 0.8);
    return o;
  }),

  item_gur: icon((k) => {
    const c = '#b8701e';
    let o = '';
    o += pth('M2 52C12 42 50 41 62 50C50 58 14 60 2 52Z', k.lg([[0, '#7fbf50'], [1, '#2f6e2a']]), '#1f4a1c', 1);
    o += ln('M4 52Q32 47 60 50', '#c8e89a', 0.9, 'opacity="0.8"');
    for (let i = 0; i < 7; i++) o += ln(`M${8 + i * 7} 51l3 -4M${8 + i * 7} 51l3 4`, '#2f6e2a', 0.6, 'opacity="0.6"');
    const tex = (x, y, w, h, s) => scatterDots(x + 1, x + w - 1, y + 1, y + h - 1, 8, s, '#ffe09a', 0.75) + scatterDots(x + 1, x + w - 1, y + 1, y + h - 1, 6, s + 5, '#5a2c0a', 0.45);
    const gb = (x, y, w, h, s, cc) => block(k, x, y, w, h, 7, 6, cc, { a: 0.4, topFill: k.lg([[0, '#ffd27a'], [1, '#d8902e']], { x1: 0, y1: 0, x2: 1, y2: 1 }), frontFill: k.lg([[0, '#d88a2a'], [0.5, cc], [1, '#6a3408']]) }) + tex(x, y, w, h, s) + ln(`M${x + 1.5} ${y + 1.6}L${x + w - 2} ${y + 1.6}`, '#ffe6a6', 0.9, 'opacity="0.7"');
    o += gb(7, 37, 20, 13, 3, c) + gb(30, 39, 19, 12, 4, D(c, 0.05)) + gb(17, 24, 20, 13, 5, L(c, 0.04));
    o += k.gloss(25, 21, 7, 1.6, 0.8, -18) + k.gloss(13, 34, 5, 1.2, 0.6, -18) + k.gloss(37, 36, 5, 1.2, 0.6, -18);
    o += pth('M50 50l4 -3l4 1l-1 4z', k.lg([[0, '#f0b050'], [1, '#7a3e0e']]), '#4a2408', 0.8);
    o += spark(19, 26, 2.2, 0.9) + spark(44, 33, 1.6, 0.8);
    return o;
  }, [32, 56, 28, 4]),


  // ---------------- foods ----------------
  item_cha: icon((k) => {
    const c = '#c4623a';
    let o = steam(k, 32, 19, 1);
    o += pth('M16 24L22.5 51.5Q32 55 41.5 51.5L48 24Z', k.lg([[0, '#e89a6c'], [0.3, '#d07648'], [0.7, c], [1, '#7e341a']], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#5e2410', 1.3);
    for (const y of [31, 38, 45]) o += ln(`M${f(16 + (y - 24) * 0.236 + 0.6)} ${y}Q32 ${y + 2.5} ${f(48 - (y - 24) * 0.236 - 0.6)} ${y}`, '#8a3a1c', 0.7, 'opacity="0.5"');
    o += scatterDots(19, 45, 27, 51, 18, 11, '#f2b08a', 0.55) + scatterDots(19, 45, 27, 51, 10, 12, '#6e2a12', 0.45);
    o += ln('M20 28Q21 40 24 49', '#ffd2b0', 1.6, 'opacity="0.5"');
    o += ell(32, 24, 16, 5, '#e08a5c', '#5e2410', 1.2);
    o += ell(32, 24.6, 13.5, 3.8, k.rg([[0, '#f0c896'], [0.6, '#c98e56'], [1, '#9a6234']], { cx: 0.4, cy: 0.35, r: 0.7 }));
    o += ell(28, 23.6, 5, 1.1, '#fff4e0', null, 0, 'opacity="0.7"');
    return o;
  }),

  item_muri: icon((k) => {
    const b = '#c99a3a';
    let o = ell(32, 36, 24, 7, '#5a3a12');
    o += pth('M9 36.5C11 20 23 13 32 13C41 13 53 20 55 36.5Z', k.rg([[0, '#fbf0d0'], [0.6, '#e6cf98'], [1, '#c4a466']], { cx: 0.4, cy: 0.3, r: 0.8 }), '#a8884e', 0.9);
    const R = rng(9), gr = [];
    for (let i = 0; i < 120 && gr.length < 70; i++) {
      const x = 10 + R() * 44, y = 13 + R() * 25;
      const top = 36.5 - 23 * Math.sqrt(Math.max(0, 1 - ((x - 32) / 22.5) ** 2));
      if (y < top + 1.4 || y > 40) continue;
      gr.push([x, y, R(), R()]);
    }
    gr.sort((a, b2) => a[1] - b2[1]);
    for (const [x, y, t, a] of gr) o += ell(x, y, 2.1, 1.3, t > 0.6 ? '#fff8e4' : t > 0.25 ? '#f0dcac' : '#d8b878', '#a07c44', 0.4, `transform="rotate(${f(a * 180)} ${f(x)} ${f(y)})"`);
    o += k.gloss(25, 20, 7, 3, 0.6, -25);
    o += pth('M8 36A24 7 0 0 0 56 36Q54.5 56 32 56Q9.5 56 8 36Z', k.lg([[0, '#ffe6a0'], [0.3, '#e8bc58'], [0.6, b], [1, '#7a5418']], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#5a3c0e', 1.3);
    o += ln('M8.6 37A23.5 6.5 0 0 0 55.4 37', '#fff2c0', 1.1, 'opacity="0.8"');
    o += ln('M14 44Q20 52 28 54', '#ffffff', 2, 'opacity="0.45"');
    o += spark(48, 48, 2.4, 0.85);
    return o;
  }),

  item_shingara: icon((k) => {
    const sh = (x, y, seed) => {
      const A = [x, y - 25], Rb = [x + 12, y + 3];
      const right = `C${x + 8} ${y - 8} ${x + 3} ${y - 17} ${A[0]} ${A[1]}`;
      let o = pth(`M${A[0]} ${A[1]}C${x + 7} ${y - 19} ${x + 15} ${y - 10} ${x + 18} ${y - 3}Q${x + 17} ${y + 2} ${Rb[0]} ${Rb[1]}${right}Z`, k.lg([[0, '#c88430'], [1, '#7a4210']], { x1: 0, y1: 0, x2: 1, y2: 1 }), '#5a2e0a', 1.1);
      o += pth(`M${A[0]} ${A[1]}C${x - 6} ${y - 16} ${x - 15} ${y - 8} ${x - 15} ${y}Q${x - 2} ${y + 6} ${Rb[0]} ${Rb[1]}${right}Z`, k.rg([[0, '#ffe29a'], [0.45, '#e8a844'], [1, '#a05a18']], { cx: 0.35, cy: 0.4, r: 0.75 }), '#5a2e0a', 1.2);
      // crimped seam
      for (let i = 1; i < 8; i++) {
        const t = i / 8, u = 1 - t;
        const px = u ** 3 * Rb[0] + 3 * u * u * t * (x + 8) + 3 * u * t * t * (x + 3) + t ** 3 * A[0];
        const py = u ** 3 * Rb[1] + 3 * u * u * t * (y - 8) + 3 * u * t * t * (y - 17) + t ** 3 * A[1];
        o += ln(`M${f(px - 1.8)} ${f(py - 0.4)}l3.4 1.1`, '#8a4a14', 1.1, 'opacity="0.8"') + ln(`M${f(px - 1.8)} ${f(py - 1.2)}l3 0.9`, '#ffd890', 0.6, 'opacity="0.7"');
      }
      const R = rng(seed);
      for (let i = 0; i < 10; i++) o += cir(x - 9 + R() * 16, y - 12 + R() * 14, 0.6 + R() * 0.7, R() > 0.45 ? '#fff0b8' : '#b06a24', null, 0, 'opacity="0.8"');
      o += k.gloss(x - 5, y - 11, 3, 6.5, 0.6, 25);
      return o;
    };
    return sh(21, 45, 3) + sh(40, 53, 7) + spark(51, 20, 2.5, 0.8);
  }, [32, 55, 26, 5]),

  item_jilapi: icon((k) => {
    const j = (cx, cy, r, a0, seed) => {
      const d = spiral(0, 0, 1.8, r, 2.3, a0);
      return g(
        ln(d, '#8e3606', 6.8) + ln(d, k.lg([[0, '#ffc23a'], [0.5, '#f58a1c'], [1, '#d4560c']], { x1: 0, y1: 0, x2: 1, y2: 1 }), 4.8) +
          ln(d, '#fff0b0', 1.2, 'opacity="0.75" transform="translate(-0.7 -0.9)"') + ln(d, '#9a3a06', 0.7, 'opacity="0.5" transform="translate(0.9 1.3)"'),
        `transform="translate(${cx} ${cy}) scale(1 0.82)"`
      );
    };
    let o = ell(32, 46, 27, 8, k.lg([[0, '#f6efe0'], [1, '#c8bca4']]), '#8a7e66', 1);
    o += ell(32, 45, 22, 5.5, '#e8decb', null);
    o += j(23, 30, 14, 0.5) + j(40, 38, 15, 2.2);
    o += spark(18, 22, 2.6) + spark(46, 30, 2.2, 0.9) + spark(33, 44, 1.6, 0.8);
    return o;
  }, [32, 54, 27, 4]),

  item_mishti_doi: icon((k) => {
    const c = '#b85a34';
    let o = '';
    o += pth('M10 30C6 45 15 56.5 32 56.5C49 56.5 58 45 54 30Z', k.lg([[0, '#e89068'], [0.3, '#cc7048'], [0.7, c], [1, '#6e2c14']], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#5a2410', 1.3);
    o += ln('M10 40Q32 47 54 40', '#8a3a1c', 0.8, 'opacity="0.55"') + ln('M9.5 34Q32 41 54.5 34', '#f2b090', 0.8, 'opacity="0.6"');
    o += scatterDots(12, 52, 34, 54, 16, 21, '#f2b08a', 0.5);
    o += ln('M15 36Q16 46 23 52', '#ffd2b0', 1.8, 'opacity="0.45"');
    o += ell(32, 29.5, 22.5, 7.5, k.lg([[0, '#f0a274'], [1, '#a84e2a']]), '#5a2410', 1.3);
    o += ell(32, 29.8, 19, 5.6, k.rg([[0, '#e8b072'], [0.5, '#b87434'], [1, '#7a4418']], { cx: 0.4, cy: 0.4, r: 0.7 }));
    // scoop revealing white yogurt
    o += ell(38, 30.5, 6.5, 2.4, '#fbf6ea', '#d8c8a8', 0.6) + ell(38.5, 31, 4.5, 1.4, '#ece2cc');
    // wooden spoon
    o += ln('M40 30L56 12', '#5a3a1a', 3.8) + ln('M40 30L56 12', '#c08a52', 2.4) + ell(39.5, 30.5, 3, 1.5, '#c08a52', '#5a3a1a', 0.8, 'transform="rotate(-40 39.5 30.5)"');
    o += ell(24, 27.5, 6, 1.3, '#fff0d0', null, 0, 'opacity="0.7"') + spark(20, 28, 2, 0.9);
    return o;
  }),

  // ---------------- story / special ----------------
  item_page: icon((k) => {
    const R = rng(5);
    let right = '';
    for (let i = 0; i <= 8; i++) right += `L${f(54 + (R() - 0.5) * 3.4)} ${f(17 + i * 3.5)}`;
    const page = `M8 17L52 17${right.slice(0)}L54 45L12 45Q7 45 8 41Z`;
    let o = '';
    const inner = pth(page, k.lg([[0, '#f6e6b2'], [0.6, '#e6cc88'], [1, '#c9a862']], { x1: 0, y1: 0, x2: 1, y2: 1 }), '#8a6a34', 1.2) +
      ell(42, 38, 7, 4, '#a07838', null, 0, 'opacity="0.22"') + ell(18, 22, 5, 3, '#a07838', null, 0, 'opacity="0.15"') +
      pth(page, 'none', '#b08a48', 2.4, 'opacity="0.3" transform="translate(0.4 0.4)"') +
      rct(12.5, 20, 37, 21.5, 0.5, 'none', '#a0302a', 0.7, 'opacity="0.65"') +
      cir(23, 31, 1.8, 'none', '#6a4a22', 0.8) + cir(39, 31, 1.8, 'none', '#6a4a22', 0.8) +
      scriptLines(15, 25, 33, 4, 4.6, 11, '#4a2e18', 0.85, 2) +
      pth('M8 41Q7 45 12 45L14 40Q10 41 8 41Z', '#c9a862', '#8a6a34', 0.8);
    o += g(inner, 'transform="translate(32 31) scale(1.16) rotate(-10) translate(-32 -30)"');
    o += k.gloss(22, 22, 9, 1.8, 0.5, -10);
    return o;
  }, [32, 52, 24, 4]),

  item_chronicle: icon((k) => {
    const W = '#8a4a24';
    const x = 5, w = 44, dx = 11, dy = 10;
    let o = '';
    o += block(k, x, 46, w, 6, dx, dy, D(W, 0.1));
    // pages
    o += block(k, x + 1.5, 35, w - 2, 11, dx - 1, dy - 1, '#ecd9a6', { line: '#8a6a34' });
    for (let i = 1; i < 6; i++) o += ln(`M${x + 2} ${35 + i * 1.8}L${x + w - 1} ${35 + i * 1.8}`, '#b4955a', 0.5, 'opacity="0.8"');
    o += block(k, x, 29, w, 6, dx, dy, W);
    // carved top
    o += g(rct(0.05, 0.15, 0.9, 0.7, 0, 'none', D(W, 0.45), 0.012) + rct(0.08, 0.22, 0.84, 0.56, 0, 'none', L(W, 0.35), 0.008), `transform="matrix(${w} 0 ${dx} ${-dy} ${x} 29)"`);
    for (const u of [0.2, 0.8]) { const px = x + u * w + 0.5 * dx, py = 29 - 0.5 * dy; o += ell(px, py, 3.6, 2, D(W, 0.4)) + ell(px - 0.3, py - 0.3, 2.4, 1.2, L(W, 0.3)); }
    o += scatterDots(x + 2, x + w - 2, 31, 34, 8, 3, L(W, 0.45), 0.7);
    // red cord
    const cx = 27;
    o += ln(`M${cx} 29L${cx} 52`, '#5a0c0c', 3) + ln(`M${cx} 29L${cx} 52`, '#d02a24', 1.8);
    o += ln(`M${cx} 29L${cx + dx} ${29 - dy}`, '#5a0c0c', 3) + ln(`M${cx} 29L${cx + dx} ${29 - dy}`, '#d02a24', 1.8);
    const kx = cx + dx / 2, ky = 29 - dy / 2;
    o += ell(kx - 3, ky - 1, 3, 1.8, 'none', '#5a0c0c', 2.4) + ell(kx - 3, ky - 1, 3, 1.8, 'none', '#d02a24', 1.3);
    o += ell(kx + 3, ky - 1, 3, 1.8, 'none', '#5a0c0c', 2.4) + ell(kx + 3, ky - 1, 3, 1.8, 'none', '#d02a24', 1.3);
    o += cir(kx, ky, 1.8, '#d02a24', '#5a0c0c', 0.8);
    o += ln(`M${kx} ${ky}Q${kx - 4} ${ky + 8} ${kx - 7} ${ky + 12}M${kx} ${ky}Q${kx + 1} ${ky + 8} ${kx + 3} ${ky + 13}`, '#5a0c0c', 2.2) + ln(`M${kx} ${ky}Q${kx - 4} ${ky + 8} ${kx - 7} ${ky + 12}M${kx} ${ky}Q${kx + 1} ${ky + 8} ${kx + 3} ${ky + 13}`, '#d8362c', 1.2);
    o += k.gloss(20, 22, 9, 1.8, 0.45, -24);
    return o;
  }, [33, 54, 27, 4.5]),

  item_silk_cord: icon((k) => {
    const c = '#c4202a';
    const d = spiral(0, 0, 3, 19, 3.1, 0.3);
    let o = g(ln(d, '#5a0810', 4.6) + ln(d, k.lg([[0, '#ff6a6a'], [0.5, c], [1, '#7e0c16']], { x1: 0, y1: 0, x2: 1, y2: 1 }), 3) + ln(d, '#ffd0d0', 0.8, 'opacity="0.75" transform="translate(-0.5 -0.7)"'), 'transform="translate(27 29) scale(1 0.72)"');
    // tail to tassel
    const t = 'M45 33Q52 36 49 44';
    o += ln(t, '#5a0810', 4.6) + ln(t, c, 3);
    // tassel
    o += cir(49, 45.5, 3, k.ball('#e2b33c', 0.4), '#7a5410', 0.8);
    o += pth('M46.5 47.5L43 59L55 59L51.5 47.5Z', k.lg([[0, '#e0303a'], [1, '#7e0c16']], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#5a0810', 0.9);
    for (let i = 0; i < 6; i++) o += ln(`M${f(47.5 + i * 0.4)} 49L${f(44.5 + i * 1.8)} 58.5`, '#ff8a8a', 0.5, 'opacity="0.7"');
    o += rct(46, 48, 6, 1.6, 0.5, '#e2b33c', '#7a5410', 0.5);
    o += spark(17, 17, 2.6) + k.gloss(20, 20, 7, 2.2, 0.4, -20);
    return o;
  }, [30, 55, 25, 4.5]),

  item_study_key: icon((k) => {
    const c = '#5a626c';
    const st = (d, w) => ln(d, '#22262b', w + 1.8) + ln(d, k.lg([[0, '#a8b2bc'], [0.5, c], [1, '#353b42']], { x1: 0, y1: 0, x2: 1, y2: 1 }), w) + ln(d, '#d8e0e8', 0.7, 'opacity="0.6" transform="translate(-0.4 -0.5)"');
    let inner;
    const bx = 15, by = 32;
    // ornate quatrefoil bow
    let bow = '';
    for (const [ox, oy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) bow += `M${bx + ox + 4.2} ${by + oy}a4.2 4.2 0 1 0 -8.4 0a4.2 4.2 0 1 0 8.4 0`;
    inner = st(bow, 2.2) + st(`M${bx + 2.5} ${by}a2.5 2.5 0 1 0 -5 0a2.5 2.5 0 1 0 5 0`, 1.6);
    inner += st(`M${bx + 10} ${by}L${bx + 45} ${by}`, 3.6);
    inner += st(`M${bx + 12} ${by - 3.4}L${bx + 12} ${by + 3.4}M${bx + 15} ${by - 2.6}L${bx + 15} ${by + 2.6}`, 1.6);
    inner += pth(`M${bx + 36} ${by + 1}L${bx + 46} ${by + 1}L${bx + 46} ${by + 12}L${bx + 43} ${by + 12}L${bx + 43} ${by + 8}L${bx + 40.5} ${by + 8}L${bx + 40.5} ${by + 11}L${bx + 38} ${by + 11}L${bx + 38} ${by + 5}L${bx + 36} ${by + 5}Z`, k.lg([[0, '#8a949e'], [1, '#353b42']]), '#22262b', 1.1);
    inner += cir(bx + 45.5, by, 2.2, k.ball(c, 0.4), '#22262b', 0.9);
    inner += ell(bx + 26, by + 1, 3, 1.4, '#8a4a22', null, 0, 'opacity="0.5"') + ell(bx + 41, by + 6, 1.6, 1.4, '#9a5426', null, 0, 'opacity="0.5"') + ell(bx - 5, by + 4, 2, 1.4, '#8a4a22', null, 0, 'opacity="0.4"');
    return g(inner, 'transform="rotate(-38 33 33) translate(1 1)"') + spark(13, 13, 2.6, 0.9) + spark(46, 21, 1.8, 0.7);
  }, [32, 55, 23, 4]),

  item_brass_key: icon((k) => {
    const c = '#d4a640';
    const st = (d, w) => ln(d, '#6a4c10', w + 1.8) + ln(d, k.lg([[0, '#fff0a8'], [0.5, c], [1, '#8a6418']], { x1: 0, y1: 0, x2: 1, y2: 1 }), w) + ln(d, '#fff8d8', 0.7, 'opacity="0.7" transform="translate(-0.4 -0.5)"');
    let o = st('M35 21a12 12 0 1 0 -24 0a12 12 0 1 0 24 0', 2.4);
    let key = st('M5.5 0a5.5 5.5 0 1 0 -11 0a5.5 5.5 0 1 0 11 0', 2.8) + st('M0 6L0 30', 3.4);
    key += pth('M1 21L8 21L8 24L5 24L5 27L8 27L8 30L1 30Z', k.lg([[0, '#f0cc6a'], [1, '#8a6418']]), '#6a4c10', 1);
    key += cir(0, 0, 1.4, '#fff3c0', null, 0, 'opacity="0.6"');
    o += g(key, 'transform="translate(36 28) rotate(-28)"');
    o += spark(16, 10, 2.6) + spark(50, 50, 1.8, 0.7);
    return o;
  }, [34, 56, 20, 4]),

  item_covers: icon((k) => {
    const board = (cx, cy, rot, W, accent) => {
      let o = rct(-27, -6, 54, 15, 3, D(W, 0.45), ol(W), 1);
      o += rct(-27, -9, 54, 15, 3, k.lg([[0, L(W, 0.3)], [0.5, W], [1, D(W, 0.25)]]), ol(W), 1.2);
      o += rct(-24.5, -6.8, 49, 10.6, 1.5, 'none', D(W, 0.45), 1.2) + rct(-24, -6.2, 49, 10.6, 1.5, 'none', L(W, 0.35), 0.6, 'opacity="0.8"');
      o += cir(0, -1.5, 4.6, accent, '#e2b33c', 1.1);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; o += cir(Math.cos(a) * 2.6, -1.5 + Math.sin(a) * 2.6, 0.8, '#ffd870'); }
      for (const sx of [-1, 1]) o += pth(`M${sx * 14} -5L${sx * 18} -1.5L${sx * 14} 2L${sx * 10} -1.5Z`, accent, '#e2b33c', 0.8) + ln(`M${sx * 20} -4q${sx * 2} 2.5 0 5`, '#e2b33c', 0.8);
      o += ln('M-24 -7.8L22 -7.8', '#ffffff', 0.8, 'opacity="0.45"');
      return g(o, `transform="translate(${cx} ${cy}) rotate(${rot})"`);
    };
    return board(31, 24, -12, '#9a5a2c', '#3f6b4f') + board(33, 42, 6, '#8a4422', '#b3261e') + k.gloss(24, 36, 10, 1.8, 0.4, 6);
  }, [32, 54, 26, 4.5]),

  // ---------------- Mughal coins ----------------
  item_coin_dam: icon((k) => {
    const c = '#b86a3c';
    const shape = (dy) => blob(32, 30 + dy, 21, 20, 14, 8, 0.05);
    return coin(k, { c, shape, th: 5, ring: false, worn: 4, seed: 5,
      emblem: (col) => cir(32, 30, 12.5, 'none', col, 1.4) + scriptEmblem(32, 30, 18, 2, 7, 41, 1.6, 2.6)(col) + [0, 1, 2, 3, 4, 5].map((i) => cir(32 + Math.cos((i / 6) * TAU + 0.3) * 16.5, 30 + Math.sin((i / 6) * TAU + 0.3) * 16.5, 1.1, col)).join('') });
  }),

  item_coin_rupee: icon((k) => coin(k, { c: '#c2c8ce', th: 3.5, beads: 0,
    emblem: (col) => cir(32, 29, 13.5, 'none', col, 1) + scriptEmblem(32, 29, 22, 3, 6.2, 17, 1.3, 2.4)(col) })),

  item_coin_mohur: icon((k) => {
    const c = '#e9b22c';
    return coin(k, { c, th: 4, beads: 30,
      emblem: (col) => {
        let s = '';
        for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; s += cir(32 + Math.cos(a) * 15, 29 + Math.sin(a) * 15, 1.8, 'none', col, 1); }
        s += pth(roundPoly([[32, 18], [43, 29], [32, 40], [21, 29]], 3), 'none', col, 1.4);
        return s + scriptEmblem(32, 29, 13, 2, 5, 23, 1.2, 2)(col);
      } });
  }),

  item_coin_zodiac: icon((k) => coin(k, { c: '#e6ad2a', th: 4, beads: 26, emblem: LION })),

  item_coin_tanka: icon((k) => {
    const c = '#b9bdc2';
    const pts = [[12, 10], [52, 11], [53, 49], [11, 48]];
    const shape = (dy) => roundPoly(pts.map(([x, y]) => [x, y + dy]), 5);
    return coin(k, { cx: 32, cy: 29.5, r: 21, c, th: 4, shape, ring: true, worn: 7, seed: 9,
      emblem: (col) => scriptEmblem(32, 29.5, 26, 4, 6.4, 61, 1.3, 2.3)(col) });
  }),

  // ---------------- muslin swatches ----------------
  item_muslin_abrawan: icon((k) => {
    let p = '';
    for (let i = 0; i < 6; i++) p += `<path d="M0 ${f(0.1 + i * 0.16)}C0.25 ${f(0.03 + i * 0.16)} 0.5 ${f(0.19 + i * 0.16)} 1 ${f(0.09 + i * 0.16)}" fill="none" stroke="#6aa8cc" stroke-width="0.022" opacity="0.85"/>`;
    const waves = [0, 1, 2, 3, 4].map((i) => ln(`M4 ${34 + i * 4.5}q4 -2 8 0t8 0t8 0`, '#6aa8cc', 0.8, 'opacity="0.8"')).join('');
    return muslin(k, { c: '#eef5f8', op: 0.62, pattern: p, drape: waves, line: '#8ab4cc' }) + spark(52, 15, 2.6, 0.95) + spark(14, 24, 1.8, 0.8);
  }, [30, 55, 25, 4]),

  item_muslin_shabnam: icon((k) => {
    const R = rng(13);
    let p = '';
    for (let i = 0; i < 46; i++) p += `<ellipse cx="${f(0.03 + R() * 0.94)}" cy="${f(0.05 + R() * 0.9)}" rx="0.016" ry="0.028" fill="#8ab0c8"/>`;
    const drape = scatterDots(6, 30, 31, 55, 16, 4, '#8ab0c8', 0.9);
    let o = muslin(k, { c: '#e8eff3', pattern: p, drape, edge: scatterDots(10, 46, 32, 44, 16, 9, '#a8c4d4', 0.9) });
    for (const [x, y, r] of [[40, 23, 1.6], [24, 21, 1.2], [52, 30, 1.3], [12, 44, 1.2]]) o += cir(x, y, r, k.rg([[0, '#ffffff'], [1, '#9cc0d4']], { cx: 0.35, cy: 0.3 }), '#7aa0b8', 0.4) + cir(x - r * 0.3, y - r * 0.35, r * 0.3, '#ffffff');
    return o + spark(49, 14, 2.4) + spark(16, 22, 1.8, 0.8);
  }, [30, 55, 25, 4]),

  item_muslin_malmal: icon((k) => muslin(k, { c: '#f2e2bc', pattern: '<rect x="0" y="0.08" width="1" height="0.04" fill="#c8ac70"/><rect x="0" y="0.88" width="1" height="0.04" fill="#c8ac70"/>', drape: ln('M4 52.5Q15 50 27 52.5', '#c8ac70', 1) }) + spark(50, 15, 2, 0.8), [30, 55, 25, 4]),

  item_muslin_jamdani: icon((k) => {
    let p = '';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const u = 0.2 + i * 0.3 + j * 0.1, v = 0.33 + j * 0.34;
      p += `<g transform="translate(${f(u)} ${f(v)}) scale(0.075 0.11)">` + [0, 1, 2, 3].map((q) => `<ellipse cx="${f(Math.cos((q * Math.PI) / 2) * 0.9)}" cy="${f(Math.sin((q * Math.PI) / 2) * 0.9)}" rx="0.65" ry="0.65" fill="#6a7078"/>`).join('') + '<circle r="0.5" fill="#ffffff"/></g>';
    }
    p += '<rect x="0" y="0.06" width="1" height="0.07" fill="#7a8088"/><rect x="0" y="0.87" width="1" height="0.07" fill="#7a8088"/>';
    const flower = (x, y) => [0, 1, 2, 3].map((q) => cir(x + Math.cos((q * Math.PI) / 2) * 1.6, y + Math.sin((q * Math.PI) / 2) * 1.6, 1.2, '#6a7078')).join('') + cir(x, y, 0.8, '#ffffff');
    const drape = flower(12, 41) + flower(9, 49) + flower(19, 50) + ln('M4 53Q15 50.5 27 53', '#7a8088', 1.6);
    const edge = [0, 1, 2, 3, 4, 5, 6].map((i) => pth(`M${13 + i * 5} 40.5l1.6 -1.6l1.6 1.6l-1.6 1.6z`, '#7a8088')).join('');
    return muslin(k, { c: '#eceeee', pattern: p, drape, edge }) + spark(51, 15, 2);
  }, [30, 55, 25, 4]),

  item_muslin_tanzeb: icon((k) => {
    let p = '';
    for (const [u, v] of [[0.22, 0.38], [0.55, 0.62], [0.82, 0.32], [0.48, 0.26]]) {
      p += `<g transform="translate(${u} ${v}) scale(0.085 0.12)">` + [0, 1, 2, 3, 4].map((q) => { const a = (q / 5) * TAU; return `<ellipse cx="${f(Math.cos(a) * 0.8)}" cy="${f(Math.sin(a) * 0.8)}" rx="0.62" ry="0.62" fill="#e0a82a"/>`; }).join('') + '<circle r="0.4" fill="#fff4b0"/></g>';
    }
    p += '<rect x="0" y="0.07" width="1" height="0.05" fill="#d49a22"/><rect x="0" y="0.88" width="1" height="0.05" fill="#d49a22"/>';
    const fl = (x, y) => [0, 1, 2, 3, 4].map((q) => { const a = (q / 5) * TAU; return cir(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, 1.2, '#e0a82a'); }).join('') + cir(x, y, 0.7, '#fff4b0');
    const drape = fl(12, 42) + fl(17, 50) + ln('M4 53Q15 50.5 27 53', '#d49a22', 1.6);
    const edge = ln('M10 45.5L46 45.5', '#d49a22', 1.3) + spark(44, 16, 2.8, 0.95, '#fff4c0') + spark(21, 22, 2, 0.9, '#fff4c0') + spark(12, 47, 1.8, 0.9, '#fff4c0');
    return muslin(k, { c: '#f4eedc', pattern: p, drape, edge });
  }, [30, 55, 25, 4]),


  // ---------------- sorting puzzle pieces ----------------
  item_spool: icon((k) => {
    const W = '#b98457', th = '#3a62b0';
    const flange = (cy) => rct(13, cy - 1, 38, 4.5, 0, k.lg([[0, L(W, 0.2)], [0.5, W], [1, D(W, 0.45)]], { x1: 0, y1: 0, x2: 1, y2: 0 })) + ell(32, cy + 3.5, 19, 5.5, D(W, 0.35), ol(W), 1.1) + rct(13, cy - 1, 38, 4.5, 0, k.lg([[0, L(W, 0.2)], [0.5, W], [1, D(W, 0.45)]], { x1: 0, y1: 0, x2: 1, y2: 0 })) + ell(32, cy - 1, 19, 5.5, k.lg([[0, L(W, 0.35)], [1, W]]), ol(W), 1.1);
    let o = flange(49);
    o += rct(17, 17, 30, 32, 0, k.lg([[0, L(th, 0.35)], [0.3, L(th, 0.1)], [0.7, th], [1, D(th, 0.45)]], { x1: 0, y1: 0, x2: 1, y2: 0 }), D(th, 0.5), 1);
    for (let y = 19; y < 48; y += 2.2) o += ln(`M17.5 ${f(y)}Q32 ${f(y + 2)} 46.5 ${f(y)}`, D(th, 0.35), 0.6, 'opacity="0.7"');
    o += ln('M20 19L20 47', '#ffffff', 2, 'opacity="0.35"');
    o += ln('M46.5 36Q55 42 52 52Q51 56 56 57', th, 1.6) + ln('M46.5 36Q55 42 52 52Q51 56 56 57', '#ffffff', 0.5, 'opacity="0.4"');
    o += flange(15);
    o += ell(32, 13.8, 3.6, 1.2, '#4a2e16') + k.gloss(24, 12, 7, 1.6, 0.6, -6);
    return o;
  }, [32, 56, 21, 4]),

  item_shuttle: icon((k) => {
    const W = '#c48a50';
    const lens = (dy) => `M5 ${33 + dy}C17 ${22 + dy} 47 ${22 + dy} 59 ${33 + dy}C47 ${42 + dy} 17 ${42 + dy} 5 ${33 + dy}Z`;
    let inner = pth(lens(4), D(W, 0.4), ol(W), 1.2);
    inner += pth(lens(0), k.lg([[0, L(W, 0.35)], [0.5, W], [1, D(W, 0.2)]]), ol(W), 1.2);
    inner += ln('M12 31Q32 24 52 31', L(W, 0.5), 1, 'opacity="0.7"') + ln('M14 35Q32 39 50 35', D(W, 0.3), 0.6, 'opacity="0.6"');
    // metal tips
    inner += pth('M5 33C7 31 9 30.4 11 30.2L11 35.8C9 35.6 7 35 5 33Z', k.lg([[0, '#eef2f4'], [1, '#7a848c']]), '#4a525a', 0.8);
    inner += pth('M59 33C57 31 55 30.4 53 30.2L53 35.8C55 35.6 57 35 59 33Z', k.lg([[0, '#eef2f4'], [1, '#7a848c']]), '#4a525a', 0.8);
    // cavity and bobbin
    inner += rct(20, 28.5, 24, 9, 4, '#3e2410', D(W, 0.6), 0.8);
    inner += rct(21.5, 29.5, 21, 7, 3, k.lg([[0, '#ff9a6a'], [0.5, '#d8432b'], [1, '#7a1a0e']]), '#5a1408', 0.7);
    for (let x = 24; x < 41; x += 2) inner += ln(`M${x} 29.8l0.6 6.4`, '#7a1a0e', 0.5, 'opacity="0.6"');
    inner += rct(19.5, 31.5, 25, 3, 1.5, 'none', '#8a5a30', 0.6) + ln('M23 30.5L40 30.5', '#ffd0b8', 0.7, 'opacity="0.7"');
    let o = g(inner, 'transform="translate(32 33) rotate(-24) scale(1.12) translate(-32 -33)"');
    o += ln('M44 37Q50 46 58 48', '#d8432b', 1.2);
    o += k.gloss(24, 26, 10, 2, 0.5, -16);
    return o;
  }, [32, 50, 26, 4.5]),

  item_cloth_fold: icon((k) => {
    const c = '#c0392b', y0 = '#f2bc34';
    let p = `<rect x="0" y="0.07" width="1" height="0.1" fill="${y0}"/><rect x="0" y="0.83" width="1" height="0.1" fill="${y0}"/><rect x="0" y="0.2" width="1" height="0.03" fill="#2f3e75"/><rect x="0" y="0.77" width="1" height="0.03" fill="#2f3e75"/>`;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) p += `<path d="M${f(0.12 + i * 0.19)} ${f(0.35 + j * 0.2)}l0.045 0.09l-0.045 0.09l-0.045 -0.09z" fill="#fbf0d8"/>`;
    const drape = ln('M5 53Q16 50 26 53', y0, 2.4) + ln('M5 50.5Q16 47.5 26 50.5', '#2f3e75', 0.9) + [10, 14, 18].map((x) => pth(`M${x} 42l1.2 1.8l-1.2 1.8l-1.2 -1.8z`, '#fbf0d8')).join('');
    const edge = [0, 1, 2].map((i) => ln(`M10 ${f(33.3 + i * 4.6)}L47 ${f(33.3 + i * 4.6)}`, y0, 1.1, 'opacity="0.9"')).join('');
    return g(muslin(k, { c, pattern: p, drape, edge }), 'transform="translate(5 6) scale(0.86)"');
  }, [32, 54, 22, 4]),

  item_bin_basket: icon((k) => {
    const c = '#c9a45a';
    let o = '';
    o += ell(32, 24, 24, 9, k.lg([[0, '#4a3214'], [1, '#8a6a34']]));
    o += g([0, 1, 2, 3, 4, 5].map((i) => ln(`M${10 + i * 8.8} 18Q${12 + i * 8} 26 ${12 + i * 8.2} 31`, '#a8843c', 1.2)).join(''), 'opacity="0.35"');
    // body cells
    const P2 = (u, v) => { const th2 = u * Math.PI, rx = 24 - v * 7, ry = 9 - v * 2.5, cy = 24 + v * 29; return [32 + Math.cos(th2) * rx, cy + Math.sin(th2) * ry]; };
    const rows = 5, cols = 12;
    o += pth('M8 24L15 53A17 6.5 0 0 0 49 53L56 24A24 9 0 0 1 8 24Z', '#9a7638', '#5a4018', 1.3);
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const u0 = j / cols, u1 = (j + 1) / cols, v0 = i / rows, v1 = (i + 1) / rows;
      const shadeAmt = (Math.cos(((u0 + u1) / 2) * Math.PI) * 0.18) - v0 * 0.12;
      const base = (i + j) % 2 ? L(c, 0.08) : D(c, 0.12);
      const col = shadeAmt > 0 ? L(base, shadeAmt) : D(base, -shadeAmt);
      o += pth(poly([P2(u0, v0 + 0.03), P2(u1, v0 + 0.03), P2(u1, v1 - 0.03), P2(u0, v1 - 0.03)]), col, D(c, 0.45), 0.4);
    }
    o += pth('M8 24L15 53A17 6.5 0 0 0 49 53L56 24A24 9 0 0 1 8 24Z', 'none', '#5a4018', 1.3);
    o += ell(32, 24, 24, 9, 'none', '#5a4018', 5.4) + ell(32, 24, 24, 9, 'none', k.lg([[0, '#f0d494'], [1, '#b08c44']]), 3.6) + ell(32, 24, 24, 9, 'none', '#7a5a28', 3.6, 'stroke-dasharray="1 3" opacity="0.7"');
    o += k.gloss(19, 30, 4, 9, 0.4, 20);
    return o;
  }, [32, 56, 22, 4.5]),

  item_bin_box: icon((k) => {
    const W = '#a86e3c';
    const x = 6, y = 32, w = 40, h = 22, dx = 12, dy = 15;
    let o = '';
    // interior: dark floor, lit back wall and left wall
    o += pth(poly([[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]]), '#2e1a0c', ol(W), 1.1);
    o += pth(poly([[x + dx, y - dy], [x + w + dx, y - dy], [x + w + dx, y - dy + 11], [x + dx, y - dy + 11]]), k.lg([[0, D(W, 0.2)], [1, D(W, 0.55)]]));
    o += ln(`M${x + dx} ${y - dy + 5.5}L${x + w + dx} ${y - dy + 5.5}`, D(W, 0.6), 0.7);
    o += pth(poly([[x, y], [x + dx, y - dy], [x + dx, y - dy + 11], [x, y + 11]]), k.lg([[0, D(W, 0.05)], [1, D(W, 0.4)]]));
    // right outer side
    o += pth(poly([[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]]), k.lg([[0, D(W, 0.25)], [1, D(W, 0.45)]]), ol(W), 1.1);
    o += ln(`M${x + w} ${y + 7.3}l${dx} ${-dy}M${x + w} ${y + 14.6}l${dx} ${-dy}`, D(W, 0.55), 0.7);
    // front planks
    o += rct(x, y, w, h, 1, k.lg([[0, L(W, 0.15)], [1, D(W, 0.25)]]), ol(W), 1.2);
    for (const yy of [y + 7.3, y + 14.6]) o += ln(`M${x} ${yy}L${x + w} ${yy}`, D(W, 0.5), 0.8) + ln(`M${x} ${yy + 0.8}L${x + w} ${yy + 0.8}`, L(W, 0.3), 0.6, 'opacity="0.6"');
    o += ln(`M${x + 10} ${y + 3.5}q6 -1.5 12 0M${x + 22} ${y + 11}q6 1.5 12 0M${x + 5} ${y + 18}q5 -1 9 0`, D(W, 0.3), 0.6, 'opacity="0.7"');
    for (const xx of [x + 3, x + w - 3]) for (const yy of [y + 3.6, y + 11, y + 18.3]) o += cir(xx, yy, 0.9, '#4a4f56');
    // rim (plank thickness) highlights
    o += ln(`M${x + 0.5} ${y}L${x + w} ${y}L${x + w + dx - 0.5} ${y - dy + 0.5}`, L(W, 0.5), 1.6);
    o += ln(`M${x + 0.6} ${y - 0.6}L${x + dx} ${y - dy + 0.4}L${x + w + dx - 0.5} ${y - dy + 0.4}`, L(W, 0.3), 1.2);
    o += k.gloss(18, 36, 9, 1.6, 0.4);
    return o;
  }, [33, 55, 26, 4.5]),

  item_bin_shelf: icon((k) => {
    const W = '#9a6236';
    const dx = 8, dy = 7;
    let o = '';
    const post = (x, c2) => rct(x, 10, 4.5, 46, 1, k.lg([[0, L(c2, 0.2)], [1, D(c2, 0.3)]], { x1: 0, y1: 0, x2: 1, y2: 0 }), ol(W), 1);
    o += post(11 + dx, D(W, 0.35)) + post(47 + dx, D(W, 0.35)); // back posts (shifted)
    o += rct(15 + dx, 10 - dy + 3, 34, 40, 0, D(W, 0.6), null, 0, 'opacity="0.0"');
    for (const sy of [22, 38, 54]) {
      o += pth(poly([[9, sy], [9 + dx, sy - dy], [55 + dx - 4, sy - dy], [55 - 4, sy]]), k.lg([[0, L(W, 0.3)], [1, L(W, 0.05)]]), ol(W), 1);
      o += rct(9, sy, 46 - 4, 3.2, 0.6, k.lg([[0, W], [1, D(W, 0.3)]]), ol(W), 1);
      o += ln(`M10 ${sy + 0.7}L50 ${sy + 0.7}`, L(W, 0.4), 0.6, 'opacity="0.7"');
    }
    o += post(9, W) + post(46.5, W);
    o += pth('M9 10Q11 5 13.5 10Z', W, ol(W), 0.9) + pth('M46.5 10Q49 5 51 10Z', W, ol(W), 0.9);
    o += k.gloss(11, 22, 1.2, 8, 0.5);
    // small pot on top shelf
    o += pth('M27 20C23 20 22 13 25.5 11.5L24.8 10L31.2 10L30.5 11.5C34 13 33 20 29 20Z', k.lg([[0, '#e08a5c'], [1, '#8a3a1c']], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#5e2410', 0.8);
    o += pth('M36 36.5L36 30L46 30L46 36.5Z', k.lg([[0, '#e8d6a8'], [1, '#b49a60']]), '#7a643a', 0.7) + ln('M36 32L46 32', '#b3261e', 0.8);
    return o;
  }, [33, 57, 25, 4]),

  // ---------------- UI icons ----------------
  ui_quest: icon((k) => {
    const pc = '#ead49a';
    let inner = '';
    // wooden knobs
    inner += rct(4, 28, 5, 8, 2, k.lg([[0, '#b07a44'], [1, '#4e2e14']]), '#3a2010', 0.9) + rct(55, 28, 5, 8, 2, k.lg([[0, '#b07a44'], [1, '#4e2e14']]), '#3a2010', 0.9);
    inner += rct(8, 24, 48, 16, 6, k.lg([[0, '#fff4cc'], [0.35, pc], [1, '#a8884a']]), '#7a5a2a', 1.2);
    inner += ell(9, 32, 3, 8, k.rg([[0, '#f6e4b0'], [1, '#c4a060']]), '#7a5a2a', 1) + ln('M9 32m0 -1a1 1 0 1 1 -0.1 0a2.4 2.4 0 1 0 2.2 3a3.8 3.8 0 1 0 -3.6 -5.6', '#9a7a40', 0.7);
    inner += ln('M14 27L50 27', '#ffffff', 1.6, 'opacity="0.55"') + ln('M48 24.5L48 39.5', '#a8884a', 0.8, 'opacity="0.8"');
    // ribbon band + bow
    inner += rct(29, 23.5, 6, 17, 1, k.lg([[0, '#ff6a5a'], [1, '#8a1414']]), '#5a0c0c', 1);
    inner += pth('M32 32C26 22 20 26 24 31C26 33 30 33 32 32Z', k.lg([[0, '#ff7a6a'], [1, '#a01a1a']]), '#5a0c0c', 1);
    inner += pth('M32 32C38 22 44 26 40 31C38 33 34 33 32 32Z', k.lg([[0, '#ff7a6a'], [1, '#a01a1a']]), '#5a0c0c', 1);
    inner += pth('M31 32L26 44L29 43L30 46L33 33Z', '#c42424', '#5a0c0c', 0.9) + pth('M33 32L39 43L36 43L36 46L31 33Z', '#b01c1c', '#5a0c0c', 0.9);
    inner += cir(32, 32, 2.4, '#e03a30', '#5a0c0c', 0.9);
    return g(inner, 'transform="translate(32 32) rotate(-26) scale(1.13) translate(-32 -32)"') + spark(52, 12, 2.6, 0.9);
  }, [32, 52, 24, 4.5]),

  ui_bag: icon((k) => {
    const c = '#c4502e';
    let o = '';
    const strap = 'M17 28C13 8 51 8 47 28';
    o += ln(strap, '#5a1e0e', 6.4) + ln(strap, k.lg([[0, '#e8845a'], [1, '#9a3a1e']]), 4.4) + ln(strap, '#ffffff', 0.7, 'opacity="0.4" stroke-dasharray="1.5 1.5"');
    const body = 'M13 26L51 26L53 54Q53 57 50 57L14 57Q11 57 11 54Z';
    o += pth(body, k.lg([[0, L(c, 0.25)], [0.5, c], [1, D(c, 0.35)]], { x1: 0, y1: 0, x2: 1, y2: 0.4 }), '#5a1e0e', 1.3);
    o += pth('M13.5 26L50.5 26L50 29Q32 31.5 14 29Z', D(c, 0.45));
    // kantha band
    o += rct(11.8, 37, 40.6, 10, 0, k.lg([[0, '#f0c050'], [1, '#c48a1e']]), '#7a4a10', 0.9);
    o += ln('M13 39L51 39M13 45L51 45', '#fff6d8', 0.8, 'stroke-dasharray="1.6 1.4"');
    for (let i = 0; i < 4; i++) { const x = 17 + i * 10; o += pth(`M${x} 42l2.5 -2.5l2.5 2.5l-2.5 2.5z`, '#2f3e75') + cir(x + 2.5, 42, 0.7, '#fff6d8'); }
    o += ln('M16 31L16 35M48 31L48 35', '#fff0d0', 0.8, 'opacity="0.5" stroke-dasharray="1 1"');
    // fringe
    for (let i = 0; i < 9; i++) o += ln(`M${15 + i * 4.2} 57l0 3.2`, '#7a4a10', 1.6) + ln(`M${15 + i * 4.2} 57l0 3`, '#f0c050', 0.9);
    o += k.gloss(20, 33, 5, 2, 0.5, -10);
    return o;
  }, [32, 59, 22, 3.5]),

  ui_map: icon((k) => {
    const p1 = [[7, 15], [23, 11], [23, 51], [7, 55]], p2 = [[23, 11], [41, 15], [41, 55], [23, 51]], p3 = [[41, 15], [57, 11], [57, 51], [41, 55]];
    let o = '';
    o += pth(poly(p1), k.lg([[0, '#f4e0a8'], [1, '#d6b46e']]), '#7a5a2a', 1.2);
    o += pth(poly(p2), k.lg([[0, '#dcc288'], [1, '#b8954e']]), '#7a5a2a', 1.2);
    o += pth(poly(p3), k.lg([[0, '#f4e0a8'], [1, '#d6b46e']]), '#7a5a2a', 1.2);
    // river
    o += ln('M7 44Q15 40 23 43Q32 47 41 42Q50 38 57 40', '#4a8aa0', 3.4, 'opacity="0.85"') + ln('M7 44Q15 40 23 43Q32 47 41 42Q50 38 57 40', '#a8d8e4', 0.9, 'opacity="0.8"');
    // trees
    for (const [x, y] of [[13, 24], [16, 30], [47, 22], [51, 28]]) o += cir(x, y, 2.4, '#4f8a3b', '#2f5e2a', 0.6);
    // route
    o += ln('M12 50Q17 34 26 33Q36 32 37 25Q38 20 47 18', '#b3261e', 1.6, 'stroke-dasharray="0.1 3.2"');
    o += ln('M45 15l4 4M49 15l-4 4', '#b3261e', 2);
    o += cir(12, 50, 1.8, '#b3261e');
    o += k.gloss(14, 18, 5, 1.6, 0.5, -14) + k.gloss(48, 17, 5, 1.6, 0.5, -14);
    return o;
  }, [32, 56, 26, 4]),

  ui_home: icon((k) => {
    let o = '';
    // walls
    o += rct(13, 30, 38, 25, 1, k.lg([[0, '#f6e8c8'], [1, '#d4bc8a']]), '#7a5a30', 1.2);
    o += ln('M18 48l3 -2M44 36l3 1', '#b49a68', 0.7);
    // door
    o += pth('M27 55L27 42Q32 36 37 42L37 55Z', k.lg([[0, '#5a8a66'], [1, '#2f5a3c']]), '#1f3a26', 1);
    o += ln('M32 39L32 55', '#1f3a26', 0.7) + cir(34.5, 48, 0.8, '#e2b33c');
    // window with shutters
    o += rct(16, 37, 8, 8, 0.5, '#3a2a1c', '#7a5a30', 0.8) + rct(16, 37, 3.6, 8, 0.3, '#4f7f5c') + rct(20.4, 37, 3.6, 8, 0.3, '#4f7f5c');
    o += rct(41, 37, 8, 8, 0.5, '#ffd06a', '#7a5a30', 0.8) + ln('M45 37L45 45M41 41L49 41', '#7a5a30', 0.7);
    // curved chala roof
    const roof = 'M5 34Q32 27 59 34L52 22Q32 8 12 22Z';
    o += pth(roof, k.lg([[0, '#e07a4a'], [0.6, '#c4623a'], [1, '#8a3a1c']]), '#5e2410', 1.3);
    for (const t of [0.3, 0.55, 0.8]) o += ln(`M${f(5 + 7 * t)} ${f(34 - 12 * t)}Q32 ${f(27 - 19 * t)} ${f(59 - 7 * t)} ${f(34 - 12 * t)}`, '#8a3a1c', 0.8, 'stroke-dasharray="3 1.2"');
    o += ln('M7 33.5Q32 26.5 57 33.5', '#f0a070', 1.2, 'opacity="0.8"');
    o += k.gloss(24, 18, 8, 2.4, 0.5, -15);
    o += rct(24, 55, 16, 2, 0.5, '#a8987a', '#6a5a40', 0.6);
    return o;
  }, [32, 57, 26, 3.5]),

  ui_decorate: icon((k) => {
    let inner = '';
    inner += pth('M24 29.5L56 30.5Q59 32 56 33.5L24 34.5Z', k.lg([[0, '#e06a4a'], [0.5, '#a8301e'], [1, '#5a1408']]), '#3a0c04', 1);
    inner += rct(16, 28.5, 9, 7, 1, k.lg([[0, '#fff0a8'], [0.5, '#d4a640'], [1, '#7a5410']]), '#5a3c0e', 0.9);
    inner += ln('M19 28.8L19 35.2M22 28.8L22 35.2', '#7a5410', 0.6);
    inner += pth('M16.5 29C10 29 6 31 3 32C6 33 10 35 16.5 35Z', k.lg([[0, '#f0dca8'], [1, '#8a6a3a']]), '#5a4020', 0.9);
    inner += pth('M9 30.2C6 31 4.5 31.6 3 32C4.5 32.4 6 33 9 33.8Z', '#2b8aa0', '#1a4a58', 0.6);
    inner += ln('M28 31L54 31.4', '#ffffff', 0.8, 'opacity="0.5"');
    let o = g(inner, 'transform="rotate(-45 32 32) translate(2 -3)"');
    // hibiscus flower
    const fx = 44, fy = 44;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 360 - 90;
      o += g(pth('M0 0C-6 -3 -6 -11 0 -12C6 -11 6 -3 0 0Z', k.lg([[0, '#ff7a9a'], [1, '#c4204a']]), '#7a0c2a', 0.9) + ln('M0 -1L0 -9', '#ffd0dc', 0.6, 'opacity="0.7"'), `transform="translate(${fx} ${fy}) rotate(${a})"`);
    }
    o += cir(fx, fy, 2.4, '#ffd24a', '#a06a10', 0.7) + ln(`M${fx} ${fy}l5 -5`, '#ffd24a', 1.2) + cir(fx + 5, fy - 5, 1.2, '#ffe680');
    o += leaf(k, 33, 52, 11, 3.5, 160, '#4f8a3b');
    o += k.gloss(40, 38, 3, 1.4, 0.6, -30) + spark(14, 50, 2.2, 0.9);
    return o;
  }),

  ui_settings: icon((k) => {
    const c = '#d1a23c', cx = 32, cy = 31, n = 9;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, s = TAU / n;
      for (const [da, r] of [[-0.5, 18.5], [-0.3, 25.5], [0.0, 25.5], [0.2, 18.5]]) pts.push([cx + Math.cos(a + da * s) * r, cy + Math.sin(a + da * s) * r]);
    }
    const gd = (dy) => roundPoly(pts.map(([x, y]) => [x, y + dy]), 1.4) + `M${cx + 7} ${cy + dy}a7 7 0 1 0 -14 0a7 7 0 1 0 14 0Z`;
    let o = pth(gd(3), D(c, 0.5), ol(c), 1.2, 'fill-rule="evenodd"');
    o += pth(gd(0), k.ball(c, 0.4), ol(c), 1.3, 'fill-rule="evenodd"');
    o += cir(cx, cy, 13.5, 'none', D(c, 0.35), 1.4) + cir(cx + 0.6, cy + 0.6, 13.5, 'none', L(c, 0.5), 0.7, 'opacity="0.8"');
    o += cir(cx, cy, 8, 'none', L(c, 0.45), 1) + ell(cx, cy + 1, 6.8, 6.8, 'none', D(c, 0.6), 1.6, 'opacity="0.6"');
    o += k.gloss(24, 21, 8, 3, 0.65, -35) + spark(19, 17, 2.8);
    return o;
  }),

  ui_shop: icon((k) => {
    let o = '';
    // back
    o += rct(11, 24, 42, 18, 0, '#4a2e18');
    // posts
    o += rct(9, 22, 4, 34, 1, k.lg([[0, '#b98457'], [1, '#5c3a20']], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#3a2010', 0.9) + rct(51, 22, 4, 34, 1, k.lg([[0, '#b98457'], [1, '#5c3a20']], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#3a2010', 0.9);
    // goods
    o += cir(19, 38, 4, k.ball('#e8862a', 0.4), '#7a3a0e', 0.8) + cir(25, 39, 3.6, k.ball('#f0a030', 0.4), '#7a3a0e', 0.8);
    o += pth('M33 41C30 41 29 34 32 33L32 31L38 31L38 33C41 34 40 41 37 41Z', k.lg([[0, '#e08a5c'], [1, '#8a3a1c']], { x1: 0, y1: 0, x2: 1, y2: 0 }), '#5e2410', 0.8);
    o += cir(45, 38.5, 3.8, k.ball('#7ab84a', 0.4), '#2f5e2a', 0.8);
    // counter
    o += block(k, 7, 41, 46, 14, 4, 3, '#a86e3c');
    o += ln('M7 48L53 48', '#6a4020', 0.8);
    // striped awning
    const n = 6, x0 = 6, x1 = 58, tw = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const a = x0 + i * tw, b = a + tw;
      const ta = 12 + (a - 6) * (40 / 52), tb = 12 + (b - 6) * (40 / 52);
      const col = i % 2 ? '#f6ead0' : '#c8322a';
      o += pth(`M${f(ta)} 9L${f(tb)} 9L${f(b)} 24Q${f((a + b) / 2)} 30 ${f(a)} 24Z`, k.lg([[0, L(col, 0.2)], [1, D(col, 0.15)]]), '#5a1810', 0.9);
    }
    o += rct(11, 6.5, 42, 3.5, 1.5, k.lg([[0, '#d8a04a'], [1, '#7a5420']]), '#4a3010', 0.9);
    o += k.gloss(22, 14, 9, 2, 0.5, -6);
    return o;
  }, [32, 57, 27, 3.5]),

  ui_lock: icon((k) => padlock(k, 32, 30, 1, '#d4a640') + spark(18, 33, 2.4, 0.9), [32, 57, 18, 3.5]),

  // ---------------- chests (64 x 72) ----------------
  obj_chest_wood: tall((k) => chest(k, 'wood', false)),
  obj_chest_wood_open: tall((k) => chest(k, 'wood', true)),
  obj_chest_brass: tall((k) => chest(k, 'brass', false)),
  obj_chest_brass_open: tall((k) => chest(k, 'brass', true)),
  obj_chest_ornate: tall((k) => chest(k, 'ornate', false)),
  obj_chest_ornate_open: tall((k) => chest(k, 'ornate', true)),
};
