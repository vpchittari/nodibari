// =============================================================
// ui/panels/rewardModal.js — "Quest complete!", "Level up!",
// "Chapter complete!" and "New quest" popups.
// =============================================================

import { h, icon, rewardChips } from '../dom.js';
import { openModal } from '../modal.js';
import { toList } from '../../systems/rewards.js';
import { itemIcon } from '../../data/items.js';
import { play } from '../../core/audio.js';
import { objectiveText } from '../../systems/objectives.js';

function celebrate(title, subtitle, rewards, button = 'Collect', art = 'fx_sparkle') {
  play('success');
  const list = toList(rewards);
  return new Promise((resolve) => {
    const m = openModal({
      className: 'celebrate',
      closable: false,
      body: h('div', { class: 'celebrate-body' },
        h('div', { class: 'rays' }),
        icon(art, 96, 'hero'),
        h('div', { class: 'celebrate-title' }, title),
        subtitle ? h('div', { class: 'celebrate-sub' }, subtitle) : null,
        list.length ? rewardChips(list, itemIcon) : null,
        h('button', { class: 'btn primary big', onclick: () => m.close() }, button)),
      onClose: resolve,
    });
  });
}

export function showMissionComplete(mission, kind) {
  const title = kind === 'goals' ? 'Goal reached!' : kind === 'tasks' ? 'Task done!' : 'Quest complete!';
  return celebrate(title, mission.title, mission.rewards, 'Collect', 'ui_quest');
}

export function showLevelUp(level, reward) {
  return celebrate(`Level ${level}!`, 'Your energy has been refilled.', reward, 'Wonderful', 'item_xp');
}

export function showChapterComplete(ch) {
  const title = ch.type === 'event' ? 'Festival complete!' : `Chapter ${ch.number} complete!`;
  return celebrate(title, ch.title, ch.completeRewards, 'Return home', ch.completeIcon ?? 'item_chronicle');
}

/** A small "new quest" card that slides in (doesn't wait for a tap). */
export function showMissionStart(mission) {
  const layer = document.getElementById('ui-fx');
  const card = h('div', { class: 'quest-toast' },
    icon('ui_quest', 44),
    h('div', {},
      h('div', { class: 'qt-label' }, 'New quest'),
      h('div', { class: 'qt-title' }, mission.title),
      h('div', { class: 'qt-desc' }, mission.objectives.map((o) => objectiveText(o)).join(' • '))));
  layer.append(card);
  requestAnimationFrame(() => card.classList.add('show'));
  setTimeout(() => { card.classList.remove('show'); setTimeout(() => card.remove(), 400); }, 3600);
  return new Promise((r) => setTimeout(r, 400));
}

/** Gift for clearing part of a level (20% / 50% / 70% / 100%). */
export function showClearReward(levelName, r) {
  return celebrate(`${r.pct}% cleared!`, r.title ?? levelName, r.rewards, 'Open gift', r.icon ?? 'obj_chest_ornate_open');
}
