// =============================================================
// core/time.js — time helpers.
// =============================================================

export const now = () => Date.now();

/** 75 -> "1:15", 3700 -> "1h 1m" */
export function formatDuration(seconds) {
  seconds = Math.max(0, Math.ceil(seconds));
  if (seconds >= 3600) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  }
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** "2026-11-30" for the local day (used for the daily bonus). */
export function dayKey(t = Date.now()) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
