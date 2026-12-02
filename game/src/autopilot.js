// autopilot.js — headless AI driver for soak tests and deterministic screenshot staging.
import { startWave, offerDraft } from './world.js';
import { spawnBoltAt, nearestHostileBolt } from './bolts.js';
import { spawnSaltFractureEffect } from './fracture.js';
import { ARENA } from './config.js';

// AI policy: aim at the nearest hostile bolt, parry when it enters the
// perfect band, drift toward arena centre, shatter when the meter is full.
export function autopilotFrame(state) {
  const b = nearestHostileBolt(state);
  const p = state.player;
  let aimAngle = state.mirror.angle;
  let parry = false;
  if (b) {
    aimAngle = Math.atan2(b.y - p.y, b.x - p.x);
    const d = Math.hypot(b.x - p.x, b.y - p.y);
    parry = d < state.mirror.reach + b.radius && state.mirror.cooldown <= 0;
  }
  const cx = ARENA.x + ARENA.w / 2, cy = ARENA.y + ARENA.h / 2;
  return {
    parry, shatter: state.shatter >= 100, restart: false, pause: false,
    draftPick: state.phase === 'draft' ? 0 : -1,
    moveX: Math.abs(cx - p.x) > 30 ? Math.sign(cx - p.x) : 0,
    moveY: Math.abs(cy - p.y) > 30 ? Math.sign(cy - p.y) : 0,
    aimAngle,
  };
}
export function runAutopilot(state, seconds, dt) {
  const step = dt || 1 / 60;
  const frames = Math.floor(seconds / step);
  for (let i = 0; i < frames; i++) {
    if (state.phase === 'gameover') break;
    stepWorldImported(state, autopilotFrame(state), step);
  }
  return state;
}
import { stepWorld as stepWorldImported } from './world.js';

// --- Screenshot staging: build the exact scenes the four shots show. ---
export function stageCoverScene(state) {
  startWave(state, 9);
  state.score = 617870; state.salt = 11745; state.chain = 8; state.chainIn = 2.2;
  state.shatter = 100; state.player.lives = 4;
  state.player.x = 380; state.player.y = 400;
  state.stats = { kills: 210, perfects: 64, grazes: 29, shatterwaves: 15, sentriesDown: 132, saltEarned: 11745, bestChain: 8 };
  fillBolts(state, 26);
  const near = spawnBoltAt(state, 'needle', state.player.x + 84, state.player.y + 6, Math.PI);
  state.mirror.angle = Math.atan2(near.y - state.player.y, near.x - state.player.x);
  state.mirror.flash = 1;
  spawnSaltFractureEffect(state.fracture, state.player.x + 60, state.player.y, 1, state.rng);
  state.callouts.length = 0;
  state.callouts.push({ text: 'PERFECT +600 x2', priority: 4, at: state.time });
  state.activeCallout = null;
  state.phase = 'play';
  return state;
}
export function stageBossScene(state) {
  startWave(state, 10);
  state.score = 748720; state.salt = 14927; state.chain = 8; state.chainIn = 2.0;
  state.shatter = 79; state.player.lives = 4;
  state.player.x = 640; state.player.y = 560;
  state.stats = { kills: 260, perfects: 73, grazes: 33, shatterwaves: 17, sentriesDown: 158, saltEarned: 14927, bestChain: 8 };
  if (state.boss) { state.boss.hp = 31; state.boss.beat = 1; }
  fillBolts(state, 20);
  const near = spawnBoltAt(state, 'shard', state.player.x + 46, state.player.y - 168, Math.PI / 2);
  state.mirror.angle = Math.atan2(near.y - state.player.y, near.x - state.player.x);
  state.phase = 'play';
  return state;
}
export function stageDraftScene(state) {
  startWave(state, 9);
  state.score = 640200; state.salt = 420; state.player.lives = 3;
  state.stats = { kills: 218, perfects: 66, grazes: 30, shatterwaves: 15, sentriesDown: 140, saltEarned: 12400, bestChain: 8 };
  offerDraft(state);
  return state;
}
export function stageGameOverScene(state) {
  startWave(state, 9);
  state.score = 667070; state.salt = 13326; state.player.lives = 0;
  state.killer = 'LANCE BOLT';
  state.stats = { kills: 244, perfects: 73, grazes: 33, shatterwaves: 17, sentriesDown: 151, saltEarned: 13326, bestChain: 8 };
  state.phase = 'gameover';
  return state;
}
function fillBolts(state, count) {
  const kinds = ['needle', 'orb', 'shard', 'seeker', 'splitter', 'lance'];
  for (let i = 0; i < count; i++) {
    const s = state.sentries[i % Math.max(1, state.sentries.length)];
    if (!s) break;
    const a = Math.atan2(state.player.y - s.y, state.player.x - s.x) + state.rng.range(-0.15, 0.15);
    const t = state.rng.range(0.25, 0.75);
    const x = s.x + (state.player.x - s.x) * t + state.rng.range(-30, 30);
    const y = s.y + (state.player.y - s.y) * t + state.rng.range(-30, 30);
    spawnBoltAt(state, kinds[i % kinds.length], x, y, a);
  }
}
export function stageScene(state, shot) {
  if (shot === 'boss') return stageBossScene(state);
  if (shot === 'draft') return stageDraftScene(state);
  if (shot === 'gameover') return stageGameOverScene(state);
  return stageCoverScene(state);
}
