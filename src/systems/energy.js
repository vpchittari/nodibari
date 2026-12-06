// =============================================================
// systems/energy.js — energy bar, regeneration, eating food.
// All numbers come from config/balance.js.
// =============================================================

import { state, saveSoon } from '../core/state.js';
import { events } from '../core/events.js';
import { BALANCE } from '../config/balance.js';
import { ITEMS } from '../data/items.js';
import { BUILDINGS } from '../data/buildings.js';
import { DECORATIONS } from '../data/decorations.js';
import * as inventory from './inventory.js';

const regenMs = () => BALANCE.energy.regenSeconds * 1000;

/** Max energy = base + building bonuses + decoration charm. */
export function max() {
  let m = BALANCE.energy.baseMax;
  for (const [id, b] of Object.entries(state.home.buildings)) {
    const def = BUILDINGS[id];
    const lvl = def?.levels?.[b.level - 1];
    if (lvl?.effects?.maxEnergy) m += lvl.effects.maxEnergy;
    if (def?.feature === 'project' && (b.stage ?? 0) >= def.stages.length) m += def.completeEffects?.maxEnergy ?? 0;
  }
  m += charm() * BALANCE.energy.charmPerMaxEnergy;
  return m;
}

export function charm() {
  return state.home.decor.reduce((s, d) => s + (DECORATIONS[d.type]?.charm ?? 0), 0);
}

/** Apply regeneration up to now. Call often (the HUD does every second). */
export function tick() {
  const e = state.energy;
  const m = max();
  const t = Date.now();
  if (e.value >= m) { e.lastTick = t; return; }
  const gained = Math.floor((t - e.lastTick) / regenMs());
  if (gained > 0) {
    e.value = Math.min(m, e.value + gained);
    e.lastTick += gained * regenMs();
    if (e.value >= m) e.lastTick = t;
    events.emit('energy:changed', { value: e.value });
    saveSoon();
  }
}

export function current() {
  return state.energy.value;
}

export function secondsToNext() {
  if (state.energy.value >= max()) return 0;
  return Math.max(0, (regenMs() - (Date.now() - state.energy.lastTick)) / 1000);
}

export function secondsToFull() {
  const missing = max() - state.energy.value;
  if (missing <= 0) return 0;
  return secondsToNext() + (missing - 1) * BALANCE.energy.regenSeconds;
}

export function canSpend(n) {
  tick();
  return state.energy.value >= n;
}

export function spend(n) {
  if (!canSpend(n)) return false;
  const wasFull = state.energy.value >= max();
  state.energy.value -= n;
  if (wasFull) state.energy.lastTick = Date.now();
  events.emit('energy:changed', { value: state.energy.value, delta: -n });
  saveSoon();
  return true;
}

/** Add energy. Food and rewards may go above max. */
export function add(n, { capAtMax = false } = {}) {
  tick();
  const m = max();
  state.energy.value = capAtMax ? Math.min(m, state.energy.value + n) : state.energy.value + n;
  events.emit('energy:changed', { value: state.energy.value, delta: n });
  saveSoon();
}

export function refill() {
  if (state.energy.value < max()) {
    state.energy.value = max();
    state.energy.lastTick = Date.now();
    events.emit('energy:changed', { value: state.energy.value });
    saveSoon();
  }
}

/** Eat one food item from the inventory. */
export function eat(foodId) {
  const def = ITEMS[foodId];
  if (!def?.energy || !inventory.remove(foodId, 1)) return false;
  add(def.energy);
  events.emit('food:eaten', { item: foodId, energy: def.energy });
  return true;
}
