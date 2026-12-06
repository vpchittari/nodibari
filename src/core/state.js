// =============================================================
// core/state.js — the player's save data, plus save/load.
//
// Systems read and change `state` directly, then call saveSoon().
// The save lives in the browser (localStorage) on each device.
// Use exportSave()/importSave() to move it between Mac and iPad.
// =============================================================

import { SETTINGS } from '../config/settings.js';
import { BALANCE } from '../config/balance.js';
import { events } from './events.js';

/** What a brand-new game looks like. */
export function freshState() {
  return {
    version: 1,
    createdAt: Date.now(),
    player: { name: 'Nila', level: 1, xp: 0 },
    wallet: { coins: 60, pearls: 3 },
    energy: { value: BALANCE.energy.startEnergy, lastTick: Date.now() },
    inventory: { tea_leaves: 3, milk: 3, rice: 4, cha: 1 }, // itemId -> quantity
    collectionsClaimed: {},   // collectionId -> true
    home: {
      buildings: {},          // buildingId -> { level, prodStart, cook }
      decor: [],              // placed: [{ uid, type, x, y }]
      decorStore: {},         // bought but not placed: type -> count
      objects: {},            // home obstacles: id -> { cleared, taps }
      avatar: null,
    },
    chapters: {},             // chapterId -> { status, objects, avatar, openedDoors }
    missions: {},             // trackId -> { done: [], active: [], progress: {} }
    flags: {},                // story flags: flagName -> true
    daily: { lastClaim: null },
    settings: { sound: SETTINGS.sound },
  };
}

export let state = freshState();
let saveTimer = null;

export function load() {
  try {
    const raw = localStorage.getItem(SETTINGS.saveKey);
    if (raw) {
      state = Object.assign(freshState(), JSON.parse(raw));
      return true;
    }
  } catch (e) {
    console.warn('Could not load save', e);
  }
  state = freshState();
  return false;
}

export function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = null;
  try {
    localStorage.setItem(SETTINGS.saveKey, JSON.stringify(state));
  } catch (e) {
    console.warn('Could not save', e);
  }
}

/** Save shortly (batches many changes into one write). */
export function saveSoon() {
  events.emit('state:changed');
  if (saveTimer) return;
  saveTimer = setTimeout(saveNow, 800);
}

export function resetSave() {
  localStorage.removeItem(SETTINGS.saveKey);
  state = freshState();
}

/** A copy-pasteable text code containing the whole save. */
export function exportSave() {
  saveNow();
  const json = JSON.stringify(state);
  return btoa(unescape(encodeURIComponent(json)));
}

export function importSave(code) {
  const json = decodeURIComponent(escape(atob(code.trim())));
  const data = JSON.parse(json);
  if (!data || !data.player) throw new Error('Not a Monsoon Trails save code');
  state = Object.assign(freshState(), data);
  saveNow();
}

// Save when the tab is hidden / app is closed.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveNow();
});
window.addEventListener('pagehide', saveNow);
