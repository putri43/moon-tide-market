[![Make the best fishing game](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/putri43/moon-tide-market/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/putri43/moon-tide-market/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

# MOON-TIDE MARKET — cast into the silver current, sell before dawn: 36 species · 8 spots · 14 baits

The moon drags the tide, and the tide drags a glowing **silver current**
across the water. Fish rise only in that moving lane. Cast into it, read
the bite, fight the fish on a tension meter — hold to reel, ease off in
the red or the line snaps — then keep your catch fresh in the crate and
sell at the dawn market before the price falls at 05:00.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network.

- **Hold CLICK / SPACE** to charge the cast, release to throw. Land the
  float in the silver current for far faster, rarer bites.
- **CLICK / SPACE** the instant the float plunges to hook the fish.
- **Hold SPACE** to reel. Watch the tension meter: reeling while the
  fish runs or leaps spikes tension; past the red line for long and the
  line snaps. Slack too long and it shakes free.
- **Q** cycle bait · **1–8** travel between spots · **M** dawn market
  (sell the crate, fulfil the day's order) · **B** shop · **L** log.

## What's inside

- **36 species** (4 legendaries rise only in the current at full tide),
  each with habitat, favourite bait, weight range, price and fight style
- **8 spots** from Village Dock to The Deep Hollow, opened by better boats
- **14 baits**, **24 market orders**, **18 shop items** (rods, lines,
  floats, boats, bait) that change reach, tension limit and bite window
- **6 weathers** and a full night cycle: dusk, midnight, before dawn,
  dawn market — the market multiplier falls from ×2.0 to ×0.8
- Collection log with best weights, crate freshness, procedural
  WebAudio splashes, reel clicks, line strain and the market bell

## Layout

- `game/` — the static game (canvas, ES modules, no dependencies)
- `screenshots/` — four renders of the game itself
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
