// =============================================================
// ui/panels/projectPanel.js — fill something in stages
// (feast table, nest, giant pumpkin, the festival stage at home).
//
//   openProject({ title, stages: [{ label, needs, energy, rewards }],
//                 getStage: () => n, onAdd: (i) => true/false })
// =============================================================

import { h, icon, clear } from '../dom.js';
import { openModal } from '../modal.js';
import { costList } from './buildingPanel.js';
import { canAfford } from '../../systems/inventory.js';
import * as energy from '../../systems/energy.js';
import { toList } from '../../systems/rewards.js';
import { itemIcon } from '../../data/items.js';
import { rewardChips } from '../dom.js';
import { play } from '../../core/audio.js';

export function openProject({ title, desc, stages, getStage, onAdd, icon: iconKey }) {
  return new Promise((resolve) => {
    const body = h('div', { class: 'project' });
    const m = openModal({ title, body, className: 'wide', onClose: resolve });

    function render() {
      clear(body);
      const n = getStage();
      body.append(h('div', { class: 'bp-head' },
        iconKey ? icon(iconKey, 110, 'bp-art') : null,
        h('div', {},
          desc ? h('p', {}, desc) : null,
          h('div', { class: 'stage-dots' }, stages.map((s, i) => h('span', { class: `dot ${i < n ? 'done' : i === n ? 'now' : ''}` }, i < n ? '✓' : String(i + 1)))))));

      if (n >= stages.length) {
        body.append(h('p', { class: 'center' }, h('b', {}, 'Complete!')));
        return;
      }
      const st = stages[n];
      const ok = canAfford(st.needs ?? {}) && (!st.energy || energy.current() >= st.energy);
      body.append(h('div', { class: 'bp-upgrade' },
        h('h4', {}, `Step ${n + 1} of ${stages.length}: ${st.label ?? 'Add'}`),
        st.text ? h('p', { class: 'muted' }, st.text) : null,
        costList({ ...(st.needs ?? {}), ...(st.energy ? { energy: st.energy } : {}) }),
        st.rewards ? h('div', { class: 'muted small' }, 'Reward:', rewardChips(toList(st.rewards), itemIcon)) : null,
        h('button', { class: 'btn primary big', disabled: !ok, onclick: () => {
          if (onAdd(n)) { play('item'); render(); }
        } }, ok ? (st.button ?? 'Add') : 'Not enough yet')));
    }
    render();
  });
}
