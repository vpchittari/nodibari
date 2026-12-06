// =============================================================
// generator/budget.js — step 3: energy budgeting.
// Adds up the energy needed to clear each zone and scales object
// costs down if a zone would need more than its budget. This is
// what stops a mission from needing 1000 energy.
// =============================================================

import { BALANCE } from '../config/balance.js';
import { OBJECTS } from '../data/objects.js';

export function zoneCost(map, zoneId) {
  return map.objects
    .filter((o) => o.zone === zoneId && o.cost && !o.scenery)
    .reduce((s, o) => s + o.cost * (o.taps ?? OBJECTS[o.type]?.taps ?? 1), 0);
}

/** Target energy for a zone (budget multiplier from the brief, default 1). */
export function zoneTarget(zoneDef) {
  return Math.round(BALANCE.energy.baseMax * BALANCE.generator.zoneBudgetFactor * (zoneDef.budget ?? 1));
}

export function applyBudget(map, zoneDef) {
  const target = zoneTarget(zoneDef);
  let total = zoneCost(map, zoneDef.id);
  if (total > target) {
    const k = target / total;
    for (const o of map.objects) {
      if (o.zone !== zoneDef.id || !o.cost || o.scenery || o.special || o.type === 'door') continue;
      o.cost = Math.max(BALANCE.generator.minCost, Math.round(o.cost * k));
    }
    total = zoneCost(map, zoneDef.id);
  }
  map.meta.budgets.push({ zone: zoneDef.id, energy: total, target });
}
