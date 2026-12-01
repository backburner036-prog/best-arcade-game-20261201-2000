// Lentera Laut — suara synth WebAudio, tanpa file audio.
// Tiap efek bunyi dibuat dari osilator + gain envelope, langsung di browser.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + duration);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function noise(duration, volume, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const len = Math.floor(ac.sampleRate * duration);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    shoot() { tone(880, 1320, 0.09, 'sine', 0.12); },
    explosion() { noise(0.28, 0.25); tone(220, 40, 0.3, 'sawtooth', 0.14); },
    pearl() { tone(1046, 1568, 0.12, 'sine', 0.14); tone(1568, 2093, 0.1, 'sine', 0.1, 0.07); },
    gold() { tone(523, 523, 0.1, 'triangle', 0.16); tone(659, 659, 0.1, 'triangle', 0.16, 0.09); tone(784, 784, 0.16, 'triangle', 0.16, 0.18); },
    hurt() { tone(330, 55, 0.45, 'sawtooth', 0.22); noise(0.35, 0.2); },
    wave() { tone(392, 392, 0.12, 'triangle', 0.14); tone(523, 523, 0.12, 'triangle', 0.14, 0.11); tone(659, 659, 0.2, 'triangle', 0.14, 0.22); },
    storm() { noise(0.7, 0.18); tone(110, 55, 0.7, 'sine', 0.16); },
    gameOver() { tone(392, 392, 0.25, 'triangle', 0.16); tone(311, 311, 0.25, 'triangle', 0.16, 0.24); tone(233, 196, 0.5, 'triangle', 0.16, 0.48); },
    toggleMute() { muted = !muted; return muted; },
  };
}
