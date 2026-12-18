'use strict';
/* SENJA ARCANA screens: title court, campaign stairs, tournament bracket,
   puzzle gallery, card collection, help scroll and the win/loss endings. */
let Tournament = null;

function showScreen(name) {
  for (const id of ['title', 'menu', 'duel', 'end']) {
    document.getElementById('screen-' + id).classList.toggle('hidden', id !== name);
  }
  window.scrollTo(0, 0);
}

function factionChipsHtml() {
  return Object.keys(FACTIONS).map(key => {
    const faction = FACTIONS[key];
    return '<div class="faction-chip' + (Profile.faction === key ? ' chosen' : '') +
      '" data-faction="' + key + '"><div class="faction-sigil">' + faction.sigil + '</div>' +
      '<div class="faction-name">' + faction.name + '</div>' +
      '<div class="faction-style">' + faction.style + '</div></div>';
  }).join('');
}

function difficultyChipsHtml() {
  return Object.keys(DIFFICULTIES).map(key =>
    '<div class="difficulty-chip' + (Profile.difficulty === key ? ' chosen' : '') +
    '" data-difficulty="' + key + '" title="' + DIFFICULTIES[key].note + '">' +
    DIFFICULTIES[key].name + '</div>').join('');
}

function titleFanHtml() {
  const showcase = ['ember-13', 'tide-12', 'star-14', 'thorn-13', 'ember-14'];
  return showcase.map((cardId, i) => {
    const fan = (i - 2) * 9;
    const lift = Math.abs(i - 2) * 16;
    return '<div class="title-fan-card card" style="--fan:' + fan + 'deg;--lift:' + lift + 'px">' +
      cardHtml(CARD_BY_ID[cardId], {}).replace(/^<div class="card"[^>]*>/, '').replace(/<\/div>$/, '') +
      '</div>';
  }).join('');
}

function showTitle() {
  showScreen('title');
  const xpPct = Math.min(100, Math.round(Profile.xp / xpForNextLevel(Profile.level) * 100));
  document.getElementById('screen-title').innerHTML =
    '<div class="screen-scroll">' +
    '<div class="game-title">SENJA ARCANA</div>' +
    '<div class="game-subtitle">✦ Duel of the Ember Court ✦</div>' +
    '<div class="title-layout">' +
    '<div class="mode-menu">' +
    '<button class="btn" data-mode="quick">⚔ QUICK DUEL <small>random rival</small></button>' +
    '<button class="btn btn-magenta" data-mode="campaign">👑 CAMPAIGN <small>12 court seats</small></button>' +
    '<button class="btn btn-teal" data-mode="tournament">🏆 TOURNAMENT <small>bracket of 8</small></button>' +
    '<button class="btn" data-mode="puzzle">🧩 PUZZLE HANDS <small>10 one-turn wins</small></button>' +
    '<button class="btn btn-magenta" data-mode="endless">♾ ENDLESS LADDER <small>best round ' +
    (Profile.endlessBest || '—') + '</small></button>' +
    '<button class="btn btn-teal" data-mode="collection">🃏 COLLECTION <small>' +
    unlockedCardCount() + '/60 unlocked</small></button>' +
    '<button class="btn btn-ghost" id="title-help">? HOW TO PLAY</button>' +
    '</div>' +
    '<div><div class="title-fan">' + titleFanHtml() + '</div>' +
    '<div class="faction-row">' + factionChipsHtml() + '</div>' +
    '<div class="difficulty-row">' + difficultyChipsHtml() + '</div></div>' +
    '<div class="title-side">' +
    '<div class="panel"><h3>Your Duelist</h3><div class="player-chip">' +
    '<div class="hero-portrait">' + portraitSvg(7, 38, Profile.faction) + '</div>' +
    '<div><div style="font-size:20px;font-weight:900">Challenger of Senja</div>' +
    '<span class="level-badge">LEVEL ' + Profile.level + '</span> ' +
    '<span style="font-size:13px">' + Profile.wins + 'W · ' + Profile.losses + 'L</span></div></div>' +
    '<div class="progress-bar" style="margin-top:12px"><div class="progress-fill" style="width:' +
    xpPct + '%"></div></div>' +
    '<p style="margin-top:7px">XP ' + Profile.xp + ' / ' + xpForNextLevel(Profile.level) +
    ' · Best score <b>' + Profile.bestScore + '</b> · Crowns 👑 ' + Profile.tournamentCrowns + '</p></div>' +
    '<div class="panel"><h3>The Court Awaits</h3><p>Sixty original cards across four dusk factions. ' +
    'Spend mana, wall up with <b>Taunt</b>, strike with <b>Rush</b>, and dethrone Empress Selene ' +
    'before the last light fades.</p></div>' +
    '<div class="panel"><h3>Next Rival</h3><div class="player-chip">' +
    '<div class="hero-portrait">' + portraitSvg(CAMPAIGN[nextCampaignIndex()].seed,
      CAMPAIGN[nextCampaignIndex()].hue, CAMPAIGN[nextCampaignIndex()].faction) + '</div>' +
    '<div><div style="font-size:18px;font-weight:900">' + CAMPAIGN[nextCampaignIndex()].name + '</div>' +
    '<div style="font-style:italic;color:#ffd9a0">' + CAMPAIGN[nextCampaignIndex()].title + '</div></div></div></div>' +
    '</div></div></div>';
  bindTitleInput();
}

function nextCampaignIndex() {
  for (let i = 0; i < CAMPAIGN.length; i++) {
    if (!Profile.campaignStars[i]) return i;
  }
  return CAMPAIGN.length - 1;
}

function menuShell(heading, sub, bodyHtml) {
  showScreen('menu');
  document.getElementById('screen-menu').innerHTML =
    '<div class="screen-scroll"><div class="back-row">' +
    '<button class="btn btn-ghost" id="menu-back">← TITLE COURT</button>' +
    '<div style="font-weight:900;color:#ffd76e">LEVEL ' + Profile.level + ' · ' +
    FACTIONS[Profile.faction].sigil + ' ' + FACTIONS[Profile.faction].name + '</div></div>' +
    '<div class="screen-heading">' + heading + '</div>' +
    '<div class="screen-sub">' + sub + '</div>' + bodyHtml + '</div>';
  document.getElementById('menu-back').addEventListener('click', () => { Sound.uiClick(); showTitle(); });
}

function showCampaign() {
  const seats = CAMPAIGN.map((rival, i) => {
    const stars = Profile.campaignStars[i] || 0;
    const unlocked = i === 0 || !!Profile.campaignStars[i - 1];
    return '<div class="campaign-seat' + (stars ? ' beaten' : '') + (unlocked ? '' : ' locked-seat') +
      '" data-seat="' + i + '"><div class="seat-num">' + (i + 1) + '</div>' +
      '<div class="hero-portrait">' + portraitSvg(rival.seed, rival.hue, rival.faction) + '</div>' +
      '<div class="seat-name">' + rival.name + '</div>' +
      '<div class="seat-title">' + rival.title + '</div>' +
      '<div class="seat-meta">' + FACTIONS[rival.faction].sigil + ' ' + FACTIONS[rival.faction].name +
      ' · ❤ ' + rival.life + ' life<br>“' + rival.tauntLine + '”</div>' +
      '<div class="seat-stars">' + (unlocked ? '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars) : '🔒 LOCKED') +
      '</div></div>';
  }).join('');
  menuShell('👑 CAMPAIGN', 'Climb twelve court seats from Lantern Keeper to Empress of Senja.',
    '<div class="campaign-grid">' + seats + '</div>');
  document.querySelectorAll('[data-seat]').forEach(el => {
    el.addEventListener('click', () => {
      const i = Number(el.getAttribute('data-seat'));
      if (i > 0 && !Profile.campaignStars[i - 1]) { showToast('Defeat the previous seat first!'); return; }
      Sound.uiClick(); startCampaignDuel(i);
    });
  });
}

function showPuzzles() {
  const tiles = PUZZLES.map((puzzle, i) => {
    const solved = !!Profile.puzzlesSolved[i];
    return '<div class="puzzle-tile' + (solved ? ' solved' : '') + '" data-puzzle="' + i + '">' +
      '<div class="puzzle-gem">' + (solved ? '✅' : '💎') + '</div>' +
      '<div class="puzzle-name">' + (i + 1) + '. ' + puzzle.name + '</div>' +
      '<div class="puzzle-goal">' + puzzle.goal + '<br>Enemy ❤ ' + puzzle.enemyLife +
      ' · Mana ◆ ' + puzzle.mana + '</div></div>';
  }).join('');
  menuShell('🧩 PUZZLE HANDS', 'Ten frozen boards. One turn each. Find the lethal line.',
    '<div class="puzzle-grid">' + tiles + '</div>');
  document.querySelectorAll('[data-puzzle]').forEach(el => {
    el.addEventListener('click', () => { Sound.uiClick(); startPuzzleDuel(Number(el.getAttribute('data-puzzle'))); });
  });
}

function showCollection() {
  let body = '<div class="collection-grid">';
  for (const factionKey of Object.keys(FACTIONS)) {
    body += '<div class="collection-faction-title">' + FACTIONS[factionKey].sigil + ' ' +
      FACTIONS[factionKey].name.toUpperCase() + '</div>';
    for (const card of ALL_CARDS.filter(c => c.faction === factionKey)) {
      const locked = card.unlockLevel > Profile.level;
      body += cardHtml(card, { classes: ['collection-card', locked ? 'locked' : ''], locked });
    }
  }
  body += '</div>';
  menuShell('🃏 COLLECTION', unlockedCardCount() + ' of 60 cards unlocked · win duels to level up and reveal the rest.',
    body);
}

function bracketMatchHtml(a, b, winnerName) {
  const fighter = seat => {
    const cls = winnerName ? (seat.name === winnerName ? ' winner' : ' loser') : '';
    return '<div class="bracket-fighter' + cls + '"><div class="hero-portrait">' +
      portraitSvg(seat.seed, seat.hue, seat.faction) + '</div><div>' + seat.name +
      '<div style="font-size:12px;font-style:italic;color:#ffd9a0">' + seat.title + '</div></div></div>';
  };
  return '<div class="bracket-match">' + fighter(a) + '<div class="bracket-vs">— VS —</div>' + fighter(b) + '</div>';
}

function showTournament() {
  if (!Tournament) {
    Tournament = { round: 0, alive: TOURNAMENT_SEATS.slice(), results: [] };
  }
  const rounds = ['QUARTER-FINALS', 'SEMI-FINALS', 'THE FINAL'];
  let columns = '';
  let seats = TOURNAMENT_SEATS.slice();
  for (let r = 0; r < 3; r++) {
    columns += '<div class="bracket-col"><h4>' + rounds[r] + '</h4>';
    const nextSeats = [];
    for (let m = 0; m < seats.length; m += 2) {
      const a = seats[m]; const b = seats[m + 1];
      const result = Tournament.results.find(x => x.round === r && x.a === a.name && x.b === b.name);
      columns += bracketMatchHtml(a, b, result ? result.winner : null);
      nextSeats.push(result ? (result.winner === a.name ? a : b) : { name: '???', title: 'awaiting duel', faction: 'star', seed: 99, hue: 270 });
    }
    columns += '</div>';
    seats = nextSeats;
  }
  const playerAlive = Tournament.alive.some(s => s.name === 'You');
  const champion = Tournament.round >= 3 && playerAlive;
  menuShell('🏆 TOURNAMENT', champion ? 'You hold the Ember Crown! 👑' :
    playerAlive ? 'Win three duels to take the Ember Crown.' : 'Your run ended — enter again, challenger.',
    '<div class="bracket">' + columns + '</div>' +
    '<div style="text-align:center;margin-top:24px">' +
    (playerAlive && Tournament.round < 3
      ? '<button class="btn" id="tourney-play" style="font-size:21px;padding:15px 34px">⚔ PLAY ' +
        rounds[Tournament.round] + '</button>'
      : '<button class="btn btn-magenta" id="tourney-reset" style="font-size:21px;padding:15px 34px">↻ NEW TOURNAMENT</button>') +
    '</div>');
  const playBtn = document.getElementById('tourney-play');
  if (playBtn) playBtn.addEventListener('click', () => { Sound.uiClick(); startTournamentDuel(); });
  const resetBtn = document.getElementById('tourney-reset');
  if (resetBtn) resetBtn.addEventListener('click', () => { Tournament = null; Sound.uiClick(); showTournament(); });
}

/* ---- duel starters ---- */
function enterDuel() {
  showScreen('duel');
  renderDuel();
}

function startQuickDuel() {
  const rival = CAMPAIGN[Math.floor(Math.random() * 8)];
  newDuelState('quick', rival, {});
  startDuel(); enterDuel();
}

function startCampaignDuel(index) {
  newDuelState('campaign', CAMPAIGN[index], { campaignIndex: index });
  startDuel(); enterDuel();
}

function startPuzzleDuel(index) {
  setupPuzzleDuel(PUZZLES[index], index);
  enterDuel();
}

function startTournamentDuel() {
  const foeSeat = Tournament.alive[1];
  const rival = CAMPAIGN.find(c => c.name === foeSeat.name) ||
    { name: foeSeat.name, title: foeSeat.title, faction: foeSeat.faction, seed: foeSeat.seed,
      hue: foeSeat.hue, life: 24 + Tournament.round * 3, skill: 1 + Tournament.round };
  newDuelState('tournament', rival, { lifeBonus: Tournament.round * 2 });
  startDuel(); enterDuel();
}

function startEndlessDuel(round) {
  const base = CAMPAIGN[Math.min(CAMPAIGN.length - 1, 3 + round)];
  const rival = Object.assign({}, base, {
    name: base.name + ' +' + round, life: 22 + round * 3, skill: Math.min(3, 1 + Math.floor(round / 2)),
  });
  newDuelState('endless', rival, { endlessRound: round, lifeBonus: 0 });
  startDuel(); enterDuel();
}

function settleTournament(playerWon) {
  if (Duel.mode !== 'tournament' || !Tournament) return;
  const a = Tournament.alive[0];
  const b = Tournament.alive[1];
  Tournament.results.push({ round: Tournament.round, a: a.name, b: b.name,
    winner: playerWon ? a.name : b.name });
  /* The other tables resolve themselves by court gossip (seeded coin flips). */
  const nextAlive = [playerWon ? a : b];
  for (let m = 2; m < Tournament.alive.length; m += 2) {
    const x = Tournament.alive[m]; const y = Tournament.alive[m + 1];
    const winner = Duel.rng() < 0.5 ? x : y;
    Tournament.results.push({ round: Tournament.round, a: x.name, b: y.name, winner: winner.name });
    nextAlive.push(winner);
  }
  Tournament.alive = nextAlive;
  Tournament.round++;
  if (playerWon && Tournament.round >= 3) {
    Profile.tournamentCrowns++;
    awardXp(80);
    saveProfile();
  }
}

function showEndScreen(playerWon) {
  settleTournament(playerWon);
  if (Duel.mode === 'endless') {
    Profile.endlessBest = Math.max(Profile.endlessBest, playerWon ? Duel.endlessRound : Duel.endlessRound - 1);
    saveProfile();
  }
  showScreen('end');
  const stars = Duel.player.life >= 18 ? '★★★' : Duel.player.life >= 9 ? '★★☆' : '★☆☆';
  const nextLabel = !playerWon ? '↻ REMATCH'
    : Duel.mode === 'campaign' && Duel.campaignIndex < 11 ? '👑 NEXT SEAT →'
    : Duel.mode === 'tournament' ? '🏆 BRACKET →'
    : Duel.mode === 'puzzle' && Duel.puzzleIndex < 9 ? '🧩 NEXT PUZZLE →'
    : Duel.mode === 'endless' ? '♾ ROUND ' + (Duel.endlessRound + 1) + ' →'
    : '⚔ DUEL AGAIN';
  let confetti = '';
  if (playerWon) {
    const colours = ['#ffd76e', '#e85d8a', '#2ac7a8', '#8e3ae8', '#ff9a3d'];
    for (let i = 0; i < 46; i++) {
      confetti += '<div class="confetti-piece" style="left:' + (Math.random() * 100) +
        '%;background:' + colours[i % colours.length] + ';animation-duration:' +
        (2.2 + Math.random() * 2.4) + 's;animation-delay:' + (Math.random() * 0.9) + 's"></div>';
    }
  }
  document.getElementById('screen-end').innerHTML =
    '<div class="end-wrap">' + confetti +
    '<div class="hero-portrait" style="width:118px;height:118px">' +
    portraitSvg(playerWon ? 7 : Duel.enemy.seed, playerWon ? 38 : Duel.enemy.hue,
      playerWon ? Profile.faction : Duel.enemy.faction) + '</div>' +
    '<div class="end-title ' + (playerWon ? 'win' : 'loss') + '">' +
    (playerWon ? 'VICTORY!' : 'DEFEAT') + '</div>' +
    '<div class="end-sub">' + (playerWon
      ? 'The court erupts — <b>' + Duel.enemy.name + '</b> bows to the Challenger of Senja. ' +
        '<span class="seat-stars">' + stars + '</span>' +
        (Duel.levelledUp ? '<br>⭐ Level up! You are now level ' + Profile.level +
          ' — new cards unlocked in the collection.' : '')
      : (Duel.endReason || '<b>' + Duel.enemy.name + '</b> keeps the seat… this time.') +
        '<br>The lanterns still burn. Shuffle up and duel again.') + '</div>' +
    '<div class="end-stats">' +
    '<div class="end-stat"><div class="stat-label">SCORE</div><div class="stat-value">' + Duel.score + '</div></div>' +
    '<div class="end-stat"><div class="stat-label">BEST COMBO</div><div class="stat-value">×' + Duel.bestCombo + '</div></div>' +
    '<div class="end-stat"><div class="stat-label">TURNS</div><div class="stat-value">' + Duel.turn + '</div></div>' +
    '<div class="end-stat"><div class="stat-label">YOUR LIFE</div><div class="stat-value">' +
    Math.max(0, Duel.player.life) + ' ❤</div></div></div>' +
    '<div class="end-buttons"><button class="btn" id="end-next">' + nextLabel + '</button>' +
    '<button class="btn btn-teal" id="end-title">👑 TITLE COURT</button></div></div>';
  document.getElementById('end-title').addEventListener('click', () => { Sound.uiClick(); showTitle(); });
  document.getElementById('end-next').addEventListener('click', () => {
    Sound.uiClick();
    if (!playerWon) {
      if (Duel.mode === 'campaign') startCampaignDuel(Duel.campaignIndex);
      else if (Duel.mode === 'puzzle') startPuzzleDuel(Duel.puzzleIndex);
      else if (Duel.mode === 'tournament') showTournament();
      else if (Duel.mode === 'endless') startEndlessDuel(1);
      else startQuickDuel();
    } else if (Duel.mode === 'campaign' && Duel.campaignIndex < 11) startCampaignDuel(Duel.campaignIndex + 1);
    else if (Duel.mode === 'tournament') showTournament();
    else if (Duel.mode === 'puzzle' && Duel.puzzleIndex < 9) startPuzzleDuel(Duel.puzzleIndex + 1);
    else if (Duel.mode === 'endless') startEndlessDuel(Duel.endlessRound + 1);
    else startQuickDuel();
  });
}

function showHelp() {
  const overlay = document.getElementById('overlay-help');
  overlay.innerHTML = '<div class="panel help-card"><h2>✦ HOW TO DUEL ✦</h2><div class="help-grid">' +
    '<div><b>Goal.</b> Reduce the rival hero to 0 life before they do the same to you.</div>' +
    '<div><b>Mana ◆</b> grows by 1 each turn (max 10) and refills. Cards cost the blue orb number.</div>' +
    '<div><b>Play a card:</b> click it in your hand, or press <b>1–9</b>. Board holds 6 minions.</div>' +
    '<div><b>Attack:</b> click a glowing green minion, then click a target. <b>Space/Enter</b> ends turn.</div>' +
    '<div><b>Taunt</b> minions must be attacked first. <b>Rush</b> attacks immediately; others wait a turn (💤).</div>' +
    '<div><b>Shield</b> ignores the first hit. <b>Poison ☠</b> deals +2 when attacking.</div>' +
    '<div><b>Heal / Burn / Draw / Rally</b> trigger the moment the card is played.</div>' +
    '<div><b>Fatigue:</b> an empty deck wounds its hero harder every draw. <b>Esc</b> cancels / opens menu.</div>' +
    '<div><b>Modes:</b> Campaign (12 seats), Tournament (bracket of 8), Puzzle Hands (10 one-turn wins), Endless Ladder, Quick Duel.</div>' +
    '<div><b>Progress:</b> wins earn XP and stars; levelling unlocks all 60 cards in the Collection.</div>' +
    '</div><button class="btn" id="help-close">TO THE TABLE ⚔</button></div>';
  overlay.classList.remove('hidden');
  document.getElementById('help-close').addEventListener('click', hideHelp);
  overlay.addEventListener('click', event => { if (event.target === overlay) hideHelp(); });
}

function hideHelp() {
  document.getElementById('overlay-help').classList.add('hidden');
}
