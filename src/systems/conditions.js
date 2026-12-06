// =============================================================
// systems/conditions.js — check simple conditions written in data.
//
//   { missionActive: 'm1' }       mission m1 is in progress
//   { missionDone: 'm2' }         mission m2 finished
//   { flag: 'loom_tidy' }         story flag is set
//   { notFlag: 'loom_tidy' }      story flag is NOT set
//   { hasItem: { silk_cord: 1 } } player has items
//   { level: 3 }                  player level >= 3
// Several keys = all must be true. Missions refer to the current
// track (chapter) unless written 'track:mission' e.g. 'home:h2'.
// =============================================================

import { state } from '../core/state.js';
import * as missions from './missions.js';
import { has } from './inventory.js';

export function check(cond, track) {
  if (!cond) return true;
  const ref = (m) => (m.includes(':') ? m.split(':') : [track, m]);
  if (cond.missionActive && !missions.isActive(...ref(cond.missionActive))) return false;
  if (cond.missionDone && !missions.isDone(...ref(cond.missionDone))) return false;
  if (cond.flag && !state.flags[cond.flag]) return false;
  if (cond.notFlag && state.flags[cond.notFlag]) return false;
  if (cond.level && state.player.level < cond.level) return false;
  if (cond.hasItem && !Object.entries(cond.hasItem).every(([i, q]) => has(i, q))) return false;
  return true;
}

/** First entry in a list whose `when` passes. */
export function firstMatch(list, track) {
  return (list ?? []).find((e) => check(e.when, track));
}
