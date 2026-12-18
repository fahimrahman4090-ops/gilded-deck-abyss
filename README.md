# gilded-deck-abyss

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/fahimrahman4090-ops/gilded-deck-abyss/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/fahimrahman4090-ops/gilded-deck-abyss/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Gilded Deck — Abyss of the Nine Districts.** A complete roguelike deckbuilding
card game in a drowned, gilded city, playable offline in a desktop browser with
keyboard and mouse: **57 cards** across four suits (Ember ▲ burn, Tide ● draw,
Thorn ◆ block/thorns, Void ✦ weaken), **24 relics**, **9 branching districts**
with battles, elites, shops, rests, events and treasure, **29 foes** including
9 district bosses ending at THE DEALER, 3 difficulties, card upgrades, and an
endless mode that loops the descent harder. Read the opponent's hand and
telegraphed intent, counter it, and build a deck that survives the abyss.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in program (copies `game/` and `screenshots/` out and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Keys: **1–9** play a card, **E** ends the turn; mouse works everywhere.
No build step, no network requests, no external assets — every file the game
loads lives under `game/`.

## Layout

- `game/index.html` — the page; `game/src/cards.js` — all cards/relics/foes/districts
- `game/src/state.js` — run state, seeded RNG, branching map, rewards, shops, events
- `game/src/combat.js` — turn engine: energy, piles, statuses, enemy intents
- `game/src/render.js` — every screen (title, map, table, reward, shop, victory, defeat)
- `game/src/main.js` — flow, input, sound, deterministic `?shot=` screenshot scenes
- `game/src/table.css` — the gilded table look
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in and its library
- `screenshots/` — 4 real renders of the game (battle, title, victory, defeat)

---

<sub>Entered on [make.fun](https://make.fun/?ref=578mvb1t&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
