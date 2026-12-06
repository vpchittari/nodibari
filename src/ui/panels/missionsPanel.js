// =============================================================
// ui/panels/missionsPanel.js — the quest log.
// =============================================================

import { h, icon, rewardChips } from '../dom.js';
import { openModal } from '../modal.js';
import * as missions from '../../systems/missions.js';
import { objectiveText } from '../../systems/objectives.js';
import { toList } from '../../systems/rewards.js';
import { itemIcon } from '../../data/items.js';

/** @param sections [{ track, title }] */
export function openMissions(sections) {
  const body = h('div', { class: 'quests' });
  for (const s of sections) {
    const list = missions.getTrack(s.track);
    if (!list.length) continue;
    const done = list.filter((m) => missions.isDone(s.track, m.id)).length;
    body.append(h('h4', {}, `${s.title} `, h('span', { class: 'muted' }, `${done}/${list.length}`)));
    const active = missions.activeMissions(s.track);
    if (!active.length) body.append(h('p', { class: 'muted' }, done === list.length ? 'All done!' : 'Nothing right now.'));
    for (const { mission, objectives } of active) {
      body.append(h('div', { class: 'quest-card' },
        h('div', { class: 'quest-title' }, mission.title),
        mission.desc ? h('p', { class: 'muted' }, mission.desc) : null,
        h('ul', {}, objectives.map((o) => h('li', { class: o.progress >= o.count ? 'done' : '' },
          o.progress >= o.count ? '✓ ' : '○ ', objectiveText(o), o.count > 1 ? ` (${o.progress}/${o.count})` : ''))),
        h('div', { class: 'quest-rewards' }, h('span', { class: 'muted small' }, 'Rewards'), rewardChips(toList(mission.rewards), itemIcon))));
    }
  }
  openModal({ title: 'Quests', body, headerIcon: 'ui_quest' });
}
