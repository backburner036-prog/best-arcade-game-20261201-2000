// Lentera Laut — loop utama: canvas, state, input, update, render.
// Satu-satunya file yang mengikat semua modul; tidak ada logika gambar di sini.
import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { draw } from './render.js';
import { createAudio } from './audio.js';
import { createParticles } from './particles.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const audio = createAudio();
const particles = createParticles();
const api = createWorld(audio, particles);
const world = api.world;
const input = createInput(canvas);

let last = performance.now();
let raf = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const pressed = input.consumePressed();
  // M mulai / restart; R restart dari game over; M mute.
  if (pressed.has('Space') || pressed.has('Pointer')) {
    audio.unlock();
    if (world.state === 'start') api.reset();
    else if (world.state === 'over') api.reset();
  }
  if (pressed.has('KeyR') && world.state === 'over') api.reset();
  if (pressed.has('KeyM')) audio.toggleMute();
  api.update(dt, input);
  draw(ctx, world, particles);
  raf = requestAnimationFrame(frame);
}

// Hook screenshot deterministik: query ?shot=... atau window.__shot(...).
const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  applyShot(api, params);
} else {
  window.__shot = (name, opts = {}) => {
    const p = new URLSearchParams();
    p.set('shot', name);
    for (const [k, v] of Object.entries(opts)) p.set(k, String(v));
    applyShot(api, p);
  };
  window.__world = world;
}
window.__game = { world, api, input };

raf = requestAnimationFrame(frame);
