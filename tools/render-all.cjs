// Batch-render every sprite in tools/kenney-sprites.js to assets/kenney/
// and rewrite src/assets/manifest-kenney.js.
// Needs Node.js + Playwright (npm i -D playwright; npx playwright install chromium)
// and the game server running on port 8123. Usage:
//   node tools/render-all.cjs              render everything
//   node tools/render-all.cjs kn_a,kn_b    render only these keys
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const only = process.argv[2] ? process.argv[2].split(',') : null;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text()); });
  await p.goto('http://localhost:8123/tools/render-3d.html');
  await p.waitForFunction(() => window.ready3d);
  const keys = await p.evaluate(() => Object.keys(window.KENNEY_SPRITES));
  const manifestPath = `${ROOT}/src/assets/manifest-kenney.js`;
  let entries = {};
  if (fs.existsSync(path.join(__dirname, 'kenney-sizes.json'))) entries = JSON.parse(fs.readFileSync(path.join(__dirname, 'kenney-sizes.json')));
  for (const k of keys) {
    if (only && !only.includes(k)) continue;
    const r = await p.evaluate(async (k) => {
      try {
        const r = await window.renderSprite(window.KENNEY_SPRITES[k]);
        return { data: r.canvas.toDataURL('image/png'), w: r.w, h: r.h, units: r.sizeUnits };
      } catch (e) { return { err: e.message }; }
    }, k);
    if (r.err) { console.log('FAIL', k, r.err); continue; }
    fs.writeFileSync(`${ROOT}/assets/kenney/${k}.png`, Buffer.from(r.data.split(',')[1], 'base64'));
    entries[k] = { w: r.w, h: r.h };
    console.log(k, r.w, 'x', r.h, JSON.stringify(r.units));
  }
  fs.writeFileSync(path.join(__dirname, 'kenney-sizes.json'), JSON.stringify(entries, null, 1));
  const lines = Object.entries(entries).sort().map(([k, v]) => `  ${k}: { path: 'assets/kenney/${k}.png', w: ${v.w}, h: ${v.h} },`);
  fs.writeFileSync(manifestPath, `// =============================================================
// assets/manifest-kenney.js — sprites rendered from Kenney 3D
// models by tools/render-3d.html (specs: tools/kenney-sprites.js).
// Generated file: re-render to change. Kenney assets are CC0.
// =============================================================

export const KENNEY_OVERRIDES = {
${lines.join('\n')}
};
`);
  await b.close();
})();
