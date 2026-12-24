// A long string of firecrackers laid out on the ground, and how it goes off: pure drawing (the pixel engine, pixelfx/),
// put on the page by crackers.js. It lies as such a string does when it is let down from the hand: in slack bends along
// one line, its crackers splayed two by two from the plaited fuse, none quite like the next. A cracker is as long as the
// traveller's hand and arm: three cells.
//   lay(w, deep, seed)   the string over w cells of ground, deep cells from its far edge to its near one
//   drawString(p, L, sg, { gone, hop })   as it lies, less what has gone off
//   burn(L, sg, big)     the show: { update(dt), draw(p), t, done, paid }
import { Lights, P, Particles, Rng, TAU, clamp, hex, lerp, mix, noise, scale, sparkle } from './pixelfx/index.js';

const ramp = (s) => s.split(' ').map((v) => hex('#' + v));
const RED = ramp('6e1518 9c211d c9322a e8573f ff9a78'), CAP = ramp('9a5f1a d99a34 f6cf74'), FUSE = ramp('8a5a22 c08a36 e8bd62'), PAPER = ramp('8f1e1c b92a23 d23a2d e8573f f4836a e9b444');
const HOT = ['#ffffff', '#fff3a6', '#ffc23d', '#f2561d'], FLAT = .52;   /* (the ground is seen from above a little: a cell away is about half a cell up) */

export function lay(w, deep = 24, seed = 5) {
  const R = new Rng(seed), way = [], zmax = Math.max(1.5, deep / FLAT / 2 - 3), free = clamp(deep / 16, .3, 1);
  /* its way over the ground, half a cell at a time: slack bends, each of its own length, that come back before the edge */
  let x = 0, z = zmax * .1, a = .5;
  for (let s = 0; x < w - 6 && way.length < 2400; s += .5) {
    const bend = Math.sin(s / (9 + 3 * noise(s / 40, seed)) + seed) * 1.15 + .55 * noise(s / 6, seed + 7);
    a = lerp(a, (bend - .9 * (z / zmax) ** 3) * free, .09);
    x += Math.cos(a) * .5; z = clamp(z + Math.sin(a) * .5, -zmax, zmax); way.push([x, z, a]);
  }
  const list = [], put = (i, side, long, thick, big) => {
    const [x, z, a] = way[i], g = a + side * R.range(.85, 1.25), l = long * R.range(.88, 1.12), x0 = x + Math.cos(g) * .3, z0 = z + Math.sin(g) * .3, z1 = z0 + Math.sin(g) * l;
    list.push({ s: i, x0, y0: z0 * FLAT, x1: x0 + Math.cos(g) * l, y1: z1 * FLAT, w: thick, t: R.range(-.18, .18), z: (z0 + z1) / 2, big });
  };
  const fat = Math.min(4, Math.floor(way.length / 40)), end = way.length - fat * 5;
  for (let i = 0; i < end; i += 4 + (R.chance(.4) ? 1 : 0)) for (const side of [-1, 1]) put(i, side, 3.3, .72, false);
  for (let i = end; i < way.length; i += 5) for (const side of [-1, 1]) put(i, side, 4.4, 1.05, true);   /* (the last are the fat ones) */
  list.sort((a, b) => a.z - b.z);
  const tail = Array.from({ length: 16 }, (_, i) => [-i * .5, (way[0][1] + Math.sin(i / 4) * 1.6 - i * .04) * FLAT]);
  return { w, deep, way, list, tail, end: way.length };
}

function cracker(p, q, dy, dim = 1) {
  const x0 = q.x0, y0 = q.y0 - dy, x1 = q.x1, y1 = q.y1 - dy, L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, w = q.w;
  p.shade(Math.min(x0, x1) - w - 1, Math.min(y0, y1) - w - 1, Math.max(x0, x1) + w + 1, Math.max(y0, y1) + w + 1, (x, y) => {
    const u = (x - x0) * ux + (y - y0) * uy, v = -(x - x0) * uy + (y - y0) * ux;
    if (u < -.3 || u > L + .3 || Math.abs(v) > w) return 0;
    const lit = (-(x - x0 - u * ux) * .5 - (y - y0 - u * uy) * .85) / w, c = u > L - .9 && (q.big || q.t > .09) ? CAP[lit > .1 ? 2 : 1] : RED[lit < -.36 ? 0 : clamp(Math.round(2.15 + lit * 1.9 + q.t * 2.6), 1, 4)];
    return dim < 1 ? scale(c, dim) : c;
  });
}
export function drawString(p, L, sg, { gone = 0, hop = null, fuse = 0 } = {}) {
  const dark = sg === 'night' ? hex('#000000') : hex('#3b2a22'), k = sg === 'night' ? .5 : .2;
  for (const q of L.list) if (q.s >= gone) for (let i = 0; i <= 4; i++) p.blend(lerp(q.x0, q.x1, i / 4) + 1, Math.max(q.y0, q.y1) * .5 + lerp(q.y0, q.y1, i / 4) * .5 + .9 + q.w * .5, dark, k * .5);
  if (gone <= 0) for (let i = Math.floor(fuse * L.tail.length); i < L.tail.length; i++) { const [x, y] = L.tail[L.tail.length - 1 - i]; p.px(x, y, FUSE[i % 3 ? 1 : 0]); }
  for (const q of L.list) if (q.s >= gone) {
    const h = hop ? hop(q) : 0; cracker(p, q, h);
    /* the plait it hangs from, over the far crackers and under the near ones */
    if (q.y1 <= q.y0 && !(q.s >> 1 & 1)) { const w = L.way[q.s]; p.px(w[0], w[1] * FLAT - h, FUSE[1]); }
  }
}

/* red paper: thrown out hard, stopped by the air, then it rocks down, turning, and lies where it falls */
class Paper {
  constructor(R, floor) { this.R = R; this.floor = floor; this.list = []; this.lying = []; }
  throw(x, y, n, v, up = 1) { const R = this.R; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + R.gauss() * .75, s = v * R.range(.35, 1.1); this.list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * up, c: R.next() < .08 ? PAPER[5] : PAPER[R.int(0, 4)], w: R.range(1, 2.4), f: R.range(0, TAU), fs: R.range(6, 14), ph: R.range(0, TAU), am: R.range(5, 16), fall: R.range(13, 26), to: this.floor(x) + R.range(-2.5, 4) }); } }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const q = this.list[i], slow = Math.hypot(q.vx, q.vy) < 30;
      q.vx -= q.vx * 4.2 * dt; q.vy -= q.vy * 4.2 * dt; q.f += q.fs * dt; q.ph += 3.1 * dt;
      q.x += (q.vx + (slow ? Math.cos(q.ph) * q.am : 0)) * dt; q.y += (q.vy + q.fall * (slow ? .55 + .75 * Math.abs(Math.cos(q.ph)) : .6)) * dt;
      if (q.y >= q.to && q.vy > -8) { q.y = q.to; this.list.splice(i, 1); this.lying.push(q); }
    }
  }
  drawLying(p) { for (const q of this.lying) { p.px(q.x, q.y, q.c); if (q.w > 1.6) p.px(q.x + 1, q.y, scale(q.c, .86)); } }
  draw(p) { for (const q of this.list) { const f = Math.cos(q.f), c = f > 0 ? q.c : scale(q.c, .72), wide = Math.abs(f) * q.w; p.px(q.x, q.y, c); if (wide > 1) p.px(q.x + 1, q.y, c); if (wide < .8 && q.w > 1.5) p.px(q.x, q.y + 1, c); } }
}

export function burn(L, sg, seed = 1) {
  const R = new Rng(seed), night = sg !== 'day', floor = (x) => { const i = clamp(Math.round(x / L.w * L.end), 0, L.end - 1); return L.way[i][1] * FLAT + 1; };
  const ps = new Particles({ rng: R, ground: () => L.deep * .25 + 1, sparks: HOT }), lights = new Lights(), paper = new Paper(R, floor), pops = [], flung = [];
  const smoke = hex(night ? '#6d6a72' : '#aaa39d'), FUSE_T = .75, order = [...L.list].sort((a, b) => a.s - b.s), pace = L.end / clamp(L.end / 110, 1.6, 3.9);
  const haze = [], puff = (x, y, vx, vy, life, r) => haze.push({ x, y, vx, vy, life, max: life, r, p: R.range(0, TAU) });
  let t = 0, at = 0, next = 0, last = 0;
  const pop = (x, y, big, air) => {
    pops.push({ x, y, t0: t, life: big ? .13 : R.range(.05, .09), r: big ? R.range(4.5, 6.5) : R.range(1.5, 3), a: R.range(0, .8) });
    lights.add(x, y - 1, big ? 30 : air ? 17 : 13, hex('#ffb24a'), (night ? .5 : .22) * (big ? 1.4 : 1), big ? .3 : .12);
    for (let i = big ? 10 : R.int(0, 2); i > 0; i--) { const a = -Math.PI / 2 + R.range(-1.5, 1.5) * (air ? 2 : 1), v = R.range(40, big ? 180 : 115); ps.spawn(P.SPARK, x, y - 1, Math.cos(a) * v, Math.sin(a) * v, R.range(.12, .34)); }
    paper.throw(x, y - 1, big ? 16 : air ? 4 : R.int(1, 3), big ? 120 : air ? 50 : 80);
    for (let i = big ? 3 : R.chance(.32) ? 1 : 0; i > 0; i--) puff(x + R.range(-2, 2), y - 1, R.range(-8, 11), R.range(-24, -8), R.range(1, big ? 2.4 : 1.8), R.range(1.6, big ? 4 : 2.9));
  };
  const S = { get t() { return t; }, get done() { return t > last + 3 && next >= order.length && !paper.list.length && !ps.count && !haze.length; }, get paid() { return at > L.end * .5 || t > 2.5; }, lying: paper.lying,
    update(dt) {
      t += dt;
      if (t < FUSE_T) { const [x, y] = L.tail[clamp(Math.round((1 - t / FUSE_T) * (L.tail.length - 1)), 0, L.tail.length - 1)]; if (R.chance(70 * dt)) { const a = R.range(-2.9, -.3), v = R.range(25, 80); ps.spawn(P.SPARK, x, y - 1, Math.cos(a) * v, Math.sin(a) * v, R.range(.1, .3)); } if (R.chance(12 * dt)) puff(x, y - 2, R.range(-3, 6), -12, .9, 1.4); }
      else if (next < order.length) {
        /* (it runs, holds back, runs on: no two seconds of it are alike) */
        at += pace * (.72 + .5 * at / L.end + .75 * noise(t * 5.5, seed + 3)) * dt;
        while (next < order.length && order[next].s <= at) {
          const q = order[next++], x = (q.x0 + q.x1) / 2, y = (q.y0 + q.y1) / 2;
          if (!q.big && R.chance(.13)) flung.push({ q, x, y, vx: R.range(-34, 46), vy: R.range(-115, -60), a: 0, va: R.range(-22, 22), at: t + R.range(.22, .5) });
          else pop(x, y, q.big);
          last = t;
        }
      }
      for (let i = flung.length - 1; i >= 0; i--) { const f = flung[i]; f.vy += 330 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; if (t > f.at || f.y > 5) { pop(f.x, Math.min(3, f.y), false, true); flung.splice(i, 1); last = t; } }
      for (let i = pops.length - 1; i >= 0; i--) if (t > pops[i].t0 + pops[i].life) pops.splice(i, 1);
      /* (smoke: thrown up, slowed by the air, then it rises and leans with the wind, thinning) */
      for (let i = haze.length - 1; i >= 0; i--) { const q = haze[i]; if ((q.life -= dt) <= 0) { haze.splice(i, 1); continue; } q.vx += (6 - q.vx) * 1.6 * dt + Math.sin(t * 1.7 + q.p) * 9 * dt; q.vy += (-7 - q.vy) * 1.8 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
      paper.update(dt); ps.update(dt); lights.update(dt);
    },
    draw(p) {
      paper.drawLying(p);
      const k = Math.floor(t * 22), live = t >= FUSE_T && next < order.length;
      const head = L.way[clamp(Math.floor(at), 0, L.end - 1)];
      for (const q of haze) {
        const age = 1 - q.life / q.max, r = q.r * (.8 + age * 1.9), a = Math.min(1, age * 9) * (1 - age) ** 1.2 * (night ? .34 : .4), warm = live && night ? clamp(1 - Math.hypot(q.x - head[0], q.y) / 34) * .5 : 0, c = mix(smoke, hex('#ffb060'), warm);
        for (const [dx, dy, k] of [[0, 0, 1], [-.55, .25, .7], [.6, .2, .66], [.1, -.5, .6]]) p.disc(q.x + dx * r + Math.sin(q.p) * .6, q.y + dy * r, r * k, k === .6 ? mix(c, hex('#ffffff'), .3) : c, (d) => a * .62 * (1 - d * d * .8));
      }
      drawString(p, L, sg, { gone: at, fuse: clamp(t / FUSE_T), hop: live ? (q) => { const d = (q.s - at) / 2; return d < 13 ? Math.max(0, noise(k * 1.7 + q.s * .11, 9) + .35) * 2.8 * (1 - d / 13) : 0; } : null });
      if (t < FUSE_T) { const [x, y] = L.tail[clamp(Math.round((1 - t / FUSE_T) * (L.tail.length - 1)), 0, L.tail.length - 1)]; sparkle(p, x, y, 1 + (k % 2), hex(HOT[1]), hex(HOT[2]), night ? .5 : .2); }
      for (const f of flung) cracker(p, { ...f.q, x0: f.x - Math.cos(f.a) * 1.4, y0: f.y - Math.sin(f.a) * 1.4, x1: f.x + Math.cos(f.a) * 1.4, y1: f.y + Math.sin(f.a) * 1.4 }, 0);
      paper.draw(p);
      for (const q of pops) { const e = 1 - (t - q.t0) / q.life, r = q.r * (.55 + .45 * e); star(p, q.x, q.y - 1, r, q.a); }
      ps.draw(p, 'front'); lights.draw(p);
    } };
  return S;
}
/* a cracker's flash: a ragged star, white at heart */
function star(p, x, y, r, a) {
  const n = 7;
  p.shade(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (X, Y) => { const dx = X - x, dy = Y - y, d = Math.hypot(dx, dy), g = Math.atan2(dy, dx) + a, e = r * (.42 + .58 * Math.abs(Math.cos(g * n / 2)) ** 3 * (.7 + .3 * Math.sin(g * 3 + a * 9))); if (d > e) return 0; return d < e * .45 ? hex(HOT[0]) : d < e * .72 ? hex(HOT[1]) : hex(HOT[2]); });
}
