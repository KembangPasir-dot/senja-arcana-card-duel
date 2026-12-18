'use strict';
/* SENJA ARCANA duel table rendering: hero strips, the tilted marble slab,
   both boards, the fanned hand and the HUD rail. Rebuilt on every action. */
function heroStripHtml(owner) {
  const side = sideOf(owner);
  const isTarget = Duel.selectedAttacker && owner === 'enemy' &&
    legalTargets('player').some(t => t.type === 'hero');
  return '<div class="hero-strip" id="hero-strip-' + owner + '">' +
    '<div class="hero-portrait' + (isTarget ? ' targetable' : '') + '" data-anchor="hero-' + owner +
    '" data-hero="' + owner + '">' + portraitSvg(side.seed, side.hue, side.faction) + '</div>' +
    '<div class="hero-meta"><div class="hero-name">' + side.name + '</div>' +
    '<div class="hero-title">' + side.title + ' · ' + FACTIONS[side.faction].name + '</div></div>' +
    '<div class="life-orb" title="Life">' + side.life + '</div>' +
    (owner === 'enemy' ? enemyHandHtml() : playerManaPipsHtml()) +
    '<div style="flex:1"></div>' +
    '<div class="deck-pile" title="Cards left in deck">✦<div class="deck-count">' + side.deck.length + '</div></div>' +
    '</div>';
}

function enemyHandHtml() {
  let backs = '';
  Duel.enemy.hand.forEach((cardId, i) => {
    const tilt = (i - (Duel.enemy.hand.length - 1) / 2) * 5;
    backs += '<div class="card-back" style="--tilt:' + tilt + 'deg"></div>';
  });
  return '<div class="enemy-hand" title="Enemy hand">' + backs + '</div>';
}

function playerManaPipsHtml() {
  let pips = '';
  for (let i = 0; i < Duel.player.maxMana; i++) {
    pips += '<div class="mana-crystal' + (i < Duel.player.mana ? ' full' : '') + '"></div>';
  }
  return '<div style="margin-left:6px"><div style="font-weight:900;font-size:15px;color:#b8ecff;' +
    'text-shadow:0 2px 6px #000">MANA ' + Duel.player.mana + '/' + Duel.player.maxMana + '</div>' +
    '<div class="mana-crystals">' + pips + '</div></div>';
}

function boardRowHtml(owner) {
  const side = sideOf(owner);
  const playerTurn = Duel.activeSide === 'player' && !Duel.busy && !Duel.over;
  const targets = Duel.selectedAttacker ? legalTargets('player') : [];
  let html = '';
  for (const minion of side.board) {
    const classes = [];
    if (owner === 'player' && playerTurn && minion.ready && minion.attack > 0) classes.push('can-attack');
    if (Duel.selectedAttacker === minion.uid) classes.push('selected-attacker');
    if (owner === 'enemy' && targets.some(t => t.type === 'minion' && t.uid === minion.uid)) {
      classes.push('targetable');
    }
    html += minionCardHtml(minion, classes);
  }
  for (let i = side.board.length; i < BOARD_LIMIT; i++) html += '<div class="board-slot"></div>';
  return html;
}

function playerHandHtml() {
  const count = Duel.player.hand.length;
  return Duel.player.hand.map((cardId, index) => {
    const card = CARD_BY_ID[cardId];
    const fan = (index - (count - 1) / 2) * 4.2;
    const lift = Math.abs(index - (count - 1) / 2) * 5 + 2;
    const classes = ['hand-card'];
    if (card.cost > Duel.player.mana) classes.push('unaffordable');
    if (Duel.selectedHand === index) classes.push('selected');
    return '<div class="' + classes.join(' ') + '" style="--fan:' + fan + 'deg;--lift:' + lift + 'px">' +
      cardHtml(card, { keyLabel: index < 9 ? String(index + 1) : '',
        attrs: ' data-hand="' + index + '" title="Play ' + card.name + ' for ' + card.cost + ' mana"' }) +
      '</div>';
  }).join('');
}

function hudRailHtml() {
  const playerTurn = Duel.activeSide === 'player' && !Duel.over;
  let crystals = '';
  for (let i = 0; i < 10; i++) {
    crystals += '<div class="mana-crystal' + (i < Duel.player.mana ? ' full' : '') + '"></div>';
  }
  const modeLabel = { quick: 'QUICK DUEL', campaign: 'CAMPAIGN ' + (Duel.campaignIndex + 1) + '/12',
    tournament: 'TOURNAMENT', puzzle: 'PUZZLE ' + (Duel.puzzleIndex + 1) + '/10',
    endless: 'ENDLESS · ROUND ' + Duel.endlessRound }[Duel.mode];
  return '<div class="hud-brand">SENJA ARCANA<small>' + modeLabel + '</small></div>' +
    '<div class="hud-score-row">' +
    '<div class="hud-stat"><div class="stat-label">SCORE</div><div class="stat-value">' + Duel.score + '</div></div>' +
    '<div class="hud-stat' + (Duel.combo >= 3 ? ' combo-hot' : '') + '"><div class="stat-label">COMBO</div>' +
    '<div class="stat-value">×' + Duel.combo + '</div></div>' +
    '<div class="hud-stat"><div class="stat-label">TURN</div><div class="stat-value">' + Duel.turn + '</div></div></div>' +
    '<div class="mana-block"><div class="mana-title"><span>◆ YOUR MANA</span><b>' +
    Duel.player.mana + ' / ' + Duel.player.maxMana + '</b></div>' +
    '<div class="mana-crystals">' + crystals + '</div></div>' +
    '<div class="turn-banner' + (playerTurn ? '' : ' enemy-turn') + '">' +
    (Duel.over ? 'DUEL OVER' : playerTurn ? '✦ YOUR TURN ✦' : Duel.enemy.name.toUpperCase() + ' PLAYS…') + '</div>' +
    '<div id="action-log"><div class="log-title">COURT CHRONICLE</div>' +
    Duel.log.slice(0, 9).map(entry => '<p class="' + entry.kind + '">' + entry.html + '</p>').join('') + '</div>' +
    '<div class="duel-buttons">' +
    '<button class="btn" id="btn-end-turn" ' + (playerTurn && !Duel.busy ? '' : 'disabled') +
    '>END TURN ⏎</button>' +
    '<div class="hud-small-row"><button class="btn btn-ghost" id="btn-help">? HELP</button>' +
    '<button class="btn btn-ghost" id="btn-sound">' + (Sound.muted ? '🔇 SOUND' : '🔊 SOUND') + '</button>' +
    '<button class="btn btn-ghost" id="btn-concede">⚑ MENU</button></div></div>';
}

function renderDuel() {
  if (!Duel) return;
  const screen = document.getElementById('screen-duel');
  screen.innerHTML =
    '<div id="table-wrap">' +
    heroStripHtml('enemy') +
    '<div id="table-slab"><div class="table-rune"></div>' +
    '<div class="board-row" id="board-enemy">' + boardRowHtml('enemy') + '</div>' +
    '<div class="versus-line"></div><div class="versus-gem"><span>VS</span></div>' +
    '<div class="board-row" id="board-player">' + boardRowHtml('player') + '</div></div>' +
    heroStripHtml('player') +
    '<div id="hand-player">' + playerHandHtml() + '</div>' +
    '</div><aside id="hud-rail">' + hudRailHtml() + '</aside>';
  bindDuelInput();
  setTimeout(() => {
    for (const minion of Duel.player.board.concat(Duel.enemy.board)) minion.justPlayed = false;
  }, 480);
}

/* ---- floating combat effects, anchored to live elements ---- */
function anchorPoint(anchorKey) {
  const el = document.querySelector('[data-anchor="' + anchorKey + '"]');
  if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

function fxFloat(anchorKey, text, colour) {
  const point = anchorPoint(anchorKey);
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = text;
  el.style.color = colour;
  el.style.left = (point.x - 30) + 'px';
  el.style.top = (point.y - 24) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

function fxBurst(anchorKey, colour) {
  const point = anchorPoint(anchorKey);
  for (let i = 0; i < 14; i++) {
    const dot = document.createElement('div');
    dot.className = 'burst-dot';
    const angle = (i / 14) * Math.PI * 2;
    const distance = 44 + Math.random() * 56;
    dot.style.left = point.x + 'px';
    dot.style.top = point.y + 'px';
    dot.style.background = colour;
    dot.style.boxShadow = '0 0 10px ' + colour;
    dot.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
    dot.style.setProperty('--dy', Math.sin(angle) * distance - 26 + 'px');
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 740);
  }
}

function fxLunge(minionUid, owner) {
  const el = document.querySelector('[data-minion="' + minionUid + '"]');
  if (!el) return;
  el.style.setProperty('--lunge-y', owner === 'player' ? '-40px' : '40px');
  el.classList.add('lunging');
  setTimeout(() => el.classList.remove('lunging'), 520);
}

function fxShakeTable() {
  const wrap = document.getElementById('table-wrap');
  if (!wrap) return;
  wrap.classList.remove('screen-shake');
  void wrap.offsetWidth;
  wrap.classList.add('screen-shake');
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2400);
}
