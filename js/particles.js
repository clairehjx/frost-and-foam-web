// particles.js — gentle ambient particles on a full-screen canvas.
// Each season drifts something different: snow, cherry petals, falling leaves,
// or summer fireflies. Purely decorative and easy on the battery.

const CANVAS = document.getElementById("particles");
const ctx = CANVAS.getContext("2d");

const STYLES = {
  Winter: { glyphs: ["❄", "❅", "•"], color: "#ffffff", count: 70, sway: 0.6, speed: 0.7, size: [8, 16] },
  Spring: { glyphs: ["🌸", "❀", "✿"], color: "#f3a8d0", count: 34, sway: 1.1, speed: 0.55, size: [10, 18] },
  Summer: { glyphs: ["•", "✦"], color: "#fff3a8", count: 28, sway: 0.4, speed: 0.25, size: [4, 8], glow: true },
  Autumn: { glyphs: ["🍂", "🍁", "❧"], color: "#e0a45a", count: 30, sway: 1.3, speed: 0.7, size: [12, 20] },
};

let particles = [];
let current = "Winter";
let raf = null;

function resize() {
  CANVAS.width = window.innerWidth;
  CANVAS.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function rand(a, b) {
  return a + Math.random() * (b - a);
}

function makeParticle(style, fromTop = false) {
  return {
    x: rand(0, CANVAS.width),
    y: fromTop ? -20 : rand(0, CANVAS.height),
    glyph: style.glyphs[Math.floor(Math.random() * style.glyphs.length)],
    size: rand(style.size[0], style.size[1]),
    vy: rand(style.speed * 0.6, style.speed * 1.6),
    drift: rand(-style.sway, style.sway),
    phase: rand(0, Math.PI * 2),
    spin: rand(-0.02, 0.02),
    rot: rand(0, Math.PI * 2),
    alpha: rand(0.5, 0.95),
  };
}

export function setSeason(season) {
  current = season;
  const style = STYLES[season] || STYLES.Winter;
  particles = Array.from({ length: style.count }, () => makeParticle(style));
}

function frame() {
  const style = STYLES[current] || STYLES.Winter;
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  for (const p of particles) {
    p.y += p.vy;
    p.phase += 0.01;
    p.x += Math.sin(p.phase) * p.drift;
    p.rot += p.spin;
    if (p.y > CANVAS.height + 24) Object.assign(p, makeParticle(style, true));

    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.font = `${p.size}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (style.glow) {
      ctx.shadowColor = style.color;
      ctx.shadowBlur = 8;
      ctx.fillStyle = style.color;
    } else {
      ctx.fillStyle = style.color;
    }
    ctx.fillText(p.glyph, 0, 0);
    ctx.restore();
  }
  raf = requestAnimationFrame(frame);
}

// Respect users who prefer no motion — draw nothing, animate nothing.
const reduceMotion =
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function startParticles() {
  if (reduceMotion) return;
  if (!raf) frame();
}
