// input.js — keyboard and mouse sampled once per frame, parry queued before any collision runs.
export function queueParryForSameFrame(input) { input.parryQueued = true; }
export function readMirrorAimAngle(input) { return Math.atan2(input.mouseY - 410, input.mouseX - 640); }
export function createInput(canvas) {
  const input = {
    keys: new Set(), mouseX: 640, mouseY: 400, mouseDown: false,
    parryQueued: false, shatterQueued: false, restartQueued: false, pauseQueued: false,
    draftPick: -1,
  };
  addEventListener('keydown', (e) => {
    input.keys.add(e.code);
    if (e.code === 'Space') { queueParryForSameFrame(input); e.preventDefault(); }
    if (e.code === 'KeyE') input.shatterQueued = true;
    if (e.code === 'KeyR') input.restartQueued = true;
    if (e.code === 'KeyP' || e.code === 'Escape') input.pauseQueued = true;
    if (e.code === 'Digit1') input.draftPick = 0;
    if (e.code === 'Digit2') input.draftPick = 1;
    if (e.code === 'Digit3') input.draftPick = 2;
    if (e.code === 'Enter') input.draftPick = 0;
  });
  addEventListener('keyup', (e) => input.keys.delete(e.code));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', () => { input.mouseDown = true; queueParryForSameFrame(input); });
  addEventListener('mouseup', () => { input.mouseDown = false; });
  return input;
}
// Called at the very top of the frame: whatever the player pressed is latched
// before movement or collision, so a parry can never land a frame late.
export function sampleParryInputBeforeCollision(input) {
  const frame = {
    parry: input.parryQueued,
    shatter: input.shatterQueued,
    restart: input.restartQueued,
    pause: input.pauseQueued,
    draftPick: input.draftPick,
    moveX: (input.keys.has('ArrowRight') || input.keys.has('KeyD') ? 1 : 0)
         - (input.keys.has('ArrowLeft') || input.keys.has('KeyA') ? 1 : 0),
    moveY: (input.keys.has('ArrowDown') || input.keys.has('KeyS') ? 1 : 0)
         - (input.keys.has('ArrowUp') || input.keys.has('KeyW') ? 1 : 0),
    aimAngle: readMirrorAimAngle(input),
  };
  input.parryQueued = false; input.shatterQueued = false;
  input.restartQueued = false; input.pauseQueued = false; input.draftPick = -1;
  return frame;
}
export function aimAngleFromPlayer(input, player) {
  return Math.atan2(input.mouseY - player.y, input.mouseX - player.x);
}
