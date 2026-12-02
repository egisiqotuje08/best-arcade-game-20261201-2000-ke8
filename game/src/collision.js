// collision.js — parry contact, grazes, reflected kills, player hits: every touch resolved here.
import { PLAYER } from './config.js';
import { boltInsideWedge, perfectWindowPaysDouble, reflectBoltWithMirrorWedge, flashWedgeOnParry } from './mirror.js';
import { spawnSaltFractureEffect, clearFractureOnHit, shatterwaveTouches } from './fracture.js';
import { awardGraze, awardParryKill, awardBossHit, breakChain } from './scoring.js';

function nearestTarget(state, bolt) {
  let best = null, bestD = Infinity;
  const pool = state.boss ? [...state.sentries, state.boss] : state.sentries;
  for (const s of pool) {
    const d = Math.hypot(s.x - bolt.x, s.y - bolt.y);
    if (d < bestD) { bestD = d; best = s; }
  }
  return best;
}
// Runs after the parry input was sampled and the wedge snapped: any hostile
// bolt inside the wedge this frame is reflected this frame.
export function resolveParryCollisions(state, parryActive) {
  if (!parryActive) return;
  flashWedgeOnParry(state.mirror);
  for (const b of state.bolts) {
    if (!b.hostile) continue;
    if (!boltInsideWedge(state.mirror, state.player, b)) continue;
    const perfect = perfectWindowPaysDouble(state.mirror, state.player, b);
    reflectBoltWithMirrorWedge(b, nearestTarget(state, b));
    if (perfect) spawnSaltFractureEffect(state.fracture, b.x, b.y, 1, state.rng);
    const award = awardParryKill(state, b, perfect);
    state.callouts.push({ text: perfect ? `PERFECT +${award.gained} x2` : `PARRY +${award.gained}`, priority: award.priority, at: state.time });
  }
}
export function resolveGrazes(state) {
  for (const b of state.bolts) {
    if (!b.hostile || b.grazed) continue;
    const d = Math.hypot(b.x - state.player.x, b.y - state.player.y);
    if (d < PLAYER.radius + b.radius + 26 && d > PLAYER.radius + b.radius) {
      const award = awardGraze(state, b);
      state.callouts.push({ text: `GRAZE +${award.gained}`, priority: 1, at: state.time });
    }
  }
}
export function resolveReflectedHits(state) {
  const dead = new Set();
  for (const b of state.bolts) {
    if (b.hostile) continue;
    for (const s of state.sentries) {
      if (Math.hypot(b.x - s.x, b.y - s.y) < s.radius + b.radius) {
        s.hp -= 1; s.flash = 1; dead.add(b.id);
        if (s.hp <= 0) { s.dead = true; state.stats.sentriesDown += 1; }
        break;
      }
    }
    if (!dead.has(b.id) && state.boss && Math.hypot(b.x - state.boss.x, b.y - state.boss.y) < state.boss.radius + b.radius) {
      state.boss.hp -= 1; state.boss.flash = 1; dead.add(b.id);
      const award = awardBossHit(state);
      state.callouts.push({ text: `BOSS HIT +${award.gained}`, priority: 3, at: state.time });
      if (state.boss.hp <= 0) state.boss.dead = true;
    }
  }
  state.bolts = state.bolts.filter((b) => !dead.has(b.id));
  state.sentries = state.sentries.filter((s) => !s.dead);
}
export function resolveShatterwave(state) {
  const f = state.fracture;
  if (!f.wave) return;
  for (const b of state.bolts) {
    if (b.hostile && shatterwaveTouches(f, b.x, b.y) && !f.wave.hit.has(b.id)) {
      f.wave.hit.add(b.id);
      reflectBoltWithMirrorWedge(b, nearestTarget(state, b));
      const award = awardParryKill(state, b, false);
      state.callouts.push({ text: `SHATTER +${award.gained}`, priority: 3, at: state.time });
    }
  }
  for (const s of state.sentries) {
    if (shatterwaveTouches(f, s.x, s.y) && !f.wave.hit.has('s' + s.id)) {
      f.wave.hit.add('s' + s.id);
      s.hp -= 1; s.flash = 1;
      if (s.hp <= 0) { s.dead = true; state.stats.sentriesDown += 1; }
    }
  }
  state.sentries = state.sentries.filter((s) => !s.dead);
}
export function resolvePlayerHits(state) {
  if (state.player.invuln > 0) return;
  for (const b of state.bolts) {
    if (!b.hostile) continue;
    const d = Math.hypot(b.x - state.player.x, b.y - state.player.y);
    if (d < PLAYER.radius + b.radius - 2) {
      state.player.lives -= 1;
      state.player.invuln = 1.2;
      state.killer = b.kind.toUpperCase() + ' BOLT';
      breakChain(state);
      clearFractureOnHit(state.fracture);
      b.life = 0;
      if (state.player.lives <= 0) state.phase = 'gameover';
      return;
    }
  }
}
