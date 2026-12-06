// =============================================================
// art/decorations.js — purchasable decorations for Nodi Bari
// =============================================================
import { svg as rawSvg, lin, rad, shadow, shade, P, rng, f } from './lib.js';

// stroke-only paths (no fill attribute) get fill="none"
const svg = (w, h, body, defs) => rawSvg(w, h, body.replace(/<path(?![^>]*\sfill=)/g, '<path fill="none"'), defs);
const st = (c, w = 1.2) => ` stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const circ = (x, y, r) =>
  `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
function leafD(x, y, l, w, a) {
  const t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
  const tx = x + c * l, ty = y + s * l, mx = x + c * l * 0.45, my = y + s * l * 0.45;
  const nx = -s * w, ny = c * w;
  return `M${f(x)} ${f(y)}Q${f(mx + nx)} ${f(my + ny)} ${f(tx)} ${f(ty)}Q${f(mx - nx)} ${f(my - ny)} ${f(x)} ${f(y)}Z`;
}
/** midrib line of a leaf */
function ribD(x, y, l, a) {
  const t = (a * Math.PI) / 180;
  return `M${f(x)} ${f(y)}L${f(x + Math.cos(t) * l * 0.85)} ${f(y + Math.sin(t) * l * 0.85)}`;
}
const q = (a, c, b, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;
const BRASS = (id) => rad(id, [[0, '#fff2b8'], [0.3, '#e8c04a'], [0.75, '#b08020'], [1, '#6a4a12']], { cx: 0.32, cy: 0.3, r: 0.8 });

// ---------------------------------------------------------------
function pot() {
  const W = 64, H = 72;
  const defs = rad('tc', [[0, '#ec9a6a'], [0.45, P.terracotta], [1, '#6e2a14']], { cx: 0.3, cy: 0.3, r: 0.85 }) +
    lin('rim', [[0, '#e48a5a'], [1, '#a84a28']]);
  let b = shadow(33, 66, 22, 5);
  // leaves: back (dark) then front (light), radiating from the pot mouth
  const r = rng(5);
  let dk = '', md = '', lt = '', ribs = '';
  for (let i = 0; i < 14; i++) {
    const a = -168 + (i / 13) * 156 + (r() - 0.5) * 14, l = 15 + r() * 10 - Math.abs(a + 90) * 0.05;
    const x = 32 + (r() - 0.5) * 6, y = 40;
    const d = leafD(x, y, l, 6 + r() * 2, a);
    if (i % 3 === 0) dk += d; else if (i % 3 === 1) md += d; else lt += d;
    ribs += ribD(x, y, l, a);
  }
  b += `<path d="${dk}" fill="${P.leafDark}"${st(shade(P.leafDark, -0.3), 0.6)}/>`;
  b += `<path d="${md}" fill="${P.leaf}"${st(P.leafDark, 0.6)}/>`;
  b += `<path d="${lt}" fill="${P.leafLight}"${st(P.leaf, 0.6)}/>`;
  b += `<path d="${ribs}"${st('#d8ecb0', 0.6)} opacity="0.7"/>`;
  // pot body
  b += `<path d="M14 44Q12 58 22 65Q32 69 42 65Q52 58 50 44Z" fill="url(#tc)"${st('#5a2410', 1)}/>`;
  b += `<path d="M18 50q14 5 28 0" ${st('#f0b088', 1)} opacity="0.6"/><path d="M19 55q13 4 26 0" ${st('#6e2a14', 0.8)} opacity="0.5"/>`;
  let dots = '';
  for (let x = 21; x < 45; x += 4) dots += circ(x, 52.5, 0.8);
  b += `<path d="${dots}" fill="#f3e6c8" opacity="0.85"/>`;
  b += `<ellipse cx="32" cy="43" rx="19" ry="4.6" fill="url(#rim)"${st('#5a2410', 1)}/>`;
  b += `<ellipse cx="32" cy="43" rx="15" ry="2.8" fill="#4a2a18"/>`;
  b += `<path d="M18 42q6-3 14-3" ${st('#ffd0b0', 1)} opacity="0.7"/>`;
  b += `<path d="M20 47q-1 8 4 14" ${st('#ffd8b8', 1.6)} opacity="0.45"/>`;
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
function hibiscus() {
  const W = 64, H = 84;
  const defs = rad('pet', [[0, '#7a0a14'], [0.35, '#d81e2a'], [1, '#f2524a']], { cx: 0.5, cy: 0.5, r: 0.5 });
  let b = shadow(32, 78, 26, 6);
  b += `<path d="M30 78q-1-10 2-18M34 78q2-8 6-14" ${st('#5a3a20', 2)}/>`;
  const r = rng(12);
  const blob = (cx, cy, rx, ry, n, rr) => { let d = ''; for (let i = 0; i < n; i++) { const a = r() * 6.283, k = Math.sqrt(r()); d += circ(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, rr * (0.7 + r() * 0.5)); } return d; };
  b += `<ellipse cx="33" cy="50" rx="25" ry="23" fill="#1f4422"/>`;
  b += `<path d="${blob(33, 50, 17, 16, 14, 10)}" fill="#1f4422"/>`;
  b += `<path d="${blob(31, 47, 16, 15, 14, 8.5)}" fill="#2f6a30"/>`;
  b += `<path d="${blob(25, 40, 11, 10, 9, 6.5)}" fill="#4a8a3c"/>`;
  let lv = '', lv2 = '';
  for (let i = 0; i < 34; i++) {
    const a = r() * 6.283, k = 0.4 + 0.6 * Math.sqrt(r());
    const x = 33 + Math.cos(a) * 24 * k, y = 48 + Math.sin(a) * 22 * k;
    const d = leafD(x, y, 6 + r() * 3, 2.6, (Math.atan2(y - 50, x - 32) * 180) / Math.PI + (r() - 0.5) * 50);
    if (y < 46 && x < 36) lv2 += d; else lv += d;
  }
  b += `<path d="${lv}" fill="#3a7a34"${st('#1f4422', 0.5)}/><path d="${lv2}" fill="#7cb44e"${st('#2f6a30', 0.5)}/>`;
  // flowers (5 rounded petals each)
  const flower = (x, y, s, a0) => {
    let p = '';
    for (let k = 0; k < 5; k++) {
      const a = ((a0 + k * 72) * Math.PI) / 180;
      p += circ(x + Math.cos(a) * 4 * s, y + Math.sin(a) * 3.4 * s, 3.6 * s);
    }
    const ea = ((a0 + 20) * Math.PI) / 180;
    return `<path d="${p}" fill="url(#pet)"${st('#7a0a14', 0.5)}/>` +
      `<path d="M${x} ${y}l${f(Math.cos(ea) * 7 * s)} ${f(Math.sin(ea) * 7 * s - 2)}" ${st('#f6d24a', 0.9)}/>` +
      `<circle cx="${f(x + Math.cos(ea) * 7 * s)}" cy="${f(y + Math.sin(ea) * 7 * s - 2)}" r="${f(1.1 * s)}" fill="#ffe46a"/>` +
      `<path d="M${f(x - 3 * s)} ${f(y - 3 * s)}q2-1 3 0" ${st('#ff9a8a', 0.8)} opacity="0.8"/>`;
  };
  b += flower(18, 40, 1, 10) + flower(42, 34, 1.1, -30) + flower(30, 56, 1, 40) + flower(48, 54, 0.85, 80) + flower(26, 26, 0.85, -60);
  // buds
  b += `<path d="${leafD(12, 56, 6, 1.8, -120)}${leafD(52, 42, 6, 1.8, -50)}" fill="#c81e28"/>`;
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
function lantern() {
  const W = 64, H = 116;
  const defs = lin('wd', [[0, '#a87048'], [0.5, '#7a4a28'], [1, '#4a2a16']], { x2: 1, y2: 0 }) +
    rad('glow', [[0, '#ffe28a', 0.85], [0.35, '#ffb84a', 0.4], [1, '#ff9a2a', 0]]) +
    rad('pool', [[0, '#ffcf6a', 0.4], [1, '#ffcf6a', 0]]) +
    rad('globe', [[0, '#fffbe6'], [0.35, '#ffe58a'], [1, '#e8962a']], { cx: 0.45, cy: 0.6, r: 0.6 }) +
    BRASS('br');
  let b = `<ellipse cx="42" cy="104" rx="20" ry="6" fill="url(#pool)"/>`;
  b += shadow(23, 110, 13, 4);
  // stone footing
  b += `<path d="M14 110V103L17 100H29L32 103V110Z" fill="#a49c8c"${st('#5a544a', 0.8)}/><path d="M17 100H29L32 103H14Z" fill="#c8c0b0"/>`;
  // post
  b += `<rect x="18.5" y="14" width="9" height="87" fill="url(#wd)"${st('#3a2010', 0.9)}/>`;
  b += `<path d="M20.5 20V98" ${st('#c89060', 0.8)} opacity="0.6"/><path d="M24 30v6M23 60v8M25 80v5" ${st('#3a2010', 0.6)} opacity="0.6"/>`;
  b += `<path d="M17 14h12l-1-4h-10Z" fill="#8a5a34"${st('#3a2010', 0.8)}/><circle cx="23" cy="8" r="2.6" fill="#8a5a34"${st('#3a2010', 0.8)}/>`;
  // arm + brace
  b += `<path d="M27 19H50" ${st('#3a2010', 4.6)}/><path d="M27 19H50" ${st('#8a5a34', 3)}/><path d="M28 18H49" ${st('#c08a5a', 0.8)}/>`;
  b += `<path d="M27 32Q36 30 40 20" ${st('#3a2010', 3.2)}/><path d="M27 32Q36 30 40 20" ${st('#7a4a28', 2)}/>`;
  b += `<circle cx="50" cy="19" r="1.8" fill="#8a5a34"${st('#3a2010', 0.7)}/>`;
  // glow
  b += `<circle cx="45" cy="47" r="22" fill="url(#glow)"/>`;
  // hurricane lantern
  b += `<path d="M45 21V27M40 34Q40 25 45 25Q50 25 50 34" ${st('#5a4420', 1)}/>`;
  b += `<path d="M38 36Q38 29 45 29Q52 29 52 36Z" fill="url(#br)"${st('#5a3a10', 0.8)}/>`;
  b += `<rect x="37" y="35" width="16" height="3" rx="1" fill="#b08a34"${st('#5a3a10', 0.7)}/>`;
  b += `<path d="M39 38Q35 46 39 54H51Q55 46 51 38Z" fill="url(#globe)"${st('#a8701e', 0.7)}/>`;
  b += `<ellipse cx="45" cy="48" rx="1.6" ry="3.4" fill="#fffdf0"/><path d="M45 52v2" ${st('#a8701e', 1)}/>`;
  b += `<path d="M38.5 38L37 46L38.5 54M51.5 38L53 46L51.5 54M45 38V44" ${st('#5a3a10', 0.8)}/>`;
  b += `<path d="M40.5 41q-1.5 4 0 9" ${st('#ffffff', 1)} opacity="0.7"/>`;
  b += `<path d="M36 54H54L53 61Q45 64 37 61Z" fill="url(#br)"${st('#5a3a10', 0.8)}/>`;
  b += `<path d="M38 57h14" ${st('#fff0b0', 0.7)} opacity="0.7"/>`;
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
function bench() {
  const W = 128, H = 76;
  const wd = '#8a5230', wdD = '#4e2a14', wdL = '#c08458';
  const defs = lin('top', [[0, wdL], [1, wd]]) + lin('fr', [[0, wd], [1, wdD]]) +
    lin('leg', [[0, wdL], [0.5, wd], [1, wdD]], { x2: 1, y2: 0 });
  let b = shadow(64, 70, 58, 7);
  // back legs
  b += `<path d="M20 48V66h4V48ZM104 48V66h4V48Z" fill="${wdD}"/>`;
  // backrest frame
  b += `<rect x="14" y="10" width="100" height="5" rx="2" fill="url(#top)"${st(wdD, 0.9)}/>`;
  b += `<path d="M48 10Q64 0 80 10Z" fill="url(#top)"${st(wdD, 0.9)}/>`;
  let lot = '';
  for (let k = 0; k < 5; k++) lot += leafD(64, 9, 5.5, 1.8, -160 + k * 35);
  b += `<path d="${lot}" fill="${P.gold}"${st('#7a5a1a', 0.4)}/>`;
  b += `<rect x="14" y="31" width="100" height="4" fill="url(#fr)"${st(wdD, 0.8)}/>`;
  // carved openwork: arches between balusters
  let ow = '', arc = '';
  for (let x = 20; x < 110; x += 10) {
    ow += `M${x} 15v16`;
    arc += `M${x} 28Q${x + 5} 18 ${x + 10} 28`;
  }
  b += `<path d="${ow}" ${st(wdD, 3.2)}/><path d="${ow}" ${st(wd, 2)}/><path d="${arc}" ${st(wdD, 2)}/><path d="${arc}" ${st(wdL, 0.9)}/>`;
  let ros = '';
  for (let x = 25; x < 110; x += 10) ros += circ(x, 22, 1.4);
  b += `<path d="${ros}" fill="${P.gold}" opacity="0.85"/>`;
  // end posts of backrest
  b += `<rect x="12" y="8" width="6" height="42" rx="2" fill="url(#leg)"${st(wdD, 0.8)}/><rect x="110" y="8" width="6" height="42" rx="2" fill="url(#leg)"${st(wdD, 0.8)}/>`;
  b += `<circle cx="15" cy="7" r="3" fill="${wdL}"${st(wdD, 0.8)}/><circle cx="113" cy="7" r="3" fill="${wdL}"${st(wdD, 0.8)}/>`;
  // seat top (3/4 visible) and front apron
  b += `<path d="M10 40H118L122 50H6Z" fill="url(#top)"${st(wdD, 0.9)}/>`;
  b += `<path d="M14 43H114M12 46.5H117" ${st(wdD, 0.6)} opacity="0.45"/>`;
  b += `<path d="M6 50H122V55Q112 55 108 60Q100 54 92 58Q84 54 76 58Q70 54 64 58Q58 54 52 58Q44 54 36 58Q28 54 20 60Q16 55 6 55Z" fill="url(#fr)"${st(wdD, 0.9)}/>`;
  b += `<path d="M8 51.5H120" ${st(wdL, 0.8)} opacity="0.7"/>`;
  // armrests scroll
  b += `<path d="M6 40Q4 30 12 30Q18 31 16 36" ${st(wdD, 3.4)}/><path d="M6 40Q4 30 12 30Q18 31 16 36" ${st(wd, 2)}/>`;
  b += `<path d="M122 40Q124 30 116 30Q110 31 112 36" ${st(wdD, 3.4)}/><path d="M122 40Q124 30 116 30Q110 31 112 36" ${st(wd, 2)}/>`;
  // front cabriole legs
  const leg = (x, dir) => `<path d="M${x} 54Q${x + dir * 5} 60 ${x + dir * 1} 66Q${x - dir * 2} 68 ${x + dir * 4} 69L${x + dir * 6} 69Q${x + dir * 3} 64 ${x + dir * 7} 56Z" fill="url(#leg)"${st(wdD, 0.8)}/>`;
  b += leg(10, 1) + leg(118, -1) + leg(60, 1);
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
function alpona() {
  const W = 64, H = 64;
  const defs = rad('earth', [[0, '#c86a44'], [0.7, '#a8452c'], [1, '#8a3420']], { cx: 0.45, cy: 0.42 });
  const cx = 32, cy = 33, wh = '#fbf6e8';
  let b = `<ellipse cx="${cx}" cy="${cy + 1.5}" rx="30" ry="26.5" fill="#3a2010" opacity="0.18"/>`;
  b += `<ellipse cx="${cx}" cy="${cy}" rx="29" ry="25.5" fill="url(#earth)"/>`;
  const E = (x, y) => [cx + x, cy + y * 0.88]; // squash for 3/4 floor
  // outer petal border
  let pet = '', dots = '', sw = '';
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const [x, y] = E(Math.cos(a) * 22, Math.sin(a) * 22);
    pet += leafD(x, y, 5, 1.6, (a * 180) / Math.PI);
    const [dx, dy] = E(Math.cos(a + 0.2) * 25, Math.sin(a + 0.2) * 25);
    dots += circ(dx, dy, 0.9);
  }
  // swirl ring
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.2;
    const [x, y] = E(Math.cos(a) * 16, Math.sin(a) * 16);
    const [x2, y2] = E(Math.cos(a + 0.5) * 16, Math.sin(a + 0.5) * 16);
    sw += `M${f(x)} ${f(y)}Q${f((x + x2) / 2 + Math.cos(a + 0.25) * 4)} ${f((y + y2) / 2 + Math.sin(a + 0.25) * 4)} ${f(x2)} ${f(y2)}`;
    sw += `M${f(x)} ${f(y)}c${f(Math.cos(a) * -3)} ${f(Math.sin(a) * -3)} ${f(Math.cos(a + 1.5) * 3)} ${f(Math.sin(a + 1.5) * 3)} 0 0`;
    const [cx2, cy2] = E(Math.cos(a) * 16, Math.sin(a) * 16);
    dots += circ(cx2, cy2, 1.3);
  }
  // central lotus
  let lot = '';
  for (let k = 0; k < 8; k++) lot += leafD(cx, cy, 10, 3.6, k * 45);
  let inner = '';
  for (let k = 0; k < 8; k++) inner += leafD(cx, cy, 5.5, 1.8, k * 45 + 22.5);
  b += `<g transform="translate(0 ${f(cy * 0.12)}) scale(1 0.88)">` +
    `<path d="${lot}" fill="${wh}"${st('#e8dcc4', 0.4)}/><path d="${inner}" fill="#c8583a"/>` +
    `<circle cx="${cx}" cy="${cy}" r="2.6" fill="${P.turmeric}"${st(wh, 1)}/></g>`;
  b += `<path d="${pet}" fill="${wh}"/><path d="${dots}" fill="${wh}"/><path d="${sw}" ${st(wh, 1.3)}/>`;
  b += `<ellipse cx="${cx}" cy="${cy}" rx="19.5" ry="17.2" fill="none"${st(wh, 0.8)} stroke-dasharray="1.5 2"/>`;
  b += `<path d="M10 24Q20 12 34 10" ${st('#f0a07a', 1.4)} opacity="0.35"/>`;
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
function horse() {
  const W = 64, H = 92;
  const tc = '#c8643a', tcD = '#7a3218';
  const defs = lin('tb', [[0, '#e8905c'], [0.5, tc], [1, '#8e3c1e']], { x2: 1, y2: 0.6 }) +
    lin('tn', [[0, '#e48a58'], [0.6, tc], [1, '#9a4220']], { x2: 1, y2: 0 });
  let b = shadow(34, 86, 24, 5);
  // base
  b += `<path d="M14 84H54L52 89H16Z" fill="#9a4a28"${st(tcD, 0.8)}/><path d="M14 84H54" ${st('#e09a70', 0.8)}/>`;
  // far legs
  b += `<rect x="28" y="64" width="6" height="21" rx="2" fill="#8e3c1e"/><rect x="47" y="64" width="6" height="21" rx="2" fill="#8e3c1e"/>`;
  // tail
  b += `<path d="M52 56Q62 50 58 36Q56 32 54 36Q58 46 50 52Z" fill="url(#tb)"${st(tcD, 0.8)}/>`;
  // body
  b += `<rect x="18" y="50" width="38" height="20" rx="9" fill="url(#tb)"${st(tcD, 1)}/>`;
  // saddle cloth with incised scallops
  b += `<path d="M30 50H46V66Q42 69 38 66Q34 69 30 66Z" fill="#b4522c"${st(tcD, 0.8)}/>`;
  b += `<path d="M30 54H46M30 58H46" ${st(tcD, 0.7)}/>`;
  let dots = '';
  for (let x = 32; x < 46; x += 3) dots += circ(x, 62, 0.7);
  b += `<path d="${dots}" fill="${tcD}"/>`;
  // near legs
  b += `<rect x="21" y="64" width="6.5" height="21" rx="2.4" fill="url(#tn)"${st(tcD, 0.8)}/><rect x="41" y="64" width="6.5" height="21" rx="2.4" fill="url(#tn)"${st(tcD, 0.8)}/>`;
  b += `<path d="M21 78h6.5M41 78h6.5" ${st(tcD, 0.8)}/>`;
  // tall neck
  b += `<path d="M18 60L14 24Q16 16 24 17L32 54Z" fill="url(#tn)"${st(tcD, 1)}/>`;
  // mane ridge (notched)
  b += `<path d="M24 17L27 22L25 24L29 30L27 32L31 40L29 42L32 50" ${st(tcD, 1)}/>`;
  // neck rings & necklace
  b += `<path d="M16 40Q22 42 28 40M16.6 44Q22 46 29 44" ${st(tcD, 1)}/>`;
  let nk = '';
  for (let t = 0; t <= 1; t += 0.2) nk += circ(q(17, 23, 30, t), q(48, 52, 48, t), 1.2);
  b += `<path d="${nk}" fill="#e8a070"${st(tcD, 0.5)}/>`;
  // head (long, angled down-left)
  b += `<path d="M14 22Q8 22 5 34Q4 39 9 39Q12 38 22 28Z" fill="url(#tn)"${st(tcD, 1)}/>`;
  b += `<path d="M7 35q2 1 4 0" ${st(tcD, 0.8)}/>`;
  b += `<ellipse cx="14" cy="26" rx="2" ry="1.6" fill="#f3e6c8"${st(tcD, 0.6)}/><circle cx="13.6" cy="26" r="0.9" fill="#2a140a"/>`;
  // tall ears
  b += `<path d="${leafD(15, 20, 15, 3.2, -102)}${leafD(20, 19, 15, 3.2, -80)}" fill="url(#tn)"${st(tcD, 0.9)}/>`;
  b += `<path d="${ribD(15, 20, 12, -102)}${ribD(20, 19, 12, -80)}" ${st(tcD, 0.7)}/>`;
  // highlights
  b += `<path d="M16.5 30L19 54" ${st('#f6b88a', 1.4)} opacity="0.6"/><path d="M22 53Q36 51 50 53" ${st('#f6b88a', 1.2)} opacity="0.6"/>`;
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
function swing() {
  const W = 128, H = 136;
  const wd = '#8a5a34', wdD = '#4a2a14', wdL = '#c08a5a';
  const defs = lin('post', [[0, wdL], [0.5, wd], [1, wdD]], { x2: 1, y2: 0 }) + lin('top', [[0, wdL], [1, wd]]) + lin('fr', [[0, wd], [1, wdD]]);
  let b = shadow(64, 128, 60, 7) + shadow(64, 124, 26, 4, 0.8);
  // feet braces
  const post = (x) => `<rect x="${x - 4}" y="14" width="8" height="114" rx="1.5" fill="url(#post)"${st(wdD, 0.9)}/>` +
    `<path d="M${x - 16} 128L${x} 104L${x + 16} 128" ${st(wdD, 4.4)}/><path d="M${x - 16} 128L${x} 104L${x + 16} 128" ${st(wd, 3)}/>` +
    `<path d="M${x - 3} 24v100" ${st(wdL, 0.8)} opacity="0.6"/>`;
  b += post(14) + post(114);
  // crossbeam (top visible)
  b += `<path d="M4 10H124L122 14H6Z" fill="${wdL}"${st(wdD, 0.8)}/><rect x="6" y="14" width="116" height="7" fill="url(#fr)"${st(wdD, 0.9)}/>`;
  b += `<circle cx="14" cy="17.5" r="1.4" fill="#c9a043"/><circle cx="114" cy="17.5" r="1.4" fill="#c9a043"/>`;
  // ropes (twisted)
  let rope = '', tw = '';
  for (const x of [40, 88]) {
    rope += `M${x} 21V96`;
    for (let y = 24; y < 95; y += 4) tw += `M${x - 1.2} ${y}l2.4 2`;
  }
  b += `<path d="${rope}" ${st('#7a6038', 2.6)}/><path d="${rope}" ${st('#d8c08a', 1.6)}/><path d="${tw}" ${st('#7a6038', 0.6)}/>`;
  // garlands on crossbeam (swags) and on ropes
  const swag = (x0, x1, y0, sag, n, c1, c2) => {
    let a = '', bb = '';
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = q(x0, (x0 + x1) / 2, x1, t), y = q(y0, y0 + sag, y0, t);
      if (i % 2) a += circ(x, y, 2.3); else bb += circ(x, y, 2.3);
    }
    return `<path d="${a}" fill="${c1}"${st('#a04a08', 0.5)}/><path d="${bb}" fill="${c2}"${st('#a06008', 0.5)}/>`;
  };
  b += swag(16, 40, 21, 14, 9, '#f28a1a', '#f6c22a') + swag(40, 88, 21, 18, 15, '#f6c22a', '#f28a1a') + swag(88, 112, 21, 14, 9, '#f28a1a', '#f6c22a');
  // hanging drops
  b += `<path d="M64 39V52M28 34V44M100 34V44" ${st('#7a5a20', 0.6)}/>`;
  b += `<path d="${circ(64, 54, 2.4)}${circ(28, 46, 2)}${circ(100, 46, 2)}" fill="${P.red}"/>`;
  // rope wraps of marigold
  let rw = '';
  for (const x of [40, 88]) for (let y = 60; y < 92; y += 5) rw += circ(x, y, 1.7);
  b += `<path d="${rw}" fill="#f6a020"${st('#a05a08', 0.4)}/>`;
  // plank seat
  b += `<path d="M32 94H96L100 100H28Z" fill="url(#top)"${st(wdD, 0.9)}/>`;
  b += `<path d="M28 100H100V104Q64 108 28 104Z" fill="url(#fr)"${st(wdD, 0.9)}/>`;
  b += `<path d="M34 96.5H94" ${st(wdD, 0.6)} opacity="0.5"/>`;
  b += `<path d="M36 102h56" ${st(P.gold, 0.9)} stroke-dasharray="2 3"/>`;
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
function lotusBowl() {
  const W = 64, H = 60;
  const defs = BRASS('br') + lin('rim', [[0, '#fff0b0'], [0.5, '#e2b33c'], [1, '#8a6418']]) +
    rad('wat', [[0, '#5a9a8c'], [1, '#2a5a52']], { cx: 0.4, cy: 0.4 });
  let b = shadow(32, 55, 27, 5);
  // feet
  b += `<path d="M16 50l-2 5h6l1-4ZM48 50l2 5h-6l-1-4Z" fill="#a07a24"${st('#5a3a10', 0.7)}/>`;
  // bowl body
  b += `<path d="M4 32Q6 52 32 53Q58 52 60 32Z" fill="url(#br)"${st('#5a3a10', 1)}/>`;
  b += `<path d="M10 38Q16 48 30 49" ${st('#fff4c8', 1.4)} opacity="0.6"/>`;
  b += `<path d="M8 41Q32 50 56 41" ${st('#7a5212', 0.8)} opacity="0.6"/>`;
  // rim
  b += `<ellipse cx="32" cy="32" rx="28" ry="9.5" fill="url(#rim)"${st('#5a3a10', 1)}/>`;
  b += `<ellipse cx="32" cy="32.6" rx="25" ry="7.6" fill="url(#wat)"/>`;
  b += `<path d="M14 31q8-4 18-4" ${st('#d0ece4', 0.9)} opacity="0.7"/>`;
  // pad, petals, lotuses
  b += `<path d="M40 35L47 33A7 3.6 0 1 1 46 37Z" fill="#3e7a34"${st('#24502a', 0.5)}/>`;
  const r = rng(9);
  let mg = '', mg2 = '';
  for (let i = 0; i < 16; i++) {
    const a = r() * 6.283, k = Math.sqrt(r());
    const x = 32 + Math.cos(a) * 21 * k, y = 32.6 + Math.sin(a) * 6 * k;
    if (i % 2) mg += leafD(x, y, 2.2, 1, r() * 360); else mg2 += leafD(x, y, 2.2, 1, r() * 360);
  }
  b += `<path d="${mg}" fill="#f29a1a"/><path d="${mg2}" fill="#f6c42a"/>`;
  const lotus = (x, y, s) => {
    let back = '', front = '';
    for (const a of [-160, -130, -50, -20]) back += leafD(x, y, 7 * s, 2.8 * s, a);
    for (const a of [-115, -90, -65, -145, -35]) front += leafD(x, y + 0.5, 6.5 * s, 2.5 * s, a);
    return `<path d="${back}" fill="#d0607e"/><path d="${front}" fill="#f6a8c4"${st('#c0506e', 0.4)}/>` +
      `<path d="${leafD(x, y + 0.5, 6 * s, 1.6 * s, -90)}" fill="#fcd8e6"/><circle cx="${x}" cy="${f(y - 2.2 * s)}" r="${f(1.1 * s)}" fill="#f4d04a"/>`;
  };
  b += lotus(23, 33, 1.15) + lotus(39, 31, 0.95);
  b += `<path d="M8 30Q14 25 26 23.5" ${st('#fffbe0', 1.2)} opacity="0.8"/>`;
  return svg(W, H, b, defs);
}

// ---------------------------------------------------------------
function fanush() {
  const W = 128, H = 124;
  const defs = rad('lg', [[0, '#ffd77a', 0.6], [1, '#ffb84a', 0]]) + rad('sh', [[0, '#ffffff', 0.55], [0.5, '#ffffff', 0], [1, '#000000', 0.25]], { cx: 0.35, cy: 0.35, r: 0.75 });
  let b = shadow(12, 118, 9, 3) + shadow(116, 118, 9, 3);
  const pole = (x) => `<path d="M${x} 118V8" ${st('#5a5020', 4.6)}/><path d="M${x} 118V8" ${st('#b8b060', 3.2)}/>` +
    `<path d="M${x - 0.8} 116V9M${x - 2} 30h4M${x - 2} 56h4M${x - 2} 82h4M${x - 2} 106h4" ${st('#e8e0a0', 0.8)}/>` +
    `<path d="M${x - 3} 118q3-3 6 0" ${st('#5a4a2a', 1)}/>`;
  b += pole(12) + pole(116);
  // string
  b += `<path d="M12 14Q64 54 116 14" ${st('#5a4a2a', 0.9)}/>`;
  const cols = [['#e8402a', '#9a1a10'], ['#f2b42a', '#9a6a10'], ['#e85a9a', '#9a2a5a'], ['#2ab0a0', '#14605a'], ['#7ac040', '#3a6a1a'], ['#f2782a', '#9a3a10']];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = q(12, 64, 116, t), y = q(14, 54, 14, t);
    const [c, cd] = cols[i];
    const L = 8 + (i % 2) * 6; // alternate drop lengths
    const cy = y + L + 8;
    b += `<circle cx="${f(x)}" cy="${f(cy)}" r="15" fill="url(#lg)"/>`;
    b += `<path d="M${f(x)} ${f(y)}V${f(cy - 9)}" ${st('#5a4a2a', 0.7)}/>`;
    if (i % 2) {
      // round akash-prodip style
      b += `<ellipse cx="${f(x)}" cy="${f(cy)}" rx="7" ry="8" fill="${c}"${st(cd, 0.8)}/>`;
      b += `<path d="M${f(x)} ${f(cy - 8)}Q${f(x - 4)} ${f(cy)} ${f(x)} ${f(cy + 8)}Q${f(x + 4)} ${f(cy)} ${f(x)} ${f(cy - 8)}M${f(x - 7)} ${f(cy)}H${f(x + 7)}" ${st(cd, 0.6)} opacity="0.7"/>`;
      b += `<ellipse cx="${f(x)}" cy="${f(cy)}" rx="7" ry="8" fill="url(#sh)"/>`;
    } else {
      // cylinder lantern with frills
      b += `<path d="M${f(x - 6)} ${f(cy - 7)}H${f(x + 6)}Q${f(x + 8)} ${f(cy)} ${f(x + 6)} ${f(cy + 7)}H${f(x - 6)}Q${f(x - 8)} ${f(cy)} ${f(x - 6)} ${f(cy - 7)}Z" fill="${c}"${st(cd, 0.8)}/>`;
      b += `<path d="M${f(x - 3)} ${f(cy - 7)}V${f(cy + 7)}M${f(x + 3)} ${f(cy - 7)}V${f(cy + 7)}" ${st(cd, 0.6)} opacity="0.6"/>`;
      b += `<rect x="${f(x - 6)}" y="${f(cy - 7)}" width="12" height="14" fill="url(#sh)"/>`;
      b += `<path d="M${f(x - 7)} ${f(cy - 7)}H${f(x + 7)}M${f(x - 7)} ${f(cy + 7)}H${f(x + 7)}" ${st('#f8e6b0', 1.6)}/>`;
    }
    b += `<rect x="${f(x - 2.4)}" y="${f(cy - 10)}" width="4.8" height="2.4" fill="#c9a043"/>`;
    b += `<ellipse cx="${f(x)}" cy="${f(cy + 1)}" rx="2" ry="3" fill="#fff6c8" opacity="0.75"/>`;
    b += `<path d="M${f(x)} ${f(cy + 8)}v5M${f(x - 1.5)} ${f(cy + 11)}l1.5 3 1.5-3" ${st(cd, 1)}/>`;
  }
  return svg(W, H, b, defs);
}

export default {
  deco_pot: { w: 64, h: 72, draw: () => pot() },
  deco_hibiscus: { w: 64, h: 84, draw: () => hibiscus() },
  deco_lantern: { w: 64, h: 116, draw: () => lantern() },
  deco_bench: { w: 128, h: 76, draw: () => bench() },
  deco_alpona: { w: 64, h: 64, draw: () => alpona() },
  deco_horse: { w: 64, h: 92, draw: () => horse() },
  deco_swing: { w: 128, h: 136, draw: () => swing() },
  deco_lotus_bowl: { w: 64, h: 60, draw: () => lotusBowl() },
  deco_fanush: { w: 128, h: 124, draw: () => fanush() },
};
