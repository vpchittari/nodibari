// =============================================================
// systems/interactions.js — what happens when you tap an object.
//
// Each object in data/objects.js (or a chapter's `objects`) has
// `interact: '<type>'`. The handler runs AFTER the avatar has
// walked next to the object. Types:
//
//   clear    clutter: tap (maybe several times) to remove it
//   harvest  a source: each tap gives items (`gives`), `uses` times
//   repair   fix it (energy + `needs` items); then it becomes `afterRepair`
//   project  fill it in stages (`stages: [{ needs, energy, sprite }]`)
//   carry    pick it up (move tool) ... then tap a `dropzone`
//   dropzone where carried things go
//   craft    a crafting station (`recipes`)
//   travel   go to another level of the chapter (`inst.to`)
//   chest | dig | pickup | talk | station | door | building | boat | none
//
// To add a new kind: HANDLERS.myType = async ({ scene, obj }) => { ... }
//
// `scene` (scenes/WorldScene.js) gives: world, view, avatar,
// screenPoint(obj), clearObject(obj), refreshWorld(), collections,
// pickUp(obj), dropCarried(zone), travel(levelId), trackId
// =============================================================

import { events } from '../core/events.js';
import { saveSoon } from '../core/state.js';
import { BALANCE } from '../config/balance.js';
import * as energy from './energy.js';
import * as inventory from './inventory.js';
import * as loot from './loot.js';
import * as missions from './missions.js';
import { grant } from './rewards.js';
import * as story from './story.js';
import { rand } from '../core/rng.js';
import { toast } from '../ui/toast.js';
import { itemName, itemIcon } from '../data/items.js';
import { openEnergy } from '../ui/panels/energyPanel.js';
import { openLootReveal } from '../ui/panels/lootReveal.js';
import { openProject } from '../ui/panels/projectPanel.js';
import { openCraft } from '../ui/panels/craftPanel.js';
import { queue } from '../ui/modal.js';
import { play } from '../core/audio.js';

const FREE = ['talk', 'station', 'building', 'boat', 'pickup', 'none', 'project', 'carry', 'dropzone', 'craft', 'travel'];

/** Energy needed for one tap on this object right now. */
export function tapCost(obj) {
  const t = obj.interact;
  if (FREE.includes(t)) return 0;
  if (t === 'door' && obj.state.o) return 0;
  if (obj.def.payWith) return 0;
  return obj.cost ?? 0;
}

/** Items needed for one tap (pay-with-item objects and repairs). */
export function tapItems(obj) {
  if (obj.def.payWith) return obj.def.payWith;
  if (obj.interact === 'repair') return obj.inst.needs ?? obj.def.needs ?? null;
  return null;
}

const describe = (need) => Object.entries(need).map(([i, q]) => `${q} ${itemName(i)}`).join(', ');

/** Check requirements BEFORE walking. Returns a message if blocked. */
export function blockedReason(obj, scene) {
  const d = obj.def, t = obj.interact;
  if (d.requires && !inventory.has(d.requires.item)) return `Needs ${itemName(d.requires.item)}`;
  if ((t === 'door' && !obj.state.o) || (t !== 'door' && (obj.inst.lock || d.lock))) {
    const why = lockReason(obj, scene);
    if (why) return why;
  }
  const items = tapItems(obj);
  if (items && !inventory.canAfford(items)) return `Needs ${describe(items)}`;
  if (t === 'carry' && scene.carrying) return 'Your hands are full — put that down first';
  if (t === 'dropzone' && !scene.carrying) return obj.inst.hint ?? d.hint ?? 'Carry something here';
  if (t === 'dropzone' && scene.carrying && !dropAccepts(obj, scene.carrying)) return `${scene.carrying.def.name} doesn't go here`;
  return null;
}

function dropAccepts(zone, carried) {
  const want = carried.inst.target ?? carried.def.target;
  return !want || want === zone.id || want === zone.inst.accepts;
}

/** Locks on doors, travel exits etc: { mission, item, consume } */
function lockReason(obj, scene) {
  const lock = obj.inst.lock ?? obj.def.lock;
  if (!lock) return null;
  if (lock.mission && !missions.isDone(scene.trackId, lock.mission)) {
    const m = missions.getMission(scene.trackId, lock.mission);
    return lock.text ?? `Locked — finish "${m?.title ?? lock.mission}" first`;
  }
  if (lock.item && !inventory.has(lock.item)) return `Locked — needs ${itemName(lock.item)}`;
  return null;
}

function spendOrComplain(n) {
  if (n <= 0) return true;
  if (energy.spend(n)) return true;
  play('error');
  openEnergy({ needed: n });
  return false;
}

function payItems(items) {
  if (!items) return true;
  if (inventory.pay(items)) return true;
  toast(`Needs ${describe(items)}`);
  play('error');
  return false;
}

/** Work time grows with energy cost (feels weighty, but quick). */
const workMs = (cost) => Math.min(1400, 380 + cost * 55);
const tagsOf = (obj) => obj.def.tags ?? [];
const emitCleared = (obj, extraTags = []) => events.emit('object:cleared', { id: obj.id, type: obj.type, tags: [...tagsOf(obj), ...extraTags], zone: obj.zone });

export const HANDLERS = {
  // ---- clear clutter (possibly several taps) ----
  async clear({ scene, obj }) {
    const cost = tapCost(obj);
    if (obj.def.payWith) { if (!payItems(obj.def.payWith)) return; }
    else if (!spendOrComplain(cost)) return;
    await scene.avatar.work(workMs(cost || 6), scene.workPoint(obj));
    obj.state.t = (obj.state.t ?? 0) + 1;
    const at = scene.screenPoint(obj);
    const xp = Math.max(1, Math.round((cost || 5) * BALANCE.clearRewards.xpPerEnergy));

    if (obj.state.t < obj.taps) {
      scene.view.shake(obj);
      grant({ xp }, { at });
      saveSoon();
      return;
    }
    const coins = Math.max(1, Math.round((cost || 5) * BALANCE.clearRewards.coinsPerEnergy * rand.range(0.7, 1.3)));
    const drops = [
      ...loot.roll(obj.def.drops, { collections: scene.collections }),
      ...loot.rollCollectionDrop({ collections: scene.collections }),
      ...Object.entries(obj.inst.gives ?? obj.def.gives ?? {}).map(([item, qty]) => ({ item, qty })),
    ];
    if (obj.inst.hides) drops.push({ item: obj.inst.hides.item, qty: obj.inst.hides.qty ?? 1 });
    scene.clearObject(obj);
    grant([{ item: 'xp', qty: xp }, { item: 'coins', qty: coins }, ...drops], { at });
    if (obj.inst.hides) toast(`Found: ${itemName(obj.inst.hides.item)}!`, { icon: itemIcon(obj.inst.hides.item) });
    play('clear');
    emitCleared(obj);
  },

  // ---- harvest a source several times (sheaves, palms, sacks) ----
  async harvest({ scene, obj }) {
    const cost = tapCost(obj);
    if (!spendOrComplain(cost)) return;
    await scene.avatar.work(workMs(cost), scene.workPoint(obj));
    obj.state.t = (obj.state.t ?? 0) + 1;
    const gives = Object.entries(obj.inst.gives ?? obj.def.gives ?? {}).map(([item, qty]) => ({ item, qty }));
    grant([{ item: 'xp', qty: Math.max(1, cost) }, ...gives], { at: scene.screenPoint(obj) });
    play('item');
    events.emit('object:harvested', { id: obj.id, type: obj.type, tags: tagsOf(obj), zone: obj.zone });
    if (obj.state.t >= obj.taps) {
      if (obj.def.keepWhenDone) {
        obj.state.d = 1;
        scene.view.refreshObject(obj);
        obj.sprite?.setAlpha(obj.def.spentSprite ? 1 : 0.75);
        saveSoon();
        scene.refreshMarkers();
      } else {
        scene.clearObject(obj);
      }
      emitCleared(obj);
    } else {
      scene.view.shake(obj);
      saveSoon();
    }
  },

  // ---- repair (fences, bridges, kitchens, signposts, pits) ----
  async repair({ scene, obj }) {
    const needs = obj.inst.needs ?? obj.def.needs;
    if (needs && !inventory.canAfford(needs)) { toast(`Needs ${describe(needs)}`); return; }
    if (!spendOrComplain(tapCost(obj))) return;
    if (needs) inventory.pay(needs);
    await scene.avatar.work(Math.max(700, workMs(tapCost(obj))), scene.workPoint(obj));
    obj.state.r = 1;
    const at = scene.screenPoint(obj);
    grant({ xp: Math.max(3, tapCost(obj)) }, { at });
    play('success');
    const removeAfter = obj.def.repairedSprite === null && !obj.inst.repairedSprite;
    if (removeAfter) scene.clearObject(obj);
    else { scene.view.refreshObject(obj); scene.view.puff(obj); }
    saveSoon();
    scene.refreshWorld({ origin: obj });
    events.emit('object:repaired', { id: obj.id, type: obj.type, tags: tagsOf(obj), zone: obj.zone });
    if (obj.def.repairMessage) toast(obj.def.repairMessage);
  },

  // ---- staged project (feast table, nest, giant pumpkins) ----
  async project({ scene, obj }) {
    const stages = obj.inst.stages ?? obj.def.stages ?? [];
    await queue(() => openProject({
      title: obj.inst.name ?? obj.def.name,
      desc: obj.def.desc,
      stages,
      getStage: () => obj.state.s ?? 0,
      icon: scene.view.spriteKeyFor(obj),
      onAdd: (i) => {
        const st = stages[i];
        if (st.energy && !energy.spend(st.energy)) { openEnergy({ needed: st.energy }); return false; }
        if (!inventory.pay(st.needs ?? {})) return false;
        obj.state.s = i + 1;
        saveSoon();
        scene.view.refreshObject(obj);
        scene.view.puff(obj);
        if (st.rewards) grant(st.rewards, { at: scene.screenPoint(obj) });
        events.emit('project:stage', { id: obj.id, type: obj.type, stage: i + 1, tags: tagsOf(obj) });
        if (i + 1 >= stages.length) {
          play('success');
          events.emit('project:done', { id: obj.id, type: obj.type, tags: tagsOf(obj), zone: obj.zone });
          scene.refreshWorld();
        }
        return true;
      },
    }));
    scene.refreshMarkers();
  },

  // ---- move tool: pick up / put down ----
  async carry({ scene, obj }) {
    await scene.avatar.work(300, scene.workPoint(obj));
    scene.pickUp(obj);
  },
  async dropzone({ scene, obj }) {
    await scene.dropCarried(obj);
  },

  // ---- crafting station ----
  async craft({ scene, obj }) {
    await queue(() => openCraft({
      title: obj.inst.name ?? obj.def.craftName ?? obj.def.name,
      icon: scene.view.spriteKeyFor(obj),
      recipes: obj.inst.recipes ?? obj.def.recipes ?? [],
      state: obj.state,
      onChange: () => saveSoon(),
    }));
  },

  // ---- travel to another level of the chapter ----
  async travel({ scene, obj }) {
    const why = lockReason(obj, scene);
    if (why) { toast(why, { icon: 'ui_lock' }); return; }
    scene.travel(obj.inst.to);
  },

  // ---- treasure chests: loot box reveal ----
  async chest({ scene, obj }) {
    const req = obj.def.requires;
    if (!spendOrComplain(tapCost(obj))) return;
    if (req?.consume) inventory.remove(req.item, 1);
    await scene.avatar.work(500, scene.workPoint(obj));
    obj.state.o = 1;
    scene.view.refreshObject(obj);
    play('open');
    const drops = [
      ...loot.roll(obj.def.drops, { collections: scene.collections }),
      ...Object.entries(obj.inst.gives ?? obj.def.gives ?? {}).map(([item, qty]) => ({ item, qty })),
    ];
    if (obj.inst.hides) drops.push({ item: obj.inst.hides.item, qty: 1 });
    await queue(() => openLootReveal(obj.def, drops));
    grant(drops, { at: scene.screenPoint(obj) });
    scene.clearObject(obj, { delay: 600 });
    events.emit('chest:opened', { id: obj.id, type: obj.type });
    emitCleared(obj, ['chest']);
  },

  // ---- treasure spots: dig! ----
  async dig({ scene, obj }) {
    if (!spendOrComplain(tapCost(obj))) return;
    await scene.avatar.work(900, scene.workPoint(obj));
    const drops = loot.roll(obj.def.drops, { collections: scene.collections });
    scene.clearObject(obj);
    grant([{ item: 'xp', qty: tapCost(obj) }, ...drops], { at: scene.screenPoint(obj) });
    play('coin');
    emitCleared(obj, ['treasure']);
  },

  // ---- pick up an item lying on the floor ----
  async pickup({ scene, obj }) {
    await scene.avatar.work(250, scene.workPoint(obj));
    const gives = obj.inst.gives ?? obj.def.gives ?? {};
    scene.clearObject(obj);
    grant({ items: gives }, { at: scene.screenPoint(obj) });
    for (const id of Object.keys(gives)) toast(`Found: ${itemName(id)}!`, { icon: itemIcon(id) });
    emitCleared(obj, ['pickup']);
  },

  // ---- talk to a character ----
  async talk({ scene, obj }) {
    scene.avatar.faceTowards(scene.workPoint(obj).x);
    await story.talk(obj.def.npc ?? obj.id);
    scene.refreshMarkers?.();
  },

  // ---- story station (loom, desk...) ----
  async station({ scene, obj }) {
    const done = await story.useStation(obj);
    if (done) { obj.state.done = 1; scene.view.refreshObject(obj); saveSoon(); }
    scene.refreshMarkers?.();
  },

  // ---- doors / gates / bridges between zones ----
  async door({ scene, obj }) {
    const reason = lockReason(obj, scene);
    if (reason) { toast(reason, { icon: 'ui_lock' }); play('error'); return; }
    if (!spendOrComplain(tapCost(obj))) return;
    await scene.avatar.work(Math.max(450, workMs(tapCost(obj))), scene.workPoint(obj));
    obj.state.o = 1;
    if (obj.inst.lock?.item && obj.inst.lock.consume) inventory.remove(obj.inst.lock.item, 1);
    scene.view.refreshObject(obj);
    scene.view.puff(obj);
    play('open');
    saveSoon();
    scene.refreshWorld({ origin: obj });
    events.emit('door:opened', { id: obj.id, zone: obj.zone });
  },

  // ---- home base ----
  async building({ scene, obj }) { scene.openBuilding?.(obj); },
  async boat({ scene }) { scene.openJourney?.(); },
  async none() {},
};

export async function runInteraction(scene, obj) {
  const h = HANDLERS[obj.interact] ?? HANDLERS.none;
  await h({ scene, obj });
}
