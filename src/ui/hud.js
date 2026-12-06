// =============================================================
// ui/hud.js — the always-visible bar: level, energy, money,
// side buttons and the mission tracker.
// =============================================================

import { h, icon, clear } from './dom.js';
import { events } from '../core/events.js';
import { state } from '../core/state.js';
import * as energy from '../systems/energy.js';
import * as progression from '../systems/progression.js';
import * as missions from '../systems/missions.js';
import { formatDuration } from '../core/time.js';
import { objectiveText } from '../systems/objectives.js';

let els = {};
let mode = { kind: 'home', track: 'home', title: '' };

export function initHud() {
  const top = h('div', { class: 'hud-top' },
    h('div', { class: 'hud-level', id: 'hud-level', title: 'Level' },
      h('div', { class: 'ring' }, h('span', { class: 'lvl' })),
      h('div', { class: 'xpbar' }, h('i'))),
    h('div', { class: 'hud-pill energy', id: 'hud-energy', onclick: () => events.emit('ui:open', 'energy') },
      icon('item_energy', 30),
      h('div', { class: 'ebar' }, h('i'), h('span', { class: 'val' })),
      h('span', { class: 'timer' })),
    h('div', { class: 'hud-pill', id: 'hud-coins', onclick: () => events.emit('ui:open', 'bag') }, icon('item_coin', 28), h('span', { class: 'val' })),
    h('div', { class: 'hud-pill', id: 'hud-pearls' }, icon('item_pearl', 28), h('span', { class: 'val' })),
    h('div', { class: 'hud-pill clearing', id: 'hud-clearing', style: { display: 'none' }, title: 'How much of this area you have cleared' }, h('span', { class: 'val' })),
  );

  const side = h('div', { class: 'hud-side' },
    sideBtn('btn-quests', 'ui_quest', 'Quests', () => events.emit('ui:open', 'quests')),
    sideBtn('btn-bag', 'ui_bag', 'Bag', () => events.emit('ui:open', 'bag')),
    sideBtn('btn-decorate', 'ui_decorate', 'Decorate', () => events.emit('ui:decorate')),
    sideBtn('btn-map', 'ui_map', 'Journey', () => events.emit('ui:open', 'journey')),
    sideBtn('btn-home', 'ui_home', 'Home', () => events.emit('ui:go-home')),
    sideBtn('btn-settings', 'ui_settings', 'Settings', () => events.emit('ui:open', 'settings')),
  );

  const tracker = h('div', { class: 'tracker', id: 'tracker' });
  const banner = h('div', { class: 'zone-banner', id: 'zone-banner' });

  const hud = document.getElementById('ui-hud');
  hud.append(top, side, tracker, banner);
  els = { top, side, tracker, banner };

  const refresh = () => refreshStats();
  ['energy:changed', 'wallet:changed', 'xp:changed', 'level:up', 'state:changed'].forEach((e) => events.on(e, refresh));
  ['mission:progress', 'mission:started', 'mission:completed'].forEach((e) => events.on(e, () => refreshTracker()));
  setInterval(() => { energy.tick(); refreshStats(); }, 1000);
  refreshStats();
}

function sideBtn(id, iconKey, label, fn) {
  return h('button', { class: 'side-btn', id, onclick: fn, title: label }, icon(iconKey, 40), h('span', {}, label));
}

/** 'home' or 'chapter' — changes which buttons and missions show. */
export function setHudMode(kind, { track, title } = {}) {
  mode = { kind, track: track ?? 'home', title: title ?? '' };
  document.getElementById('btn-decorate').style.display = kind === 'home' ? '' : 'none';
  document.getElementById('btn-home').style.display = kind === 'chapter' ? '' : 'none';
  refreshTracker();
}

export function showHud(show) {
  document.getElementById('ui-hud').style.display = show ? '' : 'none';
}

function refreshStats() {
  if (!els.top) return;
  const m = energy.max();
  const v = energy.current();
  const e = document.getElementById('hud-energy');
  e.querySelector('.ebar i').style.width = `${Math.min(100, (v / m) * 100)}%`;
  e.querySelector('.ebar i').classList.toggle('over', v > m);
  e.querySelector('.val').textContent = `${v} / ${m}`;
  e.querySelector('.timer').textContent = v >= m ? 'Full' : `+1 in ${formatDuration(energy.secondsToNext())}`;
  document.querySelector('#hud-coins .val').textContent = state.wallet.coins.toLocaleString();
  document.querySelector('#hud-pearls .val').textContent = state.wallet.pearls;
  const lv = document.getElementById('hud-level');
  lv.querySelector('.lvl').textContent = progression.level();
  lv.querySelector('.xpbar i').style.width = `${(progression.xp() / progression.xpToNext()) * 100}%`;
  lv.title = `Level ${progression.level()} — ${progression.xp()} / ${progression.xpToNext()} XP`;
}

/** Mission tracker in the top-left: current track's active missions. */
export function refreshTracker() {
  if (!els.tracker) return;
  clear(els.tracker);
  const tracks = mode.kind === 'chapter' ? [mode.track] : ['home'];
  for (const t of tracks) {
    for (const { mission, objectives } of missions.activeMissions(t)) {
      els.tracker.append(h('div', { class: 'track-card', onclick: () => events.emit('ui:open', 'quests') },
        h('div', { class: 'track-title' }, mission.title),
        objectives.map((o) => h('div', { class: `track-obj ${o.progress >= o.count ? 'done' : ''}` },
          h('span', { class: 'tick' }, o.progress >= o.count ? '✓' : '•'),
          h('span', {}, objectiveText(o)),
          o.count > 1 ? h('span', { class: 'cnt' }, ` ${o.progress}/${o.count}`) : null))));
    }
  }
}

/** Big zone name banner when entering a new area. */
export function showBanner(text, sub = '') {
  const b = els.banner;
  if (!b) return;
  clear(b).append(h('div', { class: 'big' }, text), sub ? h('div', { class: 'sub' }, sub) : null);
  b.classList.remove('show');
  void b.offsetWidth;
  b.classList.add('show');
}

/** Show "Cleared 34%" in chapters (null hides it). */
export function setClearing(pct) {
  const el = document.getElementById('hud-clearing');
  if (!el) return;
  el.style.display = pct === null || pct === undefined ? 'none' : '';
  el.querySelector('.val').textContent = `Cleared ${pct}%`;
}
