// screens.js — title, draft, game-over screens plus pause, instant restart and high-score storage.
export function pauseGame(state) { state.paused = true; }
export function resumeGame(state) { state.paused = false; }
export function saveHighScore(score) { try { const prev = loadHighScore(); if (score > prev) localStorage.setItem(HIGH_KEY, String(score)); return Math.max(prev, score); } catch { return score; } }
export function loadHighScore() { try { return Number(localStorage.getItem(HIGH_KEY)) || 0; } catch { return 0; } }
import { PALETTE, VIEW } from './config.js';
import { scaleWaveThreatBudget } from './world.js';
import { roundRect } from './render.js';

const HIGH_KEY = 'salt-mirror-high-score';

export function restartRunInstantly(state, startWave) {
  state.score = 0; state.salt = 0; state.chain = 0; state.shatter = 0;
  state.player.lives = 4; state.player.x = 640; state.player.y = 430; state.player.invuln = 0;
  state.stats = { kills: 0, perfects: 0, grazes: 0, shatterwaves: 0, sentriesDown: 0, saltEarned: 0, bestChain: 0 };
  state.callouts.length = 0; state.activeCallout = null; state.paused = false;
  startWave(state, 1);
}
export function showTitleScreen(ctx, state) {
  dim(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText('SALT MIRROR', VIEW.w / 2, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('parry-only arena — 120ms perfect window pays x2', VIEW.w / 2, 296);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#cfc4f2';
  ctx.fillText('You have no gun. Aim the mirror wedge with the mouse, SPACE to parry bolts back.', VIEW.w / 2, 344);
  ctx.fillText('Graze close to charge the shatterwave. Chain to x8. The GLAZIER waits every 5 waves.', VIEW.w / 2, 374);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('PRESS SPACE TO START', VIEW.w / 2, 460);
  ctx.fillStyle = '#9d8fd0';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`BEST ${loadHighScore().toLocaleString('en-US')}`, VIEW.w / 2, 500);
}
export function showDraftScreen(ctx, state) {
  dim(ctx);
  const next = state.wave + 1;
  const threatNow = scaleWaveThreatBudget(state.wave);
  const threatNext = scaleWaveThreatBudget(next);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(`WAVE ${state.wave} CLEARED`, VIEW.w / 2, 180);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(`WAVE ${state.wave} → NEXT BOSS WAVE ${Math.ceil(next / 5) * 5}   ·   THREAT ${threatNow}→${threatNext} (+18% PER WAVE)`, VIEW.w / 2, 222);
  ctx.fillStyle = '#cfc4f2';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`SALT ${state.salt} — pick 1 of 3 upgrades (keys 1-3)`, VIEW.w / 2, 256);
  state.draft.forEach((u, i) => {
    const x = 190 + i * 310, y = 300;
    ctx.fillStyle = '#241a45';
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, 280, 190, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`KEY ${i + 1}`, x + 140, y + 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 25px system-ui, sans-serif';
    ctx.fillText(u.name, x + 140, y + 76);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#cfc4f2';
    ctx.fillText(u.text, x + 140, y + 112);
    ctx.fillStyle = state.salt >= u.cost ? PALETTE.gold : '#e63b3b';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText(`${u.cost} SALT`, x + 140, y + 154);
  });
}
export function showGameOverScreen(ctx, state) {
  dim(ctx);
  const best = saveHighScore(state.score);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e63b3b';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('GAME OVER', VIEW.w / 2, 200);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE ${state.score.toLocaleString('en-US')}`, VIEW.w / 2, 258);
  ctx.fillStyle = '#f6c9d8';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(`SHATTERED BY ${state.killer || 'A BOLT'}`, VIEW.w / 2, 298);
  const rows = [
    ['WAVE REACHED', state.wave],
    ['PERFECT PARRIES', state.stats.perfects],
    ['GRAZES', state.stats.grazes],
    ['SHATTERWAVES', state.stats.shatterwaves],
    ['SENTRIES DOWN', state.stats.sentriesDown],
    ['BEST CHAIN', `x${Math.max(1, state.stats.bestChain)}`],
    ['SALT EARNED', state.stats.saltEarned],
    ['BEST SCORE', best.toLocaleString('en-US')],
  ];
  ctx.font = '19px system-ui, sans-serif';
  rows.forEach(([label, value], i) => {
    const y = 348 + i * 32;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9d8fd0';
    ctx.fillText(label, VIEW.w / 2 - 16, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(value), VIEW.w / 2 + 16, y);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('PRESS R — INSTANT RESTART', VIEW.w / 2, 640);
}
export function showPauseOverlay(ctx) {
  dim(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW.w / 2, 380);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#cfc4f2';
  ctx.fillText('P or ESC to resume · R to restart', VIEW.w / 2, 424);
}
function dim(ctx) {
  ctx.fillStyle = 'rgba(16,10,38,0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}
