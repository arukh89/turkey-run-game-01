// Pecky the turkey: the player's bird. Steering, the feather dash toward the mouse, feather
// lives, brief invulnerability after a hit, and the distance Pecky has run.

import { TURKEY, WORLD } from './config.js';

export function createTurkey() {
  return {
    x: 260,
    y: WORLD.height - 260,
    vx: 0,
    vy: 0,
    face: 1,
    feathers: TURKEY.feathers,
    invulnerable: 0,
    dashLeft: 0,
    dashCooldown: 0,
    dashDx: 1,
    dashDy: 0,
    distance: 0,
    stepPhase: 0,
  };
}

export function resetTurkey(turkey) {
  Object.assign(turkey, createTurkey());
}

/** Advance Pecky one step. `move` is the key vector; `aim` is the world-space dash target. */
export function stepTurkey(turkey, dt, move, aim, wantDash) {
  turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
  turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);

  if (wantDash && turkey.dashCooldown <= 0 && turkey.dashLeft <= 0) {
    const dx = aim.x - turkey.x;
    const dy = aim.y - turkey.y;
    const len = Math.hypot(dx, dy) || 1;
    turkey.dashDx = dx / len;
    turkey.dashDy = dy / len;
    turkey.dashLeft = TURKEY.dashTime;
    turkey.dashCooldown = TURKEY.dashCooldown;
  }

  let vx;
  let vy;
  if (turkey.dashLeft > 0) {
    turkey.dashLeft -= dt;
    vx = turkey.dashDx * TURKEY.dashSpeed;
    vy = turkey.dashDy * TURKEY.dashSpeed;
  } else {
    const len = Math.hypot(move.x, move.y) || 1;
    vx = (move.x / len) * TURKEY.speed;
    vy = (move.y / len) * TURKEY.speed;
    if (move.x === 0 && move.y === 0) { vx = 0; vy = 0; }
  }

  turkey.x = Math.min(WORLD.width - TURKEY.radius, Math.max(TURKEY.radius, turkey.x + vx * dt));
  turkey.y = Math.min(WORLD.height - TURKEY.radius, Math.max(TURKEY.radius, turkey.y + vy * dt));
  turkey.vx = vx;
  turkey.vy = vy;
  if (vx !== 0) turkey.face = vx > 0 ? 1 : -1;
  const speed = Math.hypot(vx, vy);
  turkey.distance += (speed * dt) / 40;
  turkey.stepPhase += speed * dt * 0.06;
  return speed;
}

/** Take a hit: lose one feather and blink. Returns true when no feathers remain. */
export function hurtTurkey(turkey, fromX, fromY) {
  if (turkey.invulnerable > 0) return false;
  turkey.feathers -= 1;
  turkey.invulnerable = TURKEY.invulnerable;
  const dx = turkey.x - fromX;
  const dy = turkey.y - fromY;
  const len = Math.hypot(dx, dy) || 1;
  turkey.x = Math.min(WORLD.width - TURKEY.radius, Math.max(TURKEY.radius, turkey.x + (dx / len) * 90));
  turkey.y = Math.min(WORLD.height - TURKEY.radius, Math.max(TURKEY.radius, turkey.y + (dy / len) * 90));
  return turkey.feathers <= 0;
}
