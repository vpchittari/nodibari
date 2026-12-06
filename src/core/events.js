// =============================================================
// core/events.js — a tiny event bus. Systems talk to each other
// through events instead of importing each other, which keeps
// every file independent.
//
//   events.on('object:cleared', (data) => { ... });
//   events.emit('object:cleared', { type: 'obj_dust', tags: ['dust'] });
//
// Event names used in the game (see README "Events"):
//   object:cleared, item:gained, item:spent, npc:talked,
//   station:used, puzzle:solved, book:read, building:restored,
//   building:upgraded, decor:placed, food:cooked, mission:started,
//   mission:completed, chapter:completed, level:up, energy:changed,
//   wallet:changed, inventory:changed, state:changed
// =============================================================

const listeners = new Map();

export const events = {
  on(name, fn) {
    if (!listeners.has(name)) listeners.set(name, new Set());
    listeners.get(name).add(fn);
    return () => this.off(name, fn);
  },
  off(name, fn) {
    listeners.get(name)?.delete(fn);
  },
  once(name, fn) {
    const off = this.on(name, (d) => { off(); fn(d); });
    return off;
  },
  emit(name, data) {
    listeners.get(name)?.forEach((fn) => {
      try { fn(data); } catch (e) { console.error(`[event ${name}]`, e); }
    });
    listeners.get('*')?.forEach((fn) => fn(name, data));
  },
};
