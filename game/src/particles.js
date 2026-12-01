// Lentera Laut — partikel: percikan cahaya, asap ledakan, dan riak ombak.
// Partikel murni visual: tidak memengaruhi logika tabrakan di world.js.
export function createParticles() {
  const list = [];

  function burst(x, y, color, count, speed, life, size) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      list.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 40,
        life: life * (0.6 + Math.random() * 0.4),
        age: 0,
        size: size * (0.6 + Math.random() * 0.8),
        color,
        gravity: 160,
      });
    }
  }

  return {
    burst,
    sparkle(x, y) { burst(x, y, '#ffe45e', 14, 220, 0.55, 4); },
    explosion(x, y) {
      burst(x, y, '#ff9d3c', 22, 260, 0.7, 6);
      burst(x, y, '#7dff5e', 10, 180, 0.5, 4);
      burst(x, y, '#ffffff', 8, 320, 0.35, 3);
    },
    splash(x, y) { burst(x, y, '#9fd8ff', 10, 160, 0.5, 4); },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += dt;
        if (p.age >= p.life) { list.splice(i, 1); continue; }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    },
    draw(ctx) {
      for (const p of list) {
        const t = 1 - p.age / p.life;
        ctx.globalAlpha = t;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, p.size * t), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    clear() { list.length = 0; },
  };
}
