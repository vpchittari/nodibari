// =============================================================
// systems/inventory.js — items, coins and pearls.
// =============================================================

import { state, saveSoon } from '../core/state.js';
import { events } from '../core/events.js';
import { ITEMS } from '../data/items.js';

export function count(id) {
  if (id === 'coins') return state.wallet.coins;
  if (id === 'pearls') return state.wallet.pearls;
  return state.inventory[id] ?? 0;
}

export function has(id, qty = 1) {
  return count(id) >= qty;
}

/** True if every { id: qty } in `cost` is affordable. */
export function canAfford(cost = {}) {
  return Object.entries(cost).every(([id, q]) => has(id, q));
}

export function add(id, qty = 1) {
  if (qty <= 0) return;
  if (id.startsWith('decor:')) {
    const type = id.slice(6);
    state.home.decorStore = state.home.decorStore ?? {};
    state.home.decorStore[type] = (state.home.decorStore[type] ?? 0) + qty;
    events.emit('item:gained', { item: id, qty });
    saveSoon();
    return;
  }
  if (id === 'coins' || id === 'pearls') {
    state.wallet[id] += qty;
    events.emit('wallet:changed', { id, qty });
  } else {
    state.inventory[id] = (state.inventory[id] ?? 0) + qty;
    events.emit('inventory:changed', { id, qty });
  }
  events.emit('item:gained', { item: id, qty });
  saveSoon();
}

export function remove(id, qty = 1) {
  if (!has(id, qty)) return false;
  if (id === 'coins' || id === 'pearls') {
    state.wallet[id] -= qty;
    events.emit('wallet:changed', { id, qty: -qty });
  } else {
    state.inventory[id] -= qty;
    if (state.inventory[id] <= 0) delete state.inventory[id];
    events.emit('inventory:changed', { id, qty: -qty });
  }
  events.emit('item:spent', { item: id, qty });
  saveSoon();
  return true;
}

/** Pay a whole cost object. Returns false (and pays nothing) if unaffordable. */
export function pay(cost = {}) {
  if (!canAfford(cost)) return false;
  for (const [id, q] of Object.entries(cost)) remove(id, q);
  return true;
}

/** List of { id, qty, def } in a category ('food', 'material', ...). */
export function listByCategory(category) {
  return Object.entries(state.inventory)
    .filter(([id, q]) => q > 0 && ITEMS[id]?.category === category)
    .map(([id, qty]) => ({ id, qty, def: ITEMS[id] }));
}
