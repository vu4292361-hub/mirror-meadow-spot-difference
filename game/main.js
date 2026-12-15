// Page wiring: input (mouse + keyboard), the clock loop, HUD and
// overlays. All rules live in src/state.js; all drawing in
// src/render.js. ?seed=N replays a campaign, ?shot=… stages the
// screenshot scenes from src/shots.js.
import { LEVELS, PANEL_W, PANEL_H } from './src/config.js';
import {
  newCampaign, startLevel, clickAt, useHint, tick,
  nextLevel, retryLevel, remaining, foundCount, gradeFor,
} from './src/state.js';
import { drawPanel, drawMarkers } from './src/render.js';
import { stageShot } from './src/shots.js';
import { sfx, unlockAudio, setMuted, isMuted } from './src/audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 42);
const shot = params.get('shot');

const game = newCampaign(seed);
const leftCtx = $('left').getContext('2d');
const rightCtx = $('right').getContext('2d');
let lastTickSecond = -1;

if (shot) stageShot(game, shot, performance.now());
else startLevel(game, 0, performance.now());

function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  $('hud-level').textContent = `${game.levelIndex + 1} / ${LEVELS.length}`;
  $('hud-remain').textContent = remaining(game);
  $('hud-found').textContent = `${foundCount(game)} / ${game.scene.diffs.length}`;
  $('hud-score').textContent = game.score.toLocaleString();
  $('hud-streak').textContent = game.streak > 1 ? `×${game.streak} 🔥` : '—';
  $('hud-time').textContent = fmtTime(game.timeLeft);
  document.querySelector('.stat.timer')
    .classList.toggle('danger', game.phase === 'playing' && game.timeLeft <= 15);
  $('level-name').textContent = game.scene.level.name;
  $('level-sub').textContent = game.scene.level.sub;
  $('message').textContent = game.message;
  $('hint-count').textContent = `(${game.hintsLeft})`;
  $('btn-hint').disabled = game.hintsLeft <= 0 || game.phase !== 'playing';
  $('progress').innerHTML = LEVELS.map((_, i) =>
    `<i class="${i < game.levelIndex || game.phase === 'campaign-clear' ? 'done'
      : i === game.levelIndex ? 'now' : ''}"></i>`).join('');
}

function showOverlay() {
  const ov = $('overlay');
  if (game.phase === 'playing') { ov.hidden = true; return; }
  ov.hidden = false;
  if (game.phase === 'level-clear') {
    $('ov-title').textContent = `🎉 ${game.scene.level.name} clear!`;
    $('ov-body').textContent =
      `All ${game.scene.diffs.length} differences found with ${fmtTime(game.timeLeft)} to spare.\n`
      + `Time bonus +${game.lastEvent.timeBonus} · Score ${game.score.toLocaleString()}`;
    $('ov-button').textContent = `Next: ${LEVELS[game.levelIndex + 1].name} →`;
  } else if (game.phase === 'time-up') {
    $('ov-title').textContent = '⏰ Time up!';
    $('ov-body').textContent =
      `${remaining(game)} difference${remaining(game) === 1 ? '' : 's'} stayed hidden in ${game.scene.level.name}.\n`
      + `Score so far ${game.score.toLocaleString()} — the mirror reshuffles on retry.`;
    $('ov-button').textContent = '↻ Retry level';
  } else if (game.phase === 'campaign-clear') {
    $('ov-title').textContent = '🏆 The mirror is whole!';
    $('ov-body').textContent =
      `All six scenes solved · ${game.totalFound} differences found · ${game.totalWrong} wrong clicks\n`
      + `Final score ${game.score.toLocaleString()} · Grade ${gradeFor(game)}`;
    $('ov-button').textContent = '✦ Play a new campaign';
  }
}

function render(now) {
  drawPanel(leftCtx, game.scene, 'left');
  drawPanel(rightCtx, game.scene, 'right');
  drawMarkers(leftCtx, game, now);
  drawMarkers(rightCtx, game, now);
  refreshHud();
  showOverlay();
}

function handleEvent(ev) {
  if (!ev) return;
  if (ev.type === 'found') sfx.found(ev.streak);
  else if (ev.type === 'wrong') { sfx.wrong(); game.wrongFlash = { x: ev.x, y: ev.y, at: performance.now() }; }
  else if (ev.type === 'hint') sfx.hint();
  if (game.phase === 'level-clear' || game.phase === 'campaign-clear') sfx.clear();
  if (game.phase === 'time-up') sfx.over();
}

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * PANEL_W,
    y: (event.clientY - rect.top) / rect.height * PANEL_H,
  };
}

for (const canvas of [$('left'), $('right')]) {
  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const p = panelPoint(canvas, event);
    game.cursor = p;
    handleEvent(clickAt(game, p.x, p.y));
    render(performance.now());
  });
}

$('btn-hint').addEventListener('click', () => {
  unlockAudio();
  handleEvent(useHint(game, performance.now()));
  render(performance.now());
});
$('btn-restart').addEventListener('click', () => {
  retryLevel(game, performance.now());
  render(performance.now());
});
$('btn-new').addEventListener('click', () => {
  Object.assign(game, newCampaign(Math.floor(Math.random() * 1e9)));
  startLevel(game, 0, performance.now());
  render(performance.now());
});
$('btn-mute').addEventListener('click', (e) => {
  setMuted(!isMuted());
  e.currentTarget.textContent = isMuted() ? '♪ Sound off' : '♪ Sound on';
});
$('ov-button').addEventListener('click', () => {
  unlockAudio();
  if (game.phase === 'level-clear') nextLevel(game, performance.now());
  else if (game.phase === 'time-up') retryLevel(game, performance.now());
  else if (game.phase === 'campaign-clear') {
    Object.assign(game, newCampaign(Math.floor(Math.random() * 1e9)));
    startLevel(game, 0, performance.now());
  }
  render(performance.now());
});

game.cursor = { x: PANEL_W / 2, y: PANEL_H / 2 };
addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 42 : 16;
  const k = event.key;
  if (k.startsWith('Arrow') || 'wasdWASD'.includes(k)) {
    unlockAudio();
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') game.cursor.x -= step;
    if (k === 'ArrowRight' || k === 'd' || k === 'D') game.cursor.x += step;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') game.cursor.y -= step;
    if (k === 'ArrowDown' || k === 's' || k === 'S') game.cursor.y += step;
    game.cursor.x = Math.min(PANEL_W - 8, Math.max(8, game.cursor.x));
    game.cursor.y = Math.min(PANEL_H - 8, Math.max(8, game.cursor.y));
    event.preventDefault();
  } else if (k === 'Enter' || k === ' ') {
    unlockAudio();
    handleEvent(clickAt(game, game.cursor.x, game.cursor.y));
    event.preventDefault();
  } else if (k === 'h' || k === 'H') {
    handleEvent(useHint(game, performance.now()));
  } else if (k === 'r' || k === 'R') {
    retryLevel(game, performance.now());
  } else if (k === 'm' || k === 'M') {
    $('btn-mute').click();
  }
  render(performance.now());
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot && game.phase === 'playing') {
    const before = Math.ceil(game.timeLeft);
    tick(game, dt);
    const after = Math.ceil(game.timeLeft);
    if (after !== before && after <= 10 && after > 0 && after !== lastTickSecond) {
      lastTickSecond = after;
      sfx.tick();
    }
    if (game.phase === 'time-up') sfx.over();
  }
  render(now);
  requestAnimationFrame(frame);
}
render(performance.now());
requestAnimationFrame(frame);
