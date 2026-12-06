// =============================================================
// art/characters.js — the people of the Basak house: walking
// sprites (3/4 view, facing down-right) and bust portraits.
// =============================================================
import { svg, lin, rad, shadow, shade, P, scatter, rng, f } from './lib.js';

// ---------- shared palette for people ----------
const C = {
  skin: '#c98e62', skinLit: '#e0ab80', skinShade: '#a06a44', skinLine: '#7e4e30',
  oldSkin: '#b47c54', oldLit: '#d49a70', oldShade: '#865434',
  hair: '#1e1612', hairLit: '#4a3a30',
  teal: '#1f6a70', tealLit: '#38989a', indigo: '#1c3a62',
  border: '#c0262a', borderDark: '#7a1418',
  blouse: '#9a2a34', blouseDark: '#621820',
  zari: '#e8c04a',
  cream: '#f8f2e2', creamShade: '#d8ccb2', creamDark: '#a89c84',
  white: '#fbfaf6', whiteShade: '#c4c8cc',
  lips: '#b04a48', blush: '#e2806a',
};

// gradients that know which way the light falls (fl = drawn mirrored)
const skinGrad = (id, lit, mid, dk, fl = false) => rad(id, [[0, lit], [0.55, mid], [1, dk]], { cx: fl ? 0.62 : 0.38, cy: 0.34, r: 0.75 });
const hGrad = (id, stops, fl = false) => lin(id, stops, fl ? { x1: 1, y1: 0, x2: 0, y2: 0 } : { x1: 0, y1: 0, x2: 1, y2: 0 });
const dGrad = (id, stops, fl = false) => lin(id, stops, fl ? { x1: 1, y1: 0, x2: 0, y2: 1 } : { x1: 0, y1: 0, x2: 1, y2: 1 });

const checks = (id, base, a, b, size) =>
  `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><rect width="${size}" height="${size}" fill="${base}"/><rect width="${size}" height="${f(size * 0.34)}" fill="${a}" opacity="0.75"/><rect width="${f(size * 0.34)}" height="${size}" fill="${a}" opacity="0.75"/><rect x="${f(size * 0.6)}" width="${f(size * 0.1)}" height="${size}" fill="${b}" opacity="0.8"/><rect y="${f(size * 0.6)}" width="${size}" height="${f(size * 0.1)}" fill="${b}" opacity="0.8"/></pattern>`;

// =============================================================
// SPRITES (56 px wide)
// =============================================================

function nila() {
  const defs =
    skinGrad('sk', C.skinLit, C.skin, C.skinShade) +
    hGrad('sar', [[0, C.tealLit], [0.45, C.teal], [1, C.indigo]]) +
    dGrad('pal', [[0, '#2f8a8a'], [1, '#1a4466']]) +
    hGrad('bl', [[0, '#b83a44'], [1, C.blouseDark]]) +
    lin('hr', [[0, '#3a2c24'], [1, C.hair]]) +
    lin('bag', [[0, '#faf2de'], [1, '#d2c19a']]) +
    hGrad('arm', [[0, C.skinLit], [1, C.skinShade]]);
  let b = shadow(28, 95, 15, 4.6);
  // pallu falling down the back
  b += `<path d="M21.5 34Q15 47 14.4 72L21.6 74Q22 56 25 44Z" fill="url(#pal)" stroke="#123048" stroke-width="0.6"/>`;
  b += `<path d="M14.5 69.3L21.7 71.1L21.6 74L14.4 72.2Z" fill="${C.border}"/><path d="M14.5 69.3L21.7 71.1" stroke="${C.zari}" stroke-width="0.4"/>`;
  b += `<path d="M15 72.3l-0.3 1.8M16.6 72.7l-0.2 1.8M18.2 73.1l-0.1 1.8M19.8 73.5l0 1.8" stroke="${C.border}" stroke-width="0.5"/>`;
  // feet with alta
  b += `<ellipse cx="22.4" cy="93" rx="3.2" ry="1.6" fill="${C.skin}"/><ellipse cx="33.6" cy="93.8" rx="3.4" ry="1.7" fill="${C.skin}"/>`;
  b += `<path d="M19.4 93.5Q22.4 95 25.4 93.4M30.4 94.3Q33.6 95.9 36.9 94.1" stroke="#c0302a" stroke-width="0.8" fill="none"/>`;
  // saree skirt
  b += `<path d="M21 50L36.5 50Q38.6 66 41.6 88Q42 91.2 39 91.6Q29 93.6 18.2 91.6Q15.6 91 16.2 88Q19 67 21 50Z" fill="url(#sar)" stroke="#12304a" stroke-width="0.7"/>`;
  b += `<path d="M27 52Q26 70 24.5 91M31 52Q32 70 33.5 92.4M34.6 53Q37 70 38.6 90.6" stroke="#0e2a40" stroke-width="0.7" fill="none" opacity="0.5"/>`;
  b += `<path d="M22.8 54Q21 70 19.4 88M29 53Q29 70 29 90" stroke="#7fd0c4" stroke-width="0.8" fill="none" opacity="0.45"/>`;
  b += scatter(9, 301, (i, r) => `<circle cx="${f(20 + r() * 18)}" cy="${f(58 + r() * 26)}" r="0.45" fill="${C.zari}" opacity="0.9"/>`);
  b += `<path d="M16.1 87.6Q29 90.6 41.4 87.4L41.7 90.8Q29 93.8 16 91Z" fill="${C.border}"/><path d="M16.1 87.6Q29 90.6 41.4 87.4" stroke="${C.zari}" stroke-width="0.6" fill="none"/>`;
  // neck
  b += `<path d="M26.4 24L32.2 24L33 33L25.6 33Z" fill="url(#arm)"/><path d="M26.5 26.5Q29.5 28.5 32.3 26.4" stroke="${C.skinShade}" stroke-width="1.2" fill="none" opacity="0.6"/>`;
  // blouse torso
  b += `<path d="M20.4 34Q23.5 31.8 26 31.5Q29.5 35.2 33 31.5Q35.8 31.8 38.2 34L38.4 41Q37.6 47 36.6 51L21.4 51Q20.8 46 20.2 41Z" fill="url(#bl)" stroke="${C.blouseDark}" stroke-width="0.6"/>`;
  // pallu across the chest, over the left shoulder
  b += `<path d="M24.6 31.3Q31 40 38.4 48.5L37.9 56.5Q29 47.5 19.8 36.6Q20.2 32.8 24.6 31.3Z" fill="url(#pal)" stroke="#123048" stroke-width="0.5"/>`;
  b += `<path d="M24 34Q29 42 36 50M22 36Q27 44 33 51" stroke="#5ab0aa" stroke-width="0.5" fill="none" opacity="0.5"/>`;
  b += `<path d="M24.6 31.3Q31 40 38.4 48.5" stroke="${C.border}" stroke-width="2" fill="none"/><path d="M24 32.6Q30.4 41.2 37.8 49.8" stroke="${C.zari}" stroke-width="0.45" fill="none"/>`;
  // left arm (viewer's left), relaxed
  b += `<path d="M21 34Q17.6 35 17 40.5L16.6 45.6L20.3 46L21 40Z" fill="url(#bl)" stroke="${C.blouseDark}" stroke-width="0.5"/>`;
  b += `<path d="M16.6 45.4L20.3 45.8Q20 51 19.7 56L16.8 56Q16.4 51 16.6 45.4Z" fill="url(#arm)"/>`;
  b += `<path d="M16.6 53.2L19.8 53.4" stroke="${C.zari}" stroke-width="0.8"/><path d="M16.6 54.4L19.8 54.6" stroke="${C.border}" stroke-width="0.8"/>`;
  b += `<ellipse cx="18.2" cy="57.6" rx="1.9" ry="2.4" fill="${C.skin}"/>`;
  // satchel strap, bag at the right hip, hand on the strap
  b += `<path d="M34.6 31.8Q38.6 44 38 57" stroke="#a8946a" stroke-width="1.7" fill="none"/><path d="M34.6 31.8Q38.6 44 38 57" stroke="#efe2c0" stroke-width="0.6" fill="none"/>`;
  b += `<path d="M35.6 56.4L45.6 57.2L46.1 68.4Q41 70 35.2 68.8Z" fill="url(#bag)" stroke="#8a7650" stroke-width="0.6"/>`;
  b += `<path d="M36.4 59.6L45.2 60.3M36.2 65.2L45.6 65.8" stroke="${C.border}" stroke-width="0.6" stroke-dasharray="1 0.8"/><path d="M36.3 62.4L45.4 63" stroke="${P.indigo}" stroke-width="0.5" stroke-dasharray="1 0.8"/>`;
  b += `<path d="M36 68.9l-0.2 1.4M38 69.2l-0.1 1.4M40 69.3l0 1.4M42 69.2l0.1 1.4M44 69l0.2 1.4" stroke="#b8a47a" stroke-width="0.5"/>`;
  b += `<path d="M36.6 33.5Q40 34.5 40.8 40L41.2 45L37.6 45.6L36.4 40Z" fill="url(#bl)" stroke="${C.blouseDark}" stroke-width="0.5"/>`;
  b += `<path d="M37.7 45.2L41.2 44.8Q40.8 49 39.8 52.2L37.2 52Q37.4 48.5 37.7 45.2Z" fill="url(#arm)"/>`;
  b += `<path d="M37.4 50.4L40.2 50.8" stroke="${C.zari}" stroke-width="0.8"/>`;
  b += `<ellipse cx="38.4" cy="53.4" rx="1.9" ry="2.2" fill="${C.skin}"/>`;
  // bun with jasmine, hair, face
  b += `<circle cx="21.6" cy="25.2" r="4.3" fill="url(#hr)"/><path d="M19 24Q21.5 22 24 23.6" stroke="${C.hairLit}" stroke-width="0.6" fill="none"/>`;
  b += `<circle cx="18.4" cy="23.6" r="0.9" fill="#fff"/><circle cx="18.6" cy="26.4" r="0.9" fill="#fff"/><circle cx="20.2" cy="28.8" r="0.9" fill="#fff"/><circle cx="22.8" cy="29.6" r="0.8" fill="#f4f0e0"/>`;
  b += `<ellipse cx="28.6" cy="17.4" rx="8.2" ry="8.8" fill="url(#hr)"/>`;
  b += `<ellipse cx="23.8" cy="19.8" rx="1.3" ry="2.1" fill="${C.skin}"/><circle cx="23.8" cy="22.6" r="0.9" fill="${P.gold}"/>`;
  b += `<path d="M24.6 16C24.3 22.5 26.2 26.6 30 27C33.6 27.2 36.4 23.6 36.6 18.8C36.7 15 35 12.5 30.4 12.3C26.6 12.3 24.8 13.5 24.6 16Z" fill="url(#sk)" stroke="${C.skinLine}" stroke-width="0.4"/>`;
  b += `<path d="M24 19.6C23.2 11.2 28 9 31 9.2C35.5 9.5 37.6 13 37.1 17.6C36.2 14.6 34 13.3 31.5 13.1C29 13.5 26.2 14.2 25.3 19.6Z" fill="url(#hr)"/>`;
  b += `<path d="M25.4 13Q28.4 10.2 31.8 10.2M31.5 13Q31.2 11 31.6 9.4" stroke="${C.hairLit}" stroke-width="0.6" fill="none" opacity="0.9"/>`;
  // face details
  b += `<path d="M27.2 16.3Q28.5 15.5 29.7 16.1M32.4 16Q33.6 15.5 34.9 16.2" stroke="${C.hair}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  b += `<ellipse cx="28.6" cy="18.5" rx="0.85" ry="1.05" fill="${C.hair}"/><ellipse cx="33.5" cy="18.5" rx="0.8" ry="1" fill="${C.hair}"/>`;
  b += `<circle cx="28.9" cy="18.1" r="0.3" fill="#fff"/><circle cx="33.8" cy="18.1" r="0.28" fill="#fff"/>`;
  b += `<path d="M31.7 19.4Q31.5 21.3 32.5 21.8" stroke="${C.skinLine}" stroke-width="0.5" fill="none"/>`;
  b += `<path d="M29.7 23.8Q31.3 24.9 33 23.7" stroke="#8a2e2a" stroke-width="0.75" fill="none" stroke-linecap="round"/>`;
  b += `<ellipse cx="27.6" cy="21.6" rx="1.6" ry="1" fill="${C.blush}" opacity="0.35"/><ellipse cx="34.8" cy="21.4" rx="1.2" ry="0.9" fill="${C.blush}" opacity="0.3"/>`;
  b += `<circle cx="31.2" cy="15" r="0.75" fill="${C.border}"/>`;
  return svg(56, 100, b, defs);
}

function karim() {
  const defs =
    skinGrad('sk', C.oldLit, C.oldSkin, C.oldShade) +
    hGrad('kt', [[0, '#ffffff'], [0.55, '#eeebe2'], [1, '#b4b8bc']]) +
    hGrad('lsh', [[0, '#000', 0], [0.5, '#000', 0.05], [1, '#0a1a20', 0.45]]) +
    lin('bd', [[0, '#ffffff'], [1, '#c8c6c0']]) +
    hGrad('cap', [[0, '#ffffff'], [1, '#cfd0cc']]) +
    checks('lg', '#2f6f6a', '#24506e', '#c8dcd4', 4) +
    checks('gc', '#c0303a', '#f4ece0', '#7a1418', 3) +
    hGrad('stk', [[0, '#b07a4a'], [1, '#5a3a1e']]) +
    hGrad('arm', [[0, C.oldLit], [1, C.oldShade]]);
  let b = shadow(28, 95, 16, 4.6);
  // sandals + feet
  b += `<ellipse cx="22.2" cy="93.6" rx="3.8" ry="1.7" fill="#5a3a1e"/><ellipse cx="32.6" cy="94.4" rx="3.9" ry="1.8" fill="#5a3a1e"/>`;
  b += `<ellipse cx="22.2" cy="92.8" rx="3" ry="1.4" fill="${C.oldSkin}"/><ellipse cx="32.6" cy="93.6" rx="3.1" ry="1.5" fill="${C.oldSkin}"/>`;
  // checked lungi
  const lungi = 'M19.6 64L36.4 64Q37.4 78 38.2 91Q28 93 18 91Q18.6 78 19.6 64Z';
  b += `<path d="${lungi}" fill="url(#lg)"/><path d="${lungi}" fill="url(#lsh)" stroke="#1a3a40" stroke-width="0.6"/>`;
  b += `<path d="M27.2 66Q27.6 80 27 92M32.5 66Q33.4 80 34 91.6" stroke="#0e2a30" stroke-width="0.5" fill="none" opacity="0.5"/><path d="M18 90.4Q28 92.4 38.2 90.4" stroke="#163a40" stroke-width="0.7" fill="none"/>`;
  // walking stick (behind the hand)
  b += `<path d="M40.6 50L44.4 94" stroke="url(#stk)" stroke-width="1.9" stroke-linecap="round"/><path d="M40.6 50Q40 46.6 42.4 46.4" stroke="#6a4424" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  // left arm (behind the gamchha)
  b += `<path d="M20.2 33.5Q16.4 35 16.1 42L15.6 58L19.2 58.4L20.2 44Z" fill="url(#kt)" stroke="#9aa0a6" stroke-width="0.5"/>`;
  // kurta (panjabi)
  b += `<path d="M19.5 32.5Q27 30 35.6 32.5L37.4 46Q38.6 58 40 69.5Q28 72 16 69.5Q17.4 58 18.2 46Z" fill="url(#kt)" stroke="#9aa0a6" stroke-width="0.6"/>`;
  b += `<path d="M23.2 46Q22 58 21 69.4M32.2 46Q33.6 58 35 70M17.4 64L18.4 69.8" stroke="#a6acb2" stroke-width="0.6" fill="none"/>`;
  b += `<path d="M28 31.5L28.4 41" stroke="#b8bcc0" stroke-width="0.6"/><circle cx="28.6" cy="34.4" r="0.45" fill="#c8b070"/><circle cx="28.7" cy="37.4" r="0.45" fill="#c8b070"/><circle cx="28.8" cy="40.2" r="0.45" fill="#c8b070"/>`;
  b += `<ellipse cx="17.4" cy="60" rx="2" ry="2.5" fill="${C.oldSkin}"/>`;
  // checked gamchha over the shoulder
  b += `<path d="M19.6 32.6Q16.4 36 16.6 44.5L19 44.5Z" fill="url(#gc)"/>`;
  b += `<path d="M19.8 32.2Q24.4 31 25.8 32.6L24.6 52.2L19.6 51.8Q19.2 42 19.8 32.2Z" fill="url(#gc)" stroke="#6a1418" stroke-width="0.5"/>`;
  b += `<path d="M19.8 32.2Q24.4 31 25.8 32.6L24.6 52.2L19.6 51.8Q19.2 42 19.8 32.2Z" fill="url(#lsh)" opacity="0.6"/>`;
  b += `<path d="M19.8 52l-0.2 1.6M21.2 52.1l-0.1 1.6M22.6 52.2l0 1.6M24 52.3l0.1 1.5" stroke="#c0303a" stroke-width="0.5"/>`;
  // right arm holding the stick
  b += `<path d="M35.4 33.5Q39 35 39.6 41L41.6 52.4L38 53.6L36.4 42Z" fill="url(#kt)" stroke="#9aa0a6" stroke-width="0.5"/>`;
  b += `<ellipse cx="40.4" cy="55" rx="2.2" ry="2.6" fill="${C.oldSkin}"/><path d="M39 54.2h2.8M39 55.6h2.8" stroke="${C.oldShade}" stroke-width="0.4"/>`;
  // neck, head
  b += `<path d="M25.6 24L31.8 24L32 32.5L25.2 32.5Z" fill="url(#arm)"/>`;
  b += `<ellipse cx="27" cy="18.2" rx="7.6" ry="8" fill="#d8d4cc"/><path d="M20.6 17Q20 22 22 25" stroke="#b8b4ac" stroke-width="0.8" fill="none"/>`;
  b += `<ellipse cx="23.2" cy="19.2" rx="1.4" ry="2.2" fill="${C.oldSkin}"/>`;
  b += `<path d="M23.8 16C23.6 22 25.4 26 29.4 26.4C33.2 26.6 36 23.4 36.2 18.6C36.3 14.6 34.4 12.4 30 12.3C26 12.3 24 13.6 23.8 16Z" fill="url(#sk)" stroke="${C.skinLine}" stroke-width="0.4"/>`;
  // beard & moustache
  b += `<path d="M23.9 19.4C23.8 25 25.4 30.4 28.8 33.8C31 35.2 33.6 33.2 35 29.6C36.2 26.6 36.4 22.6 36.1 19.4C35.2 22.4 33.8 23.8 31.8 23.6C30.6 23.4 29.4 23.4 28.2 23.8C26.6 24.2 25.2 22.8 24.6 19.6Z" fill="url(#bd)" stroke="#a8a49c" stroke-width="0.4"/>`;
  b += `<path d="M26 26q1 4 3 6.4M30 27.6q0.6 3 0.8 5.4M33.6 27q0 3-1.2 5.4" stroke="#b0aca4" stroke-width="0.45" fill="none"/>`;
  b += `<path d="M28.2 24.2Q30.6 22.8 33.2 24Q30.6 25.2 28.2 24.2Z" fill="#ecebe6"/><path d="M29.6 25.8Q31 26.4 32.4 25.6" stroke="#7a5040" stroke-width="0.6" fill="none"/>`;
  // skull cap (tupi)
  b += `<path d="M22.8 15.4C23 9.6 26.6 7.2 29.6 7.2C33.4 7.2 36.4 10 36.2 15C32 13.4 27 13.6 22.8 15.4Z" fill="url(#cap)" stroke="#a8aaa6" stroke-width="0.5"/>`;
  b += `<path d="M22.8 15.4C27 13.6 32 13.4 36.2 15" stroke="#c4c6c0" stroke-width="0.9" fill="none"/>`;
  b += scatter(10, 311, (i) => `<circle cx="${f(25.4 + (i % 5) * 2.2)}" cy="${f(9.8 + Math.floor(i / 5) * 2.2)}" r="0.32" fill="#b4b6b0"/>`);
  // face
  b += `<path d="M26.8 15.9Q28.2 14.9 29.6 15.6M32.2 15.6Q33.6 14.9 35 15.9" stroke="#f4f2ec" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  b += `<ellipse cx="28.5" cy="17.8" rx="0.75" ry="0.8" fill="${C.hair}"/><ellipse cx="33.3" cy="17.8" rx="0.72" ry="0.78" fill="${C.hair}"/>`;
  b += `<path d="M27.4 19.4Q28.5 20.1 29.6 19.4M32.4 19.4Q33.4 20 34.4 19.4M35.4 17.6l0.9 0.5M26.4 17.8l-0.9 0.5" stroke="${C.oldShade}" stroke-width="0.4" fill="none"/>`;
  b += `<path d="M31.6 18.4Q31.4 21 32.8 21.6Q32 22.2 30.9 21.8" stroke="${C.skinLine}" stroke-width="0.55" fill="none"/>`;
  return svg(56, 100, b, defs);
}

function pishima() {
  const defs =
    skinGrad('sk', C.skinLit, C.skin, C.skinShade) +
    hGrad('ws', [[0, '#fffdf6'], [0.5, '#efe6d2'], [1, '#c4b89e']]) +
    dGrad('wp', [[0, '#fffdf6'], [1, '#d8ccb2']]) +
    hGrad('bl', [[0, '#b83a3a'], [1, '#6a1a1c']]) +
    lin('hr', [[0, '#3a2c24'], [1, C.hair]]) +
    hGrad('arm', [[0, C.skinLit], [1, C.skinShade]]);
  let b = shadow(28, 91.5, 17, 4.6);
  // pallu falling down the back
  b += `<path d="M21 32Q14 44 13.4 64L19.8 65.6Q20.6 50 24 40Z" fill="url(#wp)" stroke="${C.creamDark}" stroke-width="0.6"/>`;
  b += `<path d="M13.5 61.2L19.9 62.8L19.8 65.6L13.4 64Z" fill="${C.border}"/>`;
  // feet with alta
  b += `<ellipse cx="21.8" cy="89.4" rx="3.3" ry="1.6" fill="${C.skin}"/><ellipse cx="33.8" cy="90.2" rx="3.4" ry="1.7" fill="${C.skin}"/>`;
  b += `<path d="M18.6 89.9Q21.8 91.4 25 89.8M30.6 90.7Q33.8 92.2 37.1 90.5" stroke="#c0302a" stroke-width="0.8" fill="none"/>`;
  // white saree with lal-paar border
  b += `<path d="M18.5 47L38.5 47Q42.4 64 43.6 85Q44 87.6 40.6 88Q29 90 16.4 88Q13.2 87.6 13.6 85Q15 64 18.5 47Z" fill="url(#ws)" stroke="${C.creamDark}" stroke-width="0.7"/>`;
  b += `<path d="M24 50Q22.5 68 21.4 87M30 50Q30.4 68 30.6 88.8M35.6 50Q38.6 68 39.8 87.4" stroke="#b4a88e" stroke-width="0.7" fill="none" opacity="0.7"/>`;
  b += `<path d="M13.7 83.2Q29 86.4 43.5 83L43.7 87.4Q29 90.6 13.6 87.6Z" fill="${C.border}"/><path d="M13.8 84.5Q29 87.7 43.5 84.3" stroke="${C.borderDark}" stroke-width="0.5" fill="none"/>`;
  // neck & blouse
  b += `<path d="M25.6 25L32.4 25L33.4 33L24.8 33Z" fill="url(#arm)"/><path d="M25.6 31.4Q29 33.4 32.8 31.2" stroke="${P.gold}" stroke-width="0.5" fill="none"/>`;
  b += `<path d="M17.6 33.4Q21.5 30.6 25.5 30.4Q29 33.8 32.6 30.4Q36.4 30.6 39.6 33.4L40.6 42Q40 46 39 49L18.2 49Q17 46 16.8 42Z" fill="url(#bl)" stroke="${C.blouseDark}" stroke-width="0.6"/>`;
  // pallu across
  b += `<path d="M25.6 30.4Q32.6 39 40.8 46.5L39.8 55Q28 46 17.4 36.4Q19.4 31.6 25.6 30.4Z" fill="url(#wp)" stroke="${C.creamDark}" stroke-width="0.5"/>`;
  b += `<path d="M24 34Q30 41 37 48" stroke="#c4b89e" stroke-width="0.5" fill="none"/>`;
  b += `<path d="M25.6 30.4Q32.6 39 40.8 46.5" stroke="${C.border}" stroke-width="2.3" fill="none"/>`;
  // arms meeting in clasped hands
  const arm = (s) => (s > 0
    ? `<path d="M18.6 33.6Q15 35 14.8 40L15.4 43.6L19.6 43L19.8 38Z" fill="url(#bl)" stroke="${C.blouseDark}" stroke-width="0.5"/><path d="M15.2 43.2L19.6 42.8L20.6 47.6L16.2 49Z" fill="url(#arm)"/><path d="M16.2 48.8Q20 45.6 28.6 50.2L28.6 54Q21 53.2 17.4 51.2Z" fill="url(#arm)"/>`
    : `<path d="M38.6 33.6Q42.2 35 42.4 40L41.6 43.6L37.4 43L37.4 38Z" fill="url(#bl)" stroke="${C.blouseDark}" stroke-width="0.5"/><path d="M41.8 43.2L37.4 42.8L36.4 47.6L40.8 49Z" fill="${C.skinShade}"/><path d="M40.8 48.8Q37 45.6 29.6 50.2L29.6 54Q36 53.2 40 51.2Z" fill="${C.skinShade}"/>`);
  b += arm(-1) + arm(1);
  b += `<ellipse cx="29.2" cy="52.4" rx="3.3" ry="2.6" fill="${C.skin}"/><path d="M27.6 51.6l2.8 0.6M27.4 53l2.8 0.4" stroke="${C.skinShade}" stroke-width="0.4"/>`;
  // shankha (white), pola (red) and gold bangles
  b += `<path d="M25 49.8L25.6 53.6M33.4 49.8L32.8 53.6" stroke="#fffdf4" stroke-width="1.2"/><path d="M26.2 50L26.7 53.8M32.2 50L31.7 53.8" stroke="${C.border}" stroke-width="1"/><path d="M23.9 49.6L24.4 53.4M34.5 49.6L34 53.4" stroke="${P.gold}" stroke-width="0.7"/>`;
  // pallu end over the shoulder with the bunch of keys
  b += `<path d="M18.4 33Q20.6 31.4 23.4 32.2Q25 39 24.4 45.8L19.8 46.4Q20.4 40 18.4 33Z" fill="url(#wp)" stroke="${C.creamDark}" stroke-width="0.5"/><path d="M21 34Q22.4 40 22 45" stroke="#c4b89e" stroke-width="0.5" fill="none"/>`;
  b += `<path d="M19.6 43.6L24.3 43L24.4 45.8L19.8 46.4Z" fill="${C.border}"/>`;
  b += `<circle cx="22.2" cy="48" r="1.5" fill="none" stroke="${P.brass}" stroke-width="0.7"/>`;
  b += `<path d="M21.2 49.2L20 55M22.3 49.5L22.6 55.6M23.3 49.1L25 54.4" stroke="${P.brass}" stroke-width="0.9" stroke-linecap="round"/>`;
  b += `<path d="M20 55l-1 0M20.3 53.6l-1 0M22.6 55.6l1 0M22.6 54.2l1 0M25 54.4l1 -0.3" stroke="${P.brass}" stroke-width="0.8"/><path d="M20.8 50.6L20.3 53M22.4 50.6L22.5 53" stroke="#fff4c0" stroke-width="0.3"/>`;
  // bun, hair, face (round, kind)
  b += `<circle cx="21" cy="24.4" r="4.6" fill="url(#hr)"/><path d="M18.4 23Q21 21 23.6 22.6" stroke="#8a8078" stroke-width="0.5" fill="none"/>`;
  b += `<ellipse cx="28" cy="18" rx="8.4" ry="8.6" fill="url(#hr)"/>`;
  b += `<ellipse cx="22.8" cy="20" rx="1.4" ry="2.1" fill="${C.skin}"/><circle cx="22.8" cy="22.3" r="0.8" fill="${P.gold}"/>`;
  b += `<path d="M23.2 16.6C22.8 23.6 25.2 27.6 29.8 27.8C34 27.9 37.2 24.6 37.4 19.6C37.5 15.2 35.4 12.6 30.4 12.4C26.2 12.4 23.4 13.8 23.2 16.6Z" fill="url(#sk)" stroke="${C.skinLine}" stroke-width="0.4"/>`;
  b += `<path d="M23 19.8C22.2 11.4 27.4 9.2 30.6 9.3C35.2 9.5 37.8 13 37.4 17.8C36.4 14.8 34.2 13.4 31.3 13.3C28.6 13.6 25.6 14.4 24.4 19.8Z" fill="url(#hr)"/>`;
  b += `<path d="M24.4 13.6Q27.4 10.6 30.8 10.4" stroke="#8a8078" stroke-width="0.5" fill="none"/>`;
  b += `<path d="M31.3 13.3L31 9.6" stroke="${C.border}" stroke-width="1" stroke-linecap="round"/>`;
  b += `<path d="M27 16.6Q28.3 15.8 29.6 16.4M32.6 16.4Q33.9 15.8 35.2 16.6" stroke="${C.hair}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M27.6 18.8Q28.5 18 29.5 18.8M32.8 18.8Q33.7 18 34.6 18.8" stroke="${C.hair}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M31.9 19.6Q31.7 21.5 32.7 22" stroke="${C.skinLine}" stroke-width="0.5" fill="none"/>`;
  b += `<path d="M29.4 23.8Q31.4 25.6 33.6 23.6" stroke="#8a2e2a" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  b += `<ellipse cx="27" cy="22" rx="1.8" ry="1.1" fill="${C.blush}" opacity="0.4"/><ellipse cx="35.4" cy="21.8" rx="1.3" ry="1" fill="${C.blush}" opacity="0.35"/>`;
  b += `<path d="M27.4 27.2Q30 28.8 33 27.3" stroke="${C.skinShade}" stroke-width="0.5" fill="none" opacity="0.7"/>`;
  b += `<circle cx="31.4" cy="15.2" r="1.05" fill="${C.border}"/>`;
  return svg(56, 96, b, defs);
}

// =============================================================
// PORTRAITS (160 x 160 busts)
// =============================================================

/** Warm vignette disc + clip. Content is drawn facing right; fl mirrors it. */
function portrait(body, defs, fl, bg = ['#f6dcae', '#d9a060', '#9a5a2e']) {
  const d =
    rad('pbg', [[0, bg[0]], [0.65, bg[1]], [1, bg[2]]], { cx: 0.42, cy: 0.38, r: 0.62 }) +
    rad('pvig', [[0.6, '#3b1e0e', 0], [0.92, '#3b1e0e', 0.28], [1, '#3b1e0e', 0.5]]) +
    rad('pglow', [[0, '#fff6dc', 0.55], [1, '#fff6dc', 0]]) +
    `<clipPath id="pc"><circle cx="80" cy="80" r="76"/></clipPath>` + defs;
  let s = `<circle cx="80" cy="80" r="78" fill="#3b2a1e" opacity="0.18"/>`;
  s += `<g clip-path="url(#pc)"><rect width="160" height="160" fill="url(#pbg)"/><circle cx="${fl ? 92 : 68}" cy="58" r="52" fill="url(#pglow)"/>`;
  const inner = `<g transform="translate(10 15) scale(0.875)">${body}</g>`;
  s += fl ? `<g transform="translate(160 0) scale(-1 1)">${inner}</g>` : inner;
  s += `<rect width="160" height="160" fill="url(#pvig)"/></g>`;
  s += `<circle cx="80" cy="80" r="76" fill="none" stroke="${P.gold}" stroke-width="2.4"/><circle cx="80" cy="80" r="73.4" fill="none" stroke="#fff2c4" stroke-width="0.8" opacity="0.7"/>`;
  return svg(160, 160, s, d);
}

/** An almond eye with iris looking toward +x. */
function eye(cx, cy, w, h, irisR, look = 1.2, lid = '#1e1612', lidW = 1.4) {
  const x0 = cx - w / 2, x1 = cx + w / 2;
  let s = `<path d="M${f(x0)} ${f(cy)}Q${f(cx)} ${f(cy - h)} ${f(x1)} ${f(cy - 0.2)}Q${f(cx)} ${f(cy + h * 0.62)} ${f(x0)} ${f(cy)}Z" fill="#f2e8da"/>`;
  s += `<circle cx="${f(cx + look)}" cy="${f(cy - h * 0.12)}" r="${f(irisR)}" fill="#3a2414"/><circle cx="${f(cx + look)}" cy="${f(cy - h * 0.12)}" r="${f(irisR * 0.5)}" fill="#120a06"/>`;
  s += `<circle cx="${f(cx + look - irisR * 0.35)}" cy="${f(cy - h * 0.12 - irisR * 0.35)}" r="${f(irisR * 0.3)}" fill="#fff"/>`;
  s += `<path d="M${f(x0 - 0.6)} ${f(cy + 0.2)}Q${f(cx)} ${f(cy - h * 1.08)} ${f(x1 + 0.8)} ${f(cy - 0.6)}" stroke="${lid}" stroke-width="${lidW}" fill="none" stroke-linecap="round"/>`;
  return s;
}

function portraitNila() {
  const defs =
    skinGrad('fs', '#e6b48a', C.skin, '#9a6440') +
    lin('ph', [[0, '#3e2e26'], [1, '#100a08']]) +
    hGrad('pbl', [[0, '#b43c46'], [1, '#5e1820']]) +
    dGrad('ppl', [[0, '#3a9a98'], [0.5, C.teal], [1, C.indigo]]) +
    hGrad('pnk', [[0, '#d8a47a'], [1, '#94603c']]) +
    rad('jh', [[0, '#fff0a0'], [0.6, P.gold], [1, '#8a6a1a']], { cx: 0.35, cy: 0.3, r: 0.8 });
  let b = '';
  // bun with jasmine string
  b += `<circle cx="48" cy="98" r="15" fill="url(#ph)"/>`;
  b += scatter(9, 401, (i) => { const a = 2.2 + i * 0.36; return `<circle cx="${f(48 + Math.cos(a) * 15.5)}" cy="${f(98 + Math.sin(a) * 15.5)}" r="2.6" fill="#fffdf2" stroke="#d8d0b8" stroke-width="0.4"/>`; });
  // hair mass behind
  b += `<ellipse cx="78" cy="68" rx="34" ry="39" fill="url(#ph)"/>`;
  // neck
  b += `<path d="M66 92L96 92L100 124Q84 132 64 124Z" fill="url(#pnk)"/><path d="M68 98Q82 108 98 100L98 106Q82 114 68 104Z" fill="#7a4a2c" opacity="0.35"/>`;
  b += `<path d="M70 120Q84 128 98 119" stroke="${P.gold}" stroke-width="1.2" fill="none"/><circle cx="84" cy="125.6" r="2" fill="url(#jh)"/>`;
  // blouse & shoulders
  b += `<path d="M14 172Q16 134 40 126Q56 121 66 117Q84 132 102 117Q114 121 128 126Q150 134 152 172Z" fill="url(#pbl)" stroke="${C.blouseDark}" stroke-width="1"/>`;
  // satchel strap on the right shoulder
  b += `<path d="M110 120Q118 138 121 172" stroke="#a8946a" stroke-width="7" fill="none"/><path d="M110 120Q118 138 121 172" stroke="#f2e6c6" stroke-width="5" fill="none"/><path d="M110.4 121Q118.2 139 121.2 172" stroke="${C.border}" stroke-width="0.9" stroke-dasharray="2.4 1.8" fill="none"/>`;
  // pallu over the left shoulder
  b += `<path d="M12 172Q14 136 36 126Q52 120 66 117Q92 138 114 172Z" fill="url(#ppl)" stroke="#123048" stroke-width="1"/>`;
  b += `<path d="M30 136Q44 128 60 126M28 148Q46 136 70 136" stroke="#6ac0b8" stroke-width="1" fill="none" opacity="0.4"/>`;
  b += scatter(12, 402, (i, r) => { const x = 24 + r() * 60, y = 132 + r() * 26; return x - 16 < (y - 117) * 1.1 + 50 ? `<circle cx="${f(x)}" cy="${f(y)}" r="1" fill="${C.zari}"/>` : ''; });
  b += `<path d="M66 117Q92 138 114 172" stroke="${C.border}" stroke-width="7" fill="none"/><path d="M63.6 120Q89 141 109 172" stroke="${C.zari}" stroke-width="1.4" fill="none"/><path d="M67.4 115Q94 136 118 158" stroke="${C.zari}" stroke-width="0.8" fill="none" opacity="0.8"/>`;
  // ear + jhumka
  b += `<ellipse cx="55" cy="77" rx="5" ry="8" fill="${C.skin}"/><path d="M55.4 72Q53 77 55.6 82" stroke="#9a6440" stroke-width="1" fill="none"/>`;
  b += `<path d="M51 89Q55 84 59 89Z" fill="url(#jh)"/><circle cx="52" cy="90.6" r="0.9" fill="${P.gold}"/><circle cx="55" cy="91.2" r="0.9" fill="${P.gold}"/><circle cx="58" cy="90.6" r="0.9" fill="${P.gold}"/><circle cx="55" cy="85.4" r="1.2" fill="${C.border}"/>`;
  // face
  b += `<path d="M58 58C56 76 61 92 76 100C84 104 94 102 99 95C105 86 108 75 107.4 64C106.6 50 98 40 84 39.4C68.6 39 59 46 58 58Z" fill="url(#fs)" stroke="#8a5434" stroke-width="0.8"/>`;
  // hair framing face, parted in the centre
  b += `<path d="M52 88C44 60 56 30 84 29C104 28 114 44 110 66C108 56 101 47.6 92 45C82 46.6 68 49.6 61 62C58.4 67 57.6 74 58.6 82Z" fill="url(#ph)"/>`;
  b += `<path d="M90 31Q91 38 92 45M62 46Q72 36 88 33M98 36Q106 42 108 54" stroke="#5a4636" stroke-width="1.1" fill="none" opacity="0.8"/>`;
  // brows
  b += `<path d="M65 62Q72 56.4 81.6 59.6Q72.4 58.8 65.6 63.4Z" fill="${C.hair}"/><path d="M92.4 59.6Q98.6 57 104 60.6Q98.6 59 92.6 60.8Z" fill="${C.hair}"/>`;
  // eyes looking to the right
  b += eye(74.5, 70.4, 13, 5.4, 3, 1.4) + eye(98.4, 70, 9.6, 4.6, 2.6, 1.6);
  b += `<path d="M81.6 69.6l2.2 -1.4M104 69.2l2 -1.4" stroke="${C.hair}" stroke-width="1" stroke-linecap="round"/>`;
  b += `<path d="M68 74.6Q74.6 77 81 74.4" stroke="#a06a46" stroke-width="0.7" fill="none" opacity="0.6"/>`;
  // nose with nose-pin
  b += `<path d="M90 70Q89 79 86.4 84.4" stroke="#a06a44" stroke-width="1" fill="none" opacity="0.55"/>`;
  b += `<path d="M84 85.6Q87 88.6 90.6 87Q93.4 88.6 95.4 85.8" stroke="#80482c" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  b += `<ellipse cx="90.4" cy="82.6" rx="2" ry="1.3" fill="#f0c29a" opacity="0.7"/><circle cx="85.4" cy="85.4" r="1.2" fill="#fff2b0" stroke="${P.gold}" stroke-width="0.6"/>`;
  // smiling lips
  b += `<path d="M80.6 93.2Q85 90.8 88.4 92Q91.4 90.8 96.6 93Q89 94.4 80.6 93.2Z" fill="${C.lips}"/>`;
  b += `<path d="M81.4 93.4Q89 99.4 96 93.2Q89 95 81.4 93.4Z" fill="#c45c56"/><path d="M80 92.6Q88.6 95.6 97.4 92.4" stroke="#7a2a28" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  b += `<ellipse cx="88.6" cy="95.8" rx="2.4" ry="0.8" fill="#f2a6a0" opacity="0.6"/>`;
  // cheeks, teep
  b += `<ellipse cx="70" cy="82" rx="7" ry="4.5" fill="${C.blush}" opacity="0.28"/><ellipse cx="101" cy="81" rx="3.6" ry="3" fill="${C.blush}" opacity="0.22"/>`;
  b += `<circle cx="91.4" cy="53.6" r="2.1" fill="${C.border}"/><circle cx="90.8" cy="53" r="0.6" fill="#ff9a8a"/>`;
  b += `<path d="M64 52Q70 46 78 44.6" stroke="#fff0dc" stroke-width="1.2" fill="none" opacity="0.35"/>`;
  return portrait(b, defs, false);
}

function portraitKarim() {
  const fl = true;
  const defs =
    skinGrad('fs', C.oldLit, C.oldSkin, '#7a4a2e', fl) +
    hGrad('kt', [[0, '#ffffff'], [0.6, '#ebe8de'], [1, '#aeb4b8']], fl) +
    lin('bd', [[0, '#ffffff'], [0.6, '#ecebe6'], [1, '#bdbab2']]) +
    hGrad('cap', [[0, '#ffffff'], [1, '#c8cac4']], fl) +
    checks('gc', '#c0303a', '#f4ece0', '#7a1418', 9) +
    hGrad('gsh', [[0, '#000', 0], [1, '#1a0a0a', 0.4]], fl);
  let b = '';
  // kurta shoulders
  b += `<path d="M10 172Q14 132 40 124Q56 119 66 112L102 112Q112 119 128 124Q152 132 156 172Z" fill="url(#kt)" stroke="#9aa0a6" stroke-width="1"/>`;
  b += `<path d="M40 140Q46 150 46 172M128 140Q124 150 124 172" stroke="#b4b8bc" stroke-width="1.2" fill="none"/>`;
  b += `<path d="M84 124L84 172" stroke="#b8bcc0" stroke-width="1.2"/><circle cx="85.2" cy="134" r="1.6" fill="#d8c88a"/><circle cx="85.2" cy="146" r="1.6" fill="#d8c88a"/><circle cx="85.2" cy="158" r="1.6" fill="#d8c88a"/>`;
  // checked gamchha over the shoulder
  b += `<path d="M18 172Q18 134 42 124Q56 117 68 116L76 122Q58 130 52 172Z" fill="url(#gc)" stroke="#6a1418" stroke-width="1"/>`;
  b += `<path d="M18 172Q18 134 42 124Q56 117 68 116L76 122Q58 130 52 172Z" fill="url(#gsh)"/>`;
  b += `<path d="M30 132Q44 124 62 120" stroke="#fff" stroke-width="1" fill="none" opacity="0.3"/>`;
  // neck
  b += `<path d="M68 96L98 96L100 120Q84 126 68 120Z" fill="#8a5636"/>`;
  // ear, grey hair at the temple
  b += `<ellipse cx="57" cy="76" rx="5" ry="8.4" fill="${C.oldSkin}"/><path d="M57.4 71Q55 76 57.6 81" stroke="#7a4a2e" stroke-width="1" fill="none"/>`;
  b += `<path d="M53 55C50 64 51 72 54 78L58 74C57.4 66 58 60 61 55Z" fill="#dcd8d0"/>`;
  // face
  b += `<path d="M59 56C57 74 61 90 76 98C84 102 95 100 100 93C106 84 108.6 73 108 62C107 48 98 38 84 37.6C69 37.4 60 44 59 56Z" fill="url(#fs)" stroke="#6a3e24" stroke-width="0.8"/>`;
  // beard
  b += `<path d="M57 76C56.6 96 64 116 80 128C86 132 95 128 101 118C108 106 110 92 108.4 77C105 87 99 91.4 93 91.4C87.6 90 83 90 77 91.6C69 92 62 86 58.6 77Z" fill="url(#bd)" stroke="#a8a49c" stroke-width="0.8"/>`;
  const r = rng(411);
  let st = '';
  for (let i = 0; i < 26; i++) {
    const x = 62 + r() * 42, y = 96 + r() * 22;
    if ((x - 84) * (x - 84) / 500 + (y - 104) * (y - 104) / 400 > 1.2) continue;
    st += `M${f(x)} ${f(y)}q${f((x - 84) * 0.08)} ${f(4 + r() * 3)} ${f((x - 84) * 0.12)} ${f(7 + r() * 4)}`;
  }
  b += `<path d="${st}" stroke="#b8b4ac" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  // moustache & mouth
  b += `<path d="M76 92Q84 87.6 90 89Q96 87.6 103 92Q96 96.4 89.6 94.4Q82 96.4 76 92Z" fill="#f2f0ea" stroke="#b0aca4" stroke-width="0.6"/>`;
  b += `<path d="M83 98Q89.6 101 96 97.6" stroke="#7a4a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  // skull cap (crocheted tupi)
  b += `<path d="M55 57C53 40 66 29 84 29C102 29 113 39 111 55C96 48 70 48.6 55 57Z" fill="url(#cap)" stroke="#9a9c98" stroke-width="0.8"/>`;
  b += `<path d="M55 57C70 48.6 96 48 111 55" stroke="#c4c6c0" stroke-width="2.6" fill="none"/><path d="M60 50C62 40 72 33 82 32" stroke="#fff" stroke-width="1.4" fill="none" opacity="0.8"/>`;
  b += scatter(1, 412, () => {
    let d = '';
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
      const x = 62 + i * 5.6 + (row % 2) * 2.8, y = 36 + row * 4;
      if ((x - 84) * (x - 84) / 700 + (y - 44) * (y - 44) / 160 < 1) d += `M${f(x - 0.8)} ${f(y)}a0.8 0.8 0 1 0 1.6 0a0.8 0.8 0 1 0 -1.6 0`;
    }
    return `<path d="${d}" fill="none" stroke="#a8aaa4" stroke-width="0.5" opacity="0.7"/>`;
  });
  // brows (white, bushy), kind creased eyes
  b += `<path d="M65 63Q72 56 82 59.6Q74 59.4 66 64.4Z" fill="#f6f4ee" stroke="#c8c4bc" stroke-width="0.5"/><path d="M92.6 59.4Q99 56.4 105 60.6Q98.6 58.8 93 61Z" fill="#f6f4ee" stroke="#c8c4bc" stroke-width="0.5"/>`;
  b += eye(74.6, 70.6, 12, 4.2, 2.7, 1.2, '#3a2418', 1.3) + eye(98.4, 70, 9, 3.6, 2.3, 1.4, '#3a2418', 1.2);
  b += `<path d="M68.4 74.6Q74.6 77.6 81 74.6M93.6 74Q98.4 76.4 103 73.6M64 70.6l-3 -1.4M64.4 73l-3 0.4M106 68.6l2 -1.2" stroke="#7a4a2e" stroke-width="0.8" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  b += `<path d="M73 52.6Q84 50.4 96 52.4" stroke="#8a5636" stroke-width="0.7" fill="none" opacity="0.6"/>`;
  // nose
  b += `<path d="M90 68Q89.4 79 86 85.4" stroke="#7a4a2e" stroke-width="1.1" fill="none" opacity="0.6"/>`;
  b += `<path d="M84.4 86.4Q88 90 92 88Q95 89.8 97 86.4" stroke="#6a3a22" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="91" cy="83" rx="2.2" ry="1.4" fill="#e2aa80" opacity="0.6"/>`;
  b += `<ellipse cx="70" cy="81" rx="6" ry="3.6" fill="#d87a5a" opacity="0.2"/>`;
  return portrait(b, defs, fl, ['#e8dcb4', '#b8a060', '#6a5a2e']);
}

function portraitPishima() {
  const fl = true;
  const defs =
    skinGrad('fs', '#e6b48a', C.skin, '#9a6440', fl) +
    lin('ph', [[0, '#3e2e26'], [1, '#100a08']]) +
    dGrad('pw', [[0, '#fffdf6'], [0.6, '#efe6d2'], [1, '#bfb298']], fl) +
    hGrad('pbl', [[0, '#b83a3a'], [1, '#5e1618']], fl) +
    hGrad('pnk', [[0, '#d8a47a'], [1, '#94603c']], fl) +
    rad('br', [[0, '#fff0a0'], [0.6, P.brass], [1, '#7a5a1a']], { cx: 0.35, cy: 0.3, r: 0.8 });
  let b = '';
  b += `<circle cx="47" cy="96" r="16" fill="url(#ph)"/><path d="M36 90Q46 82 58 88" stroke="#8a8078" stroke-width="1" fill="none"/>`;
  b += `<ellipse cx="80" cy="68" rx="35" ry="38" fill="url(#ph)"/>`;
  // neck with a fine gold chain
  b += `<path d="M66 94L98 94L102 124Q84 132 62 124Z" fill="url(#pnk)"/><path d="M66 100Q82 112 100 102L100 108Q82 118 66 106Z" fill="#7a4a2c" opacity="0.35"/>`;
  b += `<path d="M68 118Q84 128 100 118" stroke="${P.gold}" stroke-width="1.4" fill="none"/>`;
  // red blouse on the far shoulder
  b += `<path d="M12 172Q14 132 40 124Q56 119 64 116Q84 130 104 116Q116 120 130 124Q152 132 154 172Z" fill="url(#pbl)" stroke="#4e1214" stroke-width="1"/>`;
  // white saree pallu with lal-paar over the near shoulder
  b += `<path d="M10 172Q12 134 36 125Q52 119 64 116Q94 136 120 172Z" fill="url(#pw)" stroke="#a89c84" stroke-width="1"/>`;
  b += `<path d="M28 136Q44 128 62 126M24 150Q44 138 74 138" stroke="#c8bca2" stroke-width="1.2" fill="none" opacity="0.7"/>`;
  b += `<path d="M64 116Q94 136 120 172" stroke="${C.border}" stroke-width="9" fill="none"/><path d="M60.6 120Q89 139.6 113 172" stroke="${C.borderDark}" stroke-width="1" fill="none"/>`;
  // key bunch hanging at the shoulder
  b += `<circle cx="48" cy="128" r="4" fill="none" stroke="url(#br)" stroke-width="1.8"/>`;
  const key = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="2.4" fill="none" stroke="url(#br)" stroke-width="1.4"/><path d="M0 2.4L0 15M0 11h3M0 13.6h2.4" stroke="url(#br)" stroke-width="1.6"/></g>`;
  b += key(43, 134, 18) + key(48, 135, 0) + key(53, 134, -16);
  // ear, face
  b += `<ellipse cx="54" cy="78" rx="5" ry="8" fill="${C.skin}"/><circle cx="54" cy="86.4" r="2" fill="${P.gold}"/>`;
  b += `<path d="M56 62C54 82 62 98 80 104C94 107 104 98 107.6 86C110.4 74 109 58 101 48C94 40 72 40 62 47C57.6 51 56 56 56 62Z" fill="url(#fs)" stroke="#8a5434" stroke-width="0.8"/>`;
  b += `<path d="M76 104.6Q88 109 100 101" stroke="#9a6440" stroke-width="1" fill="none" opacity="0.5"/>`;
  // hair with sindoor in the parting and a few grey strands
  b += `<path d="M50 88C42 58 56 30 84 30C106 30 116 46 110 70C108 58 102 50 93 47C82 48.6 68 52 61 64C58.6 69 57.6 76 58.4 84Z" fill="url(#ph)"/>`;
  b += `<path d="M62 50Q72 38 88 35M98 38Q106 44 108 56" stroke="#8a8078" stroke-width="1" fill="none" opacity="0.8"/>`;
  b += `<path d="M92.8 46.4Q91.6 40 91 35" stroke="${C.border}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  // brows, smiling eyes
  b += `<path d="M65 64Q72 59 81 61.4Q72.4 61 65.6 65.2Z" fill="${C.hair}"/><path d="M93 61.4Q99 59.4 104 62.6Q98.6 61.4 93.2 62.6Z" fill="${C.hair}"/>`;
  b += eye(74, 72, 12, 4.4, 2.8, 1.2) + eye(98, 71.6, 9, 3.8, 2.4, 1.4);
  b += `<path d="M67.6 76.4Q74 79.6 80.6 76.2M92.6 75.6Q97.6 78 102.6 75.2" stroke="#9a6440" stroke-width="0.8" fill="none" opacity="0.7"/>`;
  // nose, smile
  b += `<path d="M89.6 72Q89 80 86.4 85.4" stroke="#a06a44" stroke-width="1" fill="none" opacity="0.5"/>`;
  b += `<path d="M84 87Q87.4 90 91 88.4Q94 90 96 87" stroke="#80482c" stroke-width="1.3" fill="none" stroke-linecap="round"/><ellipse cx="90.6" cy="84" rx="2.2" ry="1.4" fill="#f0c29a" opacity="0.7"/>`;
  b += `<path d="M78.4 94.2Q84 92.4 88.6 93.4Q93 92.4 99.4 93.8Q93 95.6 78.4 94.2Z" fill="${C.lips}"/>`;
  b += `<path d="M79.4 94.6Q89 102 98.6 94.2Q89 96.4 79.4 94.6Z" fill="#c45c56"/><path d="M77.4 93.4Q88.6 98 100.6 92.8" stroke="#7a2a28" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M75.8 92.4Q77.4 91.6 78.4 93.6M99.8 91.6Q101.4 91.4 102 93.4" stroke="#8a4a32" stroke-width="0.9" fill="none"/><ellipse cx="89" cy="98.4" rx="2.6" ry="0.8" fill="#f2a6a0" opacity="0.6"/>`;
  b += `<ellipse cx="69" cy="85" rx="8" ry="5" fill="${C.blush}" opacity="0.3"/><ellipse cx="102" cy="84" rx="4" ry="3.4" fill="${C.blush}" opacity="0.25"/>`;
  // big red teep
  b += `<circle cx="91.6" cy="56" r="3.2" fill="${C.border}"/><circle cx="90.8" cy="55.2" r="0.9" fill="#ff9a8a"/>`;
  return portrait(b, defs, fl, ['#f6dcb4', '#d89a68', '#94523a']);
}

export default {
  chr_nila: { w: 56, h: 100, draw: nila },
  chr_karim: { w: 56, h: 100, draw: karim },
  chr_pishima: { w: 56, h: 96, draw: pishima },
  portrait_nila: { w: 160, h: 160, draw: portraitNila },
  portrait_karim: { w: 160, h: 160, draw: portraitKarim },
  portrait_pishima: { w: 160, h: 160, draw: portraitPishima },
};
