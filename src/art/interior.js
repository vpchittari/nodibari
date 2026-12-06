// =============================================================
// art/interior.js — objects inside the shut-up Basak house.
// Dusty, neglected, monsoon-damp. Anchor = bottom-centre.
// =============================================================
import { svg, lin, rad, shadow, shade, P, scatter, rng, f } from './lib.js';

const INK = P.ink;

// ---------- shared helpers ----------
/** dust specks inside a rectangle */
const specks = (seed, x, y, w, h, n, col = '#e6d8ba', op = 0.6) =>
  scatter(n, seed, (i, r) =>
    `<circle cx="${f(x + r() * w)}" cy="${f(y + r() * h)}" r="${f(0.3 + r() * 0.6)}" fill="${col}" opacity="${f(op * (0.4 + r() * 0.6))}"/>`);

/** soft dust film over a top surface */
const film = (x, y, w, h, op = 0.28) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#d9caa6" opacity="${op}"/>`;

/** cobweb fan anchored at a corner (x, y), strands between angles a0..a1 (degrees) */
function web(x, y, r, a0, a1, n = 5, op = 0.6) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    pts.push([Math.cos(a), Math.sin(a)]);
  }
  let s = `<path d="M${x} ${y} ${pts.map(([c, sn]) => `L${f(x + c * r)} ${f(y + sn * r)}`).join(' ')}Z" fill="#f2ede2" opacity="${f(op * 0.18)}"/>`;
  for (const [c, sn] of pts) s += `<path d="M${x} ${y} L${f(x + c * r)} ${f(y + sn * r)}" stroke="#f4efe6" stroke-width="0.4" opacity="${op}"/>`;
  for (const k of [0.3, 0.55, 0.8]) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const [c, sn] = pts[i], px = x + c * r * k, py = y + sn * r * k;
      if (i === 0) d = `M${f(px)} ${f(py)}`;
      else {
        const [pc, ps] = pts[i - 1];
        const mx = x + ((c + pc) / 2) * r * k * 0.86, my = y + ((sn + ps) / 2) * r * k * 0.86;
        d += ` Q${f(mx)} ${f(my + 0.6)} ${f(px)} ${f(py)}`;
      }
    }
    s += `<path d="${d}" stroke="#f4efe6" stroke-width="0.35" fill="none" opacity="${op}"/>`;
  }
  return s;
}

/** wavy grain lines inside a rect (horizontal) */
function grain(seed, x, y, w, h, n, col = '#3a2212', op = 0.35) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const gy = y + ((i + 0.5) / n) * h + (r() - 0.5) * (h / n) * 0.6;
    const a = 0.3 + r() * 0.8, x0 = x + r() * w * 0.2, x1 = x + w - r() * w * 0.2;
    s += `<path d="M${f(x0)} ${f(gy)} Q${f((x0 + x1) / 2)} ${f(gy + a * (r() > 0.5 ? 1 : -1))} ${f(x1)} ${f(gy)}" stroke="${col}" stroke-width="0.5" fill="none" opacity="${op}"/>`;
  }
  return s;
}
/** vertical grain */
function vgrain(seed, x, y, w, h, n, col = '#3a2212', op = 0.35) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const gx = x + ((i + 0.5) / n) * w + (r() - 0.5) * (w / n) * 0.6;
    const a = 0.3 + r() * 0.8, y0 = y + r() * h * 0.15, y1 = y + h - r() * h * 0.15;
    s += `<path d="M${f(gx)} ${f(y0)} Q${f(gx + a * (r() > 0.5 ? 1 : -1))} ${f((y0 + y1) / 2)} ${f(gx)} ${f(y1)}" stroke="${col}" stroke-width="0.5" fill="none" opacity="${op}"/>`;
  }
  return s;
}

const woodDefs = (p = 'w') =>
  lin(`${p}t`, [[0, '#9a6a40'], [1, '#7a5030']]) + // top surface
  lin(`${p}f`, [[0, '#6e4628'], [1, '#4a2e18']]) + // front face
  lin(`${p}s`, [[0, '#4e3019'], [1, '#341e0e']]);  // shaded side

const glowDef = (id) => rad(id, [[0, '#ffe7a0', 0.75], [0.35, '#f5c95a', 0.35], [1, '#e2b33c', 0]]);

// ---------- flat floor objects ----------
function dustPile() {
  const defs = rad('dp', [[0, '#a89880', 0.9], [0.6, '#9a8a70', 0.55], [1, '#8a7a62', 0]]) +
    rad('dm', [[0, '#cbbd9e'], [0.6, '#aa9a7c'], [1, '#86765c']], { fx: 0.35, fy: 0.3 });
  let b = `<ellipse cx="32" cy="36" rx="28" ry="20" fill="url(#dp)"/>`;
  b += `<ellipse cx="34" cy="38" rx="17" ry="10" fill="#7a6448" opacity="0.25"/>`;
  b += `<path d="M14 40 C16 32 24 27 32 27 C42 27 50 32 51 40 C47 44 20 45 14 40Z" fill="url(#dm)"/>`;
  b += `<path d="M26 37 C30 33 36 33 42 35 C38 38 30 39 26 37Z" fill="#b8aa8c" opacity="0.6"/>`;
  b += `<path d="M16 41 C24 44 42 44 50 41" stroke="#8a7254" stroke-width="0.9" fill="none" opacity="0.5"/>`;
  // plaster flakes (angular, cream with shaded edge)
  b += scatter(9, 4, (i, r) => {
    const x = 10 + r() * 44, y = 24 + r() * 24, s = 1.6 + r() * 2.4, a = r() * 180;
    return `<path d="M${f(x)} ${f(y)} l${f(s)} ${f(-s * 0.4)} l${f(s * 0.4)} ${f(s * 0.8)} l${f(-s * 1.1)} ${f(s * 0.5)}Z" fill="#d2c4a4" stroke="#7a6a50" stroke-width="0.4" opacity="0.9" transform="rotate(${f(a)} ${f(x)} ${f(y)})"/>`;
  });
  // brick crumbs and grit
  b += scatter(5, 5, (i, r) => {
    const x = 12 + r() * 42, y = 26 + r() * 20;
    return `<rect x="${f(x)}" y="${f(y)}" width="${f(1.2 + r() * 1.4)}" height="${f(0.9 + r() * 1)}" rx="0.4" fill="${r() > 0.5 ? '#8a4a34' : '#7a4430'}" transform="rotate(${f(r() * 90)} ${f(x)} ${f(y)})"/>`;
  });
  b += specks(6, 6, 16, 52, 36, 45, '#5e4c36', 0.6) + specks(7, 12, 22, 40, 22, 14, '#e6dcc4', 0.5);
  // a dry twig and a feather
  b += `<path d="M44 44 L54 41 M50 42.2 l2 -2.6" stroke="#5c3a20" stroke-width="0.9" stroke-linecap="round"/>`;
  b += `<path d="M13 30 q4 -3 9 -2" stroke="#e8e0d0" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M13 30 q4 -3 9 -2" stroke="#9a8e7e" stroke-width="0.3" fill="none"/>`;
  return svg(64, 64, b, defs);
}

function papers() {
  const defs = lin('pp', [[0, '#efe0b4'], [1, '#d8c08a']]) + lin('pl', [[0, '#8a2a22'], [1, '#5e1a14']]);
  let b = `<ellipse cx="32" cy="38" rx="28" ry="18" fill="#3b2a1e" opacity="0.15"/>`;
  const sheet = (x, y, w, h, a, lines = 5, curl = true, tone = 'url(#pp)') => {
    let s = `<g transform="rotate(${a} ${x + w / 2} ${y + h / 2})">`;
    s += `<rect x="${x + 0.8}" y="${y + 1}" width="${w}" height="${h}" fill="#3b2a1e" opacity="0.25"/>`;
    s += `<path d="M${x} ${y} H${x + w - (curl ? 3 : 0)} L${x + w} ${y + (curl ? 3 : 0)} V${y + h} H${x}Z" fill="${tone}" stroke="#a88c5a" stroke-width="0.4"/>`;
    if (curl) s += `<path d="M${x + w - 3} ${y} L${x + w - 3} ${y + 3} L${x + w} ${y + 3}Z" fill="#c8ad78"/>`;
    for (let i = 0; i < lines; i++) {
      const ly = y + 3 + i * ((h - 5) / lines);
      s += `<path d="M${x + 2} ${f(ly)} H${f(x + w - 2 - (i % 3) * 2)}" stroke="#5a4a3a" stroke-width="0.5" opacity="0.55" stroke-dasharray="${2 + (i % 2)} 0.8"/>`;
    }
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#7a6040" opacity="0.08"/>`;
    return s + '</g>';
  };
  b += sheet(8, 26, 18, 22, -18, 6);
  b += sheet(36, 30, 20, 16, 14, 5);
  // open ledger with cloth binding
  b += `<g transform="rotate(-6 32 36)">`;
  b += `<path d="M14 30 L31 27 L31 46 L14 49Z" fill="url(#pl)"/><path d="M33 27 L50 30 L50 49 L33 46Z" fill="url(#pl)"/>`;
  b += `<path d="M15 30.5 L31 28 L31 45 L15 47.6Z" fill="#ead9ae"/><path d="M33 28 L49 30.5 L49 47.6 L33 45Z" fill="#e2cf9e"/>`;
  b += `<path d="M31 28 Q32 29 33 28 V45 Q32 46.4 31 45Z" fill="#b39868"/>`;
  for (let i = 0; i < 6; i++) {
    b += `<path d="M17 ${32 + i * 2.4} L29 ${f(30 + i * 2.4)}" stroke="#4a3a2a" stroke-width="0.45" opacity="0.6"/>`;
    b += `<path d="M35 ${f(30.4 + i * 2.4)} L47 ${32.6 + i * 2.4}" stroke="#4a3a2a" stroke-width="0.45" opacity="0.6"/>`;
  }
  b += `<path d="M21 30 V46.5 M41 29.6 V46.4" stroke="#a8452c" stroke-width="0.4" opacity="0.5"/>`;
  b += `</g>`;
  b += sheet(24, 38, 16, 14, 32, 4, true);
  b += sheet(40, 18, 14, 12, -30, 3, false, '#e8d6a6');
  // water stain + dust
  b += `<ellipse cx="44" cy="44" rx="6" ry="3.4" fill="#9a7a48" opacity="0.25"/>`;
  b += specks(12, 8, 20, 50, 34, 35, '#e9dcc0', 0.7);
  return svg(64, 64, b, defs);
}

function page() {
  const defs = glowDef('pg') + lin('pq', [[0, '#f4e6bc'], [1, '#dcc48e']]);
  let b = `<ellipse cx="32" cy="34" rx="31" ry="26" fill="url(#pg)"/><ellipse cx="32" cy="34" rx="22" ry="16" fill="url(#pg)"/>`;
  b += `<g transform="rotate(-12 32 34)">`;
  b += `<path d="M14 24 L48 22 L49 27 L47 30 L49 34 L47.6 38 L49 44 L16 46 L15 41 L16.6 37 L14.6 33 L16 29Z" fill="#3b2a1e" opacity="0.25" transform="translate(1 1.2)"/>`;
  b += `<path d="M14 24 L48 22 L49 27 L47 30 L49 34 L47.6 38 L49 44 L16 46 L15 41 L16.6 37 L14.6 33 L16 29Z" fill="url(#pq)" stroke="#b08a48" stroke-width="0.6"/>`;
  // palm-leaf style: two binding holes and lines of script
  b += `<circle cx="22" cy="34.4" r="1.1" fill="#8a6a3a"/><circle cx="41" cy="33.6" r="1.1" fill="#8a6a3a"/>`;
  for (let i = 0; i < 5; i++) {
    const y = 26.6 + i * 3.8;
    b += `<path d="M18 ${y} q4 -1 8 0 t8 0 t8 0 t5 0" stroke="#5a3a22" stroke-width="0.6" fill="none" opacity="0.75"/>`;
    b += `<path d="M18 ${y - 1.1} H${45 - (i % 2) * 3}" stroke="#5a3a22" stroke-width="0.45" opacity="0.6"/>`;
  }
  b += `<circle cx="31.5" cy="34" r="2.6" fill="none" stroke="#b3261e" stroke-width="0.6" opacity="0.7"/>`;
  b += `<path d="M14 24 L48 22" stroke="#fff6dc" stroke-width="0.8" opacity="0.8"/>`;
  b += `</g>`;
  // sparkles
  for (const [x, y, s] of [[12, 18, 2.4], [52, 22, 1.8], [50, 48, 2.2], [17, 50, 1.4]]) {
    b += `<path d="M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3}Z" fill="#fff3c4"/>`;
  }
  return svg(64, 64, b, defs);
}

function rugRoll() {
  const defs = lin('rr', [[0, '#c0563a'], [0.35, '#a83e2a'], [0.8, '#7a2a1c'], [1, '#5a1e14']]) +
    rad('re', [[0, '#5a1e14'], [1, '#8a3a26']]);
  let b = shadow(32, 50, 28, 7);
  // cylinder body lying left-right
  b += `<path d="M10 30 H52 A6 10 0 0 1 52 50 H10Z" fill="url(#rr)"/>`;
  // woven bands
  for (const x of [16, 22, 40, 46]) {
    b += `<rect x="${x}" y="30" width="3" height="20" fill="${x === 22 || x === 40 ? P.indigo : '#d9b46a'}" opacity="0.85"/>`;
  }
  b += scatter(10, 21, (i, r) => {
    const x = 26 + r() * 12, y = 32 + r() * 14;
    return `<path d="M${f(x)} ${f(y)} l2 2 l-2 2 l-2 -2Z" fill="${r() > 0.5 ? '#e8c06a' : P.indigo}" opacity="0.8"/>`;
  });
  b += `<path d="M10 30 H52 A6 10 0 0 1 52 50 H10Z" fill="url(#rr)" opacity="0.45"/>`;
  b += `<path d="M12 32.5 H50" stroke="#f0b090" stroke-width="1.2" opacity="0.35" stroke-linecap="round"/>`;
  // left end: spiral roll
  b += `<ellipse cx="10" cy="40" rx="6" ry="10" fill="url(#re)" stroke="#4a1810" stroke-width="0.6"/>`;
  b += `<path d="M10 40 m0 -1.4 a1.4 1.6 0 1 1 -0.1 0 m0 -1.6 a2.8 3.6 0 1 0 2.4 2 m-2.4 -4.6 a4.4 6.2 0 1 1 -3.6 3" stroke="#c8704a" stroke-width="0.6" fill="none"/>`;
  b += `<path d="M10 30 A6 10 0 0 0 10 50" stroke="#d9b46a" stroke-width="0.8" fill="none" opacity="0.7"/>`;
  // loose end lying flat at the front + fringe
  b += `<path d="M24 50 L48 50 L50 56 L22 56Z" fill="#8a3020"/><path d="M26 51.2 H46.6" stroke="#d9b46a" stroke-width="0.8" opacity="0.8"/>`;
  b += `<path d="M25 53.6 H48" stroke="${P.indigo}" stroke-width="1" opacity="0.8"/>`;
  b += scatter(14, 22, (i) => `<path d="M${f(23 + i * 2)} 56 l${f((i % 3) - 1) * 0.5} 3" stroke="#e8dcc0" stroke-width="0.6" stroke-linecap="round"/>`);
  // dust lying on the top of the roll
  b += film(12, 30, 40, 4, 0.35) + specks(23, 12, 29, 40, 6, 22, '#efe2c4', 0.8);
  b += `<path d="M52 30 A6 10 0 0 1 52 50" stroke="#3b1a10" stroke-width="0.6" fill="none"/>`;
  b += `<path d="M10 30 H52" stroke="#4a1810" stroke-width="0.5" opacity="0.6"/>`;
  return svg(64, 64, b, defs);
}

function lampBroken() {
  const defs = lin('lb', [[0, '#f0d27a'], [0.45, '#c9a043'], [1, '#6e5018']]) +
    rad('lo', [[0, '#3a2a14', 0.55], [1, '#3a2a14', 0]]) +
    rad('lg', [[0, '#ffffff', 0.15], [0.7, '#cfe0d8', 0.35], [1, '#9ab0a8', 0.6]], { fx: 0.35, fy: 0.3 });
  let b = `<ellipse cx="40" cy="47" rx="20" ry="7" fill="url(#lo)"/>`; // spilled kerosene stain
  b += shadow(32, 45, 24, 6);
  // lantern lying on its side: fount (tank) right, globe middle, cap + handle left
  b += `<g transform="rotate(-6 32 38)">`;
  // fount: squat drum seen from its base
  b += `<path d="M40 27 H50 Q55 27 55 38 Q55 49 50 49 H40Z" fill="url(#lb)" stroke="#5a4018" stroke-width="0.6"/>`;
  b += `<ellipse cx="50" cy="38" rx="5" ry="11" fill="#b08a34" stroke="#5a4018" stroke-width="0.6"/>`;
  b += `<ellipse cx="50" cy="38" rx="3.4" ry="8" fill="none" stroke="#e8c76a" stroke-width="0.7" opacity="0.8"/>`;
  b += `<path d="M41 29 H49" stroke="#fff0b0" stroke-width="1" opacity="0.7" stroke-linecap="round"/>`;
  b += `<rect x="37" y="30" width="3.4" height="16" fill="#8a6a28" stroke="#5a4018" stroke-width="0.5"/>`;
  // wick tube + wick inside the broken globe
  b += `<rect x="30" y="36" width="7" height="4" fill="#a8843a"/><path d="M28 37 h2.4 v2 h-2.4Z" fill="#2a1a10"/>`;
  // glass globe (bulbous), a chunk broken away
  b += `<ellipse cx="27" cy="38" rx="10" ry="10.5" fill="url(#lg)" stroke="#e8f2ee" stroke-width="0.6"/>`;
  b += `<path d="M22 31 L26 34.5 L24 38 L29 41 L27 45.5 L22 47 Q17 43 17.2 38 Q17.4 33 22 31Z" fill="#1e1610" opacity="0.55"/>`;
  b += `<path d="M22 31 L26 34.5 L24 38 L29 41 L27 45.5 L22 47" stroke="#f6faf8" stroke-width="0.6" fill="none"/>`;
  b += `<path d="M30 31 Q34 33 35 37" stroke="#ffffff" stroke-width="1" fill="none" opacity="0.7" stroke-linecap="round"/>`;
  b += `<path d="M31 41 l3 3 M29 43 l1 3" stroke="#e8f2ee" stroke-width="0.4" opacity="0.8"/>`;
  // wire guard
  for (const dx of [-5, 0, 5]) b += `<path d="M${27 + dx} 27.6 Q${27 + dx * 1.5} 38 ${27 + dx} 48.4" stroke="#4a3a22" stroke-width="0.7" fill="none"/>`;
  b += `<path d="M17 38 H37" stroke="#4a3a22" stroke-width="0.6" opacity="0.8"/>`;
  // cap with vent holes
  b += `<path d="M17.6 31 L12 33.4 V42.6 L17.6 45Z" fill="url(#lb)" stroke="#5a4018" stroke-width="0.6"/>`;
  b += `<circle cx="14.6" cy="36" r="0.7" fill="#3a2a10"/><circle cx="14.6" cy="40" r="0.7" fill="#3a2a10"/>`;
  b += `<rect x="8.4" y="35.4" width="3.8" height="5.2" rx="1" fill="#a8843a" stroke="#5a4018" stroke-width="0.5"/>`;
  // bail handle flopped over
  b += `<path d="M12 34 Q3 28 7 20 Q12 15 22 22" stroke="#5a4a2e" stroke-width="1.1" fill="none"/>`;
  b += `<path d="M12 34 Q3 28 7 20" stroke="#d8c890" stroke-width="0.35" fill="none"/>`;
  b += `</g>`;
  // glass shards on the floor, catching light
  b += scatter(9, 33, (i, r) => {
    const x = 8 + r() * 42, y = 47 + r() * 11, s = 1.2 + r() * 2;
    return `<path d="M${f(x)} ${f(y)} l${f(s)} ${f(-s * 0.6)} l${f(s * 0.3)} ${f(s)}Z" fill="#dfeae6" opacity="0.8" stroke="#ffffff" stroke-width="0.3"/>`;
  });
  b += specks(34, 10, 24, 44, 26, 18, '#e6d8ba', 0.6);
  return svg(64, 64, b, defs);
}

// ---------- standing objects (1x1) ----------
function cobwebStool() {
  const defs = woodDefs();
  let b = shadow(32, 72, 24, 6);
  // low stool with a short backrest post, one leg snapped so it tilts
  b += `<g transform="rotate(-8 32 60)">`;
  b += `<path d="M46 46 L47 18" stroke="#3e2414" stroke-width="4" stroke-linecap="round"/>`;
  b += `<path d="M45.4 44 L46.2 20" stroke="#a8744a" stroke-width="0.9" opacity="0.7"/>`;
  b += `<path d="M45 19 l1 -3 l1 2 l1 -3 l0.8 4" stroke="#c89868" stroke-width="0.9" fill="none"/>`; // splintered top
  b += `<path d="M14 54 L18 72" stroke="#4a2e18" stroke-width="3.4" stroke-linecap="round"/>`;
  b += `<path d="M48 54 L45 64" stroke="#4a2e18" stroke-width="3.4" stroke-linecap="round"/>`;
  b += `<path d="M44.6 64 l1 1.4 l-1.2 0.8 l0.4 1.2" stroke="#c89868" stroke-width="1" fill="none"/>`;
  b += `<path d="M30 56 L31 71" stroke="#3e2414" stroke-width="3.2" stroke-linecap="round"/>`;
  b += `<path d="M16 64 H32" stroke="#5a3820" stroke-width="2"/>`;
  b += `<path d="M10 46 H54 L54 52 Q32 56 10 52Z" fill="url(#wf)"/>`;
  b += `<ellipse cx="32" cy="46" rx="22" ry="7" fill="url(#wt)" stroke="${INK}" stroke-width="0.6"/>`;
  b += grain(41, 14, 41, 36, 9, 4, '#4a2e18', 0.35);
  b += `<path d="M16 43 Q28 39 42 40" stroke="#c89868" stroke-width="0.8" fill="none" opacity="0.6"/>`;
  b += film(12, 40, 40, 11, 0.35);
  b += `</g>`;
  // the snapped leg lying on the floor
  b += `<path d="M48 75 L60 71" stroke="#4a2e18" stroke-width="3" stroke-linecap="round"/><path d="M48 74 l1.6 -1" stroke="#c89868" stroke-width="0.8"/>`;
  // thick draped webs: sheets from the post to the seat and down to the floor
  b += `<path d="M46 18 Q30 30 12 44 Q26 42 40 44 Q44 32 46 18Z" fill="#f2ede2" opacity="0.28"/>`;
  b += `<path d="M46 18 Q52 34 56 50 Q50 48 46 44Z" fill="#f2ede2" opacity="0.25"/>`;
  b += `<path d="M10 46 Q6 58 6 72 L18 72 Q14 60 14 50Z" fill="#f2ede2" opacity="0.32"/>`;
  b += `<path d="M52 46 Q58 54 60 68 L52 70 Q52 58 48 50Z" fill="#f2ede2" opacity="0.26"/>`;
  b += web(46, 19, 30, 95, 165, 6, 0.7) + web(10, 46, 16, 90, 180, 4, 0.6) + web(47, 20, 26, 40, 88, 4, 0.55);
  for (const [x1, y1, x2, y2] of [[6, 72, 14, 50], [60, 68, 52, 47], [46, 18, 58, 46], [20, 30, 12, 46]]) {
    b += `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + 2} ${(y1 + y2) / 2 + 3} ${x2} ${y2}" stroke="#f4efe6" stroke-width="0.5" fill="none" opacity="0.7"/>`;
  }
  // dust clumps caught in the webs
  for (const [x, y] of [[30, 30], [38, 26], [8, 60], [56, 58], [22, 40]]) b += `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="1" fill="#cfc4b0" opacity="0.8"/>`;
  b += specks(42, 8, 16, 50, 56, 18, '#f4efe6', 0.5);
  // a little spider
  b += `<path d="M36 22 V30" stroke="#f4efe6" stroke-width="0.3"/><circle cx="36" cy="31" r="1.3" fill="#2a1e14"/><path d="M34 30 l-2 -1 M34 32 l-2 1 M38 30 l2 -1 M38 32 l2 1" stroke="#2a1e14" stroke-width="0.4"/>`;
  return svg(64, 80, b, defs);
}

function brokenChair() {
  const defs = lin('ch', [[0, '#8a5a34'], [1, '#5c3a20']], { x2: 1, y2: 0 }) +
    lin('cs', [[0, '#e6cc90'], [1, '#b8955a']]) + lin('cd', [[0, '#6e4628'], [1, '#3e2414']]);
  // an ordinary upright chair (front 3/4 view, local coords x 0..34, y -64..0) ...
  let c = '';
  // back posts and back feet (seen behind the seat)
  c += `<rect x="3" y="-64" width="4" height="58" rx="1.2" fill="url(#cd)" stroke="${INK}" stroke-width="0.5"/>`;
  c += `<rect x="27" y="-64" width="4" height="58" rx="1.2" fill="url(#cd)" stroke="${INK}" stroke-width="0.5"/>`;
  // crest rail + carved splat
  c += `<path d="M2 -66 Q17 -71 32 -66 L32 -60 Q17 -64 2 -60Z" fill="url(#ch)" stroke="${INK}" stroke-width="0.6"/>`;
  c += `<path d="M4 -65.6 Q17 -69.6 30 -65.6" stroke="#d0a070" stroke-width="0.6" fill="none" opacity="0.7"/>`;
  c += `<path d="M13 -60 Q11 -50 14 -44 Q12 -38 13 -34 H21 Q22 -38 20 -44 Q23 -50 21 -60Z" fill="url(#ch)" stroke="${INK}" stroke-width="0.5"/>`;
  c += `<ellipse cx="17" cy="-49" rx="2" ry="3" fill="#3e2414"/>`;
  c += `<rect x="7" y="-42" width="20" height="2.4" fill="#5c3a20" stroke="${INK}" stroke-width="0.4"/>`;
  // seat: cane top surface with a torn hole, then front apron
  c += `<path d="M4 -36 H30 L34 -27 H0Z" fill="url(#cs)" stroke="${INK}" stroke-width="0.6"/>`;
  let h = '';
  for (let i = 1; i < 9; i++) h += `M${f(4 - (i / 9) * 0 + i * 3.2 - 2)} -36 L${f(i * 3.8 - 2)} -27 `;
  for (let j = 1; j < 4; j++) h += `M${f(4 - j * 1.33)} ${f(-36 + j * 2.25)} H${f(30 + j * 1.33)} `;
  c += `<path d="${h}" stroke="#8a6a38" stroke-width="0.45" opacity="0.8"/>`;
  c += `<path d="M12 -33.6 q4 -2 9 -0.6 q2 2 -1 4 q-5 1.4 -8 -0.6 q-1.4 -1.4 0 -2.8Z" fill="#2a1a10" opacity="0.9"/>`;
  c += `<path d="M13 -31 q-2 3 -1 6 M19 -30 q1 3 3 5 M20 -33 q3 -1 5 0" stroke="#d6b878" stroke-width="0.55" fill="none"/>`;
  c += `<rect x="0" y="-27" width="34" height="4" fill="url(#ch)" stroke="${INK}" stroke-width="0.6"/>`;
  c += `<path d="M1 -26.2 H33" stroke="#d0a070" stroke-width="0.5" opacity="0.6"/>`;
  // front legs: right one whole, left one snapped short
  c += `<path d="M29 -23 H33 L32.4 0 H29.6Z" fill="url(#ch)" stroke="${INK}" stroke-width="0.5"/>`;
  c += `<path d="M1 -23 H5 L4.7 -12 L3.6 -10.4 L2.6 -12.2 L1.3 -11Z" fill="url(#ch)" stroke="${INK}" stroke-width="0.5"/>`;
  c += `<path d="M5 -9 H29" stroke="#4a2e18" stroke-width="1.8"/>`;
  c += specks(52, 2, -36, 30, 9, 14, '#efe2c4', 0.8);
  // ... knocked over onto its side
  let b = shadow(32, 74, 30, 7);
  b += `<g transform="translate(32 60) rotate(84) scale(0.9) translate(-17 32)">${c}</g>`;
  // the snapped-off leg on the floor + splinters
  b += `<path d="M10 79 L24 76" stroke="#6e4628" stroke-width="3.2" stroke-linecap="round"/><path d="M24 76 l1.4 -1.2 l-0.2 1.6 l1.4 0.2" stroke="#c89868" stroke-width="0.8" fill="none"/>`;
  b += `<path d="M11 78 L23 75.4" stroke="#c89868" stroke-width="0.5" opacity="0.6"/>`;
  b += `<path d="M34 79 l3 -0.6 M40 80 l2 -1 M30 81 l2 0.2" stroke="#b08458" stroke-width="0.7" stroke-linecap="round"/>`;
  b += specks(51, 6, 42, 52, 38, 18, '#e6d8ba', 0.6);
  b += web(54, 46, 10, 90, 170, 4, 0.55);
  return svg(64, 84, b, defs);
}

function clayPots() {
  const defs = rad('cp', [[0, '#e08a5a'], [0.55, '#c4623a'], [1, '#7a3218']], { cx: 0.4, cy: 0.4, r: 0.65, fx: 0.32, fy: 0.3 }) +
    rad('cq', [[0, '#d49a6a'], [0.55, '#b06a40'], [1, '#6a3418']], { cx: 0.4, cy: 0.4, r: 0.65, fx: 0.32, fy: 0.3 }) +
    rad('cn', [[0, '#2a140a'], [1, '#5a2a14']]);
  const matka = (cx, by, rw, rh, g, band = true) => {
    const cy = by - rh;
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rw}" ry="${rh}" fill="url(#${g})" stroke="#5a2410" stroke-width="0.7"/>`;
    // neck and rim
    const nw = rw * 0.42, ny = cy - rh * 0.92;
    s += `<path d="M${f(cx - nw)} ${f(ny + 2)} Q${f(cx - nw * 0.8)} ${f(ny - 2)} ${f(cx - nw * 1.15)} ${f(ny - 3.5)} H${f(cx + nw * 1.15)} Q${f(cx + nw * 0.8)} ${f(ny - 2)} ${f(cx + nw)} ${f(ny + 2)}Z" fill="#a8502c" stroke="#5a2410" stroke-width="0.6"/>`;
    s += `<ellipse cx="${cx}" cy="${f(ny - 3.5)}" rx="${f(nw * 1.15)}" ry="${f(nw * 0.42)}" fill="url(#cn)" stroke="#c8704a" stroke-width="0.9"/>`;
    if (band) {
      s += `<path d="M${f(cx - rw * 0.92)} ${f(cy - rh * 0.3)} Q${cx} ${f(cy + rh * 0.05)} ${f(cx + rw * 0.92)} ${f(cy - rh * 0.3)}" stroke="#f3e6c8" stroke-width="1" fill="none" opacity="0.75"/>`;
      s += `<path d="M${f(cx - rw * 0.96)} ${f(cy - rh * 0.12)} Q${cx} ${f(cy + rh * 0.25)} ${f(cx + rw * 0.96)} ${f(cy - rh * 0.12)}" stroke="#3b2a1e" stroke-width="0.7" fill="none" opacity="0.5" stroke-dasharray="1.2 1.4"/>`;
    }
    s += `<ellipse cx="${f(cx - rw * 0.38)}" cy="${f(cy - rh * 0.42)}" rx="${f(rw * 0.22)}" ry="${f(rh * 0.14)}" fill="#ffd0a8" opacity="0.45" transform="rotate(-30 ${f(cx - rw * 0.38)} ${f(cy - rh * 0.42)})"/>`;
    // dust on the shoulder
    s += `<path d="M${f(cx - rw * 0.8)} ${f(cy - rh * 0.55)} Q${cx} ${f(cy - rh * 1.05)} ${f(cx + rw * 0.8)} ${f(cy - rh * 0.55)}" stroke="#e6d6b4" stroke-width="2" fill="none" opacity="0.35"/>`;
    return s;
  };
  let b = shadow(32, 66, 30, 7);
  b += matka(38, 52, 15, 14, 'cp');          // big one at the back
  b += matka(20, 60, 11, 10.5, 'cq');        // left front
  // cracked one in front
  b += matka(43, 66, 10, 9.5, 'cp', false);
  b += `<path d="M40 49 L42 53 L39.5 56 L42 60 L41 63" stroke="#3b1a0c" stroke-width="0.8" fill="none" stroke-linejoin="round"/>`;
  b += `<path d="M40.6 49 L42.6 53 L40 56" stroke="#f0a070" stroke-width="0.4" fill="none" opacity="0.7"/>`;
  b += `<path d="M42 53 L46 54" stroke="#3b1a0c" stroke-width="0.6"/>`;
  b += `<path d="M30 44 L32 48 L30.5 51" stroke="#3b1a0c" stroke-width="0.7" fill="none"/>`;
  // shards on the floor
  b += `<path d="M6 64 Q9 60 13 62 L11 66Z" fill="#b05a32" stroke="#5a2410" stroke-width="0.5"/><path d="M7 63.6 Q9 61.4 12 62.4" stroke="#f0a070" stroke-width="0.4" fill="none"/>`;
  b += `<path d="M54 68 Q57 65 60 67 L57 70Z" fill="#a04a28" stroke="#5a2410" stroke-width="0.5"/>`;
  b += `<path d="M28 68 l3 -1.4 l1.2 1.8Z" fill="#c4623a"/>`;
  b += specks(61, 6, 24, 52, 44, 26, '#ecdcbc', 0.6);
  b += web(52, 30, 8, 100, 200, 4, 0.5);
  return svg(64, 72, b, defs);
}

function clothPile() {
  const defs = lin('c1', [[0, '#5a6a9a'], [1, '#2f3e75']]) + lin('c2', [[0, '#c86a4a'], [1, '#8a3020']]) +
    lin('c3', [[0, '#f3ead0'], [1, '#cbb88e']]) + lin('c4', [[0, '#d9b46a'], [1, '#a8843a']]);
  let b = shadow(32, 56, 28, 7);
  const fold = (x, y, w, h, g, edge, stripe) => {
    let s = `<path d="M${x + 2} ${y} H${x + w - 2} Q${x + w + 1} ${y} ${x + w + 1} ${y + h / 2} Q${x + w + 1} ${y + h} ${x + w - 2} ${y + h} H${x + 2} Q${x - 1} ${y + h} ${x - 1} ${y + h / 2} Q${x - 1} ${y} ${x + 2} ${y}Z" fill="url(#${g})" stroke="${edge}" stroke-width="0.6"/>`;
    s += `<path d="M${x + 1} ${y + h * 0.45} H${x + w - 1}" stroke="${edge}" stroke-width="0.5" opacity="0.6"/>`;
    s += `<path d="M${x + 2} ${y + 0.9} H${x + w - 3}" stroke="#ffffff" stroke-width="0.6" opacity="0.3"/>`;
    if (stripe) s += `<path d="M${x + 4} ${y} V${y + h} M${x + w - 5} ${y} V${y + h}" stroke="${stripe}" stroke-width="1" opacity="0.8"/>`;
    return s;
  };
  // stack of folded cloths (front faces + top)
  b += fold(12, 44, 38, 8, 'c3', '#8a7a58', '#b3261e');
  b += fold(14, 37, 34, 7.5, 'c1', '#1e2850', '#d9b46a');
  b += fold(11, 30.5, 36, 7, 'c2', '#5a1e14');
  b += fold(16, 24.5, 30, 6.5, 'c3', '#8a7a58', P.indigo);
  // an unfolded muslin length slumped over the stack, trailing to the floor
  b += `<path d="M20 24 Q32 20 44 25 Q50 30 49 38 Q52 46 56 52 Q58 56 52 57 Q46 55 45 48 Q44 40 40 34 Q34 30 26 30 Q20 30 18 28Z" fill="url(#c3)" stroke="#9a8a68" stroke-width="0.6" opacity="0.95"/>`;
  b += `<path d="M24 26 Q34 23 42 27 M46 32 Q47 40 50 47 M44 38 Q46 46 49 53" stroke="#a8977a" stroke-width="0.6" fill="none" opacity="0.7"/>`;
  b += `<path d="M22 25 Q30 21.6 40 23.4" stroke="#ffffff" stroke-width="0.8" fill="none" opacity="0.6"/>`;
  // small jamdani motifs on the muslin
  b += scatter(7, 71, (i, r) => {
    const x = 26 + r() * 20, y = 25 + r() * 6 + (r() * 22) * (x > 42 ? 1 : 0);
    return `<path d="M${f(x)} ${f(y - 1)} l1 1 l-1 1 l-1 -1Z" fill="#b89a5a" opacity="0.8"/>`;
  });
  // a corner of red cloth hanging out
  b += `<path d="M11 34 Q6 40 8 48 L12 46 Q10 40 13 36Z" fill="url(#c2)" stroke="#5a1e14" stroke-width="0.5"/>`;
  b += `<path d="M8 48 l-1 2 M9.4 47.4 l-0.6 2.4 M11 46.6 l0 2.2" stroke="#d9b46a" stroke-width="0.5"/>`;
  // dust + moth holes
  b += film(14, 20, 34, 6, 0.3) + specks(72, 10, 20, 46, 36, 30, '#efe2c4', 0.7);
  b += `<circle cx="22" cy="40" r="0.9" fill="#1a1020"/><circle cx="37" cy="33" r="0.7" fill="#2a1008"/><circle cx="30" cy="47" r="0.8" fill="#4a3a28"/>`;
  return svg(64, 64, b, defs);
}

function baskets() {
  const defs = lin('bk', [[0, '#d9be78'], [0.6, '#b8964e'], [1, '#7a6030']], { x2: 1, y2: 0.4 }) +
    lin('bk2', [[0, '#c8aa62'], [1, '#8a6a34']], { x2: 1, y2: 0.4 });
  // overturned basket = dome with a rim at the bottom
  const dome = (cx, by, rw, h, g, seed) => {
    let s = `<path d="M${cx - rw} ${by} Q${cx - rw} ${by - h} ${cx} ${by - h} Q${cx + rw} ${by - h} ${cx + rw} ${by}Z" fill="url(#${g})" stroke="#5a4420" stroke-width="0.7"/>`;
    // weave: curved meridians + rings
    for (let i = 1; i < 8; i++) {
      const t = i / 8, x = cx - rw + 2 * rw * t;
      s += `<path d="M${f(x)} ${by} Q${f(cx + (x - cx) * 1.05)} ${f(by - h * (0.5 + 0.45 * Math.sin(t * Math.PI)))} ${cx} ${by - h}" stroke="#6a5028" stroke-width="0.5" fill="none" opacity="0.6"/>`;
    }
    for (let j = 1; j < 5; j++) {
      const yy = by - (h * j) / 5, ww = rw * Math.sqrt(1 - Math.pow(j / 5.3, 2));
      s += `<path d="M${f(cx - ww)} ${f(yy)} Q${cx} ${f(yy + 2.2)} ${f(cx + ww)} ${f(yy)}" stroke="#f0dca0" stroke-width="0.8" fill="none" opacity="0.5"/>`;
      s += `<path d="M${f(cx - ww)} ${f(yy + 0.9)} Q${cx} ${f(yy + 3.1)} ${f(cx + ww)} ${f(yy + 0.9)}" stroke="#5a4420" stroke-width="0.4" fill="none" opacity="0.5"/>`;
    }
    // thick rim band
    s += `<path d="M${cx - rw - 1} ${by - 2.4} Q${cx} ${by + 1.4} ${cx + rw + 1} ${by - 2.4} L${cx + rw + 1} ${by} Q${cx} ${by + 3.8} ${cx - rw - 1} ${by}Z" fill="#a8843e" stroke="#5a4420" stroke-width="0.6"/>`;
    s += `<path d="M${cx - rw} ${by - 1.6} Q${cx} ${by + 2} ${cx + rw} ${by - 1.6}" stroke="#f0dca0" stroke-width="0.5" fill="none" opacity="0.7" stroke-dasharray="1.6 1"/>`;
    s += `<ellipse cx="${f(cx - rw * 0.35)}" cy="${f(by - h * 0.7)}" rx="${f(rw * 0.3)}" ry="${f(h * 0.12)}" fill="#fff2c8" opacity="0.3"/>`;
    s += specks(seed, cx - rw * 0.7, by - h, rw * 1.4, h * 0.4, 10, '#f4ead0', 0.7);
    return s;
  };
  let b = shadow(32, 64, 28, 7);
  b += dome(34, 62, 24, 22, 'bk', 81);      // big flat bowl, upside down
  b += dome(31, 44, 17, 17, 'bk2', 82);     // smaller one stacked on top, a bit askew
  b += dome(36, 30, 10, 12, 'bk', 83);      // little one crowning
  // broken strands sticking out
  b += `<path d="M10 54 q-4 -2 -6 -6 M56 50 q4 -3 5 -7 M15 37 q-3 -3 -3 -6" stroke="#c8aa62" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  b += web(46, 22, 10, -10, 80, 4, 0.45);
  return svg(64, 70, b, defs);
}

function crates() {
  const defs = lin('ct', [[0, '#c8a070'], [1, '#a8805a']]) + lin('cf', [[0, '#9a7048'], [1, '#6e4a2c']]) +
    lin('cs2', [[0, '#6a4628'], [1, '#4a3018']]);
  const crate = (x, y, w, h, d, seed, mark) => {
    // top face (x..x+w, y..y+d), front face below, right side face receding
    let s = `<path d="M${x} ${y + d} L${x + 6} ${y} H${x + w + 6} L${x + w} ${y + d}Z" fill="url(#ct)" stroke="#4a3018" stroke-width="0.7"/>`;
    s += `<path d="M${x + w} ${y + d} L${x + w + 6} ${y} V${y + h} L${x + w} ${y + h + d}Z" fill="url(#cs2)" stroke="#3a2412" stroke-width="0.7"/>`;
    s += `<rect x="${x}" y="${y + d}" width="${w}" height="${h}" fill="url(#cf)" stroke="#3a2412" stroke-width="0.7"/>`;
    // slats on front
    for (let i = 1; i < 3; i++) s += `<path d="M${x} ${f(y + d + (h * i) / 3)} H${x + w}" stroke="#3a2412" stroke-width="0.8"/><path d="M${x} ${f(y + d + (h * i) / 3 + 0.8)} H${x + w}" stroke="#c09468" stroke-width="0.5" opacity="0.6"/>`;
    // corner battens
    s += `<rect x="${x}" y="${y + d}" width="3.2" height="${h}" fill="#7a5434" stroke="#3a2412" stroke-width="0.5"/><rect x="${x + w - 3.2}" y="${y + d}" width="3.2" height="${h}" fill="#6a4628" stroke="#3a2412" stroke-width="0.5"/>`;
    s += `<path d="M${x + 3.2} ${y + d + h} L${x + w - 3.2} ${y + d}" stroke="#7a5434" stroke-width="2.6"/><path d="M${x + 3.2} ${y + d + h} L${x + w - 3.2} ${y + d}" stroke="#3a2412" stroke-width="0.4" opacity="0.6" transform="translate(0 1.4)"/>`;
    // top slats
    s += `<path d="M${x + 2} ${y + d * 0.66} H${x + w + 2} M${x + 4} ${y + d * 0.33} H${x + w + 4}" stroke="#6a4628" stroke-width="0.6"/>`;
    s += grain(seed, x + 4, y + d + 1, w - 8, h - 2, 6, '#3a2412', 0.3);
    // nails
    for (const nx of [x + 1.6, x + w - 1.6]) for (const ny of [y + d + 3, y + d + h - 3]) s += `<circle cx="${nx}" cy="${ny}" r="0.6" fill="#2a1a0e"/>`;
    // faded stencil mark (shapes only)
    if (mark) s += `<g opacity="0.55" fill="none" stroke="#2a1a10" stroke-width="1.1"><circle cx="${x + w / 2 - 5}" cy="${y + d + h / 2}" r="3.6"/><path d="M${x + w / 2 - 7} ${y + d + h / 2} h4 M${x + w / 2 + 1} ${y + d + h / 2 - 3.4} v6.8 h5 M${x + w / 2 + 1} ${y + d + h / 2} h4"/></g>`;
    // dust film on top
    s += `<path d="M${x} ${y + d} L${x + 6} ${y} H${x + w + 6} L${x + w} ${y + d}Z" fill="#e2d2ae" opacity="0.3"/>`;
    s += specks(seed + 1, x + 4, y + 1, w, d - 2, 12, '#f4ead0', 0.8);
    return s;
  };
  let b = shadow(32, 90, 30, 7);
  b += crate(4, 54, 48, 28, 8, 91, true);            // bottom crate
  b += `<g transform="rotate(-4 30 50)">` + crate(9, 22, 40, 26, 8, 93, false) + `</g>`; // top crate, askew
  // rope binding the stack
  b += `<path d="M24 30 C23 44 22 60 24 90" stroke="#8a6a3a" stroke-width="2" fill="none"/>`;
  b += `<path d="M24 30 C23 44 22 60 24 90" stroke="#d9be88" stroke-width="2" fill="none" stroke-dasharray="1.4 1.4"/>`;
  b += `<path d="M24 62 C20 64 16 70 18 76 M24 62 c4 2 6 6 5 10" stroke="#b89a60" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  b += `<circle cx="24" cy="62" r="2" fill="#a8884e" stroke="#6a4a28" stroke-width="0.5"/>`;
  b += web(52, 54, 10, 90, 180, 4, 0.5) + web(9, 30, 9, 180, 270, 4, 0.4);
  return svg(64, 96, b, defs);
}

function booksStack() {
  const defs = lin('bp', [[0, '#f0e2bc'], [1, '#c8b080']]);
  const cols = ['#7a1f1f', '#2f3e75', '#3f6b4f', '#8a5a34', '#5a2a4a', '#a8452c', '#4a4a2a', '#7a1f1f'];
  let b = shadow(32, 70, 26, 6);
  const r = rng(101);
  let y = 68;
  for (let i = 0; i < 8; i++) {
    const h = 5 + r() * 3.2, w = 30 + r() * 14, x = 32 - w / 2 + (r() - 0.5) * 6 + (i > 4 ? (i - 4) * 1.4 : 0), d = 7;
    const c = cols[i];
    const top = y - h;
    // top face (cover)
    b += `<path d="M${f(x)} ${f(top)} L${f(x + 3)} ${f(top - d)} H${f(x + w + 3)} L${f(x + w)} ${f(top)}Z" fill="${shade(c, 0.15)}" stroke="${shade(c, -0.5)}" stroke-width="0.5"/>`;
    // page block on the right side
    b += `<path d="M${f(x + w)} ${f(top)} L${f(x + w + 3)} ${f(top - d)} V${f(y - d)} L${f(x + w)} ${f(y)}Z" fill="url(#bp)" stroke="#8a7450" stroke-width="0.4"/>`;
    b += `<path d="M${f(x + w + 0.8)} ${f(top + 1.4)} L${f(x + w + 2.4)} ${f(top - d + 2)}" stroke="#a8977c" stroke-width="0.3"/>`;
    // spine (front)
    b += `<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="${c}" stroke="${shade(c, -0.5)}" stroke-width="0.5"/>`;
    b += `<rect x="${f(x)}" y="${f(top + 0.4)}" width="${f(w)}" height="1" fill="#ffffff" opacity="0.18"/>`;
    b += `<path d="M${f(x + 4)} ${f(top)} V${f(y)} M${f(x + w - 4)} ${f(top)} V${f(y)}" stroke="${P.gold}" stroke-width="0.7" opacity="0.75"/>`;
    if (i % 2 === 0) b += `<rect x="${f(x + w / 2 - 5)}" y="${f(top + h / 2 - 1)}" width="10" height="2" rx="0.5" fill="${P.gold}" opacity="0.55"/>`;
    // wear: frayed corner
    b += `<path d="M${f(x)} ${f(y - 1.4)} l1.6 1.4" stroke="#e6d6b4" stroke-width="0.5" opacity="0.6"/>`;
    // dust on each exposed top ledge
    b += `<path d="M${f(x + 1)} ${f(top - 0.6)} H${f(x + w)}" stroke="#e8dcc0" stroke-width="0.9" opacity="0.35"/>`;
    y = top;
  }
  // heavy dust on the top book + a book lying open on the floor
  b += `<path d="M${16} ${f(y)} L${19} ${f(y - 7)} H${50} L${47} ${f(y)}Z" fill="#e2d2ae" opacity="0.3"/>`;
  b += specks(102, 18, y - 7, 30, 7, 18, '#f6ecd4', 0.9);
  b += `<path d="M44 72 L52 66 L62 68 L56 74Z" fill="#e8d6a6" stroke="#8a7450" stroke-width="0.4"/><path d="M52 66 L54 72" stroke="#8a7450" stroke-width="0.4"/><path d="M46 71 l5 -3.6 M55 68.6 l4 0.8" stroke="#5a4a3a" stroke-width="0.4"/>`;
  b += web(16, y - 2, 9, 120, 220, 4, 0.45);
  return svg(64, 76, b, defs);
}

// ---------- 2x1 objects ----------
function fallenShelf() {
  const defs = woodDefs() + lin('sb', [[0, '#2a180c'], [1, '#3e2414']]);
  let b = shadow(64, 66, 62, 11);
  // bookshelf lying on its back: we look into its open front
  const X0 = 6, X1 = 122, Y0 = 26, Y1 = 58;
  // side thickness (front face of the frame toward us)
  b += `<path d="M${X0} ${Y1} H${X1} V${Y1 + 9} H${X0}Z" fill="url(#wf)" stroke="${INK}" stroke-width="0.7"/>`;
  b += grain(111, X0 + 2, Y1 + 1, X1 - X0 - 4, 7, 3, '#2a180c', 0.4);
  // outer frame top surface
  b += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="url(#wt)" stroke="${INK}" stroke-width="0.7"/>`;
  // compartments (shelves now run vertically)
  const cells = [[X0 + 4, 30], [38, 28], [70, 26], [100, 18.5]];
  for (const [cx, cw] of cells) {
    b += `<rect x="${cx}" y="${Y0 + 4}" width="${cw}" height="${Y1 - Y0 - 8}" fill="url(#sb)"/>`;
    b += `<rect x="${cx}" y="${Y0 + 4}" width="${cw}" height="2.2" fill="#140a04" opacity="0.6"/>`;
  }
  // books left inside, lying flat (seen from above as spines/covers)
  const bc = ['#7a1f1f', '#2f3e75', '#3f6b4f', '#8a5a34', '#5a2a4a', '#6a5a2a'];
  b += scatter(9, 112, (i, r) => {
    const cell = cells[i % 3 === 2 ? 2 : i % 2], x = cell[0] + 2 + r() * (cell[1] - 14), y = Y0 + 7 + r() * 10;
    const w = 9 + r() * 4, h = 12 + r() * 5, c = bc[Math.floor(r() * bc.length)];
    return `<g transform="rotate(${f((r() - 0.5) * 30)} ${f(x + w / 2)} ${f(y + h / 2)})"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" stroke="${shade(c, -0.5)}" stroke-width="0.4"/><rect x="${f(x)}" y="${f(y)}" width="2" height="${f(h)}" fill="${shade(c, -0.3)}"/><path d="M${f(x + w - 0.6)} ${f(y + 1)} V${f(y + h - 1)}" stroke="#e8d6a6" stroke-width="0.9"/></g>`;
  });
  // shelf dividers
  for (const dx of [36, 68, 98]) {
    b += `<rect x="${dx}" y="${Y0 + 2}" width="2.4" height="${Y1 - Y0 - 4}" fill="#8a5a34" stroke="${INK}" stroke-width="0.4"/>`;
    b += `<rect x="${dx + 0.4}" y="${Y0 + 2}" width="0.7" height="${Y1 - Y0 - 4}" fill="#c89868" opacity="0.6"/>`;
  }
  b += `<rect x="${X0 + 1}" y="${Y0 + 0.8}" width="${X1 - X0 - 2}" height="1" fill="#c89868" opacity="0.5"/>`;
  // carved cornice end (top of the shelf now on the left)
  b += `<path d="M${X0} ${Y0 - 2} H${X0 + 5} V${Y1 + 10} H${X0}Z" fill="#7a5030" stroke="${INK}" stroke-width="0.6"/>`;
  b += `<path d="M${X0 + 1} ${Y0} V${Y1 + 8}" stroke="#c89868" stroke-width="0.6" opacity="0.6"/>`;
  // books spilled in front on the floor
  const spill = [[14, 70, 16, 7, -14, 0], [34, 72, 18, 7, 8, 1], [58, 69, 14, 6, -30, 2], [76, 72, 17, 7, 18, 3], [96, 70, 15, 6, -8, 4], [50, 76, 13, 5, 40, 5]];
  for (const [x, y, w, h, a, ci] of spill) {
    const c = bc[ci];
    b += `<g transform="rotate(${a} ${x} ${y})">`;
    b += `<ellipse cx="${x + 1}" cy="${y + h / 2 + 1}" rx="${w / 2 + 1}" ry="${h / 2}" fill="#1e140a" opacity="0.25"/>`;
    b += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="${c}" stroke="${shade(c, -0.5)}" stroke-width="0.5"/>`;
    b += `<rect x="${x - w / 2}" y="${y + h / 2 - 1.6}" width="${w}" height="1.6" fill="#e8d6a6"/>`;
    b += `<path d="M${x - w / 2 + 2} ${y - h / 2} V${y + h / 2}" stroke="${P.gold}" stroke-width="0.6" opacity="0.7"/>`;
    b += `</g>`;
  }
  // one book splayed open
  b += `<path d="M108 72 L116 66 L124 70 L117 76Z" fill="#efe0b4" stroke="#8a7450" stroke-width="0.4"/><path d="M116 66 L117 76" stroke="#8a7450" stroke-width="0.5"/><path d="M110 72 l5 -4 M118 69 l4 2" stroke="#5a4a3a" stroke-width="0.4"/>`;
  // loose pages
  b += `<path d="M28 60 l10 -2 l2 7 l-10 2Z" fill="#e8d6a6" stroke="#a88c5a" stroke-width="0.4" transform="rotate(10 33 62)"/>`;
  // dust
  b += film(X0, Y0, X1 - X0, Y1 - Y0, 0.12) + specks(113, X0, Y0, X1 - X0, Y1 - Y0 + 18, 40, '#efe2c4', 0.7);
  b += web(X1 - 2, Y0 + 2, 12, 100, 180, 4, 0.5);
  return svg(128, 80, b, defs);
}

function charpai() {
  const defs = woodDefs() + lin('cr', [[0, '#d9c49a'], [1, '#b8a070']]);
  let b = shadow(64, 72, 60, 9);
  // frame rectangle (top-down, slightly foreshortened)
  const X0 = 10, X1 = 118, Y0 = 24, Y1 = 56, T = 4.5;
  // legs (turned, with lacquer rings) — back legs first
  const leg = (x, top, bot, back) => {
    const c = back ? '#4a2e18' : '#6e4628';
    let s = `<path d="M${x - 2.6} ${top} Q${x - 4} ${(top + bot) / 2} ${x - 2} ${bot} H${x + 2} Q${x + 4} ${(top + bot) / 2} ${x + 2.6} ${top}Z" fill="${c}" stroke="${INK}" stroke-width="0.5"/>`;
    s += `<rect x="${x - 3.4}" y="${top + 4}" width="6.8" height="1.6" fill="${back ? '#6a2a18' : '#b3261e'}"/>`;
    s += `<rect x="${x - 3.2}" y="${top + 6.4}" width="6.4" height="1" fill="${back ? '#7a6020' : P.turmeric}"/>`;
    s += `<path d="M${x - 1.6} ${top + 1} V${bot - 1}" stroke="#c89868" stroke-width="0.6" opacity="${back ? 0.2 : 0.5}"/>`;
    return s;
  };
  b += leg(X0 + 6, Y0, Y0 + 20, true) + leg(X1 - 6, Y0, Y0 + 20, true);
  // rope web: diagonal weave
  b += `<rect x="${X0 + T}" y="${Y0 + T}" width="${X1 - X0 - 2 * T}" height="${Y1 - Y0 - 2 * T}" fill="#3a2a1a" opacity="0.35"/>`;
  let weave1 = '', weave2 = '';
  const ix0 = X0 + T, ix1 = X1 - T, iy0 = Y0 + T, iy1 = Y1 - T, H = iy1 - iy0;
  const broken = new Set([5, 6, 13, 14]);
  for (let i = -8; i < 30; i++) {
    const sx = ix0 + i * 4.2;
    // "\" direction
    let xa = sx, ya = iy0, xb = sx + H, yb = iy1;
    if (xa < ix0) { ya += ix0 - xa; xa = ix0; }
    if (xb > ix1) { yb -= xb - ix1; xb = ix1; }
    if (xa < xb && ya < yb && !broken.has(i)) weave1 += `M${f(xa)} ${f(ya)} L${f(xb)} ${f(yb)} `;
    // "/" direction
    let xc = sx, yc = iy1, xd = sx + H, yd = iy0;
    if (xc < ix0) { yc -= ix0 - xc; xc = ix0; }
    if (xd > ix1) { yd += xd - ix1; xd = ix1; }
    if (xc < xd && yd < yc && !broken.has(i + 3)) weave2 += `M${f(xc)} ${f(yc)} L${f(xd)} ${f(yd)} `;
  }
  b += `<path d="${weave1}" stroke="#7a6440" stroke-width="2" opacity="0.9"/><path d="${weave1}" stroke="url(#cr)" stroke-width="1.3"/>`;
  b += `<path d="${weave2}" stroke="#7a6440" stroke-width="2" opacity="0.9"/><path d="${weave2}" stroke="url(#cr)" stroke-width="1.3"/>`;
  b += `<path d="${weave2}" stroke="#fff4d8" stroke-width="0.4" opacity="0.4" transform="translate(-0.3 -0.4)"/>`;
  // broken ropes sagging through the hole
  b += `<path d="M40 32 Q44 44 38 52 M46 30 Q50 42 47 50 M58 36 Q56 46 60 54" stroke="#b8a070" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M38 52 l-1 3 M47 50 l1 3 M60 54 l-2 2" stroke="#b8a070" stroke-width="0.8" stroke-linecap="round"/>`;
  // frame rails: top surfaces and front face
  b += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${T}" fill="url(#wt)" stroke="${INK}" stroke-width="0.5"/>`;
  b += `<rect x="${X0}" y="${Y0}" width="${T}" height="${Y1 - Y0}" fill="url(#wt)" stroke="${INK}" stroke-width="0.5"/>`;
  b += `<rect x="${X1 - T}" y="${Y0}" width="${T}" height="${Y1 - Y0}" fill="#8a6038" stroke="${INK}" stroke-width="0.5"/>`;
  b += `<rect x="${X0}" y="${Y1 - T}" width="${X1 - X0}" height="${T}" fill="url(#wt)" stroke="${INK}" stroke-width="0.5"/>`;
  b += `<rect x="${X0}" y="${Y1}" width="${X1 - X0}" height="4" fill="url(#wf)" stroke="${INK}" stroke-width="0.5"/>`;
  b += `<path d="M${X0 + 1} ${Y0 + 0.8} H${X1 - 1} M${X0 + 0.8} ${Y0 + 1} V${Y1 - 1}" stroke="#d0a070" stroke-width="0.6" opacity="0.6"/>`;
  b += grain(121, X0 + 6, Y1 + 0.6, X1 - X0 - 12, 3, 2, '#2a180c', 0.4);
  // front legs
  b += leg(X0 + 5, Y1 + 4, 70, false) + leg(X1 - 5, Y1 + 4, 70, false);
  // a folded old kantha quilt bunched at one end
  b += `<path d="M90 30 Q100 26 110 30 Q114 38 110 46 Q100 50 92 46 Q88 38 90 30Z" fill="#c8b48a" stroke="#7a6a48" stroke-width="0.5"/>`;
  b += `<path d="M92 34 Q100 31 108 34 M91 39 Q100 36 110 39 M92 44 Q100 41 108 44" stroke="#b3261e" stroke-width="0.6" fill="none" stroke-dasharray="1 1" opacity="0.8"/>`;
  b += `<path d="M92 31 Q100 27.6 108 30.4" stroke="#f3e6c8" stroke-width="0.8" fill="none" opacity="0.6"/>`;
  // dust
  b += specks(122, X0, Y0, X1 - X0, Y1 - Y0, 45, '#efe2c4', 0.6) + film(X0, Y0, X1 - X0, Y1 - Y0 + 4, 0.1);
  b += web(X0 + 5, Y1 + 4, 9, 20, 110, 4, 0.5);
  return svg(128, 80, b, defs);
}

function trunkBig() {
  const defs = lin('tt', [[0, '#5a7a8a'], [1, '#3e5a68']]) + lin('tf', [[0, '#3e6070'], [1, '#26404c']]) +
    lin('tb2', [[0, '#c9a043'], [1, '#7a5a20']]) + fade2('rs', '#8a4a1e');
  let b = shadow(64, 78, 60, 9);
  const X0 = 8, X1 = 120, YT = 20, YF = 38, YB = 76;
  // lid top (slightly domed)
  b += `<path d="M${X0} ${YF} L${X0 + 4} ${YT + 2} Q64 ${YT - 3} ${X1 - 4} ${YT + 2} L${X1} ${YF}Z" fill="url(#tt)" stroke="#1e2e36" stroke-width="0.7"/>`;
  b += `<path d="M${X0 + 6} ${YT + 4} Q64 ${YT - 1} ${X1 - 6} ${YT + 4}" stroke="#a8c4cc" stroke-width="0.9" fill="none" opacity="0.5"/>`;
  // lid front band
  b += `<rect x="${X0}" y="${YF}" width="${X1 - X0}" height="8" fill="url(#tf)" stroke="#1e2e36" stroke-width="0.7"/>`;
  // body front
  b += `<rect x="${X0}" y="${YF + 8}" width="${X1 - X0}" height="${YB - YF - 8}" fill="url(#tf)" stroke="#1e2e36" stroke-width="0.7"/>`;
  b += `<rect x="${X0}" y="${YF + 8}" width="${X1 - X0}" height="1.6" fill="#101c22" opacity="0.6"/>`;
  // painted flower panels
  const panel = (px, py, pw, ph) => {
    let s = `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="2" fill="#7a2a22" stroke="#d9b46a" stroke-width="0.8"/>`;
    s += `<rect x="${px + 1.6}" y="${py + 1.6}" width="${pw - 3.2}" height="${ph - 3.2}" rx="1.5" fill="none" stroke="#e8c06a" stroke-width="0.4" opacity="0.6"/>`;
    const cx = px + pw / 2, cy = py + ph / 2;
    // vine
    s += `<path d="M${px + 4} ${cy + 4} Q${cx - 6} ${cy - 6} ${cx} ${cy} Q${cx + 6} ${cy + 6} ${px + pw - 4} ${cy - 4}" stroke="#5f8a3b" stroke-width="0.9" fill="none"/>`;
    for (const [lx, ly, a] of [[cx - 8, cy - 2, -30], [cx + 7, cy + 2, 30], [cx - 3, cy + 4, 60], [cx + 4, cy - 4, -60]]) {
      s += `<ellipse cx="${f(lx)}" cy="${f(ly)}" rx="2.6" ry="1.1" fill="#6fa846" transform="rotate(${a} ${f(lx)} ${f(ly)})"/>`;
    }
    // main flower
    for (let i = 0; i < 6; i++) {
      const an = (i * 60 * Math.PI) / 180;
      s += `<circle cx="${f(cx + Math.cos(an) * 2.6)}" cy="${f(cy + Math.sin(an) * 2.6)}" r="2" fill="#e88a6a"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="1.6" fill="${P.turmeric}"/>`;
    for (const [fx, fy] of [[px + 6, cy + 3], [px + pw - 6, cy - 3]]) {
      for (let i = 0; i < 5; i++) {
        const an = (i * 72 * Math.PI) / 180;
        s += `<circle cx="${f(fx + Math.cos(an) * 1.5)}" cy="${f(fy + Math.sin(an) * 1.5)}" r="1.1" fill="#f3e6c8"/>`;
      }
      s += `<circle cx="${fx}" cy="${fy}" r="0.8" fill="#d8432b"/>`;
    }
    return s;
  };
  b += panel(16, 50, 38, 21) + panel(74, 50, 38, 21);
  // lid band decoration: painted wave
  b += `<path d="M${X0 + 4} 42 q4 -2.4 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t6 0" stroke="#e8c06a" stroke-width="0.8" fill="none" opacity="0.8"/>`;
  // metal straps and corner caps
  for (const sx of [X0 + 3, 62, X1 - 7]) {
    b += `<rect x="${sx}" y="${YT + 1}" width="4" height="${YB - YT - 1}" fill="#5a6a6e" stroke="#1e2e36" stroke-width="0.4" opacity="0.95"/>`;
    b += `<rect x="${sx + 0.6}" y="${YT + 1}" width="1" height="${YB - YT - 1}" fill="#c0ccd0" opacity="0.4"/>`;
    for (const ry of [YT + 6, YF + 4, YF + 14, YB - 4]) b += `<circle cx="${sx + 2}" cy="${ry}" r="0.7" fill="#2a3a40"/>`;
  }
  // brass hasp + lock plate
  b += `<rect x="58" y="36" width="12" height="14" rx="1.6" fill="url(#tb2)" stroke="#5a4018" stroke-width="0.6"/>`;
  b += `<circle cx="64" cy="44" r="1.4" fill="#2a1a08"/><path d="M64 44 v3" stroke="#2a1a08" stroke-width="0.9"/>`;
  b += `<path d="M59 37 h10" stroke="#f6dc8a" stroke-width="0.6" opacity="0.8"/>`;
  // side handle stubs
  b += `<path d="M${X0 - 2} 52 h3 v8 h-3" stroke="#3a4448" stroke-width="1.6" fill="none"/><path d="M${X1 - 1} 52 h3 v8 h-3" stroke="#3a4448" stroke-width="1.6" fill="none"/>`;
  // rust blooms
  b += [[20, 74, 7, 3], [108, 40, 6, 4], [46, 30, 8, 4], [96, 72, 9, 3], [12, 44, 4, 6]]
    .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#rs)"/>`).join('');
  b += specks(131, 14, 60, 100, 16, 30, '#8a4a1e', 0.8);
  b += `<path d="M${X0} ${YB} H${X1}" stroke="#6a3a18" stroke-width="1.6" opacity="0.6"/>`;
  // dust on the lid
  b += `<path d="M${X0} ${YF} L${X0 + 4} ${YT + 2} Q64 ${YT - 3} ${X1 - 4} ${YT + 2} L${X1} ${YF}Z" fill="#d9caa6" opacity="0.3"/>`;
  b += specks(132, X0 + 6, YT + 1, X1 - X0 - 12, YF - YT - 2, 30, '#f2e6cc', 0.8);
  b += `<path d="M30 28 q6 3 14 1" stroke="#3e5a68" stroke-width="1.6" fill="none" opacity="0.6" stroke-linecap="round"/>`; // finger smear in dust
  return svg(128, 84, b, defs);
}
function fade2(id, c) { return rad(id, [[0, c, 0.75], [0.6, c, 0.4], [1, c, 0]]); }

function almirah() {
  const defs = woodDefs() +
    lin('am', [[0, '#9ab0b0'], [0.4, '#c8d6d0'], [0.6, '#8aa0a0'], [1, '#5a6e70']], { x2: 1, y2: 1 }) +
    lin('af', [[0, '#7a4c2c'], [1, '#4e2e18']]) + lin('as', [[0, '#3e2414'], [1, '#26160a']]);
  let b = shadow(64, 162, 62, 8);
  const X0 = 12, X1 = 112, YB = 152, YT = 34;
  // right side face (receding, in shade)
  b += `<path d="M${X1} ${YT} L${X1 + 8} ${YT - 8} V${YB - 8} L${X1} ${YB}Z" fill="url(#as)" stroke="${INK}" stroke-width="0.6"/>`;
  // legs
  for (const lx of [X0 + 4, X1 - 10]) b += `<path d="M${lx} ${YB} h6 l-1 8 h-4Z" fill="#3e2414" stroke="${INK}" stroke-width="0.5"/>`;
  b += `<path d="M${X1 + 3} ${YB - 4} h4 l-0.6 6 h-3Z" fill="#26160a"/>`;
  // body
  b += `<rect x="${X0}" y="${YT}" width="${X1 - X0}" height="${YB - YT}" fill="url(#af)" stroke="${INK}" stroke-width="0.7"/>`;
  // plinth drawer
  b += `<rect x="${X0 + 3}" y="${YB - 16}" width="${X1 - X0 - 6}" height="13" fill="#5a3820" stroke="#2a180c" stroke-width="0.6"/>`;
  b += `<path d="M${X0 + 4} ${YB - 15} H${X1 - 4}" stroke="#a8774e" stroke-width="0.6" opacity="0.6"/>`;
  for (const hx of [36, 88]) b += `<circle cx="${hx}" cy="${YB - 9.5}" r="2" fill="url(#br)"/><path d="M${hx - 2.6} ${YB - 7} q2.6 3 5.2 0" stroke="${P.brass}" stroke-width="0.9" fill="none"/>`;
  // doors
  const DY0 = YT + 6, DY1 = YB - 20;
  // left: mirror door
  b += `<rect x="${X0 + 4}" y="${DY0}" width="46" height="${DY1 - DY0}" fill="#5e3a20" stroke="#2a180c" stroke-width="0.7"/>`;
  b += `<path d="M${X0 + 9} ${DY1 - 5} V${DY0 + 18} A18 14 0 0 1 ${X0 + 45} ${DY0 + 18} V${DY1 - 5}Z" fill="url(#am)" stroke="#c9a043" stroke-width="1.2"/>`;
  // dim reflection of the room and the dust haze on the glass
  b += `<path d="M${X0 + 10} ${DY1 - 6} V${DY1 - 24} H${X0 + 44} V${DY1 - 6}Z" fill="#7a3a2a" opacity="0.35"/>`;
  b += `<path d="M${X0 + 14} ${DY0 + 14} L${X0 + 22} ${DY0 + 8} L${X0 + 40} ${DY1 - 20} L${X0 + 32} ${DY1 - 14}Z" fill="#ffffff" opacity="0.22"/>`;
  b += `<path d="M${X0 + 26} ${DY0 + 6} L${X0 + 29} ${DY0 + 5} L${X0 + 44} ${DY0 + 40} L${X0 + 42} ${DY0 + 44}Z" fill="#ffffff" opacity="0.15"/>`;
  b += `<path d="M${X0 + 9} ${DY1 - 5} V${DY0 + 18} A18 14 0 0 1 ${X0 + 45} ${DY0 + 18} V${DY1 - 5}Z" fill="#d9caa6" opacity="0.25"/>`;
  // crack in mirror
  b += `<path d="M${X0 + 36} ${DY0 + 30} L${X0 + 30} ${DY0 + 40} L${X0 + 33} ${DY0 + 48} M${X0 + 30} ${DY0 + 40} L${X0 + 22} ${DY0 + 44}" stroke="#f4f8f6" stroke-width="0.6" fill="none" opacity="0.9"/>`;
  // right: carved panel door
  const RX = X0 + 54;
  b += `<rect x="${RX}" y="${DY0}" width="42" height="${DY1 - DY0}" fill="#5e3a20" stroke="#2a180c" stroke-width="0.7"/>`;
  for (const [py, ph] of [[DY0 + 4, 32], [DY0 + 40, DY1 - DY0 - 44]]) {
    b += `<rect x="${RX + 4}" y="${py}" width="34" height="${ph}" rx="1.2" fill="url(#wf)" stroke="#2a180c" stroke-width="0.6"/>`;
    b += `<path d="M${RX + 4.6} ${py + ph - 1} V${py + 0.8} H${RX + 37.4}" stroke="#b07e54" stroke-width="0.7" fill="none" opacity="0.7"/>`;
    // carved lotus medallion
    const cx = RX + 21, cy = py + ph / 2;
    b += `<ellipse cx="${cx}" cy="${cy}" rx="10" ry="${Math.min(12, ph / 2 - 3)}" fill="none" stroke="#3a2212" stroke-width="0.9"/>`;
    for (let i = 0; i < 8; i++) {
      const an = (i * 45 * Math.PI) / 180;
      b += `<ellipse cx="${f(cx + Math.cos(an) * 4.4)}" cy="${f(cy + Math.sin(an) * 4.4)}" rx="3" ry="1.3" fill="#8a5a34" stroke="#3a2212" stroke-width="0.4" transform="rotate(${i * 45} ${f(cx + Math.cos(an) * 4.4)} ${f(cy + Math.sin(an) * 4.4)})"/>`;
    }
    b += `<circle cx="${cx}" cy="${cy}" r="2.2" fill="#a8774e" stroke="#3a2212" stroke-width="0.4"/>`;
  }
  b += vgrain(141, X0 + 4, DY0, 46, DY1 - DY0, 6, '#2a180c', 0.25);
  // centre stile with brass keyhole escutcheon
  b += `<rect x="${X0 + 50}" y="${DY0}" width="4" height="${DY1 - DY0}" fill="#3e2414"/>`;
  b += `<path d="M${X0 + 52} ${DY0 + 50} l2.6 3 l-2.6 6 l-2.6 -6Z" fill="url(#br)" stroke="#5a4018" stroke-width="0.4"/><circle cx="${X0 + 52}" cy="${DY0 + 55}" r="0.8" fill="#1a0e06"/>`;
  // brass hinges
  for (const hy of [DY0 + 10, DY1 - 12]) b += `<rect x="${X0 + 2}" y="${hy}" width="3" height="7" fill="${P.brass}" opacity="0.8"/><rect x="${X1 - 5}" y="${hy}" width="3" height="7" fill="${P.brass}" opacity="0.8"/>`;
  // cornice: top face + moulded band + carved crest
  b += `<path d="M${X0 - 6} ${YT} L${X0 + 2} ${YT - 10} H${X1 + 14} L${X1 + 6} ${YT}Z" fill="url(#wt)" stroke="${INK}" stroke-width="0.6"/>`;
  b += `<rect x="${X0 - 6}" y="${YT}" width="${X1 - X0 + 12}" height="7" fill="url(#wf)" stroke="${INK}" stroke-width="0.6"/>`;
  b += `<path d="M${X1 + 6} ${YT} L${X1 + 14} ${YT - 10} V${YT - 3} L${X1 + 6} ${YT + 7}Z" fill="#3e2414" stroke="${INK}" stroke-width="0.5"/>`;
  b += `<rect x="${X0 - 6}" y="${YT + 0.6}" width="${X1 - X0 + 12}" height="1" fill="#c89868" opacity="0.6"/>`;
  b += scatter(16, 142, (i) => `<rect x="${X0 - 4 + i * 7.4}" y="${YT + 3.2}" width="3.6" height="2.6" fill="#3a2212" opacity="0.6"/>`);
  // crest (carved pediment)
  b += `<path d="M30 ${YT - 10} Q36 ${YT - 22} 48 ${YT - 22} Q56 ${YT - 34} 64 ${YT - 32} Q72 ${YT - 34} 80 ${YT - 22} Q92 ${YT - 22} 98 ${YT - 10}Z" fill="#6e4628" stroke="${INK}" stroke-width="0.6"/>`;
  b += `<path d="M38 ${YT - 12} Q46 ${YT - 20} 56 ${YT - 18} M90 ${YT - 12} Q82 ${YT - 20} 72 ${YT - 18}" stroke="#3a2212" stroke-width="0.9" fill="none"/>`;
  b += `<circle cx="64" cy="${YT - 22}" r="4" fill="#8a5a34" stroke="#3a2212" stroke-width="0.6"/><circle cx="64" cy="${YT - 22}" r="1.6" fill="#c89868"/>`;
  b += `<path d="M34 ${YT - 12} Q50 ${YT - 24} 62 ${YT - 31}" stroke="#c89868" stroke-width="0.6" fill="none" opacity="0.6"/>`;
  // heavy dust on top + cobwebs
  b += `<path d="M${X0 - 6} ${YT} L${X0 + 2} ${YT - 10} H${X1 + 14} L${X1 + 6} ${YT}Z" fill="#ddd0b0" opacity="0.35"/>`;
  b += specks(143, X0, YT - 9, X1 - X0 + 6, 8, 26, '#f4ead0', 0.8);
  b += film(X0, YT, X1 - X0, YB - YT, 0.08) + specks(144, X0 + 4, YT + 8, X1 - X0 - 8, YB - YT - 20, 30, '#e6d8ba', 0.4);
  b += web(X0 - 5, YT + 7, 16, 0, 90, 5, 0.6) + web(X1 + 6, YT + 7, 12, 90, 170, 4, 0.5);
  b += `<path d="M${X1 - 20} ${YT + 7} q2 10 0 18" stroke="#f4efe6" stroke-width="0.4" fill="none" opacity="0.6"/>`;
  return svg(128, 168, b, defs + rad('br', [[0, '#f6dc8a'], [0.6, '#c9a043'], [1, '#7a5a20']], { fx: 0.35, fy: 0.3 }));
}

// ---------- desk ----------
function desk(withBook) {
  const defs = woodDefs() +
    lin('dk', [[0, '#8a5a34'], [1, '#6a4226']]) +
    rad('br', [[0, '#f6dc8a'], [0.6, '#c9a043'], [1, '#7a5a20']], { fx: 0.35, fy: 0.3 }) +
    lin('ink', [[0, '#3a4a5a'], [1, '#141c24']]) + lin('pq', [[0, '#efe0b4'], [1, '#d4bc88']]) +
    lin('cl', [[0, '#c8302a'], [1, '#8a1c18']]) + lin('pw', [[0, '#c89a5a'], [1, '#8a6030']]) +
    glowDef('gl');
  let b = shadow(64, 104, 62, 8);
  const X0 = 8, X1 = 120, YT = 38, YF = 58, YA = 78;
  // back legs (partly hidden)
  for (const lx of [X0 + 8, X1 - 12]) b += `<rect x="${lx}" y="${YA - 4}" width="5" height="${100 - 18 - YA + 4}" fill="#3e2414"/>`;
  // gallery (low backboard with pigeonholes)
  b += `<path d="M${X0 + 8} ${YT} V${YT - 8} Q64 ${YT - 14} ${X1 - 8} ${YT - 8} V${YT}Z" fill="url(#wf)" stroke="${INK}" stroke-width="0.6"/>`;
  for (let i = 0; i < 6; i++) b += `<rect x="${X0 + 14 + i * 16}" y="${YT - 7}" width="11" height="6" rx="1" fill="#2a180c"/>`;
  b += `<path d="M${X0 + 9} ${YT - 8.4} Q64 ${YT - 14.4} ${X1 - 9} ${YT - 8.4}" stroke="#c89868" stroke-width="0.7" fill="none" opacity="0.6"/>`;
  b += `<rect x="${X0 + 30}" y="${YT - 6}" width="6" height="4" fill="#e8d6a6"/><rect x="${X0 + 79}" y="${YT - 6.4}" width="7" height="4.4" fill="#d4bc88"/>`;
  // desk top surface
  b += `<rect x="${X0}" y="${YT}" width="${X1 - X0}" height="${YF - YT}" fill="url(#wt)" stroke="${INK}" stroke-width="0.7"/>`;
  b += grain(151, X0 + 2, YT + 1, X1 - X0 - 4, YF - YT - 2, 7, '#4a2e18', 0.35);
  // green leather writing inlay
  b += `<rect x="${X0 + 22}" y="${YT + 3}" width="${X1 - X0 - 44}" height="${YF - YT - 6}" rx="1" fill="#3f5a3a" stroke="#c9a043" stroke-width="0.6"/>`;
  b += `<rect x="${X0 + 22}" y="${YT + 3}" width="${X1 - X0 - 44}" height="${YF - YT - 6}" rx="1" fill="#d9caa6" opacity="0.22"/>`;
  // edge thickness
  b += `<rect x="${X0}" y="${YF}" width="${X1 - X0}" height="4" fill="url(#dk)" stroke="${INK}" stroke-width="0.6"/>`;
  b += `<rect x="${X0}" y="${YF}" width="${X1 - X0}" height="0.9" fill="#d0a070" opacity="0.6"/>`;
  // apron with drawers
  b += `<rect x="${X0 + 3}" y="${YF + 4}" width="${X1 - X0 - 6}" height="${YA - YF - 4}" fill="url(#wf)" stroke="${INK}" stroke-width="0.6"/>`;
  for (const [dx, dw] of [[X0 + 6, 30], [X0 + 40, 32], [X0 + 76, 30]]) {
    b += `<rect x="${dx}" y="${YF + 6.5}" width="${dw}" height="${YA - YF - 9}" rx="0.8" fill="#6a4226" stroke="#2a180c" stroke-width="0.6"/>`;
    b += `<path d="M${dx + 0.8} ${YA - 3.4} V${YF + 7.3} H${dx + dw - 0.8}" stroke="#b07e54" stroke-width="0.6" fill="none" opacity="0.6"/>`;
    b += `<circle cx="${dx + dw / 2}" cy="${(YF + YA) / 2 + 1}" r="1.8" fill="url(#br)" stroke="#5a4018" stroke-width="0.3"/>`;
  }
  // front legs (tapered, with brass caps)
  for (const lx of [X0 + 3, X1 - 10]) {
    b += `<path d="M${lx} ${YA} h7 l-1.4 22 h-4.2Z" fill="url(#dk)" stroke="${INK}" stroke-width="0.6"/>`;
    b += `<path d="M${lx + 1.4} ${YA + 1} l0.8 20" stroke="#c89868" stroke-width="0.6" opacity="0.6"/>`;
    b += `<rect x="${lx + 1.2}" y="${YA + 20}" width="4.6" height="2.6" fill="${P.brass}"/>`;
  }
  // stretcher
  b += `<rect x="${X0 + 10}" y="${YA + 15}" width="${X1 - X0 - 20}" height="2.4" fill="#4a2e18" opacity="0.9"/>`;
  // ---- items on top ----
  // inkpot + quill
  b += `<ellipse cx="26" cy="51" rx="6" ry="2.2" fill="#1e140a" opacity="0.3"/>`;
  b += `<path d="M21 50 Q20 44 23 42 H29 Q32 44 31 50 Q26 52 21 50Z" fill="url(#ink)" stroke="#0e141a" stroke-width="0.5"/>`;
  b += `<rect x="23.4" y="39.4" width="5.2" height="3" rx="0.8" fill="url(#br)" stroke="#5a4018" stroke-width="0.3"/>`;
  b += `<path d="M22 46 Q22 44 24 43" stroke="#b8c8d8" stroke-width="0.8" fill="none" opacity="0.7"/>`;
  b += `<path d="M26 41 Q22 30 14 22" stroke="#e8e0cc" stroke-width="0.6" fill="none"/>`;
  b += `<path d="M26 41 Q20 33 14 22 Q16 30 20 34 Q18 29 16 25 Q21 31 22 36Z" fill="#f2ecdc" stroke="#a89c84" stroke-width="0.4"/>`;
  b += `<path d="M14 22 Q18 26 21 34" stroke="#c8bca4" stroke-width="0.3" fill="none"/>`;
  // brass oil lamp (unlit, sooty)
  b += `<ellipse cx="103" cy="51" rx="8" ry="2.4" fill="#1e140a" opacity="0.3"/>`;
  b += `<ellipse cx="103" cy="49" rx="5" ry="1.6" fill="url(#br)" stroke="#5a4018" stroke-width="0.4"/>`;
  b += `<path d="M101.6 49 L102 44 H104 L104.4 49Z" fill="#a8843a"/>`;
  b += `<path d="M96 42 Q96 46 103 46 Q110 46 110 42 Q103 40 96 42Z" fill="url(#br)" stroke="#5a4018" stroke-width="0.5"/>`;
  b += `<path d="M96 42 Q92 41 90 39 Q94 39.6 97 41" fill="#b8903a" stroke="#5a4018" stroke-width="0.4"/>`;
  b += `<ellipse cx="103" cy="42" rx="5.6" ry="1.4" fill="#5a4018"/><path d="M98 42.6 Q103 41 108 42.6" stroke="#f6dc8a" stroke-width="0.5" fill="none"/>`;
  b += `<path d="M90.6 38.8 l-0.4 -1.4" stroke="#2a1a10" stroke-width="0.9" stroke-linecap="round"/>`;
  b += `<path d="M108 42 Q113 40 112 46 Q111 48 108 45" stroke="#a8843a" stroke-width="1" fill="none"/>`;
  if (!withBook) {
    // a few papers
    b += `<path d="M44 42 L66 40 L68 54 L46 56Z" fill="url(#pq)" stroke="#a88c5a" stroke-width="0.4"/>`;
    b += `<path d="M58 44 L80 45 L79 57 L57 56Z" fill="#e8d6a6" stroke="#a88c5a" stroke-width="0.4"/>`;
    for (let i = 0; i < 4; i++) {
      b += `<path d="M47 ${44.6 + i * 2.6} L64 ${43 + i * 2.6}" stroke="#4a3a2a" stroke-width="0.4" opacity="0.6"/>`;
      b += `<path d="M60 ${47 + i * 2.4} L77 ${47.8 + i * 2.4}" stroke="#4a3a2a" stroke-width="0.4" opacity="0.6"/>`;
    }
    b += `<path d="M66 40 l-2 2.6 l2.4 0.2Z" fill="#c8ad78"/>`;
    b += `<circle cx="70" cy="52" r="2.8" fill="none" stroke="#6a5a48" stroke-width="0.4" opacity="0.6"/>`;
  } else {
    // red cloth with gold border, the puthi resting on it, golden glow
    b += `<ellipse cx="64" cy="46" rx="44" ry="26" fill="url(#gl)"/><ellipse cx="64" cy="48" rx="30" ry="14" fill="url(#gl)"/>`;
    b += `<path d="M38 41 L88 39 L92 55 L36 57Z" fill="url(#cl)" stroke="#5a0e0a" stroke-width="0.5"/>`;
    b += `<path d="M39.6 42.4 L87 40.6 L90.4 53.8 L37.8 55.6Z" fill="none" stroke="${P.gold}" stroke-width="0.7"/>`;
    b += `<path d="M36 57 l-1 3 M42 56.8 l-0.6 3 M86 55.2 l0.6 3 M92 55 l1 3" stroke="#c8302a" stroke-width="0.8"/>`;
    // puthi: carved wooden boards with leaf stack between, red cord
    b += `<path d="M44 47.6 L84 46.6 L84 52 L44 53Z" fill="#e8d6a0" stroke="#8a6a3a" stroke-width="0.4"/>`;
    for (let i = 0; i < 4; i++) b += `<path d="M44.4 ${48.8 + i * 1.1} L83.6 ${47.8 + i * 1.1}" stroke="#a88c5a" stroke-width="0.3"/>`;
    b += `<path d="M43 44 L85 43 L85.6 47 L43.4 48Z" fill="url(#pw)" stroke="#4a2e18" stroke-width="0.5"/>`;
    b += `<path d="M43 44 L85 43 L85.6 47 L43.4 48Z" fill="none" stroke="#f6dc8a" stroke-width="0.3" opacity="0.6"/>`;
    // carved motif on the cover
    b += `<path d="M50 45.6 q3 -1.6 6 0 t6 0 t6 0 t6 0 t4 0" stroke="#5a3820" stroke-width="0.5" fill="none"/>`;
    b += `<circle cx="64" cy="45.4" r="1.2" fill="#b3261e"/>`;
    b += `<path d="M43.4 53 L85.6 52 L85.4 54 L43.6 55Z" fill="#6a4226"/>`;
    // cord wrapped round, trailing
    b += `<path d="M56 43.6 V54.6 M72 43.2 V54.2" stroke="#b3261e" stroke-width="1"/>`;
    b += `<path d="M72 54.2 Q78 58 86 57 Q90 56.4 94 58" stroke="#b3261e" stroke-width="0.9" fill="none"/>`;
    b += `<circle cx="94" cy="58" r="1" fill="${P.gold}"/>`;
    // sparkles
    for (const [x, y, s] of [[40, 34, 2.4], [90, 32, 2], [66, 30, 1.6], [96, 50, 1.4]]) {
      b += `<path d="M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3}Z" fill="#fff3c4"/>`;
    }
  }
  // dust everywhere
  b += film(X0, YT, X1 - X0, YF - YT, 0.12) + specks(152, X0 + 2, YT + 1, X1 - X0 - 4, YF - YT - 2, 30, '#efe2c4', 0.6);
  b += web(X0 + 3, YA, 12, 10, 90, 4, 0.55) + web(X1 - 3, YA, 10, 90, 170, 4, 0.45);
  return svg(128, 110, b, defs);
}

// ---------- the loom (2x2) ----------
function loom() {
  const defs = woodDefs() +
    lin('lp', [[0, '#a8744a'], [0.5, '#8a5a34'], [1, '#5c3a20']], { x2: 1, y2: 0 }) +
    lin('lb', [[0, '#b98457'], [0.5, '#8a5a34'], [1, '#4e3019']]) +
    lin('lc', [[0, '#fbf7ee'], [1, '#e6dcc4']]) +
    lin('lpit', [[0, '#1a100a'], [1, '#3a2618']]) +
    rad('lsun', [[0, '#ffe7a0', 0.35], [1, '#ffe7a0', 0]]);
  let b = shadow(70, 142, 66, 10);
  const cx = 70;
  // floor pit (weaver's legs go here) with treadles
  b += `<path d="M34 112 H106 L102 136 H38Z" fill="url(#lpit)" stroke="#2a180c" stroke-width="0.7"/>`;
  b += `<path d="M34 112 H106" stroke="#7a6448" stroke-width="1.4"/>`;
  for (const tx of [54, 62, 76, 84]) b += `<path d="M${tx} 120 L${tx + (tx < 70 ? 2 : -2)} 134" stroke="#5a3820" stroke-width="2.2" stroke-linecap="round"/>`;
  b += `<path d="M58 114 V122 M80 114 V122" stroke="#c8b890" stroke-width="0.5" opacity="0.7"/>`;
  // side rails (ground frame running back to front)
  b += `<path d="M18 30 L14 122" stroke="#4e3019" stroke-width="6" stroke-linecap="round"/><path d="M122 30 L126 122" stroke="#3e2414" stroke-width="6" stroke-linecap="round"/>`;
  b += `<path d="M16.6 30 L12.6 122" stroke="#a8744a" stroke-width="1" opacity="0.7"/>`;
  // back (warp) beam with wound warp
  b += `<rect x="20" y="22" width="100" height="9" rx="4.5" fill="url(#lb)" stroke="${INK}" stroke-width="0.6"/>`;
  b += `<rect x="32" y="22.6" width="76" height="7.8" rx="3" fill="url(#lc)" stroke="#a8977c" stroke-width="0.4"/>`;
  for (let i = 0; i < 9; i++) b += `<path d="M${34 + i * 8.6} 23 l3 7" stroke="#c8bca4" stroke-width="0.4"/>`;
  // warp threads (back beam -> cloth fell)
  let warp = '';
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, xb = 33 + t * 74, xf = 37 + t * 66;
    warp += `M${f(xb)} 30 L${f(xf)} 94 `;
  }
  b += `<path d="${warp}" stroke="#f6f0e0" stroke-width="0.45" opacity="0.85"/>`;
  b += `<path d="${warp}" stroke="#8a7a60" stroke-width="0.25" opacity="0.5" transform="translate(0.5 0)"/>`;
  // lease rods
  b += `<path d="M30 44 H110 M31 48 H109" stroke="#7a5030" stroke-width="1.6" stroke-linecap="round"/>`;
  // overhead frame: two posts + crossbar
  for (const [px, c] of [[20, 'url(#lp)'], [116, '#4e3019']]) {
    b += `<rect x="${px}" y="10" width="5" height="62" fill="${c}" stroke="${INK}" stroke-width="0.5"/>`;
    b += `<rect x="${px - 1}" y="68" width="7" height="5" rx="1" fill="#5c3a20"/>`;
  }
  b += `<rect x="16" y="6" width="109" height="6" rx="2" fill="url(#lb)" stroke="${INK}" stroke-width="0.6"/>`;
  b += `<path d="M18 7 H122" stroke="#d6a878" stroke-width="0.7" opacity="0.6"/>`;
  b += `<path d="M14 9 l2 -3 M126 9 l-2 -3" stroke="#5c3a20" stroke-width="2" stroke-linecap="round"/>`;
  // pulleys + cords to heddles
  for (const px of [50, 90]) {
    b += `<path d="M${px} 12 V56" stroke="#c8b890" stroke-width="0.6"/>`;
    b += `<ellipse cx="${px}" cy="20" rx="3" ry="4" fill="#7a5030" stroke="${INK}" stroke-width="0.4"/><circle cx="${px}" cy="20" r="0.9" fill="#2a180c"/>`;
  }
  // two heddle shafts with string heddles
  for (const [hy, c] of [[54, '#8a5a34'], [62, '#7a5030']]) {
    let hd = '';
    for (let i = 0; i < 34; i++) hd += `M${f(36 + i * 2.05)} ${hy + 1} V${hy + 6} `;
    b += `<path d="${hd}" stroke="#ece2c8" stroke-width="0.35" opacity="0.9"/>`;
    b += `<rect x="32" y="${hy - 1}" width="76" height="2.2" rx="1" fill="${c}" stroke="${INK}" stroke-width="0.4"/>`;
    b += `<rect x="32" y="${hy + 6}" width="76" height="2.2" rx="1" fill="${c}" stroke="${INK}" stroke-width="0.4"/>`;
  }
  // batten (beater / sley) hanging from the crossbar
  b += `<path d="M26 12 L28 80 M114 12 L112 80" stroke="#6e4628" stroke-width="2"/>`;
  b += `<rect x="27" y="76" width="86" height="4" rx="1.4" fill="url(#lb)" stroke="${INK}" stroke-width="0.5"/>`;
  let reed = '';
  for (let i = 0; i < 52; i++) reed += `M${f(31 + i * 1.53)} 80.4 V86.4 `;
  b += `<path d="${reed}" stroke="#c8b890" stroke-width="0.4"/>`;
  b += `<rect x="27" y="86" width="86" height="4.4" rx="1.6" fill="url(#lb)" stroke="${INK}" stroke-width="0.5"/>`;
  b += `<path d="M29 86.6 H111" stroke="#e0b484" stroke-width="0.6" opacity="0.7"/>`;
  // woven muslin with jamdani motifs (fell -> cloth beam)
  b += `<path d="M37 94 H103 L104 110 H36Z" fill="url(#lc)" stroke="#bcae90" stroke-width="0.4"/>`;
  b += `<path d="M37 94.6 H103" stroke="#d6c8a8" stroke-width="0.8"/>`;
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 8; i++) {
      const x = 42 + i * 8 + (row % 2) * 4, y = 98 + row * 4.4;
      if (x > 100) continue;
      b += `<path d="M${x} ${y - 1.4} l1.2 1.4 l-1.2 1.4 l-1.2 -1.4Z" fill="${row === 1 ? '#c9a043' : '#b8a88a'}" opacity="0.9"/>`;
    }
  }
  b += `<path d="M38 108 H102" stroke="#c9a043" stroke-width="0.8" opacity="0.8"/><path d="M38 109.4 H102" stroke="${P.indigo}" stroke-width="0.6" opacity="0.6"/>`;
  // boat shuttle resting on the cloth
  b += `<path d="M58 101 Q70 97 84 101 Q70 105 58 101Z" fill="#8a5a34" stroke="${INK}" stroke-width="0.5"/>`;
  b += `<path d="M66 100.6 H76" stroke="#efe6d0" stroke-width="1.4"/><path d="M60 100.4 Q70 98 82 100.4" stroke="#d6a878" stroke-width="0.5" fill="none"/>`;
  // cloth (breast) beam
  b += `<rect x="24" y="108" width="92" height="7" rx="3.5" fill="url(#lb)" stroke="${INK}" stroke-width="0.6"/>`;
  b += `<path d="M26 109.4 H114" stroke="#e0b484" stroke-width="0.8" opacity="0.6"/>`;
  b += `<circle cx="27" cy="111.5" r="2" fill="#4e3019"/><path d="M25.2 111.5 h3.6 M27 109.7 v3.6" stroke="#c89868" stroke-width="0.6"/>`;
  // weaver's plank seat at the front
  b += `<path d="M44 132 H96 L98 138 H42Z" fill="url(#wt)" stroke="${INK}" stroke-width="0.6"/>`;
  b += `<rect x="42" y="138" width="56" height="3.6" fill="url(#wf)" stroke="${INK}" stroke-width="0.5"/>`;
  b += grain(161, 46, 133, 48, 4, 2, '#4a2e18', 0.4);
  // bobbins / thread spools beside the loom
  const spool = (x, y, c) => `<rect x="${x - 3}" y="${y - 7}" width="6" height="8" rx="2" fill="${c}" stroke="${shade(c, -0.5)}" stroke-width="0.4"/><rect x="${x - 3.6}" y="${y - 8}" width="7.2" height="1.6" fill="#8a5a34"/><rect x="${x - 3.6}" y="${y}" width="7.2" height="1.6" fill="#6e4628"/><path d="M${x - 2} ${y - 6} v6" stroke="#ffffff" stroke-width="0.6" opacity="0.4"/>`;
  b += `<ellipse cx="124" cy="138" rx="13" ry="4" fill="#1e140a" opacity="0.25"/>`;
  b += `<path d="M112 136 Q112 128 124 128 Q136 128 136 136 Q124 142 112 136Z" fill="#b8964e" stroke="#5a4420" stroke-width="0.5"/>`;
  b += spool(118, 133, '#f3ead0') + spool(126, 132, '#2f3e75') + spool(132, 135, '#c9a043');
  b += `<path d="M118 130 Q110 134 106 142" stroke="#f3ead0" stroke-width="0.4" fill="none"/>`;
  // soft light shaft falling on the loom, a little dust
  b += `<path d="M10 0 L44 0 L120 150 L70 150Z" fill="url(#lsun)" opacity="0.5"/>`;
  b += specks(162, 20, 20, 100, 120, 26, '#fff2c8', 0.6);
  b += web(23, 12, 10, 0, 90, 4, 0.5);
  return svg(140, 150, b, defs);
}

export default {
  obj_dust: { w: 64, h: 64, draw: dustPile },
  obj_cobweb: { w: 64, h: 80, draw: cobwebStool },
  obj_papers: { w: 64, h: 64, draw: papers },
  obj_broken_chair: { w: 64, h: 84, draw: brokenChair },
  obj_clay_pots: { w: 64, h: 72, draw: clayPots },
  obj_cloth_pile: { w: 64, h: 64, draw: clothPile },
  obj_basket: { w: 64, h: 70, draw: baskets },
  obj_crates: { w: 64, h: 96, draw: crates },
  obj_rug_roll: { w: 64, h: 64, draw: rugRoll },
  obj_lamp_broken: { w: 64, h: 64, draw: lampBroken },
  obj_books_stack: { w: 64, h: 76, draw: booksStack },
  obj_fallen_shelf: { w: 128, h: 80, draw: fallenShelf },
  obj_charpai: { w: 128, h: 80, draw: charpai },
  obj_trunk_big: { w: 128, h: 84, draw: trunkBig },
  obj_almirah: { w: 128, h: 168, draw: almirah },
  obj_loom: { w: 140, h: 150, draw: loom },
  obj_desk: { w: 128, h: 110, draw: () => desk(false) },
  obj_desk_book: { w: 128, h: 110, draw: () => desk(true) },
  obj_page: { w: 64, h: 64, draw: page },
};
