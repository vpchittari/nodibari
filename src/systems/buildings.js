// =============================================================
// systems/buildings.js — restoring/upgrading home buildings,
// timed production (bamboo, tea, milk) and the kitchen.
// =============================================================

import { state, saveSoon } from '../core/state.js';
import { events } from '../core/events.js';
import { BUILDINGS } from '../data/buildings.js';
import { RECIPES } from '../data/recipes.js';
import { BALANCE } from '../config/balance.js';
import * as inventory from './inventory.js';
import { grant } from './rewards.js';

const bs = (id) => state.home.buildings[id] ?? (state.home.buildings[id] = { level: 0 });
const ms = (seconds) => (seconds * 1000) / BALANCE.timeScale;

export function level(id) {
  const def = BUILDINGS[id];
  if (def?.restoredByFlag) return state.flags[def.restoredByFlag] ? 1 : 0;
  return state.home.buildings[id]?.level ?? 0;
}

export const isRestored = (id) => level(id) > 0;
export const maxLevel = (id) => BUILDINGS[id].levels.length;
export const levelDef = (id) => BUILDINGS[id].levels[level(id) - 1] ?? null;
export const nextLevelDef = (id) => BUILDINGS[id].levels[level(id)] ?? null;

export function spriteFor(id) {
  const def = BUILDINGS[id];
  if (def.feature === 'project') return def.stageSprites[Math.min(projectStage(id), def.stageSprites.length - 1)];
  const l = level(id);
  if (l === 0) return def.ruinSprite;
  return def.sprites[Math.min(l, def.sprites.length) - 1];
}

/** Why can't we restore/upgrade? null = we can. */
export function blockReason(id) {
  const def = BUILDINGS[id];
  const next = nextLevelDef(id);
  if (!next) return 'Fully upgraded';
  if (def.restoredByFlag) return 'Restored by finishing Chapter 1';
  const needLevel = next.unlockLevel ?? def.unlockLevel ?? 1;
  if (state.player.level < needLevel) return `Reach level ${needLevel}`;
  if (!inventory.canAfford(next.cost)) return 'Not enough materials';
  return null;
}

/** Restore (level 0 -> 1) or upgrade. */
export function build(id) {
  if (blockReason(id)) return false;
  const next = nextLevelDef(id);
  inventory.pay(next.cost);
  const b = bs(id);
  const wasRuin = b.level === 0;
  b.level += 1;
  if (next.produce) b.prodStart = Date.now();
  saveSoon();
  grant({ xp: 15 * b.level }, { silent: true });
  events.emit(wasRuin ? 'building:restored' : 'building:upgraded', { building: id, level: b.level });
  return true;
}

// ---------- production ----------

export function production(id) {
  const p = levelDef(id)?.produce;
  if (!p) return null;
  const b = bs(id);
  if (!b.prodStart) b.prodStart = Date.now();
  const elapsed = Date.now() - b.prodStart;
  const batches = Math.min(p.capacity, Math.floor(elapsed / ms(p.seconds)));
  const toNext = batches >= p.capacity ? 0 : (ms(p.seconds) - (elapsed % ms(p.seconds))) / 1000;
  return { ...p, batches, ready: batches * p.qty, toNext, full: batches >= p.capacity };
}

export function collect(id) {
  const pr = production(id);
  if (!pr || pr.batches <= 0) return null;
  const b = bs(id);
  b.prodStart = pr.full ? Date.now() : b.prodStart + pr.batches * ms(pr.seconds);
  saveSoon();
  return grant({ items: { [pr.item]: pr.ready } });
}

// ---------- kitchen ----------

export function cookSlots() {
  return levelDef('kitchen')?.effects?.cookSlots ?? 0;
}

export function cooking() {
  const b = bs('kitchen');
  b.cooks = b.cooks ?? [];
  return b.cooks.map((c) => ({ ...c, left: Math.max(0, (c.endsAt - Date.now()) / 1000) }));
}

export function canCook(recipeId) {
  const r = RECIPES[recipeId];
  if (level('kitchen') < r.kitchenLevel) return `Needs kitchen level ${r.kitchenLevel}`;
  if (cooking().length >= cookSlots()) return 'The stove is busy';
  if (!inventory.canAfford(r.inputs)) return 'Missing ingredients';
  return null;
}

export function cook(recipeId) {
  if (canCook(recipeId)) return false;
  const r = RECIPES[recipeId];
  inventory.pay(r.inputs);
  bs('kitchen').cooks.push({ recipe: recipeId, endsAt: Date.now() + ms(r.seconds) });
  saveSoon();
  return true;
}

/** Collect finished dishes. Returns the reward list. */
export function collectCooked() {
  const b = bs('kitchen');
  const done = (b.cooks ?? []).filter((c) => c.endsAt <= Date.now());
  if (!done.length) return null;
  b.cooks = b.cooks.filter((c) => c.endsAt > Date.now());
  const items = {};
  for (const c of done) {
    const food = RECIPES[c.recipe].food;
    items[food] = (items[food] ?? 0) + 1;
    events.emit('food:cooked', { item: food });
  }
  saveSoon();
  return grant({ items });
}

/** Skip a timer with pearls. */
export function skipCost(secondsLeft) {
  return Math.max(1, Math.ceil(secondsLeft / BALANCE.pearlSkipSeconds));
}

export function skipCooking(index) {
  const b = bs('kitchen');
  const c = b.cooks?.[index];
  if (!c) return false;
  const cost = skipCost((c.endsAt - Date.now()) / 1000);
  if (!inventory.pay({ pearls: cost })) return false;
  c.endsAt = Date.now();
  saveSoon();
  return true;
}

/** Anything ready to collect? (for the "!" bubble over buildings) */
export function hasSomethingReady(id) {
  if (id === 'kitchen') return cooking().some((c) => c.left <= 0);
  const p = isRestored(id) ? production(id) : null;
  return !!p && p.batches > 0;
}

// ---------- staged project buildings (festival stage) ----------
// def: { feature: 'project', stages: [{ needs, rewards, label }], stageSprites: [...],
//        requiresFlag, completeEffects: { maxEnergy } }

export function projectStage(id) {
  return state.home.buildings[id]?.stage ?? 0;
}

export function addProjectStage(id) {
  const def = BUILDINGS[id];
  const i = projectStage(id);
  const st = def.stages[i];
  if (!st || !inventory.pay(st.needs ?? {})) return false;
  bs(id).stage = i + 1;
  saveSoon();
  if (st.rewards) grant(st.rewards);
  events.emit('project:stage', { id, type: id, stage: i + 1, tags: ['home'] });
  if (i + 1 >= def.stages.length) events.emit('project:done', { id, type: id, tags: ['home'] });
  return true;
}

/** Is this building visible at home yet? */
export function isVisible(id) {
  const def = BUILDINGS[id];
  return !def.requiresFlag || !!state.flags[def.requiresFlag];
}
