// scoring.js — score, chain multiplier, graze payouts and the salt economy.
import { CHAIN, SHATTER } from './config.js';

export function chainMultiplier(state) { return Math.max(1, state.chain); }
export function addScore(state, base, label, priority) {
  const gained = Math.round(base * chainMultiplier(state));
  state.score += gained;
  return { gained, label, priority };
}
export function growChain(state) {
  state.chain = Math.min(CHAIN.max, state.chain + 1);
  state.chainIn = CHAIN.decay * (state.upgrades.chainDecayMul || 1);
  state.stats.bestChain = Math.max(state.stats.bestChain, state.chain);
}
export function breakChain(state) {
  state.chain = 0;
  state.chainIn = 0;
}
export function stepChain(state, dt) {
  if (state.chain > 0) {
    state.chainIn -= dt;
    if (state.chainIn <= 0) breakChain(state);
  }
}
// A graze is a bolt that passes close without touching: risk taken, paid in
// score, salt and shatter charge.
export function awardGraze(state, bolt) {
  bolt.grazed = true;
  state.stats.grazes += 1;
  state.shatter = Math.min(SHATTER.max, state.shatter + SHATTER.grazeGain);
  const salt = 4 * (state.upgrades.grazeSaltMul || 1);
  state.salt += salt;
  state.stats.saltEarned += salt;
  return addScore(state, 60, 'GRAZE', 1);
}
export function awardParryKill(state, bolt, perfect) {
  state.stats.kills += 1;
  if (perfect) state.stats.perfects += 1;
  growChain(state);
  state.shatter = Math.min(SHATTER.max, state.shatter + (perfect ? SHATTER.perfectGain : 4));
  const salt = Math.round((perfect ? 10 : 6) * (state.upgrades.killSaltMul || 1));
  state.salt += salt;
  state.stats.saltEarned += salt;
  const base = perfect ? bolt.score * 2 : bolt.score;
  return addScore(state, base, perfect ? 'PERFECT' : 'PARRY', perfect ? 4 : 2);
}
export function awardBossHit(state) {
  growChain(state);
  state.salt += 8;
  state.stats.saltEarned += 8;
  return addScore(state, 300, 'BOSS HIT', 3);
}
