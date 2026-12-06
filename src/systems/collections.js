// =============================================================
// systems/collections.js — treasure sets (data/collections.js).
// =============================================================

import { COLLECTIONS } from '../data/collections.js';
import { state, saveSoon } from '../core/state.js';
import { count } from './inventory.js';
import { grant } from './rewards.js';
import { toast } from '../ui/toast.js';
import { events } from '../core/events.js';

export function progress(id) {
  const c = COLLECTIONS[id];
  const owned = c.pieces.filter((p) => count(p) > 0).length;
  return { owned, total: c.pieces.length, complete: owned === c.pieces.length, claimed: !!state.collectionsClaimed[id] };
}

export function checkCompleted(item) {
  for (const [id, c] of Object.entries(COLLECTIONS)) {
    if (!c.pieces.includes(item)) continue;
    const p = progress(id);
    if (p.complete && !p.claimed) toast(`Collection complete: ${c.name}! Claim it in your bag.`, { icon: c.pieces[0], ms: 3500 });
    else if (count(item) === 1) toast(`New collectible! ${c.name} ${p.owned}/${p.total}`, { icon: item });
  }
}

/** Claim the reward (pieces are kept). */
export function claim(id) {
  const p = progress(id);
  if (!p.complete || p.claimed) return false;
  state.collectionsClaimed[id] = true;
  grant(COLLECTIONS[id].reward);
  saveSoon();
  events.emit('collection:claimed', { collection: id });
  return true;
}
