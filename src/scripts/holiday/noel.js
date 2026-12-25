// Christmas's moving drawings, as films of the pixel engine (film.js): Santa in his sleigh behind four reindeer at a
// gallop, the gold dust it leaves, the fir with its lights, a snowman, a gift swinging under its parachute, a snow crystal turning as it falls.
import { Rng, TAU, clamp, flare, hex, lerp, scale, sparkle } from './pixelfx/index.js';
import { rim } from './paint.js';

const ramp = (s) => s.split(' ').map((v) => hex('#' + v));
const HIDE = ramp('4a2d1c 6f4829 98643a bf8850 dcae78'), HORN = ramp('5f4028 8d6841 c2a06c'), RED = ramp('5c1216 8f1f1e c0322b df5540 f58d6e'), GOLD = ramp('7f4d14 b87a22 dfa032 f5cf6b fff0b8'), WOOL = ramp('8fa3b5 bccad6 e2eaf0 fbfdff'), WOOD = ramp('4b2f1c 7a5230 a87a48');
const INK = hex('#22150f'), SKIN = ramp('c98760 efbb93 ffd9b8'), GREEN = ramp('1f4a30 35764a 5aa468'), BLUE = ramp('27426b 44709f 85aede');
const at = (R, l) => R[clamp(Math.floor(l * R.length), 0, R.length - 1)];

/* ---------- a reindeer, its middle at x, y, k of its gallop gone (0 to 1): gathered, pushed off, stretched, gathered ---------- */
function deer(p, x, y, k, lead, night) {
  const t = k * TAU, up = -1.5 * Math.max(0, Math.sin(t + .5)), a = .13 * Math.sin(t - .9), X = p.tx, Y = p.ty, cx = x, cy = y + up;
  /* (a leg: its upper half swings, the lower one folds as it comes forward) */
  const leg = (hx, hy, ph, hind, far) => {
    const w = t + ph, th = (hind ? -.12 : .1) + (hind ? .82 : .95) * Math.sin(w), fold = Math.max(0, Math.cos(w)) * (hind ? 1 : 1.5), g = hind ? th - .35 - fold * .5 : th - fold, kx = hx + Math.sin(th) * 3.3, ky = hy + Math.cos(th) * 3.3, fx = kx + Math.sin(g) * 3.9, fy = ky + Math.cos(g) * 3.9, C = far ? HIDE[0] : HIDE[2];
    p.line(hx, hy, kx, ky, far ? HIDE[1] : HIDE[2]); if (!far) p.line(hx + 1, hy, kx + .6, ky, HIDE[1]);
    p.line(kx, ky, fx, fy, C); p.px(fx, fy, INK);
  };
  const on = (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  leg(...on(3.4, 1.6), 0.5, false, true); leg(...on(-3.8, 1.4), 3.1, true, true);
  /* the body: deep in the chest, tucked behind */
  p.place(X + cx, Y + cy, false, a);
  p.shade(-7, -4, 7, 4, (u, v) => { const r = 2.5 + .45 * Math.sin((u + 1) / 3.4) - (u < -3 ? (-3 - u) * .3 : 0), d = Math.hypot(Math.max(0, Math.abs(u) - 3) / 2.6, v / r); if (d > 1) return 0; return v > r * .55 ? HIDE[u > -2 ? 1 : 0] : at(HIDE, .62 - v / r * .33 - u * .015 + (v < -r * .5 ? .12 : 0)); });
  p.place(X, Y);
  const [bx, by] = on(-5.6, -1.4); p.px(bx, by, WOOL[3]); p.px(bx - 1, by - .8, WOOL[2]); p.px(bx, by + 1, WOOL[1]);
  leg(...on(4, 1.7), 0, false, false); leg(...on(-3.2, 1.5), 2.6, true, false);
  /* the harness, a bell on it */
  for (let v = -2.5; v < 2.6; v += .8) { const [qx, qy] = on(1.4 - v * .12, v); p.px(qx, qy, RED[v < 0 ? 3 : 2]); }
  /* neck and head, nodding against the body's rocking */
  const [nx, ny] = on(4, -1), n = -a * 1.6 + .1 * Math.sin(t), hx = nx + 3.4 + n * 2, hy = ny - 4.2 + n * 3;
  p.beam(nx, ny, hx - .8, hy + .6, 1.35, (u, v) => HIDE[v > .5 ? 2 : 3]);
  p.line(nx + 1.4, ny + 1, hx + .2, hy + 1.8, WOOL[1]);
  p.px(nx + .4, ny + 1.8, GOLD[3]); p.px(nx - .6, ny + .8, RED[2]);
  p.shade(hx - 2.6, hy - 2, hx + 4, hy + 2.4, (X1, Y1) => { const u = X1 - hx, v = Y1 - hy - u * .28; if (u < -2 || u > 3.4) return 0; const r = u < .4 ? 1.7 : 1.7 - (u - .4) * .28; if (Math.abs(v) > r) return 0; return u > 2.3 ? HIDE[v < 0 ? 2 : 1] : HIDE[v < -.4 ? 4 : v < .5 ? 3 : 2]; });
  p.px(hx + .5, hy - .3, INK); p.px(hx - 2, hy - 1.5, HIDE[2]); p.px(hx - 3, hy - 1.9, HIDE[1]);
  const nose = [hx + 3.2, hy + .6]; p.px(...nose, lead ? hex(night ? '#ff6a4a' : '#e02a1c') : INK);
  if (lead) { p.px(nose[0], nose[1] - 1, hex(night ? '#ffb09a' : '#ff7a60')); p.glow(nose[0], nose[1], night ? 7 : 4, hex('#ff4a2a'), night ? .7 : .25); }
  /* antlers: a beam that sweeps back and up, three points on it; the far one behind it */
  for (const [o, C, L] of [[1.6, HORN[night ? 1 : 0], [[0, 0], [.4, -1], [.2, -2], [.8, -3], [1.6, -3.8], [1.6, -1.9]]], [0, HORN[night ? 2 : 1], [[0, 0], [-.8, -1], [-1.8, -1.7], [-2.6, -2.6], [-2.6, -3.6], [-1.9, -4.5], [-.9, -2.7], [-.7, -3.6], [-3.7, -2.4]]]]) for (const [u, v] of L) p.px(hx - .8 + o + u, hy - 1.8 + v, C);
}

/* ---------- the sleigh and who sits in it, its runners' middle at 0, 0 ---------- */
function sleigh(p, t, night) {
  const wag = Math.sin(t * 2), flap = Math.sin(t * 3 + .8);
  /* the sack, full: what looks out of it */
  p.rect(-8, -17.6 - (wag > 0 ? .5 : 0), 4, 4, (u, v) => (Math.abs(u - .5) < .18 ? GOLD[3] : v < .3 ? GREEN[2] : GREEN[1])); p.rect(-5, -16.4, 3, 3, (u) => (u > .3 && u < .7 ? GOLD[3] : BLUE[1]));
  p.shade(-12, -16, -1, -4, (x, y) => { const u = (x + 6.2) / 4.8, v = (y + 9.4) / 5.4, d = u * u + v * v; if (d > 1 || y < -14) return 0; if (y < -12.6) return WOOD[Math.floor(x + 40) % 3 ? 2 : 1]; return at(ramp('5f4426 86643a ac8650 cfae78'), .62 - u * .3 - v * .28 - (Math.sin(x * 1.3 + y * .5) > .6 ? .16 : 0)); });
  /* Santa himself, side on: his coat, one arm up, waving, a rosy face, a full beard, and the hat, whose tail blows
     out behind him */
  const sy = Math.round(.6 * wag);
  p.shade(-4, -14, 7, -3, (x, y) => { const u = (x - 1.6) / 4.1, v = (y + 8.2 - sy) / 5.2; if (u * u + v * v > 1 || y > -5) return 0; return at(RED, .62 - u * .28 - v * .2); });
  SANTA.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') p.px(-1 + i, -17 + j + sy, FACE[ch]); }));
  const wave = 2.35 + .32 * Math.sin(t * 4), ax = Math.cos(wave), ay = -Math.sin(wave);
  p.beam(-1.4, -8.6 + sy, -1.4 + ax * 4.6, -8.6 + sy + ay * 4.6, 2.1, (u, v) => RED[v > .5 ? 2 : 3]); p.circle(-1.4 + ax * 5, -8.6 + sy + ay * 5, 1.2, WOOL[3]); p.circle(-1.4 + ax * 6.6, -8.6 + sy + ay * 6.6, 1.3, (d) => GREEN[d > .5 ? 1 : 2]);
  for (let q = 0; q <= 1; q += .07) { const b = q * q; p.circle(3 - q * 7, -19.2 - 2.6 * Math.sin(q * 2.2) + b * 2.6 + sy + flap * 1.2 * b, 2.5 * (1 - q * .7), (d, a) => RED[Math.cos(a + 2.2) * d > .35 ? 4 : q < .35 && Math.cos(a + 2.2) * d > -.4 ? 3 : 2]); }
  const tail = -18.2 + sy + flap * 1.2; p.circle(-4.6, tail, 1.5, (d, a) => WOOL[Math.cos(a - .8) * d > .45 ? 1 : 3]);
  p.beam(-.6, -17.4 + sy, 6.4, -17.4 + sy, 1.9, (u, v) => WOOL[u > .92 ? 2 : 3]);
  /* its body: a high curled back, a low side, a curled front; gold along the edge */
  const top = (x) => (x < -7 ? -11.5 + 1.1 * (x + 11) ** 1.0 * .55 : x < 5 ? -9.3 + 3 * Math.sin((x + 7) / 12 * Math.PI) * .75 + (x + 7) * .02 : -9 - (x - 5) * .72), foot = (x) => -2.6 - Math.max(0, x - 5) ** 1.7 * .24 - Math.max(0, -8 - x) * .9;
  p.shade(-13, -16, 12, -1, (x, y) => { if (x < -11.4 || x > 10.6) return 0; const a = top(x), b = foot(x), v = (y - a) / (b - a); if (v < 0 || v > 1) return 0; if (y - a < 1.1) return GOLD[x < 2 ? 3 : 4]; if (b - y < 1) return GOLD[1]; if (Math.abs(Math.hypot((x + 3) / 1.5, y + 4.9) - 1.7) < .42 || Math.abs(Math.hypot((x - 3.4) / 1.3, y + 4.6) - 1.2) < .4) return GOLD[2]; return at(RED, .74 - v * .5 - Math.abs(x + 2) * .012); });
  for (const [x, y] of [[10.8, -13.2], [11.4, -14], [11, -15], [10, -15.2], [9.6, -14.4], [-11.8, -11.8], [-12.6, -12.4], [-12.8, -13.4], [-12, -14]]) p.px(x, y, GOLD[3]);
  /* struts and the runner */
  for (const x of [-7, 0, 6]) { p.px(x, -2, GOLD[1]); p.px(x, -1, GOLD[1]); }
  p.line(-12, 0, 9, 0, GOLD[2]); p.line(-11, 1, 8, 1, GOLD[0]);
  for (const [x, y] of [[10, -.6], [11.4, -1.4], [12.4, -2.4], [13, -3.6], [12.8, -4.8], [12, -5.4]]) p.px(x, y, GOLD[3]);
  /* a lantern on its front */
  p.px(12, -8, GOLD[1]); p.rect(11, -7, 2, 3, hex(night ? '#ffe7a0' : '#f5cf6b')); if (night) p.glow(12, -5.6, 10, hex('#ffb94a'), .5);
}

/* his face and his beard, cell by cell, from under the hat's fur down */
const FACE = { w: WOOL[3], v: WOOL[2], u: WOOL[1], s: SKIN[1], l: SKIN[2], d: SKIN[0], c: hex('#ee8f78'), n: hex('#e2664f'), e: INK, m: hex('#a33a30') };
const SANTA = [
  '.wlllwwl..',
  '.wllllel..',
  '.wlccslnn.',
  '.wwccwwwd.',
  '.wwwwwwww.',
  '.wwwwmmwv.',
  '..wwwwwwv.',
  '..vwwwwvu.',
  '...vwwvu..',
  '....vvu...'];

/** the whole of it, 0, 0 its upper left (art.js TEAM: its size, and where the sleigh begins) */
export const team = { w: 111, h: 28, ox: 0, oy: 0, n: 16, ms: 1080, draw(p, i, sg) {
  const t = i / 16, night = sg === 'night', bob = Math.round(.8 * Math.sin(t * TAU)), X = p.tx, Y = p.ty;
  const D = [0, 1, 2, 3].map((j) => ({ x: 48 + j * 15.2, y: 15 - j * .5 + (j % 2 ? .4 : 0), k: (t * 2 + [0, .3, .56, .82][j]) % 1 }));
  /* the reins, behind them: slack from one to the next */
  const rein = hex(night ? '#b3936a' : '#7d5a38'); let from = [18 + 21, 14 + bob];
  for (const q of D) { const to = [q.x + 2, q.y - .4]; for (let u = 0; u <= 1; u += .05) p.px(lerp(from[0], to[0], u), lerp(from[1], to[1], u) + 1.6 * Math.sin(Math.PI * u), rein); from = to; }
  for (const q of D) deer(p, q.x, q.y, q.k, q === D[3], night);
  p.place(X + 31, Y + 24 + bob); sleigh(p, t * TAU, night); p.place(X, Y);
  if (sg !== 'night') rim(p.frame, WOOL[1], WOOL[0], 225);
} };

/* ---------- a grain of the gold dust the sleigh leaves behind it (sky.js strews it), once through its life: k 0 a
   cell that blinks, 1 one that twinkles into a cross, 2 a star. Each number an arm's length, -1 dark ---------- */
const GRAIN = [[0, 0, 0, -1, 0, 0, 0, -1, 0, 0, -1, 0], [0, 1, 1, 0, -1, 0, 1, 0, -1, 0, 0, -1], [1, 2, 3, 2, 1, 0, 1, 2, 1, 0, -1, 0]];
export const dust = (k) => ({ w: 17, h: 17, ox: -8, oy: -8, n: 12, ms: 1200, draw(p, i, sg) {
  const arm = GRAIN[k][i], a = i / 12, day = sg === 'day', c = GOLD[a < .35 && !day ? 4 : a < .7 ? 3 : 2];
  if (arm < 0) return;
  if (arm) sparkle(p, 0, 0, arm, c, GOLD[2], 0);
  p.px(0, 0, arm ? (day ? GOLD[2] : WOOL[3]) : c);
  if (!day) p.glow(.5, .5, 3 + arm * 1.6, GOLD[3], (sg === 'night' ? .42 : .2) * (1 - a * .7));
} });

/* ---------- the fir: whorls of boughs round a stem, the lowest first, each hung with needles, snow along its top ---------- */
const PINE = { day: ramp('173b27 235638 34774a 549a5e 86c083'), dusk: ramp('1f3a24 33582f 4d7c3e 739f50 a9c777'), night: ramp('10281f 1a4030 285b43 3d7c59 6aa67b') };
const SNOW = { day: ramp('9db6c7 c9dae5 f2f8fc'), dusk: ramp('c3a98c ecdcc6 fffaf0'), night: ramp('7f93a8 b6c6d6 eef4f9') };
const LAMPS = ['#ff6a4d', '#ffc93d', '#ffc93d', '#ffd76a', '#ffc93d', '#ffd76a'];
const kept = new Map();
/** H cells tall, its foot at 0, 0 */
export function fir(H) {
  if (kept.has(H)) return kept.get(H);
  const R = new Rng(11), half = Math.round(H * .36), top = -H + 7, rows = H > 50 ? 7 : H > 40 ? 6 : 5, small = H < 46, boughs = [], lamps = [], balls = [];
  for (let i = 0; i < rows; i++) {
    const f = i / (rows - 1), y = lerp(-6.5, top + 5, f), r = half * (1 - f) ** .86 + 2.4, n = Math.max(3, Math.round(9 - f * 5));
    for (let k = 0; k < n; k++) { const a = Math.PI * ((k + .5 + R.range(-.18, .18)) / n), c = -Math.cos(a), near = Math.sin(a); boughs.push({ x: c * r * R.range(.92, 1.06), y: y + near * 2.4 + R.range(-.6, .6), y0: y - 4.5 - (1 - f) * 1.5, near, i, r, w: 2.1 + (1 - f) * .9, s: R.next() }); }
  }
  boughs.sort((a, b) => a.i - b.i || a.near - b.near);
  for (const b of boughs) { const u = R.range(.5, .95); if (b.near > .3 && lamps.length < H * (small ? .34 : .5) && (!small || R.chance(.72))) { const q = [b.x * u, lerp(b.y0, b.y, u ** 1.3) + 1.4]; (R.chance(small ? .2 : .3) && b.i < rows - 1 ? balls : lamps).push([...q, R.int(0, 5), R.next()]); } }
  const W = half * 2 + 13, film = { w: W, h: H + 9, ox: -Math.floor(W / 2), oy: -H - 5, n: 20, ms: 4000, draw(p, i, sg) {
    const G = PINE[sg], S = SNOW[sg], t = i / 20, lit = sg === 'night' ? 1 : sg === 'dusk' ? .7 : .28;
    p.rect(-2, -7, 4, 7, (u) => WOOD[u < .3 ? 2 : u < .7 ? 1 : 0]);
    p.shade(-half, -H, half, -5, (x, y) => { const f = (y - top) / (-5 - top); return f > 0 && Math.abs(x) < half * f ** 1.1 * .62 ? G[0] : 0; });
    for (const b of boughs) {
      /* (a bough: out and down from the stem, turned up at its tip; needles hang from it, longer near the stem) */
      const L = Math.max(3, Math.abs(b.x) + b.near * 3), sun = -b.x / b.r;
      for (let d = 0; d <= L; d += .6) {
        const u = d / L, x = b.x * u, y = lerp(b.y0, b.y, u ** 1.3) - Math.max(0, u - .8) * 4, hang = b.w * (1.25 - u * .75) * (.7 + .5 * Math.abs(Math.sin(d * 1.9 + b.s * 9)));
        for (let q = 0; q <= hang; q += .7) { const v = q / (hang || 1), l = .5 + sun * .2 + b.near * .16 - v * .42 + (u - .5) * .12; p.px(x + (b.x < 0 ? -1 : 1) * q * .35, y + q, at(G, clamp(l, 0, .99))); }
        if (b.s > (small ? .4 : .22) && Math.sin(d * .9 + b.s * 20) > (small ? 0 : -.35) + u * .2 && u > (small ? .45 : .18)) { p.px(x, y - .4, S[sun > -.15 ? 2 : 1]); if (Math.sin(d * .9 + b.s * 20) > .55) p.px(x, y + .6, S[sun > .2 ? 1 : 0]); }
      }
    }
    p.shade(-3, top - 1, 3, top + 8, (x, y) => { const f = (y - top + 1) / 9; return Math.abs(x) < f * 3.2 ? at(G, .8 - f * .3 - x * .1) : 0; });
    for (const [x, y, k] of balls) { const C = [RED, GOLD, BLUE][k % 3], n = C.length; p.circle(x, y, small ? 1.2 : 1.6, (d, a) => (Math.cos(a + 2.3) * d > .25 ? C[n - 1] : d > .6 && Math.cos(a - .8) > 0 ? C[0] : C[n >> 1])); }
    /* its lamps, each brightening and dimming in its own time */
    for (const [x, y, k, s] of lamps) { const on = .5 + .5 * Math.sin((t * (1 + (k % 2)) + s) * TAU), c = hex(LAMPS[k]); p.px(x, y, on > .62 ? hex('#fffbe6') : on > .25 ? c : scale(c, .7)); if (on > .25 && !small) { p.px(x + 1, y, c); p.px(x, y + 1, c); } p.glow(x + .5, y + .5, small ? 4 : 5.5, c, lit * (.1 + .62 * on)); }
    /* the star */
    const pulse = .5 + .5 * Math.sin(t * TAU), sy = top - 2.5;
    p.glow(0, sy, 13, hex('#ffd25a'), (sg === 'day' ? .2 : .5) * (.7 + .3 * pulse));
    if (sg !== 'day') flare(p, 0, sy, 5 + 3 * pulse, .5, ['#7f4d14', '#dfa032', '#f5cf6b', '#fff0b8']);
    p.shade(-5, sy - 5, 5, sy + 5, (x, y) => { const v = y - sy, a = Math.atan2(x, -v), d = Math.hypot(x, v), e = 4.6 * (.42 + .58 * Math.abs(Math.cos(a * 2.5)) ** 2.2); return d < e ? at(GOLD, .78 - x * .09 - v * .07 + (d < 1.2 ? .15 : 0)) : 0; });
  } };
  kept.set(H, film); return film;
}

/** a gift under its parachute, swinging as it comes down; 0, 0: the gift's foot; k: its paper */
const PAPER = [RED, ramp('16402a 23633c 3f8a4f 6cb56e b4e0a8'), ramp('1d3355 2d5085 4675b4 7ea6dc c4dcf8')];
export const box = (p, x, y, k, squash = 1) => { const C = PAPER[k % 3], h = 6 * squash; p.shade(x - 5, y - h - 3, x + 5, y, (X, Y) => { const u = X - x, v = y - Y; if (v < 0 || v > h + 2.4) return 0; const lid = v > h, w = lid ? 4.6 : 3.9; if (Math.abs(u) > w) return 0; if (Math.abs(u) < .9) return at(GOLD, lid ? .75 : .55); if (!lid && Math.abs(v - h * .45) < .5) return GOLD[2]; return at(C, (lid ? .78 : .58) - u * .07 - (!lid && v > h - 1 ? .25 : 0)); }); for (const s of [-1, 1]) for (const [a, b, c] of [[1, 3.2, 4], [2, 4, 4], [3, 4, 3], [3, 3, 2], [2, 2.6, 2]]) p.px(x + s * a - (s < 0 ? 0 : 0), y - h - b, GOLD[c - (s > 0 ? 1 : 0)]); p.px(x, y - h - 3, GOLD[2]); };
export const falling = (k) => ({ w: 29, h: 32, ox: -14, oy: -30, n: 20, ms: 2200, draw(p, i, sg) {
  const t = i / 20 * TAU, a = .2 * Math.sin(t), late = .2 * Math.sin(t - .5), X = p.tx, Y = p.ty, P0 = [-Math.sin(a) * 19, -9 - Math.cos(a) * 12];
  const C = [P0[0], P0[1]], up = (u, v) => [C[0] + u * Math.cos(a) - v * Math.sin(a), C[1] + u * Math.sin(a) + v * Math.cos(a)];
  for (const u of [-8, -3, 3, 8]) p.line(...up(u, 0), 0, -9.5, hex(sg === 'night' ? '#a59683' : '#8b7c6c'));
  const breath = 1 + .05 * Math.sin(t * 2);
  p.place(X + C[0], Y + C[1], false, a);
  p.shade(-10, -9, 10, 3, (x, y) => { const u = x / (9 * breath), v = y / 7.4; if (Math.abs(u) > 1) return 0; const hem = .9 * Math.abs(Math.sin((u * 2.5 + .5) * Math.PI)); if (y > hem || u * u + v * v > 1) return 0; const gore = Math.floor(Math.asin(clamp(u, -1, 1)) / Math.PI * 5 + 2.5) % 2, l = .72 - u * .3 + v * -.12 - (y > hem - 1.2 ? .22 : 0); return gore ? at(WOOL, l + .1) : at(RED, l); });
  p.place(X, Y, false, (late - a) * .8); box(p, 0, 0, k); p.place(X, Y);
  if (sg !== 'night') rim(p.frame, WOOL[1], WOOL[0]);
} });

/** a snow crystal, six-armed, turning over as it falls: full on, aslant, narrow, aslant (k is not used: a film by call
    is a film of its own) */
const ICE = [['...#...', '.#.#.#.', '..#o#..', '##o.o##', '..#o#..', '.#.#.#.', '...#...'], ['...#...', '..###..', '.#.#.#.', '..#o#..', '.#.#.#.', '..###..', '...#...'], ['...#...', '...#...', '..#o#..', '...#...', '..#o#..', '...#...', '...#...'], ['...#...', '..###..', '.#.#.#.', '..#o#..', '.#.#.#.', '..###..', '...#...']];
export const crystal = () => ({ w: 7, h: 7, ox: -3, oy: -3, n: 8, ms: 5600, draw(p, i, sg) {
  const C = SNOW[sg], c = sg === 'day' ? hex('#8fabbe') : C[2], d = sg === 'day' ? hex('#b9ccd9') : C[1];
  ICE[[0, 0, 0, 1, 2, 3, 0, 0][i]].forEach((row, y) => [...row].forEach((q, x) => { if (q !== '.') p.px(x - 3, y - 3, q === '#' ? c : d); }));
} });

/** a snowman, 0, 0 the middle of its foot: it breathes, blinks, waves a stick arm, and lifts its hat now and then */
const COAL = ramp('16191f 2b303a 565e6c');
export const snowman = { w: 35, h: 39, ox: -17, oy: -36, n: 40, ms: 6400, draw(p, i, sg) {
  const t = i / 40, S = { day: ramp('8aa6b9 b6cbd9 dfeaf1 f7fbfd'), dusk: ramp('b29a80 d9c4a8 f4e8d6 fffaf0'), night: ramp('70849b a3b6c9 d3dfe9 f3f7fa') }[sg], bump = (a, b) => (t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) : 0), br = .35 * Math.sin(t * TAU * 2), hi = bump(.08, .42), tip = bump(.62, .84), lean = .5 * Math.sin(t * TAU);
  const ball = (x, y, r) => p.shade(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (X, Y) => { const u = (X - x) / r, v = (Y - y) / r, d = u * u + v * v; if (d > 1) return 0; return at(S, .84 - u * .26 - v * .3 - d * d * .3); }), stick = (x0, y0, x1, y1) => { p.line(x0, y0, x1, y1, WOOD[1]); const a = Math.atan2(y1 - y0, x1 - x0); for (const s of [-.8, .7]) p.line(x1 - Math.cos(a) * 2, y1 - Math.sin(a) * 2, x1 + Math.cos(a + s) * 1.6, y1 + Math.sin(a + s) * 1.6, WOOD[1]); };
  const hx = lean, my = -13.6 - br * .5, hy = -21.4 - br;
  stick(-4, my, -11.5, my + 1.5 + br);
  ball(0, -5.6, 7.2); ball(lean * .5, my, 5.3);
  const w = -.95 - .1 * Math.sin(t * TAU) + (hi ? .42 * Math.sin(t * 95) * hi : 0) - tip * .55, len = 8.4 - tip * 1.4; stick(4.4, my - .6, 4.4 + Math.cos(w * (hi || tip ? 1 : .35)) * len, my - .6 + Math.sin(w * (hi || tip ? 1 : .35)) * len);
  ball(hx, hy, 4.3);
  for (const y of [my - 1.6, my + 1.4, -6.4]) { p.px(lean * .5 + .8, y, COAL[1]); p.px(lean * .5 + 1.8, y, COAL[1]); }
  /* the scarf, one end blown out */
  for (let q = -4.6; q <= 4.8; q += .5) { const y = hy + 4.1 + Math.cos(q / 4.6) * .9 - .8, c = Math.floor(q + 20) % 3 ? RED : GREEN; p.px(hx + q, y, c[2]); p.px(hx + q, y + 1, c[1]); }
  for (let q = 0; q < 8; q += .5) { const y = hy + 5 + q * .55 + Math.sin(q * .8 - t * TAU * 4) * .9, c = Math.floor(q) % 3 ? RED : GREEN; p.px(hx - 3.4 - q * .75, y, c[2]); p.px(hx - 3.4 - q * .75, y + 1, c[1]); }
  /* eyes, a carrot, a smile */
  const shut = (t > .5 && t < .53) || (t > .92 && t < .95);
  for (const x of [-.4, 2.6]) { p.px(hx + x, hy - .9, COAL[shut ? 2 : 0]); if (!shut) p.px(hx + x, hy - 1.9, COAL[0]); }
  p.line(hx + 1.4, hy + .4, hx + 5.6, hy + .9, hex('#e8803a')); p.px(hx + 1.6, hy + 1.2, hex('#c05f22')); p.px(hx + 2.6, hy + 1.2, hex('#c05f22')); p.px(hx + 2.4, hy - .2, hex('#f7a860'));
  for (const [x, y] of [[-1.4, 1.7], [-.4, 2.5], [.8, 2.8], [2.2, 2.5]]) p.px(hx + x, hy + y, COAL[1]);
  /* the hat */
  const X = p.tx, Y = p.ty; p.place(X + hx - .3 + tip * 3.4, Y + hy - 3.3 - tip * 4.4, false, -.1 + tip * .42);
  p.shade(-5, -2, 6, 0, (x, y) => (y < -1.1 ? 0 : COAL[x < -1.5 ? 2 : 1])); p.shade(-3, -8, 4, -1, (x, y) => (y > -3.2 ? RED[x < 0 ? 3 : 2] : COAL[x < -1.6 ? 2 : x > 2.6 ? 0 : 1]));
  p.px(2, -4, GREEN[2]); p.px(3, -5, GREEN[1]); p.place(X, Y);
  if (sg !== 'night') rim(p.frame, S[1], S[0]);
} };

/** a small one, for a phone's narrow ground, cell by cell: it nods, blinks and waves */
const LITTLE = ['...kkkkk...', '...kkkkk...', '...rrrrr...', '..kkkkkkk..', '...wwwwd...', '...wewed...', '...wwooo...', '...wwwwd...', '..rgrrgrr..', '..rwwwwd...', '..wwwewwd..', '..wwwwwwd..', '.wwwwewwwd.', '.wwwwwwwwd.', '.wwwwwwwdd.', '..wwwwwdd..'];
export const snowkid = { w: 19, h: 20, ox: -9, oy: -18, n: 32, ms: 5200, draw(p, i, sg) {
  const t = i / 32, S = { day: ['c4d5e1', 'eef5f9'], dusk: ['d9c4a8', 'fffaf0'], night: ['a3b6c9', 'f3f7fa'] }[sg].map((v) => hex('#' + v)), C = { k: COAL[1], r: RED[2], g: GREEN[2], w: S[1], d: S[0], e: COAL[0], o: hex('#e8803a') }, nod = t > .45 && t < .6 ? 1 : 0, shut = t > .8 && t < .84, up = t < .4 ? Math.floor(t * 20) % 2 : 2;
  LITTLE.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') p.px(x - 5, y - 15 + (y < 9 ? nod : 0), y === 5 && ch === 'e' && shut ? C.d : C[ch]); }));
  p.line(-4, -5, -7, -4, WOOD[1]); p.line(4, -5, 7, up > 1 ? -5 : -8 - up, WOOD[1]); p.px(up > 1 ? 8 : 6 + up, up > 1 ? -6 : -10, WOOD[1]);
  if (sg === 'day') rim(p.frame, S[0], hex('#a9bfce'));
} };
