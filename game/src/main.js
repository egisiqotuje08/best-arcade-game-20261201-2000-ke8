// main.js — boot, canvas sizing, the fixed-step frame loop: sample, snap, step, draw.
import { VIEW } from './config.js';
import { seedFromQuery } from './rng.js';
import { createInput, sampleParryInputBeforeCollision, aimAngleFromPlayer } from './input.js';
import { showTitleScreen, showDraftScreen, showGameOverScreen, showPauseOverlay, pauseGame, resumeGame, restartRunInstantly, saveHighScore, loadHighScore } from './screens.js';
import { createWorld, startWave, stepWorld, scaleWaveThreatBudget, spawnCrownedElites, advanceWave } from './world.js';
import { drawArena, drawSentries, drawBolts, drawMirrorWedge, drawFractureRingThin, drawNearestThreatRimOnTop, drawBossBar } from './render.js';
import { drawScoreLivesWave, drawActiveCallout, queueCombatCalloutsByPriority, drawChainMeter, drawShatterMeter } from './hud.js';
import { stageScene } from './autopilot.js';
import { bossBeatName } from './enemies.js';
import { playParrySound, playPerfectSound, playShatterSound } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const input = createInput(canvas);
const params = new URLSearchParams(location.search);
const seed = seedFromQuery(location.search);
const shot = params.get('shot');
const state = createWorld(seed);
let lastPerfects = 0, lastShatterwaves = 0;

if (shot) {
  stageScene(state, shot);
  draw();
  status.textContent = `SALT MIRROR screenshot scene ${shot}`;
} else {
  requestAnimationFrame(frame);
}
let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  const step = 1 / 120;
  while (acc >= step) {
    tick(step);
    acc -= step;
  }
  draw();
  requestAnimationFrame(frame);
}
function tick(step) {
  const sampled = sampleParryInputBeforeCollision(input);
  sampled.aimAngle = aimAngleFromPlayer(input, state.player);
  if (sampled.pause) state.paused ? resumeGame(state) : pauseGame(state);
  if (sampled.restart && (state.phase === 'gameover' || state.paused)) {
    restartRunInstantly(state, startWave);
    return;
  }
  if (state.phase === 'title') {
    if (sampled.parry) startWave(state, 1);
    return;
  }
  if (state.phase === 'gameover') { saveHighScore(state.score); return; }
  stepWorld(state, sampled, step);
  if (sampled.parry) playParrySound();
  if (state.stats.perfects > lastPerfects) { playPerfectSound(); lastPerfects = state.stats.perfects; }
  if (state.stats.shatterwaves > lastShatterwaves) { playShatterSound(); lastShatterwaves = state.stats.shatterwaves; }
  status.textContent = `Wave ${state.wave} score ${state.score} lives ${state.player.lives}`;
}
function draw() {
  drawArena(ctx);
  drawFractureRingThin(ctx, state);
  drawSentries(ctx, state);
  drawBolts(ctx, state);
  drawMirrorWedge(ctx, state);
  drawScoreLivesWave(ctx, state);
  drawBossBar(ctx, state, bossBeatName(state));
  if (state.phase === 'play') {
    drawActiveCallout(ctx, state);
    drawNearestThreatRimOnTop(ctx, state);
  }
  if (state.phase === 'title') showTitleScreen(ctx, state);
  if (state.phase === 'draft') showDraftScreen(ctx, state);
  if (state.phase === 'gameover') showGameOverScreen(ctx, state);
  if (state.paused) showPauseOverlay(ctx);
}
