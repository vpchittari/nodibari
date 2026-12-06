// =============================================================
// world/CameraControls.js — touch & mouse camera:
//   drag = pan, pinch / mouse wheel = zoom, quick tap = tap.
// Calls onTap(worldX, worldY) and onHover(worldX, worldY).
// Also supports dragging things in the world (decorating) via
// `dragHandler` { start(wx, wy) -> bool, move(wx, wy), end(wx, wy) }.
// =============================================================

import { SETTINGS } from '../config/settings.js';
import { dpr } from '../core/display.js';

const TAP_MOVE = 10;   // px a finger can wiggle and still count as a tap
const TAP_MS = 450;

export class CameraControls {
  constructor(scene, { worldW, worldH, onTap, onHover }) {
    this.scene = scene;
    this.cam = scene.cameras.main;
    this.onTap = onTap;
    this.onHover = onHover;
    this.dragHandler = null;
    this.userZoom = 1;
    this.pointers = new Map();
    this.pinch = null;
    this.mode = null; // 'pan' | 'drag' | null

    const pad = 200;
    this.cam.setBounds(-pad, -pad, worldW + pad * 2, worldH + pad * 2);
    this.applyZoom();

    scene.input.addPointer(2);
    scene.input.on('pointerdown', this.down, this);
    scene.input.on('pointermove', this.move, this);
    scene.input.on('pointerup', this.up, this);
    scene.input.on('pointerupoutside', this.up, this);
    scene.input.on('wheel', this.wheel, this);
  }

  applyZoom() {
    this.userZoom = Math.min(SETTINGS.maxZoom, Math.max(SETTINGS.minZoom, this.userZoom));
    this.cam.setZoom(this.userZoom * dpr());
  }

  centerOn(wx, wy, duration = 0) {
    if (duration) this.cam.pan(wx, wy, duration, 'Sine.easeInOut');
    else this.cam.centerOn(wx, wy);
  }

  down(p) {
    this.pointers.set(p.id, { x: p.x, y: p.y });
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: this.userZoom };
      this.mode = 'pinch';
      return;
    }
    this.start = { x: p.x, y: p.y, t: performance.now(), scrollX: this.cam.scrollX, scrollY: this.cam.scrollY };
    this.mode = null;
    if (this.dragHandler?.start(p.worldX, p.worldY)) this.mode = 'drag';
  }

  move(p) {
    if (!p.isDown) {
      if (!p.wasTouch) this.onHover?.(p.worldX, p.worldY, p);
      return;
    }
    if (!this.pointers.has(p.id)) return;
    this.pointers.set(p.id, { x: p.x, y: p.y });

    if (this.mode === 'pinch' && this.pointers.size >= 2) {
      const [a, b] = [...this.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      this.userZoom = this.pinch.zoom * (d / this.pinch.dist);
      this.applyZoom();
      return;
    }
    if (this.mode === 'drag') { this.dragHandler.move(p.worldX, p.worldY); return; }

    const dx = p.x - this.start.x, dy = p.y - this.start.y;
    if (!this.mode && Math.hypot(dx, dy) > TAP_MOVE * dpr()) this.mode = 'pan';
    if (this.mode === 'pan') {
      this.cam.scrollX = this.start.scrollX - dx / this.cam.zoom;
      this.cam.scrollY = this.start.scrollY - dy / this.cam.zoom;
    }
  }

  up(p) {
    this.pointers.delete(p.id);
    if (this.mode === 'pinch') {
      if (this.pointers.size === 0) this.mode = null;
      return;
    }
    if (this.mode === 'drag') { this.dragHandler.end(p.worldX, p.worldY); this.mode = null; return; }
    if (!this.mode && this.start && performance.now() - this.start.t < TAP_MS) {
      this.onTap?.(p.worldX, p.worldY, p);
    }
    this.mode = null;
  }

  wheel(p, _objs, _dx, dy) {
    const before = this.cam.getWorldPoint(p.x, p.y);
    this.userZoom *= dy > 0 ? 0.9 : 1.1;
    this.applyZoom();
    this.cam.preRender();
    const after = this.cam.getWorldPoint(p.x, p.y);
    this.cam.scrollX += before.x - after.x;
    this.cam.scrollY += before.y - after.y;
  }
}
