// =============================================================
// systems/loot.js — rolls loot tables (data/lootTables.js).
// Returns a list like [{ item: 'wood', qty: 2 }, ...].
// =============================================================

import { LOOT, COLLECTION_DROP_CHANCE } from '../data/lootTables.js';
import { COLLECTIONS } from '../data/collections.js';
import { rand } from '../core/rng.js';
import { count } from './inventory.js';

const qtyOf = (q) => (Array.isArray(q) ? rand.int(q[0], q[1]) : q ?? 1);

/**
 * @param tableId  key in LOOT (or an inline table)
 * @param ctx      { collections: ['mughal_coins', ...] } — sets that can drop here
 */
export function roll(tableId, ctx = {}) {
  const table = typeof tableId === 'string' ? LOOT[tableId] : tableId;
  const out = [];
  if (!table) return out;

  if (Array.isArray(table)) {
    // chance table
    for (const e of table) {
      if (rand.chance(e.chance ?? 1)) pushDrop(out, e, ctx);
    }
  } else {
    // pick table
    for (let i = 0; i < (table.rolls ?? 1); i++) {
      pushDrop(out, rand.weighted(table.entries), ctx);
    }
  }
  return merge(out);
}

/** Extra roll for a collection piece after clearing clutter. */
export function rollCollectionDrop(ctx = {}) {
  if (!ctx.collections?.length || !rand.chance(COLLECTION_DROP_CHANCE)) return [];
  const piece = pickCollectionPiece(ctx.collections);
  return piece ? [{ item: piece, qty: 1 }] : [];
}

function pushDrop(out, e, ctx) {
  if (e.item === 'collection') {
    const piece = pickCollectionPiece(ctx.collections ?? []);
    if (piece) out.push({ item: piece, qty: 1 });
    else out.push({ item: 'coins', qty: rand.int(10, 20) });
    return;
  }
  out.push({ item: e.item, qty: qtyOf(e.qty) });
}

/** Prefer pieces the player doesn't own yet (so sets complete). */
export function pickCollectionPiece(collectionIds) {
  const all = collectionIds.flatMap((c) => COLLECTIONS[c]?.pieces ?? []);
  if (!all.length) return null;
  const missing = all.filter((p) => count(p) === 0);
  const pool = missing.length && rand.chance(0.75) ? missing : all;
  return rand.pick(pool);
}

function merge(list) {
  const m = new Map();
  for (const { item, qty } of list) m.set(item, (m.get(item) ?? 0) + qty);
  return [...m].map(([item, qty]) => ({ item, qty }));
}
