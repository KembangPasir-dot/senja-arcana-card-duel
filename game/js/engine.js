'use strict';
/* SENJA ARCANA rules engine: mana, summoning sickness, taunt walls, shields,
   poison, battlecries, fatigue, scoring and the win/loss check. */
const BOARD_LIMIT = 6;
const HAND_LIMIT = 9;

function sideOf(owner) { return owner === 'player' ? Duel.player : Duel.enemy; }
function foeOf(owner) { return owner === 'player' ? Duel.enemy : Duel.player; }

function startDuel() {
  drawCards('player', 4, true);
  drawCards('enemy', 4, true);
  Duel.turn = 1;
  beginTurn('player', true);
  pushLog('The duel begins. <b>' + Duel.enemy.name + '</b> watches from across the marble.');
  if (Duel.opponent.tauntLine) pushLog('“' + Duel.opponent.tauntLine + '”');
}

function beginTurn(owner, isFirstTurn) {
  const side = sideOf(owner);
  Duel.activeSide = owner;
  side.maxMana = Math.min(10, side.maxMana + 1);
  side.mana = side.maxMana;
  for (const minion of side.board) { minion.ready = true; minion.justPlayed = false; }
  if (!isFirstTurn) drawCards(owner, 1);
  if (owner === 'player') { Duel.combo = 0; Sound.turnBell(); }
}

function drawCards(owner, count, silent) {
  const side = sideOf(owner);
  for (let i = 0; i < count; i++) {
    if (!side.deck.length) {
      side.fatigue++;
      damageHero(owner, side.fatigue, 'Fatigue');
      pushLog('<b>' + side.name + '</b> is out of cards — fatigue bites for ' + side.fatigue + '.', 'log-bad');
      continue;
    }
    const cardId = side.deck.pop();
    if (side.hand.length < HAND_LIMIT) side.hand.push(cardId);
    else pushLog('<b>' + CARD_BY_ID[cardId].name + '</b> burns away — hand is full.', 'log-bad');
  }
  if (!silent && owner === 'player') Sound.drawCard();
}

function canPlayCard(owner, handIndex) {
  const side = sideOf(owner);
  const card = CARD_BY_ID[side.hand[handIndex]];
  return !!card && card.cost <= side.mana && side.board.length < BOARD_LIMIT && !Duel.over;
}

function playCardFromHand(owner, handIndex) {
  if (!canPlayCard(owner, handIndex)) return false;
  const side = sideOf(owner);
  const cardId = side.hand.splice(handIndex, 1)[0];
  const card = CARD_BY_ID[cardId];
  side.mana -= card.cost;
  const minion = makeMinion(cardId, owner);
  side.board.push(minion);
  if (owner === 'player') {
    Duel.combo++;
    Duel.bestCombo = Math.max(Duel.bestCombo, Duel.combo);
    Duel.score += card.cost * 10 + Duel.combo * 15;
    Sound.playCard();
  }
  pushLog('<b>' + side.name + '</b> plays <b>' + card.name + '</b> (' + card.attack + '/' + card.health + ').',
    owner === 'player' ? 'log-good' : '');
  resolveBattlecries(owner, minion);
  checkDuelEnd();
  return true;
}

function resolveBattlecries(owner, minion) {
  const side = sideOf(owner);
  const foe = foeOf(owner);
  for (const ability of minion.abilities) {
    if (ability === 'heal') {
      side.life = Math.min(side.maxLife, side.life + 3);
      pushLog('<b>' + minion.name + '</b> heals ' + side.name + ' for 3.', 'log-good');
      fxFloat('hero-' + owner, '+3', '#7dff9a'); Sound.healChime();
    } else if (ability === 'burn') {
      pushLog('<b>' + minion.name + '</b> burns ' + foe.name + ' for 2.');
      fxFloat('hero-' + (owner === 'player' ? 'enemy' : 'player'), '-2', '#ff9a3d');
      Sound.burnWhoosh();
      damageHero(owner === 'player' ? 'enemy' : 'player', 2, minion.name);
    } else if (ability === 'draw') {
      drawCards(owner, 1);
      pushLog('<b>' + minion.name + '</b> draws a card.');
    } else if (ability === 'rally') {
      for (const ally of side.board) if (ally.uid !== minion.uid) ally.attack += 1;
      pushLog('<b>' + minion.name + '</b> rallies the court: +1 attack to all allies.', 'log-good');
      fxBurst('minion-' + minion.uid, '#ffd76e');
    }
  }
}

function tauntWall(owner) {
  return sideOf(owner).board.filter(m => m.abilities.includes('taunt'));
}

/* Legal targets for an attacker: taunt minions first, else anything. */
function legalTargets(attackerOwner) {
  const foeOwner = attackerOwner === 'player' ? 'enemy' : 'player';
  const wall = tauntWall(foeOwner);
  if (wall.length) return wall.map(m => ({ type: 'minion', uid: m.uid }));
  return foeOf(attackerOwner).board.map(m => ({ type: 'minion', uid: m.uid }))
    .concat([{ type: 'hero', uid: foeOwner }]);
}

function findMinion(uid) {
  return Duel.player.board.concat(Duel.enemy.board).find(m => m.uid === uid) || null;
}

function damageMinion(minion, amount) {
  if (amount <= 0) return;
  if (minion.shieldUp) {
    minion.shieldUp = false;
    pushLog('<b>' + minion.name + '</b>\'s shield shatters!');
    fxFloat('minion-' + minion.uid, 'SHIELD', '#8ae8ff');
    Sound.shieldPop();
    return;
  }
  minion.health -= amount;
  fxFloat('minion-' + minion.uid, '-' + amount, '#ff5e7a');
  fxBurst('minion-' + minion.uid, '#ff8a5e');
}

function damageHero(owner, amount) {
  const side = sideOf(owner);
  side.life -= amount;
  if (amount > 0) {
    fxFloat('hero-' + owner, '-' + amount, '#ff5e7a');
    fxShakeTable();
    if (owner === 'player') Sound.heroHit();
  }
  checkDuelEnd();
}

function sweepDeadMinions() {
  for (const owner of ['player', 'enemy']) {
    const side = sideOf(owner);
    const dead = side.board.filter(m => m.health <= 0);
    for (const corpse of dead) {
      pushLog('<b>' + corpse.name + '</b> falls from the table.');
      fxBurst('minion-' + corpse.uid, '#e88aff');
      if (owner === 'enemy') Duel.score += 60 + corpse.attack * 12;
    }
    side.board = side.board.filter(m => m.health > 0);
  }
}

function attackWith(attackerUid, target) {
  const attacker = findMinion(attackerUid);
  if (!attacker || !attacker.ready || Duel.over) return false;
  const legal = legalTargets(attacker.owner);
  const isLegal = legal.some(t => t.type === target.type && String(t.uid) === String(target.uid));
  if (!isLegal) { showToast('A Taunt minion guards the way — attack it first!'); return false; }
  attacker.ready = false;
  const poisonBonus = attacker.abilities.includes('poison') ? 2 : 0;
  fxLunge(attackerUid, attacker.owner);
  Sound.attackHit();
  if (target.type === 'hero') {
    const foeOwner = attacker.owner === 'player' ? 'enemy' : 'player';
    const total = attacker.attack + poisonBonus;
    pushLog('<b>' + attacker.name + '</b> strikes <b>' + foeOf(attacker.owner).name + '</b> for ' + total + '.',
      attacker.owner === 'player' ? 'log-good' : 'log-bad');
    if (attacker.owner === 'player') {
      Duel.combo++; Duel.bestCombo = Math.max(Duel.bestCombo, Duel.combo);
      Duel.score += total * 25 + Duel.combo * 10;
    }
    damageHero(foeOwner, total);
  } else {
    const defender = findMinion(target.uid);
    if (!defender) return false;
    pushLog('<b>' + attacker.name + '</b> attacks <b>' + defender.name + '</b>.');
    damageMinion(defender, attacker.attack + poisonBonus);
    damageMinion(attacker, defender.attack);
    if (attacker.owner === 'player') Duel.score += 30;
    sweepDeadMinions();
  }
  Duel.selectedAttacker = null;
  checkDuelEnd();
  return true;
}

function endPlayerTurn() {
  if (Duel.over || Duel.activeSide !== 'player' || Duel.busy) return;
  Duel.selectedAttacker = null;
  Duel.selectedHand = null;
  if (Duel.mode === 'puzzle') { finishDuel(false, 'The turn ends — the puzzle line slipped away.'); return; }
  Duel.turn++;
  beginTurn('enemy');
  pushLog('<b>' + Duel.enemy.name + '</b> takes the turn.');
  renderDuel();
  runEnemyTurn();
}

function checkDuelEnd() {
  if (Duel.over) return;
  if (Duel.enemy.life <= 0 && Duel.player.life > 0) finishDuel(true);
  else if (Duel.player.life <= 0) finishDuel(false);
}

function finishDuel(playerWon, reason) {
  if (Duel.over) return;
  Duel.over = true;
  Duel.winner = playerWon ? 'player' : 'enemy';
  Duel.endReason = reason || '';
  if (playerWon) {
    Duel.score += 400 + Duel.player.life * 20 + Duel.bestCombo * 35;
    Sound.winFanfare();
  } else {
    Sound.loseDirge();
  }
  recordDuelResult(playerWon);
  setTimeout(() => showEndScreen(playerWon), 950);
}

function recordDuelResult(playerWon) {
  if (playerWon) {
    Profile.wins++;
    const stars = Duel.player.life >= 18 ? 3 : Duel.player.life >= 9 ? 2 : 1;
    if (Duel.mode === 'campaign' && Duel.campaignIndex >= 0) {
      const prev = Profile.campaignStars[Duel.campaignIndex] || 0;
      Profile.campaignStars[Duel.campaignIndex] = Math.max(prev, stars);
    }
    if (Duel.mode === 'puzzle' && Duel.puzzleIndex >= 0) Profile.puzzlesSolved[Duel.puzzleIndex] = true;
    Duel.levelledUp = awardXp(45 + Duel.bestCombo * 4);
  } else {
    Profile.losses++;
    Duel.levelledUp = awardXp(12);
  }
  Profile.bestScore = Math.max(Profile.bestScore, Duel.score);
  saveProfile();
}

/* Puzzle setup: a frozen board, full hand, one turn to find lethal. */
function setupPuzzleDuel(puzzle, puzzleIndex) {
  const opponent = { name: 'Puzzle Warden', title: puzzle.name, faction: 'star', seed: 55, hue: 275, life: puzzle.enemyLife, skill: 0 };
  newDuelState('puzzle', opponent, { puzzleIndex, lifeBonus: 0, exactLife: true, seed: 4242 });
  Duel.player.hand = puzzle.hand.slice();
  Duel.player.deck = buildFactionDeck(Profile.faction)
    .concat((puzzle.deckTop || []).slice().reverse());
  Duel.player.mana = puzzle.mana;
  Duel.player.maxMana = puzzle.mana;
  Duel.enemy.hand = ['star-0', 'star-1'];
  Duel.enemy.deck = buildFactionDeck('star');
  for (const [cardId, hp, ready] of puzzle.playerBoard) {
    const m = makeMinion(cardId, 'player'); m.health = hp; m.ready = ready; m.justPlayed = false;
    Duel.player.board.push(m);
  }
  for (const [cardId, hp, ready] of puzzle.enemyBoard) {
    const m = makeMinion(cardId, 'enemy'); m.health = hp; m.ready = ready; m.justPlayed = false;
    Duel.enemy.board.push(m);
  }
  Duel.turn = 1;
  pushLog('<b>Puzzle:</b> ' + puzzle.goal);
  pushLog('Win this turn — ending the turn fails the puzzle.');
}
