// Procedural scene generation + difference mutation.
// A scene is a list of placed objects; the right panel is the same
// list with N chosen objects mutated one way each. Every mutation
// is recorded as a difference {x, y, r, kind, label} so hit-testing,
// hints and the self-test all read the same truth.
import { LEVELS, PANEL_W, PANEL_H, ALL_COLORS } from './config.js';
import { makeRng, hashSeed, pick, range, shuffle } from './random.js';

const SKY_TYPES = new Set(['cloud', 'kite', 'gull', 'star', 'moon', 'butterfly']);
const WATER_TYPES = new Set(['boat', 'buoy', 'fish']);

function zoneY(rng, type, level) {
  if (SKY_TYPES.has(type)) return range(rng, 34, 150);
  if (WATER_TYPES.has(type) && level.water) return range(rng, 268, 382);
  if (type === 'lighthouse' || type === 'telescope') return range(rng, 196, 268);
  return range(rng, 196, 384);
}

function placeObjects(rng, level) {
  const objects = [];
  let guard = 0;
  while (objects.length < level.objects && guard++ < 4000) {
    const type = pick(rng, level.types);
    const x = range(rng, 36, PANEL_W - 36);
    const y = zoneY(rng, type, level);
    const s = range(rng, 0.75, 1.25) * level.scale;
    const minGap = 44 * level.scale;
    if (objects.some((o) => Math.hypot(o.x - x, o.y - y) < minGap)) continue;
    objects.push({
      id: objects.length, type, x, y, s,
      color: pick(rng, ALL_COLORS),
      color2: pick(rng, ALL_COLORS),
      variant: Math.floor(rng() * 3),
      flip: rng() < 0.5 ? 1 : -1,
      seed: Math.floor(rng() * 1e9),
    });
  }
  // Painter's order: sky first, then by height so nearer objects overlap.
  return objects.sort((a, b) => a.y - b.y);
}

const KIND_LABEL = {
  remove: 'something vanished', color: 'a colour changed',
  size: 'something grew or shrank', shift: 'something moved',
  variant: 'a detail changed', flip: 'something turned around',
};

function mutate(rng, obj, kind) {
  const m = { ...obj };
  if (kind === 'remove') return null;
  if (kind === 'color') {
    let c = pick(rng, ALL_COLORS);
    if (c === obj.color) c = ALL_COLORS[(ALL_COLORS.indexOf(c) + 7) % ALL_COLORS.length];
    m.color = c;
  } else if (kind === 'size') {
    m.s = obj.s * (rng() < 0.5 ? 1.45 : 0.62);
  } else if (kind === 'shift') {
    const dx = (rng() < 0.5 ? -1 : 1) * range(rng, 30, 46);
    m.x = Math.min(PANEL_W - 30, Math.max(30, obj.x + dx));
    m.y = obj.y + range(rng, -8, 8);
  } else if (kind === 'variant') {
    m.variant = (obj.variant + 1 + Math.floor(rng() * 2)) % 3;
  } else if (kind === 'flip') {
    m.flip = -obj.flip;
  }
  return m;
}

export function generateLevel(levelIndex, seed = 42) {
  const level = LEVELS[levelIndex];
  const rng = makeRng(hashSeed(seed, 'level', levelIndex));
  const left = placeObjects(rng, level);

  // Choose difference targets spread across the panel: shuffled
  // candidates, rejected if too close to an already chosen one.
  const candidates = shuffle(rng, left.slice());
  const targets = [];
  for (const c of candidates) {
    if (targets.length >= level.diffs) break;
    if (targets.some((t) => Math.hypot(t.x - c.x, t.y - c.y) < 78)) continue;
    targets.push(c);
  }
  // Dense late levels may starve the spread rule; top up loosely.
  for (const c of candidates) {
    if (targets.length >= level.diffs) break;
    if (!targets.includes(c)) targets.push(c);
  }

  const kinds = shuffle(rng, targets.map((_, i) => level.kinds[i % level.kinds.length]));
  const diffs = [];
  const rightById = new Map(left.map((o) => [o.id, { ...o }]));
  targets.forEach((target, i) => {
    const kind = kinds[i];
    const mutated = mutate(rng, target, kind);
    if (mutated === null) rightById.delete(target.id);
    else rightById.set(target.id, mutated);
    const cx = mutated ? (target.x + mutated.x) / 2 : target.x;
    const cy = mutated ? (target.y + mutated.y) / 2 : target.y;
    diffs.push({
      id: i, objectId: target.id, type: target.type, kind,
      label: KIND_LABEL[kind], x: cx, y: cy,
      r: Math.max(30, 34 * target.s),
      found: false,
    });
  });

  return {
    levelIndex, level, seed,
    left, right: [...rightById.values()].sort((a, b) => a.y - b.y),
    diffs,
  };
}
