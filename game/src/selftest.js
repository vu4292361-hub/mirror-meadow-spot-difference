// Headless verification, run with `node main.ts --self-test`.
// Drives the real rules: generation, mutation, clicking, hints,
// the clock, scoring and a full campaign playthrough.
import { LEVELS, PANEL_W, PANEL_H } from './config.js';
import { generateLevel } from './scene.js';
import {
  newCampaign, startLevel, clickAt, useHint, tick,
  nextLevel, remaining, gradeFor,
} from './state.js';

export function runSelfTest() {
  let passed = 0, failed = 0;
  const check = (name, ok) => {
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
    ok ? passed++ : failed++;
  };

  // 1. Every level generates its promised difference count.
  check('all 6 levels generate promised diff counts',
    LEVELS.every((l, i) => generateLevel(i, 42).diffs.length === l.diffs));

  // 2. Differences are inside the panel and not stacked on each other.
  check('diffs in-bounds and spread apart', LEVELS.every((_, i) => {
    const { diffs } = generateLevel(i, 7);
    return diffs.every((d) => d.x > 0 && d.x < PANEL_W && d.y > 0 && d.y < PANEL_H)
      && diffs.every((a, j) => diffs.every((b, k) =>
        j === k || Math.hypot(a.x - b.x, a.y - b.y) > 34));
  }));

  // 3. Right panel really differs: mutated/removed objects only.
  check('right panel differs exactly at diff targets', LEVELS.every((_, i) => {
    const s = generateLevel(i, 99);
    const leftById = new Map(s.left.map((o) => [o.id, o]));
    const rightById = new Map(s.right.map((o) => [o.id, o]));
    const changed = s.left.filter((o) => {
      const r = rightById.get(o.id);
      return !r || JSON.stringify(r) !== JSON.stringify(leftById.get(o.id));
    });
    return changed.length === s.diffs.length
      && changed.every((o) => s.diffs.some((d) => d.objectId === o.id));
  }));

  // 4. Determinism: same seed, same scene byte for byte.
  check('generation is deterministic',
    JSON.stringify(generateLevel(3, 5)) === JSON.stringify(generateLevel(3, 5))
    && JSON.stringify(generateLevel(3, 5)) !== JSON.stringify(generateLevel(3, 6)));

  // 5. Clicking a difference finds it, scores, and rings the streak.
  {
    const g = startLevel(newCampaign(42), 0);
    const d = g.scene.diffs[0];
    const ev = clickAt(g, d.x, d.y);
    check('click on a diff finds it and scores',
      ev.type === 'found' && d.found && g.score >= 100 && remaining(g) === 4);
    const again = clickAt(g, d.x, d.y);
    check('re-clicking a found marker is a no-op', again.type === 'already' && g.totalWrong === 0);
  }

  // 6. A wrong click costs score and time and breaks the streak.
  {
    const g = startLevel(newCampaign(42), 0);
    clickAt(g, g.scene.diffs[0].x, g.scene.diffs[0].y);
    const before = { score: g.score, time: g.timeLeft };
    // Find a point far from every diff.
    let spot = null;
    for (let x = 20; x < PANEL_W && !spot; x += 17) {
      for (let y = 20; y < PANEL_H; y += 17) {
        if (g.scene.diffs.every((d) => Math.hypot(d.x - x, d.y - y) > d.r + 4)) { spot = { x, y }; break; }
      }
    }
    const ev = clickAt(g, spot.x, spot.y);
    check('wrong click penalises score, time and streak',
      ev.type === 'wrong' && g.score === before.score - 40
      && g.timeLeft === before.time - 5 && g.streak === 0);
  }

  // 7. Hints are limited, cost points and point at an unfound diff.
  {
    const g = startLevel(newCampaign(42), 1);
    g.score = 500;
    const ev = useHint(g, 1000);
    check('hint targets an unfound diff and costs',
      ev.type === 'hint' && !ev.diff.found && g.hintsLeft === 2 && g.score === 425);
    useHint(g, 1000); useHint(g, 1000);
    check('hints run out', useHint(g, 1000).type === 'no-hints');
  }

  // 8. The clock ends the level; finding all ends it sooner.
  {
    const g = startLevel(newCampaign(42), 0);
    tick(g, LEVELS[0].seconds + 1);
    check('clock reaching zero is time-up', g.phase === 'time-up');
    const g2 = startLevel(newCampaign(42), 0);
    for (const d of g2.scene.diffs) clickAt(g2, d.x, d.y);
    check('finding all clears the level with time bonus',
      g2.phase === 'level-clear' && g2.lastEvent.timeBonus > 0);
  }

  // 9. Full campaign playthrough reaches campaign-clear and grades.
  {
    const g = newCampaign(123);
    startLevel(g, 0);
    let guard = 0;
    while (g.phase !== 'campaign-clear' && guard++ < 20) {
      for (const d of g.scene.diffs) clickAt(g, d.x, d.y);
      if (g.phase === 'level-clear') nextLevel(g);
    }
    const totalDiffs = LEVELS.reduce((s, l) => s + l.diffs, 0);
    check('campaign playthrough clears all 6 levels',
      g.phase === 'campaign-clear' && g.totalFound === totalDiffs && g.score > 0);
    check('flawless campaign grades S', gradeFor(g).startsWith('S'));
  }

  // 10. Difficulty really rises across the table.
  check('difficulty rises: more diffs, denser scenes, smaller objects',
    LEVELS.every((l, i) => i === 0
      || (l.diffs > LEVELS[i - 1].diffs && l.objects > LEVELS[i - 1].objects
        && l.scale < LEVELS[i - 1].scale)));

  console.log(`\nself-test: ${passed}/${passed + failed} passed`);
  return failed === 0;
}
