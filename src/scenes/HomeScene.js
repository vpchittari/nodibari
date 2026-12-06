// =============================================================
// scenes/HomeScene.js — Nodi Bari, the home base.
// Buildings, home debris, decorating, the boat to the journey map.
// =============================================================

import { WorldScene } from './WorldScene.js';
import { HOME_MAP, HOME_LEGEND } from '../data/homebase.js';
import { BUILDINGS } from '../data/buildings.js';
import { DECORATIONS } from '../data/decorations.js';
import { objectDef } from '../data/objects.js';
import { resolveCost } from '../config/balance.js';
import { state, saveSoon } from '../core/state.js';
import { events } from '../core/events.js';
import * as buildings from '../systems/buildings.js';
import * as story from '../systems/story.js';
import * as missions from '../systems/missions.js';
import { setFlag } from '../systems/missions.js';
import { setHudMode, showBanner } from '../ui/hud.js';
import { openBuilding } from '../ui/panels/buildingPanel.js';
import { openProject } from '../ui/panels/projectPanel.js';
import { CHAPTERS } from '../chapters/index.js';
import { chapterStatus } from '../systems/expeditions.js';
import { canAfford } from '../systems/inventory.js';
import { openJourney } from '../ui/panels/journeyPanel.js';
import { showTray, hideTray, refreshTray } from '../ui/panels/decorTray.js';
import { openModal, queue } from '../ui/modal.js';
import { h, icon } from '../ui/dom.js';
import { dailyAvailable, claimDaily } from '../systems/daily.js';
import { BALANCE } from '../config/balance.js';
import { addSprite, T } from '../world/WorldView.js';
import { dpr } from '../core/display.js';
import { toast } from '../ui/toast.js';
import { play } from '../core/audio.js';

/** Turn the ASCII layout in data/homebase.js into map data. */
export function buildHomeMap() {
  const rows = HOME_MAP.rows;
  const width = Math.max(...rows.map((r) => r.length));
  const height = rows.length;
  const tiles = [];
  const objects = [];
  for (let y = 0; y < height; y++) {
    const row = [];
    for (let x = 0; x < width; x++) {
      const ch = rows[y][x] ?? '.';
      const L = HOME_LEGEND[ch] ?? HOME_LEGEND['.'];
      row.push(L.tile);
      if (L.object) {
        const def = objectDef(L.object);
        objects.push({ id: `h-${x}-${y}`, type: L.object, x, y, cost: resolveCost(def.cost), scenery: def.interact === 'none' });
      }
    }
    tiles.push(row);
  }
  for (const b of HOME_MAP.buildings) {
    const def = BUILDINGS[b.id];
    if (!def || !buildings.isVisible(b.id)) continue;
    objects.push({ id: b.id, type: 'building', x: b.x, y: b.y, size: def.size, sprite: buildings.spriteFor(b.id), name: def.name });
  }
  for (const o of HOME_MAP.objects) objects.push({ id: `${o.type}-${o.x}-${o.y}`, ...o });
  for (const d of state.home.decor) objects.push(decorInst(d));
  return { width, height, tiles, objects, start: HOME_MAP.start, zones: [] };
}

function decorInst(d) {
  const def = DECORATIONS[d.type];
  return { id: d.uid, type: 'decor', decor: d.type, x: d.x, y: d.y, size: def.size, sprite: def.sprite, name: def.name, flat: def.flat };
}

export class HomeScene extends WorldScene {
  constructor() { super('Home'); }

  create() {
    state.location = { scene: 'home' };
    story.setChapter(null);
    this.offs = [];
    this.setupWorld(buildHomeMap(), state.home.objects, {
      fog: false, avatar: state.home.avatar, trackId: 'home',
      onAvatarMoved: (c) => { state.home.avatar = c; saveSoon(); },
    });
    setHudMode('home');
    this.decorating = false;

    this.listen('ui:decorate', () => this.toggleDecorate());
    this.listen('home:buildings-changed', () => this.refreshBuildings());
    this.listen('building:restored', () => this.refreshBuildings());
    this.listen('mission:completed', () => this.refreshMarkers());
    this.listen('flag:set', ({ flag }) => {
      if (Object.values(BUILDINGS).some((b) => b.requiresFlag === flag)) this.scene.restart();
      else this.refreshBuildings();
    });
    this.time.addEvent({ delay: 2000, loop: true, callback: () => this.refreshMarkers() });
    this.events.once('shutdown', () => { this.offs.forEach((f) => f()); hideTray(); });

    showBanner('Nodi Bari', 'Home');
    this.firstVisit();
  }

  listen(name, fn) { this.offs.push(events.on(name, fn)); }

  firstVisit() {
    if (!state.flags.homeIntroDone) {
      story.dialogue('home_intro').then(() => {
        setFlag('homeIntroDone');
        const m = missions.activeMissions('home')[0];
        if (m) import('../ui/panels/rewardModal.js').then((r) => r.showMissionStart(m.mission));
      });
      return;
    }
    this.announceEvents();
    if (dailyAvailable()) {
      queue(() => new Promise((resolve) => {
        const m = openModal({
          title: 'Good morning!', className: 'celebrate', closable: false, onClose: resolve,
          body: h('div', { class: 'celebrate-body' },
            icon('item_cha', 90, 'hero'),
            h('p', {}, 'Pishima has left you a little something for today.'),
            h('div', { class: 'chips' },
              h('span', { class: 'chip' }, icon('item_energy', 24), `${BALANCE.daily.energy}`),
              h('span', { class: 'chip' }, icon('item_coin', 24), `${BALANCE.daily.coins}`)),
            h('button', { class: 'btn primary big', onclick: () => { claimDaily(); m.close(); } }, 'Thank you!')),
        });
      }));
    }
  }

  /** Tell the player (once) when a festival event opens. */
  announceEvents() {
    for (const ch of CHAPTERS.filter((c) => c.type === 'event')) {
      const flag = `announced_${ch.id}`;
      if (state.flags[flag] || chapterStatus(ch).status !== 'available') continue;
      setFlag(flag);
      queue(() => new Promise((resolve) => {
        const m = openModal({
          title: 'A festival has begun!', className: 'celebrate', onClose: resolve,
          body: h('div', { class: 'celebrate-body' },
            h('div', { class: 'rays' }),
            icon(ch.completeIcon ?? 'ui_map', 96, 'hero'),
            h('div', { class: 'celebrate-title' }, ch.title),
            h('p', {}, ch.blurb),
            h('button', { class: 'btn primary big', onclick: () => { m.close(); events.emit('ui:start-chapter', ch.id); } }, 'Set out'),
            h('p', { class: 'muted small' }, 'You can also go later from the Journey map or the boat.')),
        });
      }));
    }
  }

  // ---------- buildings ----------

  openBuilding(obj) {
    if (obj.id === 'main_house' && !buildings.isRestored('main_house')) {
      queue(() => new Promise((resolve) => {
        const m = openModal({
          title: 'Nodi Bari — The Main House', headerIcon: 'ui_home', onClose: resolve,
          body: h('div', { class: 'center' },
            icon('bld_main_house_dusty', 200),
            h('p', {}, 'The shutters are closed and dust lies everywhere. Somewhere inside is the family chronicle.'),
            h('button', { class: 'btn primary big', onclick: () => { m.close(); events.emit('ui:start-chapter', 'ch01'); } }, 'Go inside — Chapter 1')),
        });
      }));
      return;
    }
    const def = BUILDINGS[obj.id];
    if (def.feature === 'project') {
      queue(() => openProject({
        title: def.name, desc: def.desc, stages: def.stages,
        icon: buildings.spriteFor(obj.id),
        getStage: () => buildings.projectStage(obj.id),
        onAdd: () => { const ok = buildings.addProjectStage(obj.id); if (ok) { this.refreshBuildings(); events.emit('energy:changed', {}); } return ok; },
      }));
      return;
    }
    openBuilding(obj.id, { onChange: () => this.refreshBuildings() });
  }

  openJourney() { openJourney(); }

  refreshBuildings() {
    for (const o of this.world.objects) {
      if (o.type !== 'building') continue;
      const key = buildings.spriteFor(o.id);
      if (o.inst.sprite !== key) {
        o.inst.sprite = key;
        this.view.refreshObject(o);
        this.view.puff(o);
      }
    }
    this.refreshMarkers();
  }

  markerList() {
    const list = [];
    for (const o of this.world.objects) {
      if (o.type !== 'building') continue;
      if (o.id === 'main_house') {
        if (!buildings.isRestored('main_house')) list.push({ obj: o, key: 'fx_exclaim' });
      } else if (BUILDINGS[o.id].feature === 'project') {
        const next = BUILDINGS[o.id].stages[buildings.projectStage(o.id)];
        if (next && canAfford(next.needs ?? {})) list.push({ obj: o, key: 'fx_sparkle' });
      } else if (buildings.hasSomethingReady(o.id)) list.push({ obj: o, key: 'fx_sparkle' });
      else if (!buildings.isRestored(o.id) && !buildings.blockReason(o.id)) list.push({ obj: o, key: 'fx_exclaim' });
    }
    return list;
  }

  // ---------- decorating ----------

  toggleDecorate() {
    this.decorating = !this.decorating;
    if (this.decorating) {
      showTray(this);
      this.controls.dragHandler = {
        start: (wx, wy) => this.startMoveDecor(wx, wy),
        move: (wx, wy) => this.moveGhost(wx, wy),
        end: (wx, wy) => this.endMoveDecor(wx, wy),
      };
      toast('Decorate mode: drag decorations onto the ground');
    } else {
      hideTray();
      this.controls.dragHandler = null;
      this.endGhost();
    }
  }

  onWorldTap(wx, wy) {
    if (!this.decorating) return false;
    const o = this.world.objectAt(Math.floor(wx / T), Math.floor(wy / T));
    if (o?.type === 'decor') this.askStore(o);
    return true;
  }

  canPlace(type, x, y, ignore) {
    const [w, hgt] = DECORATIONS[type].size;
    for (let dy = 0; dy < hgt; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const cx = x + dx, cy = y + dy;
        if (!this.world.inside(cx, cy)) return false;
        if (!HOME_MAP.decorTiles.includes(this.world.tileAt(cx, cy))) return false;
        const o = this.world.objectAt(cx, cy);
        if (o && o !== ignore) return false;
        if (this.avatar.cell.x === cx && this.avatar.cell.y === cy) return false;
      }
    }
    return true;
  }

  cellFromWorld(wx, wy, type) {
    const [w, hgt] = DECORATIONS[type].size;
    return { x: Math.floor(wx / T - (w - 1) / 2), y: Math.floor(wy / T - (hgt - 1) / 2) };
  }

  ghostAt(type, wx, wy, ignore) {
    const def = DECORATIONS[type];
    const c = this.cellFromWorld(wx, wy, type);
    if (!this.ghost) this.ghost = addSprite(this, 0, 0, def.sprite).setDepth(2e6).setAlpha(0.85);
    this.ghost.setPosition((c.x + def.size[0] / 2) * T, (c.y + def.size[1]) * T);
    const ok = this.canPlace(type, c.x, c.y, ignore);
    this.ghost.setTint(ok ? 0xb8ffb0 : 0xff9a8a);
    return { ...c, ok };
  }

  endGhost() { this.ghost?.destroy(); this.ghost = null; }

  /** Called by the tray when you start dragging a decoration from it. */
  beginTrayDrag(type, ev) {
    const toWorld = (e) => {
      const r = this.game.canvas.getBoundingClientRect();
      return this.cameras.main.getWorldPoint((e.clientX - r.left) * dpr(), (e.clientY - r.top) * dpr());
    };
    let last = null;
    const move = (e) => { const p = toWorld(e); last = this.ghostAt(type, p.x, p.y); };
    const up = (e) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      const overCanvas = document.elementFromPoint(e.clientX, e.clientY) === this.game.canvas;
      if (last?.ok && overCanvas) this.placeDecor(type, last.x, last.y);
      else if (overCanvas) { toast("Can't place it there"); play('error'); }
      this.endGhost();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    move(ev);
  }

  placeDecor(type, x, y) {
    if ((state.home.decorStore[type] ?? 0) <= 0) return;
    state.home.decorStore[type]--;
    const d = { uid: `d${Date.now().toString(36)}${Math.floor(Math.random() * 999)}`, type, x, y };
    state.home.decor.push(d);
    const obj = this.world.addObject(decorInst(d));
    this.view.createObjectSprite(obj);
    this.view.puff(obj);
    play('item');
    saveSoon();
    events.emit('decor:placed', { type });
    events.emit('energy:changed', {});
    refreshTray();
  }

  startMoveDecor(wx, wy) {
    const o = this.world.objectAt(Math.floor(wx / T), Math.floor(wy / T));
    if (o?.type !== 'decor') return false;
    this.moving = o;
    o.sprite?.setAlpha(0.3);
    this.ghostAt(o.inst.decor, wx, wy, o);
    return true;
  }

  moveGhost(wx, wy) {
    if (this.moving) this.moveTarget = this.ghostAt(this.moving.inst.decor, wx, wy, this.moving);
  }

  endMoveDecor() {
    const o = this.moving;
    this.moving = null;
    this.endGhost();
    if (!o) return;
    const t = this.moveTarget;
    this.moveTarget = null;
    if (t?.ok) {
      this.world.removeObject(o);
      o.inst.x = t.x; o.inst.y = t.y;
      const d = state.home.decor.find((x) => x.uid === o.id);
      if (d) { d.x = t.x; d.y = t.y; }
      const n = this.world.addObject(o.inst);
      this.view.destroyObjectSprite(o, false);
      this.view.createObjectSprite(n);
      saveSoon();
    } else {
      o.sprite?.setAlpha(1);
    }
  }

  askStore(o) {
    queue(() => new Promise((resolve) => {
      const m = openModal({
        title: o.inst.name, onClose: resolve,
        body: h('div', { class: 'center' }, icon(o.inst.sprite, 90),
          h('p', { class: 'muted' }, 'Drag it to move it, or put it back in storage.'),
          h('button', { class: 'btn', onclick: () => {
            this.world.removeObject(o);
            this.view.destroyObjectSprite(o);
            state.home.decor = state.home.decor.filter((x) => x.uid !== o.id);
            state.home.decorStore[o.inst.decor] = (state.home.decorStore[o.inst.decor] ?? 0) + 1;
            saveSoon();
            events.emit('energy:changed', {});
            refreshTray();
            m.close();
          } }, 'Put away')),
      });
    }));
  }
}
