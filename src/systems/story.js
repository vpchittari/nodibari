// =============================================================
// systems/story.js — the "story director".
// Plays dialogues, decides what NPCs say and what story stations
// (loom, desk...) do, and shows mission/level/chapter popups in
// the right order.
// =============================================================

import { events } from '../core/events.js';
import { state, saveSoon } from '../core/state.js';
import { queue } from '../ui/modal.js';
import { playDialogue } from '../ui/panels/dialogue.js';
import { showMissionComplete, showLevelUp, showChapterComplete, showMissionStart } from '../ui/panels/rewardModal.js';
import { runPuzzle } from '../ui/puzzles/index.js';
import { openBook } from '../ui/panels/reader.js';
import { firstMatch, check } from './conditions.js';
import { grant } from './rewards.js';
import { setFlag } from './missions.js';
import * as inventory from './inventory.js';
import { toast } from '../ui/toast.js';
import { itemName, itemIcon } from '../data/items.js';

const dialogues = {};
let chapter = null; // the chapter currently being played (or null at home)
let homeStory = null;

export function registerDialogues(map) { Object.assign(dialogues, map); }
export function setHomeStory(def) { homeStory = def; registerDialogues(def.dialogues ?? {}); }
export function setChapter(ch) {
  chapter = ch;
  if (ch) registerDialogues(ch.dialogues ?? {});
}
export function currentTrack() { return chapter?.id ?? 'home'; }

/** Play a dialogue by id (queued after any open popup). */
export function dialogue(id) {
  const d = dialogues[id];
  if (!d) { console.warn('No dialogue', id); return Promise.resolve(); }
  const lines = Array.isArray(d) ? d : d.lines;
  return queue(async () => {
    await playDialogue(lines);
    if (!Array.isArray(d)) {
      if (d.rewards) grant(d.rewards);
      if (d.flag) setFlag(d.flag);
    }
  });
}

/** Tapping a character. */
export async function talk(npcId) {
  const list = chapter?.npcs?.[npcId] ?? homeStory?.npcs?.[npcId];
  const entry = firstMatch(list, currentTrack());
  // a character who wants something: { needs, needsText, consume, give, rewards, flag }
  if (entry?.needs && !inventory.canAfford(entry.needs)) {
    const missing = Object.entries(entry.needs).filter(([i, q]) => !inventory.has(i, q));
    await queue(() => playDialogue([{ who: entry.needsWho ?? npcId, text: entry.needsText ?? `Bring me ${missing.map(([i, q]) => `${q} ${itemName(i)}`).join(', ')}.` }]));
    events.emit('npc:talked', { npc: npcId });
    return;
  }
  if (entry?.dialogue) await dialogue(entry.dialogue);
  if (entry?.consume) {
    for (const [i, q] of Object.entries(entry.consume)) inventory.remove(i, q);
    events.emit('npc:gave', { npc: npcId, items: entry.consume });
  }
  if (entry?.give) grant({ items: entry.give });
  if (entry?.rewards) grant(entry.rewards);
  if (entry?.flag) setFlag(entry.flag);
  events.emit('npc:talked', { npc: npcId });
}

/**
 * Tapping a story station (chapter.stations[obj.id]).
 * Returns true if the station was "completed" (e.g. desk now shows the book).
 */
export async function useStation(obj) {
  const list = chapter?.stations?.[obj.id] ?? chapter?.stations?.[obj.type];
  const entry = firstMatch(list, currentTrack());
  events.emit('station:used', { station: obj.id, type: obj.type });
  if (!entry) return false;

  if (entry.needs && !inventory.canAfford(entry.needs)) {
    const missing = Object.entries(entry.needs).filter(([i, q]) => !inventory.has(i, q));
    await queue(() => playDialogue([{ who: 'nila', text: entry.needsText ?? `I still need: ${missing.map(([i, q]) => `${q} ${itemName(i)}`).join(', ')}.` }]));
    return false;
  }
  if (entry.say) { await queue(() => playDialogue([entry.say])); return false; }
  if (entry.dialogue) { await dialogue(entry.dialogue); return false; }
  if (entry.read) { await readBook(entry.read); return false; }
  if (entry.puzzle) {
    const def = chapter.puzzles[entry.puzzle];
    const solved = await queue(() => runPuzzle(def, entry.puzzle));
    if (!solved) return false;
    const s = entry.onSolve ?? {};
    if (s.consume) for (const [i, q] of Object.entries(s.consume)) inventory.remove(i, q);
    if (s.give) grant({ items: s.give });
    if (s.flag) setFlag(s.flag);
    events.emit('puzzle:solved', { puzzle: entry.puzzle });
    return !!s.done;
  }
  return false;
}

export async function readBook(bookId) {
  const book = chapter?.books?.[bookId];
  if (!book) return;
  await queue(() => openBook(book));
  setFlag(`read_${bookId}`);
  events.emit('book:read', { book: bookId });
}

// ---------------------------------------------------------------
// Popups that follow game events
// ---------------------------------------------------------------

events.on('mission:started', ({ track, mission }) => {
  if (mission.startDialogue) dialogue(mission.startDialogue);
  if (track.includes(':')) return; // side goals/tasks start quietly
  if (track !== 'home' || state.flags.homeIntroDone) queue(() => showMissionStart(mission));
});

events.on('mission:completed', ({ track, mission }) => {
  if (mission.endDialogue) dialogue(mission.endDialogue);
  queue(() => showMissionComplete(mission, track.includes(':') ? track.split(':')[1] : null));
});

events.on('level:up', ({ level, reward }) => {
  queue(() => showLevelUp(level, reward));
});

events.on('track:completed', ({ track }) => {
  if (!chapter || track !== chapter.id) return;
  const ch = chapter;
  const cs = state.chapters[ch.id];
  if (cs.status === 'complete') return;
  cs.status = 'complete';
  cs.completedAt = Date.now();
  if (ch.completeFlag) setFlag(ch.completeFlag);
  grant(ch.completeRewards, { silent: true });
  saveSoon();
  if (ch.completeDialogue) dialogue(ch.completeDialogue);
  queue(() => showChapterComplete(ch));
  events.emit('chapter:completed', { chapter: ch.id });
});

// Collection sets: tell the player when one is complete.
events.on('item:gained', ({ item }) => {
  import('./collections.js').then((c) => c.checkCompleted(item));
});

export { check };
export const _debug = { dialogues };
export function toastItem(item, qty) { toast(`+${qty} ${itemName(item)}`, { icon: itemIcon(item) }); }
