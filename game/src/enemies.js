// enemies.js — sentry behaviour and the GLAZIER boss with its three readable beats.
export function bossRingBeat(state) { const b = state.boss; for (let i = 0; i < 18; i++) spawnBoltAt(state, 'orb', b.x, b.y, (i / 18) * Math.PI * 2); }
export function bossSpiralBeat(state) { const b = state.boss; for (const off of [0, Math.PI]) { spawnBoltAt(state, 'needle', b.x, b.y, b.spiralA + off); spawnBoltAt(state, 'needle', b.x, b.y, b.spiralA + off + 0.35); } b.spiralA += 0.5; }
export function bossChargeBeat(state) { const b = state.boss; const aim = Math.atan2(state.player.y - b.y, state.player.x - b.x); for (const off of [-0.3, -0.15, 0, 0.15, 0.3]) spawnBoltAt(state, 'lance', b.x, b.y, aim + off); spawnBoltAt(state, 'seeker', b.x - 60, b.y, aim + 0.5); spawnBoltAt(state, 'seeker', b.x + 60, b.y, aim - 0.5); }
import { ARENA, BOSS } from './config.js';
import { spawnBoltAt, spawnBoltWave } from './bolts.js';

let nextSentryId = 1;
export function makeSentry(x, y, crowned) {
  return {
    id: nextSentryId++, x, y, hp: crowned ? 3 : 1, crowned: !!crowned,
    radius: crowned ? 30 : 24, fireIn: 0, flash: 0, drift: 0,
  };
}
export function stepSentries(state, dt) {
  for (const s of state.sentries) {
    s.flash = Math.max(0, s.flash - dt * 5);
    s.fireIn -= dt;
    if (s.fireIn <= 0 && state.phase === 'play') {
      spawnBoltWave(state, s);
      s.fireIn = state.rng.range(1.5, 2.6) * (s.crowned ? 0.8 : 1);
    }
  }
}
export function makeBoss() {
  return {
    id: 900001, x: ARENA.x + ARENA.w / 2, y: ARENA.y + 120, hp: BOSS.hp, maxHp: BOSS.hp,
    radius: 58, beat: 0, beatIn: BOSS.beatSeconds, spiralA: 0, flash: 0, crowned: false,
  };
}
export const BOSS_BEATS = [
  { name: 'RING', fire: bossRingBeat },
  { name: 'SPIRAL', fire: bossSpiralBeat },
  { name: 'CHARGE', fire: bossChargeBeat },
];
export function stepBoss(state, dt) {
  const b = state.boss;
  if (!b) return;
  b.flash = Math.max(0, b.flash - dt * 5);
  b.x += Math.sin(state.time * 0.6) * 26 * dt;
  b.beatIn -= dt;
  if (b.beatIn <= 0 && state.phase === 'play') {
    BOSS_BEATS[b.beat % 3].fire(state);
    b.beat += 1;
    b.beatIn = BOSS.beatSeconds * (b.hp < b.maxHp / 2 ? 0.75 : 1);
  }
}
export function bossBeatName(state) {
  if (!state.boss) return '';
  return BOSS_BEATS[state.boss.beat % 3].name;
}
