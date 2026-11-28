// Farmer Bramble: the pursuer. He chases Pecky across Harvest Hollow, telegraphs and lunges
// with his net, and throws carving knives. He quickens with every Golden Corn Pecky takes.

import { FARMER, WORLD } from './config.js';

export function createFarmer() {
  return {
    x: 120,
    y: WORLD.height - 120,
    vx: 0,
    vy: 0,
    face: 1,
    lungeTimer: FARMER.lungeEvery,
    telegraph: 0,
    lunging: 0,
    lungeDx: 1,
    lungeDy: 0,
    knifeTimer: 2.2,
    stepPhase: 0,
  };
}

export function resetFarmer(farmer) {
  Object.assign(farmer, createFarmer());
}

/**
 * Advance Farmer Bramble one step toward the turkey. Returns 'knife' on the step he throws a
 * carving knife, otherwise null.
 */
export function stepFarmer(farmer, dt, turkey, goldenCorn) {
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;

  let speed = FARMER.speed + goldenCorn * FARMER.speedPerCorn;
  let mx = ux;
  let my = uy;

  if (farmer.lunging > 0) {
    farmer.lunging -= dt;
    speed = FARMER.lungeSpeed;
    mx = farmer.lungeDx;
    my = farmer.lungeDy;
  } else if (farmer.telegraph > 0) {
    farmer.telegraph -= dt;
    speed = 40;
    if (farmer.telegraph <= 0) {
      farmer.lunging = FARMER.lungeTime;
      farmer.lungeDx = ux;
      farmer.lungeDy = uy;
    }
  } else {
    farmer.lungeTimer -= dt;
    if (farmer.lungeTimer <= 0 && dist < 520) {
      farmer.telegraph = FARMER.lungeTelegraph;
      farmer.lungeTimer = FARMER.lungeEvery;
    }
  }

  farmer.x = Math.min(WORLD.width - FARMER.radius, Math.max(FARMER.radius, farmer.x + mx * speed * dt));
  farmer.y = Math.min(WORLD.height - FARMER.radius, Math.max(FARMER.radius, farmer.y + my * speed * dt));
  farmer.vx = mx * speed;
  farmer.vy = my * speed;
  if (mx !== 0) farmer.face = mx > 0 ? 1 : -1;
  farmer.stepPhase += speed * dt * 0.05;

  farmer.knifeTimer -= dt;
  if (farmer.knifeTimer <= 0 && dist > 240 && dist < 900) {
    farmer.knifeTimer = FARMER.knifeEvery;
    return 'knife';
  }
  if (farmer.knifeTimer <= 0) farmer.knifeTimer = 0.6;
  return null;
}
