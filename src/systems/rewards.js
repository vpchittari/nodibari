// =============================================================
// systems/rewards.js — give the player rewards in one call.
//
//   grant({ coins: 50, xp: 20, items: { bamboo: 2 } }, { at: worldPoint })
//   grant([{ item: 'wood', qty: 2 }])
//
// Emits 'rewards:granted' so the UI can animate icons flying to
// the HUD.
// =============================================================

import { events } from '../core/events.js';
import * as inventory from './inventory.js';
import * as energy from './energy.js';
import * as progression from './progression.js';
import { BALANCE } from '../config/balance.js';

/** Normalise any reward format into [{ item, qty }]. */
export function toList(rewards) {
  if (!rewards) return [];
  if (Array.isArray(rewards)) return rewards.filter((r) => r.qty > 0);
  const list = [];
  for (const k of ['coins', 'pearls', 'xp', 'energy']) {
    if (rewards[k]) list.push({ item: k, qty: rewards[k] });
  }
  for (const [item, qty] of Object.entries(rewards.items ?? {})) list.push({ item, qty });
  for (const [type, qty] of Object.entries(rewards.decor ?? {})) list.push({ item: `decor:${type}`, qty });
  return list;
}

/**
 * @param rewards  object or list (see toList)
 * @param opts.at  { x, y } screen point the icons fly from (optional)
 * @param opts.silent  don't animate
 */
export function grant(rewards, opts = {}) {
  const list = toList(rewards);
  for (const { item, qty } of list) {
    if (item === 'xp') progression.addXp(qty);
    else if (item === 'energy') energy.add(qty);
    else inventory.add(item, qty);
  }
  if (list.length && !opts.silent) events.emit('rewards:granted', { list, at: opts.at });
  return list;
}

// Level-up: reward + optional energy refill.
events.on('level:up', ({ reward }) => {
  if (BALANCE.energy.levelUpRefill) energy.refill();
  grant(reward, { silent: true });
});
