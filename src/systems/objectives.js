// =============================================================
// systems/objectives.js — the kinds of mission objectives.
//
// Each type says which event it listens to and whether an event
// counts toward it. To add a new objective type, add an entry.
//
// Objective examples (used in chapter mission lists):
//   { type: 'clear',   tag: 'dust', count: 6, zone: 'verandah', text: 'Sweep away dust' }
//   { type: 'clear',   object: 'crates', count: 2 }
//   { type: 'collect', item: 'chronicle_page', count: 3 }
//   { type: 'talk',    npc: 'karim' }
//   { type: 'puzzle',  puzzle: 'loom_sort' }
//   { type: 'read',    book: 'chronicle' }
//   { type: 'restore', building: 'kitchen' }
//   { type: 'cook',    item: 'cha' }          (item optional)
//   { type: 'eat' }
//   { type: 'decorate', count: 1 }
//   { type: 'door',    zone: 'hall' }          open the door into a zone
//   { type: 'flag',    flag: 'some_flag' }
//   { type: 'repair',  object: 'nb_fence', count: 6 }      fix things
//   { type: 'harvest', tag: 'sheaf', count: 3 }            tap a source
//   { type: 'project', object: 'nb_table' }                finish all stages
//   { type: 'move',    object: 'nb_chick', target: 'nest_area', count: 5 }
//   { type: 'give',    npc: 'hari', item: 'new_paddy' }
//   { type: 'craft',   item: 'payesh' }
// =============================================================

export const OBJECTIVE_TYPES = {
  clear: {
    event: 'object:cleared',
    matches: (o, e) =>
      (!o.tag || e.tags?.includes(o.tag)) &&
      (!o.object || e.type === o.object) &&
      (!o.zone || e.zone === o.zone),
  },
  collect: {
    event: 'item:gained',
    matches: (o, e) => e.item === o.item,
    amount: (o, e) => e.qty,
  },
  talk:     { event: 'npc:talked',        matches: (o, e) => e.npc === o.npc },
  puzzle:   { event: 'puzzle:solved',     matches: (o, e) => e.puzzle === o.puzzle },
  read:     { event: 'book:read',         matches: (o, e) => e.book === o.book },
  restore:  { event: 'building:restored', matches: (o, e) => !o.building || e.building === o.building },
  upgrade:  { event: 'building:upgraded', matches: (o, e) => !o.building || e.building === o.building },
  cook:     { event: 'food:cooked',       matches: (o, e) => !o.item || e.item === o.item },
  eat:      { event: 'food:eaten',        matches: (o, e) => !o.item || e.item === o.item },
  decorate: { event: 'decor:placed',      matches: (o, e) => !o.decor || e.type === o.decor },
  door:     { event: 'door:opened',       matches: (o, e) => !o.zone || e.zone === o.zone },
  chest:    { event: 'chest:opened',      matches: (o, e) => !o.object || e.type === o.object },
  flag:     { event: 'flag:set',          matches: (o, e) => e.flag === o.flag },

  // ---- added for event chapters ----
  repair:   { event: 'object:repaired', matches: (o, e) => objMatch(o, e) },
  harvest:  { event: 'object:harvested', matches: (o, e) => objMatch(o, e) },
  project:  { event: 'project:done', matches: (o, e) => objMatch(o, e) && (!o.id || e.id === o.id || e.id.startsWith(o.id + '-')) },
  move:     { event: 'object:moved', matches: (o, e) => objMatch(o, e) && (!o.target || e.target === o.target) },
  give:     { event: 'npc:gave', matches: (o, e) => e.npc === o.npc && (!o.item || e.items?.[o.item]) },
  craft:    { event: 'item:crafted', matches: (o, e) => !o.item || e.item === o.item },
};

/** Shared matcher: object type, tag and zone filters. */
function objMatch(o, e) {
  return (!o.object || e.type === o.object) && (!o.tag || e.tags?.includes(o.tag)) && (!o.zone || e.zone === o.zone);
}

/** Default text if an objective doesn't provide `text`. */
export function objectiveText(o) {
  if (o.text) return o.text;
  switch (o.type) {
    case 'clear': return `Clear ${o.tag ?? o.object ?? 'clutter'}`;
    case 'collect': return `Find ${o.item}`;
    case 'talk': return `Talk to ${o.npc}`;
    default: return o.type;
  }
}
