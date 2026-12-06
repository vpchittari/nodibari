// =============================================================
// systems/progression.js — XP and player level.
// =============================================================

import { state, saveSoon } from '../core/state.js';
import { events } from '../core/events.js';
import { BALANCE } from '../config/balance.js';

export function level() { return state.player.level; }
export function xp() { return state.player.xp; }
export function xpToNext() { return BALANCE.xpToNext(state.player.level); }

/** Add XP; handles (possibly multiple) level ups. */
export function addXp(n) {
  if (n <= 0) return;
  state.player.xp += n;
  events.emit('xp:changed', { qty: n });
  while (state.player.xp >= xpToNext()) {
    state.player.xp -= xpToNext();
    state.player.level += 1;
    events.emit('level:up', { level: state.player.level, reward: BALANCE.levelUpReward(state.player.level) });
  }
  saveSoon();
}
