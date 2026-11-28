// Drawing Featherbreak: the Harvest Hollow farmyard from above, Pecky the turkey with his
// fanned tail, Farmer Bramble with hat and carving knife, iron ovens bursting into flame,
// golden corn, the Riverbank Freedom gate, and the title, HUD and end screens.

import { FONT, GOLDEN_CORN_NEEDED, OVEN, PALETTE, VIEW, WORLD } from './config.js';
import { ovenState } from './hazards.js';
import { GATE } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function drawTurkey(ctx, x, y, face, scale, stepPhase, blink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * scale, scale);
  if (blink) ctx.globalAlpha = 0.45;
  // Tail fan behind the body.
  for (let i = 0; i < 7; i += 1) {
    const angle = Math.PI + (i - 3) * 0.34;
    const tx = Math.cos(angle) * 34;
    const ty = Math.sin(angle) * 30 - 6;
    ellipse(ctx, tx, ty, 22, 10, PALETTE.tail[i % PALETTE.tail.length], angle);
  }
  // Legs.
  ctx.strokeStyle = PALETTE.beak;
  ctx.lineWidth = 4;
  const legSwing = Math.sin(stepPhase) * 8;
  ctx.beginPath();
  ctx.moveTo(-6, 20); ctx.lineTo(-6 + legSwing, 34);
  ctx.moveTo(8, 20); ctx.lineTo(8 - legSwing, 34);
  ctx.stroke();
  // Body and wing.
  ellipse(ctx, 0, 0, 30, 24, PALETTE.turkeyBody);
  ellipse(ctx, -4, 2, 18, 12, PALETTE.turkeyDark, -0.3);
  // Neck, head, wattle, beak, eye.
  ellipse(ctx, 24, -14, 9, 13, PALETTE.head, -0.5);
  circle(ctx, 32, -24, 11, PALETTE.head);
  ellipse(ctx, 38, -14, 5, 9, PALETTE.wattle);
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(41, -26); ctx.lineTo(54, -22); ctx.lineTo(41, -18); ctx.closePath();
  ctx.fill();
  circle(ctx, 35, -27, 2.6, '#1c1c1c');
  ctx.restore();
}

function drawFarmer(ctx, x, y, face, scale, stepPhase, telegraph) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * scale, scale);
  if (telegraph) {
    ctx.strokeStyle = PALETTE.danger;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.stroke();
  }
  const swing = Math.sin(stepPhase) * 7;
  // Legs in overalls.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-6, 16); ctx.lineTo(-6 + swing, 36);
  ctx.moveTo(8, 16); ctx.lineTo(8 - swing, 36);
  ctx.stroke();
  // Torso: red shirt and overalls bib.
  ellipse(ctx, 0, 0, 24, 26, PALETTE.farmerShirt);
  ellipse(ctx, 2, 8, 15, 14, PALETTE.farmerOveralls);
  // Arm holding the carving knife forward.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -4); ctx.lineTo(34, 4);
  ctx.stroke();
  drawKnife(ctx, 44, 6, 0.3, 1);
  // Head and straw hat.
  circle(ctx, 4, -30, 13, PALETTE.skin);
  ellipse(ctx, 4, -40, 24, 8, PALETTE.farmerHat);
  ellipse(ctx, 4, -44, 12, 7, PALETTE.farmerHat);
  circle(ctx, 10, -31, 2.2, '#1c1c1c');
  ctx.restore();
}

function drawKnife(ctx, x, y, angle, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-16, -3, 14, 6);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-2, -5); ctx.lineTo(26, -2); ctx.lineTo(32, 0); ctx.lineTo(26, 3); ctx.lineTo(-2, 5); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCorn(ctx, x, y, golden, t) {
  const bob = Math.sin(t * 3 + x * 0.01) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  if (golden) circle(ctx, 0, 0, 30, 'rgba(255,210,63,0.35)');
  ellipse(ctx, 0, 0, golden ? 13 : 9, golden ? 20 : 14, PALETTE.corn);
  ctx.fillStyle = PALETTE.cornLeaf;
  ctx.beginPath();
  ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-20, 22, -6, 24); ctx.quadraticCurveTo(-4, 12, -2, 6); ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, 8); ctx.quadraticCurveTo(20, 22, 6, 24); ctx.quadraticCurveTo(4, 12, 2, 6); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawOven(ctx, oven, t) {
  const state = ovenState(oven);
  if (state === 'telegraph') {
    ctx.strokeStyle = PALETTE.danger;
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(oven.x, oven.y, OVEN.flameRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state === 'flame') {
    circle(ctx, oven.x, oven.y, OVEN.flameRadius, 'rgba(242,121,47,0.4)');
    for (let i = 0; i < 9; i += 1) {
      const angle = (i / 9) * Math.PI * 2 + t * 2;
      const r = 40 + (i % 3) * 26;
      const fx = oven.x + Math.cos(angle) * r;
      const fy = oven.y + Math.sin(angle) * r;
      ellipse(ctx, fx, fy - 8, 14, 24 + Math.sin(t * 9 + i) * 6, PALETTE.flame);
      ellipse(ctx, fx, fy - 4, 7, 13, PALETTE.flameCore);
    }
  }
  // Iron oven body with a glowing door.
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.fillRect(oven.x - OVEN.radius, oven.y - OVEN.radius, OVEN.radius * 2, OVEN.radius * 2);
  ctx.fillStyle = PALETTE.ovenDoor;
  ctx.fillRect(oven.x - 26, oven.y - 20, 52, 40);
  circle(ctx, oven.x, oven.y, state === 'idle' ? 7 : 12, state === 'idle' ? '#8a5a33' : PALETTE.flameCore);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', oven.x, oven.y + OVEN.radius + 20);
}

function drawGround(ctx, cam) {
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(cam.x, cam.y, VIEW.width, VIEW.height);
  // Mown stripes and dirt yard.
  ctx.fillStyle = PALETTE.grassDark;
  for (let x = Math.floor(cam.x / 160) * 160; x < cam.x + VIEW.width; x += 320) {
    ctx.fillRect(x, cam.y, 160, VIEW.height);
  }
  ctx.fillStyle = PALETTE.dirt;
  ctx.fillRect(120, WORLD.height - 520, 640, 420);
  ctx.fillRect(1400, 820, 620, 520);
  ctx.fillStyle = PALETTE.dirtDark;
  ctx.fillRect(640, 620, 520, 90);
  // Riverbank Freedom: river along the top-right edge.
  ctx.fillStyle = PALETTE.river;
  ctx.fillRect(1780, 0, WORLD.width - 1780, 260);
  ctx.fillStyle = PALETTE.riverLight;
  for (let i = 0; i < 8; i += 1) ctx.fillRect(1820 + i * 52, 40 + (i % 3) * 60, 34, 8);
  // Barn in the Barnyard.
  ctx.fillStyle = PALETTE.barn;
  ctx.fillRect(180, WORLD.height - 470, 220, 150);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(160, WORLD.height - 470); ctx.lineTo(290, WORLD.height - 545); ctx.lineTo(420, WORLD.height - 470); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('BARN', 290, WORLD.height - 390);
  // Pumpkin Patch pumpkins.
  for (let i = 0; i < 10; i += 1) {
    const px = 300 + (i % 5) * 90;
    const py = 1030 + Math.floor(i / 5) * 90;
    circle(ctx, px, py, 22, PALETTE.pumpkin);
    circle(ctx, px, py - 20, 5, PALETTE.cornLeaf);
  }
  // Corn Maze stalks.
  ctx.strokeStyle = PALETTE.cornLeaf;
  ctx.lineWidth = 6;
  for (let i = 0; i < 16; i += 1) {
    const px = 620 + (i % 4) * 110;
    const py = 600 + Math.floor(i / 4) * 110;
    ctx.beginPath();
    ctx.moveTo(px, py + 26); ctx.lineTo(px, py - 26);
    ctx.stroke();
    circle(ctx, px, py - 10, 8, PALETTE.corn);
  }
  // Place labels.
  ctx.fillStyle = 'rgba(24,20,14,0.75)';
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Pumpkin Patch', 420, 990);
  ctx.fillText('Corn Maze', 760, 560);
  ctx.fillText('Kitchen Yard', 1710, 790);
  ctx.fillText('Riverbank Freedom', 1990, 300);
}

function drawGate(ctx, open, t) {
  ctx.save();
  ctx.translate(GATE.x, GATE.y);
  circle(ctx, 0, 0, GATE.radius, open ? 'rgba(142,224,138,0.4)' : 'rgba(120,120,120,0.3)');
  ctx.strokeStyle = open ? PALETTE.good : '#9a9a9a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, GATE.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(-70, -70, 14, 90);
  ctx.fillRect(56, -70, 14, 90);
  ctx.fillRect(-76, -84, 152, 16);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(open ? 'FREEDOM GATE OPEN' : 'FREEDOM GATE', 0, -96);
  if (open) {
    for (let i = 0; i < 5; i += 1) {
      circle(ctx, Math.sin(t * 2 + i * 1.7) * 44, Math.cos(t * 2.4 + i) * 30, 5, PALETTE.flameCore);
    }
  }
  ctx.restore();
}

function drawHud(ctx, state, golden) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(16, 14, 560, 86);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText(`Score ${state.score}`, 32, 48);
  ctx.font = `20px ${FONT}`;
  ctx.fillText(`Golden Corn ${golden}/${GOLDEN_CORN_NEEDED}`, 32, 78);
  ctx.fillText(`Distance ${Math.floor(state.turkey.distance)} m`, 300, 48);
  ctx.fillText(`Time ${Math.floor(state.time)}s`, 300, 78);
  // Feathers as lives.
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('Feathers', 470, 48);
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, 492 + i * 30, 70, 7, 13, i < state.turkey.feathers ? PALETTE.tail[2] : '#5a5348', 0.4);
  }
  // Dash cooldown.
  const ready = state.turkey.dashCooldown <= 0;
  ctx.fillStyle = ready ? PALETTE.good : PALETTE.muted;
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText(ready ? 'DASH READY (click)' : 'Dash charging…', 1010, 44);
  // Objective and message.
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(330, 664, 620, 42);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 19px ${FONT}`;
  ctx.textAlign = 'center';
  const objective = golden >= GOLDEN_CORN_NEEDED ? 'Run to the Freedom Gate at Riverbank Freedom!' : `Gather Golden Corn: ${golden}/${GOLDEN_CORN_NEEDED}`;
  ctx.fillText(state.messageTime > 0 ? state.message : objective, 640, 692);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24,20,14,0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.corn;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

function drawTitle(ctx, t) {
  panel(ctx, 240, 70, 800, 580);
  ctx.fillStyle = PALETTE.corn;
  ctx.font = `bold 84px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('FEATHERBREAK', 640, 180);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText("Pecky's Escape from Harvest Hollow", 640, 228);
  ctx.font = `21px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Thanksgiving dinner is tonight — and Pecky is the main course.', 640, 268);
  ctx.fillText('Outrun Farmer Bramble, dodge the ovens and his carving knives,', 640, 298);
  ctx.fillText('gather 6 Golden Corn, and reach the Freedom Gate!', 640, 328);
  // Hero turkey centre stage, farmer, oven and knife around him: the whole brief in one frame.
  drawTurkey(ctx, 640, 430, 1, 2.1, t * 6, false);
  drawFarmer(ctx, 380, 450, 1, 1.3, t * 4, false);
  drawKnife(ctx, 880, 410, 0.5, 2);
  ctx.save();
  ctx.translate(900, 500);
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.fillRect(-44, -44, 88, 88);
  ctx.fillStyle = PALETTE.ovenDoor;
  ctx.fillRect(-26, -20, 52, 40);
  circle(ctx, 0, 0, 11, PALETTE.flameCore);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', 0, 66);
  ctx.restore();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `20px ${FONT}`;
  ctx.fillText('WASD / arrows: run    Mouse + click or Space: feather dash', 640, 560);
  ctx.fillStyle = PALETTE.corn;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('Press Enter or click to start', 640, 606);
}

function drawOver(ctx, state, best) {
  panel(ctx, 290, 150, 700, 420);
  const escaped = state.outcome === 'escaped';
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? PALETTE.good : PALETTE.danger;
  ctx.font = `bold 72px ${FONT}`;
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText(escaped ? 'Pecky reached Riverbank Freedom!' : 'Farmer Bramble caught Pecky.', 640, 300);
  drawTurkey(ctx, 640, 390, 1, 1.6, 2, false);
  if (!escaped) drawFarmer(ctx, 790, 400, -1, 1.1, 0, false);
  ctx.font = `24px ${FONT}`;
  ctx.fillText(`Score ${state.score}   •   Distance ${Math.floor(state.turkey.distance)} m   •   Time ${Math.floor(state.time)}s`, 640, 480);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Best score ${best}`, 640, 514);
  ctx.fillStyle = PALETTE.corn;
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText('Press R, Enter or click to restart', 640, 556);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(state, screen, best, golden) {
    const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#1c2416';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - VIEW.width * scale) / 2, (canvas.height - VIEW.height * scale) / 2);

    const cam = {
      x: Math.min(WORLD.width - VIEW.width, Math.max(0, state.turkey.x - VIEW.width / 2)),
      y: Math.min(WORLD.height - VIEW.height, Math.max(0, state.turkey.y - VIEW.height / 2)),
    };
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    drawGround(ctx, cam);
    drawGate(ctx, golden >= GOLDEN_CORN_NEEDED, state.time);
    for (const oven of state.ovens) drawOven(ctx, oven, state.time);
    for (const snack of state.snacks) if (!snack.taken) drawCorn(ctx, snack.x, snack.y, false, state.time);
    for (const corn of state.golden) if (!corn.taken) drawCorn(ctx, corn.x, corn.y, true, state.time);
    for (const knife of state.knives) drawKnife(ctx, knife.x, knife.y, knife.angle + knife.spin * 0.15, 1.15);
    drawFarmer(ctx, state.farmer.x, state.farmer.y, state.farmer.face, 1, state.farmer.stepPhase, state.farmer.telegraph > 0);
    const blink = state.turkey.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
    drawTurkey(ctx, state.turkey.x, state.turkey.y, state.turkey.face, 1, state.turkey.stepPhase, blink);
    ctx.restore();

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, state, golden);
    if (screen === SCREEN_TITLE) drawTitle(ctx, state.time);
    if (screen === SCREEN_OVER) drawOver(ctx, state, best);
    if (screen === SCREEN_PAUSED) {
      panel(ctx, 440, 280, 400, 150);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 44px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', 640, 350);
      ctx.font = `20px ${FONT}`;
      ctx.fillText('Press P to keep running', 640, 392);
    }
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  return { draw };
}
