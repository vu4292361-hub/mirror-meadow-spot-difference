// Game rules: clicking, scoring, streaks, hints, the clock and
// campaign progression. Pure logic, no DOM — the self-test drives
// this file headlessly exactly as the page does.
import { LEVELS, SCORING } from './config.js';
import { generateLevel } from './scene.js';

export function newCampaign(seed = 42) {
  return {
    seed, levelIndex: 0, score: 0, totalFound: 0, totalWrong: 0,
    phase: 'playing', // playing | level-clear | time-up | campaign-clear
    scene: null, timeLeft: 0, hintsLeft: 0, streak: 0,
    message: '', lastEvent: null, hintDiffId: null, hintUntil: 0,
    startedAt: 0,
  };
}

export function startLevel(game, levelIndex, now = 0) {
  game.levelIndex = levelIndex;
  game.scene = generateLevel(levelIndex, game.seed);
  game.timeLeft = LEVELS[levelIndex].seconds;
  game.hintsLeft = SCORING.hintsPerLevel;
  game.streak = 0;
  game.phase = 'playing';
  game.hintDiffId = null;
  game.message = `Find ${game.scene.diffs.length} differences`;
  game.startedAt = now;
  return game;
}

export const remaining = (game) => game.scene.diffs.filter((d) => !d.found).length;
export const foundCount = (game) => game.scene.diffs.filter((d) => d.found).length;

// A click lands in panel coordinates (either panel — the hunt is
// symmetric). Returns an event describing what happened.
export function clickAt(game, x, y) {
  if (game.phase !== 'playing') return { type: 'ignored' };
  const hit = game.scene.diffs.find(
    (d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (hit) {
    hit.found = true;
    game.streak += 1;
    game.totalFound += 1;
    const gained = SCORING.find + SCORING.streakBonus * (game.streak - 1);
    game.score += gained;
    if (game.hintDiffId === hit.id) game.hintDiffId = null;
    game.message = remaining(game) === 0
      ? 'Every difference found!'
      : `Found it — ${remaining(game)} to go`;
    game.lastEvent = { type: 'found', diff: hit, gained, streak: game.streak };
    if (remaining(game) === 0) finishLevel(game);
    return game.lastEvent;
  }
  // Clicking an already-found marker is a gentle no-op, not a miss.
  const already = game.scene.diffs.find(
    (d) => d.found && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (already) {
    game.message = 'Already marked — keep hunting';
    game.lastEvent = { type: 'already', diff: already };
    return game.lastEvent;
  }
  game.streak = 0;
  game.totalWrong += 1;
  game.score = Math.max(0, game.score - SCORING.wrongPenalty);
  game.timeLeft = Math.max(0, game.timeLeft - SCORING.wrongSeconds);
  game.message = `Not there — −${SCORING.wrongSeconds}s`;
  game.lastEvent = { type: 'wrong', x, y };
  if (game.timeLeft <= 0) timeUp(game);
  return game.lastEvent;
}

export function useHint(game, now = 0) {
  if (game.phase !== 'playing') return { type: 'ignored' };
  if (game.hintsLeft <= 0) {
    game.message = 'No hints left this level';
    game.lastEvent = { type: 'no-hints' };
    return game.lastEvent;
  }
  const open = game.scene.diffs.filter((d) => !d.found);
  if (!open.length) return { type: 'ignored' };
  // Hint the difference the player is least likely to have scanned:
  // the one farthest from every found marker.
  const found = game.scene.diffs.filter((d) => d.found);
  const target = open.slice().sort((a, b) => {
    const da = found.length ? Math.min(...found.map((f) => Math.hypot(f.x - a.x, f.y - a.y))) : 0;
    const db = found.length ? Math.min(...found.map((f) => Math.hypot(f.x - b.x, f.y - b.y))) : 0;
    return db - da;
  })[0];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - SCORING.hintCost);
  game.hintDiffId = target.id;
  game.hintUntil = now + 2600;
  game.message = `Hint: ${target.label}, glowing ring`;
  game.lastEvent = { type: 'hint', diff: target };
  return game.lastEvent;
}

export function tick(game, dtSeconds) {
  if (game.phase !== 'playing') return game.phase;
  game.timeLeft = Math.max(0, game.timeLeft - dtSeconds);
  if (game.timeLeft <= 0) timeUp(game);
  return game.phase;
}

function finishLevel(game) {
  const bonus = Math.ceil(game.timeLeft) * SCORING.timeBonusPerSecond;
  game.score += bonus;
  game.lastEvent = { ...game.lastEvent, timeBonus: bonus };
  game.phase = game.levelIndex >= LEVELS.length - 1 ? 'campaign-clear' : 'level-clear';
  game.message = game.phase === 'campaign-clear'
    ? 'The mirror is whole again — campaign complete!'
    : `Level clear! Time bonus +${bonus}`;
}

function timeUp(game) {
  game.phase = 'time-up';
  game.message = `Time! ${remaining(game)} difference${remaining(game) === 1 ? '' : 's'} stayed hidden`;
}

export function nextLevel(game, now = 0) {
  if (game.phase !== 'level-clear') return game;
  return startLevel(game, game.levelIndex + 1, now);
}

export function retryLevel(game, now = 0) {
  return startLevel(game, game.levelIndex, now);
}

export function gradeFor(game) {
  const max = LEVELS.reduce((sum, l) => sum + l.diffs, 0);
  const ratio = game.totalFound / max;
  if (game.phase === 'campaign-clear' && game.totalWrong === 0) return 'S · Flawless Mirror';
  if (ratio >= 0.9) return 'A · Eagle Eye';
  if (ratio >= 0.7) return 'B · Sharp Spotter';
  if (ratio >= 0.45) return 'C · Keen Hunter';
  return 'D · Mirror Apprentice';
}
