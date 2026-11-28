// Featherbreak boot and loop: input is read every frame, the Harvest Hollow world advances in
// fixed 1/60 s steps, and the renderer paints it. Screens: title, play, paused, over (escaped
// or caught). ?shot=start|play|gate|end stages a screenshot scene and sets window.__shotReady.

import { BEST_KEY, STEP, VIEW } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CAUGHT, EVENT_CORN, EVENT_DASH, EVENT_ESCAPED, EVENT_HIT } from './world.js';
import { ACTION_CONFIRM, ACTION_DASH, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { sounds } from './audio.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, world.goldenCount());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, VIEW);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    sounds.gobble();
    announce('Playing. Gather 6 Golden Corn and reach the Freedom Gate.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    if (world.state.outcome === 'escaped') sounds.escaped();
    else sounds.caught();
    announce(`Game over. ${world.state.outcome}. Score ${world.state.score}. Best ${best}.`);
  }

  function worldAim() {
    const mouse = input.mouse();
    const camX = Math.min(2200 - VIEW.width, Math.max(0, world.state.turkey.x - VIEW.width / 2));
    const camY = Math.min(1500 - VIEW.height, Math.max(0, world.state.turkey.y - VIEW.height / 2));
    return { x: mouse.x + camX, y: mouse.y + camY };
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();

    if ((actions & (ACTION_CONFIRM | ACTION_RESTART)) && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    } else if (actions & ACTION_RESTART && screen === SCREEN_PLAY) {
      startGame();
    }

    if (screen === SCREEN_TITLE) {
      world.step(STEP, { x: 0, y: 0 }, worldAim(), false);
      accumulator = 0;
    } else if (screen === SCREEN_PLAY) {
      let wantDash = (actions & ACTION_DASH) !== 0;
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        const events = world.step(STEP, input.move(), worldAim(), wantDash);
        wantDash = false;
        accumulator -= STEP;
        if (events & EVENT_DASH) sounds.dash();
        if (events & EVENT_CORN) sounds.corn();
        if (events & EVENT_HIT) {
          sounds.hurt();
          announce(`${world.state.turkey.feathers} feathers left.`);
        }
        if (events & (EVENT_ESCAPED | EVENT_CAUGHT)) endGame();
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, world.goldenCount());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Featherbreak. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
