'use strict';
/* SENJA ARCANA input: mouse clicks on cards, minions and heroes, plus full
   keyboard play — number keys play cards, arrows pick attackers, Space ends. */
function playerCanAct() {
  return Duel && !Duel.over && !Duel.busy && Duel.activeSide === 'player';
}

function tryPlayHandCard(index) {
  if (!playerCanAct()) return;
  const card = CARD_BY_ID[Duel.player.hand[index]];
  if (!card) return;
  if (card.cost > Duel.player.mana) {
    showToast('Not enough mana — ' + card.name + ' costs ◆ ' + card.cost + '.');
    return;
  }
  if (Duel.player.board.length >= BOARD_LIMIT) {
    showToast('Your board is full (6 minions).');
    return;
  }
  Duel.selectedAttacker = null;
  playCardFromHand('player', index);
  renderDuel();
}

function trySelectAttacker(uid) {
  if (!playerCanAct()) return;
  const minion = findMinion(uid);
  if (!minion || minion.owner !== 'player') return;
  if (!minion.ready) { showToast(minion.name + ' is still catching its breath (💤).'); return; }
  if (minion.attack <= 0) { showToast(minion.name + ' cannot attack.'); return; }
  Duel.selectedAttacker = Duel.selectedAttacker === uid ? null : uid;
  Sound.uiClick();
  renderDuel();
}

function tryAttackTarget(target) {
  if (!playerCanAct() || !Duel.selectedAttacker) return;
  if (attackWith(Duel.selectedAttacker, target)) renderDuel();
}

function bindDuelInput() {
  document.querySelectorAll('[data-hand]').forEach(el => {
    el.addEventListener('click', () => tryPlayHandCard(Number(el.getAttribute('data-hand'))));
  });
  document.querySelectorAll('[data-minion]').forEach(el => {
    el.addEventListener('click', () => {
      const uid = Number(el.getAttribute('data-minion'));
      const minion = findMinion(uid);
      if (!minion) return;
      if (minion.owner === 'player') trySelectAttacker(uid);
      else if (Duel.selectedAttacker) tryAttackTarget({ type: 'minion', uid });
      else showToast('Select one of your glowing minions first, then choose a target.');
    });
  });
  document.querySelectorAll('[data-hero]').forEach(el => {
    el.addEventListener('click', () => {
      if (el.getAttribute('data-hero') === 'enemy' && Duel.selectedAttacker) {
        tryAttackTarget({ type: 'hero', uid: 'enemy' });
      }
    });
  });
  const endBtn = document.getElementById('btn-end-turn');
  if (endBtn) endBtn.addEventListener('click', () => { Sound.uiClick(); endPlayerTurn(); });
  const helpBtn = document.getElementById('btn-help');
  if (helpBtn) helpBtn.addEventListener('click', showHelp);
  const soundBtn = document.getElementById('btn-sound');
  if (soundBtn) soundBtn.addEventListener('click', () => { Sound.toggleMute(); renderDuel(); });
  const concedeBtn = document.getElementById('btn-concede');
  if (concedeBtn) concedeBtn.addEventListener('click', () => {
    if (Duel && !Duel.over && Duel.mode !== 'puzzle') {
      Profile.losses++; saveProfile();
    }
    Duel = null;
    showTitle();
  });
  const slab = document.getElementById('table-slab');
  if (slab) slab.addEventListener('click', event => {
    if (event.target === slab && Duel && Duel.selectedAttacker) {
      Duel.selectedAttacker = null;
      renderDuel();
    }
  });
}

function bindTitleInput() {
  document.querySelectorAll('[data-mode]').forEach(el => {
    el.addEventListener('click', () => {
      Sound.ensureContext(); Sound.startMusic(); Sound.uiClick();
      const mode = el.getAttribute('data-mode');
      if (mode === 'quick') startQuickDuel();
      else if (mode === 'campaign') showCampaign();
      else if (mode === 'tournament') showTournament();
      else if (mode === 'puzzle') showPuzzles();
      else if (mode === 'endless') startEndlessDuel(1);
      else if (mode === 'collection') showCollection();
    });
  });
  document.querySelectorAll('[data-faction]').forEach(el => {
    el.addEventListener('click', () => {
      Profile.faction = el.getAttribute('data-faction');
      saveProfile(); Sound.uiClick(); showTitle();
    });
  });
  document.querySelectorAll('[data-difficulty]').forEach(el => {
    el.addEventListener('click', () => {
      Profile.difficulty = el.getAttribute('data-difficulty');
      saveProfile(); Sound.uiClick(); showTitle();
    });
  });
  const helpBtn = document.getElementById('title-help');
  if (helpBtn) helpBtn.addEventListener('click', showHelp);
}

document.addEventListener('keydown', event => {
  const helpOpen = !document.getElementById('overlay-help').classList.contains('hidden');
  if (event.key === 'Escape') {
    if (helpOpen) { hideHelp(); return; }
    if (Duel && Duel.selectedAttacker) { Duel.selectedAttacker = null; renderDuel(); return; }
    if (!document.getElementById('screen-duel').classList.contains('hidden')) {
      Duel = null; showTitle();
    }
    return;
  }
  if (helpOpen) return;
  if (!playerCanAct()) return;
  if (event.key >= '1' && event.key <= '9') {
    tryPlayHandCard(Number(event.key) - 1);
  } else if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    endPlayerTurn();
  } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    const ready = Duel.player.board.filter(m => m.ready && m.attack > 0);
    if (!ready.length) return;
    const current = ready.findIndex(m => m.uid === Duel.selectedAttacker);
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = ready[(current + step + ready.length) % ready.length];
    Duel.selectedAttacker = next.uid;
    renderDuel();
  } else if (event.key === 'ArrowUp' && Duel.selectedAttacker) {
    tryAttackTarget({ type: 'hero', uid: 'enemy' });
  } else if (event.key.toLowerCase() === 'h') {
    showHelp();
  } else if (event.key.toLowerCase() === 'm') {
    Sound.toggleMute(); renderDuel();
  }
});
