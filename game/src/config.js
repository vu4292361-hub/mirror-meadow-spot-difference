// MIRROR MEADOW — level table. Six hand-tuned scenes; difficulty
// rises through more differences, denser scenes, smaller objects
// and subtler mutation kinds, never through unfair ones.
export const PANEL_W = 560;
export const PANEL_H = 420;

export const LEVELS = [
  {
    name: 'Meadow Morning', sub: 'Level 1 · warm-up hunt',
    diffs: 5, seconds: 90, objects: 24, scale: 1.12,
    kinds: ['remove', 'color', 'size', 'variant'],
    sky: ['#bfe8ff', '#eaf9ff'], far: '#9fd8a8', near: '#6fbf73',
    ground: '#57a85e', accent: '#ffcf5c', night: false, water: false,
    types: ['tree', 'flower', 'mushroom', 'kite', 'cloud', 'butterfly', 'house', 'sunflower'],
  },
  {
    name: 'Harbor Noon', sub: 'Level 2 · boats & buoys',
    diffs: 6, seconds: 100, objects: 28, scale: 1.05,
    kinds: ['remove', 'color', 'size', 'shift', 'variant'],
    sky: ['#a8dcff', '#e6f7ff'], far: '#7fc4d8', near: '#4fa8c9',
    ground: '#2e86ab', accent: '#ff8a5c', night: false, water: true,
    types: ['boat', 'buoy', 'gull', 'cloud', 'lighthouse', 'fish', 'kite', 'flag'],
  },
  {
    name: 'Paper Town', sub: 'Level 3 · rooftops & windows',
    diffs: 7, seconds: 110, objects: 32, scale: 0.98,
    kinds: ['remove', 'color', 'size', 'shift', 'variant', 'flip'],
    sky: ['#ffd9a8', '#fff3df'], far: '#e8a87c', near: '#c97b5a',
    ground: '#a85f45', accent: '#7c4dff', night: false, water: false,
    types: ['house', 'tree', 'lantern', 'cat', 'flower', 'cloud', 'bicycle', 'window'],
  },
  {
    name: 'Night Market', sub: 'Level 4 · lantern light',
    diffs: 8, seconds: 120, objects: 36, scale: 0.92,
    kinds: ['remove', 'color', 'size', 'shift', 'variant', 'flip'],
    sky: ['#1d2447', '#3a2f5e'], far: '#2c3560', near: '#232a4a',
    ground: '#1a1f3a', accent: '#ffb84d', night: true, water: false,
    types: ['lantern', 'stall', 'cat', 'star', 'moon', 'teapot', 'umbrella', 'flag'],
  },
  {
    name: 'Snow Village', sub: 'Level 5 · white on white',
    diffs: 10, seconds: 135, objects: 40, scale: 0.86,
    kinds: ['remove', 'color', 'size', 'shift', 'variant', 'flip'],
    sky: ['#cfe4f7', '#f4faff'], far: '#b9d2e8', near: '#e8f2fa',
    ground: '#ffffff', accent: '#e5484d', night: false, water: false,
    types: ['pine', 'house', 'snowman', 'lantern', 'cat', 'star', 'mushroom', 'flag'],
  },
  {
    name: 'Dream Observatory', sub: 'Level 6 · the last mirror',
    diffs: 12, seconds: 150, objects: 46, scale: 0.8,
    kinds: ['remove', 'color', 'size', 'shift', 'variant', 'flip'],
    sky: ['#141b3d', '#43306e'], far: '#2a2f5e', near: '#1f2450',
    ground: '#171c40', accent: '#7ef0d4', night: true, water: true,
    types: ['star', 'moon', 'telescope', 'lantern', 'cat', 'boat', 'flower', 'kite'],
  },
];

export const PALETTES = {
  warm: ['#e5484d', '#f76b15', '#ffb224', '#e93d82', '#8e4ec6'],
  cool: ['#0090ff', '#12a594', '#30a46c', '#6e56cf', '#00a2c7'],
  soft: ['#f3a6c0', '#a6d8f3', '#b8e6b0', '#f9e29c', '#d3b8f3'],
  bright: ['#ffcf5c', '#ff8a5c', '#5cd6ff', '#9dff70', '#ff70a6'],
};
export const ALL_COLORS = [...PALETTES.warm, ...PALETTES.cool, ...PALETTES.soft, ...PALETTES.bright];

export const SCORING = {
  find: 100, streakBonus: 25, wrongPenalty: 40, wrongSeconds: 5,
  hintCost: 75, timeBonusPerSecond: 5, hintsPerLevel: 3,
};
