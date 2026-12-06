// =============================================================
// ui/panels/settingsPanel.js — sound, save transfer, reset, and
// developer cheats when ?debug=1 is in the URL.
// =============================================================

import { h } from '../dom.js';
import { openModal } from '../modal.js';
import { state, saveSoon, exportSave, importSave, resetSave, saveNow } from '../../core/state.js';
import { SETTINGS } from '../../config/settings.js';
import { toast } from '../toast.js';
import * as energy from '../../systems/energy.js';
import * as inventory from '../../systems/inventory.js';
import * as progression from '../../systems/progression.js';
import { events } from '../../core/events.js';

export function openSettings() {
  const codeBox = h('textarea', { class: 'save-code', rows: 3, placeholder: 'Paste a save code here to load it' });
  const body = h('div', { class: 'settings' },
    h('label', { class: 'row' },
      h('input', { type: 'checkbox', ...(state.settings.sound ? { checked: true } : {}), onchange: (e) => { state.settings.sound = e.target.checked; saveSoon(); } }),
      ' Sound effects'),
    h('label', { class: 'row' }, 'Your name ',
      h('input', { type: 'text', value: state.player.name, maxlength: 16, onchange: (e) => { state.player.name = e.target.value || 'Nila'; saveSoon(); } })),
    h('h4', {}, 'Move your game between devices'),
    h('p', { class: 'muted small' }, 'Progress is saved in this browser. To continue on another device (Mac ↔ iPad), copy the save code, then paste it there and tap Load.'),
    codeBox,
    h('div', { class: 'row gap' },
      h('button', { class: 'btn', onclick: async () => {
        const code = exportSave();
        codeBox.value = code;
        codeBox.select();
        try { await navigator.clipboard.writeText(code); toast('Save code copied'); } catch { toast('Save code shown — copy it'); }
      } }, 'Copy save code'),
      h('button', { class: 'btn', onclick: () => {
        try { importSave(codeBox.value); location.reload(); } catch (e) { toast('That code did not work', { kind: 'bad' }); }
      } }, 'Load')),
    h('h4', {}, 'Danger zone'),
    h('button', { class: 'btn danger', onclick: () => {
      if (confirm('Start over? This deletes your progress on this device.')) { resetSave(); location.reload(); }
    } }, 'Start a new game'),
    SETTINGS.debug ? debugTools() : null,
    h('p', { class: 'muted small' }, `${SETTINGS.gameTitle} • add ?debug=1 to the address for test tools`),
  );
  openModal({ title: 'Settings', body, headerIcon: 'ui_settings' });
}

function debugTools() {
  return h('div', { class: 'debug' },
    h('h4', {}, 'Debug tools'),
    h('div', { class: 'row gap wrap' },
      h('button', { class: 'btn small', onclick: () => energy.add(500) }, '+500 energy'),
      h('button', { class: 'btn small', onclick: () => inventory.add('coins', 1000) }, '+1000 taka'),
      h('button', { class: 'btn small', onclick: () => inventory.add('pearls', 20) }, '+20 pearls'),
      h('button', { class: 'btn small', onclick: () => progression.addXp(progression.xpToNext()) }, 'Level up'),
      h('button', { class: 'btn small', onclick: () => {
        for (const id of ['bamboo', 'wood', 'rope', 'clay', 'cloth', 'brick', 'milk', 'tea_leaves', 'rice', 'flour', 'gur']) inventory.add(id, 10);
      } }, '+10 all materials'),
      h('button', { class: 'btn small', onclick: () => events.emit('debug:complete-mission') }, 'Complete current quest'),
      h('button', { class: 'btn small', onclick: () => { saveNow(); toast('Saved'); } }, 'Save now')));
}
