// =============================================================
// Nabanna festival — dialogue.
// Characters: nila, hari (Hari Kaka, the farmer), hen, narrator.
// =============================================================

export const DIALOGUES = {
  intro: [
    { who: 'narrator', text: 'A village near Sonargaon, on the morning of Nabanna — the festival of the new rice.' },
    { who: 'nila', text: 'The whole village smells of fresh paddy and woodsmoke. Hari Kaka invited me to the feast!' },
    { who: 'nila', text: 'But why is everyone running about? Let me find Hari Kaka by the ghat.' },
  ],
  hari_hello: {
    lines: [
      { who: 'hari', text: 'Nila-ma! Thank goodness you came. Our prize mother hen — Lakkhi — vanished before dawn!' },
      { who: 'hari', text: 'Her five chicks have scattered, and there is a feast to prepare. Nabanna without Lakkhi? Unthinkable.' },
      { who: 'nila', text: "Don't worry, Kaka. I'll look for clues. Hens leave feathers wherever they go." },
      { who: 'hari', text: 'Take these lanterns too. Hang them on your festival stage at home — Nabanna should glow!' },
    ],
    rewards: { items: { harvest_lantern: 4 } },
  },
  hari_idle: [{ who: 'hari', text: 'The new rice is the sweetest of the year, Nila-ma.' }],
  n2_end: [
    { who: 'nila', text: 'Four feathers — and they lead towards the paddy fields. The gate is shut, but I can open it.' },
  ],
  n3_end: [
    { who: 'nila', text: 'The fences are broken! Lakkhi must have slipped through. And look — the paddy is ready to cut.' },
  ],
  hari_paddy_need: [{ who: 'hari', text: 'Could you gather 5 bundles of new paddy from the sheaves? Nabanna begins with the first rice.' }],
  hari_paddy: {
    lines: [
      { who: 'hari', text: 'Five bundles of new paddy! The first offering of Nabanna. Bless you, ma.' },
      { who: 'hari', text: 'Here — milk and gur from my kitchen. You will need them for payesh and pitha.' },
      { who: 'hari', text: 'A farmer saw something white past the stream. But the old sanko bridge is broken.' },
    ],
  },
  n5_end: [
    { who: 'nila', text: 'The jackals are gone. No wonder Lakkhi ran — but she is not in the orchard.' },
    { who: 'nila', text: 'A fallen tree blocks the courtyard, where the feast table stands. First, the feast!' },
  ],
  n6_end: [
    { who: 'nila', text: 'Payesh, pitha and roasted mishti alu — the Nabanna table is set!' },
    { who: 'hari', text: 'Wonderful! And the children say they heard cheeping deep in the sugarcane maze...' },
  ],
  maze_intro: [
    { who: 'narrator', text: 'The sugarcane maze. Tall cane rustles on every side.' },
    { who: 'nila', text: "The harvest gate is closed. Custom says it opens when pots of new rice are set before it." },
  ],
  n8_end: [{ who: 'nila', text: 'Five pots of new rice before the gate. Now to open it.' }],
  hen_found: [
    { who: 'hen', text: 'Bok... bok bok?' },
    { who: 'nila', text: "Lakkhi! There you are. You've been looking for your chicks too, haven't you?" },
    { who: 'nila', text: "Let's bring them all home. I'll carry them here one by one." },
  ],
  hen_idle: [{ who: 'hen', text: 'Bok bok! (She looks very pleased.)' }],
  n11_end: [{ who: 'nila', text: 'One, two, three, four, five — every chick is safe. Now they need a proper nest.' }],
  finale: [
    { who: 'hari', text: 'Lakkhi and all five chicks, home for Nabanna! The whole village is celebrating you, Nila-ma.' },
    { who: 'nila', text: "And the feast smells wonderful. Thank you for having me, Kaka." },
    { who: 'hari', text: 'Take this basket for your own garden at Nodi Bari. A little of our Nabanna, for you.' },
    { who: 'narrator', text: "Festival complete! A Hen's Basket has been added to your decorations." },
  ],
};
