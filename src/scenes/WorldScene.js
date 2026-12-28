// =============================================================
// scenes/WorldScene.js — shared base for the home base and every
// chapter. Handles: drawing the map, tapping objects, walking,
// the queue of tapped jobs, markers, hover tooltips.
//
// Subclasses (HomeScene, ChapterScene) build the map data and
// call this.setupWorld(...).
// =============================================================

import { WorldMap } from '../world/WorldMap.js';
import { WorldView, T, addSprite, DEPTH } from '../world/WorldView.js';
import { Avatar } from '../world/Avatar.js';
import { CameraControls } from '../world/CameraControls.js';
import { runInteraction, tapCost, tapItems, blockedReason } from '../systems/interactions.js';
import { events } from '../core/events.js';
import { itemName } from '../data/items.js';
import * as energy from '../systems/energy.js';
import { openEnergy } from '../ui/panels/energyPanel.js';
import { toast } from '../ui/toast.js';
import { saveSoon } from '../core/state.js';
import { dpr } from '../core/display.js';
import { isModalOpen } from '../ui/modal.js';
import { play } from '../core/audio.js';
import { textureScale } from '../assets/sprites.js';

export class WorldScene extends Phaser.Scene {
  /**
   * @param map        map data ({ width, height, tiles, objects, zones, start })
   * @param store      persistent object-state object (in the save)
   * @param opts.fog   fog of war on/off
   * @param opts.avatar saved avatar cell {x, y} or null
   * @param opts.onAvatarMoved(cell) called after walking (to save it)
   */
  setupWorld(map, store, { fog, avatar, trackId, collections = [], onAvatarMoved }) {
    this.trackId = trackId;
    this.collections = collections;
    this.onAvatarMoved = onAvatarMoved;
    this.world = new WorldMap(map, store, { fog });
    this.view = new WorldView(this, this.world);
    this.view.build();
    const start = avatar && this.world.isWalkable(avatar.x, avatar.y) ? avatar : map.start;
    this.avatar = new Avatar(this, start.x, start.y);
    this.queue = [];
    this.busy = false;
    this.markers = new Map();

    const size = this.view.worldSize();
    this.controls = new CameraControls(this, {
      worldW: size.w, worldH: size.h,
      onTap: (wx, wy) => this.handleTap(wx, wy),
      onHover: (wx, wy) => this.handleHover(wx, wy),
    });
    this.controls.centerOn(this.avatar.x, this.avatar.y - 40);
    this.scale.on('resize', this.onResize, this);
    this.carrying = null;
    this.events.once('shutdown', () => { this.scale.off('resize', this.onResize, this); hideTooltip(); this.showCarryHint(false); });
    this.refreshWorld({ instant: true });
  }

  onResize(gameSize) {
    this.cameras.main.setSize(gameSize.width, gameSize.height);
    this.controls.applyZoom();
  }

  // ---------------------------------------------------------
  // World state changes
  // ---------------------------------------------------------

  /** Recompute what's reachable, lift mist, update markers. */
  refreshWorld({ origin, instant } = {}) {
    const c = this.avatar.cell;
    this.world.computeReach(c.x, c.y);
    const fresh = this.world.updateReveal();
    if (fresh.length) {
      if (instant) {
        this.view.reveal(fresh);
      } else this.view.reveal(fresh, origin ?? c);
    }
    this.refreshMarkers();
  }

  /** Remove a cleared object for good. */
  clearObject(obj, { delay = 0 } = {}) {
    obj.state.c = 1;
    this.world.removeObject(obj);
    const go = () => {
      this.view.puff(obj);
      this.view.destroyObjectSprite(obj);
      this.refreshWorld({ origin: obj });
    };
    if (delay) this.time.delayedCall(delay, go); else go();
    this.removeBadge(obj);
    saveSoon();
  }

  // ---------------------------------------------------------
  // Tapping and the job queue
  // ---------------------------------------------------------

  /** Find the object under a world point. */
  pick(wx, wy) {
    const cx = Math.floor(wx / T), cy = Math.floor(wy / T);
    const hits = [];
    for (const o of this.world.objects) {
      const s = o.sprite;
      if (!s || !s.visible || s.alpha < 0.5 || o.interact === 'none') continue;
      const b = s.getBounds();
      if (!b.contains(wx, wy)) continue;
      const inCell = cx >= o.x && cx < o.x + o.w && cy >= o.y && cy < o.y + o.h;
      // check the pixel isn't transparent
      let solid = inCell;
      if (!solid) {
        const tx = (wx - b.x) / b.width * s.frame.width;
        const ty = (wy - b.y) / b.height * s.frame.height;
        const a = this.textures.getPixelAlpha(Math.floor(tx), Math.floor(ty), s.texture.key);
        solid = a === null || a > 40;
      }
      if (solid) hits.push({ o, inCell, depth: s.depth });
    }
    hits.sort((a, b) => (b.inCell - a.inCell) || (b.depth - a.depth));
    if (hits[0]) return hits[0].o;
    // nothing under the finger: use whatever stands on that square
    // (makes low things like gates, pits and pots easy to tap)
    const o = this.world.objectAt(cx, cy);
    return o && o.interact !== 'none' && o.sprite && o.sprite.alpha >= 0.5 ? o : null;
  }

  handleTap(wx, wy) {
    if (isModalOpen()) return;
    if (this.onWorldTap?.(wx, wy)) return; // subclass hook (decorate mode)
    const obj = this.pick(wx, wy);
    if (obj) { this.tapObject(obj); return; }
    // tap on open ground: walk there
    const cx = Math.floor(wx / T), cy = Math.floor(wy / T);
    if (!this.busy && this.world.isReachable(cx, cy)) {
      this.showTapMarker(cx, cy);
      this.walkToCell(cx, cy);
    }
  }

  tapObject(obj) {
    if (this.queue.includes(obj)) return;
    if (this.world.fog && !this.world.isRevealedObj(obj)) return;
    if (!this.world.canInteract(obj)) {
      toast('Clear a path to reach that first', { icon: 'fx_hand' });
      play('error');
      return;
    }
    const why = blockedReason(obj, this);
    if (why) { toast(why, { icon: 'ui_lock' }); play('error'); return; }
    const reserved = this.queue.reduce((s, o) => s + tapCost(o), 0);
    const cost = tapCost(obj);
    if (cost > 0) {
      energy.tick();
      if (energy.current() < reserved + cost) { play('error'); openEnergy({ needed: cost }); return; }
      this.floatText(obj, `-${cost}⚡`, '#ffd34d');
    }
    const items = tapItems(obj);
    if (items) this.floatText(obj, Object.entries(items).map(([i, q]) => `-${q} ${itemName(i)}`).join(' '), '#fff2c0');
    play('tap');
    this.queue.push(obj);
    this.addBadge(obj);
    this.processQueue();
  }

  async processQueue() {
    if (this.busy) return;
    this.busy = true;
    while (this.queue.length) {
      const obj = this.queue[0];
      try {
        if (this.world.objects.includes(obj)) {
          this.world.computeReach(this.avatar.cell.x, this.avatar.cell.y);
          const path = this.world.pathTo(obj);
          if (path) {
            await this.avatar.walk(path);
            this.avatarMoved();
            this.world.computeReach(this.avatar.cell.x, this.avatar.cell.y);
            await runInteraction(this, obj);
          }
        }
      } catch (e) {
        console.error('Interaction failed', e);
      }
      this.queue.shift();
      this.removeBadge(obj);
      this.renumberBadges();
    }
    this.busy = false;
    this.refreshWorld();
  }

  async walkToCell(cx, cy) {
    this.busy = true;
    const path = this.world.pathToCell(cx, cy);
    await this.avatar.walk(path);
    this.avatarMoved();
    this.busy = false;
    this.refreshWorld();
    if (this.queue.length) this.processQueue();
  }

  avatarMoved() {
    this.onAvatarMoved?.({ ...this.avatar.cell });
    this.onAvatarEnteredCell?.(this.avatar.cell);
  }

  // ---------------------------------------------------------
  // Move tool: carry an object to a drop zone
  // ---------------------------------------------------------

  /** Pick up a 'carry' object: it rides above Nila's head. */
  pickUp(obj) {
    this.carrying = obj;
    this.world.removeObject(obj);
    this.view.destroyObjectSprite(obj, false);
    const key = this.view.spriteKeyFor(obj);
    this.carrySprite = addSprite(this, this.avatar.x, this.avatar.y - 70, key).setDepth(DEPTH.ui - 5);
    this.carrySprite.setScale(this.carrySprite.scaleX * 0.8);
    const follow = () => this.carrySprite?.setPosition(this.avatar.x, this.avatar.y - 66 + Math.sin(this.time.now / 160) * 2);
    this.events.on('update', follow);
    this._carryFollow = follow;
    this.refreshWorld();
    this.showCarryHint(true);
    events.emit('object:pickedup', { id: obj.id, type: obj.type });
  }

  /** Put the carried object down inside a drop zone. */
  async dropCarried(zone) {
    const obj = this.carrying;
    if (!obj) return;
    // free cells inside the zone, nearest to Nila first
    const free = [];
    for (let y = zone.y; y < zone.y + zone.h; y++) {
      for (let x = zone.x; x < zone.x + zone.w; x++) {
        const o = this.world.objectAt(x, y);
        if ((!o || o === zone) && !(this.avatar.cell.x === x && this.avatar.cell.y === y)) free.push({ x, y });
      }
    }
    // full? use the nearest free spot right next to the zone
    if (!free.length) {
      for (let y = zone.y - 1; y <= zone.y + zone.h; y++) {
        for (let x = zone.x - 1; x <= zone.x + zone.w; x++) {
          if (this.world.isWalkable(x, y) && !this.world.objectAt(x, y) && !(this.avatar.cell.x === x && this.avatar.cell.y === y)) free.push({ x, y });
        }
      }
    }
    if (!free.length) { toast('No room left here'); return; }
    free.sort((a, b) => Math.hypot(a.x - this.avatar.cell.x, a.y - this.avatar.cell.y) - Math.hypot(b.x - this.avatar.cell.x, b.y - this.avatar.cell.y));
    const c = free[0];
    await this.avatar.work(300, { x: (c.x + 0.5) * T, y: c.y * T });
    Object.assign(obj.state, { m: 1, mx: c.x, my: c.y });
    const placed = this.world.addObject(obj.inst);
    this.view.createObjectSprite(placed);
    this.view.puff(placed);
    this.endCarry();
    saveSoon();
    play('item');
    this.refreshWorld();
    events.emit('object:moved', { id: obj.id, type: obj.type, tags: obj.def.tags ?? [], target: zone.id, zone: zone.zone });
  }

  endCarry() {
    if (this._carryFollow) this.events.off('update', this._carryFollow);
    this.carrySprite?.destroy();
    this.carrySprite = null;
    this.carrying = null;
    this.showCarryHint(false);
  }

  showCarryHint(on) {
    const el = document.getElementById('carry-hint');
    if (!on) { el?.remove(); return; }
    const name = this.carrying?.def.name ?? '';
    const box = el ?? Object.assign(document.createElement('div'), { id: 'carry-hint', className: 'toast show carry' });
    box.textContent = `Carrying: ${name} — tap the glowing area to put it down`;
    if (!el) document.getElementById('ui-toasts').append(box);
  }

  /** Go to another level of this chapter (subclass decides how). */
  travel(levelId) { this.onTravel?.(levelId); }

  // ---------------------------------------------------------
  // Positions, markers, badges, tooltip
  // ---------------------------------------------------------

  /** Where the progress bar goes (above the object). */
  workPoint(obj) {
    const x = (obj.x + obj.w / 2) * T;
    const top = obj.sprite ? obj.sprite.getBounds().y : obj.y * T;
    return { x, y: Math.max(top, (obj.y + obj.h) * T - 110) };
  }

  /** World point -> screen (CSS px), for HTML effects. */
  worldToScreen(wx, wy) {
    const cam = this.cameras.main;
    const rect = this.game.canvas.getBoundingClientRect();
    return {
      x: rect.left + ((wx - cam.worldView.x) * cam.zoom) / dpr(),
      y: rect.top + ((wy - cam.worldView.y) * cam.zoom) / dpr(),
    };
  }

  screenPoint(obj) {
    return this.worldToScreen((obj.x + obj.w / 2) * T, (obj.y + obj.h / 2) * T);
  }

  floatText(obj, text, color) {
    const p = this.workPoint(obj);
    const t = this.add.text(p.x, p.y, text, {
      fontFamily: 'Georgia, serif', fontSize: '22px', fontStyle: 'bold', color, stroke: '#3b2a1e', strokeThickness: 5,
    }).setOrigin(0.5, 1).setDepth(DEPTH.ui).setResolution(2);
    this.tweens.add({ targets: t, y: p.y - 40, alpha: 0, duration: 900, ease: 'Sine.easeOut', onComplete: () => t.destroy() });
  }

  showTapMarker(cx, cy) {
    const m = addSprite(this, (cx + 0.5) * T, (cy + 0.75) * T, 'fx_marker').setOrigin(0.5, 0.5).setDepth(DEPTH.flat + 1e5);
    const s = m.scaleX;
    m.setScale(s * 0.4);
    this.tweens.add({ targets: m, scaleX: s, scaleY: s, alpha: 0, duration: 500, onComplete: () => m.destroy() });
  }

  addBadge(obj) {
    const p = this.workPoint(obj);
    const c = this.add.container(p.x + 18, p.y + 4).setDepth(DEPTH.ui + 1);
    const g = this.add.graphics();
    g.fillStyle(0x3b2a1e, 0.9).fillCircle(0, 0, 12);
    g.lineStyle(2, 0xf2b632, 1).strokeCircle(0, 0, 12);
    const t = this.add.text(0, 0, '', { fontFamily: 'sans-serif', fontSize: '14px', fontStyle: 'bold', color: '#fff' }).setOrigin(0.5).setResolution(2);
    c.add([g, t]);
    obj._badge = c;
    this.renumberBadges();
  }

  removeBadge(obj) { obj._badge?.destroy(); obj._badge = null; }

  renumberBadges() {
    this.queue.forEach((o, i) => { o._badge?.list[1].setText(String(i + 1)); o._badge?.setVisible(this.queue.length > 1 || i > 0); });
  }

  /**
   * Floating markers ("!" over characters, sparkles over things
   * to use). Subclasses return a list of { obj, key } via markerList().
   */
  refreshMarkers() {
    const want = new Map((this.markerList?.() ?? []).map((m) => [m.obj.id, m]));
    for (const [id, m] of this.markers) {
      if (!want.has(id) || want.get(id).key !== m.key) { m.img.destroy(); this.markers.delete(id); }
    }
    for (const [id, m] of want) {
      if (this.markers.has(id) || !m.obj.sprite) continue;
      const b = m.obj.sprite.getBounds();
      const img = addSprite(this, b.centerX, b.y - 4, m.key).setDepth(DEPTH.ui - 1);
      const y0 = img.y;
      this.tweens.add({ targets: img, y: y0 - 8, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      if (this.world.fog && !this.world.isRevealedObj(m.obj)) img.setVisible(false);
      this.markers.set(id, { img, key: m.key });
    }
  }

  handleHover(wx, wy) {
    if (isModalOpen()) { hideTooltip(); return; }
    const obj = this.pick(wx, wy);
    if (this._hover && this._hover !== obj) { this._hover.sprite?.clearTint(); }
    this._hover = obj;
    if (!obj) { hideTooltip(); this.game.canvas.style.cursor = ''; return; }
    obj.sprite?.setTint(0xfff0d0);
    this.game.canvas.style.cursor = 'pointer';
    const cost = tapCost(obj);
    const name = obj.inst.name ?? obj.def.name;
    const reachable = this.world.canInteract(obj);
    const verb = obj.def.verb ?? '';
    showTooltip(this.screenPoint(obj), `${name}`, reachable ? `${verb}${cost ? ` • ${cost}⚡` : ''}` : 'Out of reach');
  }
}

// --- tiny HTML tooltip (mouse only) ---
function showTooltip(p, title, sub) {
  const el = document.getElementById('ui-tooltip');
  el.innerHTML = '';
  const b = document.createElement('b'); b.textContent = title;
  const s = document.createElement('span'); s.textContent = sub;
  el.append(b, s);
  el.style.transform = `translate(${p.x}px, ${p.y - 70}px)`;
  el.classList.add('show');
}
function hideTooltip() { document.getElementById('ui-tooltip')?.classList.remove('show'); }

export { textureScale };
