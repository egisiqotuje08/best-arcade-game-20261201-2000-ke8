// hud.js — score/lives/wave zones, chain and shatter meters, and the prioritized callout queue.
export function queueCombatCalloutsByPriority(state) {
  if (!state.activeCallout && state.callouts.length) {
    state.callouts.sort((a, b) => b.priority - a.priority || a.at - b.at);
    state.activeCallout = { ...state.callouts.shift(), shownAt: state.time };
  }
  if (state.activeCallout && state.time - state.activeCallout.shownAt > 0.9) {
    state.activeCallout = null;
    state.callouts = state.callouts.filter((c) => state.time - c.at < 1.6);
  }
  return state.activeCallout || null;
}
export function drawShatterMeter(ctx, state) {
  ctx.textAlign = 'center';
  const ready = state.shatter >= SHATTER.max;
  ctx.fillStyle = ready ? PALETTE.gold : '#8d7fc4';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(ready ? 'SHATTER READY [E]' : `SHATTER ${Math.floor(state.shatter)}%`, VIEW.w / 2 + 130, 86);
  ctx.fillStyle = '#3a2a5e';
  ctx.fillRect(VIEW.w / 2 + 40, 92, 180, 6);
  ctx.fillStyle = ready ? PALETTE.gold : '#8d7fc4';
  ctx.fillRect(VIEW.w / 2 + 40, 92, 180 * (state.shatter / SHATTER.max), 6);
}
import { PALETTE, SHATTER, VIEW } from './config.js';
import { roundRect } from './render.js';

export function drawScoreLivesWave(ctx, state) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, VIEW.w, 104);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 102, VIEW.w, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('SALT MIRROR', 24, 28);
  for (let i = 0; i < state.player.lives; i++) drawHeart(ctx, 34 + i * 34, 56);
  ctx.fillStyle = '#9d8fd0';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('LIVES', 24, 92);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`SALT ${state.salt}`, 190, 64);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px system-ui, sans-serif';
  ctx.fillText(`SCORE ${state.score.toLocaleString('en-US')}`, VIEW.w / 2, 50);
  ctx.textAlign = 'right';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`WAVE ${state.wave}`, VIEW.w - 24, 44);
  if (!state.boss) {
    const nextBoss = state.wave + (5 - (state.wave % 5 || 5)) % 5;
    ctx.fillStyle = '#f6c9d8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(state.wave % 5 === 0 ? '' : `NEXT BOSS WAVE ${Math.ceil((state.wave + 1) / 5) * 5}`, VIEW.w - 24, 72);
  }
  drawChainMeter(ctx, state);
  drawShatterMeter(ctx, state);
  drawControlChips(ctx);
}
export function drawHeart(ctx, x, y) {
  ctx.fillStyle = PALETTE.pink;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.bezierCurveTo(x - 13, y - 4, x - 6, y - 13, x, y - 5);
  ctx.bezierCurveTo(x + 6, y - 13, x + 13, y - 4, x, y + 8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
export function drawChainMeter(ctx, state) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`CHAIN x${Math.max(1, state.chain)}`, VIEW.w / 2 - 120, 86);
  ctx.fillStyle = '#3a2a5e';
  ctx.fillRect(VIEW.w / 2 - 190, 92, 140, 6);
  ctx.fillStyle = PALETTE.gold;
  const frac = state.chain > 0 ? Math.max(0, state.chainIn / 2.6) : 0;
  ctx.fillRect(VIEW.w / 2 - 190, 92, 140 * frac, 6);
}
export function drawControlChips(ctx) {
  const chips = ['SPACE parry', '120ms PERFECT x2', 'E shatterwave', 'R restart'];
  ctx.font = 'bold 14px system-ui, sans-serif';
  let x = 84;
  for (const c of chips) {
    const w = ctx.measureText(c).width + 22;
    ctx.fillStyle = '#241a45';
    roundRect(ctx, x, 742, w, 30, 8); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(c, x + w / 2, 762);
    x += w + 12;
  }
}
export function drawActiveCallout(ctx, state) {
  const c = queueCombatCalloutsByPriority(state);
  if (!c) return;
  ctx.font = 'bold 34px system-ui, sans-serif';
  const w = ctx.measureText(c.text).width + 44;
  const x = state.player.x - w / 2;
  const y = Math.max(150, state.player.y - 130);
  ctx.fillStyle = PALETTE.ink;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, 54, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'center';
  ctx.fillText(c.text, state.player.x, y + 38);
}
