'use strict';
/* SENJA ARCANA state: the duelist profile (level, stars, unlocks) and the
   live duel state. Profile persists in localStorage; duels are in-memory. */
const PROFILE_KEY = 'senja-arcana-profile-v1';

function freshProfile() {
  return {
    level: 1, xp: 0, wins: 0, losses: 0, bestScore: 0, endlessBest: 0,
    campaignStars: {}, puzzlesSolved: {}, tournamentCrowns: 0,
    faction: 'ember', difficulty: 'normal',
  };
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return Object.assign(freshProfile(), JSON.parse(raw));
  } catch (err) { /* private mode: play with a fresh profile */ }
  return freshProfile();
}

function saveProfile() {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(Profile)); } catch (err) { /* ignore */ }
}

let Profile = loadProfile();

function xpForNextLevel(level) { return 60 + level * 40; }

function awardXp(amount) {
  Profile.xp += amount;
  let levelled = false;
  while (Profile.xp >= xpForNextLevel(Profile.level) && Profile.level < 10) {
    Profile.xp -= xpForNextLevel(Profile.level);
    Profile.level++;
    levelled = true;
  }
  saveProfile();
  return levelled;
}

function unlockedCardCount() {
  return ALL_CARDS.filter(c => c.unlockLevel <= Profile.level).length;
}

/* Deterministic little RNG so screenshot states and shuffles can be seeded. */
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function nextRandom() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(list, rng) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
  }
  return copy;
}

let minionUid = 1;
function makeMinion(cardId, owner) {
  const card = CARD_BY_ID[cardId];
  return {
    uid: minionUid++, cardId, owner, name: card.name,
    attack: card.attack, health: card.health, maxHealth: card.health,
    abilities: card.abilities.slice(),
    shieldUp: card.abilities.includes('shield'),
    ready: card.abilities.includes('rush'),
    justPlayed: true,
  };
}

function makeSide(name, title, faction, seed, hue, life, deckIds, rng) {
  return {
    name, title, faction, seed, hue,
    life, maxLife: life, mana: 0, maxMana: 0,
    deck: shuffled(deckIds, rng), hand: [], board: [], fatigue: 0,
  };
}

/* The one live duel. mode: quick | campaign | tournament | puzzle | endless */
let Duel = null;

function newDuelState(mode, opponent, options) {
  const opts = options || {};
  const rng = makeRng(opts.seed || (Date.now() % 2147483647));
  const difficulty = DIFFICULTIES[Profile.difficulty];
  const enemyLife = Math.max(opts.exactLife ? 1 : 8,
    (opponent.life || 24) + (opts.lifeBonus != null ? opts.lifeBonus : difficulty.lifeBonus));
  Duel = {
    mode, opponent, rng, turn: 0, activeSide: 'player', over: false, winner: null,
    score: 0, combo: 0, bestCombo: 0, log: [],
    selectedAttacker: null, selectedHand: null, busy: false,
    campaignIndex: opts.campaignIndex != null ? opts.campaignIndex : -1,
    puzzleIndex: opts.puzzleIndex != null ? opts.puzzleIndex : -1,
    endlessRound: opts.endlessRound || 1,
    aiSkill: Math.max(0, (opponent.skill || 1) + difficulty.aiSkill),
    player: makeSide('You', 'Challenger of Senja', Profile.faction, 7, 38,
      opts.playerLife || 26, buildFactionDeck(Profile.faction), rng),
    enemy: makeSide(opponent.name, opponent.title, opponent.faction, opponent.seed, opponent.hue,
      enemyLife, buildFactionDeck(opponent.faction), rng),
  };
  return Duel;
}

function pushLog(html, kind) {
  Duel.log.unshift({ html, kind: kind || '' });
  if (Duel.log.length > 14) Duel.log.pop();
}
