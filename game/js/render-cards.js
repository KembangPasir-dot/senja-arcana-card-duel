'use strict';
/* SENJA ARCANA card art: every illustration is painted procedurally as SVG —
   a dusk gradient sky, layered palace/mountain silhouettes, and an original
   creature silhouette rimmed in faction light. No image files, no copies. */
const CREATURE_PATHS = {
  dragon: 'M28 196 Q14 150 44 128 Q30 96 62 78 L96 40 Q104 26 122 30 L150 18 L138 44 Q168 52 176 84 Q196 70 190 108 Q186 140 158 146 L166 196 Q140 178 118 190 Q92 204 66 190 Q44 206 28 196 Z',
  knight: 'M100 26 L112 52 L128 44 L124 74 Q142 88 140 122 L146 214 L118 214 L110 150 L92 150 L84 214 L56 214 L62 122 Q60 88 78 74 L74 44 L90 52 Z',
  mage: 'M100 14 L126 74 Q150 84 146 116 L160 216 L42 216 L56 116 Q52 84 76 74 Z',
  beast: 'M30 168 Q22 128 56 116 L84 92 Q96 72 122 78 L158 62 L166 88 Q188 96 184 124 L176 168 L158 168 L150 138 L84 140 L72 168 L52 168 L46 142 Q34 150 30 168 Z',
  serpent: 'M40 214 Q24 176 66 168 Q112 160 104 128 Q96 98 132 88 L168 58 Q186 46 190 66 Q192 88 168 96 L138 112 Q168 128 158 160 Q148 196 96 200 Q58 204 40 214 Z',
  golem: 'M62 58 L138 58 L150 96 L168 104 L160 160 L146 216 L112 216 L104 168 L96 168 L88 216 L54 216 L40 160 L32 104 L50 96 Z',
  sprite: 'M100 84 Q116 84 118 102 Q140 76 168 84 Q150 112 124 118 L138 176 L112 150 L100 196 L88 150 L62 176 L76 118 Q50 112 32 84 Q60 76 82 102 Q84 84 100 84 Z',
  archer: 'M96 30 Q122 34 124 66 L142 92 Q128 104 118 96 L126 216 L96 216 L88 150 L72 216 L46 216 L58 110 Q44 96 58 76 Q72 44 96 30 Z',
  phoenix: 'M100 66 Q112 50 128 58 L118 76 Q158 52 186 72 Q156 104 128 108 L146 168 L116 132 L104 214 L92 132 L62 172 L78 108 Q48 104 18 72 Q48 50 84 76 L76 56 Q92 50 100 66 Z',
  whale: 'M16 132 Q44 88 104 84 Q156 80 176 58 L188 96 Q196 128 164 146 Q110 176 54 160 Q22 150 16 132 Z',
  tree: 'M100 18 Q142 30 148 70 Q178 86 164 118 Q146 146 112 140 L108 216 L90 216 L86 140 Q52 146 36 116 Q24 86 54 68 Q60 28 100 18 Z',
};

const CREATURE_DETAILS = {
  dragon: '<circle cx="126" cy="52" r="5"/><path d="M70 120 Q104 96 140 122" stroke-width="7" fill="none"/>',
  knight: '<path d="M100 26 Q128 8 146 26 Q122 30 112 50" /><rect x="118" y="104" width="34" height="52" rx="14"/>',
  mage: '<circle cx="158" cy="66" r="15"/><rect x="152" y="76" width="9" height="128" rx="4"/>',
  beast: '<path d="M118 80 Q104 48 78 44 Q104 66 104 88" /><circle cx="150" cy="88" r="5"/>',
  serpent: '<circle cx="170" cy="70" r="5"/><path d="M188 62 L206 54 L192 76" />',
  golem: '<circle cx="84" cy="82" r="6"/><circle cx="118" cy="82" r="6"/><path d="M70 120 L130 120" stroke-width="8"/>',
  sprite: '<circle cx="100" cy="98" r="13"/><path d="M100 84 L92 58 L112 74" />',
  archer: '<path d="M150 44 Q186 116 150 196" stroke-width="8" fill="none"/><path d="M150 44 L150 196" stroke-width="3"/>',
  phoenix: '<circle cx="108" cy="72" r="5"/><path d="M84 150 Q100 190 92 222 M116 150 Q104 190 114 222" stroke-width="7" fill="none"/>',
  whale: '<circle cx="52" cy="122" r="5"/><path d="M84 158 Q84 190 64 204 M118 160 Q122 192 104 208" stroke-width="8" fill="none"/>',
  tree: '<circle cx="84" cy="84" r="6"/><circle cx="118" cy="96" r="6"/><path d="M100 140 L100 200" stroke-width="9"/>',
};

function seededSparkles(seed, count, width, height) {
  const rng = makeRng(seed * 7919 + 13);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rng() * width);
    const y = Math.floor(rng() * height * 0.62);
    const r = (rng() * 2.4 + 1).toFixed(1);
    out += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff3c4" opacity="' +
      (0.45 + rng() * 0.55).toFixed(2) + '"/>';
  }
  return out;
}

function distantPalace(seed, colour) {
  const rng = makeRng(seed * 104729 + 7);
  let towers = '';
  let x = -10;
  while (x < 210) {
    const w = 22 + rng() * 30;
    const h = 44 + rng() * 74;
    const spire = rng() > 0.45;
    towers += '<path d="M' + x + ' 240 L' + x + ' ' + (240 - h) +
      (spire ? ' L' + (x + w / 2) + ' ' + (216 - h) : '') +
      ' L' + (x + w) + ' ' + (240 - h) + ' L' + (x + w) + ' 240 Z" fill="' + colour + '" opacity="0.55"/>';
    towers += '<circle cx="' + (x + w / 2) + '" cy="' + (232 - h * 0.55) +
      '" r="2.6" fill="#ffd76e" opacity="0.9"/>';
    x += w + 4 + rng() * 14;
  }
  return towers;
}

function cardArtSvg(card) {
  const faction = FACTIONS[card.faction];
  const seed = card.id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const gid = 'g' + card.id.replace('-', '_');
  const sunX = 52 + (seed % 96);
  const sunY = 62 + (seed % 44);
  return '<svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + faction.sky[0] + '"/>' +
    '<stop offset="0.52" stop-color="' + faction.sky[1] + '"/>' +
    '<stop offset="1" stop-color="' + faction.sky[2] + '"/></linearGradient>' +
    '<linearGradient id="' + gid + 'b" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#4a2566"/>' +
    '<stop offset="0.55" stop-color="#2a1445"/>' +
    '<stop offset="1" stop-color="' + faction.land + '"/></linearGradient></defs>' +
    '<rect width="200" height="260" fill="url(#' + gid + ')"/>' +
    '<circle cx="' + sunX + '" cy="' + sunY + '" r="30" fill="#fff3c4" opacity="0.92"/>' +
    '<circle cx="' + sunX + '" cy="' + sunY + '" r="44" fill="#ffd76e" opacity="0.32"/>' +
    seededSparkles(seed, 18, 200, 260) +
    distantPalace(seed, faction.land) +
    '<path d="M0 260 L0 228 Q52 208 104 224 Q156 238 200 220 L200 260 Z" fill="' + faction.land + '"/>' +
    '<circle cx="100" cy="138" r="74" fill="' + faction.accent + '" opacity="0.22"/>' +
    '<ellipse cx="100" cy="234" rx="58" ry="9" fill="#000" opacity="0.4"/>' +
    '<g transform="translate(18,30) scale(0.82)">' +
    '<path d="' + CREATURE_PATHS[card.kind] + '" fill="url(#' + gid + 'b)" stroke="' + faction.accent +
    '" stroke-width="4" stroke-linejoin="round"/>' +
    '<g fill="' + faction.accent + '" stroke="' + faction.accent + '">' +
    (CREATURE_DETAILS[card.kind] || '') + '</g></g></svg>';
}

function portraitSvg(seed, hue, factionKey) {
  const rng = makeRng(seed * 31 + 5);
  const gid = 'p' + seed + '_' + hue;
  const hairStyle = Math.floor(rng() * 4);
  const skin = ['#f2c49b', '#d99a68', '#a86a42', '#7a4a2e'][Math.floor(rng() * 4)];
  const hair = 'hsl(' + ((hue + 180) % 360) + ',52%,' + (16 + rng() * 18) + '%)';
  const robe = 'hsl(' + hue + ',68%,34%)';
  const robeDark = 'hsl(' + hue + ',72%,20%)';
  let hairShape = '';
  if (hairStyle === 0) hairShape = '<path d="M28 96 Q20 30 60 24 Q100 30 92 96 L80 96 Q86 48 60 42 Q34 48 40 96 Z"/>';
  else if (hairStyle === 1) hairShape = '<circle cx="60" cy="20" r="15"/><path d="M30 78 Q30 30 60 28 Q90 30 90 78 L78 78 Q78 46 60 44 Q42 46 42 78 Z"/>';
  else if (hairStyle === 2) hairShape = '<path d="M34 44 L48 12 L60 36 L74 10 L86 44 Q60 30 34 44 Z"/>';
  else hairShape = '<path d="M28 104 Q18 26 60 22 Q102 26 92 104 L84 104 Q90 52 60 44 Q30 52 36 104 Z"/>';
  const crown = factionKey === 'star' || seed > 100
    ? '<path d="M40 30 L48 12 L60 26 L72 12 L80 30 Q60 22 40 30 Z" fill="#ffd76e" stroke="#8a5a12" stroke-width="2"/>'
    : '<circle cx="60" cy="30" r="6" fill="#ffd76e" stroke="#8a5a12" stroke-width="2"/>';
  return '<svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="hsl(' + hue + ',78%,58%)"/>' +
    '<stop offset="1" stop-color="hsl(' + ((hue + 50) % 360) + ',72%,24%)"/></linearGradient></defs>' +
    '<rect width="120" height="120" fill="url(#' + gid + ')"/>' +
    '<circle cx="60" cy="52" r="40" fill="#fff3c4" opacity="0.4"/>' +
    seededSparkles(seed, 9, 120, 120) +
    '<path d="M12 120 Q18 88 60 84 Q102 88 108 120 Z" fill="' + robe + '"/>' +
    '<path d="M44 88 L60 108 L76 88 L68 84 L60 94 L52 84 Z" fill="#ffd76e"/>' +
    '<path d="M12 120 Q18 88 40 85 L34 120 Z M108 120 Q102 88 80 85 L86 120 Z" fill="' + robeDark + '"/>' +
    '<rect x="50" y="70" width="20" height="20" rx="8" fill="' + skin + '"/>' +
    '<ellipse cx="60" cy="56" rx="21" ry="25" fill="' + skin + '"/>' +
    '<g fill="' + hair + '">' + hairShape + '</g>' + crown +
    '<circle cx="52" cy="56" r="2.6" fill="#24103f"/><circle cx="68" cy="56" r="2.6" fill="#24103f"/>' +
    '<path d="M46 48 Q52 45 57 48 M63 48 Q68 45 74 48" stroke="#24103f" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M53 69 Q60 73 67 69" stroke="#8e2a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<circle cx="60" cy="99" r="5" fill="#e85d8a" stroke="#ffd76e" stroke-width="2"/></svg>';
}

function cardHtml(card, options) {
  const opts = options || {};
  const attack = opts.attack != null ? opts.attack : card.attack;
  const health = opts.health != null ? opts.health : card.health;
  const classes = ['card'].concat(opts.classes || []).join(' ');
  const damaged = health < card.health ? ' damaged' : '';
  const buffed = attack > card.attack ? ' buffed' : '';
  return '<div class="' + classes + '"' + (opts.attrs || '') + '>' +
    '<div class="card-art">' + cardArtSvg(card) + '</div>' +
    '<div class="card-frame-top"><div class="card-name">' + card.name + '</div>' +
    '<div class="card-faction">' + FACTIONS[card.faction].sigil + ' ' + FACTIONS[card.faction].name + '</div></div>' +
    '<div class="card-cost" title="Mana cost">' + card.cost + '</div>' +
    (opts.keyLabel ? '<div class="card-key">' + opts.keyLabel + '</div>' : '') +
    (opts.shieldUp ? '<div class="shield-ring"></div>' : '') +
    (card.abilities.includes('poison') ? '<div class="poison-drip" title="Poison">☠</div>' : '') +
    (opts.sleeping ? '<div class="sleep-mark">💤</div>' : '') +
    '<div class="card-ability">' + abilityText(card) + '</div>' +
    '<div class="card-stats"><div class="stat-orb stat-attack' + buffed + '" title="Attack">' + attack + '</div>' +
    '<div class="stat-orb stat-health' + damaged + '" title="Health">' + health + '</div></div>' +
    (opts.locked ? '<div class="lock-badge">🔒<small>LEVEL ' + card.unlockLevel + '</small></div>' : '') +
    '</div>';
}

function minionCardHtml(minion, extraClasses) {
  const card = CARD_BY_ID[minion.cardId];
  const classes = ['board-card'].concat(extraClasses || []);
  if (!minion.ready && minion.owner === 'player') classes.push('exhausted');
  if (minion.justPlayed) classes.push('just-played');
  return cardHtml(card, {
    classes, attack: minion.attack, health: minion.health,
    shieldUp: minion.shieldUp, sleeping: !minion.ready && minion.justPlayed,
    attrs: ' data-minion="' + minion.uid + '" data-anchor="minion-' + minion.uid + '"',
  });
}
