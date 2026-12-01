// Lentera Laut — hook deterministik untuk screenshot.
// Dipakai Playwright: ?shot=play&score=...&wave=...&combo=...&lives=...
// atau window.__shot('play', {score, wave, combo, lives, pearls}).
// Semua angka ditulis langsung ke world supaya tiap shot bisa diulang persis.
export function applyShot(worldApi, params) {
  const { world, reset } = worldApi;
  const shot = params.get('shot') || 'start';
  const num = (key, fallback) => {
    const v = Number(params.get(key));
    return Number.isFinite(v) ? v : fallback;
  };

  if (shot === 'start') {
    world.state = 'start';
    world.time = 1.2;
    return;
  }

  reset();
  world.state = 'play';
  world.score = num('score', 0);
  world.wave = num('wave', 1);
  world.combo = num('combo', 1);
  world.streak = num('streak', world.combo > 1 ? 6 : 0);
  world.lives = num('lives', 3);
  world.pearls = num('pearls', 0);
  world.time = num('time', 1.0);

  if (shot === 'play') {
    // Aksi penuh: beberapa kapal hantu + peluru + mutiara di layar.
    const mk = (x, y, kind, phase) => ({
      x, y, baseX: x, phase: phase || 0, amp: 55, freq: 2.0,
      speed: 60, radius: kind === 'gold' ? 26 : 30, hp: 1, kind, wobble: 0.6,
    });
    world.enemies.push(
      mk(300, 190, 'ghost', 0.2),
      mk(560, 130, 'ghost', 1.4),
      mk(830, 210, 'ghost', 2.6),
      mk(1040, 140, 'ghost', 3.4),
      mk(700, 300, 'ghost', 4.2),
    );
    world.bullets.push(
      { x: 640, y: 480, vy: -760, radius: 7 },
      { x: 560, y: 380, vy: -760, radius: 7 },
      { x: 720, y: 430, vy: -760, radius: 7 },
    );
    world.drops.push({ x: 480, y: 430, vy: 0, kind: 'pearl', radius: 12, spin: 0.5 });
    world.player.x = 640;
    return;
  }

  if (shot === 'combo') {
    const mk = (x, y, kind, phase) => ({
      x, y, baseX: x, phase: phase || 0, amp: 70, freq: 2.2,
      speed: 70, radius: kind === 'gold' ? 26 : 30, hp: 1, kind, wobble: 0.6,
    });
    world.enemies.push(
      mk(280, 170, 'ghost', 0.5),
      mk(520, 120, 'ghost', 1.8),
      mk(900, 180, 'gold', 2.9),
      mk(1080, 260, 'ghost', 3.9),
      mk(660, 250, 'ghost', 5.0),
    );
    world.bullets.push(
      { x: 640, y: 460, vy: -760, radius: 7 },
      { x: 900, y: 300, vy: -760, radius: 7 },
    );
    world.drops.push(
      { x: 420, y: 400, vy: 0, kind: 'pearl', radius: 12, spin: 0.4 },
      { x: 980, y: 480, vy: 0, kind: 'pearl', radius: 12, spin: 1.1 },
    );
    world.message = 'COMBO x5! Kapal emas 100 poin!';
    world.messageTimer = 99;
    world.player.x = 640;
    return;
  }

  if (shot === 'over') {
    world.state = 'over';
    world.lives = 0;
    world.streak = 6;
    world.deathReason = 'Kapal hantu menabrak perahu!';
    return;
  }
}
