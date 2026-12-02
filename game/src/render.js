// render.js — canvas drawing: arena, sentries, bolts, wedge, boss bar, fracture ring, threat rim.
export function drawBossBar(ctx, state, beatName) {
  if (!state.boss) return;
  const b = state.boss;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f6c9d8';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(`GLAZIER · BEAT ${beatName}`, VIEW.w - 24, 62);
  ctx.fillStyle = '#3a2a5e';
  ctx.fillRect(VIEW.w - 264, 70, 240, 9);
  ctx.fillStyle = PALETTE.pink;
  ctx.fillRect(VIEW.w - 264, 70, 240 * Math.max(0, b.hp / b.maxHp), 9);
}
export function drawNearestThreatRimOnTop(ctx, state) {
  const b = nearestHostileBolt(state);
  if (!b) return;
  ctx.strokeStyle = '#e63b3b';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(b.x, b.y, b.radius + 9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(b.x, b.y, b.radius + 13, 0, Math.PI * 2); ctx.stroke();
  const label = `NEAREST ${b.kind.toUpperCase()}`;
  ctx.font = 'bold 15px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 18;
  const x = Math.max(ARENA.x + 6, Math.min(ARENA.x + ARENA.w - w - 6, b.x - w / 2));
  const y = Math.max(ARENA.y + 8, b.y - b.radius - 44);
  ctx.fillStyle = '#e63b3b';
  roundRect(ctx, x, y, w, 24, 6); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 17);
  ctx.fillStyle = '#e63b3b';
  ctx.beginPath();
  ctx.moveTo(b.x - 8, y + 24); ctx.lineTo(b.x + 8, y + 24); ctx.lineTo(b.x, y + 34);
  ctx.closePath(); ctx.fill();
}
import { ARENA, PALETTE, VIEW } from './config.js';
import { nearestHostileBolt } from './bolts.js';

export function drawArena(ctx) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = PALETTE.floor;
  roundRect(ctx, ARENA.x, ARENA.y, ARENA.w, ARENA.h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.floorLine;
  ctx.lineWidth = 1;
  for (let x = ARENA.x + 60; x < ARENA.x + ARENA.w; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, ARENA.y + 8); ctx.lineTo(x, ARENA.y + ARENA.h - 8); ctx.stroke();
  }
  for (let y = ARENA.y + 60; y < ARENA.y + ARENA.h; y += 60) {
    ctx.beginPath(); ctx.moveTo(ARENA.x + 8, y); ctx.lineTo(ARENA.x + ARENA.w - 8, y); ctx.stroke();
  }
  ctx.strokeStyle = '#b39b5e';
  ctx.lineWidth = 3;
  roundRect(ctx, ARENA.x, ARENA.y, ARENA.w, ARENA.h, 18);
  ctx.stroke();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function drawSentries(ctx, state) {
  for (const s of state.sentries) {
    ctx.fillStyle = s.flash > 0 ? '#5a3d99' : PALETTE.ink;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, Math.PI * 2); ctx.fill();
    const a = Math.atan2(state.player.y - s.y, state.player.x - s.x);
    ctx.fillStyle = PALETTE.pink;
    ctx.beginPath();
    ctx.moveTo(s.x + Math.cos(a) * (s.radius + 6), s.y + Math.sin(a) * (s.radius + 6));
    ctx.lineTo(s.x + Math.cos(a + 2.6) * s.radius * 0.7, s.y + Math.sin(a + 2.6) * s.radius * 0.7);
    ctx.lineTo(s.x + Math.cos(a - 2.6) * s.radius * 0.7, s.y + Math.sin(a - 2.6) * s.radius * 0.7);
    ctx.closePath(); ctx.fill();
    if (s.crowned) drawCrown(ctx, s.x, s.y - s.radius - 8);
    if (s.crowned && s.hp < 3) {
      ctx.fillStyle = '#e8452c';
      ctx.fillRect(s.x - 18, s.y - s.radius - 22, 36 * (s.hp / 3), 5);
    }
  }
  if (state.boss) drawBoss(ctx, state);
}
export function drawCrown(ctx, x, y) {
  ctx.fillStyle = PALETTE.gold;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 8); ctx.lineTo(x - 16, y - 6); ctx.lineTo(x - 6, y + 2);
  ctx.lineTo(x, y - 10); ctx.lineTo(x + 6, y + 2); ctx.lineTo(x + 16, y - 6); ctx.lineTo(x + 16, y + 8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
export function drawBoss(ctx, state) {
  const b = state.boss;
  ctx.fillStyle = b.flash > 0 ? '#9a7fe0' : '#7b4bd8';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(b.x, b.y - b.radius);
  ctx.lineTo(b.x + b.radius * 0.8, b.y);
  ctx.lineTo(b.x, b.y + b.radius);
  ctx.lineTo(b.x - b.radius * 0.8, b.y);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#efe9ff';
  ctx.beginPath();
  ctx.moveTo(b.x, b.y - b.radius * 0.55);
  ctx.lineTo(b.x + b.radius * 0.3, b.y);
  ctx.lineTo(b.x, b.y + b.radius * 0.55);
  ctx.lineTo(b.x - b.radius * 0.3, b.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.pink;
  ctx.beginPath(); ctx.arc(b.x, b.y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GLAZIER', b.x, b.y - b.radius - 14);
}
export function drawBoltShape(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(Math.atan2(b.vy, b.vx));
  ctx.fillStyle = b.color;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  if (b.kind === 'needle') {
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, 5); ctx.lineTo(-6, 0); ctx.lineTo(-10, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (b.kind === 'orb') {
    ctx.beginPath(); ctx.arc(0, 0, b.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3e0'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (b.kind === 'shard') {
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(0, 9); ctx.lineTo(-13, 0); ctx.lineTo(0, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e6dcff'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (b.kind === 'seeker') {
    ctx.beginPath(); ctx.arc(0, 0, 10, 0.7, Math.PI * 2 - 0.7); ctx.arc(4, 0, 6, Math.PI * 2 - 0.7, 0.7, true); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (b.kind === 'splitter') {
    for (const [dx, dy] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) { ctx.fillRect(dx - 5, dy - 5, 10, 10); ctx.strokeRect(dx - 5, dy - 5, 10, 10); }
    ctx.fillStyle = '#ffd9d2'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const x = Math.cos(a) * 12, y = Math.sin(a) * 12;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff8db'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
export function drawBolts(ctx, state) {
  for (const b of state.bolts) drawBoltShape(ctx, b);
}
export function drawMirrorWedge(ctx, state) {
  const p = state.player, m = state.mirror;
  if (p.invuln > 0 && Math.floor(state.time * 14) % 2 === 0) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(m.angle);
  const flash = m.flash > 0;
  ctx.fillStyle = flash ? '#bdf3ff' : PALETTE.cyan;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, 0); ctx.lineTo(-8, 20); ctx.lineTo(0, 0); ctx.lineTo(-8, -20);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = flash ? '#ffffff' : '#7fd8ef';
  ctx.lineWidth = flash ? 7 : 4;
  ctx.beginPath();
  ctx.arc(0, 0, m.reach, -m.arc / 2, m.arc / 2);
  ctx.stroke();
  ctx.restore();
}
export function drawFractureRingThin(ctx, state) {
  const f = state.fracture, p = state.player;
  if (f.ring > 0.02) {
    ctx.strokeStyle = `rgba(55,200,232,${0.35 + f.ring * 0.4})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, 70 + f.ring * 60, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${f.ring * 0.5})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 62 + f.ring * 60, 0.4, Math.PI * 1.5); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(28,20,51,0.55)';
  ctx.lineWidth = 1.5;
  for (const c of f.cracks) {
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.x + Math.cos(c.a) * c.len, c.y + Math.sin(c.a) * c.len);
    ctx.stroke();
  }
  if (f.wave) {
    ctx.strokeStyle = 'rgba(246,196,83,0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(f.wave.x, f.wave.y, f.waveRadius, 0, Math.PI * 2); ctx.stroke();
  }
}
