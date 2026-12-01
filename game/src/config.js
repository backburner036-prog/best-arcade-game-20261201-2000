// Lentera Laut — konfigurasi pusat game.
// Semua angka gameplay hidup di sini supaya penyeimbangan satu tempat saja.
export const CONFIG = {
  width: 1280,
  height: 720,
  playerY: 640,
  playerSpeed: 520,
  playerRadius: 34,
  bulletSpeed: 760,
  bulletRadius: 7,
  fireCooldown: 0.16,
  startLives: 3,
  pearlsPerLife: 10,
  pearlScore: 25,
  goldScore: 100,
  nearMissScore: 5,
  enemyBaseSpeed: 55,
  enemySpeedPerWave: 14,
  enemyBaseHp: 1,
  spawnIntervalBase: 1.15,
  spawnIntervalMin: 0.42,
  stormEveryWave: 3,
  stormPush: 170,
  comboWindow: 2.6,
  comboSteps: [1, 2, 3, 5],
  colors: {
    skyTop: '#2b1055',
    skyMid: '#7597de',
    horizon: '#ff7e5f',
    seaDeep: '#1b2a6b',
    seaLight: '#f67280',
    sand: '#f7b733',
    bullet: '#ffe45e',
    ghostHull: '#1e2436',
    ghostEye: '#7dff5e',
    goldHull: '#ffd23f',
    pearl: '#ffffff',
    playerWood: '#8a5a2b',
    playerSail: '#fff3d6',
  },
};

// Skor satu hit musuh biasa, dikali combo saat itu.
export function enemyScore(wave) {
  return 10 + wave * 5;
}

// Kecepatan jatuh musuh pada wave tertentu.
export function enemySpeed(wave) {
  return CONFIG.enemyBaseSpeed + (wave - 1) * CONFIG.enemySpeedPerWave;
}

// Jeda spawn musuh pada wave tertentu.
export function spawnInterval(wave) {
  return Math.max(
    CONFIG.spawnIntervalMin,
    CONFIG.spawnIntervalBase - (wave - 1) * 0.09,
  );
}

// Pengali combo dari jumlah hit beruntun.
export function comboMultiplier(streak) {
  if (streak >= 12) return 5;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

// Apakah wave ini wave badai.
export function isStormWave(wave) {
  return wave % CONFIG.stormEveryWave === 0;
}
