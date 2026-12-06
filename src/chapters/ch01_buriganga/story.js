// =============================================================
// Chapter 1 story text: dialogues and the book.
//
// A dialogue is a list of lines { who, text } (who = a key in
// data/characters.js), or an object:
//   { lines: [...], rewards: { items: { cha: 2 } }, flag: 'name' }
// rewards/flag are given when the dialogue ends.
// =============================================================

export const DIALOGUES = {
  intro: [
    { who: 'narrator', text: 'The great house of the Basaks. Its shutters have been closed for three monsoons.' },
    { who: 'nila', text: 'It smells of rain and old paper... just like Dadu.' },
    { who: 'nila', text: 'Karim Chacha must be on the verandah. Let me find him.' },
  ],

  karim_m1: [
    { who: 'karim', text: 'Nila-ma! Come, come. Mind your step — the verandah has not been swept since your Dadu left us.' },
    { who: 'karim', text: 'Before he passed, he made me promise: "Give Nila the chronicle." The book of our family, written by every Basak who sat at the loom.' },
    { who: 'nila', text: 'Then where is it, Chacha?' },
    { who: 'karim', text: 'The roof leaked in the great storm. The pages were scattered all over the house. One blew out here, by the pillars.' },
    { who: 'karim', text: 'Tap the dust and cobwebs to sweep them away. It takes energy — watch the bar at the top. Rest, or eat something, and it comes back.' },
  ],
  karim_idle: [
    { who: 'karim', text: 'This old house has good bones, Nila-ma. Just a little dust on them.' },
  ],
  karim_done: [
    { who: 'karim', text: 'My boat is tied at the ghat whenever you are ready for Calcutta.' },
  ],

  m1_end: [
    { who: 'nila', text: 'A page! "The Chronicle of the Basak Weavers" — in Dadu\'s own hand.' },
    { who: 'karim', text: 'Seven more, if I counted right. I have unbolted the door to the Baithak Khana, the great hall.' },
    { who: 'narrator', text: 'Tip: you can tap several things in a row — Nila will work through them in order.' },
  ],

  m2_end: [
    { who: 'nila', text: 'Four pages now... and Dadu\'s old chest still had a few coins in it.' },
    { who: 'nila', text: 'The courtyard door is open. The wind must have carried some pages outside.' },
  ],

  pishima_m3: {
    lines: [
      { who: 'pishima', text: 'Nila! Esho, ma — come here! Look at you, all dust and no food.' },
      { who: 'pishima', text: 'I brought you cha from the market. Drink it when you feel tired — open your bag and tap it.' },
      { who: 'pishima', text: 'Once the Rannaghor is rebuilt at home, I will cook for you every day. Shingara, jilapi, mishti doi...' },
      { who: 'nila', text: 'Thank you, Pishima. I think I saw something white under those wet leaves.' },
    ],
    rewards: { items: { cha: 2 } },
    flag: 'pishima_cha',
  },
  pishima_idle: [
    { who: 'pishima', text: 'Don\'t work on an empty stomach, ma. The kitchen at home can make you something.' },
  ],

  m3_end: [
    { who: 'nila', text: 'Six pages. The last ones must be in the weaving room — the tant ghor, where Dadu worked.' },
  ],

  m4_end: [
    { who: 'nila', text: 'Spools in the basket, shuttles in the box... and here, in the folds of cloth: Dadu\'s study key!' },
    { who: 'nila', text: 'All eight pages. Now I need something to bind them with.' },
  ],

  m5_end: [
    { who: 'nila', text: 'The chronicle is whole again. The cord, the covers, the pages — just as Dadu kept it.' },
  ],

  finale: [
    { who: 'nila', text: 'Seven threads... hidden across the land. And the first one is in Calcutta.' },
    { who: 'karim', text: 'Your Dadu always said the river remembers everything. The house is yours again, Nila-ma.' },
    { who: 'karim', text: 'When you are ready, my boat is at the ghat. Calcutta is only a steamer ride away.' },
    { who: 'narrator', text: 'Chapter 1 complete! Nodi Bari, the main house, has been restored. (+50 max energy)' },
  ],
};

export const BOOKS = {
  chronicle: {
    title: 'The Basak Chronicle',
    pages: [
      {
        heading: 'The City of Jahangirnagar',
        text: 'In the year 1610, the Mughal governor Islam Khan made Dhaka the capital of Bengal, and named it Jahangirnagar after the emperor Jahangir. Boats crowded the Buriganga — "the old Ganges" — carrying rice, salt, spices and cloth to the whole world.',
      },
      {
        heading: 'Woven Air',
        text: 'Our forefathers were weavers of muslin. The cotton was phuti karpas, grown on the banks of the Meghna and spun so fine the thread could hardly be seen. Travellers called our cloth "woven air". It was said a whole length of it could be drawn through a finger ring.',
      },
      {
        heading: 'The Names of the Cloth',
        text: 'Every cloth had a name. Abrawan — running water. Shabnam — evening dew, for laid on wet grass it vanished like dew. Malmal Khas, woven only for the emperor\'s court. And jamdani, with flowers woven right into the cloth.',
      },
      {
        heading: 'Forts and Caravanserais',
        text: 'Prince Shah Shuja raised the Bara Katra, a great caravanserai by the river, in the 1640s. Prince Muhammad Azam began Lalbagh Fort in 1678, and the governor Shaista Khan carried on the work — but it was left unfinished after his daughter, Pari Bibi, died.',
      },
      {
        heading: 'Merchants from Afar',
        text: 'Armenian, Portuguese, Dutch, French and English traders all came to Dhaka for its cloth. The Armenians built their church in Armanitola in 1781. In Shankhari Bazaar the conch-shell carvers worked from dawn to dusk.',
      },
      {
        heading: 'The Silent Looms',
        text: 'In the early 1700s the capital moved away to Murshidabad. Later came cheap machine-made cloth from the mills of Lancashire. One by one, the looms of Dhaka fell silent, and the secret of the finest muslin began to fade.',
      },
      {
        heading: 'A Note from Dadu',
        text: 'Nila — our ancestors feared the secret of abrawan would be lost forever. So they divided it into seven threads of knowledge, and gave each to a trusted friend in a distant place: from the river ghats of Calcutta to the mountains of the north.',
      },
      {
        heading: 'The First Thread',
        text: 'The first thread is kept by Bimala Debi, in a house by the Kumartuli ghat in Calcutta. Show her this chronicle and she will know you. Find all seven threads, and the looms of Nodi Bari will sing again. — your Dadu',
      },
    ],
  },
};
