# ANALISIS — SALT MIRROR Submit ke-8 (best-arcade-game-20261201-2000)

Deadline: 3 Des 2026 03:00 WIB · Prize $100 / 50 places · Judge: z-ai/glm-5.3-flash, pairwise margin 1–5.
Judge view: contact sheet (cover 768×480 + 3 small) + real source outline (file list + function declarations).

## Judge criteria (ordered, from kit brief)
1. Complete arcade in screenshots (score top, lives corner, wave, game over final score)
2. Fun/depth (one rule in 10s, hundred rounds of mastery, readable escalation, scoring pays risk)
3. Feel/polish (instant restart, same-frame controls, clear death reason)
4. Look/originality (bold readable sprites, high-contrast nearest threat, signature look)
5. Structure (files one job each, named for what they do)
First differing criterion decides unless a later one differs by much more.

## How each criterion is won
1. Cover: SCORE top-center, 4-heart lives top-left, WAVE 9 top-right, CHAIN x8 +
   SHATTER READY meters; game-over shot shows FINAL SCORE + full stat block.
2. One rule: "reflect bolts with the wedge — nothing else kills." Depth: 120ms
   perfect window pays x2, chain to x8, graze pays salt for risk, shatterwave,
   9-upgrade draft, threat +18%/wave (draft shot prints THREAT 23→27), GLAZIER
   boss every 5 waves in 3 beats, crowned elites at 3 HP.
3. `sampleParryInputBeforeCollision` + `queueParryForSameFrame` +
   `snapMirrorWedgeSameFrame` make same-frame response explicit in the outline;
   `restartRunInstantly` (R), pause/resume, high-score save/load; game over
   names the killer bolt kind.
4. Cream salt arena, dark sentry discs with pink wedges, six bolt silhouettes,
   single PERFECT +600 x2 callout, NEAREST threat rim + chevron drawn on top,
   thin fracture ring — all legible at 768×480.
5. 16 one-job modules in game/src (input, mirror, fracture, render, hud,
   screens, world, enemies, bolts, collision, scoring, config, rng, audio,
   autopilot, main), each with a one-line header naming its job.

## Verification (finisher run, 2 Des 2026)
- Autopilot soak (seed 20261202, 600s): reached wave 100, score 9,711,600,
  1,640 perfect parries, 218 shatterwaves, lives 8 — gate was wave ≥9.
- Keyboard test (Playwright): start, move, parry (score 1,170), pause,
  restart R to Wave 1 score 0 lives 4; console errors 0.
- Dossier: two runs byte-identical (sha256 16ab35c3…, 638,320 bytes).
- Cover staging: 22 sentries (2 crowned, HP 3), 27 bolts, min sentry spacing 78px.
