'use strict';
/* SENJA ARCANA boot: drifting embers, the title court, and deterministic
   showcase states (hash routes) used to photograph the game honestly. */
function spawnEmbers() {
  const layer = document.getElementById('embers');
  const rng = makeRng(20261218);
  for (let i = 0; i < 42; i++) {
    const ember = document.createElement('div');
    ember.className = 'ember';
    const size = 3 + rng() * 6;
    ember.style.width = size + 'px';
    ember.style.height = size + 'px';
    ember.style.left = (rng() * 100) + '%';
    ember.style.bottom = (-4 + rng() * 18) + '%';
    ember.style.animationDuration = (7 + rng() * 9) + 's';
    ember.style.animationDelay = (-rng() * 12) + 's';
    layer.appendChild(ember);
  }
}

/* A mid-duel tableau: both boards crowded, hands full, chronicle busy.
   Reached via #shot=duel; every pixel is the game's own render. */
function showcaseDuel() {
  Profile.faction = 'ember';
  newDuelState('campaign', CAMPAIGN[11], { campaignIndex: 11, lifeBonus: 0, seed: 777 });
  Duel.turn = 7;
  Duel.score = 2840;
  Duel.combo = 3;
  Duel.bestCombo = 5;
  Duel.player.life = 19;
  Duel.player.mana = 5;
  Duel.player.maxMana = 8;
  Duel.enemy.life = 23;
  Duel.enemy.mana = 3;
  Duel.enemy.maxMana = 8;
  Duel.player.hand = ['ember-9', 'ember-5', 'tide-7', 'ember-11', 'ember-1'];
  Duel.enemy.hand = ['star-9', 'star-4', 'star-7', 'star-2'];
  const playerBoard = [['ember-7', 5, true], ['ember-10', 6, true], ['ember-4', 3, true], ['tide-8', 3, false]];
  const enemyBoard = [['star-5', 5, false], ['star-9', 7, false], ['star-7', 4, false], ['star-11', 6, false]];
  for (const [cardId, hp, ready] of playerBoard) {
    const m = makeMinion(cardId, 'player'); m.health = hp; m.ready = ready; m.justPlayed = false;
    Duel.player.board.push(m);
  }
  for (const [cardId, hp, ready] of enemyBoard) {
    const m = makeMinion(cardId, 'enemy'); m.health = hp; m.ready = ready; m.justPlayed = false;
    Duel.enemy.board.push(m);
  }
  Duel.selectedAttacker = Duel.player.board[0].uid;
  Duel.log = [
    { html: '<b>Magma Knight</b> is ready — choose a target!', kind: 'log-good' },
    { html: '<b>Empress Selene</b> plays <b>Eclipse Knight</b> (6/6).', kind: '' },
    { html: '<b>Brand Witch</b> burns Empress Selene for 2.', kind: 'log-good' },
    { html: '<b>Constellation Bear</b> guards the way with Taunt.', kind: 'log-bad' },
    { html: 'Your turn — turn 7.', kind: '' },
  ];
  enterDuel();
}

function showcaseEnding(playerWon) {
  Profile.faction = 'ember';
  newDuelState('campaign', CAMPAIGN[11], { campaignIndex: 11, lifeBonus: 0, seed: 777 });
  Duel.turn = 11;
  Duel.score = playerWon ? 5120 : 1980;
  Duel.bestCombo = 6;
  Duel.player.life = playerWon ? 14 : 0;
  Duel.enemy.life = playerWon ? 0 : 9;
  Duel.over = true;
  Duel.winner = playerWon ? 'player' : 'enemy';
  showEndScreen(playerWon);
}

function bootSenjaArcana() {
  spawnEmbers();
  const hash = window.location.hash;
  if (hash === '#shot=duel') showcaseDuel();
  else if (hash === '#shot=win') showcaseEnding(true);
  else if (hash === '#shot=loss') showcaseEnding(false);
  else if (hash === '#shot=campaign') showCampaign();
  else if (hash === '#shot=collection') showCollection();
  else showTitle();
  document.addEventListener('pointerdown', () => {
    Sound.ensureContext();
    Sound.startMusic();
  }, { once: true });
}

bootSenjaArcana();
