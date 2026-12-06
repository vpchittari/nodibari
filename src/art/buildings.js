// =============================================================
// art/buildings.js — home-base buildings of Nodi Bari (Old Dhaka, 1896)
// Each ruin is drawn in the SAME coordinate system as its restored
// building (shifted up by the height difference), so the site lines up.
// =============================================================
import { svg as rawSvg, lin, rad, shadow, shade, P, rng, f } from './lib.js';

// every stroke-only <path> (no fill attribute) gets fill="none" so open polylines never fill black
const svg = (w, h, body, defs) => rawSvg(w, h, body.replace(/<path(?![^>]*\sfill=)/g, '<path fill="none"'), defs);

// ---------------------------------------------------------------
// local helpers
// ---------------------------------------------------------------
const st = (c, w = 1.2) => ` stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const OL = '#4a3222';

const circ = (x, y, r) =>
  `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;

/** almond leaf from (x,y) pointing at angle a (deg) */
function leafD(x, y, l, w, a) {
  const t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
  const tx = x + c * l, ty = y + s * l, mx = x + c * l * 0.45, my = y + s * l * 0.45;
  const nx = -s * w, ny = c * w;
  return `M${f(x)} ${f(y)}Q${f(mx + nx)} ${f(my + ny)} ${f(tx)} ${f(ty)}Q${f(mx - nx)} ${f(my - ny)} ${f(x)} ${f(y)}Z`;
}

/** grass blades rooted at y */
function bladesD(x, y, h, n, r, spread = 10) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const bx = x + (r() - 0.5) * spread, hh = h * (0.55 + r() * 0.6), lean = (r() - 0.5) * h * 0.9, w = 0.8 + r() * 0.8;
    d += `M${f(bx - w)} ${f(y)}Q${f(bx + lean * 0.2)} ${f(y - hh * 0.6)} ${f(bx + lean)} ${f(y - hh)}Q${f(bx + lean * 0.3 + w)} ${f(y - hh * 0.5)} ${f(bx + w)} ${f(y)}Z`;
  }
  return d;
}

/** a tuft of weeds (3-4 elements) */
function weeds(x, y, s, seed, flowers = false, dry = false) {
  const r = rng(seed);
  const c1 = dry ? '#7d6a3a' : P.leafDark, c2 = dry ? '#a8904e' : P.leaf, c3 = dry ? '#c9b06a' : P.leafLight;
  let o = `<path d="${bladesD(x, y, 14 * s, 7, r, 12 * s)}" fill="${c1}"/>`;
  o += `<path d="${bladesD(x + 1, y, 11 * s, 6, r, 10 * s)}" fill="${c2}"/>`;
  o += `<path d="${bladesD(x - 1, y, 8 * s, 4, r, 8 * s)}" fill="${c3}" opacity="0.9"/>`;
  if (flowers) {
    let d = '';
    for (let i = 0; i < 3; i++) d += circ(x + (r() - 0.5) * 12 * s, y - (7 + r() * 7) * s, 1.3 * s);
    o += `<path d="${d}" fill="#f2dc6a"/>`;
  }
  return o;
}

/** painterly foliage blob: dark base, mid clusters, light top-left clusters, leaf accents */
function foliage(cx, cy, rx, ry, seed, base = P.leaf, n = 12) {
  const r = rng(seed);
  const blobs = (ox, oy, sx, sy, k, m) => {
    let d = '';
    for (let i = 0; i < m; i++) {
      const a = r() * Math.PI * 2, q = Math.sqrt(r());
      d += circ(cx + ox + Math.cos(a) * sx * q, cy + oy + Math.sin(a) * sy * q, (rx + ry) * 0.17 * (0.7 + r() * 0.6) * k);
    }
    return d;
  };
  let o = `<path d="${blobs(1, 1, rx * 0.72, ry * 0.7, 1.2, n)}" fill="${shade(base, -0.42)}"/>`;
  o += `<path d="${blobs(-1, -1, rx * 0.62, ry * 0.58, 1, n)}" fill="${shade(base, -0.12)}"/>`;
  o += `<path d="${blobs(-rx * 0.22, -ry * 0.28, rx * 0.42, ry * 0.36, 0.75, n - 3)}" fill="${shade(base, 0.18)}"/>`;
  let lv = '';
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2, q = Math.sqrt(r());
    lv += leafD(cx - rx * 0.25 + Math.cos(a) * rx * 0.5 * q, cy - ry * 0.3 + Math.sin(a) * ry * 0.4 * q, 3 + r() * 3, 1.4, -150 + r() * 120);
  }
  o += `<path d="${lv}" fill="${shade(base, 0.42)}" opacity="0.85"/>`;
  return o;
}

/** bamboo pole between two points (3 elements) */
function pole(x1, y1, x2, y2, w = 4, col = P.bamboo, nodes = 26) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const nx = -uy, ny = ux; // normal
  // highlight offset toward top-left
  const hs = nx * -1 + ny * -1 > 0 ? 1 : -1;
  const hx = nx * hs * w * 0.25, hy = ny * hs * w * 0.25;
  let nd = '';
  for (let s = nodes * 0.6; s < L - 3; s += nodes) {
    const px = x1 + ux * s, py = y1 + uy * s;
    nd += `M${f(px - nx * w * 0.55)} ${f(py - ny * w * 0.55)}L${f(px + nx * w * 0.55)} ${f(py + ny * w * 0.55)}`;
  }
  return `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}"${st(shade(col, -0.55), w + 1.4)}/>` +
    `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}"${st(col, w)}/>` +
    `<path d="M${f(x1 + hx)} ${f(y1 + hy)}L${f(x2 + hx)} ${f(y2 + hy)}${nd}"${st(shade(col, 0.35), Math.max(0.8, w * 0.28))} opacity="0.9"/>`;
}

/** horizontal cut bamboo pole lying on its side with cut end at right */
function cutPole(x1, x2, y, w, col) {
  let nd = '';
  for (let x = x1 + 14; x < x2 - 4; x += 22) nd += `M${f(x)} ${f(y - w / 2)}v${f(w)}`;
  return `<rect x="${f(x1)}" y="${f(y - w / 2)}" width="${f(x2 - x1)}" height="${f(w)}" rx="${f(w / 2)}" fill="${col}"${st(shade(col, -0.5), 0.8)}/>` +
    `<path d="M${f(x1 + 2)} ${f(y - w * 0.22)}H${f(x2 - 3)}${nd}"${st(shade(col, 0.35), 0.9)} opacity="0.85"/>` +
    `<ellipse cx="${f(x2 - 1)}" cy="${f(y)}" rx="${f(w * 0.32)}" ry="${f(w / 2 - 0.2)}" fill="${shade(col, 0.45)}"${st(shade(col, -0.45), 0.7)}/>`;
}

/** irregular stones / mud lumps */
function rubble(x, y, n, spread, seed, col = '#9a8a74', s = 1) {
  const r = rng(seed);
  let d = '', h = '';
  for (let i = 0; i < n; i++) {
    const cx = x + (r() - 0.5) * spread, cy = y - r() * spread * 0.22, w = (3 + r() * 4) * s, ht = (2 + r() * 3) * s;
    d += `M${f(cx - w)} ${f(cy)}L${f(cx - w * 0.6)} ${f(cy - ht)}L${f(cx + w * 0.5)} ${f(cy - ht * 1.1)}L${f(cx + w)} ${f(cy - ht * 0.2)}L${f(cx + w * 0.7)} ${f(cy + ht * 0.3)}Z`;
    h += `M${f(cx - w * 0.6)} ${f(cy - ht)}L${f(cx + w * 0.5)} ${f(cy - ht * 1.1)}`;
  }
  return `<path d="${d}" fill="${col}"${st(shade(col, -0.45), 0.8)}/><path d="${h}"${st(shade(col, 0.35), 1)}/>`;
}

/** vine along points with leaves (3 elements) */
function vine(pts, seed, size = 4, col = P.leaf) {
  const r = rng(seed);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1];
    d += `Q${f(px + (x - px) * 0.2 + (r() - 0.5) * 6)} ${f(py + (y - py) * 0.6)} ${x} ${y}`;
  }
  let ld = '', ll = '';
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1];
    for (let k = 0; k < 3; k++) {
      const t = (k + r()) / 3, lx = px + (x - px) * t, ly = py + (y - py) * t;
      const a = (r() < 0.5 ? 200 : -20) + (r() - 0.5) * 80;
      const s = size * (0.7 + r() * 0.6);
      if (r() < 0.6) ld += leafD(lx, ly, s * 1.6, s * 0.55, a);
      else ll += leafD(lx, ly, s * 1.5, s * 0.5, a);
    }
  }
  return `<path d="${d}" fill="none"${st(shade(col, -0.5), 1)}/>` +
    `<path d="${ld}" fill="${shade(col, -0.2)}"/><path d="${ll}" fill="${shade(col, 0.25)}"/>`;
}

/** terracotta pot with a leafy plant (6-7 elements) */
function potPlant(x, y, s, seed, flowers = null) {
  const pw = 7 * s, ph = 9 * s;
  let o = shadow(x + 1, y, pw * 1.3, 2.5 * s);
  o += foliage(x, y - ph - 6 * s, 9 * s, 7 * s, seed, P.leaf, 9);
  if (flowers) {
    const r = rng(seed + 9);
    let d = '';
    for (let i = 0; i < 4; i++) d += circ(x + (r() - 0.6) * 12 * s, y - ph - 4 * s - r() * 8 * s, 1.5 * s);
    o += `<path d="${d}" fill="${flowers}"/>`;
  }
  o += `<path d="M${f(x - pw)} ${f(y - ph)}L${f(x + pw)} ${f(y - ph)}L${f(x + pw * 0.7)} ${f(y)}L${f(x - pw * 0.7)} ${f(y)}Z" fill="${P.terracotta}"${st(shade(P.terracotta, -0.45), 0.8)}/>`;
  o += `<path d="M${f(x - pw * 0.55)} ${f(y - ph + 2)}L${f(x - pw * 0.4)} ${f(y - 1)}"${st(shade(P.terracotta, 0.35), 1.2 * s)}/>`;
  o += `<rect x="${f(x - pw - 1)}" y="${f(y - ph - 2.2 * s)}" width="${f(pw * 2 + 2)}" height="${f(2.6 * s)}" rx="1" fill="${shade(P.terracotta, 0.15)}"${st(shade(P.terracotta, -0.45), 0.7)}/>`;
  return o;
}

/** brass/clay kolshi pot (round body, neck, lip) */
function kolshi(x, y, r, id, broken = false) {
  let o = `<ellipse cx="${f(x)}" cy="${f(y - r)}" rx="${f(r)}" ry="${f(r * 0.95)}" fill="url(#${id})"${st(shade(P.brass, -0.55), 0.8)}/>`;
  o += `<rect x="${f(x - r * 0.38)}" y="${f(y - r * 2.15)}" width="${f(r * 0.76)}" height="${f(r * 0.4)}" fill="url(#${id})"${st(shade(P.brass, -0.55), 0.7)}/>`;
  if (!broken) o += `<ellipse cx="${f(x)}" cy="${f(y - r * 2.15)}" rx="${f(r * 0.6)}" ry="${f(r * 0.2)}" fill="${shade(P.brass, 0.25)}"${st(shade(P.brass, -0.55), 0.7)}/>`;
  o += `<ellipse cx="${f(x - r * 0.4)}" cy="${f(y - r * 1.3)}" rx="${f(r * 0.22)}" ry="${f(r * 0.32)}" fill="#fff6d0" opacity="0.65"/>`;
  return o;
}

// quadratic bezier helpers for curved thatch roofs
const q = (a, c, b, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;

/**
 * Bengali curved (do-chala) thatch front slope.
 * x0,x1 eave ends; rx0,rx1 ridge ends; ry ridge apex; rs ridge droop at ends;
 * ey eave middle; ed eave droop at ends; th rim thickness.
 */
function thatch(id, o) {
  const { x0, x1, rx0, rx1, ry, rs, ey, ed, th = 7, col = P.straw, ruin = false, seed = 5 } = o;
  const m = (x0 + x1) / 2, mr = (rx0 + rx1) / 2;
  const R = [[rx0, ry + rs], [mr, ry - rs], [rx1, ry + rs]];
  const E = [[x0, ey + ed], [m, ey - ed], [x1, ey + ed]];
  const pt = (C, t) => [q(C[0][0], C[1][0], C[2][0], t), q(C[0][1], C[1][1], C[2][1], t)];
  const r = rng(seed);
  const shape = `M${R[0][0]} ${R[0][1]}Q${R[1][0]} ${R[1][1]} ${R[2][0]} ${R[2][1]}L${E[2][0]} ${E[2][1]}Q${E[1][0]} ${E[1][1]} ${E[0][0]} ${E[0][1]}Z`;
  const defs = lin(id + 'g', [[0, shade(col, 0.28)], [0.55, col], [1, shade(col, -0.32)]], { x1: 0, y1: 0, x2: 0.6, y2: 1 }) +
    lin(id + 'r', [[0, shade(col, -0.25)], [1, shade(col, -0.5)]]) +
    `<clipPath id="${id}c"><path d="${shape}"/></clipPath>`;
  let b = `<path d="${shape}" fill="url(#${id}g)"${st(shade(col, -0.55), 1.1)}/>`;
  // straw strokes
  let dk = '', lt = '';
  const N = Math.round((x1 - x0) / 3.2);
  for (let i = 0; i <= N; i++) {
    const t = i / N + (r() - 0.5) * 0.01;
    const a = pt(R, Math.min(1, Math.max(0, t))), e = pt(E, Math.min(1, Math.max(0, t)));
    const s0 = r() * 0.3, s1 = 0.55 + r() * 0.45;
    const ax = a[0] + (e[0] - a[0]) * s0, ay = a[1] + (e[1] - a[1]) * s0;
    const ex = a[0] + (e[0] - a[0]) * s1, ey2 = a[1] + (e[1] - a[1]) * s1;
    if (i % 2) dk += `M${f(ax)} ${f(ay)}L${f(ex)} ${f(ey2)}`;
    else lt += `M${f(ax + 0.8)} ${f(ay)}L${f(ex + 0.8)} ${f(ey2)}`;
  }
  b += `<g clip-path="url(#${id}c)"><path d="${dk}"${st(shade(col, -0.45), 0.7)} opacity="0.55"/><path d="${lt}"${st(shade(col, 0.4), 0.7)} opacity="0.6"/>`;
  // binding courses
  let bc = '';
  for (const s of [0.36, 0.7]) {
    const L = (k) => [R[k][0] + (E[k][0] - R[k][0]) * s, R[k][1] + (E[k][1] - R[k][1]) * s];
    const a = L(0), c = L(1), e = L(2);
    bc += `M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(e[0])} ${f(e[1])}`;
  }
  b += `<path d="${bc}" fill="none"${st(shade(col, -0.4), 1.2)} opacity="0.5"/></g>`;
  // eave rim (cut ends)
  let rim;
  if (!ruin) {
    rim = `M${E[0][0]} ${E[0][1]}Q${E[1][0]} ${E[1][1]} ${E[2][0]} ${E[2][1]}L${E[2][0]} ${E[2][1] + th}Q${E[1][0]} ${E[1][1] + th} ${E[0][0]} ${E[0][1] + th}Z`;
  } else {
    rim = `M${E[0][0]} ${E[0][1]}Q${E[1][0]} ${E[1][1]} ${E[2][0]} ${E[2][1]}`;
    for (let i = 24; i >= 0; i--) {
      const p = pt(E, i / 24);
      rim += `L${f(p[0] + (r() - 0.5) * 3)} ${f(p[1] + th * (0.3 + r() * 1.3))}`;
    }
    rim += 'Z';
  }
  let cuts = '';
  for (let i = 1; i < 40; i++) {
    const p = pt(E, i / 40);
    cuts += `M${f(p[0])} ${f(p[1] + 1)}l${f((r() - 0.5) * 1.2)} ${f(th - 2)}`;
  }
  b += `<path d="${rim}" fill="url(#${id}r)"${st(shade(col, -0.6), 0.9)}/>`;
  b += `<path d="${cuts}"${st(shade(col, 0.15), 0.7)} opacity="0.7"/>`;
  // ridge cap
  b += `<path d="M${R[0][0]} ${R[0][1]}Q${R[1][0]} ${R[1][1]} ${R[2][0]} ${R[2][1]}" fill="none"${st(shade(col, -0.35), 5)}/>`;
  b += `<path d="M${R[0][0]} ${R[0][1] - 1.2}Q${R[1][0]} ${R[1][1] - 1.2} ${R[2][0]} ${R[2][1] - 1.2}" fill="none"${st(shade(col, 0.35), 1.4)}/>`;
  return { defs, body: b, R, E, pt };
}

/** a ragged hole in thatch showing dark interior and bamboo rafters */
function thatchHole(id, cx, cy, rx, ry, seed, angle = 0) {
  const r = rng(seed);
  let d = '';
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, k = 0.7 + r() * 0.45;
    d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rx * k) + ' ' + f(cy + Math.sin(a) * ry * k);
  }
  d += 'Z';
  let raft = '';
  for (let i = -2; i <= 2; i++) raft += `M${f(cx + i * rx * 0.45 - ry)} ${f(cy - ry * 1.4)}l${f(ry * 2)} ${f(ry * 2.8)}`;
  raft += `M${f(cx - rx * 1.2)} ${f(cy + 1)}L${f(cx + rx * 1.2)} ${f(cy - 2)}`;
  let straw = '';
  for (let i = 0; i < 12; i++) {
    const a = r() * Math.PI * 2;
    const x = cx + Math.cos(a) * rx * 0.9, y = cy + Math.sin(a) * ry * 0.9;
    straw += `M${f(x)} ${f(y)}l${f((r() - 0.5) * 5)} ${f(2 + r() * 5)}`;
  }
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>` +
    `<path d="${d}" fill="#2a1c12"${st('#5a4024', 1)}/>` +
    `<g clip-path="url(#${id})" transform="rotate(${angle} ${cx} ${cy})"><path d="${raft}"${st('#9c8a4a', 2)}/></g>` +
    `<path d="${straw}"${st(shade(P.straw, -0.2), 0.9)}/>`;
}

/** plank between two points (for boarded doors, fallen boards) */
function plank(x1, y1, x2, y2, w, col) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = (-dy / L) * w / 2, ny = (dx / L) * w / 2;
  return `<path d="M${f(x1 + nx)} ${f(y1 + ny)}L${f(x2 + nx)} ${f(y2 + ny)}L${f(x2 - nx)} ${f(y2 - ny)}L${f(x1 - nx)} ${f(y1 - ny)}Z" fill="${col}"${st(shade(col, -0.5), 0.8)}/>` +
    `<path d="M${f(x1 - nx * 0.6)} ${f(y1 - ny * 0.6)}L${f(x2 - nx * 0.6)} ${f(y2 - ny * 0.6)}"${st(shade(col, 0.3), 0.7)}/>`;
}

/** small hanging brass lantern with glow at (x, y top) */
function hangLantern(x, y, s = 1, lit = true) {
  let o = '';
  if (lit) o += `<circle cx="${x}" cy="${f(y + 9 * s)}" r="${f(14 * s)}" fill="url(#lglow)"/>`;
  o += `<path d="M${x} ${f(y - 6 * s)}V${y}"${st('#3a2a1a', 0.8)}/>`;
  o += `<path d="M${f(x - 3 * s)} ${f(y + 2 * s)}h${f(6 * s)}l${f(-1 * s)} ${f(-2 * s)}h${f(-4 * s)}z" fill="${P.brass}"${st('#6a4c1c', 0.6)}/>`;
  o += `<rect x="${f(x - 3.2 * s)}" y="${f(y + 2 * s)}" width="${f(6.4 * s)}" height="${f(9 * s)}" rx="${f(2 * s)}" fill="${lit ? '#ffd877' : '#5c574a'}"${st('#6a4c1c', 0.7)}/>`;
  if (lit) o += `<ellipse cx="${x}" cy="${f(y + 7 * s)}" rx="${f(1.3 * s)}" ry="${f(2.4 * s)}" fill="#fff8de"/>`;
  o += `<path d="M${f(x - 3.6 * s)} ${f(y + 11 * s)}h${f(7.2 * s)}l${f(-1 * s)} ${f(2.4 * s)}h${f(-5.2 * s)}z" fill="${shade(P.brass, -0.1)}"${st('#6a4c1c', 0.6)}/>`;
  return o;
}
const LGLOW = rad('lglow', [[0, '#ffd56a', 0.75], [0.5, '#ffb43c', 0.28], [1, '#ff9a2a', 0]]);

/** plaster peel patch revealing brick */
function peel(x, y, w, h, seed, edge) {
  const r = rng(seed);
  let d = '';
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, k = 0.65 + r() * 0.45;
    d += (i ? 'L' : 'M') + f(x + Math.cos(a) * w * k) + ' ' + f(y + Math.sin(a) * h * k);
  }
  d += 'Z';
  let br = '';
  let row = 0;
  for (let yy = y - h * 0.6; yy < y + h * 0.6; yy += 3, row++) {
    const ww = w * Math.sqrt(Math.max(0, 1 - ((yy - y) / h) ** 2)) * 0.7;
    br += `M${f(x - ww)} ${f(yy)}H${f(x + ww)}`;
    for (let xx = x - ww + (row % 2) * 3; xx < x + ww; xx += 6) br += `M${f(xx)} ${f(yy)}v3`;
  }
  return `<path d="${d}" fill="#a65a3e"/><path d="${br}"${st('#6a3624', 0.55)} opacity="0.8"/><path d="${d}" fill="none"${st(edge, 0.9)}/>`;
}

// ---------------------------------------------------------------
// MAIN HOUSE (340 x 300, footprint 5x3)
// ---------------------------------------------------------------
function mainHouse(fresh) {
  const W = 340, H = 300;
  const C = fresh
    ? { wall: '#e6b25e', wallL: '#f7d999', wallD: '#c4893e', trim: '#faf1dc', trimD: '#d8bf94', shut: '#3d7c50', shutD: '#22502e',
      roof: '#c99470', roofD: '#9a6648', inTop: '#3c2516', inBot: '#6e4429', floor: '#ad4a2e', iron: '#2c3a32', plinth: '#ddd0b4' }
    : { wall: '#bfae8e', wallL: '#d4c6a6', wallD: '#93836a', trim: '#cfc6b0', trimD: '#a0957e', shut: '#5b6c5a', shutD: '#3a473c',
      roof: '#a39482', roofD: '#7a6c5c', inTop: '#1e1813', inBot: '#3e3329', floor: '#6c5244', iron: '#3a3934', plinth: '#aea48e' };
  const X0 = 16, X1 = 324;
  const px = [0, 1, 2, 3, 4, 5].map((i) => 24 + i * 56); // pier left edges (w 12)
  const oc = [0, 1, 2, 3, 4].map((i) => 58 + i * 56); // arch / window centres
  const r = rng(fresh ? 11 : 23);

  let defs = lin('wl', [[0, C.wallL], [0.5, C.wall], [1, C.wallD]], { x1: 0, y1: 0, x2: 1, y2: 0.35 }) +
    lin('trm', [[0, C.trim], [1, C.trimD]]) +
    lin('ins', [[0, C.inTop], [1, C.inBot]]) +
    lin('pil', [[0, shade(C.wallL, 0.2)], [0.45, C.wall], [1, C.wallD]], { x2: 1, y2: 0 }) +
    lin('rf', [[0, C.roofD], [1, C.roof]]) +
    lin('sh', [[0, shade(C.shut, 0.2)], [1, C.shutD]], { x2: 1, y2: 1 }) +
    lin('cs', [[0, '#2a1a0e', 0.42], [1, '#2a1a0e', 0]]) +
    rad('glow', [[0, '#fff6cf'], [0.45, '#f8c45c'], [1, '#c36c26']], { cy: 0.75, r: 0.75 }) +
    lin('damp', [[0, '#3a3020', 0.55], [1, '#3a3020', 0]]) +
    lin('rise', [[0, '#4a5636', 0], [1, '#4a5636', 0.5]]) +
    lin('stp', [[0, C.plinth], [1, shade(C.plinth, -0.28)]]) +
    lin('flr', [[0, shade(C.floor, -0.35)], [1, C.floor]]) +
    LGLOW;

  let b = shadow(170, 289, 176, 14);

  // --- roof terrace, back parapet, chilekotha (roof room)
  b += `<rect x="${X0}" y="11" width="${X1 - X0}" height="12" fill="${shade(C.wall, -0.1)}"/>`;
  b += `<rect x="${X0}" y="9" width="${X1 - X0}" height="3" fill="${shade(C.trim, 0.1)}"/>`;
  b += `<rect x="${X0}" y="23" width="${X1 - X0}" height="45" fill="url(#rf)"/>`;
  b += `<path d="M${X0 + 8} 30H${X1 - 8}M${X0 + 6} 38H${X1 - 6}" ${st(shade(C.roofD, -0.2), 0.6)} opacity="0.4"/>`;
  b += `<rect x="${X0}" y="9" width="5" height="40" fill="${C.trim}"/><rect x="${X1 - 5}" y="9" width="5" height="40" fill="${C.trimD}"/>`;
  // chilekotha
  b += `<rect x="44" y="12" width="60" height="36" fill="url(#wl)"${st(shade(C.wallD, -0.3), 0.8)}/>`;
  b += `<rect x="44" y="12" width="60" height="6" fill="url(#cs)"/>`;
  b += `<path d="M40 12V6h68v6Z" fill="${shade(C.trim, 0.08)}"${st(C.trimD, 0.8)}/>`;
  b += `<path d="M65 48V30a9 9 0 0 1 18 0V48Z" fill="${fresh ? 'url(#sh)' : C.shutD}"${st(shade(C.shutD, -0.4), 0.8)}/>`;
  b += `<path d="M74 22V48M67 34h14M67 40h14" ${st(shade(C.shutD, -0.3), 0.6)}/>`;
  b += `<rect x="90" y="24" width="8" height="10" fill="${fresh ? '#f0b95a' : '#2a2420'}"${st(C.trimD, 1)}/>`;

  // --- upper wall
  b += `<rect x="${X0}" y="84" width="${X1 - X0}" height="88" fill="url(#wl)"/>`;
  // pilasters & corner quoins
  let pil = '', pilE = '';
  for (const p of px) {
    pil += `M${p} 92h12v74h-12Z`;
    pilE += `M${p + 12} 93v73`;
  }
  b += `<path d="${pil}" fill="url(#pil)"/><path d="${pilE}" ${st(shade(C.wallD, -0.25), 1)} opacity="0.6"/>`;
  let qn = '';
  for (let y = 92; y < 262; y += 12) qn += `M${X0} ${y}h${y % 24 ? 8 : 6}v6h-${y % 24 ? 8 : 6}ZM${X1} ${y}h-${y % 24 ? 6 : 8}v6h${y % 24 ? 6 : 8}Z`;
  b += `<path d="${qn}" fill="${shade(C.wallL, 0.1)}" opacity="0.7"/>`;

  // --- windows
  const win = (cx, open, askew) => {
    const x0 = cx - 14, yT = 110, yB = 156;
    let o = `<path d="M${cx - 18} ${yB + 1}V${yT}a18 18 0 0 1 36 0V${yB + 1}Z" fill="url(#trm)"${st(C.trimD, 0.8)}/>`;
    o += `<path d="M${cx - 3.5} ${yT - 19}h7l-1.5 6h-4z" fill="${shade(C.trimD, -0.1)}"/>`;
    o += `<path d="M${x0} ${yB}V${yT}a14 14 0 0 1 28 0V${yB}Z" fill="${open ? 'url(#glow)' : '#2c2622'}"/>`;
    // fanlight sunburst
    let sb = `M${x0} ${yT}H${x0 + 28}`;
    for (let k = 1; k < 6; k++) {
      const a = Math.PI + (k / 6) * Math.PI;
      sb += `M${cx} ${yT}L${f(cx + Math.cos(a) * 14)} ${f(yT + Math.sin(a) * 14)}`;
    }
    o += `<path d="${sb}" ${st(open ? '#7a4a22' : C.trimD, 0.9)}/>`;
    if (!open) o += `<path d="M${cx - 9} ${yT - 6}a10 10 0 0 1 6 -5" ${st('#ffffff', 1)} opacity="0.25"/>`;
    if (!open) {
      let lv = '', lh = '';
      for (let y = yT + 4; y < yB - 2; y += 2.6) {
        lv += `M${x0 + 2} ${f(y)}H${cx - 1.5}M${cx + 1.5} ${f(y)}H${x0 + 26}`;
        lh += `M${x0 + 2} ${f(y - 0.9)}H${cx - 1.5}M${cx + 1.5} ${f(y - 0.9)}H${x0 + 26}`;
      }
      const leafR = askew ? ` transform="rotate(7 ${x0 + 28} ${yT})"` : '';
      o += `<rect x="${x0}" y="${yT}" width="14" height="${yB - yT}" fill="url(#sh)"${st(C.shutD, 0.9)}/>`;
      o += `<g${leafR}><rect x="${cx}" y="${yT}" width="14" height="${yB - yT}" fill="url(#sh)"${st(C.shutD, 0.9)}/></g>`;
      o += `<g${leafR ? '' : ''}><path d="${lv}" ${st(C.shutD, 0.9)}/><path d="${lh}" ${st(shade(C.shut, 0.35), 0.6)} opacity="0.8"/></g>`;
    } else {
      o += `<path d="M${x0 + 2} ${yT}c3 14 1 30 4 ${yB - yT}h-4Z" fill="#f4e6c4" opacity="0.9"/>`;
      o += `<path d="M${cx - 5} ${yT}V${yB}M${cx} ${yT}V${yB}M${cx + 5} ${yT}V${yB}M${x0} ${yT + 20}H${x0 + 28}" ${st('#6a3e1e', 0.9)}/>`;
      // open shutters folded outward
      let lv = '';
      for (let y = yT + 3; y < yB - 1; y += 2.6) lv += `M${x0 - 9} ${f(y + 1)}L${x0 - 2} ${f(y)}M${x0 + 30} ${f(y)}L${x0 + 37} ${f(y + 1)}`;
      o += `<path d="M${x0 - 1} ${yT - 3}L${x0 - 10} ${yT}V${yB + 2}L${x0 - 1} ${yB}Z" fill="url(#sh)"${st(C.shutD, 0.9)}/>`;
      o += `<path d="M${x0 + 29} ${yT - 3}L${x0 + 38} ${yT}V${yB + 2}L${x0 + 29} ${yB}Z" fill="url(#sh)"${st(C.shutD, 0.9)}/>`;
      o += `<path d="${lv}" ${st(C.shutD, 0.8)}/>`;
    }
    return o;
  };
  oc.forEach((cx, i) => { b += win(cx, fresh, !fresh && i === 4); });

  // balconies (1,2,3) and sills (0,4)
  oc.forEach((cx, i) => {
    if (i === 0 || i === 4) {
      b += `<rect x="${cx - 20}" y="156" width="40" height="4" fill="url(#trm)"${st(C.trimD, 0.7)}/>`;
      b += `<rect x="${cx - 20}" y="160" width="40" height="4" fill="url(#cs)"/>`;
      return;
    }
    const hw = i === 2 ? 26 : 22;
    b += `<rect x="${cx - hw}" y="160" width="${hw * 2}" height="6" fill="url(#cs)"/>`;
    b += `<path d="M${cx - hw + 4} 160q0 6 5 6M${cx + hw - 4} 160q0 6 -5 6" fill="none"${st(C.trimD, 2)}/>`;
    b += `<path d="M${cx - hw - 2} 153h${hw * 2 + 4}v3h-${hw * 2 + 4}Z" fill="${shade(C.trim, 0.1)}"/>`;
    b += `<rect x="${cx - hw - 2}" y="156" width="${hw * 2 + 4}" height="4.5" fill="${C.trimD}"${st(shade(C.trimD, -0.3), 0.6)}/>`;
    let rl = `M${cx - hw} 141H${cx + hw}M${cx - hw} 152H${cx + hw}`;
    for (let x = cx - hw; x <= cx + hw + 0.1; x += 3.5) rl += `M${f(x)} 141V153`;
    let rings = '';
    for (let x = cx - hw + 3.5; x < cx + hw - 1; x += 7) rings += circ(x, 146.5, 1.9);
    const broken = !fresh && i === 1;
    b += `<path d="${rl}" ${st(C.iron, 1)}${broken ? ' stroke-dasharray="14 5 30 9"' : ''}/>`;
    b += `<path d="${rings}" fill="none"${st(C.iron, 0.7)}/>`;
    b += `<path d="M${cx - hw} 140.4H${cx + hw}" ${st(shade(C.iron, 0.5), 0.6)}/>`;
    if (fresh && i === 2) b += potPlant(cx - hw + 7, 153, 0.55, 40 + i, P.red) + potPlant(cx + hw - 7, 153, 0.55, 50 + i, '#f2a81c');
  });

  // --- cornice
  b += `<rect x="${X0}" y="84" width="${X1 - X0}" height="9" fill="url(#cs)"/>`;
  b += `<rect x="${X0 - 4}" y="68" width="${X1 - X0 + 8}" height="4" fill="${shade(C.trim, 0.12)}"/>`;
  b += `<rect x="${X0 - 4}" y="72" width="${X1 - X0 + 8}" height="7" fill="url(#trm)"${st(C.trimD, 0.7)}/>`;
  b += `<rect x="${X0 - 2}" y="79" width="${X1 - X0 + 4}" height="5" fill="${shade(C.trimD, -0.3)}"/>`;
  let dent = '';
  for (let x = X0; x < X1; x += 5) dent += `M${x} 79h3v4h-3Z`;
  b += `<path d="${dent}" fill="${C.trim}"/>`;

  // --- front parapet with balustrade
  b += `<rect x="${X0}" y="52" width="${X1 - X0}" height="14" fill="${shade(C.roofD, -0.35)}"/>`;
  const piers = [[X0, 14], [81, 10], [137, 10], [193, 10], [249, 10], [X1 - 14, 14]];
  const bays = [[30, 81], [91, 137], [203, 249], [259, X1 - 14]];
  let bal = '';
  for (const [a, z] of bays) {
    for (let x = a + 2; x < z - 3; x += 5.6) {
      if (!fresh && r() < 0.22) continue;
      bal += `M${f(x + 0.8)} 53h2.4l-.3 2.2c1.5 1.3 2 3.4 1.4 6.2l.7 2.6h-4.4l.7-2.6c-.6-2.8-.1-4.9 1.4-6.2z`;
    }
  }
  b += `<path d="${bal}" fill="${C.trim}"${st(C.trimD, 0.6)}/>`;
  b += `<rect x="${X0}" y="64" width="${X1 - X0}" height="4" fill="url(#trm)"/>`;
  if (fresh) {
    b += `<rect x="${X0 - 1}" y="46" width="${X1 - X0 + 2}" height="4" fill="${shade(C.trim, 0.12)}"/><rect x="${X0 - 1}" y="50" width="${X1 - X0 + 2}" height="3" fill="${C.trimD}"/>`;
  } else {
    b += `<path d="M${X0 - 1} 46H120l3 2 4-2H${X1 + 1}v4H${X0 - 1}Z" fill="${shade(C.trim, 0.05)}"/>`;
    b += `<path d="M${X0 - 1} 50H118l4 3 5-3H${X1 + 1}v3H${X0 - 1}Z" fill="${C.trimD}"/>`;
    b += `<path d="M120 48l2 7-3 4M226 53l-1 6" ${st(shade(C.trimD, -0.5), 0.8)}/>`;
  }
  for (const [x, w] of piers) {
    b += `<rect x="${x}" y="44" width="${w}" height="24" fill="url(#pil)"${st(shade(C.wallD, -0.2), 0.6)}/>`;
    b += `<rect x="${x - 1.5}" y="41.5" width="${w + 3}" height="3.5" fill="${shade(C.trim, 0.1)}"${st(C.trimD, 0.6)}/>`;
  }
  // urn finials on corner piers
  for (const x of [X0 + 7, X1 - 7]) {
    if (!fresh && x > 200) {
      b += `<path d="M${x - 4} 41.5l1-3 3 1 2-2 2 4Z" fill="${C.trimD}"/>`;
      continue;
    }
    b += `<path d="M${x - 3} 41.5h6l-1-2c3-1 3-6 0-8h-4c-3 2-3 7 0 8z" fill="url(#trm)"${st(C.trimD, 0.7)}/>`;
    b += `<circle cx="${x}" cy="29.5" r="2" fill="${shade(C.trim, 0.1)}"${st(C.trimD, 0.6)}/>`;
  }
  // central pediment
  const ped = 'M146 68V48C146 40 156 38 162 34C166 31 168 28 170 22C172 28 174 31 178 34C184 38 194 40 194 48V68Z';
  b += `<path d="${ped}" fill="url(#wl)"${st(shade(C.wallD, -0.3), 0.9)}/>`;
  b += `<path d="M150 66V49C150 43 158 41 164 37C167 35 169 32 170 28C171 32 173 35 176 37C182 41 190 43 190 49V66" fill="none"${st(C.trim, 1.4)}/>`;
  let pet = '';
  for (let k = 0; k < 8; k++) pet += leafD(170, 52, 6.5, 2.2, k * 45);
  b += `<circle cx="170" cy="52" r="8" fill="${shade(C.wall, -0.15)}"/><path d="${pet}" fill="${C.trim}"${st(C.trimD, 0.5)}/><circle cx="170" cy="52" r="2.2" fill="${fresh ? P.red : C.trimD}"/>`;
  b += `<circle cx="170" cy="20" r="2.4" fill="${C.trim}"${st(C.trimD, 0.6)}/>`;
  if (fresh) {
    b += `<path d="M170 19V1" ${st('#5a3a20', 1.4)}/>`;
    b += `<path d="M171 2C178 0 182 5 192 3L189 8L193 13C184 15 179 10 171 13Z" fill="${P.vermilion}"${st(shade(P.vermilion, -0.45), 0.8)}/>`;
    b += `<path d="M172 5C178 4 182 8 188 7" ${st(P.turmeric, 1.6)}/>`;
  }

  // --- string course
  b += `<rect x="${X0 - 3}" y="167" width="${X1 - X0 + 6}" height="3.5" fill="${shade(C.trim, 0.12)}"/>`;
  b += `<rect x="${X0 - 3}" y="170.5" width="${X1 - X0 + 6}" height="6" fill="url(#trm)"${st(C.trimD, 0.6)}/>`;

  // --- ground floor: verandah interior
  b += `<rect x="24" y="176" width="292" height="86" fill="url(#ins)"/>`;
  b += `<rect x="24" y="250" width="292" height="12" fill="url(#flr)"/>`;
  b += `<path d="M24 250H316" ${st(shade(C.inBot, -0.3), 1)}/>`;
  if (fresh) b += `<path d="M40 258H300" ${st('#ffdca0', 0.8)} opacity="0.35"/>`;
  oc.forEach((cx, i) => {
    if (i === 2) {
      // main door
      b += `<path d="M152 251V216a18 18 0 0 1 36 0V251Z" fill="${fresh ? C.trimD : '#5a4c3c'}"/>`;
      if (fresh) {
        b += `<path d="M156 251V217a14 14 0 0 1 28 0V251Z" fill="url(#glow)"/>`;
        b += `<path d="M156 251V217q3 -6 6 -9V251Z" fill="#6a3e20"${st('#3a2010', 0.6)}/><path d="M184 251V217q-3 -6 -6 -9V251Z" fill="#6a3e20"${st('#3a2010', 0.6)}/>`;
        b += `<path d="M158 222h4M158 236h4M178 222h4M178 236h4" ${st('#c9a043', 1)}/>`;
      } else {
        b += `<path d="M156 251V217a14 14 0 0 1 28 0V251Z" fill="#3a2a1c"/><path d="M170 204V251" ${st('#20160e', 1)}/>`;
        b += plank(150, 222, 190, 224, 6, '#8a7052') + plank(150, 238, 190, 236, 6, '#7d6548') + plank(154, 212, 186, 248, 5, '#94785a');
        b += `<path d="${circ(153, 222.5, 0.8)}${circ(187, 223.5, 0.8)}${circ(153, 237.6, 0.8)}${circ(187, 236.4, 0.8)}" fill="#2a2018"/>`;
      }
    } else {
      b += `<path d="M${cx - 10} 244V220a10 10 0 0 1 20 0V244Z" fill="${C.trimD}" opacity="0.6"/>`;
      if (fresh) {
        b += `<path d="M${cx - 8} 244V220a8 8 0 0 1 16 0V244Z" fill="url(#glow)" opacity="0.9"/><path d="M${cx} 212V244M${cx - 8} 228H${cx + 8}" ${st('#6a3e1e', 0.8)}/>`;
      } else {
        b += `<path d="M${cx - 8} 244V220a8 8 0 0 1 16 0V244Z" fill="${C.shutD}"/><path d="M${cx} 212V244" ${st('#1e1a16', 0.8)}/>`;
      }
    }
  });
  if (fresh) b += `<path d="M170 184V194" ${st('#3a2a1a', 0.8)}/>` + hangLantern(170, 194, 1.1);

  // front ground-floor wall with arches
  let arches = `M${X0} 176H${X1}V262H${X0}Z`;
  for (const cx of oc) arches += `M${cx - 22} 262V206A22 22 0 0 1 ${cx + 22} 206V262Z`;
  b += `<path d="${arches}" fill="url(#wl)" fill-rule="evenodd"/>`;
  if (!fresh) b += `<rect x="${X0}" y="226" width="${X1 - X0}" height="36" fill="url(#rise)"/>`;
  // reveals
  let rvD = '', rvL = '', arcT = '', keys = '';
  for (const cx of oc) {
    rvD += `M${cx - 20} 262V206A20 20 0 0 1 ${cx + 20} 206`;
    rvL += `M${cx + 20.5} 210V262`;
    arcT += `M${cx - 24} 206A24 24 0 0 1 ${cx + 24} 206`;
    keys += `M${cx - 4} 181h8l-1.5 6h-5z`;
  }
  b += `<path d="${rvD}" fill="none"${st('#1a120a', 4)} opacity="0.3"/>`;
  b += `<path d="${rvL}" ${st('#fff3d8', 2)} opacity="0.3"/>`;
  b += `<path d="${arcT}" fill="none"${st(C.trim, 3)}/>`;
  b += `<path d="${arcT}" fill="none"${st(C.trimD, 0.7)} transform="translate(0.8 1)"/>`;
  b += `<path d="${keys}" fill="${shade(C.trim, 0.05)}"${st(C.trimD, 0.6)}/>`;
  // piers: shading, capitals, bases, roundels
  let pd = '', cap = '', bas = '', rnd = '';
  for (const p of px) {
    pd += `M${p} 208h12v46h-12Z`;
    cap += `M${p - 2.5} 201h17v6h-17Z`;
    bas += `M${p - 2.5} 253h17v9h-17Z`;
    rnd += circ(p + 6, 189, 4.2);
  }
  b += `<path d="${pd}" fill="url(#pil)"/>`;
  b += `<path d="${cap}${bas}" fill="url(#trm)"${st(C.trimD, 0.7)}/>`;
  b += `<path d="${rnd}" fill="${shade(C.wall, -0.18)}"${st(C.trim, 1.3)}/>`;
  b += `<rect x="${X0}" y="176" width="${X1 - X0}" height="9" fill="url(#cs)"/>`;

  // --- plinth, cheek walls, steps
  b += `<rect x="10" y="261" width="320" height="4" fill="${shade(C.plinth, 0.12)}"/>`;
  b += `<rect x="10" y="265" width="320" height="15" fill="url(#stp)"${st(shade(C.plinth, -0.45), 0.7)}/>`;
  b += `<path d="M10 272.5H330" ${st(shade(C.plinth, -0.35), 0.6)} opacity="0.6"/>`;
  const steps = [[136, 204, 264], [130, 210, 273], [124, 216, 282]];
  for (const [a, z, y] of steps) {
    b += `<rect x="${a}" y="${y}" width="${z - a}" height="3.5" fill="${shade(C.plinth, 0.16)}"/>`;
    b += `<rect x="${a}" y="${y + 3.5}" width="${z - a}" height="6" fill="url(#stp)"${st(shade(C.plinth, -0.45), 0.6)}/>`;
  }
  for (const x of [112, 216]) {
    b += `<rect x="${x}" y="256" width="12" height="4" fill="${shade(C.plinth, 0.15)}"/>`;
    b += `<rect x="${x}" y="260" width="12" height="31" fill="url(#stp)"${st(shade(C.plinth, -0.45), 0.7)}/>`;
  }
  b += `<rect x="10" y="280" width="320" height="2" fill="#2a1a0e" opacity="0.15"/>`;

  if (fresh) {
    // potted plants, bunting
    b += potPlant(118, 257, 0.9, 61, P.red) + potPlant(222, 257, 0.9, 62, '#f2a81c');
    b += potPlant(20, 262, 1.1, 63) + potPlant(320, 262, 1.1, 64);
    b += potPlant(100, 289, 0.8, 65, '#e85a8a') + potPlant(240, 289, 0.8, 66, P.red);
    const cols = [P.red, P.turmeric, P.teal, P.white, P.vermilion, '#e86aa0'];
    const pts = [X0 + 4, 86, 142, 198, 254, X1 - 4];
    let str = '';
    const fl = cols.map(() => '');
    let ci = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], z = pts[i + 1], m = (a + z) / 2;
      str += `M${a} 84Q${m} 100 ${z} 84`;
      for (let k = 1; k < 8; k++) {
        const t = k / 8, x = q(a, m, z, t), y = q(84, 100, 84, t);
        fl[ci % cols.length] += `M${f(x - 2.8)} ${f(y)}L${f(x + 2.8)} ${f(y)}L${f(x)} ${f(y + 6.5)}Z`;
        ci++;
      }
    }
    b += `<path d="${str}" fill="none"${st('#6a4a2a', 0.7)}/>`;
    cols.forEach((c, i) => { b += `<path d="${fl[i]}" fill="${c}"${st(shade(c, -0.4), 0.4)}/>`; });
  } else {
    // decay: peel, damp, cracks, vines, weeds, sapling, leaves
    let dmp = '';
    const rd = rng(91);
    for (const [x, y0, len] of [[34, 92, 40], [62, 92, 22], [124, 92, 34], [204, 92, 46], [258, 92, 26], [304, 92, 38], [150, 184, 24], [244, 184, 30], [96, 168, 16], [226, 168, 22]]) {
      const w = 5 + rd() * 6;
      dmp += `M${x - w} ${y0}C${f(x - w * 0.8)} ${y0 + len * 0.5} ${f(x - 2)} ${y0 + len} ${x + 1} ${y0 + len}C${f(x + 3)} ${f(y0 + len * 0.7)} ${f(x + w * 0.9)} ${y0 + len * 0.4} ${x + w} ${y0}Z`;
    }
    b += `<path d="${dmp}" fill="#3a3020" opacity="0.16"/>`;
    b += `<rect x="${X0}" y="92" width="${X1 - X0}" height="8" fill="#3a3020" opacity="0.12"/>`;
    b += peel(98, 126, 9, 7, 3, C.trim) + peel(286, 192, 8, 6, 5, C.trim) + peel(312, 232, 6, 10, 7, C.trim) + peel(60, 273, 12, 4, 9, C.plinth) + peel(212, 100, 6, 5, 11, C.trim) + peel(92, 28, 7, 6, 13, C.trim) + peel(36, 190, 7, 5, 15, C.trim);
    b += `<path d="M208 112l-3 6 2 5-4 7 1 5M132 178l3 7-2 5 3 8M300 266l-4 6 1 6M60 60l2 4-3 3M176 26l-3 5 2 4" fill="none"${st('#4a3a28', 0.8)}/>`;
    // cobweb
    b += `<path d="M36 208l10 2M36 208l6 8M36 208l2 10M40 209q2 3 0 6M44 210q-1 4-4 5" fill="none"${st('#e8e4da', 0.5)} opacity="0.7"/>`;
    b += vine([[12, 290], [18, 262], [24, 236], [20, 212], [28, 188], [24, 160], [30, 134], [38, 112], [50, 96]], 31, 4.2);
    b += vine([[28, 188], [44, 180], [56, 184]], 32, 3.6);
    b += vine([[328, 290], [320, 262], [314, 232], [320, 204], [312, 178], [318, 148], [306, 118], [314, 92], [304, 70], [296, 56]], 33, 4.2);
    b += vine([[230, 68], [232, 82], [228, 96], [234, 108]], 34, 3.4);
    // peepal sapling on parapet
    b += `<path d="M272 47c-1-6 2-10 1-16M273 38c4-3 6-4 10-4" fill="none"${st('#6a4a2a', 1.2)}/>`;
    b += `<path d="${leafD(273, 31, 9, 3.5, -100)}${leafD(283, 34, 8, 3.2, -30)}${leafD(272, 40, 7, 3, 200)}${leafD(277, 36, 7, 3, -60)}" fill="${P.leaf}"${st(P.leafDark, 0.6)}/>`;
    b += weeds(56, 47, 0.5, 41) + weeds(132, 47, 0.45, 42) + weeds(300, 68, 0.5, 43) + weeds(98, 68, 0.45, 44);
    b += weeds(40, 290, 1, 45, true) + weeds(104, 291, 0.9, 46) + weeds(236, 291, 0.9, 47, true) + weeds(300, 290, 1, 48) + weeds(168, 285, 0.6, 49) + weeds(208, 273, 0.5, 50);
    b += rubble(268, 292, 5, 18, 51, C.plinth, 0.8);
    // fallen leaves on steps
    let fl = '';
    const rr = rng(52);
    for (let i = 0; i < 12; i++) fl += leafD(130 + rr() * 80, 266 + rr() * 22, 3, 1.3, rr() * 360);
    b += `<path d="${fl}" fill="#9a6a34" opacity="0.85"/>`;
    // broken urn on right cheek wall / fallen
    b += `<path d="M118 256c-3-2-3-7 1-9h3c3 2 3 7 0 9Z" fill="${C.trim}"${st(C.trimD, 0.6)}/>`;
    // dusty haze
    b += `<rect x="0" y="0" width="${W}" height="${H}" fill="#9a8f7a" opacity="0.06"/>`;
  }
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
// KITCHEN — do-chala hut (200 x 170 / ruin 200 x 150)
// ---------------------------------------------------------------
function kitchen(ruin) {
  const W = 200, H = ruin ? 150 : 170, dy = 170 - H;
  const mud = '#a5714a', mudL = '#c48f62', mudD = '#76492c';
  let defs = lin('mw', [[0, mudL], [0.6, mud], [1, mudD]], { x2: 1, y2: 0.5 }) +
    lin('pl', [[0, shade(mudL, 0.1)], [1, mud]]) +
    lin('pf', [[0, mud], [1, mudD]]) +
    rad('br', [[0, '#fff0b0'], [0.35, P.gold], [1, '#8a6420']], { cx: 0.35, cy: 0.35, r: 0.7 }) +
    rad('fire', [[0, '#fff2a0'], [0.5, '#ff9a2a'], [1, '#a8301a']]) +
    lin('smk', [[0, '#e8e4dc', 0], [0.3, '#e8e4dc', 0.6], [1, '#d8d4cc', 0.15]]) +
    lin('cs', [[0, '#2a1a0e', 0.45], [1, '#2a1a0e', 0]]);
  let b = shadow(100, 160, 96, 12);

  // plinth (dawa)
  const plTop = ruin
    ? 'M26 140L48 137L60 140L84 136L120 138L150 136L174 140L172 148L28 148Z'
    : 'M30 138H170Q176 138 176 144V148H24V144Q24 138 30 138Z';
  b += `<path d="${plTop}" fill="url(#pl)"/>`;
  b += `<path d="${ruin ? 'M28 148H172L170 156L150 158L140 155L120 159L90 156L60 159L30 156Z' : 'M24 148H176V156Q176 160 170 160H30Q24 160 24 156Z'}" fill="url(#pf)"${st(shade(mudD, -0.4), 0.8)}/>`;
  // alpona border on plinth face
  let ap = '', dots = '';
  for (let x = 30; x < 172; x += 9) {
    ap += leafD(x, 156, 6, 2, -90) + leafD(x + 4.5, 151.5, 4, 1.4, 90);
    dots += circ(x + 4.5, 157, 0.8);
  }
  b += `<g opacity="${ruin ? 0.3 : 1}"><path d="${ap}" fill="#fbf4e2"/><path d="${dots}" fill="#fbf4e2"/></g>`;

  // walls
  if (!ruin) {
    b += `<rect x="40" y="86" width="120" height="54" fill="url(#mw)"${st(shade(mudD, -0.4), 0.8)}/>`;
  } else {
    b += `<path d="M40 140V126L48 128L56 118L66 121L74 108L84 104L92 96H160V140Z" fill="url(#mw)"${st(shade(mudD, -0.4), 0.8)}/>`;
  }
  // mud texture
  b += `<path d="M48 132q10-2 20 0M118 128q12-2 22 1M128 112q8-1 16 1M52 124q6-1 12 0" fill="none"${st(mudD, 0.8)} opacity="0.5"/>`;
  // alpona on wall: lotus roundels + vine
  const lotus = (x, y, s) => {
    let p = '';
    for (let k = 0; k < 8; k++) p += leafD(x, y, 7 * s, 2.4 * s, k * 45 + 22.5);
    return p + circ(x, y, 2 * s);
  };
  let wa = lotus(62, 122, 1) + lotus(138, 122, 1);
  for (let y = 108; y < 138; y += 6) wa += leafD(84, y, 4, 1.5, -60) + leafD(116, y, 4, 1.5, 240);
  b += `<path d="${wa}" fill="#fbf4e2" opacity="${ruin ? 0.25 : 0.95}"/>`;
  b += `<path d="M84 104V140M116 104V140" ${st('#fbf4e2', 0.9)} opacity="${ruin ? 0.25 : 0.95}"/>`;
  // door
  b += `<rect x="88" y="102" width="24" height="38" fill="#5a3a22"${st('#3a2414', 0.9)}/>`;
  b += `<rect x="91" y="105" width="18" height="35" fill="#24160c"/>`;
  if (!ruin) {
    b += `<path d="M91 105L99 108V140L91 140Z" fill="#7a5232"${st('#3a2414', 0.6)}/>`;
    b += `<path d="M94 112v20" ${st('#9a7048', 0.7)}/>`;
  } else {
    b += plank(86, 118, 114, 112, 5, '#7a6a52') + plank(88, 130, 113, 132, 4, '#6e5e48');
  }
  // eave shadow on wall
  b += `<rect x="40" y="86" width="120" height="24" fill="url(#cs)"/>`;

  // roof
  let T;
  if (!ruin) {
    T = thatch('th', { x0: 10, x1: 190, rx0: 40, rx1: 160, ry: 30, rs: 13, ey: 100, ed: 13, th: 7, seed: 7 });
    defs += T.defs;
    b += T.body;
  } else {
    T = thatch('th', { x0: 14, x1: 188, rx0: 44, rx1: 160, ry: 58, rs: -5, ey: 104, ed: 9, th: 6, seed: 8, col: '#b89a5e', ruin: true });
    defs += T.defs;
    b += `<g transform="rotate(7 176 100)">${T.body}${thatchHole('h1', 76, 74, 16, 9, 3, -7)}${thatchHole('h2', 136, 84, 11, 7, 4, -7)}</g>`;
    // fallen thatch heap at left
    b += `<path d="M10 150Q20 130 42 134Q58 136 64 152Z" fill="#a88a50"${st('#6a5430', 0.9)}/>`;
    b += `<path d="M16 148l8-12M24 150l6-14M34 151l4-15M44 151l2-13M52 152l-2-12" ${st('#d2b878', 0.8)}/>`;
  }

  // verandah posts
  if (!ruin) {
    b += pole(30, 147, 30, 110, 4, P.bamboo, 12) + pole(170, 147, 170, 110, 4, P.bamboo, 12);
  } else {
    b += pole(170, 147, 166, 108, 4, '#a09a5a', 12);
    b += pole(6, 156, 112, 132, 4, '#9a9456', 16);
  }

  // brass pots on the plinth
  if (!ruin) {
    b += kolshi(66, 145, 7, 'br') + kolshi(79, 146, 5, 'br');
    b += `<path d="M48 146h12l-2-6h-8Z" fill="url(#br)"${st('#6a4c1c', 0.7)}/>`;
    // dried chillies hanging under eave
    b += `<path d="M52 108V128" ${st('#6a4a2a', 0.7)}/>`;
    let ch = '';
    for (let y = 112; y < 128; y += 3.5) ch += leafD(52, y, 5, 1.4, 120) + leafD(52, y + 1.6, 5, 1.4, 60);
    b += `<path d="${ch}" fill="${P.red}"${st(P.maroon, 0.4)}/>`;
  } else {
    b += `<g transform="rotate(80 70 146)">${kolshi(70, 146, 6.5, 'br', true)}</g>`;
    b += `<path d="M80 152l5-4 3 3-2 4Z" fill="#8a6a3a"/>`;
  }

  // chula oven (right front)
  if (!ruin) {
    b += shadow(183, 163, 16, 4);
    b += `<path d="M168 163Q168 146 183 145Q198 146 198 163Z" fill="#a8683c"${st('#5a3218', 0.9)}/>`;
    b += `<path d="M171 158Q173 149 181 148" fill="none"${st('#d09466', 1.2)}/>`;
    b += `<path d="M177 163V157Q183 151 189 157V163Z" fill="url(#fire)"/>`;
    b += `<ellipse cx="183" cy="145" rx="9" ry="3" fill="#3a2a1e"/>`;
    b += `<path d="M175 144Q175 134 183 134Q191 134 191 144Z" fill="#2c2420"${st('#141010', 0.7)}/>`;
    b += `<path d="M178 139q2-3 5-3" fill="none"${st('#6a625a', 1)}/>`;
    b += `<ellipse cx="183" cy="134" rx="5" ry="1.6" fill="#3e3630"/>`;
    b += `<path d="M184 131C178 122 190 116 184 106C179 98 188 92 186 82" fill="none" stroke="url(#smk)" stroke-width="6" stroke-linecap="round"/>`;
    b += `<path d="M185 128C181 120 191 114 186 104C182 96 190 90 189 80" fill="none"${st('#ffffff', 1.4)} opacity="0.35"/>`;
    // firewood
    b += plank(158, 160, 172, 156, 3, '#7a5232') + plank(160, 163, 174, 161, 3, '#8a6240');
  } else {
    b += `<path d="M168 163Q168 150 176 148L182 152L186 147Q196 150 198 163Z" fill="#8f6a4c"${st('#5a3a22', 0.9)}/>`;
    b += `<path d="M178 163V158Q183 154 188 158V163Z" fill="#2a1c14"/>`;
    b += rubble(186, 165, 5, 18, 21, '#8f6a4c', 0.8);
    b += `<path d="M150 163q4-6 10-5l2 5Z" fill="#2c2420"/>`;
  }

  if (ruin) {
    b += rubble(52, 152, 8, 34, 22, '#9a6e48');
    b += weeds(24, 160, 1.1, 23, true) + weeds(62, 159, 0.9, 24) + weeds(118, 160, 1, 25, true) + weeds(150, 160, 0.8, 26) + weeds(194, 164, 0.9, 27);
    b += weeds(100, 141, 0.6, 28) + weeds(140, 141, 0.7, 29);
    b += vine([[158, 140], [154, 124], [158, 110], [150, 98]], 30, 3.5);
  }
  return svg(W, H, dy ? `<g transform="translate(0 ${-dy})">${b}</g>` : b, defs);
}

// ---------------------------------------------------------------
// BAMBOO YARD (200 x 170 / ruin 200 x 140)
// ---------------------------------------------------------------
function bambooClump(ruin) {
  const r = rng(ruin ? 71 : 70);
  let culms = '', leavesD = '', leavesM = '', leavesL = '', dry = '';
  const stems = ruin
    ? [[70, 120, 64, 70], [82, 120, 78, 50], [96, 120, 104, 76], [110, 120, 122, 60], [124, 120, 140, 82]]
    : [[62, 120, 28, 18], [70, 120, 48, 8], [80, 120, 70, 4], [90, 120, 92, 2], [100, 120, 112, 6], [110, 120, 134, 10], [120, 120, 156, 22], [128, 120, 172, 40], [74, 120, 58, 30], [116, 120, 142, 34]];
  let o = '';
  stems.forEach(([x0, y0, x1, y1], i) => {
    const col = ruin && i % 2 ? '#a89a5a' : i % 3 === 0 ? '#9fb556' : '#86a24a';
    const mx = (x0 + x1) / 2 - (x1 - x0) * 0.15, my = (y0 + y1) / 2;
    o += `<path d="M${x0} ${y0}Q${f(mx)} ${f(my)} ${x1} ${y1}" fill="none"${st(shade(col, -0.5), 4.6)}/>`;
    o += `<path d="M${x0} ${y0}Q${f(mx)} ${f(my)} ${x1} ${y1}" fill="none"${st(col, 3.2)}/>`;
    culms += `M${x0 - 0.8} ${y0}Q${f(mx - 0.8)} ${f(my)} ${x1 - 0.8} ${y1}`;
    for (let t = 0.12; t < 1; t += 0.14) {
      const x = q(x0, mx, x1, t), y = q(y0, my, y1, t);
      culms += `M${f(x - 2)} ${f(y)}h4`;
      // leaf sprays from nodes in upper half
      if (t > 0.3 && !(ruin && r() < 0.5)) {
        for (let k = 0; k < (ruin ? 3 : 5); k++) {
          const a = (x1 > 100 ? -10 : 190) + (r() - 0.5) * 120 + (r() < 0.5 ? 25 : -25);
          const l = 9 + r() * 7;
          const d = leafD(x, y, l, 1.8, a);
          if (ruin && r() < 0.5) dry += d;
          else { const z = r(); if (z < 0.4) leavesD += d; else if (z < 0.78) leavesM += d; else leavesL += d; }
        }
      }
    }
  });
  if (ruin) {
    // broken snapped culms
    o += `<path d="M138 120L142 92L156 98" fill="none"${st('#5a5030', 4.6)}/><path d="M138 120L142 92L156 98" fill="none"${st('#b0a066', 3)}/>`;
    o += `<path d="M58 120L54 96L40 104" fill="none"${st('#5a5030', 4.6)}/><path d="M58 120L54 96L40 104" fill="none"${st('#a8985c', 3)}/>`;
  }
  return `<path d="${leavesD}" fill="${P.leafDark}"/>` + o +
    `<path d="${culms}" fill="none"${st('#d6e08a', 0.8)} opacity="0.75"/>` +
    `<path d="${leavesM}" fill="${P.leaf}"/><path d="${leavesL}" fill="${P.leafLight}"/>` +
    (dry ? `<path d="${dry}" fill="#b89a58"/>` : '');
}

function bamboo(ruin) {
  const W = 200, H = ruin ? 140 : 170, dy = 170 - H;
  let defs = lin('stump', [[0, '#b98a5a'], [1, '#6a4428']], { x2: 1, y2: 0.3 }) + rad('rings', [[0, '#e8c896'], [1, '#c09060']]) +
    lin('gnd', [[0, '#6a5a3a', 0], [1, '#6a5a3a', 0.35]]);
  let b = shadow(100, 158, 96, 14);
  b += `<ellipse cx="96" cy="122" rx="44" ry="8" fill="#4a3a22" opacity="0.35"/>`;
  b += bambooClump(ruin);
  // young shoots at base
  b += `<path d="M70 124l3-12 3 12ZM104 124l2-9 3 9ZM120 124l3-11 2 11Z" fill="${ruin ? '#8a7a44' : '#7c8a3a'}"${st('#4a4a20', 0.6)}/>`;

  const dryC = '#c8b072', grnC = '#b8b866';
  if (!ruin) {
    // trestles (X frames)
    b += pole(40, 158, 66, 116, 3.4, '#a88a50', 14) + pole(66, 158, 40, 116, 3.4, '#a88a50', 14);
    b += pole(136, 158, 162, 116, 3.4, '#a88a50', 14) + pole(162, 158, 136, 116, 3.4, '#a88a50', 14);
    // stacked cut poles: pyramid seen from the front, hollow cut ends at right
    const rows = [[142, 4], [135.5, 3], [129, 2], [122.5, 1]];
    rows.forEach(([y, n], ri) => {
      b += `<rect x="${26 + ri * 4}" y="${y + 2.5}" width="${150 - ri * 6}" height="2" fill="#2a2010" opacity="0.35"/>`;
      b += cutPole(26 + ri * 4, 176 - ri * 2, y, 6.6, ri % 2 ? dryC : grnC);
    });
    let ends = '', holes = '';
    rows.forEach(([y, n], ri) => {
      for (let k = 0; k < n; k++) {
        const x = 176 - ri * 2 + 3.4 + k * 6.8 - (n - 1) * 3.4 + ri * 1.2;
        ends += circ(x, y, 3.3);
        holes += circ(x + 0.3, y + 0.2, 1.3);
      }
    });
    b += `<path d="${ends}" fill="#ecdca4"${st('#6a5a2a', 0.8)}/><path d="${holes}" fill="#5a4620"/>`;
    // tie rope
    b += `<path d="M56 119V145M146 119V145" ${st('#5a3a18', 2.4)}/><path d="M56 119V145M146 119V145" ${st('#b08850', 1.2)}/>`;
    // leaning split bamboo bundle
    b += pole(12, 160, 22, 96, 2.6, dryC, 16) + pole(18, 160, 26, 98, 2.6, grnC, 16);
    b += `<path d="M14 118h12" ${st('#7a5a30', 1.6)}/>`;
    // chopping block with dao
    b += shadow(160, 165, 20, 5);
    b += `<path d="M144 162V148H176V162Q160 168 144 162Z" fill="url(#stump)"${st('#4a2e18', 0.9)}/>`;
    b += `<ellipse cx="160" cy="148" rx="16" ry="5.5" fill="url(#rings)"${st('#6a4428', 0.9)}/>`;
    b += `<ellipse cx="160" cy="148" rx="9" ry="3" fill="none"${st('#a87a4a', 0.6)}/><ellipse cx="160" cy="148" rx="4" ry="1.4" fill="none"${st('#a87a4a', 0.6)}/>`;
    b += `<path d="M150 151v9M158 152v10M170 151v9" ${st('#4a2e18', 0.6)} opacity="0.6"/>`;
    // dao: curved blade stuck in block + wooden handle
    b += `<path d="M156 149L150 132Q156 126 166 130L164 148Z" fill="#9aa2a6"${st('#3a4044', 0.9)}/>`;
    b += `<path d="M152 133Q157 129 165 131" fill="none"${st('#e6ecee', 1)}/>`;
    b += `<path d="M164 136L180 126" ${st('#3a2414', 4.4)}/><path d="M164 136L180 126" ${st('#8a5a30', 3)}/><path d="M166 134L172 130" ${st('#c08850', 0.9)}/>`;
    // chips
    let chips = '';
    const r = rng(77);
    for (let i = 0; i < 10; i++) chips += leafD(132 + r() * 56, 160 + r() * 8, 3.4, 1.2, r() * 180);
    b += `<path d="${chips}" fill="#e2c890"${st('#8a6a3a', 0.4)}/>`;
    b += weeds(186, 160, 0.7, 78) + weeds(30, 162, 0.6, 79);
  } else {
    // collapsed trestle + scattered poles
    b += pole(36, 158, 62, 128, 3.4, '#9a8458', 14) + pole(30, 156, 80, 150, 3.4, '#8a7650', 14);
    b += pole(146, 158, 160, 126, 3.4, '#9a8458', 14);
    b += pole(20, 150, 150, 160, 5, '#b4a476', 22) + pole(56, 140, 178, 152, 5, '#a89868', 22) + pole(90, 162, 196, 144, 5, '#bcae80', 22);
    b += pole(110, 136, 160, 126, 4, '#a2946a', 20);
    // overturned block (on its side) & rusty dao on ground
    b += `<path d="M150 164L146 150Q146 144 152 144H170L174 158Q174 164 168 164Z" fill="#6e5236"${st('#3a2a18', 0.9)}/>`;
    b += `<ellipse cx="148" cy="157" rx="4" ry="7" fill="#9a8060"${st('#4a3420', 0.8)}/>`;
    b += `<path d="M150 146h14" ${st('#5a7a3a', 2)} opacity="0.7"/>`;
    b += `<path d="M176 166L186 161Q192 160 192 164L180 168Z" fill="#8a5a3a"${st('#4a2a18', 0.7)}/><path d="M168 168L176 166" ${st('#4a3020', 2.4)}/>`;
    b += weeds(22, 160, 1.1, 80, true) + weeds(70, 162, 1, 81) + weeds(110, 165, 1.1, 82, true) + weeds(140, 150, 0.8, 83) + weeds(188, 154, 1, 84) + weeds(52, 128, 0.9, 85) + weeds(130, 126, 0.8, 86, false, true);
    b += vine([[24, 150], [40, 140], [60, 138], [80, 148]], 87, 3.5);
    let dl = '';
    const r = rng(88);
    for (let i = 0; i < 14; i++) dl += leafD(20 + r() * 170, 140 + r() * 26, 6, 1.4, r() * 360);
    b += `<path d="${dl}" fill="#b89a58" opacity="0.9"/>`;
  }
  return svg(W, H, dy ? `<g transform="translate(0 ${-dy})">${b}</g>` : b, defs);
}

// ---------------------------------------------------------------
// KITCHEN GARDEN / TEA PLOT (200 x 140 / ruin 200 x 120)
// ---------------------------------------------------------------
function teaBush(x, y, s, seed, wild) {
  if (wild) return foliage(x, y - 7 * s, 12 * s, 9 * s, seed, '#5a7a3a', 10) + weeds(x + 6, y, 0.6 * s, seed + 1, false, true);
  const r = rng(seed);
  let o = `<ellipse cx="${f(x)}" cy="${f(y - 5 * s)}" rx="${f(13 * s)}" ry="${f(7 * s)}" fill="#24462a"/>`;
  o += `<path d="M${f(x - 13 * s)} ${f(y - 6 * s)}Q${f(x - 13 * s)} ${f(y - 13 * s)} ${f(x)} ${f(y - 13 * s)}Q${f(x + 13 * s)} ${f(y - 13 * s)} ${f(x + 13 * s)} ${f(y - 6 * s)}Q${x} ${f(y - 1 * s)} ${f(x - 13 * s)} ${f(y - 6 * s)}Z" fill="#3a6a3a"/>`;
  o += `<ellipse cx="${f(x - 1)}" cy="${f(y - 11.5 * s)}" rx="${f(11.5 * s)}" ry="${f(3.6 * s)}" fill="#4f8a44"/>`;
  let tips = '', lv = '';
  for (let i = 0; i < 8; i++) {
    const tx = x + (r() - 0.5) * 20 * s, ty = y - 11.5 * s + (r() - 0.5) * 4 * s;
    tips += leafD(tx, ty, 3.2 * s, 1.2 * s, -90 + (r() - 0.5) * 60);
  }
  for (let i = 0; i < 10; i++) lv += leafD(x + (r() - 0.5) * 22 * s, y - 4 * s - r() * 7 * s, 3.6 * s, 1.4 * s, (r() - 0.5) * 360);
  o += `<path d="${lv}" fill="#2f5a30" opacity="0.8"/><path d="${tips}" fill="#a8d870"/>`;
  return o;
}

function garden(ruin) {
  const W = 200, H = ruin ? 120 : 140, dy = 140 - H;
  let defs = rad('gp', [[0, ruin ? '#7a6a44' : '#9a7a50', 0.6], [0.7, ruin ? '#7a6a44' : '#9a7a50', 0.4], [1, '#9a7a50', 0]]) + lin('soil', [[0, '#7a5232'], [1, '#5a3a22']]) + lin('edge', [[0, '#b08050'], [1, '#7a5232']]) +
    rad('clay', [[0, '#e48a5a'], [0.5, P.terracotta], [1, '#7a3218']], { cx: 0.35, cy: 0.35, r: 0.75 }) +
    rad('gourd', [[0, '#e6f2b8'], [0.6, '#a8c870'], [1, '#6a8a40']], { cx: 0.35, cy: 0.3, r: 0.8 });
  let b = shadow(100, 134, 98, 9, 0.7);
  b += `<ellipse cx="100" cy="92" rx="104" ry="52" fill="url(#gp)"/>`;
  // beds
  const beds = [[12, 120, 58, 80], [12, 120, 92, 118]]; // x0,x1,yTop,yFace
  for (const [x0, x1, yt, yf] of beds) {
    if (!ruin) {
      b += `<path d="M${x0} ${yt}H${x1}L${x1 + 2} ${yf - 6}H${x0 - 2}Z" fill="url(#soil)"/>`;
      let fur = '';
      for (let yy = yt + 5; yy < yf - 8; yy += 5) fur += `M${x0 + 3} ${yy}H${x1 - 3}`;
      b += `<path d="${fur}" ${st('#a07048', 0.8)} opacity="0.5"/>`;
      b += `<rect x="${x0 - 2}" y="${yf - 6}" width="${x1 - x0 + 4}" height="7" fill="url(#edge)"${st('#4a2e18', 0.7)}/>`;
      let bj = '';
      for (let xx = x0 + 6; xx < x1; xx += 10) bj += `M${xx} ${yf - 6}v7`;
      b += `<path d="${bj}M${x0 - 2} ${yf - 3}H${x1 + 2}" ${st('#5a3a22', 0.6)} opacity="0.7"/>`;
    } else {
      b += `<path d="M${x0 + 4} ${yt + 4}Q${(x0 + x1) / 2} ${yt - 2} ${x1 - 6} ${yt + 6}L${x1} ${yf - 4}Q${(x0 + x1) / 2} ${yf - 1} ${x0} ${yf - 4}Z" fill="#6a5034"/>`;
      b += `<path d="M${x0} ${yf - 4}l14 1 4 3 20-2M${x1 - 30} ${yf - 3}l12 0" ${st('#8a6a44', 3)}/>`;
    }
  }
  // tea bushes
  const bushes = [[30, 76], [62, 77], [96, 76], [30, 110], [62, 111], [96, 110]];
  bushes.forEach(([x, y], i) => {
    if (ruin && (i === 2 || i === 4)) { b += `<path d="M${x - 3} ${y}l2-6 2 6M${x + 2} ${y}l1-4" ${st('#6a5034', 1.4)}/>`; return; }
    b += teaBush(x, y, ruin ? 0.9 : 1, 100 + i, ruin);
  });

  // trellis with gourd vines (right)
  if (!ruin) {
    b += pole(136, 124, 136, 26, 3.6, '#a8904e', 18) + pole(186, 124, 186, 26, 3.6, '#a8904e', 18);
    b += pole(130, 30, 192, 30, 3.2, '#b49a58', 20);
    let lat = '';
    for (let k = 0; k < 4; k++) lat += `M${136 + k * 12.5} 30L${136 + (k + 1) * 12.5} 72M${136 + (k + 1) * 12.5} 30L${136 + k * 12.5} 72`;
    lat += 'M136 72H186M136 51H186';
    b += `<path d="${lat}" ${st('#6a5430', 2.2)}/><path d="${lat}" ${st('#c8b070', 1.1)}/>`;
    // vines + big round gourd leaves
    b += `<path d="M150 124C140 104 152 92 146 74C142 60 152 46 160 34M174 124C182 104 170 90 176 70C180 54 172 42 180 32" fill="none"${st('#4a6a2a', 1.3)}/>`;
    const r = rng(120);
    let lvD = '', lvL = '';
    for (let i = 0; i < 22; i++) {
      const x = 138 + r() * 48, y = 30 + r() * 80, rr = 4 + r() * 3.5;
      if (r() < 0.55) lvD += circ(x, y, rr); else lvL += circ(x - 1, y - 1, rr * 0.85);
    }
    b += `<path d="${lvD}" fill="#3e6e32"/><path d="${lvL}" fill="#6aa04a"/>`;
    // hanging bottle gourds
    for (const [x, y, s] of [[150, 82, 1], [172, 90, 1.15], [162, 64, 0.8]]) {
      b += `<path d="M${x} ${y - 6 * s}V${y - 10 * s}" ${st('#4a6a2a', 1)}/>`;
      b += `<path d="M${x} ${y - 6 * s}C${x - 3 * s} ${y - 6 * s} ${x - 3 * s} ${y} ${x - 5.5 * s} ${y + 6 * s}C${x - 8 * s} ${y + 14 * s} ${x + 8 * s} ${y + 14 * s} ${x + 5.5 * s} ${y + 6 * s}C${x + 3 * s} ${y} ${x + 3 * s} ${y - 6 * s} ${x} ${y - 6 * s}Z" fill="url(#gourd)"${st('#4a6a2a', 0.8)}/>`;
    }
    // white gourd flowers
    let fl = '';
    for (const [x, y] of [[144, 44], [182, 58], [158, 100], [178, 40]]) for (let k = 0; k < 5; k++) fl += leafD(x, y, 3.2, 1.6, k * 72);
    b += `<path d="${fl}" fill="#fbf7ee"${st('#c8c0a8', 0.3)}/>`;
    // clay water pot (kolshi) + small cup
    b += shadow(127, 132, 11, 3);
    b += `<ellipse cx="127" cy="123" rx="9" ry="8.5" fill="url(#clay)"${st('#5a2410', 0.9)}/>`;
    b += `<rect x="123.5" y="111" width="7" height="5" fill="${P.terracotta}"${st('#5a2410', 0.7)}/>`;
    b += `<ellipse cx="127" cy="111" rx="5" ry="1.8" fill="#d8784a"${st('#5a2410', 0.7)}/><ellipse cx="127" cy="111" rx="3" ry="1" fill="#3a1a0c"/>`;
    b += `<path d="M120 122q7 4 14 0" fill="none"${st('#f3d6b4', 1)} opacity="0.7"/>`;
    b += weeds(196, 128, 0.6, 121, true) + weeds(8, 124, 0.5, 122, true);
  } else {
    // fallen trellis & poles
    b += pole(136, 124, 128, 54, 3.6, '#988456', 18);
    b += pole(150, 130, 196, 96, 3.6, '#8f7c52', 18);
    b += pole(130, 112, 192, 122, 3, '#a28e5e', 20);
    b += `<path d="M140 120L170 100M150 126L182 104M160 128L190 110" ${st('#7a6a44', 1.6)}/>`;
    b += foliage(170, 112, 18, 9, 123, '#6a7a3a', 9);
    // broken pot shards
    b += `<path d="M116 126Q116 116 124 115L127 121L122 126Z" fill="${P.terracotta}"${st('#5a2410', 0.8)}/>`;
    b += `<path d="M128 128L132 120Q138 122 137 128Z" fill="#a85230"${st('#5a2410', 0.8)}/><path d="M110 129l5-3 2 3Z" fill="#a85230"/>`;
    b += weeds(18, 120, 1.1, 124, true) + weeds(60, 120, 1.2, 125) + weeds(98, 118, 1, 126, true) + weeds(42, 88, 1, 127) + weeds(84, 88, 0.9, 128, true) + weeds(140, 96, 1, 129) + weeds(190, 128, 1, 130);
  }
  return svg(W, H, dy ? `<g transform="translate(0 ${-dy})">${b}</g>` : b, defs);
}

// ---------------------------------------------------------------
// COWSHED (200 x 165 / ruin 200 x 140)
// ---------------------------------------------------------------
function cow(x, y, s) {
  const br = '#8a4a28', brD = '#5a2c14', wh = '#f2eadb';
  const T = (d) => `transform="translate(${x} ${y}) scale(${s})"`;
  let o = shadow(x, y, 30 * s, 5 * s);
  o += `<g ${T()}>`;
  // far legs
  o += `<path d="M-18 -14L-17 -1H-14L-13 -14ZM16 -14L17 -1H20L20 -14Z" fill="${brD}"/>`;
  // tail
  o += `<path d="M29 -28Q34 -18 32 -6" fill="none"${st(brD, 1.4)}/><path d="M31 -8l-1.5 5 3.5-.5Z" fill="#2a1a10"/>`;
  // body
  const body = 'M-22 -36Q-4 -40 20 -36Q31 -34 30 -24Q30 -14 24 -12L20 -12Q4 -8 -14 -12L-20 -13Q-28 -18 -27 -28Q-26 -34 -22 -36Z';
  o += `<clipPath id="cowc"><path d="${body}"/></clipPath>`;
  o += `<path d="${body}" fill="url(#cowg)"${st(brD, 0.9)}/>`;
  o += `<g clip-path="url(#cowc)"><path d="M-14 -12Q-10 -24 0 -22Q8 -26 14 -18Q18 -14 14 -10ZM8 -40Q14 -30 22 -32Q26 -38 24 -40Z" fill="${wh}"/></g>`;
  o += `<path d="M-18 -33Q0 -37 18 -33" fill="none"${st('#c08458', 1.2)} opacity="0.7"/>`;
  // hump
  o += `<path d="M-25 -33Q-24 -43 -15 -38L-14 -35Z" fill="${br}"${st(brD, 0.8)}/>`;
  // near legs
  o += `<path d="M-22 -16L-21 -1H-17L-15 -16ZM12 -16L13 -1H17L19 -16Z" fill="${br}"${st(brD, 0.7)}/>`;
  o += `<path d="M-21.5 -4h4.6M12.6 -4h4.6" ${st(wh, 2.4)}/><path d="M-21.6 -1h4.8M12.8 -1h4.8" ${st('#2a1a10', 1.6)}/>`;
  // dewlap + neck + head
  o += `<path d="M-26 -30Q-30 -18 -24 -14L-20 -16Z" fill="${shade(br, 0.1)}"${st(brD, 0.7)}/>`;
  o += `<path d="M-24 -35Q-32 -40 -38 -36L-45 -24Q-47 -18 -42 -17Q-38 -17 -36 -22L-30 -27Q-26 -27 -23 -24Z" fill="url(#cowg)"${st(brD, 0.9)}/>`;
  o += `<path d="M-38 -34L-43 -23" ${st(wh, 2.6)}/>`;
  o += `<ellipse cx="-43" cy="-19" rx="3" ry="2.2" fill="#c89a8a"${st(brD, 0.6)}/>`;
  o += `<circle cx="-36" cy="-30" r="1.2" fill="#1a100a"/><circle cx="-36.4" cy="-30.4" r="0.4" fill="#fff"/>`;
  o += `<path d="M-33 -36L-27 -34L-31 -31Z" fill="${shade(br, -0.1)}"${st(brD, 0.6)}/>`;
  o += `<path d="M-36 -37Q-37 -42 -34 -44M-33 -37Q-31 -41 -29 -42" fill="none"${st('#e8dcc0', 1.6)}/>`;
  o += `</g>`;
  return o;
}

function cowshed(ruin) {
  const W = 200, H = ruin ? 140 : 165, dy = 165 - H;
  let defs = lin('cowg', [[0, '#b0683a'], [1, '#6e3a1c']], { x2: 0.4, y2: 1 }) + lin('shd', [[0, '#2a1a0e', 0.5], [1, '#2a1a0e', 0.15]]) +
    lin('wat', [[0, '#8fb0a4'], [1, '#4f7468']]) + lin('stn', [[0, '#b0a896'], [1, '#7a7264']]) +
    lin('mat', [[0, '#a8884e'], [1, '#7a6036']]);
  let b = shadow(100, 156, 98, 12);
  // floor under roof
  b += `<path d="M24 120H176L188 154H12Z" fill="#7a5a38" opacity="0.5"/>`;
  b += `<path d="M24 120H176L188 154H12Z" fill="url(#shd)"/>`;
  if (!ruin) {
    // back posts + mat wall
    b += pole(34, 122, 34, 58, 3.6, '#9a8650', 16) + pole(166, 122, 166, 58, 3.6, '#9a8650', 16);
    b += `<rect x="34" y="78" width="132" height="44" fill="url(#mat)"/>`;
    let wv = '';
    for (let x = 38; x < 166; x += 6) wv += `M${x} 78v44`;
    for (let y = 82; y < 122; y += 5) wv += `M34 ${y}h132`;
    b += `<path d="${wv}" ${st('#5a4426', 0.6)} opacity="0.5"/>`;
    b += `<rect x="34" y="78" width="132" height="44" fill="#2a1a0e" opacity="0.35"/>`;
    // hay pile
    b += `<path d="M36 124Q36 98 56 94Q76 92 84 108Q88 118 86 124Z" fill="#d0b064"${st('#7a6430', 0.9)}/>`;
    b += `<path d="M42 120q2-14 10-20M50 122q2-16 12-24M62 122q2-14 10-20M72 122q0-10 6-14M46 106q8-6 16-6" fill="none"${st('#f0d890', 0.9)}/>`;
    b += `<path d="M40 122q6-10 4-18M58 124q4-10 2-16M76 124q4-8 0-12" fill="none"${st('#9a8040', 0.8)}/>`;
    // feed basket
    b += `<path d="M88 132Q88 124 100 124Q112 124 112 132Q100 138 88 132Z" fill="#8a6a3a"${st('#4a3418', 0.8)}/><ellipse cx="100" cy="125" rx="11" ry="2.8" fill="#c8a860"/>`;
    // cow
    b += cow(122, 142, 1.05);
    // roof
    const T = thatch('th', { x0: 6, x1: 194, rx0: 30, rx1: 170, ry: 26, rs: 9, ey: 66, ed: 9, th: 6, seed: 9 });
    defs += T.defs;
    b += T.body;
    // front posts
    b += pole(20, 154, 20, 70, 4.4, P.bamboo, 18) + pole(180, 154, 180, 70, 4.4, P.bamboo, 18);
    // trough
    b += shadow(166, 160, 26, 4);
    b += `<path d="M144 146H190L188 160H146Z" fill="url(#stn)"${st('#4e483e', 0.9)}/>`;
    b += `<path d="M144 146L148 142H186L190 146Z" fill="#c4bcaa"${st('#4e483e', 0.8)}/>`;
    b += `<path d="M149 145L151 143H183L185 145Z" fill="url(#wat)"/>`;
    b += `<path d="M156 144h10" ${st('#e0f0ea', 0.8)}/>`;
    // hay strands
    let hs = '';
    const r = rng(140);
    for (let i = 0; i < 16; i++) { const x = 20 + r() * 120, y = 140 + r() * 18; hs += `M${f(x)} ${f(y)}l${f((r() - 0.5) * 10)} ${f((r() - 0.5) * 3)}`; }
    b += `<path d="${hs}" ${st('#d6b46a', 0.9)}/>`;
    b += weeds(8, 152, 0.7, 141, true) + weeds(194, 160, 0.6, 142);
  } else {
    b += pole(34, 122, 38, 72, 3.6, '#8a7a4c', 16) + pole(166, 122, 166, 64, 3.6, '#8a7a4c', 16);
    // torn mat
    b += `<path d="M38 96L70 92L76 102L96 94L110 108L140 98L166 100V122H38Z" fill="url(#mat)" opacity="0.85"/>`;
    b += `<path d="M38 96L70 92L76 102L96 94L110 108L140 98L166 100" fill="none"${st('#5a4426', 0.9)}/>`;
    b += `<rect x="38" y="96" width="128" height="26" fill="#2a1a0e" opacity="0.3"/>`;
    // rotten hay
    b += `<path d="M38 124Q44 112 60 112Q74 114 78 124Z" fill="#9a8450"${st('#5a4a28', 0.8)}/>`;
    // collapsed roof: tilted down to the left onto the ground
    const T = thatch('th', { x0: 8, x1: 190, rx0: 30, rx1: 168, ry: 46, rs: 2, ey: 84, ed: 6, th: 6, seed: 10, col: '#b39a64', ruin: true });
    defs += T.defs;
    b += `<g transform="rotate(-12 180 70)">${T.body}${thatchHole('h1', 84, 66, 18, 10, 5, 12)}${thatchHole('h2', 140, 70, 12, 7, 6, 12)}</g>`;
    // front posts: left snapped, right leaning
    b += pole(180, 154, 176, 66, 4.4, '#9a9456', 18);
    b += pole(20, 154, 22, 126, 4.4, '#9a9456', 18);
    b += `<path d="M18 127l3-5 2 4 2-3" fill="none"${st('#5a5030', 1.2)}/>`;
    b += pole(24, 150, 92, 158, 4.2, '#9a9456', 18);
    // broken trough with weeds
    b += `<path d="M144 146H170L166 152L172 160H146Z" fill="url(#stn)"${st('#4e483e', 0.9)}/>`;
    b += `<path d="M144 146L148 142H168L170 146Z" fill="#b4ac9a"${st('#4e483e', 0.8)}/>`;
    b += rubble(182, 160, 5, 16, 143, '#9a9284', 0.9);
    b += weeds(156, 145, 0.8, 144, true) + weeds(14, 156, 1, 145) + weeds(60, 156, 1.1, 146, true) + weeds(110, 157, 1, 147) + weeds(196, 160, 0.9, 148, true) + weeds(130, 124, 0.8, 149);
  }
  return svg(W, H, dy ? `<g transform="translate(0 ${-dy})">${b}</g>` : b, defs);
}

// ---------------------------------------------------------------
// MARKET HAAT STALL (200 x 175 / ruin 200 x 140)
// ---------------------------------------------------------------
function basket(x, y, rx, goods, seed) {
  const r = rng(seed);
  let o = `<path d="M${x - rx} ${y - 6}Q${x - rx + 1} ${y + 1} ${x} ${y + 1}Q${x + rx - 1} ${y + 1} ${x + rx} ${y - 6}Z" fill="#a87a40"${st('#5a3a18', 0.8)}/>`;
  o += `<path d="M${x - rx + 3} ${y - 3}H${x + rx - 3}M${x - rx + 2} ${y - 5}l3 5M${x - 3} ${y - 5}l2 6M${x + rx - 6} ${y - 5}l2 5" ${st('#6a4a22', 0.6)} opacity="0.7"/>`;
  if (goods) {
    o += `<path d="M${x - rx + 1} ${y - 6}Q${x} ${y - 6 - rx * 0.7} ${x + rx - 1} ${y - 6}Z" fill="${goods}"${st(shade(goods, -0.4), 0.6)}/>`;
    let hl = '';
    for (let i = 0; i < 6; i++) hl += circ(x + (r() - 0.6) * rx, y - 7 - r() * rx * 0.35, 0.9);
    o += `<path d="${hl}" fill="${shade(goods, 0.4)}"/>`;
  }
  o += `<ellipse cx="${x}" cy="${y - 6}" rx="${rx}" ry="1.8" fill="none"${st('#c8985a', 1.1)}/>`;
  return o;
}

function market(ruin) {
  const W = 200, H = ruin ? 140 : 175, dy = 175 - H;
  const red = ruin ? '#a0564a' : '#c4352a', och = ruin ? '#c8a874' : '#e8b440';
  let defs = lin('aw', [[0, '#ffffff', 0.18], [1, '#000000', 0.18]]) + lin('back', [[0, '#2a2030'], [1, '#4a3a40']]) +
    lin('ctr', [[0, '#c8a868'], [1, '#9a7a44']]) + lin('ctf', [[0, '#8a6a3a'], [1, '#5a4224']]) +
    rad('br', [[0, '#fff0b0'], [0.35, P.gold], [1, '#8a6420']], { cx: 0.35, cy: 0.35, r: 0.7 }) + LGLOW;
  let b = shadow(100, 166, 98, 12);
  // stripes helper on a quad: top edge (a0..a1 at ya), bottom edge (b0..b1 at yb)
  const stripes = (a0, a1, ya, b0, b1, yb, n, tear) => {
    let dr = '', dy2 = '';
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const p = `M${f(a0 + (a1 - a0) * t0)} ${ya}L${f(a0 + (a1 - a0) * t1)} ${ya}L${f(b0 + (b1 - b0) * t1)} ${yb}L${f(b0 + (b1 - b0) * t0)} ${yb}Z`;
      if (i % 2) dr += p; else dy2 += p;
    }
    return `<path d="${dr}" fill="${red}"/><path d="${dy2}" fill="${och}"/>`;
  };

  if (!ruin) {
    // back posts & dark back cloth
    b += `<rect x="36" y="56" width="128" height="70" fill="url(#back)"/>`;
    b += pole(36, 126, 36, 50, 3.4, '#9a8650', 14) + pole(164, 126, 164, 50, 3.4, '#9a8650', 14);
    // back shelf with jars
    b += `<rect x="40" y="96" width="120" height="3" fill="#8a6a3a"/>`;
    for (const [x, c] of [[52, '#c4623a'], [64, '#d9a441'], [124, '#7a8a4a'], [138, '#c4623a'], [150, '#a8452c']]) {
      b += `<path d="M${x - 4} 96Q${x - 5} 88 ${x} 87Q${x + 5} 88 ${x + 4} 96Z" fill="${c}"${st(shade(c, -0.5), 0.6)}/>`;
    }
    // hanging cloth / saris on back
    b += `<path d="M80 60H120V92Q110 86 100 92Q90 86 80 92Z" fill="${P.indigo}"${st('#1a2244', 0.7)}/><path d="M80 66H120M80 86h40" ${st(P.gold, 1.2)}/>`;
    // awning top
    b += `<path d="M30 46H170L188 70H12Z" fill="${och}"/>`;
    b += stripes(30, 170, 46, 12, 188, 70, 12);
    b += `<path d="M30 46H170L188 70H12Z" fill="url(#aw)"${st('#6a2a1a', 0.9)}/>`;
    // valance (scalloped)
    let val = 'M12 70H188V80';
    for (let i = 11; i >= 0; i--) { const x0 = 12 + (i + 1) * (176 / 12), x1 = 12 + i * (176 / 12); val += `Q${f((x0 + x1) / 2)} 88 ${f(x1)} 80`; }
    val += 'Z';
    b += `<clipPath id="valc"><path d="${val}"/></clipPath><path d="${val}" fill="${red}"/>`;
    b += `<g clip-path="url(#valc)">${stripes(12, 188, 70, 12, 188, 90, 12)}<rect x="12" y="70" width="176" height="3" fill="#fff" opacity="0.25"/></g>`;
    b += `<path d="${val}" fill="none"${st('#6a2a1a', 0.9)}/>`;
    // tassels
    let tas = '';
    for (let i = 0; i <= 12; i++) tas += `M${f(12 + i * (176 / 12))} 80v4`;
    b += `<path d="${tas}" ${st(P.gold, 1.4)}/>`;
    // front posts
    b += pole(18, 166, 18, 70, 4.2, P.bamboo, 16) + pole(182, 166, 182, 70, 4.2, P.bamboo, 16);
    // lanterns
    b += hangLantern(60, 90, 1) + hangLantern(140, 90, 1);
    // marigold string between posts
    let mg = '';
    for (let i = 0; i <= 16; i++) { const t = i / 16; mg += circ(q(22, 100, 178, t), q(92, 104, 92, t), 2); }
    b += `<path d="${mg}" fill="#f29a1c"${st('#b05a10', 0.5)}/>`;
    // counter: top + woven front
    b += `<path d="M26 116H174L180 128H20Z" fill="url(#ctr)"${st('#5a4224', 0.8)}/>`;
    b += `<rect x="20" y="128" width="160" height="32" fill="url(#ctf)"${st('#3a2814', 0.8)}/>`;
    let wv = '';
    for (let x = 24; x < 180; x += 5) wv += `M${x} 129v30`;
    b += `<path d="${wv}" ${st('#a88a54', 0.9)} opacity="0.55"/><path d="M20 140H180M20 150H180" ${st('#3a2814', 1)} opacity="0.6"/>`;
    // goods
    b += basket(44, 124, 13, P.turmeric, 150) + basket(74, 125, 12, P.red, 151) + basket(102, 124, 12, '#f3ead6', 152) + basket(129, 125, 11, '#e08a3a', 153);
    // brass pots stack
    b += kolshi(162, 124, 6, 'br') + `<ellipse cx="150" cy="122" rx="7" ry="2.4" fill="url(#br)"${st('#6a4c1c', 0.7)}/>`;
    // cloth bolts: rolled muslin lying on a low stool at front right
    b += shadow(164, 168, 18, 4);
    b += `<path d="M148 168V158M180 168V158" ${st('#4a2e18', 2.4)}/><rect x="144" y="154" width="40" height="5" rx="1" fill="#8a5a34"${st('#3a2010', 0.7)}/>`;
    for (const [x, y, c] of [[147, 150, P.indigo], [147, 142, P.maroon], [151, 134.5, '#f3ead6']]) {
      const w = 32;
      b += `<rect x="${x}" y="${y - 4}" width="${w}" height="8" rx="3.6" fill="${c}"${st(shade(c, -0.5), 0.7)}/>`;
      b += `<path d="M${x + 2} ${y - 2}H${x + w - 4}" ${st(shade(c, 0.35), 1)} opacity="0.8"/><path d="M${x + 8} ${y - 4}v8M${x + w - 8} ${y - 4}v8" ${st(P.gold, 1.1)}/>`;
      b += `<ellipse cx="${x + w}" cy="${y}" rx="2.6" ry="4" fill="${shade(c, 0.25)}"${st(shade(c, -0.5), 0.6)}/><path d="M${x + w} ${y}m0 -2a2 2 0 1 1 -0.5 3.6" ${st(shade(c, -0.4), 0.6)}/>`;
    }
    // big front basket of mangoes + clay pots
    b += shadow(40, 168, 16, 4) + basket(40, 168, 14, '#e8a020', 154);
    let mangos = '';
    for (const [x, y] of [[34, 160], [41, 158], [48, 161], [38, 163], [45, 164]]) mangos += circ(x, y, 3.2);
    b += `<path d="${mangos}" fill="#e8b020"${st('#8a5a10', 0.5)}/>`;
    b += `<path d="M64 168Q60 158 68 156Q76 158 72 168Z" fill="${P.terracotta}"${st('#5a2410', 0.7)}/>`;
    b += weeds(190, 168, 0.6, 155, true);
  } else {
    b += `<path d="M40 126V98L52 104L60 94L74 102L84 92L96 100V126Z" fill="${shade(P.indigo, -0.1)}" opacity="0.7"/><path d="M40 98L52 104L60 94L74 102L84 92L96 100" ${st('#1a2244', 0.8)}/>`;
    b += pole(36, 126, 38, 60, 3.4, '#8a7a4c', 14) + pole(164, 126, 160, 66, 3.4, '#8a7a4c', 14);
    // torn sagging awning on the right half only
    b += `<path d="M86 58H162L176 84L150 80L140 92L126 82L112 96L102 80L90 86Z" fill="${och}"/>`;
    b += `<clipPath id="awc"><path d="M86 58H162L176 84L150 80L140 92L126 82L112 96L102 80L90 86Z"/></clipPath><g clip-path="url(#awc)">${stripes(86, 162, 58, 86, 176, 96, 7)}</g>`;
    b += `<path d="M86 58H162L176 84L150 80L140 92L126 82L112 96L102 80L90 86Z" fill="url(#aw)"${st('#5a3a2a', 0.9)}/>`;
    b += `<path d="M104 70l8 4-6 3ZM140 66l6 6-8 1Z" fill="#2a2018" opacity="0.8"/>`;
    // dangling rag strips
    b += `<path d="M118 90l-2 22 4 0 1-18ZM146 84l2 18-3 1-2-16Z" fill="${red}"${st('#5a2a1a', 0.6)}/>`;
    // left: fallen post + ripped cloth on ground
    b += pole(180, 166, 176, 72, 4.2, '#9a9456', 16);
    b += pole(6, 150, 96, 170, 4.2, '#9a9456', 16);
    b += `<path d="M14 158Q30 148 54 154L60 164Q38 170 16 166Z" fill="${och}"${st('#6a4a2a', 0.8)}/><path d="M24 152l4 14M38 152l3 14M50 155l2 10" ${st(red, 3)}/>`;
    // broken counter: top boards split, front slats missing
    b += `<g transform="rotate(4 100 140)"><path d="M40 118H96L92 130H34Z" fill="#a08a5e"${st('#4a3a20', 0.8)}/><path d="M104 122H170L176 132H98Z" fill="#94805a"${st('#4a3a20', 0.8)}/>`;
    b += `<path d="M34 130H92V146L70 150L52 146L34 150Z" fill="#6a5636"${st('#3a2814', 0.8)}/><path d="M98 132H176V150L160 146L140 152L120 147L98 150Z" fill="#665232"${st('#3a2814', 0.8)}/>`;
    let sl = '';
    for (let x = 38; x < 92; x += 5) sl += `M${x} 131v${12 + (x % 3) * 2}`;
    for (let x = 102; x < 176; x += 5) if (x % 15) sl += `M${x} 133v${10 + (x % 4) * 2}`;
    b += `<path d="${sl}" ${st('#9a8458', 0.9)} opacity="0.6"/></g>`;
    b += `<path d="M90 124L104 136" ${st('#4a3a20', 2)}/>`;
    // overturned empty baskets & shards
    b += `<g transform="rotate(160 120 120)">${basket(120, 120, 11, null, 156)}</g>`;
    b += `<g transform="rotate(-30 64 166)">${basket(64, 166, 12, null, 157)}</g>`;
    b += `<path d="M150 164L156 156L162 164ZM164 166l4-4 3 4Z" fill="#a8603a"${st('#5a2410', 0.7)}/>`;
    b += `<path d="${circ(80, 168, 1.6)}${circ(86, 166, 1.4)}${circ(90, 169, 1.5)}" fill="#b4802a"/>`;
    b += weeds(12, 168, 1, 158, true) + weeds(104, 168, 1.1, 159) + weeds(140, 168, 1, 160, true) + weeds(192, 168, 1, 161) + weeds(50, 128, 0.8, 162) + weeds(150, 126, 0.8, 163, false, true);
    b += vine([[36, 126], [38, 104], [34, 86], [40, 70]], 164, 3.4);
  }
  return svg(W, H, dy ? `<g transform="translate(0 ${-dy})">${b}</g>` : b, defs);
}

// ---------------------------------------------------------------
// BOAT (nouka) 220 x 130 — sits on river water
// ---------------------------------------------------------------
function boat() {
  const W = 220, H = 130;
  const defs = lin('hull', [[0, '#5a3a24'], [0.5, '#3e2818'], [1, '#24160c']]) +
    lin('inn', [[0, '#8a5e38'], [1, '#5a3a22']]) +
    lin('mat', [[0, '#dcc080'], [0.5, '#c4a060'], [1, '#8a6a38']], { x2: 0.3, y2: 1 }) +
    lin('refl', [[0, '#1e2a24', 0.4], [1, '#1e2a24', 0]]) +
    lin('oar', [[0, '#b88a56'], [1, '#7a5230']]);
  let b = '';
  // reflection & ripples
  b += `<path d="M24 92C50 118 170 120 198 92Z" fill="url(#refl)"/>`;
  b += `<path d="M30 96Q60 104 90 100M120 102Q150 104 186 96M14 104q14 4 28 1M176 106q16 2 28-3M60 112q30 4 60 1M130 114q20 1 36-3" fill="none"${st('#d6e8e0', 1)} opacity="0.55"/>`;
  b += `<path d="M38 96Q100 106 182 95" fill="none"${st('#1c2a24', 2)} opacity="0.35"/>`;
  // inner floor / far side
  b += `<path d="M8 30C44 64 170 68 214 36C170 76 44 76 8 30Z" fill="url(#inn)"/>`;
  b += `<path d="M30 52C70 70 150 72 192 54" fill="none"${st('#3a2414', 0.8)} opacity="0.6"/>`;
  b += `<path d="M8 30C44 64 170 68 214 36" fill="none"${st('#2a1a0e', 1.6)}/>`;
  // ribs visible inside
  b += `<path d="M42 56l2 8M62 62l1 8M164 64l-1 8M184 56l-2 8" ${st('#3a2414', 1.4)}/>`;
  // canopy (chhoi)
  const can = 'M68 72C66 46 82 32 110 32C138 32 154 46 152 72Q110 80 68 72Z';
  b += `<clipPath id="canc"><path d="${can}"/></clipPath>`;
  b += `<path d="${can}" fill="url(#mat)"${st('#5a4220', 1)}/>`;
  let weave = '';
  for (let x = 40; x < 190; x += 4) weave += `M${x} 30l30 50`;
  let weave2 = '';
  for (let x = 40; x < 190; x += 4) weave2 += `M${x + 30} 30l-30 50`;
  b += `<g clip-path="url(#canc)"><path d="${weave}" ${st('#7a5a2a', 0.6)} opacity="0.5"/><path d="${weave2}" ${st('#f0dca0', 0.6)} opacity="0.4"/>`;
  b += `<path d="M78 74C76 50 88 38 92 36M96 76C95 52 100 36 102 33M118 76C119 52 116 36 116 33M138 74C140 50 132 38 128 35" fill="none"${st('#5a4220', 1.6)} opacity="0.8"/>`;
  b += `<path d="M70 50C80 36 96 34 108 34" fill="none"${st('#fff0c0', 2)} opacity="0.5"/>`;
  b += `<path d="M150 50C150 64 152 70 152 74L140 74C142 64 142 54 140 44Z" fill="#2a1a0e" opacity="0.35"/></g>`;
  b += `<path d="M66 70C68 66 70 60 70 56L74 56C72 62 72 68 72 72Z" fill="#3a2410" opacity="0.6"/>`;
  // bamboo pole lying on canopy
  b += pole(50, 40, 182, 28, 2.4, '#c8b070', 30);
  // hull side (near)
  const hull = 'M8 30C46 80 168 84 214 36Q210 58 196 72C170 96 50 98 26 72Q12 56 8 30Z';
  b += `<path d="${hull}" fill="url(#hull)"${st('#1a0e06', 1.2)}/>`;
  b += `<clipPath id="hc"><path d="${hull}"/></clipPath><g clip-path="url(#hc)">`;
  b += `<path d="M8 36C46 86 168 90 214 42" fill="none"${st('#c4352a', 3.2)}/>`;
  b += `<path d="M8 40C46 90 168 94 214 46" fill="none"${st('#f3e6c8', 1.1)}/>`;
  b += `<path d="M14 50C50 96 166 98 206 56M20 60C56 100 164 102 200 66" fill="none"${st('#1a0e06', 0.8)} opacity="0.6"/>`;
  b += `<path d="M20 48C56 92 160 94 200 52" fill="none"${st('#8a6040', 0.8)} opacity="0.5"/>`;
  b += `<rect x="0" y="86" width="220" height="20" fill="#1a2a24" opacity="0.35"/></g>`;
  // gunwale highlight
  b += `<path d="M10 32C46 80 168 84 212 38" fill="none"${st('#a87850', 1.8)}/>`;
  b += `<path d="M10 31C46 79 168 83 212 37" fill="none"${st('#e0b080', 0.7)} opacity="0.8"/>`;
  // painted eye at prow
  b += `<path d="M28 58Q36 52 44 60Q36 64 28 58Z" fill="#fbf7ee"${st('#c4352a', 1)}/><circle cx="37" cy="58.5" r="2.4" fill="#1a1210"/><circle cx="36.3" cy="57.8" r="0.7" fill="#fff"/>`;
  // stern flower motif
  let pt = '';
  for (let k = 0; k < 6; k++) pt += leafD(188, 64, 4.5, 1.6, k * 60);
  b += `<path d="${pt}" fill="${P.turmeric}"/><circle cx="188" cy="64" r="1.5" fill="${P.red}"/>`;
  // prow & stern tip caps
  b += `<path d="M8 30q-3-6 1-10q2 4 1 10Z" fill="#3e2818"${st('#1a0e06', 0.8)}/><path d="M214 36q4-6 1-11q-3 4-3 11Z" fill="#3e2818"${st('#1a0e06', 0.8)}/>`;
  // long oar at stern into water
  b += `<path d="M168 52L204 112" ${st('#3a2410', 4)}/><path d="M168 52L204 112" ${st('url(#oar)', 2.6)}/>`;
  b += `<path d="M198 100Q210 104 212 120Q204 122 196 104Z" fill="#9a6a40"${st('#3a2410', 0.8)} opacity="0.7"/>`;
  b += `<path d="M190 104q12 -4 24 2M188 112q14 4 28-2" fill="none"${st('#e6f2ec', 1)} opacity="0.7"/>`;
  b += `<path d="M164 54l8-4" ${st('#3a2410', 2.4)}/>`;
  // rope coil on prow deck
  b += `<ellipse cx="34" cy="46" rx="6" ry="2.4" fill="none"${st('#c8a868', 1.4)}/><ellipse cx="34" cy="46" rx="3" ry="1.2" fill="none"${st('#c8a868', 1.2)}/>`;
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
// POND (pukur) 192 x 140 — flat, 3/4 view
// ---------------------------------------------------------------
function pond() {
  const W = 192, H = 140;
  const defs = rad('pw', [[0, '#2f5a54'], [0.7, '#46766a'], [1, '#6a9a84']], { cx: 0.55, cy: 0.6, r: 0.6 }) +
    lin('sky', [[0, '#e8f4f0', 0.5], [1, '#e8f4f0', 0]], { x2: 1, y2: 1 }) +
    lin('gr', [[0, '#7aa452'], [1, '#5a8a3a']]) +
    lin('brk', [[0, '#b86040'], [1, '#8a4028']]) +
    lin('stn', [[0, '#d6cfbe'], [1, '#a8a090']]);
  let b = '';
  // grass rim
  const r = rng(170);
  let rim = '';
  const n = 28;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * 0.06;
    rim += (i ? 'L' : 'M') + f(96 + Math.cos(a) * 92 * k) + ' ' + f(72 + Math.sin(a) * 64 * k);
  }
  b += `<path d="${rim}Z" fill="url(#gr)"/>`;
  // brick coping ring
  b += `<ellipse cx="96" cy="72" rx="80" ry="54" fill="url(#brk)"${st('#5a2a18', 1)}/>`;
  let joints = '';
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    joints += `M${f(96 + Math.cos(a) * 72)} ${f(72 + Math.sin(a) * 47)}L${f(96 + Math.cos(a) * 80)} ${f(72 + Math.sin(a) * 54)}`;
  }
  b += `<path d="${joints}" ${st('#6a3020', 0.6)} opacity="0.7"/>`;
  b += `<ellipse cx="96" cy="71" rx="76" ry="50.5" fill="none"${st('#d88a64', 0.8)} opacity="0.6"/>`;
  // inner far wall (visible brick face) + water
  b += `<ellipse cx="96" cy="72" rx="72" ry="47" fill="#7a3a24"/>`;
  let fw = '';
  for (let y = 30; y < 44; y += 3.5) fw += `M30 ${y}H162`;
  b += `<clipPath id="ip"><ellipse cx="96" cy="72" rx="72" ry="47"/></clipPath>`;
  b += `<g clip-path="url(#ip)"><path d="${fw}" ${st('#5a2a18', 0.6)} opacity="0.6"/>`;
  b += `<ellipse cx="96" cy="79" rx="71" ry="41" fill="url(#pw)"/>`;
  b += `<path d="M40 64Q70 52 110 56Q70 62 46 76Z" fill="url(#sky)"/>`;
  b += `<path d="M30 80Q60 68 96 66" fill="none"${st('#1a2a24', 6)} opacity="0.12"/>`;
  // steps on far bank
  b += `<rect x="80" y="26" width="32" height="5" fill="url(#stn)"${st('#6a645a', 0.6)}/><rect x="80" y="31" width="32" height="4" fill="#8a8274"/>`;
  b += `<rect x="82" y="35" width="28" height="4" fill="url(#stn)"${st('#6a645a', 0.6)}/><rect x="82" y="39" width="28" height="3.5" fill="#857d70"/>`;
  b += `<path d="M78 43Q96 46 114 43" fill="none"${st('#c8e0d8', 0.9)} opacity="0.7"/>`;
  // ripples
  b += `<path d="M120 96q12-3 22 0M126 100q6-1 10 0M50 100q10-3 18 0M70 84q8-2 14 0" fill="none"${st('#cfe4dc', 0.9)} opacity="0.6"/>`;
  b += `</g>`;
  b += `<path d="M28 74Q30 40 96 25Q162 40 164 74" fill="none"${st('#2a1408', 1.4)} opacity="0.35"/>`;
  // lily pads
  const pad = (x, y, rr, a) => {
    const t = (a * Math.PI) / 180;
    return `M${f(x)} ${f(y)}L${f(x + Math.cos(t) * rr)} ${f(y + Math.sin(t) * rr * 0.6)}A${rr} ${f(rr * 0.6)} 0 1 1 ${f(x + Math.cos(t + 0.5) * rr)} ${f(y + Math.sin(t + 0.5) * rr * 0.6)}Z`;
  };
  const pads = [[52, 84, 9, 20], [66, 94, 7, 200], [132, 70, 10, 100], [146, 86, 8, 300], [100, 98, 7, 60], [118, 108, 6, 160], [40, 70, 6, 250], [86, 76, 5, 30]];
  let pd = '', ph = '';
  for (const [x, y, rr, a] of pads) { pd += pad(x, y + 1, rr, a); ph += pad(x - 0.6, y - 0.4, rr * 0.92, a); }
  b += `<path d="${pd}" fill="#24502a"/><path d="${ph}" fill="#5a9a44"/>`;
  let veins = '';
  for (const [x, y, rr] of pads) veins += `M${x} ${y}l${f(-rr * 0.6)} ${f(-rr * 0.2)}M${x} ${y}l${f(rr * 0.5)} ${f(-rr * 0.3)}M${x} ${y}l${f(rr * 0.2)} ${f(rr * 0.4)}`;
  b += `<path d="${veins}" ${st('#8cc066', 0.5)} opacity="0.7"/>`;
  // lotus flowers (pink) & white lilies
  const lotusF = (x, y, s, col, colD) => {
    let back = '', front = '';
    for (const a of [-150, -120, -60, -30]) back += leafD(x, y, 8 * s, 3 * s, a);
    for (const a of [-110, -90, -70, -160, -20]) front += leafD(x, y + 0.5, 7 * s, 2.6 * s, a);
    return `<ellipse cx="${x}" cy="${y + 1}" rx="${6 * s}" ry="${2 * s}" fill="#1a2a24" opacity="0.25"/><path d="${back}" fill="${colD}"/><path d="${front}" fill="${col}"${st(colD, 0.4)}/><circle cx="${x}" cy="${f(y - 2.5 * s)}" r="${f(1.3 * s)}" fill="#f4d04a"/>`;
  };
  b += lotusF(132, 68, 1.1, '#f6a8c4', '#d0607e') + lotusF(56, 82, 1, '#f6a8c4', '#d0607e') + lotusF(101, 96, 0.9, '#fbf4f0', '#c8b8c0') + lotusF(147, 85, 0.8, '#fbf4f0', '#c8b8c0');
  b += `<path d="M118 106q1-6 3-8q2 3 0 8Z" fill="#e88aa8"${st('#a04060', 0.4)}/><path d="M118 106v4" ${st('#4a7a2a', 0.8)}/>`;
  // near brick coping top highlight + grass tufts around
  b += `<path d="M24 86Q40 120 96 125Q152 120 168 86" fill="none"${st('#e09a72', 1)} opacity="0.5"/>`;
  b += weeds(16, 92, 0.8, 171, true) + weeds(176, 96, 0.8, 172) + weeds(30, 118, 0.7, 173) + weeds(160, 120, 0.8, 174, true) + weeds(20, 40, 0.7, 175) + weeds(172, 42, 0.7, 176, true);
  // reeds at left
  b += `<path d="M24 60q2-16 0-26M28 62q4-14 6-24M20 60q-2-12-6-18" fill="none"${st('#5a7a3a', 1.2)}/><path d="M23 34l1-7 1 7ZM33.5 38l1-7 1 7Z" fill="#7a5a34"/>`;
  return svg(W, H, b, defs);
}

export default {
  bld_main_house_dusty: { w: 340, h: 300, draw: () => mainHouse(false) },
  bld_main_house: { w: 340, h: 300, draw: () => mainHouse(true) },
  bld_kitchen_ruin: { w: 200, h: 150, draw: () => kitchen(true) },
  bld_kitchen: { w: 200, h: 170, draw: () => kitchen(false) },
  bld_bamboo_ruin: { w: 200, h: 140, draw: () => bamboo(true) },
  bld_bamboo: { w: 200, h: 170, draw: () => bamboo(false) },
  bld_garden_ruin: { w: 200, h: 120, draw: () => garden(true) },
  bld_garden: { w: 200, h: 140, draw: () => garden(false) },
  bld_cowshed_ruin: { w: 200, h: 140, draw: () => cowshed(true) },
  bld_cowshed: { w: 200, h: 165, draw: () => cowshed(false) },
  bld_market_ruin: { w: 200, h: 140, draw: () => market(true) },
  bld_market: { w: 200, h: 175, draw: () => market(false) },
  obj_boat: { w: 220, h: 130, draw: () => boat() },
  deco_pond: { w: 192, h: 140, draw: () => pond() },
};
