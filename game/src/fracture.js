// fracture.js — salt-glass fracture effects: perfect-parry cracks, the growing ring, shatterwave.
export function createFracture() { return { ring: 0, cracks: [], wave: null, waveRadius: 0 }; }
export function spawnSaltFractureEffect(fracture, x, y, strength, rng) { fracture.ring = Math.min(1, fracture.ring + 0.34 * strength); const n = 5 + Math.floor(strength * 4); for (let i = 0; i < n; i++) { const a = rng.range(0, Math.PI * 2); fracture.cracks.push({ x, y, a, len: rng.range(18, 64) * strength, life: rng.range(0.5, 1.1) }); } if (fracture.cracks.length > 90) fracture.cracks.splice(0, fracture.cracks.length - 90); }
export function growFractureRing(fracture, dt) {
  fracture.ring = Math.max(0, fracture.ring - dt * 0.55);
  for (const c of fracture.cracks) c.life -= dt;
  fracture.cracks = fracture.cracks.filter((c) => c.life > 0);
  if (fracture.wave) {
    fracture.waveRadius += dt * 900;
    if (fracture.waveRadius > fracture.wave.maxRadius) fracture.wave = null;
  }
}
// Spending a full shatter meter: a ring that converts every bolt it touches
// and cracks sentries — the reward for grazing close instead of hiding.
export function fireShatterwave(state) {
  state.fracture.wave = { x: state.player.x, y: state.player.y, maxRadius: 520 * (state.upgrades.shatterRadiusMul || 1), hit: new Set() };
  state.fracture.waveRadius = 10;
  state.shatter = 0;
  state.stats.shatterwaves += 1;
}
export function clearFractureOnHit(fracture) {
  fracture.ring = 0;
  fracture.cracks.length = 0;
}
export function shatterwaveTouches(fracture, x, y) {
  if (!fracture.wave) return false;
  const d = Math.hypot(x - fracture.wave.x, y - fracture.wave.y);
  return Math.abs(d - fracture.waveRadius) < 34;
}
