// =============================================================
// systems/missions.js — mission tracking.
//
// Missions belong to a "track": the home track (data/homeTasks.js)
// and one track per chapter. A mission becomes active when all the
// missions in its `requires` list are done (default: the previous
// mission in the list). When all objectives are done it completes,
// gives rewards and starts the next ones.
//
// Mission format:
//   {
//     id: 'm1', title: 'Homecoming', desc: 'short story text',
//     objectives: [ { type, ..., count, text } ],   // systems/objectives.js
//     rewards: { coins, xp, pearls, energy, items: { bamboo: 2 } },
//     startDialogue: 'dialogue_id',   // optional, played when it starts
//     endDialogue: 'dialogue_id',     // optional, played when done
//     requires: ['m0'],               // optional
//   }
// =============================================================

import { state, saveSoon } from '../core/state.js';
import { events } from '../core/events.js';
import { OBJECTIVE_TYPES } from './objectives.js';
import { grant } from './rewards.js';

const tracks = new Map(); // trackId -> mission list

function trackState(trackId) {
  if (!state.missions[trackId]) state.missions[trackId] = { active: [], done: [], progress: {} };
  return state.missions[trackId];
}

/** Register a list of missions. Activates the first available ones. */
export function registerTrack(trackId, missions) {
  tracks.set(trackId, missions);
  activateAvailable(trackId);
}

export function getTrack(trackId) {
  return tracks.get(trackId) ?? [];
}

export function getMission(trackId, missionId) {
  return getTrack(trackId).find((m) => m.id === missionId);
}

export function isDone(trackId, missionId) {
  return trackState(trackId).done.includes(missionId);
}

export function isActive(trackId, missionId) {
  return trackState(trackId).active.includes(missionId);
}

export function isTrackComplete(trackId) {
  const list = getTrack(trackId);
  return list.length > 0 && list.every((m) => isDone(trackId, m.id));
}

/** Active missions with their objective progress, for the UI. */
export function activeMissions(trackId) {
  const ts = trackState(trackId);
  return ts.active
    .map((id) => getMission(trackId, id))
    .filter(Boolean)
    .map((m) => ({
      mission: m,
      objectives: m.objectives.map((o, i) => ({
        ...o,
        count: o.count ?? 1,
        progress: Math.min(o.count ?? 1, ts.progress[m.id]?.[i] ?? 0),
      })),
    }));
}

function requiresOf(trackId, m) {
  if (m.requires) return m.requires;
  const list = getTrack(trackId);
  const idx = list.indexOf(m);
  return idx > 0 ? [list[idx - 1].id] : [];
}

function activateAvailable(trackId) {
  const ts = trackState(trackId);
  for (const m of getTrack(trackId)) {
    if (ts.done.includes(m.id) || ts.active.includes(m.id)) continue;
    if (requiresOf(trackId, m).every((r) => ts.done.includes(r))) {
      ts.active.push(m.id);
      ts.progress[m.id] = ts.progress[m.id] ?? {};
      saveSoon();
      events.emit('mission:started', { track: trackId, mission: m });
      checkComplete(trackId, m); // e.g. objective already satisfied
    }
  }
}

/** Called for every game event; advances matching objectives. */
function onGameEvent(name, data) {
  for (const [trackId] of tracks) {
    const ts = trackState(trackId);
    for (const id of [...ts.active]) {
      const m = getMission(trackId, id);
      if (!m) continue;
      let changed = false;
      m.objectives.forEach((o, i) => {
        const type = OBJECTIVE_TYPES[o.type];
        if (!type || type.event !== name || !type.matches(o, data ?? {})) return;
        const need = o.count ?? 1;
        const cur = ts.progress[id][i] ?? 0;
        if (cur >= need) return;
        ts.progress[id][i] = Math.min(need, cur + (type.amount ? type.amount(o, data) : 1));
        changed = true;
      });
      if (changed) {
        saveSoon();
        events.emit('mission:progress', { track: trackId, mission: m });
        checkComplete(trackId, m);
      }
    }
  }
}

function checkComplete(trackId, m) {
  const ts = trackState(trackId);
  if (!ts.active.includes(m.id)) return;
  const done = m.objectives.every((o, i) => (ts.progress[m.id]?.[i] ?? 0) >= (o.count ?? 1));
  if (!done) return;
  ts.active = ts.active.filter((x) => x !== m.id);
  ts.done.push(m.id);
  state.flags[`mission_${trackId}_${m.id}`] = true;
  grant(m.rewards, { silent: true });
  saveSoon();
  events.emit('mission:completed', { track: trackId, mission: m });
  activateAvailable(trackId);
  if (isTrackComplete(trackId)) events.emit('track:completed', { track: trackId });
}

/** Debug helper: complete a mission instantly. */
export function forceComplete(trackId, missionId) {
  const m = getMission(trackId, missionId);
  const ts = trackState(trackId);
  if (!m || !ts.active.includes(missionId)) return;
  m.objectives.forEach((o, i) => { ts.progress[missionId][i] = o.count ?? 1; });
  checkComplete(trackId, m);
}

events.on('*', onGameEvent);

/** Set a story flag (also usable as an objective). */
export function setFlag(flag) {
  if (state.flags[flag]) return;
  state.flags[flag] = true;
  saveSoon();
  events.emit('flag:set', { flag });
}
