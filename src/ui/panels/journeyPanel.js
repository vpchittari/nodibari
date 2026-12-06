// =============================================================
// ui/panels/journeyPanel.js — the expedition map of Bengal.
// Each chapter is a pin; tap to set out.
// =============================================================

import { h, icon } from '../dom.js';
import { openModal } from '../modal.js';
import { CHAPTERS } from '../../chapters/index.js';
import { chapterStatus, canPlay } from '../../systems/expeditions.js';
import { events } from '../../core/events.js';

// A hand-drawn style map (rivers of the Bengal delta) drawn as SVG.
const MAP_SVG = `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
<defs><radialGradient id="pg" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#f4e6c4"/><stop offset="1" stop-color="#d9bf8c"/></radialGradient></defs>
<rect width="400" height="300" fill="url(#pg)"/>
<path d="M0 255 Q120 262 200 285 T400 270 L400 300 L0 300Z" fill="#9db7a8" opacity=".55"/>
<g fill="none" stroke="#6f9a91" stroke-linecap="round">
<path d="M20 40 Q90 70 120 120 T130 200 T110 290" stroke-width="5"/>
<path d="M150 20 Q200 80 230 110 T260 170 T250 290" stroke-width="6"/>
<path d="M330 10 Q300 60 290 110 T270 170" stroke-width="4"/>
<path d="M230 110 Q190 140 130 160" stroke-width="3"/>
<path d="M260 170 Q300 200 330 290" stroke-width="3"/>
</g>
<g fill="#7c9a5a" opacity=".35"><circle cx="60" cy="200" r="30"/><circle cx="320" cy="90" r="38"/><circle cx="180" cy="250" r="24"/></g>
<g font-family="Georgia,serif" fill="#6b4a2b" font-size="11" font-style="italic" opacity=".8">
<text x="150" y="40">Padma</text><text x="40" y="70">Bhagirathi–Hooghly</text><text x="300" y="40">Meghna</text><text x="140" y="292">Bay of Bengal</text>
</g>
<g stroke="#a07a4a" stroke-width="1" opacity=".5" fill="none"><circle cx="360" cy="250" r="22"/><path d="M360 224 L360 276 M334 250 L386 250"/></g>
<text x="356" y="222" font-family="Georgia,serif" font-size="10" fill="#6b4a2b">N</text>
</svg>`;

export function openJourney() {
  const map = h('div', { class: 'journey-map', html: MAP_SVG });
  const info = h('div', { class: 'journey-info' }, h('p', { class: 'muted' }, 'Choose an expedition.'));

  CHAPTERS.forEach((ch) => {
    const st = chapterStatus(ch);
    const pin = h('button', {
      class: `pin ${st.status} ${ch.type === 'event' ? 'event' : ''}`,
      style: { left: `${(ch.mapPos?.x ?? 0.5) * 100}%`, top: `${(ch.mapPos?.y ?? 0.5) * 100}%` },
      onclick: () => select(ch),
    }, h('span', { class: 'pin-n' }, ch.type === 'event' ? '★' : ch.number), h('span', { class: 'pin-label' }, ch.region));
    map.append(pin);
  });

  const m = openModal({ title: 'Journey', body: h('div', { class: 'journey' }, map, info), className: 'wide', headerIcon: 'ui_map' });

  function select(ch) {
    const st = chapterStatus(ch);
    info.replaceChildren(
      h('div', { class: 'ji-title' }, ch.type === 'event' ? `${ch.title}` : `Chapter ${ch.number}: ${ch.title}`,
        ch.type === 'event' ? h('span', { class: 'event-ribbon' }, 'Festival event') : null),
      ch.type === 'event' && ch.event ? h('div', { class: 'muted small' }, `${ch.event.start} → ${ch.event.end}${ch.event.enforceDates ? '' : ' (dates not enforced yet)'}`) : null,
      h('div', { class: 'muted' }, ch.region),
      h('p', {}, ch.blurb ?? ''),
      canPlay(ch)
        ? h('button', { class: 'btn primary big', onclick: () => { m.close(); events.emit('ui:start-chapter', ch.id); } },
          st.status === 'complete' ? 'Visit again' : st.status === 'active' ? 'Continue' : 'Set out')
        : h('div', { class: 'locked-note' }, icon('ui_lock', 22), st.reason ?? 'Locked'));
  }

  const firstPlayable = CHAPTERS.find((c) => chapterStatus(c).status === 'active' || chapterStatus(c).status === 'available') ?? CHAPTERS[0];
  select(firstPlayable);
}
