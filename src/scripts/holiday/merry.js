// What comes out of a gift (surprise.js), fetched only when one lies there: the box shakes, light leaks from under its
// lid, the lid flies off, paper streamers and confetti burst out and one of six small things rises over it in turning
// rays. That is all when the traveller opens it. When a visitor does, a comet climbs out of it too and bursts into a
// snow crystal as tall as a city, a red ribbon with a wish unrolls across it, and sweets come down over the whole
// window. Some seven seconds, thirty pictures a second, on one canvas in the page's own cells that takes no pointer; a
// press or a key anywhere ends it.
import { SNOW, cells, cut, gift, layer, rng, sprite, still, tell } from './art.js';

const PRIZE = ['cane', 'ginger', 'snowman', 'bell', 'bear', 'goldstar'], SWEETS = ['cane', 'ginger', 'bell', 'goldstar', 'cane', 'bear'], CONFETTI = ['#c8352b', '#f5cf6b', '#3f8a4f', '#44709f', '#ea7a68', '#7fa9de', '#dfa032'];
const WISHES = ['MERRY CHRISTMAS', 'HAPPY HOLIDAYS', 'JOY TO YOU'];
const SHUT = .42, UP = .8, STAY = 4.3;   /* (the lid stays on; the comet climbs; the wish is there) */
let last = -1, wish = 0, end = null;

/* the wish's letters, five cells by seven, drawn twice as large with their corners rounded (scale2x) */
const ABC = { A: '01110100011000111111100011000110001', C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', W: '10001100011000110101101011101110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', Y: '10001100010101000100001000010000100' };
function ribbon(text, most) {
  const big = text.length * 12 + 20 <= most ? 2 : 1, w = [...text].reduce((n, ch) => n + (ch === ' ' ? 3 : 6), -1) * big, W = w + 34, H = big * 7 + 14, cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = W; cv.height = H;
  /* (its two ends, folded back behind it and notched; the ribbon; gold along its edges) */
  for (const s of [0, 1]) for (let i = 0; i < 14; i++) { const x = s ? W - 1 - i : i, n = Math.max(0, 5 - i); for (let y = 5; y < H; y++) if (Math.abs(y - (H + 5) / 2) >= n) { c.fillStyle = y < 7 || y > H - 3 ? '#a8691c' : i > 10 ? '#5c1216' : '#8c211b'; c.fillRect(x, y, 1, 1); } }
  cells(c, [[9, 0, W - 18, H - 4]], '#c8352b'); cells(c, [[9, 1, W - 18, 1]], '#df5540'); cells(c, [[9, H - 6, W - 18, 1]], '#a32c22'); cells(c, [[9, 0, W - 18, 1], [9, H - 5, W - 18, 1]], '#f5cf6b');
  let x = 17;
  for (const ch of text) {
    if (ch === ' ') { x += 3 * big; continue; }
    const g = (i, j) => (i < 0 || j < 0 || i > 4 || j > 6 ? 0 : +ABC[ch][j * 5 + i]), put = (X, Y) => { c.fillStyle = '#7a1a17'; c.fillRect(x + X + 1, 5 + Y + 1, 1, 1); }, ink = [];
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) {
      if (big < 2) { if (g(i, j)) ink.push([i, j]); continue; }
      const P = g(i, j), a = g(i, j - 1), b = g(i + 1, j), l = g(i - 1, j), d = g(i, j + 1);
      [l === a && l !== d && a !== b ? a : P, a === b && a !== l && b !== d ? b : P, d === l && d !== b && l !== a ? l : P, b === d && b !== a && d !== l ? b : P].forEach((v, k) => { if (v) ink.push([i * 2 + (k & 1), j * 2 + (k >> 1)]); });
    }
    ink.forEach(([X, Y]) => put(X, Y)); c.fillStyle = '#fff3d6'; ink.forEach(([X, Y]) => c.fillRect(x + X, 5 + Y, 1, 1));
    x += 6 * big;
  }
  return cv;
}
/* a snow crystal r cells from its heart to a tip: its points, and how far out each is */
function crystal(r) {
  const seen = new Map(), put = (x, y, d) => { const X = Math.round(x), Y = Math.round(y), k = X + ',' + Y; if (!seen.has(k)) seen.set(k, [X, Y, d]); };
  for (let a = 0; a < 6; a++) {
    const g = a * Math.PI / 3 - Math.PI / 2, on = (d, o) => [Math.cos(g) * d - Math.sin(g) * o, Math.sin(g) * d + Math.cos(g) * o];
    for (let d = 0; d <= r; d += .7) put(...on(d, 0), d / r);
    for (const [at, len] of [[.3, .2], [.52, .3], [.74, .2]]) for (const s of [-1, 1]) for (let q = 0; q <= len * r; q += .7) put(...on(at * r + q * .62, s * q * .8), at + q / r * .6);
    for (let o = -1; o <= 1; o += .08) put(...on(r * .17, o * r * .1), .17);
  }
  return [...seen.values()];
}

/** x (the box's middle), y (its foot) in the window's px; u a cell; k the box's paper; all: a visitor has pressed it */
export function merry(x, y, u, k, sg, all = true) {
  if (end) end();
  const calm = still(), w = document.documentElement.clientWidth, h = innerHeight, W = Math.ceil(w / u), H = Math.ceil(h / u), cv = layer(70), c = cv.getContext('2d'), R = rng(Math.floor(Math.random() * 1e6)), ox = Math.round(x / u), oy = Math.round(y / u), wide = clampTo(W / 780, .5, 1.5);
  cv.width = W; cv.height = H; cv.style.cssText += `;position:fixed;left:${x - ox * u}px;top:${y - oy * u}px;width:${W * u}px;height:${H * u}px`;
  document.body.append(cv);
  let p = Math.floor(R() * PRIZE.length); if (p === last) p = (p + 1) % PRIZE.length; last = p;
  const prize = sprite(PRIZE[p], sg), box = gift(sg, k), list = (n, f) => Array.from({ length: Math.round(n) }, (_, i) => f(i)), pick = (L) => L[Math.floor(R() * L.length)];
  const bits = list(all ? 74 : 44, () => { const a = -Math.PI / 2 + (R() - .5) * 2.5, v = 60 + R() * (all ? 190 : 120); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: pick(CONFETTI), w: 1 + Math.floor(R() * 2), p: R() * 6, s: 6 + R() * 8 }; });
  const curls = list(all ? 11 : 6, (i) => { const n = all ? 5 : 2.5, a = -Math.PI / 2 + (i - n) * .24 + (R() - .5) * .15, v = 120 + R() * 90; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: CONFETTI[i % 7], p: R() * 6 }; });
  /* (the wish: in the window's upper third, its crystal behind it) */
  const X0 = W >> 1, Y0 = Math.round(H * .32), r = Math.round(Math.min(46, W * .17, H * .2)), T1 = SHUT + UP, T2 = T1 + STAY, LAST = all ? T2 + 1.5 : SHUT + 2.6;
  const words = WISHES[wish++ % WISHES.length], sign = all ? ribbon(words, W - 12) : null, ice = all ? crystal(r).map(([a, b, d]) => ({ x: a, y: b, d, p: R() * 6.3, v: 20 + R() * 34, s: R() })) : [], P = SNOW[sg], ICE = sg === 'day' ? ['#44709f', '#7fa9de', '#94aec3'] : sg === 'dusk' ? ['#ffffff', '#dfa032', '#c9a878'] : ['#ffffff', '#a9ccf4', '#dfe7ee'];
  const sweets = all ? list(30 * wide, (i) => ({ cv: i % 5 === 4 ? gift(sg, i) : sprite(SWEETS[i % 6], sg), x: ((i * 7 % 30 + R()) / 30) * W * (wide < 1 ? 1 / wide : 1) % W, t: R() * 3, v: 46 + R() * 34, a: 3 + R() * 7, s: 1.2 + R() * 1.4, p: R() * 6.3 })) : [];
  const at = (q, t, drag, g) => { const e = (1 - Math.exp(-drag * t)) / drag; return [q.vx * e, (q.vy - g / drag) * e + g * t / drag]; };   /* (thrown up against the air: where it is t seconds on) */
  const ease = (v) => 1 - (1 - clampTo(v, 0, 1)) ** 3, blink = (t) => Math.floor(t * 16) % 2;
  const star = (X, Y, n, col) => { cells(c, [[X, Y - n, 1, 2 * n + 1], [X - n, Y, 2 * n + 1, 1]], col); };
  const draw = (now) => {
    c.clearRect(0, 0, W, H);
    const t = now - SHUT;
    if (t < 0) {   /* (it shakes, harder and harder, and light leaks out) */
      const f = now / SHUT, dx = Math.round(Math.sin(now * 60) * (f > .3 ? 1.4 : .8)), up = f > .55 ? 1 : 0;
      for (let i = 0; i < 5; i++) if (f > .3) cells(c, [[ox + dx - 6 + i * 3, oy - 8 - Math.round(f * (3 + (i * 5) % 4)), 1, Math.round(f * (3 + (i * 5) % 4))]], '#f5cf6b');
      c.drawImage(box, 0, 4, 9, 5, ox - 4 + dx, oy - 5, 9, 5); if (up) cells(c, [[ox - 3 + dx, oy - 6, 7, 1]], '#fff3cf'); c.drawImage(box, 0, 0, 9, 4, ox - 4 + dx, oy - 9 - up, 9, 4);
      return;
    }
    /* rays that open out of it and turn, thinning */
    if (t < 2.2) for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3 + .12 * Math.sin(t * 2 + i), L = (26 + (i % 2) * 14) * ease(t / .3) * (1 - clampTo((t - 1.5) / .7, 0, 1)); c.fillStyle = i % 2 ? '#f5cf6b' : '#fff0b8'; for (let d = 8; d < L; d++) if ((d + i) % 3 < (d < L * .5 ? 2 : 1)) c.fillRect(Math.round(ox + Math.cos(a) * d), Math.round(oy - 6 + Math.sin(a) * d), 1, 1); }
    if (t < .16) { star(ox, oy - 8, t < .08 ? 10 : 16, '#f5cf6b'); cells(c, [[ox - 4, oy - 12, 9, 9]], '#f5cf6b'); cells(c, [[ox - 2, oy - 10, 5, 5]], '#fffbe8'); }
    /* the box, open, gone after a while; its lid away over the side */
    if (t < 1.9 && (t < 1.5 || blink(t))) c.drawImage(box, 0, 4, 9, 5, ox - 4, oy - 5, 9, 5);
    const [lx, ly] = at({ vx: 38, vy: -88 }, t, 1.4, 150); if (ly < 6) { c.save(); c.translate(ox + Math.round(lx), oy - 7 + Math.round(ly)); c.rotate(Math.floor(t * 9) * Math.PI / 2); c.drawImage(box, 0, 0, 9, 4, -4, -2, 9, 4); c.restore(); }
    if (t < 3) for (const q of curls) for (let j = 0; j < 17; j++) { const s = t - j * .024; if (s <= 0 || (t > 1.7 && j < (t - 1.7) * 15)) continue; const [X, Y] = at(q, s, 2.1, 74), v = Math.sin(s * 17 + q.p) * Math.min(4, s * 14); cells(c, [[Math.round(ox + X + v), Math.round(oy - 7 + Y), 2, 2]], q.c); }
    if (t < 3.2) for (const q of bits) { const [X, Y] = at(q, t, 2.6, 62); if (t > 2 && (q.p * 9 % 3) < (t - 2) * 3.4) continue; const f = Math.sin(t * q.s + q.p) > 0; cells(c, [[Math.round(ox + X + 2 * Math.sin(t * 4 + q.p)), Math.round(oy - 7 + Y), f ? q.w : 1, f ? 1 : q.w]], q.c); }
    if (t > .1 && (t < 2.2 || (t < 2.6 && blink(t)))) {
      const up = Math.round(30 * ease((t - .1) / .55) + (t > .7 ? Math.sin((t - .7) * 4) * 1.4 : 0)), X = ox - (prize.width >> 1), Y = oy - 6 - up - prize.height, n = Math.floor(t * 5);
      if (sg === 'night') { c.globalAlpha = .13; cells(c, [[X - 5, Y - 1, prize.width + 10, prize.height + 2], [X - 1, Y - 5, prize.width + 2, prize.height + 10]], '#ffdf8a'); c.globalAlpha = 1; }
      c.drawImage(prize, X, Y);
      for (let i = 0; i < 3; i++) if ((n + i) % 3 === 0) star(X + [-4, prize.width + 3, prize.width - 1][i], Y + [2, 6, -4][i], 1, '#f5cf6b');
    }
    if (!all) return;
    /* the comet: out of the box to where the wish will be, gold dust behind it */
    const way = (f) => { const e = f * f * (3 - 2 * f); return [ox + (X0 - ox) * e + Math.sin(f * 7) * 5 * (1 - f), oy - 10 + (Y0 - oy + 10) * (1 - (1 - f) ** 1.7)]; };
    if (t < UP + .5) for (let j = 34; j >= 0; j--) { const f = (t - j * .013) / UP; if (f < 0 || f > 1) continue; const [X, Y] = way(f), o = j * .16; if (!j) { star(Math.round(X), Math.round(Y), 3, '#f5cf6b'); cells(c, [[Math.round(X) - 1, Math.round(Y) - 1, 3, 3]], '#fffbe8'); } else if ((j * 7 + Math.floor(t * 30)) % 3) cells(c, [[Math.round(X + Math.sin(j * 9.7) * o), Math.round(Y + Math.cos(j * 5.3) * o), j < 7 ? 2 : 1, j < 7 ? 2 : 1]], j < 9 ? '#fff0b8' : j < 20 ? '#f5cf6b' : '#dfa032'); }
    wished(now);
  };
  const wished = (now) => {
    /* sweets over the whole window, each swaying and turning in its own time */
    for (const q of sweets) { const s = now - T1 - q.t; if (s < 0) continue; const Y = -16 + q.v * s; if (Y > H) continue; const m = Math.cos(s * q.s + q.p), v = Math.max(2, Math.round(q.cv.width * (.35 + .65 * Math.abs(m)))); c.drawImage(q.cv, Math.round(q.x + q.a * Math.sin(s * q.s + q.p) - v / 2), Math.round(Y), v, q.cv.height); }
    const z = now - T1; if (z < 0) return;
    if (z < .14) star(X0, Y0, z < .07 ? 14 : 24, '#fffbe8');
    /* the crystal opens from its heart, glints, and at the end comes down as snow */
    const out = now - T2;
    for (const q of ice) {
      const e = ease((z - q.d * .22) / .5); if (e <= 0) continue;
      const g = Math.max(0, out - q.s * .5), X = X0 + q.x * e + 4 * Math.sin(g * 3 + q.p) * Math.min(1, g), Y = Y0 + q.y * e + q.v * g * g; if (g > .9 && (q.s > .5 || blink(now + q.p))) continue;
      const hot = Math.sin(now * 3 + q.p) > .93; c.fillStyle = g ? P.near : q.d > .9 ? ICE[1] : ICE[hot ? 1 : q.d > .45 ? 0 : 2]; c.fillRect(Math.round(X), Math.round(Y), 1, 1); if (e >= 1 && !g && hot) star(Math.round(X), Math.round(Y), 1, ICE[1]);
    }
    /* the ribbon: from its middle outwards, and shut again */
    const f = Math.min(ease((z - .3) / .45), 1 - clampTo((out + .1) / .25, 0, 1)); if (f > .02) { const half = Math.max(8, Math.round(sign.width / 2 * f)), Y = Y0 - (sign.height >> 1) + Math.round(Math.sin(now * 2.2)); c.drawImage(sign, (sign.width >> 1) - half, 0, half * 2, sign.height, X0 - half, Y, half * 2, sign.height); if (f < 1) cells(c, [[X0 - half - 1, Y - 1, 3, sign.height - 2], [X0 + half - 2, Y - 1, 3, sign.height - 2]], '#8c211b'); }
  };
  let raf = 0, timer = 0;
  const off = () => { cancelAnimationFrame(raf); clearTimeout(timer); cut(cv); removeEventListener('pointerdown', off, true); removeEventListener('keydown', key, true); if (end === off) end = null; }, key = (e) => { if (e.key !== 'Tab' && e.key !== 'Shift') off(); };
  end = off;
  if (all) {
    /* (said for a screen reader; and a press or a key ends it, once this one is over) */
    tell(words.toLowerCase(), () => end === off);
    setTimeout(() => { if (end === off) { addEventListener('pointerdown', off, true); addEventListener('keydown', key, true); } }, 350);
  }
  if (calm) { draw(all ? T1 + 1.2 : SHUT + .75); timer = setTimeout(off, all ? 4200 : 2600); return; }
  let t0 = 0, was = 0;
  raf = requestAnimationFrame(function step(now) {
    raf = requestAnimationFrame(step);
    if (now - was < 27) return;
    was = now; if (!t0) t0 = now;
    if ((now - t0) / 1000 > LAST) off(); else draw((now - t0) / 1000);
  });
}
function clampTo(v, a, b) { return Math.max(a, Math.min(b, v)); }
