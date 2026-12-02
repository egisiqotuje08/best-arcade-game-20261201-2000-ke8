// rng.js — seeded random so every run and every screenshot scene is reproducible.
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
