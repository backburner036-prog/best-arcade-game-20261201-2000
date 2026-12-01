// Lentera Laut — semua gambar: langit senja, laut, mercusuar, perahu,
// kapal hantu, HUD, layar start dan game over. Canvas 2D murni, tanpa aset.
import { CONFIG, isStormWave } from './config.js';

const W = CONFIG.width;
const H = CONFIG.height;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, CONFIG.colors.skyTop);
  g.addColorStop(0.55, '#5b2a86');
  g.addColorStop(1, CONFIG.colors.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 430);
  // Matahari senja.
  const sun = ctx.createRadialGradient(1020, 330, 10, 1020, 330, 130);
  sun.addColorStop(0, 'rgba(255,214,120,0.95)');
  sun.addColorStop(0.5, 'rgba(255,140,80,0.55)');
  sun.addColorStop(1, 'rgba(255,140,80,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(860, 170, 320, 320);
  ctx.fillStyle = '#ffd678';
  ctx.beginPath();
  ctx.arc(1020, 330, 52, 0, Math.PI * 2);
  ctx.fill();
  // Bintang awal.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 317) % W;
    const y = (i * 173) % 150;
    ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Awan ungu.
  ctx.fillStyle = 'rgba(90,42,134,0.55)';
  for (const [cx, cy, cw] of [[180, 90, 260], [620, 60, 300], [980, 130, 220]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 420, 0, H);
  g.addColorStop(0, '#c94b7c');
  g.addColorStop(0.4, '#7a3b8f');
  g.addColorStop(1, CONFIG.colors.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 420, W, H - 420);
  // Garis ombak.
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = 455 + row * 52;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.8 + row * 1.7) * 7;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Pantai bawah.
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(0, H - 26, W, 26);
  ctx.fillStyle = CONFIG.colors.sand;
  ctx.fillRect(0, H - 30, W, 6);
}

function drawLighthouse(ctx, t) {
  // Mercusuar di kiri layar, sinar berputar menyapu langit.
  const x = 92;
  const baseY = 430;
  ctx.save();
  ctx.translate(x, baseY);
  ctx.fillStyle = '#2c2c3e';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(22, -150);
  ctx.lineTo(-22, -150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(-26, -118, 52, 22);
  ctx.fillRect(-24, -72, 48, 22);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-28, -150, 56, 14);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(0, -158, 13 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Sinar.
  const ang = -0.5 + Math.sin(t * 0.7) * 0.55;
  ctx.save();
  ctx.translate(x, baseY - 158);
  ctx.rotate(ang);
  const beam = ctx.createLinearGradient(0, 0, 700, 0);
  beam.addColorStop(0, 'rgba(255,230,120,0.5)');
  beam.addColorStop(1, 'rgba(255,230,120,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(700, -70);
  ctx.lineTo(700, 70);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Layar batik mega mendung: busur awan oranye-merah di atas krem.
function drawBatikSail(ctx, x, y, size, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = CONFIG.colors.playerSail;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.85, -size * 0.4, size * 0.7, size * 0.5);
  ctx.quadraticCurveTo(0, size * 0.75, -size * 0.7, size * 0.5);
  ctx.quadraticCurveTo(-size * 0.85, -size * 0.4, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Mega mendung: tiga busur berlapis.
  const arcs = [
    ['#c0392b', 0.62], ['#e67e22', 0.45], ['#8e44ad', 0.28],
  ];
  for (const [color, f] of arcs) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, size * 0.1, size * f, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, size * 0.1, size * f, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlayer(ctx, world) {
  const p = world.player;
  const t = world.time;
  ctx.save();
  ctx.translate(p.x, p.y + Math.sin(t * 3) * 3);
  ctx.rotate(p.tilt);
  // Lambung perahu kayu.
  ctx.fillStyle = CONFIG.colors.playerWood;
  ctx.beginPath();
  ctx.moveTo(-44, -6);
  ctx.lineTo(44, -6);
  ctx.lineTo(34, 16);
  ctx.lineTo(-34, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-44, -6, 88, 5);
  // Haluan melengkung.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(44, -6);
  ctx.quadraticCurveTo(56, -18, 52, -30);
  ctx.stroke();
  // Tiang + layar batik.
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(0, -78);
  ctx.stroke();
  drawBatikSail(ctx, 0, -34, 34, t);
  // Lentera menyala di haluan.
  ctx.fillStyle = '#ffe45e';
  ctx.beginPath();
  ctx.arc(40, -22, 7 + Math.sin(t * 6) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,228,94,0.3)';
  ctx.beginPath();
  ctx.arc(40, -22, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGhostShip(ctx, e, t) {
  ctx.save();
  ctx.translate(e.x, e.y);
  const gold = e.kind === 'gold';
  const hull = gold ? CONFIG.colors.goldHull : CONFIG.colors.ghostHull;
  // Badan kapal naga gelap.
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-34, -8);
  ctx.lineTo(34, -8);
  ctx.lineTo(26, 14);
  ctx.lineTo(-26, 14);
  ctx.closePath();
  ctx.fill();
  // Kepala naga di haluan.
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.arc(36, -14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = gold ? '#fff3d6' : '#2c3550';
  ctx.beginPath();
  ctx.moveTo(30, -22);
  ctx.lineTo(46, -30);
  ctx.lineTo(42, -16);
  ctx.closePath();
  ctx.fill();
  // Layar sobek.
  ctx.fillStyle = gold ? '#fff3d6' : '#3a2a4d';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(-16, -44);
  ctx.lineTo(14, -44);
  ctx.lineTo(6, -8);
  ctx.closePath();
  ctx.fill();
  // Mata menyala.
  ctx.fillStyle = gold ? '#7a4d00' : CONFIG.colors.ghostEye;
  ctx.beginPath();
  ctx.arc(33, -16, 3.4, 0, Math.PI * 2);
  ctx.arc(40, -14, 3.4, 0, Math.PI * 2);
  ctx.fill();
  if (gold) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('100', 0, -52);
  }
  ctx.restore();
}

function drawBullets(ctx, world) {
  for (const b of world.bullets) {
    const g = ctx.createLinearGradient(b.x, b.y - 26, b.x, b.y + 8);
    g.addColorStop(0, 'rgba(255,228,94,0)');
    g.addColorStop(1, '#ffe45e');
    ctx.strokeStyle = g;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + 8);
    ctx.lineTo(b.x, b.y - 26);
    ctx.stroke();
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath();
    ctx.arc(b.x, b.y - 26, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDrops(ctx, world) {
  for (const d of world.drops) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(Math.sin(d.spin) * 0.4);
    ctx.fillStyle = CONFIG.colors.pearl;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb6d5';
    ctx.beginPath();
    ctx.arc(-3, -3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, world) {
  ctx.textBaseline = 'alphabetic';
  // SKOR besar tengah atas.
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(`SKOR ${world.score}`, W / 2 + 3, 53);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`SKOR ${world.score}`, W / 2, 50);
  // Combo di bawah skor.
  if (world.combo > 1) {
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#ffe45e';
    ctx.fillText(`COMBO x${world.combo}  (${world.streak} beruntun)`, W / 2, 86);
  } else if (world.streak > 0) {
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(`COMBO x1 — ${world.streak} beruntun`, W / 2, 82);
  }
  // LIVES sudut kiri atas.
  ctx.textAlign = 'left';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ff5e7a';
  let hearts = '';
  for (let i = 0; i < world.lives; i++) hearts += '♥';
  for (let i = world.lives; i < 3; i++) hearts += '♡';
  ctx.fillText(hearts, 24, 52);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`MUTIARA ${world.pearls}/10`, 24, 78);
  // WAVE sudut kanan atas.
  ctx.textAlign = 'right';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`WAVE ${world.wave}`, W - 24, 52);
  if (isStormWave(world.wave)) {
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#9fd8ff';
    ctx.fillText('⛈ BADAI', W - 24, 78);
  }
  // Pesan tengah.
  if (world.messageTimer > 0 && world.message) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText(world.message, W / 2 + 2, 152);
    ctx.fillStyle = '#ffe45e';
    ctx.fillText(world.message, W / 2, 150);
  }
}

function drawStart(ctx, world) {
  ctx.fillStyle = 'rgba(20,8,48,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe45e';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('LENTERA LAUT', W / 2, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('— Penjaga Mercusuar —', W / 2, 262);
  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('Gerak: ← → atau mouse  •  Tembak cahaya: Spasi / klik', W / 2, 340);
  ctx.fillText('Hancurkan kapal hantu sebelum mendarat  •  Tangkap mutiara +25', W / 2, 378);
  ctx.fillText('Combo beruntun x2 / x3 / x5  •  Kapal emas = 100 poin  •  3 nyawa', W / 2, 416);
  const blink = 0.6 + 0.4 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#7dff5e';
  ctx.fillText('Tekan SPASI atau KLIK untuk mulai', W / 2, 500);
  ctx.globalAlpha = 1;
  ctx.font = '18px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('Game orisinal Nusantara — perahu kayu, layar batik mega mendung, laut senja.', W / 2, 560);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(20,4,20,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5e7a';
  ctx.font = 'bold 76px sans-serif';
  ctx.fillText('GAME OVER', W / 2, 230);
  if (world.deathReason) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = '26px sans-serif';
    ctx.fillText(world.deathReason, W / 2, 278);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('SKOR AKHIR', W / 2, 360);
  ctx.fillStyle = '#ffe45e';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText(String(world.score), W / 2, 470);
  ctx.fillStyle = '#ffffff';
  ctx.font = '26px sans-serif';
  ctx.fillText(`Wave ${world.wave}  •  Mutiara ${world.pearls}  •  Combo terbaik x${world.combo}`, W / 2, 522);
  const blink = 0.6 + 0.4 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#7dff5e';
  ctx.fillText('Tekan R atau klik untuk main lagi', W / 2, 590);
  ctx.globalAlpha = 1;
}

export function draw(ctx, world, particles) {
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSky(ctx, world.time);
  drawLighthouse(ctx, world.time);
  drawSea(ctx, world.time);
  if (world.state !== 'start') {
    for (const e of world.enemies) drawGhostShip(ctx, e, world.time);
    drawDrops(ctx, world);
    drawBullets(ctx, world);
    particles.draw(ctx);
    drawPlayer(ctx, world);
  } else {
    // Start screen: perahu hiasan + dua kapal hantu diam di langit laut.
    drawPlayer(ctx, world);
    particles.draw(ctx);
  }
  if (world.state === 'play' || world.state === 'over') drawHud(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,40,60,${Math.min(0.5, world.flash)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (world.state === 'start') drawStart(ctx, world);
  if (world.state === 'over') drawGameOver(ctx, world);
  ctx.restore();
}
