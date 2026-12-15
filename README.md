[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/vu4292361-hub/mirror-meadow-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/vu4292361-hub/mirror-meadow-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# 🪞 MIRROR MEADOW — Spot the Difference

A complete original spot-the-difference game for the make.fun
"best spot the difference game" bounty. Six mirrored scenes —
Meadow Morning, Harbor Noon, Paper Town, Night Market, Snow
Village and the Dream Observatory — each generated procedurally
from a seed, each hiding more differences than the last:
**5 → 6 → 7 → 8 → 10 → 12**, 48 in a full campaign.

## How it plays

- **Two near-identical pictures side by side** — ORIGINAL and
  THE MIRROR. Click either one to mark a difference; a green
  ring with a tick lands on **both** panels at once, the
  REMAINING counter drops, and a streak flame builds your score.
- **Differences are hidden by design**, six mutation kinds:
  something vanished, a colour changed, something grew or
  shrank, something moved, a detail changed (petal counts,
  window lights, tail curls…), or something turned around.
  Later levels pack denser scenes with smaller sprites, so the
  hunt stays fair but never obvious.
- **Time pressure you can feel**: a countdown per level, the
  timer card turns red under 15 seconds with tick sounds, a
  wrong click costs **−5s and −40 points** and breaks your
  streak, and leftover seconds convert to a time bonus.
- **A hint that behaves**: 3 per level, −75 points, a pulsing
  dashed ring around the difference farthest from everything
  you have already found, named in words ("a colour changed").
- Mouse or keyboard: arrows/WASD move the ring, Enter marks,
  H hint, R restart, M mute. `?seed=N` replays a campaign
  exactly; `?shot=cover|hint|night|victory` stages the
  screenshot scenes from real positions. Finish all six scenes
  for a grade from D to **S · Flawless Mirror**.

## Run it

Static files only, no build step, no network requests, no
external assets/fonts/libraries — pure canvas/DOM, all art
drawn in code (26 sprite painters), all sound synthesised
with WebAudio on the spot.

```sh
node main.ts serve        # http://localhost:8080
node main.ts --self-test  # headless verification of the rules
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in + dossier.json
```

## Structure

- `game/index.html`, `game/style.css`, `game/main.js` — page
  shell, HUD (remaining counter front and centre), input wiring
- `game/src/config.js` — the six levels, palettes, scoring
- `game/src/scene.js` — procedural scene generation and the
  six difference mutations, spread so hunts scan the whole frame
- `game/src/state.js` — rules: clicking, streaks, hints, clock,
  campaign progression, grading
- `game/src/render.js` — layered backdrops, 26 hand-drawn
  sprites, found markers, hint pulse, keyboard ring
- `game/src/random.js` — deterministic seeded RNG
- `game/src/audio.js` — WebAudio synth effects
- `game/src/shots.js` — screenshot staging from real positions
- `game/src/selftest.js` — headless checks behind `--self-test`
- `main.ts` — make.fun hand-in · `serve.ts` — tiny local server
- `vendor/makefun-game.ts` — kit library, unchanged
- `screenshots/` — 4 real renders; `1-cover.jpg` is the cover

MIT licensed (see `LICENSE`).
