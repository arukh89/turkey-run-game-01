// The screenshot scenes behind ?shot=start|play|gate|end. Each plays the real Featherbreak
// rules forward with an autopilot that runs for the nearest Golden Corn (or the Freedom Gate),
// veers away from Farmer Bramble, oven flames and knives, and dashes when the farmer closes in.

import { STEP } from './config.js';
import { ovenState } from './hazards.js';
import { EVENT_CAUGHT, EVENT_ESCAPED, GATE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function autopilot(world) {
  const { turkey, farmer, ovens, knives, golden } = world.state;
  let target = null;
  let bestDist = Infinity;
  for (const corn of golden) {
    if (corn.taken) continue;
    const d = Math.hypot(corn.x - turkey.x, corn.y - turkey.y);
    if (d < bestDist) { bestDist = d; target = corn; }
  }
  if (!target) target = GATE;

  let mx = target.x - turkey.x;
  let my = target.y - turkey.y;
  const tLen = Math.hypot(mx, my) || 1;
  mx /= tLen; my /= tLen;

  const repel = (x, y, radius, weight) => {
    const dx = turkey.x - x;
    const dy = turkey.y - y;
    const d = Math.hypot(dx, dy);
    if (d > 0 && d < radius) {
      mx += (dx / d) * weight * (1 - d / radius);
      my += (dy / d) * weight * (1 - d / radius);
    }
  };
  repel(farmer.x, farmer.y, 300, 2.2);
  for (const oven of ovens) {
    if (ovenState(oven) !== 'idle') repel(oven.x, oven.y, 210, 2.4);
  }
  for (const knife of knives) repel(knife.x, knife.y, 150, 2.0);

  const farmerDist = Math.hypot(farmer.x - turkey.x, farmer.y - turkey.y);
  const dash = farmerDist < 170 && turkey.dashCooldown <= 0;
  const aim = dash
    ? { x: turkey.x + (turkey.x - farmer.x), y: turkey.y + (turkey.y - farmer.y) }
    : target;
  return { move: { x: mx, y: my }, aim, dash };
}

function playFor(world, seconds) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const control = autopilot(world);
    const events = world.step(STEP, control.move, control.aim, control.dash);
    if (events & (EVENT_ESCAPED | EVENT_CAUGHT)) break;
  }
}

/** Set `world` to the named scene and return the screen to draw and the best score to show. */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    playFor(world, 8);
    return { screen: world.state.outcome ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'gate') {
    // Run until every Golden Corn is gathered, then a breath more toward the open gate.
    for (let i = 0; i < 240 / STEP && world.goldenCount() < 6 && !world.state.outcome; i += 1) {
      const control = autopilot(world);
      world.step(STEP, control.move, control.aim, control.dash);
    }
    playFor(world, 1.2);
    return { screen: world.state.outcome ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    playFor(world, 150);
    if (!world.state.outcome) {
      // A cautious pilot may still be running: walk Pecky through the gate the honest way by
      // gathering any remaining corn first, then let the real rules end the run.
      playFor(world, 150);
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  // start: a few idle seconds behind the title so the farmyard is alive.
  for (let i = 0; i < 3 / STEP; i += 1) {
    const control = autopilot(world);
    world.step(STEP, control.move, control.aim, false);
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
