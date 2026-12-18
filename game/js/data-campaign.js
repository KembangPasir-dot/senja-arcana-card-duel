'use strict';
/* SENJA ARCANA courts: twelve campaign rivals, eight tournament seats,
   ten one-turn puzzle hands. Portraits are painted procedurally from seeds. */
const CAMPAIGN = [
  { name: 'Pippa Ember', title: 'Lantern Keeper', faction: 'ember', life: 18, skill: 0, seed: 11, hue: 24,
    tauntLine: 'Mind the lanterns, challenger!' },
  { name: 'Old Bram', title: 'Harbour Crab-Tamer', faction: 'tide', life: 20, skill: 0, seed: 23, hue: 190,
    tauntLine: 'The tide always collects its debts.' },
  { name: 'Sister Briar', title: 'Novice of Thorns', faction: 'thorn', life: 21, skill: 1, seed: 37, hue: 130,
    tauntLine: 'Every rose here bites back.' },
  { name: 'Theo Starling', title: 'Comet Chaser', faction: 'star', life: 22, skill: 1, seed: 41, hue: 285,
    tauntLine: 'Catch me before the sky does!' },
  { name: 'Madame Kiln', title: 'Furnace Duchess', faction: 'ember', life: 24, skill: 1, seed: 53, hue: 12,
    tauntLine: 'I bake champions for breakfast.' },
  { name: 'Captain Ruelle', title: 'Storm Admiral', faction: 'tide', life: 25, skill: 2, seed: 67, hue: 205,
    tauntLine: 'No harbour will shelter you.' },
  { name: 'The Hedge Knight', title: 'Rooted Oathkeeper', faction: 'thorn', life: 26, skill: 2, seed: 71, hue: 105,
    tauntLine: 'I have not moved in a hundred years.' },
  { name: 'Oracle Vesper', title: 'Reader of Dusk', faction: 'star', life: 27, skill: 2, seed: 83, hue: 262,
    tauntLine: 'I have already seen your last card.' },
  { name: 'General Cinder', title: 'Ashen Warlord', faction: 'ember', life: 29, skill: 2, seed: 89, hue: 4,
    tauntLine: 'The court burns or it bows.' },
  { name: 'Mother Abyss', title: 'Voice of the Deep', faction: 'tide', life: 30, skill: 3, seed: 97, hue: 225,
    tauntLine: 'Sink, little spark, sink.' },
  { name: 'King Verdigris', title: 'Thornveil Monarch', faction: 'thorn', life: 32, skill: 3, seed: 103, hue: 150,
    tauntLine: 'My garden grows over empires.' },
  { name: 'Empress Selene', title: 'Sovereign of Senja', faction: 'star', life: 34, skill: 3, seed: 127, hue: 312,
    tauntLine: 'Kneel to the last light, duelist.' },
];

const TOURNAMENT_SEATS = [
  { name: 'You', title: 'Challenger of Senja', faction: 'ember', seed: 7, hue: 38 },
  { name: 'Pippa Ember', title: 'Lantern Keeper', faction: 'ember', seed: 11, hue: 24 },
  { name: 'Captain Ruelle', title: 'Storm Admiral', faction: 'tide', seed: 67, hue: 205 },
  { name: 'Sister Briar', title: 'Novice of Thorns', faction: 'thorn', seed: 37, hue: 130 },
  { name: 'Oracle Vesper', title: 'Reader of Dusk', faction: 'star', seed: 83, hue: 262 },
  { name: 'General Cinder', title: 'Ashen Warlord', faction: 'ember', seed: 89, hue: 4 },
  { name: 'Mother Abyss', title: 'Voice of the Deep', faction: 'tide', seed: 97, hue: 225 },
  { name: 'Empress Selene', title: 'Sovereign of Senja', faction: 'star', seed: 127, hue: 312 },
];

/* Puzzle hands: fixed boards, one turn, find the lethal line.
   board entries are [cardId, currentHealth, readyToAttack] */
const PUZZLES = [
  { name: 'First Spark', goal: 'Rush minions attack at once. Deal 4 to the hero.',
    enemyLife: 4, mana: 3, hand: ['ember-3', 'ember-0'], playerBoard: [], enemyBoard: [] },
  { name: 'Through the Hedge', goal: 'The Hedge Wall guards its hero. Break through for lethal.',
    enemyLife: 6, mana: 5, hand: ['ember-5', 'ember-3'],
    playerBoard: [['ember-6', 2, true], ['ember-2', 3, true]], enemyBoard: [['thorn-4', 3, false]] },
  { name: 'Poisoned Gift', goal: 'Poison deals +2 when attacking. Find exactly lethal.',
    enemyLife: 6, mana: 4, hand: ['ember-0', 'thorn-0'], playerBoard: [['thorn-2', 3, true]], enemyBoard: [] },
  { name: 'Rally the Court', goal: 'Rally first, then strike with everyone.',
    enemyLife: 9, mana: 6, hand: ['star-10'],
    playerBoard: [['star-11', 6, true], ['star-3', 2, true]], enemyBoard: [] },
  { name: 'Burning Answer', goal: 'Your minions are walled off. Burn finds a way.',
    enemyLife: 2, mana: 3, hand: ['ember-5', 'ember-1'], playerBoard: [], enemyBoard: [['tide-4', 6, false]] },
  { name: 'Shield Breaker', goal: 'Pop the Aegis shield, clear the wall, finish the hero.',
    enemyLife: 6, mana: 3, hand: ['ember-5'],
    playerBoard: [['ember-11', 5, true], ['ember-6', 2, true], ['ember-0', 1, true]],
    enemyBoard: [['star-5', 5, false]] },
  { name: 'The Long Shot', goal: 'One poisoned assassin, no room for error.',
    enemyLife: 8, mana: 6, hand: ['thorn-10'], playerBoard: [['ember-6', 2, true]], enemyBoard: [] },
  { name: 'Starfall Landing', goal: 'The dragon arrives with Rush. Land it — ignore the Leviathan.',
    enemyLife: 11, mana: 9, hand: ['star-13', 'star-0'], playerBoard: [], enemyBoard: [['tide-11', 7, false]] },
  { name: 'Tide of Cards', goal: 'Draw into your finisher — you need every point.',
    enemyLife: 9, mana: 5, hand: ['tide-2', 'tide-3'], playerBoard: [['tide-7', 5, true]], enemyBoard: [],
    deckTop: ['ember-0'] },
  { name: 'Empress\'s Exam', goal: 'Rally, burn, rush and a broken hedge — everything, in one turn.',
    enemyLife: 11, mana: 10, hand: ['star-10', 'ember-0', 'ember-5'],
    playerBoard: [['star-11', 6, true], ['ember-6', 2, true]],
    enemyBoard: [['thorn-4', 3, false]] },
];

const DIFFICULTIES = {
  santai: { name: 'Santai', lifeBonus: -4, aiSkill: -1, note: 'Gentle rivals, shorter duels' },
  normal: { name: 'Normal', lifeBonus: 0, aiSkill: 0, note: 'The court as intended' },
  brutal: { name: 'Brutal', lifeBonus: 6, aiSkill: 1, note: 'Rivals trade like surgeons' },
};
