// The New Year's fire, as films of the pixel engine (film.js): shells that burst into spheres of trailing stars, which
// droop, crackle and go out; the spark that runs down the line as down a fuse; the rocket's tail.
//   burst(r, col)   a shell of r cells about 0, 0, its stars in one of the COLOURS
//   box             rockets in their box, to be let off (0, 0: its foot), a glint running along a fuse now and then
//   fizz, tail      the spark (0, 0: where it burns), what a rocket trails (0, 0: its foot), each a round
// The shell adapts pixelfx's firework burst (https://github.com/patch-gg/pixelfx, version 0.3.1, commit 5294518:
// src/fx/explosions/firework-burst.js), whose flare and glitter adapt Sprite Fusion's sparkle: MIT License,
// Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez (pixelfx/LICENSE).
import { Lights, P, Particles, Rng, TAU, WHITE, hex, mix, sparkle } from './pixelfx/index.js';

const ramp = (s) => s.split(' ').map((v) => hex('#' + v));
/* (by day darker, for white paper takes no light; from dark to bright) */
const DAY = [ramp('7f4d14 a86a1a c98722 dfa032 f0b93e f5cf6b fff0b8'), ramp('5c1216 8f1f1e b32a24 d8402f ea6a50 f59a82 ffd6c8'), ramp('1d3355 2d5085 3f6aa6 5a86c4 7ea6dc a9c6ee dcebff'), ramp('16402a 23633c 34794a 4c9560 6cb56e 98d192 d6f0ce'), ramp('432060 653290 8246b4 9f62cf bb86e0 d6b0f0 f2e2ff')];
const NIGHT = [ramp('4a2c08 86520c c48412 f0b424 ffe066 fff6c4 ffffff'), ramp('4a0f12 8a1f1c c8372c ff5f45 ff9478 ffd0c0 ffffff'), ramp('10264a 1f4a86 3a78c8 62a6ff 9ccaff d6eaff ffffff'), ramp('0d3a20 1c6a38 36a052 6cdc78 a8f4a4 defbd6 ffffff'), ramp('2f1450 5c2a96 8f4cd8 bf80ff dcb0ff f2e0ff ffffff')];
const PAPER = { day: .4, dusk: .7, night: 1 };
const of = (sg) => (sg === 'night' ? NIGHT : DAY);

/* a film whose steps follow one from another: run(sg) gives { go(dt), draw(p) } */
const told = (box, n, ms, run, lead = 0) => {
  let S = null, at = 0;
  return { ...box, n, ms, light: PAPER, draw(p, i, sg) {
    if (i === 0) { S = run(sg); at = -lead; }
    for (const to = i / n * ms / 1000; at < to; at += 1 / 90) S.go(1 / 90);
    S.draw(p);
  } };
};

export function burst(r, col = 0) {
  const w = Math.round(r * 2.5) | 1, up = Math.round(r * 1.2), h = Math.round(r * 2.9);
  return told({ w, h, ox: -(w >> 1), oy: -up }, 40, 2300, (sg) => {
    const C = of(sg)[col % 5], K = of(sg)[0], R = new Rng(r * 7 + col), ps = new Particles({ rng: R, sparks: [K[6], K[5], K[4], K[3]] }), lights = new Lights(), stars = [], pops = [], DRAG = 2.6, G = r * 1.05, TRAIL = .3, TURN = .16;
    let t = 0;
    const shell = (n, speed, C2, a, b, first) => { for (let i = 0; i < n; i++) { const z = R.range(-1, 1), g = R.range(0, TAU), s = Math.sqrt(1 - z * z), v = speed * R.range(.93, 1.05); stars.push({ x: 0, y: 0, vx: Math.cos(g) * s * v, vy: Math.sin(g) * s * v, life: R.range(a, b), age: 0, ramp: C2, first, big: r > 22 && R.chance(.2), pts: [], acc: R.next(), seed: R.range(0, 100) }); } };
    shell(Math.round(12 + r * 1.1), r * 2.75, C, 1.15, 1.7, K); shell(Math.round(4 + r * .4), r * 1.4, K, .8, 1.2, K);
    lights.add(0, 0, r * 1.7, C[4], .5, 1.1);
    for (let i = 0; i < r * .5; i++) { const a = R.range(0, TAU), v = R.range(.4, 1.5) * r; ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(.12, .3)); }
    return {
      go(dt) {
        t += dt;
        for (let i = stars.length - 1; i >= 0; i--) {
          const s = stars[i]; s.age += dt; const k = s.age / s.life;
          if (k >= 1) { for (let j = 0; j < 2; j++) pops.push({ x: s.x + R.range(-2, 2), y: s.y + R.range(-2, 2), t0: t + R.range(0, .16), life: R.range(.07, .13), c: R.chance(.5) ? WHITE : s.ramp[5] }); stars.splice(i, 1); continue; }
          s.vx -= s.vx * DRAG * dt; s.vy -= s.vy * DRAG * dt - G * dt; s.x += s.vx * dt; s.y += s.vy * dt;
          s.pts.push(s.x, s.y, t); while (s.pts.length > 3 && t - s.pts[2] > TRAIL) s.pts.splice(0, 3);
          for (s.acc += dt * (k < .25 ? 2 : 6); s.acc > 1; s.acc--) ps.spawn(P.STAR, s.x, s.y, s.vx * .15 + R.range(-4, 4), s.vy * .15 + R.range(0, 7), R.range(.3, .7), sg === 'day' ? K[R.chance(.5) ? 3 : 4] : R.chance(.5) ? K[5] : WHITE, .5);
        }
        for (let i = pops.length - 1; i >= 0; i--) if (t > pops[i].t0 + pops[i].life) pops.splice(i, 1);
        ps.update(dt); lights.update(dt);
      },
      draw(p) {
        for (const s of stars) {
          const k = s.age / s.life, Q = s.pts, n = Q.length / 3;
          for (let j = n - 1; j > 0; j--) { const u = (t - Q[j * 3 + 2]) / TRAIL; if (u >= 1) break; const C2 = s.age - (t - Q[j * 3 + 2]) < TURN ? s.first : s.ramp; p.line(Q[j * 3], Q[j * 3 + 1], Q[j * 3 - 3], Q[j * 3 - 2], u < .3 ? C2[5] : u < .6 ? C2[4] : C2[3], (1 - u) ** .8 * (1.3 - k * .6)); }
          if (k > .72 && Math.sin(t * 60 + s.seed) < -.2) continue;
          const C2 = s.age < TURN ? s.first : s.ramp; p.px(s.x, s.y, sg === 'day' ? C2[k < .6 ? 3 : 4] : k < .55 ? C2[6] : C2[5]);
          if (s.big && k < .6 && s.age > .06) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(s.x + dx, s.y + dy, C2[sg === 'day' ? 4 : 5]);
          p.glow(s.x, s.y, s.big ? 6 : 4, C2[4], (s.big ? .6 : .4) * (1 - k * .6) * Math.min(1, s.age / .2));
        }
        for (const q of pops) { const u = (t - q.t0) / q.life; if (u >= 0 && u <= 1) sparkle(p, q.x, q.y, 2.2 * Math.sin(Math.PI * u), sg === 'day' ? C[3] : q.c, mix(q.c, C[3], .5), .4); }
        /* the burst itself: rays that shorten and turn a little, a white heart for a step or two */
        if (t < .28) { const u = t / .28, L = r * .72 * (1 - u) ** 1.3; for (let i = 0; i < 8; i++) { const an = u * .5 + i * TAU / 8, len = i % 2 ? L * .42 : L; for (let d = 0; d <= len; d += .5) { const v = d / len; p.dot(Math.cos(an) * d, Math.sin(an) * d, i % 2 ? K[4] : v < .3 ? WHITE : v < .65 ? C[5] : C[4], v < .7 ? 1 : 1 - (v - .7) / .35); } } if (t < .1) p.circle(0, 0, 2.6 - t * 14, WHITE); p.glow(0, 0, 4 + L * 1.2, C[4], .3); }
        ps.draw(p, 'front'); lights.draw(p);
      },
    };
  });
}

/** the fuse's spark: hot at the heart, spitting; its round has no seam (as much is thrown at its end as at its start) */
export const fizz = told({ w: 41, h: 41, ox: -20, oy: -22 }, 16, 800, (sg) => {
  const K = of(sg)[0], R = new Rng(5), ps = new Particles({ rng: R, ground: () => 30, sparks: sg === 'day' ? [K[5], K[4], K[3], '#c8552b'] : ['#ffffff', '#fff3a6', '#ffc23d', '#f2561d'] });
  let t = 0, acc = 0;
  return { go(dt) { t += dt; for (acc += dt * 60; acc > 1; acc--) { const a = R.range(0, TAU), v = R.range(30, 105); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v - 14, R.range(.12, .34)); if (R.chance(.2)) ps.spawn(P.STAR, R.range(-2, 2), R.range(-2, 2), R.range(-9, 9), R.range(-4, 14), R.range(.3, .6), K[5], .5); } ps.update(dt); },
    draw(p) { ps.draw(p, 'front'); sparkle(p, 0, 0, 2 + (Math.floor(t * 20) % 3), K[5], K[3], .6); p.glow(0, 0, 14, K[4], .5 + .15 * Math.sin(t * 40)); } };
}, .6);

/** a rocket and what it trails: a small tube on its stick, a hot tail, gold dust that hangs under it */
export const tail = told({ w: 27, h: 62, ox: -13, oy: -7 }, 16, 800, (sg) => {
  const K = of(sg)[0], R = new Rng(8), ps = new Particles({ rng: R, sparks: sg === 'day' ? [K[5], K[4], K[3], '#c8552b'] : ['#ffffff', '#fff3a6', '#ffc23d', '#f2561d'] });
  let t = 0, acc = 0;
  return { go(dt) { t += dt; for (acc += dt * 95; acc > 1; acc--) { const a = Math.PI / 2 + R.range(-.4, .4), v = R.range(60, 170); ps.spawn(P.SPARK, 0, 3, Math.cos(a) * v * .6, Math.sin(a) * v, R.range(.15, .4)); if (R.chance(.35)) ps.spawn(P.STAR, R.range(-2, 2), 6, R.range(-7, 7), R.range(50, 95), R.range(.3, .6), K[R.chance(.5) ? 5 : 3], .5); } ps.update(dt); },
    draw(p) { p.line(0, 2, 0, 9, hex('#8a6a45')); ps.draw(p, 'front'); p.rect(-1, -4, 2, 7, hex('#c8352b')); p.px(-1, -4, hex('#f58d6e')); p.px(0, -5, K[4]); p.rect(-1, -1, 2, 1, K[4]); p.glow(0, 4, 10, K[4], .6); } };
}, .5);

/** four rockets in a wooden box, the fuses out over its edge; or the box alone, when they are up */
const TUBES = [[-7.5, -20, '#c8352b', '#f58d6e'], [-2.5, -25, '#35568f', '#85aede'], [3, -22, '#dfa032', '#fff0b8'], [7.6, -17, '#3f8a4f', '#98d192']];
export const box = (full) => ({ w: 33, h: 42, ox: -16, oy: -38, n: 24, ms: 3600, light: PAPER, draw(p, i, sg) {
  const t = i / 24, W = ramp('4b2f1c 7a5230 a87a48 c99a62'), K = of(sg)[0];
  if (full) TUBES.forEach(([x, y, c, l], k) => {
    const lean = (x > 0 ? 1 : -1) * (k % 3 ? .4 : 1.6), top = y - 5;
    p.line(x, -4, x + lean * .6, y + 8, W[2]);
    const X = Math.round(x + lean * .6) - 2;
    p.shade(X, y, X + 4, y + 9, (a, b) => { const u = a - X, v = b - y; return v > 3.6 && v < 5.4 ? hex('#fff0b8') : u > 2.8 ? mix(hex(c), hex('#22150f'), .35) : hex(u < 1.2 ? l : c); });
    p.shade(X - 1, top, X + 5, y, (a, b) => (Math.abs(a - X - 2) < (b - top) * .56 + .3 ? hex(a < X + 1.6 ? l : c) : 0));
  });
  p.shade(-13, -9, 13, 0, (x, y) => { const v = (y + 9) / 9, plank = Math.floor(v * 3); if (Math.abs(x) > 12) return 0; if (Math.abs(Math.abs(x) - 10.5) < 1.1) return W[1]; return v * 3 - plank < .28 ? W[0] : W[x < -3 ? 3 : 2]; });
  p.shade(-3, -7, 4, -1, (x, y) => { const u = x - .4, v = y + 4.2, d = Math.hypot(u, v), a = Math.atan2(u, -v); return d < 2.6 * (.45 + .55 * Math.abs(Math.cos(a * 2.5)) ** 2) ? hex('#c8352b') : 0; });
  /* (the fuses, tied together, hang over the side; a glint on their end) */
  if (full) for (let q = 0; q < 8; q++) p.px(9 + q * .7, -9 - Math.sin(q / 7 * Math.PI) * 3 + q * .55, hex(sg === 'night' ? '#a59683' : '#6f5a48'));
  if (full && t > .55 && t < .85) { const a = Math.sin((t - .55) / .3 * Math.PI); sparkle(p, 14, -5.4, 1 + 2.2 * a, K[5], K[3], .5); p.glow(14, -5.4, 7, K[4], .5 * a); }
} });
