// =============================================================
// data/recipes.js — what the kitchen can cook.
//   food:        item id produced (data/items.js, category food)
//   inputs:      ingredients used
//   seconds:     cooking time
//   kitchenLevel minimum kitchen level
// =============================================================

export const RECIPES = {
  cha:        { food: 'cha',        inputs: { tea_leaves: 1, milk: 1 }, seconds: 30,  kitchenLevel: 1 },
  muri:       { food: 'muri',       inputs: { rice: 2 },                seconds: 60,  kitchenLevel: 1 },
  shingara:   { food: 'shingara',   inputs: { flour: 2, rice: 1 },      seconds: 120, kitchenLevel: 1 },
  jilapi:     { food: 'jilapi',     inputs: { flour: 2, gur: 2 },       seconds: 180, kitchenLevel: 2 },
  mishti_doi: { food: 'mishti_doi', inputs: { milk: 3, gur: 2 },        seconds: 300, kitchenLevel: 2 },
};
