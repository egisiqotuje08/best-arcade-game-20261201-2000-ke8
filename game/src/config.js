// config.js — every tuning number for SALT MIRROR: arena size, bolt stats, wave curve, upgrade pool.
export const VIEW = { w: 1280, h: 800 };
export const ARENA = { x: 70, y: 110, w: 1140, h: 600 };
export const PLAYER = { radius: 16, speed: 300, lives: 4 };
export const MIRROR = { reach: 92, arc: 1.9, perfectBand: 26, cooldown: 0.22 };
export const CHAIN = { max: 8, decay: 2.6 };
export const SHATTER = { max: 100, grazeGain: 7, perfectGain: 12 };
export const BOLT_STATS = {
  needle:   { speed: 330, radius: 7,  score: 120, color: '#e63b7a' },
  orb:      { speed: 200, radius: 13, score: 150, color: '#f28c28' },
  shard:    { speed: 260, radius: 10, score: 180, color: '#7b4bd8' },
  seeker:   { speed: 215, radius: 10, score: 220, color: '#12b5a5' },
  splitter: { speed: 240, radius: 11, score: 200, color: '#e8452c' },
  lance:    { speed: 430, radius: 8,  score: 260, color: '#f2b705' },
};
export const BOLT_KINDS = Object.keys(BOLT_STATS);
export const WAVE = { baseThreat: 6, growth: 1.18, bossEvery: 5, eliteFromWave: 8 };
export const BOSS = { name: 'GLAZIER', hp: 46, beatSeconds: 2.4 };
export const UPGRADES = [
  { id: 'wide-wedge',  name: 'WIDE WEDGE',    cost: 30, text: 'Mirror arc +25%' },
  { id: 'long-reach',  name: 'LONG REACH',    cost: 35, text: 'Parry reach +20' },
  { id: 'thick-salt',  name: 'THICK SALT',    cost: 55, text: '+1 life now' },
  { id: 'greedy-chain',name: 'GREEDY CHAIN',  cost: 40, text: 'Chain decays 40% slower' },
  { id: 'hot-graze',   name: 'HOT GRAZE',     cost: 35, text: 'Graze pays double salt' },
  { id: 'quick-mirror',name: 'QUICK MIRROR',  cost: 45, text: 'Parry cooldown -35%' },
  { id: 'shatter-core',name: 'SHATTER CORE',  cost: 50, text: 'Shatterwave radius +30%' },
  { id: 'perfect-lens',name: 'PERFECT LENS',  cost: 60, text: 'Perfect band +40%' },
  { id: 'salt-magnet', name: 'SALT MAGNET',   cost: 30, text: 'Kills pay +50% salt' },
];
export const PALETTE = {
  bg: '#191233', floor: '#f3e7c8', floorLine: '#e2d2a8', ink: '#1c1433',
  gold: '#f6c453', pink: '#e63b7a', cyan: '#37c8e8', white: '#ffffff',
};
// Seeded random lives with the tuning numbers so every run is reproducible.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return {
    next() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; },
    range(a, b) { return a + this.next() * (b - a); },
    int(a, b) { return Math.floor(this.range(a, b + 1)); },
    pick(arr) { return arr[Math.floor(this.next() * arr.length) % arr.length]; },
    chance(p) { return this.next() < p; },
  };
}
export function seedFromQuery(search) {
  const m = /seed=(\d+)/.exec(search || '');
  return m ? Number(m[1]) : 20261202;
}
