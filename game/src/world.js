// The Harvest Hollow world: Pecky, Farmer Bramble, the ovens and knives, six Golden Corn
// scattered over named places, corn snacks, and the Riverbank Freedom gate that opens once
// every Golden Corn is gathered. Stepping through it escapes; losing every feather is caught.

import { GOLDEN_CORN_NEEDED, GOLDEN_POINTS, SNACK_POINTS, TURKEY } from './config.js';
import { createTurkey, hurtTurkey, resetTurkey, stepTurkey } from './turkey.js';
import { createFarmer, resetFarmer, stepFarmer } from './farmer.js';
import { createKnives, createOvens, inFlames, knifeHit, stepKnives, stepOvens, throwKnife } from './hazards.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_CAUGHT = 8;
export const EVENT_DASH = 16;

export const GATE = { x: 2050, y: 180, radius: 74 };

const GOLDEN_SPOTS = [
  { x: 420, y: 1120, place: 'Pumpkin Patch' },
  { x: 760, y: 760, place: 'Corn Maze' },
  { x: 1150, y: 1150, place: 'Old Well' },
  { x: 1420, y: 520, place: 'Apple Orchard' },
  { x: 1750, y: 1180, place: 'Kitchen Yard' },
  { x: 1920, y: 620, place: 'Riverbank Path' },
];

export function createWorld(random) {
  const state = {
    turkey: createTurkey(),
    farmer: createFarmer(),
    ovens: createOvens(random),
    knives: createKnives(),
    golden: [],
    snacks: [],
    score: 0,
    time: 0,
    outcome: null,
    message: '',
    messageTime: 0,
  };

  function reset() {
    resetTurkey(state.turkey);
    resetFarmer(state.farmer);
    state.ovens = createOvens(random);
    state.knives = createKnives();
    state.golden = GOLDEN_SPOTS.map((spot) => ({ ...spot, taken: false }));
    state.snacks = [];
    for (let i = 0; i < 14; i += 1) {
      state.snacks.push({ x: 140 + random() * 1920, y: 140 + random() * 1220, taken: false });
    }
    state.score = 0;
    state.time = 0;
    state.outcome = null;
    state.message = 'Gather 6 Golden Corn, then run for Riverbank Freedom!';
    state.messageTime = 4;
  }

  function goldenCount() {
    return state.golden.filter((corn) => corn.taken).length;
  }

  function say(text, seconds = 2.6) {
    state.message = text;
    state.messageTime = seconds;
  }

  /**
   * One fixed step. `move` steers, `aim` is the world-space mouse point, `wantDash` dashes.
   * Returns EVENT_* flags for what happened this step.
   */
  function step(dt, move, aim, wantDash) {
    if (state.outcome) return EVENT_NONE;
    state.time += dt;
    state.messageTime = Math.max(0, state.messageTime - dt);
    let events = EVENT_NONE;

    const wasDashing = state.turkey.dashLeft > 0;
    stepTurkey(state.turkey, dt, move, aim, wantDash);
    if (!wasDashing && state.turkey.dashLeft > 0) events |= EVENT_DASH;

    if (stepFarmer(state.farmer, dt, state.turkey, goldenCount()) === 'knife') {
      throwKnife(state.knives, state.farmer, state.turkey);
    }
    stepOvens(state.ovens, dt);
    stepKnives(state.knives, dt);

    const turkey = state.turkey;

    for (const corn of state.golden) {
      if (!corn.taken && Math.hypot(corn.x - turkey.x, corn.y - turkey.y) < TURKEY.radius + 24) {
        corn.taken = true;
        state.score += GOLDEN_POINTS;
        events |= EVENT_CORN;
        const left = GOLDEN_CORN_NEEDED - goldenCount();
        say(left > 0 ? `Golden Corn from the ${corn.place}! ${left} to go.` : 'Every Golden Corn gathered — the Freedom Gate is open!');
      }
    }
    for (const snack of state.snacks) {
      if (!snack.taken && Math.hypot(snack.x - turkey.x, snack.y - turkey.y) < TURKEY.radius + 16) {
        snack.taken = true;
        state.score += SNACK_POINTS;
        turkey.dashCooldown = 0;
      }
    }

    let hitFrom = null;
    const farmerDist = Math.hypot(state.farmer.x - turkey.x, state.farmer.y - turkey.y);
    if (farmerDist < TURKEY.radius + 30) hitFrom = state.farmer;
    const oven = inFlames(state.ovens, turkey.x, turkey.y);
    if (oven) hitFrom = oven;
    const knife = knifeHit(state.knives, turkey.x, turkey.y, TURKEY.radius);
    if (knife) hitFrom = knife;

    if (hitFrom) {
      const caught = hurtTurkey(turkey, hitFrom.x, hitFrom.y);
      events |= EVENT_HIT;
      if (caught) {
        state.outcome = 'caught';
        events |= EVENT_CAUGHT;
        return events;
      }
      say(turkey.feathers === 1 ? 'One feather left — run, Pecky!' : 'Ouch! A feather lost.');
    }

    if (goldenCount() >= GOLDEN_CORN_NEEDED && Math.hypot(GATE.x - turkey.x, GATE.y - turkey.y) < GATE.radius) {
      state.outcome = 'escaped';
      state.score += Math.max(0, 600 - Math.floor(state.time) * 2);
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, reset, step, goldenCount };
}
