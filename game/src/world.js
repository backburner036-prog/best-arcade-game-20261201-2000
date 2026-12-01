// Lentera Laut — dunia game: state, spawn, gerak, tabrakan, skor, wave.
// Satu-satunya file yang tahu aturan menang/kalah; render.js hanya menggambar state ini.
import { CONFIG, comboMultiplier, enemyScore, enemySpeed, isStormWave, spawnInterval } from './config.js';

export function createWorld(audio, particles) {
  const world = {
    state: 'start', // 'start' | 'play' | 'over'
    score: 0,
    lives: CONFIG.startLives,
    wave: 1,
    combo: 1,
    streak: 0,
    pearls: 0,
    killsInWave: 0,
    killsToNextWave: 8,
    time: 0,
    flash: 0,
    shake: 0,
    message: '',
    messageTimer: 0,
    deathReason: '',
    storm: false,
    stormTime: 0,
    stormDir: 1,
    player: { x: 640, y: CONFIG.playerY, vx: 0, cooldown: 0, tilt: 0 },
    bullets: [],
    enemies: [],
    drops: [],
    spawnTimer: 0.6,
    goldTimer: 14,
    nearMissed: new Set(),
  };

  function reset() {
    world.state = 'play';
    world.score = 0;
    world.lives = CONFIG.startLives;
    world.wave = 1;
    world.combo = 1;
    world.streak = 0;
    world.pearls = 0;
    world.killsInWave = 0;
    world.time = 0;
    world.flash = 0;
    world.shake = 0;
    world.message = '';
    world.messageTimer = 0;
    world.deathReason = '';
    world.storm = false;
    world.stormTime = 0;
    world.player.x = 640;
    world.player.vx = 0;
    world.player.cooldown = 0;
    world.bullets.length = 0;
    world.enemies.length = 0;
    world.drops.length = 0;
    world.spawnTimer = 0.6;
    world.goldTimer = 14;
    world.nearMissed.clear();
    particles.clear();
  }

  function spawnEnemy(kind) {
    const wave = world.wave;
    const x = 60 + Math.random() * (CONFIG.width - 120);
    const base = {
      x, y: -50,
      baseX: x,
      phase: Math.random() * Math.PI * 2,
      amp: 40 + Math.random() * 50 + wave * 4,
      freq: 1.6 + Math.random() * 0.9 + wave * 0.06,
      speed: enemySpeed(wave) * (0.85 + Math.random() * 0.3),
      radius: 30,
      hp: 1,
      kind: 'ghost',
      wobble: 0,
    };
    if (kind === 'gold') {
      base.kind = 'gold';
      base.y = 60;
      base.speed = enemySpeed(wave) * 1.9;
      base.radius = 26;
      base.amp = 90;
    }
    world.enemies.push(base);
  }

  function spawnPearl(x, y) {
    world.drops.push({ x, y, vy: 90, kind: 'pearl', radius: 12, spin: Math.random() * Math.PI * 2 });
  }

  function fire() {
    const p = world.player;
    if (p.cooldown > 0) return;
    p.cooldown = CONFIG.fireCooldown;
    world.bullets.push({ x: p.x, y: p.y - 46, vy: -CONFIG.bulletSpeed, radius: CONFIG.bulletRadius });
    particles.sparkle(p.x, p.y - 52);
    audio.shoot();
  }

  function registerHit(enemy) {
    world.streak += 1;
    world.combo = comboMultiplier(world.streak);
    const base = enemy.kind === 'gold' ? CONFIG.goldScore : enemyScore(world.wave);
    const gained = base * world.combo;
    world.score += gained;
    world.killsInWave += 1;
    if (enemy.kind === 'gold') audio.gold();
    else audio.explosion();
    particles.explosion(enemy.x, enemy.y);
    // Mutiara jatuh dari kapal hantu biasa, peluang 1 dari 3.
    if (enemy.kind === 'ghost' && Math.random() < 0.34) spawnPearl(enemy.x, enemy.y);
    if (world.killsInWave >= world.killsToNextWave) nextWave();
  }

  function nextWave() {
    world.wave += 1;
    world.killsInWave = 0;
    world.killsToNextWave = 8 + world.wave * 2;
    if (isStormWave(world.wave)) {
      world.storm = true;
      world.stormTime = 6;
      world.stormDir = Math.random() < 0.5 ? -1 : 1;
      world.message = 'BADAI! Angin mendorong perahumu!';
      world.messageTimer = 2.6;
      audio.storm();
    } else {
      world.message = `WAVE ${world.wave} — kapal hantu makin cepat!`;
      world.messageTimer = 2.2;
      audio.wave();
    }
  }

  function loseLife(reason) {
    world.lives -= 1;
    world.streak = 0;
    world.combo = 1;
    world.flash = 0.55;
    world.shake = 0.5;
    world.deathReason = reason;
    audio.hurt();
    particles.splash(world.player.x, world.player.y);
    if (world.lives <= 0) {
      world.state = 'over';
      audio.gameOver();
    } else {
      world.message = reason;
      world.messageTimer = 2.0;
    }
  }

  function update(dt, input) {
    world.time += dt;
    if (world.flash > 0) world.flash -= dt;
    if (world.shake > 0) world.shake -= dt;
    if (world.messageTimer > 0) world.messageTimer -= dt;
    particles.update(dt);
    if (world.state !== 'play') return;

    const p = world.player;
    // Gerak: keyboard selalu menang atas mouse; mouse mengarahkan perahu.
    let move = 0;
    if (input.left) move -= 1;
    if (input.right) move += 1;
    if (move !== 0) {
      p.x += move * CONFIG.playerSpeed * dt;
      input.mouseActive = false;
    } else if (input.mouseActive && input.mouseX !== null) {
      const diff = input.mouseX - p.x;
      p.x += Math.max(-CONFIG.playerSpeed * dt, Math.min(CONFIG.playerSpeed * dt, diff * 10 * dt));
    }
    // Badai mendorong perahu ke samping selama 6 detik.
    if (world.storm) {
      world.stormTime -= dt;
      p.x += world.stormDir * CONFIG.stormPush * dt;
      if (world.stormTime <= 0) world.storm = false;
    }
    p.x = Math.max(40, Math.min(CONFIG.width - 40, p.x));
    p.tilt = move * 0.12;
    if (p.cooldown > 0) p.cooldown -= dt;
    if (input.fireHeld) fire();

    // Spawn musuh.
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnEnemy('ghost');
      world.spawnTimer = spawnInterval(world.wave) * (0.7 + Math.random() * 0.6);
    }
    world.goldTimer -= dt;
    if (world.goldTimer <= 0) {
      spawnEnemy('gold');
      world.goldTimer = 16 + Math.random() * 8;
    }

    // Peluru naik.
    for (let i = world.bullets.length - 1; i >= 0; i--) {
      const b = world.bullets[i];
      b.y += b.vy * dt;
      if (b.y < -20) {
        // Tembakan meleset memutus combo.
        if (world.streak > 0) { world.streak = 0; world.combo = 1; }
        world.bullets.splice(i, 1);
      }
    }

    // Musuh turun bergelombang (sine).
    for (let i = world.enemies.length - 1; i >= 0; i--) {
      const e = world.enemies[i];
      e.y += e.speed * dt;
      e.wobble += dt * e.freq;
      e.x = e.baseX + Math.sin(e.wobble + e.phase) * e.amp;
      e.x = Math.max(30, Math.min(CONFIG.width - 30, e.x));
      // Near-miss: musuh lewat tipis di samping perahu.
      if (!world.nearMissed.has(e) && e.y > p.y - 120 && e.y < p.y + 40) {
        const dx = Math.abs(e.x - p.x);
        if (dx > 55 && dx < 110) {
          world.nearMissed.add(e);
          world.score += CONFIG.nearMissScore;
        }
      }
      if (e.y > CONFIG.height + 40) {
        world.enemies.splice(i, 1);
        if (e.kind === 'ghost') loseLife('Kapal hantu mendarat di pantai!');
        if (world.state !== 'play') return;
      }
    }

    // Tabrakan peluru vs musuh.
    for (let i = world.bullets.length - 1; i >= 0; i--) {
      const b = world.bullets[i];
      let hit = false;
      for (let j = world.enemies.length - 1; j >= 0; j--) {
        const e = world.enemies[j];
        const dx = b.x - e.x;
        const dy = b.y - e.y;
        const rr = b.radius + e.radius;
        if (dx * dx + dy * dy < rr * rr) {
          world.enemies.splice(j, 1);
          hit = true;
          registerHit(e);
          break;
        }
      }
      if (hit) world.bullets.splice(i, 1);
    }

    // Tabrakan musuh vs perahu.
    for (let j = world.enemies.length - 1; j >= 0; j--) {
      const e = world.enemies[j];
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const rr = e.radius + 30;
      if (dx * dx + dy * dy < rr * rr) {
        world.enemies.splice(j, 1);
        particles.explosion(p.x, p.y - 10);
        loseLife('Kapal hantu menabrak perahu!');
        if (world.state !== 'play') return;
      }
    }

    // Mutiara jatuh, ditangkap perahu.
    for (let i = world.drops.length - 1; i >= 0; i--) {
      const d = world.drops[i];
      d.y += d.vy * dt;
      d.spin += dt * 4;
      d.x += Math.sin(d.spin) * 12 * dt;
      if (d.y > CONFIG.height + 20) { world.drops.splice(i, 1); continue; }
      const dx = d.x - p.x;
      const dy = d.y - p.y;
      if (dx * dx + dy * dy < 48 * 48) {
        world.drops.splice(i, 1);
        world.score += CONFIG.pearlScore;
        world.pearls += 1;
        audio.pearl();
        particles.sparkle(d.x, d.y);
        if (world.pearls >= CONFIG.pearlsPerLife) {
          world.pearls -= CONFIG.pearlsPerLife;
          world.lives = Math.min(5, world.lives + 1);
          world.message = '+1 NYAWA! 10 mutiara terkumpul!';
          world.messageTimer = 2.2;
        }
      }
    }
  }

  return { world, reset, update, fire, spawnEnemy, spawnPearl, nextWave };
}
