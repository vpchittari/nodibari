// =============================================================
// core/audio.js — tiny synthesized sound effects (no files).
// Replace with real sound files later if you like:
//   play('coin') is called by the game; change what it does here.
// =============================================================

import { state } from './state.js';

let ctx = null;
function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', vol = 0.12, slide = 0, delay = 0 } = {}) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

const SOUNDS = {
  tap: () => tone(660, 0.06, { type: 'triangle', vol: 0.06 }),
  clear: () => { tone(300, 0.12, { type: 'triangle', slide: -120 }); tone(520, 0.1, { delay: 0.05, vol: 0.05 }); },
  coin: () => { tone(988, 0.08, { type: 'square', vol: 0.04 }); tone(1319, 0.12, { type: 'square', vol: 0.04, delay: 0.07 }); },
  item: () => { tone(784, 0.1, { vol: 0.08 }); tone(1047, 0.14, { vol: 0.08, delay: 0.08 }); },
  error: () => tone(180, 0.18, { type: 'sawtooth', vol: 0.05 }),
  open: () => { tone(392, 0.1); tone(523, 0.1, { delay: 0.08 }); tone(659, 0.18, { delay: 0.16 }); },
  success: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { delay: i * 0.1, vol: 0.09 })); },
  page: () => tone(1200, 0.08, { type: 'triangle', vol: 0.03, slide: -600 }),
};

export function play(name) {
  if (!state.settings?.sound) return;
  try { SOUNDS[name]?.(); } catch { /* audio not available */ }
}
