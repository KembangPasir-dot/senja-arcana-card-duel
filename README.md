# SENJA ARCANA — Duel of the Ember Court

![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/KembangPasir-dot/senja-arcana-card-duel/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/KembangPasir-dot/senja-arcana-card-duel/reward.svg)

An original 3D card battler built for the make.fun bounty
[Make the best card game](https://make.fun/c/best-card-game-20261218-0000).
Duel rival courts on a tilted marble table at dusk: spend mana, wall up with
Taunt, strike with Rush, and dethrone Empress Selene before the last light fades.

![Duel table](screenshots/1-duel.jpg)

## What's inside

- **60 original cards** across four dusk factions — Ember Court 🔥, Tidebound 🌊,
  Thornveil 🌿 and Starfall ✦ — each with procedurally painted SVG art, readable
  cost / attack / health, and abilities: Taunt, Rush, Shield, Heal, Burn, Draw,
  Poison and Rally.
- **4 playable faction decks** of 30 cards, picked on the title court.
- **Campaign**: climb 12 court seats from Lantern Keeper to Empress of Senja,
  earning up to three stars per seat.
- **Tournament**: an 8-seat bracket — win three duels to take the Ember Crown.
- **Puzzle Hands**: 10 frozen boards, one turn each, find the lethal line.
- **Endless Ladder** and **Quick Duel** for open-ended play.
- **Progression**: duelist level, XP, card unlocks in the 60-card Collection,
  score and combo tracking, three difficulties (Santai / Normal / Brutal).
- A rival AI that plays its curve, respects Taunt, trades when the maths favours
  it, and hunts lethal.
- Original WebAudio dusk soundtrack and card-table effects, with a mute toggle.
  No samples, no network requests, no libraries — pure static files.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). Reduce the rival hero to 0 life before they do the same to you.

- **Mouse**: click a hand card to play it; click a glowing minion, then a target.
- **Keyboard**: `1`–`9` play hand cards, `←`/`→` pick an attacker, `↑` attacks
  the enemy hero, `Space`/`Enter` ends the turn, `Esc` cancels, `H` help, `M` mute.
- Mana grows by 1 each turn (max 10) and refills. Minions wait a turn unless
  they have Rush. Taunt minions must be attacked first. An empty deck wounds
  its hero with escalating fatigue.

## Layout

- `game/` — the static game (`index.html`, `css/`, `js/`), playable offline.
- `screenshots/` — four real renders: duel, title, victory, defeat.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
