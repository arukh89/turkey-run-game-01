// Featherbreak tuning: every number and colour in one place. The view is a fixed 1280x720
// logical window onto the larger Harvest Hollow farmyard; the renderer scales it to the screen.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 2200, height: 1500 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const TURKEY = {
  radius: 26,
  speed: 252,
  dashSpeed: 640,
  dashTime: 0.18,
  dashCooldown: 1.5,
  invulnerable: 1.6,
  feathers: 3,
};

export const FARMER = {
  radius: 30,
  speed: 232,
  speedPerCorn: 9,
  lungeEvery: 4.0,
  lungeTelegraph: 0.55,
  lungeSpeed: 540,
  lungeTime: 0.42,
  knifeEvery: 3.1,
};

export const OVEN = {
  radius: 44,
  flameRadius: 118,
  idle: 2.6,
  telegraph: 0.85,
  flame: 0.95,
};

export const KNIFE = { speed: 440, radius: 14, life: 2.2 };
export const GOLDEN_CORN_NEEDED = 6;
export const SNACK_POINTS = 10;
export const GOLDEN_POINTS = 150;

export const PALETTE = {
  grass: '#7fae4c',
  grassDark: '#6b9a3e',
  dirt: '#c9a86a',
  dirtDark: '#b08d52',
  fence: '#8a5a33',
  barn: '#b23a2e',
  barnRoof: '#7e2a22',
  pumpkin: '#e8862e',
  corn: '#f2c94c',
  cornLeaf: '#4e8f3a',
  river: '#4fa8c9',
  riverLight: '#7cc4de',
  turkeyBody: '#8a5230',
  turkeyDark: '#6e3f22',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#c94f2e'],
  head: '#7fa6c9',
  wattle: '#e5534b',
  beak: '#f2a541',
  farmerShirt: '#c0392b',
  farmerOveralls: '#2e5f8a',
  farmerHat: '#e8c96a',
  skin: '#f0c297',
  ovenBody: '#3c4148',
  ovenDoor: '#23262b',
  flame: '#f2792f',
  flameCore: '#ffd23f',
  knifeBlade: '#d7dde6',
  knifeHandle: '#7a4a26',
  panel: 'rgba(24,20,14,0.82)',
  text: '#fff7e8',
  muted: '#d8cbb2',
  danger: '#ff5a4e',
  good: '#8ee08a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'featherbreak.best';
