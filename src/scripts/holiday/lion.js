// The Spring Festival's lion (home.js), a southern one, as it dances on the tops of high posts: a great painted head
// (horn, mirror, round eyes under white brows, a flat green nose, a mouth that claps), a cloth in bands of scales and
// fur, and two dancers under it, whose furred legs are all one sees of them, until the one in front lifts the head off
// and looks out. They are drawn to the traveller's own size: it is he, or his brother, who is in it. Made with the
// pixel engine (pixelfx/), as films (film.js), looking right, the ground between its feet at 0, 0.
//   stand, walk, rear, peek, bow   each a round, or once through
//   leap                           a jump from place to place, crouch to landing: its way through the air is home.js's
import { TAU, clamp, hex, lerp, scale, smooth } from './pixelfx/index.js';
import { rim } from './paint.js';

const ramp = (s) => s.split(' ').map((v) => hex('#' + v));
const RED = ramp('6e1417 a3211f d3352b ee6a4c'), GOLD = ramp('9c5d14 d28f22 f4c244 ffe79a'), FUR = ramp('b99a78 e0c8a6 f6ead2 fffdf6'), INK = hex('#241512');
const C = { R: RED[2], o: RED[3], r: RED[1], d: RED[0], G: GOLD[2], g: GOLD[1], y: GOLD[0], Y: GOLD[3], W: FUR[3], w: FUR[2], v: FUR[1], K: INK, T: hex('#2f9a80'), t: hex('#1b6656'), l: hex('#7fd8bd'), P: hex('#f08a86'), p: hex('#c94f55'), M: hex('#dff3f7'), m: hex('#8fc3d4') };

/* the head: its rows, the eyes and the mouth apart, for they move. (7, 9): where the dancer's hands hold it */
const EARS = ['.ww........ww..', 'wPPw......wPPw.', 'wpRw.......pRw.'];
const HEAD = [
  '........Y......',
  '.......GY......',
  '.......gG......',
  '......wrRw.....',
  '...WWWRMMRWWw..',
  '..WWWWRmMRWWWw.',
  '.oWWWWWRGWWWWWr',
  'WRW00WWoGW11WRr',
  'WRW00WWoGW11Wrr',
  'WRowWWGlTTGWwgr',
  'WWRoGGTTTTTtGrr',
  'vWWRRRtTRTtRRr.',
  '.vWGGGGGGGGGgg.',
  '.vWWWWWWWWWWWv.',
];
const JAW = ['..vWWWWWWWWWv..', '...WRGRGRGRw...', '...wWWwWWwWv...', '....W.wW.Wv....'];
const MOUTH = ['..dKKKKKKKKKd..', '..dKPPPPPPPKd..', '..dpPPPPPPPpd..'];
function head(p, X, Y, a, { jaw = 0, blink = 0, ear = 0, look = 0 }) {
  const open = Math.round(clamp(jaw) * 3), rows = [...HEAD, ...(open ? MOUTH.slice(0, open) : ['..dddddddddd...']), ...JAW];
  const at = (x, y) => {
    let ch = (rows[y] || '')[x] || '.';
    if (ch === '0' || ch === '1') { const c = x - (ch === '0' ? 3 : 10), r = y - 7; if (blink > .5) return r ? INK : C.r; const q = c - look; return q < 0 || q > 1 ? C.W : INK; }
    if (ch === '.') { const e = EARS[y - 2 + (x < 6 ? ear : -ear)]; ch = (e && y < 6 && e[x]) || '.'; }
    return C[ch] || 0;
  };
  const tx = p.tx, ty = p.ty, f = p.fx;
  p.place(tx + Math.round(X) * f, ty + Math.round(Y), f < 0, a * f);
  p.shade(-8, -11, 9, 13, (x, y) => at(Math.floor(x + 7.5), Math.floor(y + 9.5)));
  p.place(tx, ty, f < 0, 0);
}

/* a leg from under the cloth: hip, foot; furred trousers, red and white, a dark shoe */
let shoe = INK;   /* (by night a little lighter than the paper) */
function leg(p, hx, hy, fx, fy, far, toe = 0) {
  const dx = fx - hx, dy = fy - 1 - hy, d = Math.min(8.2, Math.hypot(dx, dy)) || 1, b = Math.min(1.7, Math.sqrt(Math.max(0, 17.6 - d * d / 4))), kx = hx + dx / 2 + b * dy / d * .8, ky = hy + dy / 2 - b * dx / d * .8, dim = far ? .74 : 1;
  const R = scale(RED[2], dim), D = scale(RED[1], dim), G = scale(GOLD[2], dim), W = far ? FUR[1] : FUR[3], V = far ? FUR[0] : FUR[1];
  const limb = (x0, y0, x1, y1, col) => { for (let i = 0; i <= 10; i++) { const x = lerp(x0, x1, i / 10), y = lerp(y0, y1, i / 10), c = col(i / 10); p.px(x, y, c[0]); p.px(x + 1, y, c[1]); if (!far) p.px(x - 1, y, c[0]); } };
  limb(hx, hy, kx, ky, () => [R, D]); limb(kx, ky, fx, fy - 1.4, (u) => (u < .35 ? [R, D] : u < .5 ? [G, G] : [W, V]));
  const y = fy - .6 - (toe > 0 ? .8 : 0); for (let i = -1; i <= 2; i++) p.px(fx + i, i > 1 ? y - (toe < 0 ? .9 : 0) : y, shoe);
}

/* the cloth over the two of them: from the rump to the neck along a bent back, down to a hem that comes after it */
function cloth(p, { rx, ry, nx, ny, sag, hem, long = 8 }) {
  const L = Math.hypot(nx - rx, ny - ry), steep = clamp((ry - ny) / L), N = Math.ceil(L * 2.4);
  for (let i = 0; i <= N; i++) {
    const u = i / N, m = 4 * u * (1 - u), x = lerp(rx, nx, u) - steep * m * 2.4, y = lerp(ry, ny, u) + sag * m + (u < .16 ? (1 - u / .16) ** 2 * 3 : 0), h = long * (1 + steep * .55 * u) * (u < .12 ? .8 + u * 1.6 : 1), w = u * L, band = (w + .5) % 7;
    for (let q = 0; q <= h + 1.6; q += .45) {
      const v = q / h, X = x + hem * v * v * 1.8 + steep * v * 3.2 * (1 - u * .4), Y = y + q * (1 - steep * .12), fold = Math.sin(u * 13 + v * 2 - hem * 1.5), lit = .9 - v * .9 + fold * .22 - (u < .1 ? .3 : 0);
      const wave = .8 * Math.sin(u * 15 + hem * 2.2);
      if (q > h + .7 + wave) break;
      let c;
      if (q > h - .9 + wave) c = FUR[(Math.floor(X * 1.01 + 80) % 3 ? 3 : 1)];
      else if (q > h - 1.9 + wave) c = GOLD[lit > .1 ? 2 : 1];
      else if (q < .9) c = FUR[(Math.floor(X + 80) % 3 ? 3 : 2)];
      else if (band < 1.2) c = FUR[lit > .3 ? 3 : lit > -.1 ? 2 : 1];
      else if (band < 2.1) c = GOLD[lit > .3 ? 2 : 1];
      else { const row = Math.floor(q), k = Math.floor(band - 2.1); c = (k + (row >> 1)) % 2 && row % 2 ? (lit > .45 ? GOLD[2] : RED[0]) : RED[lit > .7 ? 3 : lit > .12 ? 2 : 1]; }
      p.px(X, Y, c);
    }
  }
}
function tail(p, x, y, a) { for (let k = -1; k <= 1; k++) for (let d = 0; d < 6 - Math.abs(k); d += .5) { const g = -2.3 + a + k * .3 + d * .1 * (a + .4); p.px(x + Math.cos(g) * d, y + Math.sin(g) * d, d < 1.6 ? GOLD[2] : FUR[k > 0 ? 1 : d > 3.5 ? 2 : 3]); } }

/* the dancer who carries the head, when he looks out: the traveller without his hat, a red band round his hair */
const MAN = ['..kkkkk..', '.kkkkkkk.', '.sssssss.', '.kfffffk.', '.kfefefk.', '.kfffffk.', '..kkkkk..', '..sssss..', '.kkkkkkk.', '.kkkkkkk.', '..kkkkk..'];
const WHO = { day: { k: hex('#1d1b19'), f: hex('#fdfcf8'), e: hex('#1d1b19'), s: hex('#c4381b') }, dusk: { k: hex('#2a211c'), f: hex('#fbeedd'), e: hex('#2a211c'), s: hex('#c4381b') }, night: { k: hex('#3a4156'), f: hex('#d6ccbb'), e: hex('#131418'), s: hex('#e2604a') } };
function man(p, x, y, sg, { shut, wave }) {
  const P = WHO[sg]; MAN.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') p.px(x - 4 + i, y - 11 + j, P[ch === 'e' && shut ? 'f' : ch]); }));
  if (shut) for (const i of [3, 5]) p.px(x - 4 + i, y - 6.6, P.k);
  /* one arm up under the head, the other waving */
  for (let i = 0; i < 11; i++) p.px(x - 4 - (i < 3 ? i * .4 : 1), y - 2 - i, i > 9 ? P.f : P.k);
  if (wave === null) for (let i = 0; i < 11; i++) p.px(x + 4 + (i < 3 ? i * .4 : 1), y - 2 - i, i > 9 ? P.f : P.k);
  else { const w = -.85 + .55 * Math.sin(wave), at = (i, o) => [x + 4 + Math.cos(w) * i - Math.sin(w) * o, y - 2.5 + Math.sin(w) * i + Math.cos(w) * o]; for (let i = 0; i < 5; i++) for (const o of [0, 1]) p.px(...at(i, o), i > 3 ? P.f : P.k); p.px(...at(5, .5), P.k); }
}

/** the lion in a pose: hx, hy, ha the head and how it is held; rx, ry the rump, nx, ny the neck; feet: the front two, the
    back two, each x, y and its toe's lift; out: the dancer in front looks out, his feet at out.x, out.y */
function drawLion(p, sg, o) {
  const [f1, f2, b1, b2] = o.feet, hipY = o.hipY || 0;
  shoe = sg === 'night' ? hex('#6a5450') : INK;
  leg(p, o.nx - .5, o.ny + 8 + hipY, ...f2.slice(0, 2), true, f2[2]); leg(p, o.rx + (o.far ?? 5), o.ry + 7, ...b2.slice(0, 2), true, b2[2]);
  tail(p, o.rx + .5, o.ry + 2, o.tail);
  leg(p, o.rx + 2.5, o.ry + 7, ...b1.slice(0, 2), false, b1[2]);
  if (!o.out) { leg(p, o.nx - 2.5, o.ny + 8 + hipY, ...f1.slice(0, 2), false, f1[2]); cloth(p, o); } else { cloth(p, o); man(p, o.out.x, o.out.y, sg, o.out); leg(p, o.out.x - 1.6, -5.4, ...f1.slice(0, 2), false, 0); leg(p, o.out.x + 1.6, -5.4, ...f2.slice(0, 2), false, 0); }
  head(p, o.hx, o.hy, o.ha, o);
  if (sg !== 'night') rim(p.frame, FUR[2], FUR[1]);
}

const REST = { hx: 8, hy: -13, ha: 0, jaw: 0, blink: 0, ear: 0, look: 0, nx: 5, ny: -14, rx: -13, ry: -12, sag: 1.6, hem: 0, tail: 0, long: 7.4, feet: [[2, 0, 0], [7, -.5, 0], [-10, 0, 0], [-5.4, -.5, 0]] };
const BOX = { w: 44, h: 40, ox: -21, oy: -38 };
const film = (n, ms, pose, box = BOX) => ({ ...box, n, ms, draw: (p, i, sg) => drawLion(p, sg, { ...REST, ...pose(i / n, i) }) });
const bump = (t, a, b) => Math.sin(Math.PI * clamp((t - a) / (b - a)));

/** at rest: it breathes, looks round, blinks, twitches an ear and claps its mouth */
export const stand = film(24, 2600, (t) => {
  const w = Math.sin(t * TAU), nod = bump(t, .5, .8);
  return { hy: -13 + .7 * w - 1.4 * nod, hx: 8 - 1.2 * bump(t, .1, .42), ha: -.14 * bump(t, .1, .42) + .12 * nod * Math.sin(t * TAU * 5), jaw: Math.max(bump(t, .54, .62), bump(t, .66, .76)), blink: bump(t, .24, .32) + bump(t, .9, .97), ear: t > .3 && t < .42 && Math.floor(t * 24) % 2 ? 1 : 0, look: t > .12 && t < .4 ? -1 : 0, ny: -14 + .5 * w, hem: .8 * Math.sin(t * TAU - 1), tail: .5 * Math.sin(t * TAU * 2), ry: -12 + .4 * Math.sin(t * TAU - 1) };
});
/** at a trot, the one behind half a beat after the one in front */
export const walk = film(8, 600, (t) => {
  const foot = (x, a, far) => { const q = (t + a) % 1, S = 6.4; if (q < .55) return [x + S * (.5 - q / .55), far ? -.5 : 0, 0]; const k = (q - .55) / .45; return [x + S * (k * k * (3 - 2 * k) - .5), (far ? -.5 : 0) - 2.8 * Math.sin(Math.PI * k), k < .5 ? 1 : -1]; }, up = Math.abs(Math.sin(t * TAU)), low = Math.abs(Math.sin(t * TAU - .8));
  return { hy: -13 - 1.8 * up, ny: -14 - 1.4 * up, ry: -12 - 1.3 * low, ha: .09 * Math.sin(t * TAU * 2), jaw: up > .7 ? .4 : 0, hem: -.8 + .7 * Math.sin(t * TAU * 2), tail: .5 * Math.sin(t * TAU * 2 + 1), look: 0, feet: [foot(2, 0), foot(6.4, .5, 1), foot(-10, .14), foot(-5.6, .64, 1)] };
});
/** a leap: it sinks on its legs, springs, is long in the air with its mouth wide, reaches down, sinks as it lands */
export const leap = film(18, 1150, (t) => {
  const S = (a, b) => smooth(a, b, t), low = S(0, .12) * (1 - S(.15, .22)) + S(.78, .84) * (1 - S(.88, 1)), rise = S(.15, .24) * (1 - S(.42, .6)), fall = S(.5, .72) * (1 - S(.78, .86)), air = S(.17, .26) * (1 - S(.72, .8));
  const mid = air * (1 - rise) * (1 - fall), foot = (x, y, back, far) => [x + (back ? (far ? -8.4 : -5.4) * rise + 3.4 * fall + 2 * mid : 4.6 * rise + 2.4 * fall - mid), y - (back ? (far ? 2.6 : 1.4) * rise + 2 * fall + 3.4 * mid : 4.6 * rise + .4 * fall + 4 * mid) - (far ? .5 : 0), air > .3 ? (rise > fall ? -1 : 1) : 0];
  return { hx: 8 + 1.6 * rise, hy: -13 + 3.6 * low - 3 * rise + 1.6 * fall, ha: -.34 * rise + .26 * fall + .1 * low, jaw: Math.max(air, bump(t, .86, .98) * .8), blink: low > .5 && t < .3 ? 1 : 0, nx: 5 + .6 * rise, ny: -14 + 3.2 * low - 2.4 * rise + 1.4 * fall, ry: -12 + 2.8 * low + 1.4 * rise - 1.8 * fall, sag: 1.6 - 2.2 * air, hem: -1.6 * rise + 1.2 * fall + .5 * low, long: 7.4 - .8 * air, tail: -.7 * rise + .8 * fall, far: 5 - 4.4 * rise, feet: [foot(2, 0, 0), foot(7, 0, 0, 1), foot(-10, 0, 1), foot(-5.4, 0, 1, 1)] };
});
/** up on its hind legs: the one in front springs on to the other's thighs; it stands tall, paws, shakes, comes down */
export const rear = film(40, 3400, (t) => {
  const S = (a, b) => smooth(a, b, t), low = S(0, .08) * (1 - S(.1, .16)) + S(.86, .9) * (1 - S(.93, 1)), k = S(.1, .22) * (1 - S(.78, .88)), live = S(.24, .3) * (1 - S(.72, .78)), sh = Math.sin(t * 62) * live, paw = (a) => Math.sin(t * 34 + a) * live;
  return { rx: lerp(-13, -11, k), ry: -12 + 2.6 * low + .6 * k, nx: lerp(5, 1, k), ny: -14 + 3 * low - 11 * k, hx: lerp(8, 5, k) + .9 * sh, hy: -13 + 3.4 * low - 11.5 * k - .6 * Math.abs(sh), ha: -.12 * k + .16 * sh, jaw: clamp(k * .3 + Math.max(0, Math.sin(t * 46)) * live), ear: live > .5 && sh > .4 ? 1 : 0, blink: low > .5 ? 1 : 0, sag: 1.6 - 1.6 * k, long: 7.4 + .8 * k, hem: .8 * Math.sin(t * 20) * k, tail: .7 * Math.sin(t * 30) * k, hipY: 1.5 * k,
    feet: [[lerp(2, 1.5, k) + 4.5 * live * Math.max(0, paw(0)), lerp(0, -9, k) - 3.5 * live * Math.max(0, paw(0)), 0], [lerp(7, 5, k) + 3 * live * Math.max(0, paw(3)), lerp(-.5, -8.4, k) - 3.5 * live * Math.max(0, paw(3)), 0], [lerp(-10, -11.5, k), 0, 0], [lerp(-5.4, -3.6, k), -.4, 0]] };
});
/** the dancer in front lifts the head up off his own, looks out, blinks, waves, and puts it on again */
export const peek = film(36, 3600, (t) => {
  const S = (a, b) => smooth(a, b, t), k = S(.08, .2) * (1 - S(.84, .95)), on = k > .22;
  return { hx: 8 - 2.5 * k, hy: -13 - 11.4 * k + .5 * Math.sin(t * 30) * k, ha: -.24 * k, jaw: .34 * k, nx: 5 - 3.4 * k, ny: -14 - 3.6 * k, sag: 1.6 + .6 * k, tail: .5 * Math.sin(t * 24) * k, hem: .5 * Math.sin(t * 9), feet: [[2 + 2.4 * k, 0, 0], [7 + .6 * k, 0, 0], [-10, 0, 0], [-5.4, -.5, 0]], out: on ? { x: 7, y: -4, shut: bump(t, .34, .38) > 0 || bump(t, .7, .74) > 0, wave: t > .3 && t < .78 ? t * 60 : null } : null };
});
/** a greeting: down on its front legs, its head low, three times shaken, its mouth clapping */
export const bow = film(28, 2300, (t) => {
  const S = (a, b) => smooth(a, b, t), k = S(.04, .2) * (1 - S(.78, .94)), sh = Math.sin(t * 40) * S(.2, .26) * (1 - S(.7, .78));
  return { hx: 8 + 2.4 * k + .7 * sh, hy: -13 + 5 * k, ha: .2 * k + .13 * sh, ny: -14 + 4.6 * k, nx: 5 + .6 * k, ry: -12 - 1.2 * k, sag: 1.6 - .6 * k, jaw: clamp(Math.max(0, Math.sin(t * 34)) * k), blink: bump(t, .1, .2) > .4 ? 1 : 0, ear: sh > .5 ? 1 : 0, tail: 1 * Math.sin(t * 34) * k, hem: .6 * sh, feet: [[2 + 3 * k, 0, 0], [7 + 3 * k, -.5, 0], [-10, 0, 0], [-5.4, -.5, 0]] };
});
