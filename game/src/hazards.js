// The kitchen hazards of Harvest Hollow: five iron ovens that telegraph then burst into flame,
// and the carving knives Farmer Bramble throws. Both cost Pecky a feather on contact.

import { KNIFE, OVEN, WORLD } from './config.js';

/** The five ovens: two in the Kitchen Yard, one by the barn, one in the Pumpkin Patch, one at the Corn Maze. */
export function createOvens(random) {
  const spots = [
    { x: 1560, y: 1080, name: 'Kitchen Yard Oven' },
    { x: 1760, y: 900, name: 'Roasting Oven' },
    { x: 520, y: 520, name: 'Barn Oven' },
    { x: 820, y: 1180, name: 'Pumpkin Patch Oven' },
    { x: 1180, y: 640, name: 'Corn Maze Oven' },
  ];
  return spots.map((spot) => ({ ...spot, phase: random() * (OVEN.idle + OVEN.telegraph + OVEN.flame) }));
}

const CYCLE = OVEN.idle + OVEN.telegraph + OVEN.flame;

/** 'idle', 'telegraph' or 'flame' for an oven at its current phase. */
export function ovenState(oven) {
  const t = oven.phase % CYCLE;
  if (t < OVEN.idle) return 'idle';
  if (t < OVEN.idle + OVEN.telegraph) return 'telegraph';
  return 'flame';
}

export function stepOvens(ovens, dt) {
  for (const oven of ovens) oven.phase += dt;
}

/** True when (x, y) is inside a flaming oven's burst. */
export function inFlames(ovens, x, y) {
  for (const oven of ovens) {
    if (ovenState(oven) !== 'flame') continue;
    if (Math.hypot(x - oven.x, y - oven.y) < OVEN.flameRadius) return oven;
  }
  return null;
}

export function createKnives() {
  return [];
}

/** Throw a carving knife from the farmer toward where the turkey is heading. */
export function throwKnife(knives, farmer, turkey) {
  const lead = 0.35;
  const tx = turkey.x + turkey.vx * lead;
  const ty = turkey.y + turkey.vy * lead;
  const dx = tx - farmer.x;
  const dy = ty - farmer.y;
  const len = Math.hypot(dx, dy) || 1;
  knives.push({
    x: farmer.x + (dx / len) * 40,
    y: farmer.y + (dy / len) * 40,
    vx: (dx / len) * KNIFE.speed,
    vy: (dy / len) * KNIFE.speed,
    angle: Math.atan2(dy, dx),
    spin: 0,
    life: KNIFE.life,
  });
}

export function stepKnives(knives, dt) {
  for (let i = knives.length - 1; i >= 0; i -= 1) {
    const knife = knives[i];
    knife.x += knife.vx * dt;
    knife.y += knife.vy * dt;
    knife.spin += dt * 14;
    knife.life -= dt;
    if (knife.life <= 0 || knife.x < 0 || knife.y < 0 || knife.x > WORLD.width || knife.y > WORLD.height) {
      knives.splice(i, 1);
    }
  }
}

/** The knife touching (x, y) within `radius`, or null. A hit knife is removed. */
export function knifeHit(knives, x, y, radius) {
  for (let i = 0; i < knives.length; i += 1) {
    const knife = knives[i];
    if (Math.hypot(knife.x - x, knife.y - y) < radius + KNIFE.radius) {
      knives.splice(i, 1);
      return knife;
    }
  }
  return null;
}
