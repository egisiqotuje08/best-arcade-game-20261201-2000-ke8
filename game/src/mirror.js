// mirror.js — the mirror wedge itself: same-frame snap, flash, reflection, perfect-window payout.
import { MIRROR } from './config.js';

export function createMirror() {
  return { angle: -Math.PI / 2, flash: 0, cooldown: 0, snapped: false, reach: MIRROR.reach, arc: MIRROR.arc, perfectBand: MIRROR.perfectBand };
}
// The wedge jumps to the aim angle in the same frame the parry was sampled —
// no easing, no one-frame lag between press and protection.
export function snapMirrorWedgeSameFrame(mirror, aimAngle) {
  mirror.angle = aimAngle;
  mirror.snapped = true;
}
export function flashWedgeOnParry(mirror) { mirror.flash = 1; }
export function stepMirror(mirror, dt) {
  mirror.flash = Math.max(0, mirror.flash - dt * 6);
  mirror.cooldown = Math.max(0, mirror.cooldown - dt);
  mirror.snapped = false;
}
export function boltInsideWedge(mirror, player, bolt) {
  const dx = bolt.x - player.x, dy = bolt.y - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist > mirror.reach + bolt.radius) return false;
  let diff = Math.atan2(dy, dx) - mirror.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= mirror.arc / 2;
}
export function perfectWindowPaysDouble(mirror, player, bolt) {
  const dist = Math.hypot(bolt.x - player.x, bolt.y - player.y);
  return dist >= mirror.reach - mirror.perfectBand && dist <= mirror.reach + bolt.radius;
}
// A reflected bolt keeps its speed, flips to the player's side, and homes
// loosely toward the nearest sentry so parries convert defence into kills.
export function reflectBoltWithMirrorWedge(bolt, target) {
  bolt.hostile = false;
  bolt.reflected = true;
  bolt.life = 2.4;
  if (target) {
    const a = Math.atan2(target.y - bolt.y, target.x - bolt.x);
    bolt.vx = Math.cos(a) * bolt.speed * 1.35;
    bolt.vy = Math.sin(a) * bolt.speed * 1.35;
    bolt.targetId = target.id;
  } else {
    bolt.vx = -bolt.vx * 1.35; bolt.vy = -bolt.vy * 1.35;
  }
  return bolt;
}
