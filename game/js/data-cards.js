'use strict';
/* SENJA ARCANA card pool: 60 original cards, four dusk factions of fifteen.
   Tuple: [name, cost, attack, health, abilities, creature kind, flavour] */
const FACTIONS = {
  ember: { name: 'Ember Court', sigil: '🔥', style: 'Burn bright, strike first',
    sky: ['#ffd76e', '#f0763a', '#a81e3a'], land: '#5e1428', accent: '#ffb347' },
  tide: { name: 'Tidebound', sigil: '🌊', style: 'Heal, draw, outlast the storm',
    sky: ['#b8f4e8', '#1e9ec7', '#0d2a6e'], land: '#0a2a4a', accent: '#4ae8d8' },
  thorn: { name: 'Thornveil', sigil: '🌿', style: 'Taunt walls and poisoned thorns',
    sky: ['#d8ffb8', '#3aa85e', '#2a1e5e'], land: '#14281e', accent: '#8ae85e' },
  star: { name: 'Starfall', sigil: '✦', style: 'Shields, rallying starlight, giants',
    sky: ['#ffb8f4', '#8e3ae8', '#1e0d4a'], land: '#24103f', accent: '#e88aff' },
};

const ABILITY_TEXT = {
  taunt: '<b>Taunt</b> — attack this first.',
  rush: '<b>Rush</b> — attacks at once.',
  shield: '<b>Shield</b> — ignores first hit.',
  heal: '<b>Heal</b> — restore 3 hero life.',
  burn: '<b>Burn</b> — 2 damage to enemy hero.',
  draw: '<b>Draw</b> — draw a card.',
  poison: '<b>Poison</b> — +2 attack damage.',
  rally: '<b>Rally</b> — allies gain +1 attack.',
};

const CARD_ROWS = {
  ember: [
    ['Cinder Imp', 1, 2, 1, 'rush', 'sprite', 'First to the feast, last to leave.'],
    ['Lantern Fox', 1, 1, 3, 'draw', 'beast', 'It carries tomorrow in its tail.'],
    ['Ember Squire', 2, 2, 3, '', 'knight', 'His sword is still warm from the forge.'],
    ['Coal Hound', 2, 3, 2, 'rush', 'beast', 'It fetches burning sticks.'],
    ['Kiln Golem', 3, 2, 5, 'taunt', 'golem', 'The kiln walks when the court sleeps.'],
    ['Flame Dancer', 3, 3, 3, 'burn', 'mage', 'Every step leaves a signature.'],
    ['Ash Archer', 3, 4, 2, '', 'archer', 'Arrows tipped with yesterday.'],
    ['Magma Knight', 4, 4, 5, 'taunt', 'knight', 'Armour poured, not forged.'],
    ['Pyre Phoenix', 4, 3, 4, 'heal', 'phoenix', 'It returns kinder each dusk.'],
    ['Brand Witch', 5, 5, 4, 'burn draw', 'mage', 'She reads futures in cinders.'],
    ['Furnace Giant', 5, 4, 7, 'taunt', 'golem', 'A door that learned to walk.'],
    ['Solar Lancer', 6, 6, 5, 'rush', 'knight', 'Charges at the speed of sunset.'],
    ['Inferno Herald', 6, 5, 6, 'rally', 'mage', 'The court rises when she speaks.'],
    ['Duskfire Dragon', 8, 8, 8, 'burn', 'dragon', 'It hoards the last light of day.'],
    ['Queen of Embers', 9, 9, 9, 'rally shield', 'mage', 'All fires answer to her name.'],
  ],
  tide: [
    ['Puddle Sprite', 1, 1, 2, 'heal', 'sprite', 'Small rain, big heart.'],
    ['Reef Crab', 1, 1, 4, 'taunt', 'beast', 'The reef wears him as a hat.'],
    ['Tide Caller', 2, 2, 2, 'draw', 'mage', 'The sea always answers twice.'],
    ['Foam Runner', 2, 3, 2, 'rush', 'beast', 'Runs on the skin of waves.'],
    ['Coral Guardian', 3, 2, 6, 'taunt', 'golem', 'A garden that guards itself.'],
    ['Mist Archer', 3, 3, 4, '', 'archer', 'You hear the arrow, not the bow.'],
    ['Pearl Mender', 3, 2, 4, 'heal', 'mage', 'Stitches sailors and sails alike.'],
    ['Wave Knight', 4, 4, 5, 'shield', 'knight', 'His shield is a held breath of sea.'],
    ['Storm Eel', 4, 5, 3, 'poison', 'serpent', 'Lightning with a grudge.'],
    ['Harbour Whale', 5, 4, 8, 'taunt heal', 'whale', 'Ships rest in its shadow.'],
    ['Current Dancer', 5, 5, 5, 'draw', 'mage', 'She waltzes upstream.'],
    ['Abyss Leviathan', 6, 6, 7, '', 'serpent', 'The deep keeps its own court.'],
    ['Moonlit Siren', 6, 4, 6, 'heal draw', 'mage', 'Her song mends what storms break.'],
    ['Tempest Dragon', 8, 7, 9, 'shield', 'dragon', 'Rain follows it like a courtier.'],
    ['Admiral of Tides', 9, 8, 10, 'rally heal', 'knight', 'Every harbour flies her flag.'],
  ],
  thorn: [
    ['Sprout Imp', 1, 2, 2, '', 'sprite', 'Grows faster than trouble.'],
    ['Briar Pup', 1, 1, 3, 'poison', 'beast', 'Pet with gloves.'],
    ['Thorn Archer', 2, 2, 3, 'poison', 'archer', 'Every arrow is a seed.'],
    ['Mossback Boar', 2, 3, 3, '', 'beast', 'The forest rides on his back.'],
    ['Hedge Wall', 3, 1, 7, 'taunt', 'tree', 'It has never once stepped aside.'],
    ['Venom Dryad', 3, 3, 3, 'poison', 'mage', 'Sweet voice, bitter sap.'],
    ['Root Knight', 4, 3, 6, 'taunt', 'knight', 'Planted at his post a century ago.'],
    ['Night Panther', 4, 5, 3, 'rush', 'beast', 'Dusk with claws.'],
    ['Spore Shaman', 4, 3, 5, 'draw heal', 'mage', 'Breathes out whole meadows.'],
    ['Ancient Treant', 5, 4, 8, 'taunt', 'tree', 'Older than the court, kinder too.'],
    ['Thornveil Assassin', 5, 6, 3, 'poison rush', 'archer', 'One thorn is enough.'],
    ['Briar Hydra', 6, 5, 7, 'poison', 'serpent', 'Cut one vine, two opinions grow.'],
    ['Elder Druid', 6, 4, 7, 'heal rally', 'mage', 'The grove votes; he counts.'],
    ['Verdant Dragon', 8, 8, 9, 'taunt', 'dragon', 'A forest that learned to fly.'],
    ['Mother of Thorns', 9, 9, 10, 'poison taunt', 'mage', 'Every garden is her courtroom.'],
  ],
  star: [
    ['Falling Spark', 1, 2, 1, 'rush', 'sprite', 'A wish with momentum.'],
    ['Comet Kitten', 1, 1, 2, 'draw', 'beast', 'Chases its own tail of light.'],
    ['Star Squire', 2, 2, 3, 'shield', 'knight', 'Polishes constellations nightly.'],
    ['Moon Archer', 2, 3, 2, '', 'archer', 'Aims by yesterday\'s moon.'],
    ['Nebula Sprite', 3, 3, 4, 'draw', 'sprite', 'Born in a purple sigh.'],
    ['Aegis Knight', 3, 2, 5, 'taunt shield', 'knight', 'Two walls, one promise.'],
    ['Meteor Brute', 4, 5, 4, '', 'golem', 'Arrived loudly, stayed politely.'],
    ['Oracle of Dusk', 4, 3, 5, 'draw heal', 'mage', 'Reads the sky like a letter.'],
    ['Void Serpent', 5, 5, 5, 'poison', 'serpent', 'It swims between stars.'],
    ['Constellation Bear', 5, 4, 7, 'taunt', 'beast', 'A map that growls.'],
    ['Nova Herald', 6, 5, 6, 'rally', 'mage', 'Announces dawns that have not happened.'],
    ['Eclipse Knight', 6, 6, 6, 'shield', 'knight', 'Half sun, half shadow, all oath.'],
    ['Galaxy Whale', 7, 6, 9, 'heal', 'whale', 'Carries oceans between worlds.'],
    ['Starfall Dragon', 8, 9, 8, 'rush', 'dragon', 'It lands where wishes are made.'],
    ['Empress of Stars', 10, 10, 11, 'rally shield', 'mage', 'The night sky is her guest list.'],
  ],
};

const ALL_CARDS = [];
for (const factionKey of Object.keys(CARD_ROWS)) {
  CARD_ROWS[factionKey].forEach((row, index) => {
    ALL_CARDS.push({
      id: factionKey + '-' + index, faction: factionKey, name: row[0], cost: row[1],
      attack: row[2], health: row[3],
      abilities: row[4] ? row[4].split(' ') : [], kind: row[5], flavour: row[6],
      unlockLevel: row[1] >= 8 ? 6 : row[1] >= 6 ? 4 : row[1] >= 4 ? 2 : 1,
    });
  });
}
const CARD_BY_ID = {};
for (const card of ALL_CARDS) CARD_BY_ID[card.id] = card;

/* A 30-card deck: two copies of the faction's twelve leanest cards,
   plus six splash cards borrowed from the next court. */
function buildFactionDeck(factionKey) {
  const keys = Object.keys(CARD_ROWS);
  const splashKey = keys[(keys.indexOf(factionKey) + 1) % keys.length];
  const deck = [];
  ALL_CARDS.filter(c => c.faction === factionKey).slice(0, 12)
    .forEach(c => { deck.push(c.id, c.id); });
  ALL_CARDS.filter(c => c.faction === splashKey).slice(2, 8)
    .forEach(c => deck.push(c.id));
  return deck;
}

function abilityText(card) {
  if (!card.abilities.length) return '<i>' + card.flavour + '</i>';
  return card.abilities.map(a => ABILITY_TEXT[a]).join('<br>');
}
