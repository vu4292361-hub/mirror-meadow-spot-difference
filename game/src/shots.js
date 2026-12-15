// Screenshot staging: ?shot=cover|hint|night|victory builds a real
// game position (real clicks through the rules) and freezes it, so
// screenshots/ are honest renders of play, never mock-ups.
import { startLevel, clickAt, useHint } from './state.js';

export function stageShot(game, name, now) {
  if (name === 'cover') {
    startLevel(game, 1, now); // Harbor Noon, mid-hunt
    game.score = 0;
    for (const d of game.scene.diffs.slice(0, 3)) clickAt(game, d.x, d.y);
    game.timeLeft = 64;
    game.message = 'Found it — 3 to go';
  } else if (name === 'hint') {
    startLevel(game, 2, now); // Paper Town with a live hint ring
    game.score = 0;
    for (const d of game.scene.diffs.slice(0, 2)) clickAt(game, d.x, d.y);
    useHint(game, now);
    game.timeLeft = 71;
  } else if (name === 'night') {
    startLevel(game, 3, now); // Night Market, lanterns
    game.score = 0;
    for (const d of game.scene.diffs.slice(0, 4)) clickAt(game, d.x, d.y);
    game.timeLeft = 83;
    game.message = 'Found it — 4 to go';
  } else if (name === 'victory') {
    startLevel(game, 5, now); // Dream Observatory, campaign clear
    game.score = 4200;
    game.totalFound = 36; // levels 1-5 hold 36 of the 48 differences
    for (const d of game.scene.diffs) clickAt(game, d.x, d.y);
    game.timeLeft = 47;
  } else {
    startLevel(game, 0, now);
  }
  return game;
}
