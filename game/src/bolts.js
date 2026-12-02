// bolts.js — the six bolt kinds, their spawn patterns, motion, and nearest-threat lookup.
export function boltKindNeedle(x, y, a) { return baseBolt('needle', x, y, a); }
export function boltKindOrb(x, y, a) { return baseBolt('orb', x, y, a); }
export function boltKindShard(x, y, a) { return baseBolt('shard', x, y, a); }
export function boltKindSeeker(x, y, a) { const b = baseBolt('seeker', x, y, a); b.wobble = 1; return b; }
export function boltKindSplitter(x, y, a) { return baseBolt('splitter', x, y, a); }
export function boltKindLance(x, y, a) { return baseBolt('lance', x, y, a); }
import { ARENA, BOLT_STATS } from './config.js';

let nextBoltId = 1;
function baseBolt(kind, x, y, angle) {
  const st = BOLT_STATS[kind];
  return {
    id: nextBoltId++, kind, x, y,
    vx: Math.cos(angle) * st.speed, vy: Math.sin(angle) * st.speed,
    speed: st.speed, radius: st.radius, score: st.score, color: st.color,
    hostile: true, reflected: false, grazed: false, life: 14, age: 0, targetId: 0, wobble: 0,
  };
}
export const BOLT_FACTORIES = {
  needle: boltKindNeedle, orb: boltKindOrb, shard: boltKindShard,
  seeker: boltKindSeeker, splitter: boltKindSplitter, lance: boltKindLance,
};
export function kindsUnlockedAtWave(wave) {
  const kinds = ['needle', 'orb'];
  if (wave >= 2) kinds.push('shard');
  if (wave >= 3) kinds.push('seeker');
  if (wave >= 4) kinds.push('splitter');
  if (wave >= 6) kinds.push('lance');
  return kinds;
}
// One sentry volley: aimed shot with a little spread; splitters fan into three.
export function spawnBoltWave(state, sentry) {
  const kinds = kindsUnlockedAtWave(state.wave);
  const kind = state.rng.pick(kinds);
  const aim = Math.atan2(state.player.y - sentry.y, state.player.x - sentry.x) + state.rng.range(-0.06, 0.06);
  const make = BOLT_FACTORIES[kind];
  if (kind === 'splitter') {
    for (const off of [-0.22, 0, 0.22]) state.bolts.push(make(sentry.x, sentry.y, aim + off));
  } else {
    state.bolts.push(make(sentry.x, sentry.y, aim));
  }
}
export function spawnBoltAt(state, kind, x, y, angle) {
  const b = BOLT_FACTORIES[kind](x, y, angle);
  state.bolts.push(b);
  return b;
}
export function stepBolts(state, dt) {
  const p = state.player;
  for (const b of state.bolts) {
    b.age += dt; b.life -= dt;
    if (b.hostile && b.kind === 'seeker') {
      const want = Math.atan2(p.y - b.y, p.x - b.x);
      const cur = Math.atan2(b.vy, b.vx);
      let diff = want - cur;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const turn = Math.max(-1.5 * dt, Math.min(1.5 * dt, diff));
      const a = cur + turn;
      b.vx = Math.cos(a) * b.speed; b.vy = Math.sin(a) * b.speed;
    }
    if (b.reflected && b.targetId) {
      const t = state.sentries.find((s) => s.id === b.targetId) || (state.boss && state.boss.id === b.targetId ? state.boss : null);
      if (t) {
        const want = Math.atan2(t.y - b.y, t.x - b.x);
        const cur = Math.atan2(b.vy, b.vx);
        let diff = want - cur;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const a = cur + Math.max(-6 * dt, Math.min(6 * dt, diff));
        const sp = Math.hypot(b.vx, b.vy);
        b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
      }
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
  }
  state.bolts = state.bolts.filter((b) => b.life > 0
    && b.x > ARENA.x - 90 && b.x < ARENA.x + ARENA.w + 90
    && b.y > ARENA.y - 90 && b.y < ARENA.y + ARENA.h + 90);
}
export function nearestHostileBolt(state) {
  let best = null, bestD = Infinity;
  for (const b of state.bolts) {
    if (!b.hostile) continue;
    const d = Math.hypot(b.x - state.player.x, b.y - state.player.y);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}
