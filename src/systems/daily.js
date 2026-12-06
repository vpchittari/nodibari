// =============================================================
// systems/daily.js — once-a-day bonus (energy + coins).
// =============================================================

import { state, saveSoon } from '../core/state.js';
import { dayKey } from '../core/time.js';
import { BALANCE } from '../config/balance.js';
import { grant } from './rewards.js';

export function dailyAvailable() {
  return state.daily.lastClaim !== dayKey();
}

export function claimDaily() {
  if (!dailyAvailable()) return null;
  state.daily.lastClaim = dayKey();
  saveSoon();
  return grant({ energy: BALANCE.daily.energy, coins: BALANCE.daily.coins });
}
