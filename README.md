# Featherbreak — Pecky's Escape from Harvest Hollow

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/arukh89/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/arukh89/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Entry for the [turkey-run-game-01 bounty on make.fun](https://make.fun/bounty/turkey-run-game-01).

A turkey escape game for the make.fun turkey-run-game-01 bounty. Thanksgiving dinner is
tonight, and Pecky the turkey is the main course. Outrun Farmer Bramble across the Harvest
Hollow farmyard, dodge the five iron ovens and his thrown carving knives, gather the 6 Golden
Corn hidden at the Pumpkin Patch, Corn Maze, Old Well, Apple Orchard, Kitchen Yard and
Riverbank Path, then dash through the Freedom Gate at Riverbank Freedom.

## How to play

- **WASD / arrow keys** — run
- **Mouse + click, or Space** — feather dash toward the mouse
- **Enter / click** — start · **P** — pause · **R** — restart
- Three feathers are Pecky's lives. Oven flames, carving knives and Farmer Bramble's lunge
  each cost one feather. Corn snacks restore the dash.

## Run it

Static files, no build step, no network requests:

```
node serve.ts        # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static HTTP server. The entry program hands the game in:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/turkey.js` — Pecky: steering, feather dash, feathers
- `game/src/farmer.js` — Farmer Bramble: chase, telegraphed lunge, knife throws
- `game/src/hazards.js` — the ovens' flame bursts and the carving knives
- `game/src/world.js` — Harvest Hollow: Golden Corn, snacks, the Freedom Gate, score
- `game/src/render.js` — the farmyard, title screen, HUD and end screens
- `game/src/audio.js` — original procedural WebAudio sounds
- `screenshots/` — real renders of the game (title, play, gate, escaped)

All art, sounds and names are original. MIT licensed.
