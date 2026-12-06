// =============================================================
// systems/expeditions.js — which chapters and events are open.
//
// Main chapters unlock one after another. Weekly unlocking is
// built in but switched OFF in config/settings.js.
//
// Festival events (`type: 'event'`) sit beside the story:
//   requires: 'ch01'           chapter that must be finished first
//   event: { start: '2026-11-19', end: '2026-12-02', enforceDates: false }
// With enforceDates on, the event is only open between the dates.
// =============================================================

import { CHAPTERS } from '../chapters/index.js';
import { SETTINGS } from '../config/settings.js';
import { state } from '../core/state.js';

const mainChapters = () => CHAPTERS.filter((c) => c.type !== 'event');

/** Date main chapter #index (0-based) unlocks when weekly mode is on. */
export function unlockDate(index) {
  const w = SETTINGS.weeklyExpeditions;
  const start = new Date(w.startDate + 'T00:00:00');
  return new Date(start.getTime() + index * w.intervalDays * 86400000);
}

/**
 * { status: 'complete'|'active'|'available'|'locked'|'coming_soon'|'scheduled'|'ended', reason, date }
 */
export function chapterStatus(ch) {
  const cs = state.chapters[ch.id];
  if (cs?.status === 'complete') return { status: 'complete' };
  if (ch.comingSoon) return { status: 'coming_soon', reason: 'Coming soon' };

  if (ch.type === 'event') {
    const req = ch.requires && CHAPTERS.find((c) => c.id === ch.requires);
    if (req && state.chapters[req.id]?.status !== 'complete') return { status: 'locked', reason: `Finish "${req.title}" first` };
    const ev = ch.event;
    if (ev?.enforceDates) {
      const now = Date.now();
      const start = new Date(ev.start + 'T00:00:00').getTime();
      const end = new Date(ev.end + 'T23:59:59').getTime();
      if (now < start) return { status: 'scheduled', reason: `Opens ${new Date(start).toLocaleDateString()}`, date: new Date(start) };
      if (now > end) return { status: 'ended', reason: 'This festival has ended' };
    }
    return { status: cs ? 'active' : 'available' };
  }

  const list = mainChapters();
  const index = list.indexOf(ch);
  const prev = list[index - 1];
  if (prev && state.chapters[prev.id]?.status !== 'complete') {
    return { status: 'locked', reason: `Finish "${prev.title}" first` };
  }
  if (SETTINGS.weeklyExpeditions.enabled) {
    const d = unlockDate(index);
    if (Date.now() < d.getTime()) return { status: 'scheduled', reason: `Arrives ${d.toLocaleDateString()}`, date: d };
  }
  return { status: cs ? 'active' : 'available' };
}

export function canPlay(ch) {
  return ['active', 'available', 'complete'].includes(chapterStatus(ch).status);
}
