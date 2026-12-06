// =============================================================
// config/settings.js — feature switches and technical settings.
// =============================================================

export const SETTINGS = {
  gameTitle: 'Monsoon Trails',
  saveKey: 'monsoon-trails-save-v1',

  // Weekly expeditions: when enabled, chapter N unlocks on
  // startDate + (N-1) * intervalDays (and after the previous chapter).
  // Left OFF for now — chapters unlock as soon as the previous one is done.
  weeklyExpeditions: {
    enabled: false,
    startDate: '2026-12-07',
    intervalDays: 7,
  },

  // Rendering
  artResolution: 2,      // SVG art is rasterised at this multiple (2 = retina)
  minZoom: 0.45,
  maxZoom: 1.6,
  walkMsPerCell: 170,    // avatar walking speed

  // Developer helpers (also toggled with ?debug=1 in the URL)
  debug: false,
  sound: true,
};

const params = new URLSearchParams(location.search);
if (params.get('debug') === '1') SETTINGS.debug = true;
