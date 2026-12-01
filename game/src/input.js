// Lentera Laut — input keyboard + mouse.
// Satu sumber kebenaran untuk tombol yang ditekan; world.js hanya membaca state ini.
export function createInput(canvas) {
  const keys = new Set();
  const state = {
    left: false,
    right: false,
    fireHeld: false,
    mouseX: null,
    mouseActive: false,
    // Dipakai main.js untuk aksi sekali tekan (mulai / restart / tembak klik).
    pressed: new Set(),
  };

  function sync() {
    state.left = keys.has('ArrowLeft') || keys.has('KeyA');
    state.right = keys.has('ArrowRight') || keys.has('KeyD');
    state.fireHeld = keys.has('Space');
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    state.pressed.add(event.code);
    sync();
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    sync();
  });
  window.addEventListener('blur', () => {
    keys.clear();
    sync();
  });

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    state.mouseActive = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    state.mouseActive = true;
    state.pressed.add('Pointer');
    state.fireHeld = true;
  });
  canvas.addEventListener('pointerup', () => {
    state.fireHeld = keys.has('Space');
  });

  // Ambil + kosongkan tombol sekali tekan sejak frame sebelumnya.
  state.consumePressed = () => {
    const out = new Set(state.pressed);
    state.pressed.clear();
    return out;
  };

  return state;
}
