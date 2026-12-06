// =============================================================
// art/tiles.js — ground tiles, walls and doors (all 64 x 64).
// Every tile tiles seamlessly with itself and its variants:
// scattered detail is wrapped across the edges with wrap().
// =============================================================
import { svg, lin, rad, shade, P, rng, f } from './lib.js';

const T = 64;

/** Emit g(x, y) at (x, y) and at every +-64 copy that still touches the tile. */
function wrap(x, y, m, g, wx = true, wy = true) {
  let s = '';
  for (const dx of wx ? [-T, 0, T] : [0]) {
    for (const dy of wy ? [-T, 0, T] : [0]) {
      const X = x + dx, Y = y + dy;
      if (X > -m && X < T + m && Y > -m && Y < T + m) s += g(X, Y);
    }
  }
  return s;
}

/** n wrapped features at random positions. */
function wrapN(n, seed, m, g, wx = true, wy = true) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = r() * T, y = r() * T;
    const k = [r(), r(), r(), r()]; // stable per-feature randoms
    s += wrap(x, y, m, (X, Y) => g(X, Y, k, i), wx, wy);
  }
  return s;
}

/** Hash a position to a stable 0..1 value. */
function h2(x, y, s = 0) {
  return rng(((x * 73856093) ^ (y * 19349663) ^ (s * 83492791)) >>> 0)();
}

const mod = (a, n) => ((a % n) + n) % n;
const pick = (arr, v) => arr[Math.min(arr.length - 1, Math.floor(v * arr.length))];

// soft painterly blotch (ellipse with radial fade)
const blot = (x, y, rx, ry, id, op) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${id})" opacity="${f(op * 100) / 100}"/>`;
const fade = (id, c) => rad(id, [[0, c, 1], [0.55, c, 0.55], [1, c, 0]]);

// ---------------------------------------------------------------
// GRASS
// ---------------------------------------------------------------
const GRASS = '#5a8a37';
function grass(seed, { flowers = false, clover = false, dark = 0 } = {}) {
  const defs = fade('gd', '#2c5a22') + fade('gl', '#9cc95e') + fade('gy', '#b8b45a');
  let b = `<rect width="64" height="64" fill="${GRASS}"/>`;
  b += wrapN(9, seed, 16, (x, y, k) => blot(x, y, 9 + k[0] * 8, 6 + k[1] * 6, 'gd', 0.35 + dark * 0.4));
  b += wrapN(7, seed + 1, 14, (x, y, k) => blot(x, y, 7 + k[0] * 7, 5 + k[1] * 5, 'gl', 0.35 - dark * 0.15));
  b += wrapN(3, seed + 2, 12, (x, y, k) => blot(x, y, 8 + k[0] * 5, 5 + k[1] * 4, 'gy', 0.25));
  // dark undergrowth strokes
  b += wrapN(26, seed + 3, 6, (x, y, k) => {
    const hgt = 3 + k[0] * 3, dx = (k[1] - 0.5) * 4;
    return `<path d="M${f(x - 1)} ${f(y)} Q${f(x + dx * 0.3)} ${f(y - hgt * 0.6)} ${f(x + dx)} ${f(y - hgt)} Q${f(x + dx * 0.3 + 0.6)} ${f(y - hgt * 0.5)} ${f(x + 1)} ${f(y)}Z" fill="${shade('#2f5e2a', -0.1 - dark * 0.2)}" opacity="0.7"/>`;
  });
  // main blades
  const cols = ['#4f8a3b', '#5e9a40', '#6fa846', '#477f33', '#7db552', '#3f7530'];
  b += wrapN(70, seed + 4, 8, (x, y, k) => {
    const hgt = 4 + k[0] * 5, dx = (k[1] - 0.5) * 6, w = 0.8 + k[2] * 0.7;
    const c = shade(pick(cols, k[3]), -dark * 0.18);
    return `<path d="M${f(x - w)} ${f(y)} Q${f(x + dx * 0.25 - w * 0.3)} ${f(y - hgt * 0.6)} ${f(x + dx)} ${f(y - hgt)} Q${f(x + dx * 0.25 + w * 0.6)} ${f(y - hgt * 0.5)} ${f(x + w)} ${f(y)}Z" fill="${c}"/>`;
  });
  // light tips catching the top-left light
  b += wrapN(28, seed + 5, 6, (x, y, k) => {
    const hgt = 3 + k[0] * 3, dx = (k[1] - 0.6) * 4;
    return `<path d="M${f(x)} ${f(y)} q${f(dx * 0.3)} ${f(-hgt * 0.6)} ${f(dx)} ${f(-hgt)}" stroke="${shade('#a9d468', -dark * 0.2)}" stroke-width="0.7" fill="none" stroke-linecap="round" opacity="0.75"/>`;
  });
  if (clover) {
    b += wrapN(9, seed + 6, 6, (x, y, k) => {
      const c = k[0] > 0.5 ? '#3f7a32' : '#4a8a3a';
      let s = '';
      for (let j = 0; j < 3; j++) {
        const a = (j * 120 + k[1] * 120) * Math.PI / 180;
        const cx = x + Math.cos(a) * 1.6, cy = y + Math.sin(a) * 1.3;
        s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="1.5" fill="${c}"/>`;
      }
      return s + `<circle cx="${f(x - 0.6)}" cy="${f(y - 0.6)}" r="0.7" fill="#8cbf5a" opacity="0.7"/>`;
    });
  }
  if (flowers) {
    const fc = ['#f4efd8', '#f0d35a', '#f4efd8', '#d98fb0'];
    b += wrapN(6, seed + 7, 4, (x, y, k) => {
      const c = pick(fc, k[0]);
      let s = `<circle cx="${f(x + 0.4)}" cy="${f(y + 0.5)}" r="1.9" fill="#2f5e2a" opacity="0.4"/>`;
      for (let j = 0; j < 5; j++) {
        const a = (j * 72 + k[1] * 72) * Math.PI / 180;
        s += `<circle cx="${f(x + Math.cos(a) * 1.1)}" cy="${f(y + Math.sin(a) * 1.1)}" r="0.9" fill="${c}"/>`;
      }
      return s + `<circle cx="${f(x)}" cy="${f(y)}" r="0.6" fill="#e0a030"/>`;
    });
  }
  return svg(64, 64, b, defs);
}

// ---------------------------------------------------------------
// DIRT / MUD
// ---------------------------------------------------------------
const DIRT = '#8a6a47';
function pebbles(n, seed, m = 5) {
  return wrapN(n, seed, m, (x, y, k) => {
    const rx = 1.2 + k[0] * 2.2, ry = rx * (0.6 + k[1] * 0.25);
    const c = pick(['#9a8a74', '#a8977c', '#7f6e58', '#b5a184', '#8c7a63'], k[2]);
    return `<ellipse cx="${f(x + 0.7)}" cy="${f(y + 0.8)}" rx="${f(rx)}" ry="${f(ry)}" fill="#3b2a1e" opacity="0.35"/>` +
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}"/>` +
      `<ellipse cx="${f(x - rx * 0.3)}" cy="${f(y - ry * 0.35)}" rx="${f(rx * 0.45)}" ry="${f(ry * 0.35)}" fill="#efe2c4" opacity="0.45"/>`;
  });
}
function dirt(seed, { puddle = false } = {}) {
  const defs = fade('dd', '#5a4029') + fade('dl', '#b08e66') + fade('dr', '#9b5f3a') +
    rad('pw', [[0, '#6e7a6a', 0.9], [0.7, '#5d665a', 0.8], [1, '#4f4634', 0]]);
  let b = `<rect width="64" height="64" fill="${DIRT}"/>`;
  b += wrapN(8, seed, 18, (x, y, k) => blot(x, y, 10 + k[0] * 8, 7 + k[1] * 5, 'dd', 0.45));
  b += wrapN(7, seed + 1, 16, (x, y, k) => blot(x, y, 8 + k[0] * 8, 5 + k[1] * 5, 'dl', 0.5));
  b += wrapN(3, seed + 2, 14, (x, y, k) => blot(x, y, 8 + k[0] * 6, 5 + k[1] * 4, 'dr', 0.3));
  // fine grain specks
  b += wrapN(70, seed + 3, 2, (x, y, k) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.35 + k[0] * 0.6)}" fill="${k[1] > 0.5 ? '#5a4029' : '#c4a47a'}" opacity="${f(0.4 + k[2] * 0.4)}"/>`);
  // small drying cracks
  b += wrapN(4, seed + 4, 8, (x, y, k) => {
    const a = k[0] * 6.28;
    const x2 = x + Math.cos(a) * 6, y2 = y + Math.sin(a) * 4;
    return `<path d="M${f(x)} ${f(y)} L${f((x + x2) / 2 + k[1] * 2 - 1)} ${f((y + y2) / 2 + k[2] * 2 - 1)} L${f(x2)} ${f(y2)}" stroke="#4a3322" stroke-width="0.6" fill="none" opacity="0.55"/>`;
  });
  if (puddle) {
    b += `<path d="M22 36 C26 30 40 30 44 34 C48 38 44 44 36 44 C28 45 18 42 22 36Z" fill="#4f3a26" opacity="0.5"/>`;
    b += `<path d="M23 36.5 C27 31.5 39 31.5 43 35 C46 38 42.5 42.5 36 42.6 C29 43 20 41 23 36.5Z" fill="url(#pw)"/>`;
    b += `<path d="M27 35 Q33 32.5 39 34" stroke="#c9d3c0" stroke-width="0.8" fill="none" opacity="0.6" stroke-linecap="round"/>`;
    b += `<path d="M31 40 Q35 39 38 40" stroke="#c9d3c0" stroke-width="0.6" fill="none" opacity="0.4" stroke-linecap="round"/>`;
  }
  b += pebbles(puddle ? 7 : 10, seed + 5);
  return svg(64, 64, b, defs);
}

// ---------------------------------------------------------------
// HERRINGBONE BRICK (bricks 16 x 8, period 32)
// ---------------------------------------------------------------
const BRICK_COLS = ['#a8452c', '#9c3f28', '#b4532f', '#93402a', '#ad4b31', '#8e3a25', '#b85a38', '#a04a30'];
function herringbone() {
  const u = 8, out = [];
  for (let k = -6; k <= 10; k++) {
    for (let m = -4; m <= 4; m++) {
      const px = (k + 4 * m) * u, py = k * u;
      out.push({ x: px, y: py, w: 2 * u, h: u, t: 0 });
      out.push({ x: px, y: py + u, w: u, h: 2 * u, t: 1 });
    }
  }
  return out.filter((b) => b.x < T && b.x + b.w > 0 && b.y < T && b.y + b.h > 0);
}
function brick(seed, { mossy = false } = {}) {
  const defs = fade('bd', '#3b2216') + fade('bm', '#4e6a2c') + fade('bl', '#d98a5c');
  let b = `<rect width="64" height="64" fill="#a7967a"/>`;
  const bricks = herringbone();
  const g = 0.75;
  for (const k of bricks) {
    const v = h2(mod(k.x, 64), mod(k.y, 64), k.t);
    const c = pick(BRICK_COLS, v);
    const x = k.x + g, y = k.y + g, w = k.w - 2 * g, hh = k.h - 2 * g;
    b += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="1.3" fill="${c}"/>`;
    // top-left light, bottom-right shade
    b += `<path d="M${x + 1} ${y + hh - 0.8} V${y + 0.8} H${x + w - 1}" stroke="#e8a27a" stroke-width="0.9" fill="none" opacity="0.45" stroke-linecap="round"/>`;
    b += `<path d="M${x + 1.2} ${y + hh - 0.5} H${x + w - 0.6} V${y + 1.2}" stroke="#4a1e12" stroke-width="0.9" fill="none" opacity="0.4" stroke-linecap="round"/>`;
    const v2 = h2(mod(k.x, 64), mod(k.y, 64), 7);
    if (v2 > 0.45) {
      const cx = x + w * (0.25 + v2 * 0.5), cy = y + hh * (0.3 + h2(mod(k.x, 64), mod(k.y, 64), 9) * 0.4);
      b += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(w * 0.25)}" ry="${f(hh * 0.22)}" fill="${v2 > 0.75 ? '#c8704a' : '#6e2a18'}" opacity="0.28"/>`;
    }
  }
  // grime + tonal variation
  b += wrapN(6, seed + 2, 16, (x, y, kk) => blot(x, y, 10 + kk[0] * 8, 8 + kk[1] * 6, 'bd', 0.35));
  b += wrapN(4, seed + 3, 14, (x, y, kk) => blot(x, y, 8 + kk[0] * 6, 6 + kk[1] * 5, 'bl', 0.25));
  b += wrapN(30, seed + 4, 2, (x, y, kk) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.3 + kk[0] * 0.5)}" fill="${kk[1] > 0.5 ? '#3b2216' : '#e9b08a'}" opacity="0.4"/>`);
  if (mossy) {
    // moss creeping along mortar joints
    const mc = ['#4f7a2c', '#5f8a34', '#3f6a26', '#7a9a40'];
    for (const k of bricks) {
      const v = h2(mod(k.x, 64), mod(k.y, 64), 21);
      if (v < 0.62) continue;
      const along = v > 0.78; // vertical joint vs horizontal joint
      const n = 4;
      for (let j = 0; j < n; j++) {
        const r2 = h2(mod(k.x, 64) + j, mod(k.y, 64), 31 + j);
        const px = along ? k.x + k.w : k.x + (j + 0.5) * (k.w / n);
        const py = along ? k.y + (j + 0.5) * (k.h / n) : k.y + k.h;
        b += wrap(mod(px, 64), mod(py, 64), 3, (X, Y) =>
          `<circle cx="${f(X + (r2 - 0.5) * 1.2)}" cy="${f(Y + (r2 - 0.5) * 1.2)}" r="${f(0.8 + r2 * 0.9)}" fill="${pick(mc, r2)}" opacity="0.85"/>`);
      }
    }
    b += wrapN(5, seed + 5, 14, (x, y, kk) => blot(x, y, 7 + kk[0] * 6, 5 + kk[1] * 4, 'bm', 0.7));
    // light moss specks
    b += wrapN(24, seed + 6, 2, (x, y, kk) =>
      `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.4 + kk[0] * 0.5)}" fill="#a3c060" opacity="0.6"/>`);
    // cracks through two bricks and one broken chip
    b += `<path d="M20 13 L23 17 L22 20 L26 24 L25 27" stroke="#2e140c" stroke-width="0.8" fill="none" stroke-linejoin="round" opacity="0.85"/>`;
    b += `<path d="M20.6 13.3 L23.6 17 L22.6 20" stroke="#d98a64" stroke-width="0.5" fill="none" opacity="0.5"/>`;
    b += `<path d="M42 44 L46 46 L49 45 L51 48" stroke="#2e140c" stroke-width="0.7" fill="none" opacity="0.8"/>`;
    b += `<path d="M33.5 50 L38 49.6 L37 53 L34 54 Z" fill="#4a2a1a"/><path d="M34 50.5 L37.2 50.2" stroke="#7a9a40" stroke-width="0.9" opacity="0.8"/>`;
  }
  return svg(64, 64, b, defs);
}

// ---------------------------------------------------------------
// RED-OXIDE FLOOR (lal mejhe)
// ---------------------------------------------------------------
const RED = '#8a2c20';
function redFloorBody(seed, worn) {
  let b = `<rect width="64" height="64" fill="${RED}"/>`;
  b += wrapN(8, seed, 18, (x, y, k) => blot(x, y, 12 + k[0] * 10, 8 + k[1] * 7, 'rd', 0.22));
  b += wrapN(6, seed + 1, 16, (x, y, k) => blot(x, y, 10 + k[0] * 8, 7 + k[1] * 6, 'rl', 0.16));
  // scoring lines every 32 px (edges are split across both sides)
  for (const p of [0, 32, 64]) {
    b += `<rect x="${p - 0.5}" y="0" width="1" height="64" fill="#5a1a12" opacity="0.45"/>`;
    b += `<rect x="0" y="${p - 0.5}" width="64" height="1" fill="#5a1a12" opacity="0.45"/>`;
    b += `<rect x="${p + 0.5}" y="0" width="0.6" height="64" fill="#d87a5c" opacity="0.22"/>`;
    b += `<rect x="0" y="${p + 0.5}" width="64" height="0.6" fill="#d87a5c" opacity="0.22"/>`;
  }
  // polished sheen: broad soft glow + a few faint glints
  b += wrapN(worn ? 2 : 3, seed + 2, 26, (x, y, k) =>
    `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(20 + k[0] * 8)}" ry="${f(12 + k[1] * 5)}" fill="url(#rs)" opacity="${f((worn ? 0.05 : 0.07) + k[2] * 0.03)}" transform="rotate(-30 ${f(x)} ${f(y)})"/>`);
  b += wrapN(worn ? 1 : 2, seed + 3, 8, (x, y, k) =>
    `<path d="M${f(x)} ${f(y)} l${f(4 + k[0] * 3)} ${f(-2 - k[1] * 1.5)}" stroke="#f3c3a6" stroke-width="0.7" opacity="${worn ? 0.1 : 0.18}" stroke-linecap="round"/>`);
  // micro speckle of the cement
  b += wrapN(30, seed + 4, 2, (x, y, k) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.3 + k[0] * 0.4)}" fill="${k[1] > 0.5 ? '#5e1c12' : '#c25a40'}" opacity="0.45"/>`);
  return b;
}
const redDefs = () =>
  fade('rd', '#5e1a12') + fade('rl', '#b2452e') + fade('rs', '#ffd9bf') + fade('rw', '#b89878') + fade('rw2', '#d2b896');
function redFloor(seed, { worn = false } = {}) {
  let b = redFloorBody(seed, worn);
  if (worn) {
    b += wrapN(4, seed + 5, 18, (x, y, k) => blot(x, y, 12 + k[0] * 9, 8 + k[1] * 6, 'rw', 0.1));
    b += wrapN(3, seed + 6, 14, (x, y, k) => blot(x, y, 6 + k[0] * 6, 4 + k[1] * 4, 'rw2', 0.12));
    // scuffs and grit
    b += wrapN(6, seed + 7, 8, (x, y, k) =>
      `<path d="M${f(x)} ${f(y)} q${f(3 + k[0] * 3)} ${f(-1 - k[1] * 2)} ${f(7 + k[0] * 4)} 0" stroke="#d9b48f" stroke-width="0.5" fill="none" opacity="0.25"/>`);
    b += wrapN(40, seed + 8, 2, (x, y, k) =>
      `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.3 + k[0] * 0.5)}" fill="#d8c09c" opacity="${f(0.2 + k[1] * 0.3)}"/>`);
    // small chipped spot showing grey cement
    b += `<path d="M40 19 l3 -1 l2 2 l-1 2.5 l-3 0.5 Z" fill="#8c8272" opacity="0.8"/><path d="M40.4 19.2 l2.6 -0.8" stroke="#4a1a10" stroke-width="0.5"/>`;
  }
  return svg(64, 64, b, redDefs());
}

// ---------------------------------------------------------------
// WOOD PLANKS (rows of 16 px, running horizontally)
// ---------------------------------------------------------------
const WOOD_COLS = ['#5a3820', '#4e311c', '#644026', '#553420', '#4a2e1a', '#5e3b22'];
function woodFloor(seed, { worn = false } = {}) {
  const r = rng(seed);
  const defs = lin('pg', [[0, '#ffffff', 0.12], [0.25, '#ffffff', 0.03], [0.8, '#000000', 0.12], [1, '#000000', 0.35]]) +
    fade('wd', '#1f120a') + fade('wl', '#a37a52');
  // join positions per row (same for both variants so rows line up)
  const joins = [[14, 46], [30], [6, 40], [22, 56]];
  let b = `<rect width="64" height="64" fill="#2a190e"/>`;
  for (let row = 0; row < 4; row++) {
    const y = row * 16;
    const js = joins[row];
    // segments: between successive joins (wrapping)
    const pts = [...js, js[0] + 64];
    for (let i = 0; i < js.length; i++) {
      const a = pts[i], z = pts[i + 1];
      const c = pick(WOOD_COLS, rng(seed * 7 + row * 13 + i * 5)());
      for (const off of [0, -64]) {
        const x0 = a + off + 0.4, x1 = z + off - 0.4;
        if (x1 < 0 || x0 > 64) continue;
        b += `<rect x="${f(x0)}" y="${y + 0.5}" width="${f(x1 - x0)}" height="15" fill="${c}"/>`;
      }
    }
    b += `<rect x="0" y="${y + 0.5}" width="64" height="15" fill="url(#pg)"/>`;
    // grain: periodic wavy lines across the full width
    for (let g = 0; g < 5; g++) {
      const gy = y + 2.5 + g * 2.6 + r() * 1.2, amp = 0.4 + r() * 0.9, kf = 1 + Math.floor(r() * 3), ph = r() * 6.28;
      let d = '';
      for (let x = 0; x <= 64; x += 4) {
        const yy = gy + amp * Math.sin((x / 64) * kf * 6.283 + ph);
        d += (x === 0 ? 'M' : 'L') + f(x) + ' ' + f(yy) + ' ';
      }
      b += `<path d="${d}" stroke="${g % 2 ? '#2e1b0e' : '#7a5232'}" stroke-width="${g % 2 ? 0.6 : 0.5}" fill="none" opacity="${g % 2 ? 0.55 : 0.45}"/>`;
    }
    // butt joins and nails
    for (const jx of js) {
      b += `<rect x="${jx - 0.6}" y="${y + 0.5}" width="1.2" height="15" fill="#1c1008"/>`;
      b += `<rect x="${jx + 0.6}" y="${y + 0.5}" width="0.6" height="15" fill="#8a6040" opacity="0.4"/>`;
      for (const ny of [y + 4, y + 12]) {
        b += `<circle cx="${jx - 2.2}" cy="${ny}" r="0.75" fill="#24170f"/><circle cx="${jx + 2.6}" cy="${ny}" r="0.75" fill="#24170f"/>`;
        b += `<circle cx="${jx - 2.4}" cy="${ny - 0.3}" r="0.3" fill="#9c8a72" opacity="0.6"/>`;
      }
    }
    // knot
    const kx = mod(js[0] + 12 + r() * 8, 64), ky = y + 5 + r() * 6;
    b += wrap(kx, ky, 5, (X, Y) =>
      `<ellipse cx="${f(X)}" cy="${f(Y)}" rx="3.4" ry="1.6" fill="none" stroke="#2e1b0e" stroke-width="0.6" opacity="0.6"/><ellipse cx="${f(X)}" cy="${f(Y)}" rx="1.5" ry="0.8" fill="#2e1b0e" opacity="0.7"/>`, true, false);
    // gap between rows (split across tile edge on row 0)
    b += `<rect x="0" y="${y + 15.5}" width="64" height="1" fill="#170d06"/>`;
    b += `<rect x="0" y="${y + 0.5}" width="64" height="0.6" fill="#a37a52" opacity="0.35"/>`;
  }
  b += `<rect x="0" y="-0.5" width="64" height="1" fill="#170d06"/>`;
  // tonal blotches + dust
  b += wrapN(5, seed + 3, 16, (x, y, k) => blot(x, y, 12 + k[0] * 8, 6 + k[1] * 4, 'wd', 0.35));
  b += wrapN(4, seed + 4, 14, (x, y, k) => blot(x, y, 10 + k[0] * 8, 4 + k[1] * 3, 'wl', worn ? 0.35 : 0.2));
  if (worn) {
    b += wrapN(5, seed + 5, 14, (x, y, k) => blot(x, y, 9 + k[0] * 8, 6 + k[1] * 4, 'wl', 0.35));
    b += wrapN(30, seed + 6, 2, (x, y, k) =>
      `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.3 + k[0] * 0.4)}" fill="#c9b08a" opacity="${f(0.3 + k[1] * 0.4)}"/>`);
    // split along a plank
    b += `<path d="M8 25 Q16 24.4 24 25.2 T38 25" stroke="#140b05" stroke-width="0.9" fill="none"/>`;
    b += `<path d="M10 25.8 Q16 25.3 22 25.9" stroke="#a37a52" stroke-width="0.4" fill="none" opacity="0.5"/>`;
  }
  return svg(64, 64, b, defs);
}

// ---------------------------------------------------------------
// ENCAUSTIC TILE (one 64 tile, corners join into full motifs)
// ---------------------------------------------------------------
function encaustic() {
  const CR = '#eadbb6', TC = '#b8582f', IN = '#2f3e75', OC = '#d4a24a';
  const defs = fade('ew', '#fff5dc') + fade('ed', '#5a3a20') + rad('eg', [[0, '#ffffff', 0.18], [1, '#ffffff', 0]]);
  let b = `<rect width="64" height="64" fill="${CR}"/>`;
  // corner quarter-circles (form a full roundel where four tiles meet)
  for (const [cx, cy] of [[0, 0], [64, 0], [0, 64], [64, 64]]) {
    b += `<circle cx="${cx}" cy="${cy}" r="15" fill="${TC}"/>`;
    b += `<circle cx="${cx}" cy="${cy}" r="11" fill="${CR}"/>`;
    b += `<circle cx="${cx}" cy="${cy}" r="9" fill="${IN}"/>`;
    // 4 cream petals (quarters line up across tiles)
    for (let a = 0; a < 8; a++) {
      const an = (a * 45 + 22.5) * Math.PI / 180;
      b += `<ellipse cx="${f(cx + Math.cos(an) * 5)}" cy="${f(cy + Math.sin(an) * 5)}" rx="3" ry="1.4" fill="${CR}" transform="rotate(${a * 45 + 22.5} ${f(cx + Math.cos(an) * 5)} ${f(cy + Math.sin(an) * 5)})"/>`;
    }
    b += `<circle cx="${cx}" cy="${cy}" r="2" fill="${OC}"/>`;
  }
  // mid-edge half diamonds (complete across neighbours)
  for (const [cx, cy, rot] of [[32, 0, 0], [32, 64, 0], [0, 32, 90], [64, 32, 90]]) {
    b += `<path d="M${cx - 8} ${cy} L${cx} ${cy - 5} L${cx + 8} ${cy} L${cx} ${cy + 5}Z" fill="${IN}" transform="rotate(${rot} ${cx} ${cy})"/>`;
    b += `<path d="M${cx - 4} ${cy} L${cx} ${cy - 2.4} L${cx + 4} ${cy} L${cx} ${cy + 2.4}Z" fill="${OC}" transform="rotate(${rot} ${cx} ${cy})"/>`;
  }
  // central eight-point star
  const star = (r1, r2) => {
    let d = '';
    for (let i = 0; i < 16; i++) {
      const rr = i % 2 ? r2 : r1, an = (i * 22.5 - 90) * Math.PI / 180;
      d += (i ? 'L' : 'M') + f(32 + Math.cos(an) * rr) + ' ' + f(32 + Math.sin(an) * rr);
    }
    return d + 'Z';
  };
  b += `<path d="${star(19, 12)}" fill="${TC}"/>`;
  b += `<path d="${star(15.5, 9.5)}" fill="${CR}"/>`;
  b += `<path d="${star(13, 7.5)}" fill="${IN}"/>`;
  b += `<circle cx="32" cy="32" r="5.5" fill="${CR}"/>`;
  b += `<circle cx="32" cy="32" r="3.5" fill="${TC}"/>`;
  b += `<circle cx="32" cy="32" r="1.4" fill="${OC}"/>`;
  // diagonal leaf sprigs between star and corners
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = 32 + dx * 15.5, cy = 32 + dy * 15.5, a = Math.atan2(dy, dx) * 180 / Math.PI;
    b += `<ellipse cx="${cx}" cy="${cy}" rx="4" ry="1.8" fill="${TC}" transform="rotate(${a} ${cx} ${cy})"/>`;
    b += `<ellipse cx="${cx}" cy="${cy}" rx="2" ry="0.8" fill="${OC}" transform="rotate(${a} ${cx} ${cy})"/>`;
  }
  // thin indigo frame lines
  b += `<rect x="3.5" y="3.5" width="57" height="57" fill="none" stroke="${IN}" stroke-width="0.8" opacity="0.55" stroke-dasharray="8 4"/>`;
  // age: faded wear patches, grime in grout, tiny chips
  b += blot(20, 44, 12, 8, 'ew', 0.5) + blot(46, 18, 10, 7, 'ew', 0.4) + blot(40, 48, 9, 6, 'ed', 0.18) + blot(14, 14, 8, 6, 'ed', 0.15);
  b += `<ellipse cx="22" cy="18" rx="18" ry="8" fill="url(#eg)" transform="rotate(-35 22 18)"/>`;
  b += scatterChips();
  // grout lines at edges (half on each side)
  b += `<rect x="0" y="0" width="64" height="0.7" fill="#7a6a52"/><rect x="0" y="63.3" width="64" height="0.7" fill="#7a6a52"/>`;
  b += `<rect x="0" y="0" width="0.7" height="64" fill="#7a6a52"/><rect x="63.3" y="0" width="0.7" height="64" fill="#7a6a52"/>`;
  b += `<rect x="0.7" y="0.7" width="62.6" height="0.6" fill="#fff6e0" opacity="0.5"/><rect x="0.7" y="0.7" width="0.6" height="62.6" fill="#fff6e0" opacity="0.5"/>`;
  return svg(64, 64, b, defs);
}
function scatterChips() {
  const r = rng(91);
  let s = '';
  for (let i = 0; i < 18; i++) {
    const x = 4 + r() * 56, y = 4 + r() * 56;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.3 + r() * 0.5)}" fill="#6e5a40" opacity="${f(0.3 + r() * 0.3)}"/>`;
  }
  return s;
}

// ---------------------------------------------------------------
// RIVER WATER
// ---------------------------------------------------------------
const WATER = '#566a4f';
function water(seed, phase) {
  const defs = fade('wa', '#33422f') + fade('wb', '#7f8a62') + fade('wc', '#6d6444') + fade('wh', '#b8c4a0');
  let b = `<rect width="64" height="64" fill="${WATER}"/>`;
  b += wrapN(7, 11, 20, (x, y, k) => blot(x, y, 14 + k[0] * 10, 6 + k[1] * 5, 'wa', 0.5));
  b += wrapN(6, 12, 18, (x, y, k) => blot(x, y, 12 + k[0] * 8, 5 + k[1] * 4, 'wb', 0.45));
  b += wrapN(4, 13, 16, (x, y, k) => blot(x, y, 10 + k[0] * 8, 5 + k[1] * 4, 'wc', 0.4));
  // drifting silt streaks (horizontal, periodic)
  for (let i = 0; i < 4; i++) {
    const y0 = 8 + i * 16 + phase * 3;
    let d = '';
    for (let x = 0; x <= 64; x += 4) d += (x ? 'L' : 'M') + x + ' ' + f(mod(y0, 64) + 1.2 * Math.sin((x / 64) * 6.283 * 2 + i + phase * 1.7));
    b += `<path d="${d}" stroke="#7a7656" stroke-width="2.2" fill="none" opacity="0.18"/>`;
  }
  // ripples: dark trough under a light crest
  b += wrapN(16, seed, 10, (x, y, k) => {
    const w = 5 + k[0] * 7, c = 1 + k[1] * 1.2;
    const op = 0.35 + k[2] * 0.4;
    return `<path d="M${f(x - w)} ${f(y + 1.1)} Q${f(x)} ${f(y + 1.1 + c)} ${f(x + w)} ${f(y + 1.1)}" stroke="#2e3c2a" stroke-width="0.9" fill="none" opacity="${f(op * 0.6)}" stroke-linecap="round"/>` +
      `<path d="M${f(x - w)} ${f(y)} Q${f(x)} ${f(y - c)} ${f(x + w)} ${f(y)}" stroke="#d3dcbc" stroke-width="${f(0.7 + k[3] * 0.5)}" fill="none" opacity="${f(op)}" stroke-linecap="round"/>`;
  });
  // sparkles of sky
  b += wrapN(5, seed + 1, 4, (x, y, k) =>
    `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(1.5 + k[0] * 2)}" ry="0.5" fill="#eef2dc" opacity="${f(0.4 + k[1] * 0.4)}"/>`);
  b += wrapN(3, seed + 2, 14, (x, y, k) => blot(x, y, 9 + k[0] * 6, 3 + k[1] * 2, 'wh', 0.4));
  return svg(64, 64, b, defs);
}

// ---------------------------------------------------------------
// GHAT STEPS (each step 16 px: tread 10 + riser 6)
// ---------------------------------------------------------------
function ghat() {
  const defs = lin('tr', [[0, '#c9ae80'], [1, '#bca072']]) + lin('rs', [[0, '#8c7454'], [1, '#6a573e']]) +
    fade('gm', '#4f6e2e') + fade('gk', '#4a3e2e') + fade('gs', '#f0e2c0');
  let b = '';
  const joints = [[10, 42], [26, 58], [4, 36], [20, 50]];
  for (let s = 0; s < 4; s++) {
    const y = s * 16;
    b += `<rect x="0" y="${y}" width="64" height="10" fill="url(#tr)"/>`;
    b += `<rect x="0" y="${y + 10}" width="64" height="6" fill="url(#rs)"/>`;
    // rounded nosing highlight + shadow under nosing
    b += `<rect x="0" y="${y + 8.6}" width="64" height="1.4" fill="#e6d6b2" opacity="0.8"/>`;
    b += `<rect x="0" y="${y + 10}" width="64" height="1.2" fill="#5e4c36" opacity="0.6"/>`;
    // back of tread shaded by riser above
    b += `<rect x="0" y="${y}" width="64" height="1.6" fill="#7d6a4e" opacity="0.55"/>`;
    for (const jx of joints[s]) {
      b += `<rect x="${jx - 0.5}" y="${y}" width="1" height="16" fill="#5e4c36" opacity="0.8"/>`;
      b += `<rect x="${jx + 0.5}" y="${y + 1.5}" width="0.6" height="7" fill="#efe2c0" opacity="0.5"/>`;
    }
    // moss along the foot of the riser and in joints
    const r = rng(40 + s);
    for (let i = 0; i < 9; i++) {
      const mx = r() * 64, mw = 2 + r() * 5;
      b += wrap(mx, y + 15.2, 8, (X, Y) =>
        `<ellipse cx="${f(X)}" cy="${f(Y)}" rx="${f(mw)}" ry="${f(0.9 + r() * 0.6)}" fill="${r() > 0.5 ? '#4f7a2c' : '#3e6424'}" opacity="0.85"/>`, true, false);
    }
    for (const jx of joints[s]) {
      b += `<path d="M${jx} ${y + 16} v-${f(3 + r() * 3)}" stroke="#5b8a32" stroke-width="1.3" opacity="0.8" stroke-linecap="round"/>`;
    }
  }
  // weathering: blotches and pits, chipped nosing
  b += wrapN(6, 51, 16, (x, y, k) => blot(x, y, 10 + k[0] * 8, 4 + k[1] * 3, 'gk', 0.3));
  b += wrapN(5, 52, 14, (x, y, k) => blot(x, y, 8 + k[0] * 6, 3 + k[1] * 2, 'gs', 0.3));
  b += wrapN(3, 55, 12, (x, y, k) => blot(x, y, 8 + k[0] * 5, 3 + k[1] * 2, 'gm', 0.55));
  b += wrapN(40, 53, 2, (x, y, k) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.3 + k[0] * 0.5)}" fill="${k[1] > 0.4 ? '#5e4c36' : '#f2e6c8'}" opacity="${f(0.35 + k[2] * 0.35)}"/>`);
  b += `<path d="M14 8.6 q2 2 4 0Z" fill="#7d6a4e"/><path d="M46 40.6 q3 2.4 5 0Z" fill="#7d6a4e"/>`;
  return svg(64, 64, b, defs);
}

// ---------------------------------------------------------------
// RIVERBANK SAND / SILT
// ---------------------------------------------------------------
function sand() {
  const defs = fade('sd', '#8f7a5a') + fade('sl', '#efe0bd') + fade('sw', '#7a6e58');
  let b = `<rect width="64" height="64" fill="#c8b287"/>`;
  b += wrapN(6, 61, 18, (x, y, k) => blot(x, y, 12 + k[0] * 8, 7 + k[1] * 5, 'sd', 0.35));
  b += wrapN(6, 62, 16, (x, y, k) => blot(x, y, 10 + k[0] * 8, 6 + k[1] * 4, 'sl', 0.5));
  b += wrapN(2, 63, 14, (x, y, k) => blot(x, y, 10 + k[0] * 6, 5 + k[1] * 3, 'sw', 0.3));
  // water-laid ripple marks (periodic across width)
  for (let i = 0; i < 6; i++) {
    const y0 = 5 + i * 10.66;
    let d = '';
    for (let x = 0; x <= 64; x += 4) d += (x ? 'L' : 'M') + x + ' ' + f(y0 + 1.4 * Math.sin((x / 64) * 6.283 * 2 + i * 1.3) + 0.6 * Math.sin((x / 64) * 6.283 * 3 + i));
    b += `<path d="${d}" stroke="#9a835e" stroke-width="0.9" fill="none" opacity="0.45"/>`;
    b += `<path d="${d}" stroke="#f2e5c4" stroke-width="0.7" fill="none" opacity="0.55" transform="translate(0 -1.1)"/>`;
  }
  b += wrapN(70, 64, 2, (x, y, k) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.25 + k[0] * 0.45)}" fill="${k[1] > 0.5 ? '#7a6548' : '#fbf1d8'}" opacity="${f(0.35 + k[2] * 0.4)}"/>`);
  // shell fragment and twig
  b += `<path d="M44 46 q3 -3 6 0 q-3 1.5 -6 0Z" fill="#efe6d6" stroke="#a8977c" stroke-width="0.4"/><path d="M45.5 45.6 l1.2 -1.4 M47 45.3 l0 -1.6 M48.5 45.5 l1 -1.2" stroke="#b5a184" stroke-width="0.3"/>`;
  b += `<path d="M14 20 l8 2.5" stroke="#6a5038" stroke-width="0.9" stroke-linecap="round"/><path d="M18 21.3 l1.5 -2" stroke="#6a5038" stroke-width="0.6" stroke-linecap="round"/>`;
  return svg(64, 64, b, defs);
}

// ---------------------------------------------------------------
// WALLS
// ---------------------------------------------------------------
// shared wall face: cornice y 0..6, plaster 6..54, skirting 54..64
function wallDefs() {
  return lin('wp', [[0, '#e9d6a8'], [0.55, '#e0c995'], [1, '#d2b783']]) +
    lin('wc', [[0, '#f4e8cb'], [0.3, '#efdfba'], [0.6, '#cdb688'], [1, '#a88f63']]) +
    lin('wsh', [[0, '#5a4024', 0.4], [1, '#5a4024', 0]]) +
    lin('wsk', [[0, '#7c5640'], [0.15, '#6e4a36'], [1, '#4f3324']]) +
    lin('wdm', [[0, '#7a7a52', 0], [1, '#6a6a46', 0.35]]) +
    fade('ws', '#b08a4a') + fade('wg', '#8a8a6a') + fade('wl', '#fbf1d6');
}
function wallFaceBody(seed = 5) {
  let b = `<rect width="64" height="64" fill="url(#wp)"/>`;
  // faded stains (wrap horizontally only)
  b += wrapN(5, seed, 16, (x, y, k) => blot(x, 10 + y * 0.6, 10 + k[0] * 8, 8 + k[1] * 8, 'ws', 0.3), true, false);
  b += wrapN(4, seed + 1, 14, (x, y, k) => blot(x, 10 + y * 0.6, 8 + k[0] * 6, 6 + k[1] * 6, 'wl', 0.55), true, false);
  b += wrapN(3, seed + 2, 12, (x, y, k) => blot(x, 14 + y * 0.4, 6 + k[0] * 6, 10 + k[1] * 8, 'wg', 0.18), true, false);
  // rising damp band with a wavy tide-mark (periodic)
  let d = 'M0 54 L0 ';
  const tide = (x) => 43 + 2 * Math.sin((x / 64) * 6.283 * 2) + 1.2 * Math.sin((x / 64) * 6.283 * 5 + 1);
  d += f(tide(0));
  for (let x = 4; x <= 64; x += 4) d += ` L${x} ${f(tide(x))}`;
  d += ' L64 54Z';
  b += `<path d="${d}" fill="url(#wdm)"/>`;
  let t = '';
  for (let x = 0; x <= 64; x += 4) t += (x ? ' L' : 'M') + x + ' ' + f(tide(x));
  b += `<path d="${t}" stroke="#8a7a52" stroke-width="0.7" fill="none" opacity="0.35"/>`;
  // plaster speckle
  b += wrapN(30, seed + 3, 2, (x, y, k) =>
    `<circle cx="${f(x)}" cy="${f(8 + y * 0.72)}" r="${f(0.3 + k[0] * 0.4)}" fill="${k[1] > 0.5 ? '#a08454' : '#fbf3de'}" opacity="0.45"/>`, true, false);
  // cornice ledge
  b += `<rect x="0" y="0" width="64" height="6" fill="url(#wc)"/>`;
  b += `<rect x="0" y="2.2" width="64" height="0.7" fill="#a88f63" opacity="0.6"/>`;
  b += `<rect x="0" y="0" width="64" height="0.8" fill="#8a7450" opacity="0.6"/>`;
  b += `<rect x="0" y="6" width="64" height="3" fill="url(#wsh)"/>`;
  // skirting band
  b += `<rect x="0" y="54" width="64" height="10" fill="url(#wsk)"/>`;
  b += `<rect x="0" y="54" width="64" height="0.9" fill="#a07a5c" opacity="0.8"/>`;
  b += `<rect x="0" y="54.9" width="64" height="0.6" fill="#3b2418" opacity="0.4"/>`;
  b += wrapN(8, seed + 4, 3, (x, y, k) =>
    `<ellipse cx="${f(x)}" cy="${f(56 + k[0] * 7)}" rx="${f(1 + k[1] * 2)}" ry="${f(0.5 + k[2] * 0.5)}" fill="#2e1c12" opacity="0.35"/>`, true, false);
  b += `<rect x="0" y="63" width="64" height="1" fill="#2a1a10" opacity="0.6"/>`;
  return b;
}
function wallFace() {
  let b = wallFaceBody(5);
  // hairline crack
  b += `<path d="M38 9 L39.5 14 L38.2 18 L41 23 L40.4 27 L43 31 L42.6 34" stroke="#6e5434" stroke-width="0.7" fill="none" stroke-linejoin="round" opacity="0.85"/>`;
  b += `<path d="M39.5 14 L42 15.5 M41 23 L38.6 25" stroke="#6e5434" stroke-width="0.45" fill="none" opacity="0.7"/>`;
  b += `<path d="M38.8 9.2 L40.3 14 L39 18" stroke="#fbf1d6" stroke-width="0.4" fill="none" opacity="0.8"/>`;
  // pale ghost of a picture frame that once hung here, with its nail
  b += `<rect x="9" y="17" width="16" height="20" fill="#f4e8c8" opacity="0.55"/>`;
  b += `<rect x="9" y="17" width="16" height="20" fill="none" stroke="#b89a66" stroke-width="0.5" opacity="0.5"/>`;
  b += `<path d="M17 17 L12 12.5 M17 17 L22 12.5" stroke="#b89a66" stroke-width="0.4" opacity="0.4"/>`;
  b += `<circle cx="17" cy="12" r="0.9" fill="#4a3a2a"/><path d="M17.4 12.4 l1 1.6" stroke="#8a4a22" stroke-width="0.6" opacity="0.6"/>`;
  return svg(64, 64, b, wallDefs());
}
function wallFaceShutter() {
  const defs = wallDefs() + lin('sg', [[0, '#4e7d5e'], [1, '#2f5a40']]) + lin('sf', [[0, '#e6d6ae'], [1, '#c8b084']]);
  let b = wallFaceBody(9);
  // plaster surround + arched hood
  b += `<path d="M16 50 V22 A16 13 0 0 1 48 22 V50 Z" fill="#d6bf8e"/>`;
  b += `<path d="M17.5 50 V22.5 A14.5 11.5 0 0 1 46.5 22.5 V50" fill="none" stroke="#f4e8cb" stroke-width="1" opacity="0.8"/>`;
  b += `<path d="M14 23 A18 15 0 0 1 50 23" fill="none" stroke="#f1e3c0" stroke-width="2.2"/>`;
  b += `<path d="M14 24.4 A18 15 0 0 1 50 24.4" fill="none" stroke="#9a8058" stroke-width="0.8" opacity="0.6"/>`;
  b += `<rect x="30" y="7.6" width="4" height="4" rx="0.6" fill="#efdfba" stroke="#a88f63" stroke-width="0.5"/>`;
  // dark window recess
  b += `<path d="M19 49 V23 A13 10 0 0 1 45 23 V49 Z" fill="#2a2016"/>`;
  // fanlight (arched glass with radial bars)
  b += `<path d="M20 23.5 A12 9 0 0 1 44 23.5 Z" fill="#4c5a52"/>`;
  for (let i = 1; i < 6; i++) {
    const a = Math.PI - (i * Math.PI) / 6;
    b += `<path d="M32 23.5 L${f(32 + Math.cos(a) * 12)} ${f(23.5 - Math.sin(a) * 9)}" stroke="${P.shutter}" stroke-width="0.9"/>`;
  }
  b += `<path d="M20 23.5 A12 9 0 0 1 44 23.5" fill="none" stroke="${shade(P.shutter, -0.3)}" stroke-width="1.2"/>`;
  b += `<path d="M23 22 A9 6 0 0 1 30 16.5" fill="none" stroke="#c8d6c8" stroke-width="0.6" opacity="0.5"/>`;
  // two shutter leaves with louvres
  for (const x0 of [20, 32.4]) {
    b += `<rect x="${x0}" y="24" width="11.6" height="24.5" fill="url(#sg)" stroke="#223e2c" stroke-width="0.7"/>`;
    b += `<rect x="${x0 + 1.4}" y="25.6" width="8.8" height="21.4" fill="#2c5039"/>`;
    for (let y = 26.4; y < 46.5; y += 2.1) {
      b += `<rect x="${x0 + 1.4}" y="${f(y)}" width="8.8" height="1.3" fill="#5c8c6a"/>`;
      b += `<rect x="${x0 + 1.4}" y="${f(y + 1.3)}" width="8.8" height="0.5" fill="#1d3626" opacity="0.8"/>`;
    }
    b += `<rect x="${x0 + 1.4}" y="35.6" width="8.8" height="1.2" fill="#3f6b4f"/>`;
    // flaking paint
    b += `<path d="M${x0 + 3} 30 l2 0.6 l-0.6 1.2 l-1.8 -0.2Z" fill="#b9a27a" opacity="0.85"/>`;
  }
  b += `<rect x="31.6" y="24" width="1.2" height="24.5" fill="#1d3626"/>`;
  b += `<circle cx="30.6" cy="36.4" r="0.8" fill="${P.brass}"/><circle cx="33.8" cy="36.4" r="0.8" fill="${P.brass}"/>`;
  b += `<rect x="34" y="27" width="0.8" height="18" fill="#c8d6c0" opacity="0.15"/>`;
  // stone sill
  b += `<rect x="16" y="48.5" width="32" height="2.8" fill="url(#sf)" stroke="#8a7450" stroke-width="0.5"/>`;
  b += `<rect x="16" y="51.3" width="32" height="1.4" fill="#5a4024" opacity="0.35"/>`;
  // damp streak dripping from the sill
  b += `<path d="M21 52.7 q-0.6 1 0 1.3 M41 52.7 q0.6 0.8 0 1.3" stroke="#7a6a46" stroke-width="1.2" opacity="0.4" fill="none"/>`;
  return svg(64, 64, b, defs);
}

// thick wall seen from above; tiles in both directions
function wallTopBody(seed = 3) {
  let b = `<rect width="64" height="64" fill="#e0cb9c"/>`;
  b += wrapN(6, seed, 18, (x, y, k) => blot(x, y, 12 + k[0] * 8, 10 + k[1] * 8, 'ta', 0.4));
  b += wrapN(5, seed + 1, 16, (x, y, k) => blot(x, y, 10 + k[0] * 8, 8 + k[1] * 6, 'tb', 0.35));
  b += wrapN(3, seed + 2, 12, (x, y, k) => blot(x, y, 6 + k[0] * 6, 5 + k[1] * 4, 'tc', 0.25));
  b += wrapN(40, seed + 3, 2, (x, y, k) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.3 + k[0] * 0.45)}" fill="${k[1] > 0.45 ? '#9a7e52' : '#fffaf0'}" opacity="${f(0.3 + k[2] * 0.4)}"/>`);
  // hairline cracks
  b += wrapN(3, seed + 4, 10, (x, y, k) => {
    const a = k[0] * 6.28;
    return `<path d="M${f(x)} ${f(y)} l${f(Math.cos(a) * 4)} ${f(Math.sin(a) * 4)} l${f(Math.cos(a + 0.6) * 3)} ${f(Math.sin(a + 0.6) * 3)}" stroke="#8a7048" stroke-width="0.5" fill="none" opacity="0.6"/>`;
  });
  // soft darker rim on every side (reads as coping-block joints when tiled)
  b += `<rect x="0" y="0" width="64" height="5" fill="url(#te1)"/><rect x="0" y="59" width="64" height="5" fill="url(#te2)"/>`;
  b += `<rect x="0" y="0" width="5" height="64" fill="url(#te3)"/><rect x="59" y="0" width="5" height="64" fill="url(#te4)"/>`;
  b += `<rect x="0" y="0" width="64" height="0.6" fill="#8a7048" opacity="0.3"/><rect x="0" y="63.4" width="64" height="0.6" fill="#8a7048" opacity="0.3"/>`;
  b += `<rect x="0" y="0" width="0.6" height="64" fill="#8a7048" opacity="0.3"/><rect x="63.4" y="0" width="0.6" height="64" fill="#8a7048" opacity="0.3"/>`;
  return b;
}
function wallTopDefs() {
  const e = '#9c7f50';
  return fade('ta', '#f6ead0') + fade('tb', '#c9ad7a') + fade('tc', '#8f8a6a') +
    lin('te1', [[0, e, 0.32], [1, e, 0]]) + lin('te2', [[0, e, 0], [1, e, 0.32]]) +
    lin('te3', [[0, e, 0.32], [1, e, 0]], { x2: 1, y2: 0 }) + lin('te4', [[0, e, 0], [1, e, 0.32]], { x2: 1, y2: 0 });
}

// ---------------------------------------------------------------
// DOORS IN A FRONT WALL
// ---------------------------------------------------------------
function doorDefs() {
  return wallDefs() +
    lin('dt', [[0, '#6e4428'], [0.5, '#5a3520'], [1, '#3e2414']], { x2: 1, y2: 0.3 }) +
    lin('dp', [[0, '#7a4e30'], [1, '#4a2c18']]) +
    lin('df', [[0, '#4a2c18'], [1, '#2e1a0e']]) +
    lin('dth', [[0, '#c8b896'], [1, '#8c7a5e']]) +
    rad('br', [[0, '#f6dc8a'], [0.6, '#c9a043'], [1, '#7a5a20']], { fx: 0.35, fy: 0.3 }) +
    lin('din', [[0, '#120b07'], [0.6, '#24160e'], [1, '#3a2216']]) +
    lin('dfl', [[0, '#4a1a12'], [1, '#8a2e20']]);
}
// arch geometry: centre x 32, springline y 26
const AR = { cx: 32, cy: 26 };
const archPath = (r, bottom) => `M${AR.cx - r} ${bottom} V${AR.cy} A${r} ${r} 0 0 1 ${AR.cx + r} ${AR.cy} V${bottom} Z`;

function doorFrame() {
  let b = '';
  // plaster architrave around the opening
  b += `<path d="${archPath(22, 56)}" fill="#efdfba"/>`;
  b += `<path d="M${AR.cx - 22} 56 V${AR.cy} A22 22 0 0 1 ${AR.cx + 22} ${AR.cy} V56" fill="none" stroke="#9a8058" stroke-width="0.8"/>`;
  b += `<path d="M${AR.cx - 20.6} 55 V${AR.cy} A20.6 20.6 0 0 1 ${AR.cx + 20.6} ${AR.cy}" fill="none" stroke="#fffaf0" stroke-width="0.8" opacity="0.7"/>`;
  // keystone
  b += `<path d="M29.4 3.6 H34.6 L33.8 9 H30.2 Z" fill="#f4e8cb" stroke="#9a8058" stroke-width="0.5"/>`;
  // teak frame
  b += `<path d="${archPath(19.2, 60)}" fill="url(#df)"/>`;
  b += `<path d="M${AR.cx - 19.2} 60 V${AR.cy} A19.2 19.2 0 0 1 ${AR.cx + 19.2} ${AR.cy}" fill="none" stroke="#8a5a34" stroke-width="0.8" opacity="0.7"/>`;
  return b;
}
function threshold() {
  return `<rect x="10" y="59.5" width="44" height="4.5" fill="url(#dth)"/>` +
    `<rect x="10" y="59.5" width="44" height="0.8" fill="#efe2c4" opacity="0.8"/>` +
    `<rect x="10" y="63.2" width="44" height="0.8" fill="#3b2a1e" opacity="0.5"/>`;
}
function doorLeaves() {
  let b = '';
  const r = 16.4, bottom = 59.5;
  b += `<path d="${archPath(r, bottom)}" fill="url(#dt)"/>`;
  // fanlight carving (sunburst)
  b += `<path d="M${AR.cx - r} ${AR.cy} A${r} ${r} 0 0 1 ${AR.cx + r} ${AR.cy} Z" fill="#4a2c18"/>`;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI - (i * Math.PI) / 8;
    b += `<path d="M32 ${AR.cy} L${f(32 + Math.cos(a) * (r - 1.2))} ${f(AR.cy - Math.sin(a) * (r - 1.2))}" stroke="#7a4e30" stroke-width="1.6"/>`;
    b += `<path d="M32 ${AR.cy} L${f(32 + Math.cos(a) * (r - 1.2))} ${f(AR.cy - Math.sin(a) * (r - 1.2))}" stroke="#2a180c" stroke-width="0.5" transform="translate(0.6 0.6)"/>`;
  }
  b += `<path d="M24 ${AR.cy} A8 8 0 0 1 40 ${AR.cy} Z" fill="#5a3520" stroke="#2a180c" stroke-width="0.6"/>`;
  b += `<path d="M27 ${AR.cy} A5 5 0 0 1 37 ${AR.cy} Z" fill="#8a5a34"/>`;
  b += `<circle cx="32" cy="${AR.cy - 1.4}" r="1.3" fill="url(#br)"/>`;
  b += `<rect x="${32 - r}" y="${AR.cy - 0.8}" width="${2 * r}" height="2" fill="#3e2414"/>`;
  b += `<rect x="${32 - r}" y="${AR.cy - 0.8}" width="${2 * r}" height="0.6" fill="#a8774e" opacity="0.6"/>`;
  // two leaves with raised panels
  for (const [x0, x1] of [[32 - r + 1, 31.2], [32.8, 32 + r - 1]]) {
    const w = x1 - x0;
    for (const [py, ph] of [[29.5, 12], [43.5, 14]]) {
      b += `<rect x="${f(x0 + 1.6)}" y="${py}" width="${f(w - 3.2)}" height="${ph}" rx="0.8" fill="url(#dp)" stroke="#2a180c" stroke-width="0.6"/>`;
      b += `<path d="M${f(x0 + 2.2)} ${py + ph - 0.8} V${py + 0.7} H${f(x1 - 2.2)}" stroke="#b07e54" stroke-width="0.7" fill="none" opacity="0.7"/>`;
      b += `<rect x="${f(x0 + 3.4)}" y="${py + 2}" width="${f(w - 6.8)}" height="${ph - 4}" rx="0.5" fill="none" stroke="#3a2212" stroke-width="0.5" opacity="0.7"/>`;
    }
    // iron studs
    for (const sy of [28.4, 42.4, 58.2]) {
      for (const sx of [x0 + 2.2, x1 - 2.2]) b += `<circle cx="${f(sx)}" cy="${sy}" r="0.75" fill="#2a1a10"/><circle cx="${f(sx - 0.25)}" cy="${sy - 0.25}" r="0.3" fill="#b8a888" opacity="0.7"/>`;
    }
  }
  // centre astragal + grain highlight
  b += `<rect x="31.2" y="${AR.cy + 1.2}" width="1.6" height="${bottom - AR.cy - 1.2}" fill="#2a180c"/>`;
  b += `<path d="M${32 - r + 1.2} 40 q4 -0.6 8 0.2 M${32 + 3} 56 q4 0.6 9 -0.2" stroke="#8a5a34" stroke-width="0.4" fill="none" opacity="0.6"/>`;
  // brass ring handles on back plates
  for (const hx of [29.2, 34.8]) {
    b += `<circle cx="${hx}" cy="41" r="1.6" fill="url(#br)" stroke="#5a4018" stroke-width="0.4"/>`;
    b += `<ellipse cx="${hx}" cy="44.2" rx="2.1" ry="2.4" fill="none" stroke="#3a2812" stroke-width="1.5" opacity="0.5" transform="translate(0.5 0.5)"/>`;
    b += `<ellipse cx="${hx}" cy="44.2" rx="2.1" ry="2.4" fill="none" stroke="${P.brass}" stroke-width="1.1"/>`;
    b += `<path d="M${hx - 1.8} 43.4 A2 2.3 0 0 1 ${hx} 41.8" stroke="#f6dc8a" stroke-width="0.5" fill="none"/>`;
  }
  // dust gathered along the bottom rail
  b += `<rect x="${32 - r}" y="57.6" width="${2 * r}" height="1.9" fill="#c8b48e" opacity="0.25"/>`;
  return b;
}
function doorClosed(extra = '') {
  let b = wallFaceBody(7) + doorFrame() + doorLeaves() + threshold();
  // a wisp of cobweb in the arch corner
  b += `<path d="M13.6 22 Q16 23 17.4 26 M13.6 24.5 Q15.5 24.6 16.4 26.4 M13.6 22 L17 27" stroke="#f3ece0" stroke-width="0.35" fill="none" opacity="0.6"/>`;
  return svg(64, 64, b + extra, doorDefs());
}
function doorOpen() {
  let b = wallFaceBody(7) + doorFrame();
  const r = 16.4, bottom = 59.5;
  b += `<path d="${archPath(r, bottom)}" fill="url(#din)"/>`;
  // red floor receding into the dark room
  b += `<path d="M${32 - r} ${bottom} L${32 - r + 3} 47 H${32 + r - 3} L${32 + r} ${bottom} Z" fill="url(#dfl)"/>`;
  b += `<path d="M${32 - r + 3} 47 H${32 + r - 3}" stroke="#1a0e08" stroke-width="1" opacity="0.6"/>`;
  b += `<path d="M22 56 L26 49 M42 56 L38 49" stroke="#5a1a12" stroke-width="0.5" opacity="0.6"/>`;
  b += `<path d="M24 57 Q32 53 41 57" stroke="#d8826a" stroke-width="1.6" fill="none" opacity="0.18"/>`;
  // far wall hint and a dim shaft of light
  b += `<path d="M${32 - r + 3} 47 V36 H${32 + r - 3} V47" fill="#2e1e14" opacity="0.8"/>`;
  b += `<path d="M36 26 L46 59 L38 59 L31 26Z" fill="#f0d8a0" opacity="0.07"/>`;
  // leaves swung inward, seen almost edge-on
  b += `<path d="M${32 - r} ${AR.cy + 2} L${32 - r + 4} ${AR.cy + 6} L${32 - r + 4} 54 L${32 - r} ${bottom} Z" fill="url(#dt)" stroke="#1e1008" stroke-width="0.5"/>`;
  b += `<path d="M${32 - r + 1.4} 34 L${32 - r + 3} 35.5 L${32 - r + 3} 45 L${32 - r + 1.4} 44 Z" fill="#7a4e30" opacity="0.7"/>`;
  b += `<path d="M${32 + r} ${AR.cy + 2} L${32 + r - 4} ${AR.cy + 6} L${32 + r - 4} 54 L${32 + r} ${bottom} Z" fill="#3e2414" stroke="#1e1008" stroke-width="0.5"/>`;
  b += `<path d="M${32 + r - 1.4} 34 L${32 + r - 3} 35.5 L${32 + r - 3} 45 L${32 + r - 1.4} 44 Z" fill="#5a3520" opacity="0.7"/>`;
  b += `<circle cx="${32 + r - 3.2}" cy="44" r="0.8" fill="${P.brass}"/>`;
  // fanlight still above the opening
  b += `<path d="M${32 - r} ${AR.cy} A${r} ${r} 0 0 1 ${32 + r} ${AR.cy} Z" fill="#3e2414"/>`;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI - (i * Math.PI) / 8;
    b += `<path d="M32 ${AR.cy} L${f(32 + Math.cos(a) * (r - 1.2))} ${f(AR.cy - Math.sin(a) * (r - 1.2))}" stroke="#7a4e30" stroke-width="1.5"/>`;
  }
  b += `<path d="M24 ${AR.cy} A8 8 0 0 1 40 ${AR.cy} Z" fill="#5a3520" stroke="#2a180c" stroke-width="0.6"/>`;
  b += `<path d="M27 ${AR.cy} A5 5 0 0 1 37 ${AR.cy} Z" fill="#8a5a34"/>`;
  b += `<rect x="${32 - r}" y="${AR.cy - 0.8}" width="${2 * r}" height="2" fill="#3e2414"/>`;
  b += `<rect x="${32 - r}" y="${AR.cy - 0.8}" width="${2 * r}" height="0.6" fill="#a8774e" opacity="0.6"/>`;
  b += threshold();
  return svg(64, 64, b, doorDefs());
}
function doorLocked() {
  let c = '';
  // chain: links along a sagging curve across both leaves
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, x = 19 + t * 26, y = 37 + Math.sin(t * Math.PI) * 6;
    pts.push([x, y]);
  }
  // staples on the frame
  c += `<rect x="16.6" y="35.4" width="2.6" height="3.2" rx="0.6" fill="#2a2420" stroke="#6a5a4a" stroke-width="0.4"/>`;
  c += `<rect x="44.8" y="35.4" width="2.6" height="3.2" rx="0.6" fill="#2a2420" stroke="#6a5a4a" stroke-width="0.4"/>`;
  pts.forEach(([x, y], i) => {
    if (i === 6) return;
    const vert = i % 2 === 0;
    c += `<ellipse cx="${f(x + 0.4)}" cy="${f(y + 0.6)}" rx="${vert ? 1.4 : 1.1}" ry="${vert ? 0.9 : 1.3}" fill="none" stroke="#1e1410" stroke-width="1" opacity="0.5"/>`;
    c += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${vert ? 1.4 : 1.1}" ry="${vert ? 0.9 : 1.3}" fill="none" stroke="#5a5048" stroke-width="0.9"/>`;
    c += `<path d="M${f(x - 1)} ${f(y - 0.4)} q0.6 -0.6 1.3 -0.6" stroke="#b0a090" stroke-width="0.35" fill="none"/>`;
    if (i % 3 === 1) c += `<circle cx="${f(x + 0.6)}" cy="${f(y + 0.4)}" r="0.5" fill="#8a4a22" opacity="0.8"/>`;
  });
  // padlock hanging from the middle link
  const [px, py] = pts[6];
  c += `<path d="M${f(px - 2.6)} ${f(py + 2)} V${f(py - 0.4)} A2.6 2.6 0 0 1 ${f(px + 2.6)} ${f(py - 0.4)} V${f(py + 2)}" fill="none" stroke="#6a6058" stroke-width="1.3"/>`;
  c += `<rect x="${f(px - 4.4)}" y="${f(py + 1.6)}" width="8.8" height="7.6" rx="1.6" fill="#2e2620" stroke="#15100c" stroke-width="0.6"/>`;
  c += `<rect x="${f(px - 3.6)}" y="${f(py + 2.2)}" width="7.2" height="2" rx="0.8" fill="#6a5a4a" opacity="0.7"/>`;
  c += `<path d="M${f(px - 3)} ${f(py + 8)} q2 -1 3 0.4 q1 -1.6 3 -0.6" stroke="#8a4a22" stroke-width="1" fill="none" opacity="0.8"/>`;
  c += `<circle cx="${f(px)}" cy="${f(py + 5)}" r="0.9" fill="#0e0a08"/><path d="M${f(px)} ${f(py + 5)} v2" stroke="#0e0a08" stroke-width="0.7"/>`;
  c += `<circle cx="${f(px - 2.6)}" cy="${f(py + 3)}" r="0.5" fill="#d0c0a0" opacity="0.6"/>`;
  return doorClosed(c);
}

// ---------------------------------------------------------------
// DOORS IN A SIDE (VERTICAL) WALL — top-down view
// ---------------------------------------------------------------
const GAP0 = 14, GAP1 = 50;
function sideDoor(open) {
  const defs = wallTopDefs() + redDefs() +
    lin('sj', [[0, '#cbb185'], [1, '#a68c62']]) +
    lin('sp', [[0, '#6e4428'], [0.5, '#4e2e1a'], [1, '#341e10']], { x2: 1, y2: 0 }) +
    lin('spo', [[0, '#6e4428'], [1, '#3e2414']]);
  let b = wallTopBody(3);
  // floor through the doorway (re-uses the red-oxide texture)
  b += `<svg x="0" y="${GAP0}" width="64" height="${GAP1 - GAP0}" viewBox="0 ${GAP0} 64 ${GAP1 - GAP0}" overflow="hidden">${redFloorBody(17, false)}</svg>`;
  // south-facing cut face of the wall above the gap (visible in 3/4 view)
  b += `<rect x="0" y="${GAP0}" width="64" height="6" fill="url(#sj)"/>`;
  b += `<rect x="0" y="${GAP0}" width="64" height="0.9" fill="#8a7048"/>`;
  b += `<rect x="0" y="${GAP0 + 6}" width="64" height="2.5" fill="#2a120a" opacity="0.35"/>`;
  b += `<rect x="0" y="${GAP0 + 4.6}" width="64" height="1.4" fill="#6e4a36"/>`;
  // shadow cast by the lower wall block onto the floor
  b += `<rect x="0" y="${GAP1 - 1.6}" width="64" height="1.6" fill="#2a120a" opacity="0.4"/>`;
  b += `<rect x="0" y="${GAP1}" width="64" height="0.9" fill="#8a7048"/>`;
  b += `<rect x="0" y="${GAP1 + 0.9}" width="64" height="1" fill="#fffaf0" opacity="0.4"/>`;
  // wooden door frame posts in the middle of the wall line
  b += `<rect x="26.5" y="${GAP0 + 2}" width="11" height="5" fill="#3e2414" stroke="#1e1008" stroke-width="0.5"/>`;
  b += `<rect x="26.5" y="${GAP1 - 3}" width="11" height="4" fill="#3e2414" stroke="#1e1008" stroke-width="0.5"/>`;
  b += `<rect x="27" y="${GAP0 + 2.4}" width="10" height="1" fill="#8a5a34" opacity="0.7"/>`;
  if (!open) {
    // closed: thick plank spanning the gap along the wall line
    b += `<rect x="30" y="${GAP0 + 7}" width="11" height="${GAP1 - GAP0 - 9}" fill="#2a120a" opacity="0.35"/>`;
    b += `<rect x="27.5" y="${GAP0 + 6}" width="9" height="${GAP1 - GAP0 - 9}" fill="url(#sp)" stroke="#1e1008" stroke-width="0.6"/>`;
    b += `<path d="M29.6 ${GAP0 + 7} V${GAP1 - 4} M32 ${GAP0 + 7} V${GAP1 - 4} M34.4 ${GAP0 + 7} V${GAP1 - 4}" stroke="#2a180c" stroke-width="0.4" opacity="0.7"/>`;
    b += `<path d="M28.3 ${GAP0 + 7} V${GAP1 - 4}" stroke="#b07e54" stroke-width="0.6" opacity="0.6"/>`;
    b += `<rect x="27.5" y="${GAP0 + 15}" width="9" height="1.6" fill="#2a1a10"/><rect x="27.5" y="${GAP1 - 12}" width="9" height="1.6" fill="#2a1a10"/>`;
    b += `<circle cx="37.6" cy="${(GAP0 + GAP1) / 2 + 2}" r="1.3" fill="url(#br2)"/><circle cx="26.4" cy="${(GAP0 + GAP1) / 2 + 2}" r="1.3" fill="url(#br2)"/>`;
  } else {
    // open: plank swung flat against the north jamb
    b += `<rect x="38" y="${GAP0 + 8.5}" width="22" height="4" fill="#2a120a" opacity="0.35"/>`;
    b += `<rect x="36" y="${GAP0 + 6.4}" width="22" height="4" fill="url(#spo)" stroke="#1e1008" stroke-width="0.6"/>`;
    b += `<path d="M37 ${GAP0 + 7.4} H57" stroke="#b07e54" stroke-width="0.5" opacity="0.6"/>`;
    b += `<rect x="43" y="${GAP0 + 6.4}" width="1.4" height="4" fill="#2a1a10"/><rect x="51" y="${GAP0 + 6.4}" width="1.4" height="4" fill="#2a1a10"/>`;
    b += `<circle cx="34.6" cy="${GAP0 + 8.4}" r="1.1" fill="url(#br2)"/>`;
    // light pool on the threshold
    b += `<ellipse cx="32" cy="${(GAP0 + GAP1) / 2 + 4}" rx="20" ry="9" fill="url(#rs)" opacity="0.25"/>`;
  }
  return svg(64, 64, b, defs + rad('br2', [[0, '#f6dc8a'], [0.6, '#c9a043'], [1, '#7a5a20']], { fx: 0.35, fy: 0.3 }));
}

export default {
  tile_grass_a: { w: 64, h: 64, draw: () => grass(100) },
  tile_grass_b: { w: 64, h: 64, draw: () => grass(200, { flowers: true }) },
  tile_grass_c: { w: 64, h: 64, draw: () => grass(300, { clover: true, dark: 0.35 }) },
  tile_dirt_a: { w: 64, h: 64, draw: () => dirt(10) },
  tile_dirt_b: { w: 64, h: 64, draw: () => dirt(20, { puddle: true }) },
  tile_brick_a: { w: 64, h: 64, draw: () => brick(1) },
  tile_brick_b: { w: 64, h: 64, draw: () => brick(2, { mossy: true }) },
  tile_redfloor_a: { w: 64, h: 64, draw: () => redFloor(30) },
  tile_redfloor_b: { w: 64, h: 64, draw: () => redFloor(40, { worn: true }) },
  tile_wood_a: { w: 64, h: 64, draw: () => woodFloor(5) },
  tile_wood_b: { w: 64, h: 64, draw: () => woodFloor(6, { worn: true }) },
  tile_tile_a: { w: 64, h: 64, draw: () => encaustic() },
  tile_water_a: { w: 64, h: 64, draw: () => water(70, 0) },
  tile_water_b: { w: 64, h: 64, draw: () => water(80, 1) },
  tile_ghat: { w: 64, h: 64, draw: () => ghat() },
  tile_sand: { w: 64, h: 64, draw: () => sand() },
  wall_face: { w: 64, h: 64, draw: () => wallFace() },
  wall_face_b: { w: 64, h: 64, draw: () => wallFaceShutter() },
  wall_top: { w: 64, h: 64, draw: () => svg(64, 64, wallTopBody(3), wallTopDefs()) },
  door_closed: { w: 64, h: 64, draw: () => doorClosed() },
  door_open: { w: 64, h: 64, draw: () => doorOpen() },
  door_locked: { w: 64, h: 64, draw: () => doorLocked() },
  door_side_closed: { w: 64, h: 64, draw: () => sideDoor(false) },
  door_side_open: { w: 64, h: 64, draw: () => sideDoor(true) },
};
