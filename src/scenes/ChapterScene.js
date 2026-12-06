// =============================================================
// scenes/ChapterScene.js — plays any chapter or festival event
// from its data file. Nothing here is specific to one chapter.
//
// Supports:
//   - one map (`brief`) or several levels (`levels: [{ id, name, brief }]`)
//   - the main mission track plus optional `goals` and `tasks`
//   - clearing rewards per level (`clearRewards: [{ pct, rewards }]`)
// =============================================================

import { WorldScene } from './WorldScene.js';
import { getChapter, levelsOf, allMissions } from '../chapters/index.js';
import { generateMap } from '../generator/generateMap.js';
import { state, saveSoon } from '../core/state.js';
import { events } from '../core/events.js';
import * as story from '../systems/story.js';
import * as missions from '../systems/missions.js';
import { firstMatch } from '../systems/conditions.js';
import { canAfford } from '../systems/inventory.js';
import { grant } from '../systems/rewards.js';
import { setHudMode, showBanner, setClearing } from '../ui/hud.js';
import { queue } from '../ui/modal.js';
import { showClearReward } from '../ui/panels/rewardModal.js';

const mapCache = new Map();
const CLEARABLE = ['clear', 'dig', 'harvest'];


/** A level's map: a hand-made one if provided, else generated. */
export function chapterMap(ch, level) {
  if (level.map) return JSON.parse(JSON.stringify(level.map));
  const key = `${ch.id}:${level.id}`;
  if (!mapCache.has(key)) mapCache.set(key, generateMap(level.brief, allMissions(ch)));
  // deep copy so a running game never edits the cached original
  return JSON.parse(JSON.stringify(mapCache.get(key)));
}

/** Register the chapter's mission tracks (goals/tasks all start at once). */
export function registerChapterTracks(ch) {
  missions.registerTrack(ch.id, ch.missions ?? []);
  const parallel = (list) => list.map((m) => ({ requires: [], ...m }));
  if (ch.goals?.length) missions.registerTrack(`${ch.id}:goals`, parallel(ch.goals));
  if (ch.tasks?.length) missions.registerTrack(`${ch.id}:tasks`, parallel(ch.tasks));
}

export class ChapterScene extends WorldScene {
  constructor() { super('Chapter'); }

  create({ chapterId, levelId }) {
    const ch = getChapter(chapterId);
    this.chapter = ch;
    const cs = state.chapters[ch.id] ?? (state.chapters[ch.id] = { status: 'active', objects: {}, avatar: null, zonesSeen: [] });
    const levels = levelsOf(ch);
    const level = levels.find((l) => l.id === (levelId ?? cs.level)) ?? levels[0];
    this.level = level;
    cs.level = level.id;
    state.location = { scene: 'chapter', id: ch.id };

    // where this level's progress is saved (old one-map chapters keep it on the chapter)
    let ls;
    if (ch.levels) {
      cs.levels = cs.levels ?? {};
      ls = cs.levels[level.id] ?? (cs.levels[level.id] = { objects: {}, avatar: null, zonesSeen: [], clearClaimed: [] });
    } else ls = cs;
    ls.zonesSeen = ls.zonesSeen ?? [];
    ls.clearClaimed = ls.clearClaimed ?? [];
    this.cs = cs;
    this.ls = ls;
    saveSoon();

    story.setChapter(ch);
    this.mapData = chapterMap(ch, level);
    this.setupWorld(this.mapData, ls.objects, {
      fog: true, avatar: ls.avatar, trackId: ch.id, collections: ch.collections ?? [],
      onAvatarMoved: (c) => { ls.avatar = c; saveSoon(); },
    });
    setHudMode('chapter', { track: ch.id, title: ch.title });

    this.offs = [];
    const listen = (n, fn) => this.offs.push(events.on(n, fn));
    for (const n of ['mission:started', 'mission:progress', 'flag:set', 'inventory:changed', 'object:pickedup']) listen(n, () => this.refreshMarkers());
    listen('object:cleared', () => this.updateClearing());
    listen('chapter:completed', () => queue(async () => { this.scene.start('Home'); }));
    this.events.once('shutdown', () => { this.offs.forEach((f) => f()); setClearing(null); });
    this.time.addEvent({ delay: 3000, loop: true, callback: () => this.refreshMarkers() });

    // intro first, then missions start (their popups queue after it)
    if (!cs.introSeen && ch.introDialogue) { cs.introSeen = true; story.dialogue(ch.introDialogue); }
    if (level.introDialogue && !ls.introSeen) { ls.introSeen = true; story.dialogue(level.introDialogue); }
    registerChapterTracks(ch);
    missions.setFlag(`entered_${ch.id}`);
    if (ch.levels) missions.setFlag(`entered_${ch.id}_${level.id}`);

    const z = this.zoneOfCell(this.avatar.cell);
    showBanner(z?.name ?? level.name ?? ch.title, ch.levels ? `${ch.title} — ${level.name}` : `Chapter ${ch.number} — ${ch.title}`);
    if (z) this.markZoneSeen(z);
    this.refreshMarkers();
    this.updateClearing(true);
  }

  onTravel(levelId) {
    this.scene.start('Chapter', { chapterId: this.chapter.id, levelId });
  }

  // ---------- clearing percentage ----------

  clearingPct() {
    const objs = this.mapData.objects.filter((o) => !o.scenery && CLEARABLE.includes(objectInteract(o)));
    if (!objs.length) return 100;
    const done = objs.filter((o) => this.ls.objects[o.id]?.c || this.ls.objects[o.id]?.d).length;
    return Math.floor((done / objs.length) * 100);
  }

  updateClearing(silent = false) {
    const pct = this.clearingPct();
    setClearing(pct);
    for (const r of this.level.clearRewards ?? []) {
      if (pct < r.pct || this.ls.clearClaimed.includes(r.pct)) continue;
      this.ls.clearClaimed.push(r.pct);
      saveSoon();
      grant(r.rewards, { silent: true });
      queue(() => showClearReward(this.level.name, r));
    }
  }

  // ---------- zones ----------

  zoneOfCell(c) {
    return this.world.zones[this.world.zoneAt(c.x, c.y)] ?? null;
  }

  markZoneSeen(z) {
    if (!this.ls.zonesSeen.includes(z.id)) { this.ls.zonesSeen.push(z.id); saveSoon(); return true; }
    return false;
  }

  onAvatarEnteredCell(cell) {
    const z = this.zoneOfCell(cell);
    if (z && this.markZoneSeen(z)) showBanner(z.name);
  }

  // ---------- markers ----------

  /** True if talking to this character now would move the story on. */
  npcReady(npc) {
    const e = firstMatch(this.chapter.npcs?.[npc], this.chapter.id);
    return !e?.needs || canAfford(e.needs);
  }

  /** "!" over characters you need, sparkles over things ready to use. */
  markerList() {
    const ch = this.chapter;
    const tracks = [ch.id, `${ch.id}:goals`, `${ch.id}:tasks`];
    const pendingTalk = new Set();
    for (const t of tracks) {
      for (const { objectives } of missions.activeMissions(t)) {
        for (const o of objectives) if ((o.type === 'talk' || o.type === 'give') && o.progress < o.count) pendingTalk.add(o.npc);
      }
    }
    const list = [];
    for (const o of this.world.objects) {
      const t = o.interact;
      if (t === 'talk' && pendingTalk.has(o.def.npc) && this.npcReady(o.def.npc)) list.push({ obj: o, key: 'fx_exclaim' });
      else if (t === 'station') {
        const e = firstMatch(ch.stations?.[o.id] ?? ch.stations?.[o.type], ch.id);
        const actionable = e && (e.puzzle || e.read) && (!e.needs || canAfford(e.needs));
        if (actionable && !(e.read && state.flags[`read_${e.read}`])) list.push({ obj: o, key: 'fx_sparkle' });
      } else if (t === 'dropzone' && this.carrying) list.push({ obj: o, key: 'fx_sparkle' });
      else if (t === 'project') {
        const stages = o.inst.stages ?? o.def.stages ?? [];
        const next = stages[o.state.s ?? 0];
        if (next && canAfford(next.needs ?? {})) list.push({ obj: o, key: 'fx_sparkle' });
      } else if (t === 'craft' && o.state.cr && o.state.cr.endsAt <= Date.now()) list.push({ obj: o, key: 'fx_sparkle' });
    }
    return list;
  }
}

import { OBJECTS } from '../data/objects.js';
function objectInteract(inst) {
  return OBJECTS[inst.type]?.interact;
}
