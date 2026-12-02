// world.js — run state, the +18% wave threat curve, crowned elites, wave advance and the frame step.
export function scaleWaveThreatBudget(wave) { return Math.round(WAVE.baseThreat * Math.pow(WAVE.growth, wave - 1)); }
export function spawnCrownedElites(state, count) {
  for (let i = 0; i < count; i++) {
    const slot = sentrySlot(state, i * 3 + 1, Math.max(4, count * 3));
    const s = makeSentry(slot.x, slot.y, true);
    s.fireIn = state.rng.range(0.6, 1.8);
    state.sentries.push(s);
  }
}
export function advanceWave(state) {
  if (state.wave % WAVE.bossEvery === 0 || state.wave >= 3) offerDraft(state);
  else startWave(state, state.wave + 1);
}
import { ARENA, PLAYER, WAVE, UPGRADES } from './config.js';
import { makeRng } from './rng.js';
import { createMirror, snapMirrorWedgeSameFrame, stepMirror } from './mirror.js';
import { createFracture, growFractureRing, fireShatterwave } from './fracture.js';
import { stepBolts } from './bolts.js';
import { makeSentry, makeBoss, stepSentries, stepBoss } from './enemies.js';
import { resolveParryCollisions, resolveGrazes, resolveReflectedHits, resolveShatterwave, resolvePlayerHits } from './collision.js';
import { stepChain } from './scoring.js';

export function createWorld(seed) {
  const state = {
    rng: makeRng(seed), seed, time: 0, phase: 'title', paused: false,
    wave: 0, score: 0, salt: 0, chain: 0, chainIn: 0, shatter: 0,
    player: { x: 640, y: 430, lives: PLAYER.lives, invuln: 0 },
    mirror: createMirror(), fracture: createFracture(),
    bolts: [], sentries: [], boss: null, callouts: [], draft: [], killer: '',
    upgrades: {}, stats: { kills: 0, perfects: 0, grazes: 0, shatterwaves: 0, sentriesDown: 0, saltEarned: 0, bestChain: 0 },
  };
  return state;
}
export function crownedElitesForWave(wave) {
  if (wave < WAVE.eliteFromWave) return 0;
  return Math.min(6, 1 + Math.floor((wave - WAVE.eliteFromWave) * 1.5));
}
function perimeterPoint(d) {
  const inset = 46, w = ARENA.w - inset * 2, h = ARENA.h - inset * 2, per = 2 * (w + h);
  let t = ((d % per) + per) % per;
  if (t < w) return { x: ARENA.x + inset + t, y: ARENA.y + inset };
  t -= w;
  if (t < h) return { x: ARENA.x + ARENA.w - inset, y: ARENA.y + inset + t };
  t -= h;
  if (t < w) return { x: ARENA.x + ARENA.w - inset - t, y: ARENA.y + ARENA.h - inset };
  return { x: ARENA.x + inset, y: ARENA.y + ARENA.h - inset - (t - w) };
}
function sentrySlot(state, i, total) {
  const w = ARENA.w - 92, h = ARENA.h - 92, per = 2 * (w + h);
  let d = total <= 1 ? per / 8 : (i / total) * per;
  let slot = perimeterPoint(d);
  for (let tries = 0; tries < 40; tries++) {
    const clash = state.sentries.some((s) => Math.hypot(s.x - slot.x, s.y - slot.y) < 68);
    if (!clash) break;
    d += 26;
    slot = perimeterPoint(d);
  }
  return slot;
}
export function startWave(state, wave) {
  state.wave = wave;
  state.bolts.length = 0;
  state.sentries.length = 0;
  state.boss = null;
  const isBossWave = wave % WAVE.bossEvery === 0;
  const threat = scaleWaveThreatBudget(wave);
  const elites = crownedElitesForWave(wave);
  const plain = Math.max(4, Math.min(20, threat - elites - (isBossWave ? 8 : 0)));
  for (let i = 0; i < plain; i++) {
    const slot = sentrySlot(state, i, plain);
    const s = makeSentry(slot.x, slot.y, false);
    s.fireIn = state.rng.range(0.5, 2.4);
    state.sentries.push(s);
  }
  spawnCrownedElites(state, elites);
  if (isBossWave) state.boss = makeBoss();
  state.phase = 'play';
}
export function offerDraft(state) {
  const pool = [...UPGRADES];
  state.draft = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    state.draft.push(pool.splice(Math.floor(state.rng.next() * pool.length), 1)[0]);
  }
  state.phase = 'draft';
}
export function applyUpgrade(state, upgrade) {
  const u = state.upgrades;
  if (upgrade.id === 'wide-wedge') state.mirror.arc *= 1.25;
  if (upgrade.id === 'long-reach') state.mirror.reach += 20;
  if (upgrade.id === 'thick-salt') state.player.lives += 1;
  if (upgrade.id === 'greedy-chain') u.chainDecayMul = 1.67;
  if (upgrade.id === 'hot-graze') u.grazeSaltMul = 2;
  if (upgrade.id === 'quick-mirror') u.cooldownMul = 0.65;
  if (upgrade.id === 'shatter-core') u.shatterRadiusMul = 1.3;
  if (upgrade.id === 'perfect-lens') state.mirror.perfectBand *= 1.4;
  if (upgrade.id === 'salt-magnet') u.killSaltMul = 1.5;
}
export function waveCleared(state) {
  return state.phase === 'play' && state.sentries.length === 0 && !state.boss;
}
// One frame: input was already sampled; snap the wedge, move, spawn, collide.
export function stepWorld(state, frame, dt) {
  if (state.paused || state.phase === 'title' || state.phase === 'gameover') return;
  state.time += dt;
  if (state.phase === 'draft') {
    if (frame.draftPick >= 0 && state.draft[frame.draftPick]) {
      const pick = state.draft[frame.draftPick];
      if (state.salt >= pick.cost) { state.salt -= pick.cost; applyUpgrade(state, pick); }
      startWave(state, state.wave + 1);
    }
    return;
  }
  const p = state.player;
  p.x = Math.max(ARENA.x + 24, Math.min(ARENA.x + ARENA.w - 24, p.x + frame.moveX * PLAYER.speed * dt));
  p.y = Math.max(ARENA.y + 24, Math.min(ARENA.y + ARENA.h - 24, p.y + frame.moveY * PLAYER.speed * dt));
  p.invuln = Math.max(0, p.invuln - dt);
  snapMirrorWedgeSameFrame(state.mirror, frame.aimAngle);
  const parryActive = frame.parry && state.mirror.cooldown <= 0;
  if (parryActive) state.mirror.cooldown = 0.22 * (state.upgrades.cooldownMul || 1);
  if (frame.shatter && state.shatter >= 100) fireShatterwave(state);
  stepSentries(state, dt);
  stepBoss(state, dt);
  stepBolts(state, dt);
  resolveParryCollisions(state, parryActive);
  resolveGrazes(state);
  resolveReflectedHits(state);
  resolveShatterwave(state);
  resolvePlayerHits(state);
  stepMirror(state.mirror, dt);
  growFractureRing(state.fracture, dt);
  stepChain(state, dt);
  if (state.boss && state.boss.dead) { state.boss = null; state.score += 5000; }
  if (waveCleared(state)) advanceWave(state);
}
