// audio.js — tiny procedural WebAudio blips for parry, perfect, graze, shatter and death.
let ctx = null;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  const c = ensure();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || 'square';
  o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(gain || 0.05, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur);
}
export function playParrySound() { tone(660, 0.07, 'square', 0.04, 990); }
export function playPerfectSound() { tone(880, 0.12, 'triangle', 0.07, 1760); }
export function playGrazeSound() { tone(1240, 0.05, 'sine', 0.03, 1560); }
export function playShatterSound() { tone(180, 0.35, 'sawtooth', 0.08, 60); }
export function playHitSound() { tone(220, 0.2, 'sawtooth', 0.07, 80); }
export function playDraftSound() { tone(523, 0.1, 'triangle', 0.05); setTimeout(() => tone(784, 0.12, 'triangle', 0.05), 90); }
