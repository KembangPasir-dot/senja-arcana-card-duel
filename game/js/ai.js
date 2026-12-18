'use strict';
/* SENJA ARCANA rival AI: plays its curve, respects taunt, trades when the
   maths favours it, and goes for the hero when lethal is on the table.
   Skill 0 wanders, skill 3 plays like a court champion. */
function aiChoosePlay() {
  const side = Duel.enemy;
  const playable = side.hand
    .map((cardId, index) => ({ cardId, index, card: CARD_BY_ID[cardId] }))
    .filter(entry => entry.card.cost <= side.mana && side.board.length < BOARD_LIMIT);
  if (!playable.length) return -1;
  if (Duel.aiSkill === 0 && Duel.rng() < 0.35) {
    return playable[Math.floor(Duel.rng() * playable.length)].index;
  }
  playable.sort((a, b) => (b.card.cost + b.card.attack * 0.4) - (a.card.cost + a.card.attack * 0.4));
  return playable[0].index;
}

function aiScoreTarget(attacker, target) {
  if (target.type === 'hero') {
    const lethal = attacker.attack + (attacker.abilities.includes('poison') ? 2 : 0) >= Duel.player.life;
    return lethal ? 1000 : 40 + attacker.attack * 4;
  }
  const defender = findMinion(target.uid);
  if (!defender) return -999;
  const dealt = attacker.attack + (attacker.abilities.includes('poison') ? 2 : 0);
  const kills = dealt >= defender.health && !defender.shieldUp;
  const dies = defender.attack >= attacker.health && !attacker.shieldUp;
  let score = defender.attack * 6 + defender.health * 2;
  if (kills && !dies) score += 70;
  if (kills && dies) score += defender.attack >= attacker.attack ? 34 : 8;
  if (!kills && dies) score -= 46;
  if (defender.abilities.includes('taunt')) score += 26;
  if (defender.abilities.includes('poison')) score += 14;
  return score;
}

function aiChooseAttack(attacker) {
  const targets = legalTargets('enemy');
  if (!targets.length) return null;
  if (Duel.aiSkill === 0 && Duel.rng() < 0.45) {
    return targets[Math.floor(Duel.rng() * targets.length)];
  }
  let best = null;
  let bestScore = -Infinity;
  for (const target of targets) {
    const score = aiScoreTarget(attacker, target) + Duel.rng() * (Duel.aiSkill >= 3 ? 2 : 14);
    if (score > bestScore) { bestScore = score; best = target; }
  }
  if (Duel.aiSkill >= 2 && best && best.type === 'minion' && bestScore < 0 &&
      !tauntWall('player').length) {
    return { type: 'hero', uid: 'player' };
  }
  return best;
}

function runEnemyTurn() {
  Duel.busy = true;
  renderDuel();
  /* Count how many cards the rival can afford, on local copies only;
     the animated steps below then play them for real, one by one. */
  let simMana = Duel.enemy.mana;
  let simBoard = Duel.enemy.board.length;
  const simHand = Duel.enemy.hand.slice();
  let playsPlanned = 0;
  while (playsPlanned < 6 && simBoard < BOARD_LIMIT) {
    const affordable = simHand.map(id => CARD_BY_ID[id]).filter(c => c.cost <= simMana);
    if (!affordable.length) break;
    affordable.sort((a, b) => b.cost - a.cost);
    simMana -= affordable[0].cost;
    simHand.splice(simHand.indexOf(affordable[0].id), 1);
    simBoard++;
    playsPlanned++;
  }
  let delay = 700;
  for (let i = 0; i < playsPlanned; i++) {
    setTimeout(() => {
      if (Duel.over) return;
      const index = aiChoosePlay();
      if (index >= 0) playCardFromHand('enemy', index);
      renderDuel();
    }, delay);
    delay += 640;
  }
  setTimeout(function attackPhase() {
    if (Duel.over) { Duel.busy = false; return; }
    const ready = Duel.enemy.board.filter(m => m.ready && m.attack > 0);
    if (!ready.length) { finishEnemyTurn(); return; }
    const attacker = ready[0];
    const target = aiChooseAttack(attacker);
    if (target) attackWith(attacker.uid, target);
    else attacker.ready = false;
    renderDuel();
    setTimeout(attackPhase, 740);
  }, delay + 200);
}

function finishEnemyTurn() {
  Duel.busy = false;
  if (Duel.over) return;
  beginTurn('player');
  pushLog('Your turn — turn ' + Duel.turn + '.');
  renderDuel();
}
