// What moves over a dressed page (when.js): snow, petals, paper lanterns let go into the night, the sleigh and the gift
// it drops, small bursts of fire. All of it is painted on one canvas a layer, a cell of the drawing a pixel of the
// canvas, and every layer of the page keeps one beat: thirty pictures a second while something runs or flies, fifteen
// while things only drift, none between two of them, so the page and the graphics chip have the rest of the time. (Each thing
// carried by an animation of its own, as it was before, asked four times as much of a page at rest.)
//   sky(host, how)   the layer they live in, as large as its host (a box of its own: it takes no pointer, and what
//                    leaves it is cut). how.px(): a device pixel in its px; how.cell(): a drawing's cell in its px
//   S.add(draw, how) draw(c, t, day): t the beat's time in ms, day the clock's in s; false when it is over. how.over:
//                    before the others; how.fast: it wants thirty pictures a second; how.end(): it was cut short
import { SNOW, TEAM, cells, cut, empty, rng, still } from './art.js';
import { strip } from './film.js';

/* ---------- the beat ---------- */
const layers = new Set();
let due = 0, cost = 0;
function beat() {
  due = 0;
  const t = performance.now(), day = Date.now() / 1000;
  let fast = false, any = false;
  for (const S of layers) { if (!S.el.isConnected) { layers.delete(S); continue; } const r = S.paint(t, day); any = any || r > 0; fast = fast || r > 1; }
  const work = performance.now() - t; cost += (work - cost) * .08;
  if (!any || still()) return;
  /* (a screen that cannot keep up with it gets fewer) */
  const hz = cost > 8 ? 8 : cost > 4 ? 15 : fast ? 30 : 15;
  due = setTimeout(() => { due = requestAnimationFrame(beat); }, Math.max(0, 1000 / hz - 9 - work));
}
const wake = () => { if (!due) due = requestAnimationFrame(beat); };

export function sky(host, { px, cell, before = null, css = '' }) {
  const el = document.createElement('div'), cv = document.createElement('canvas'), acts = document.createElement('div'), c = cv.getContext('2d');
  el.className = 'hol'; el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `position:absolute;inset:0;overflow:hidden;pointer-events:none;contain:strict;${css}`;
  cv.style.cssText = 'position:absolute;left:0;top:0;image-rendering:pixelated;will-change:transform';
  acts.style.cssText = 'position:absolute;inset:0';
  el.append(cv, acts); host.insertBefore(el, before);
  const S = { el, acts, W: 0, H: 0, u: 2, d: 1, oy: 0 };
  let under = [], over = [], drawn = false;

  /** its size in cells, read again; true when it has changed */
  S.fit = () => {
    const w = el.offsetWidth, h = el.offsetHeight, u = cell(), d = px(), W = Math.ceil(w / u), H = Math.ceil(h / u), same = W === S.W && H === S.H && u === S.u;
    Object.assign(S, { W, H, u, d });
    if (!same) { cv.width = W; cv.height = H; cv.style.width = W * u + 'px'; cv.style.height = H * u + 'px'; S.rest(); wake(); }
    return !same;
  };
  S.paint = (t, day) => {
    const n = under.length + over.length;
    if ((!n && !drawn) || !S.W || !S.H) return 0;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S.W, S.H); c.setTransform(1, 0, 0, 1, 0, -S.oy); c.imageSmoothingEnabled = false;
    let fast = false;
    const go = (q) => { if (q.off) return; if (q.draw(c, t, day) === false) q.off = true; c.globalAlpha = 1; if (!q.off && q.fast) fast = true; }, on = (q) => !q.off;
    /* (what one of them adds while it is drawn, a gift from the sleigh, is kept: the lists are read again) */
    [...under].forEach(go); [...over].forEach(go); under = under.filter(on); over = over.filter(on); drawn = n > 0;
    return n ? (fast ? 2 : 1) : 0;
  };
  S.add = (draw, { over: top = false, fast = false, end = () => {} } = {}) => { const q = { draw, fast, end, off: false }; (top ? over : under).push(q); layers.add(S); wake(); return q; };
  /** a place in the window's px, in the layer's cells */
  S.from = (x, y) => { const r = el.getBoundingClientRect(), k = el.offsetWidth / (r.width || 1) / S.u; return [(x - r.left) * k, (y - r.top) * k + S.oy]; };
  /** nothing that is always there: before the light's new colours */
  S.clear = () => { under = []; wake(); };
  /** nobody on the way any more */
  S.rest = () => { const cutShort = over.filter((q) => !q.off); over = []; cutShort.forEach((q) => { q.off = true; q.end(); }); empty(acts); wake(); };

  /** one step of a film's strip (film.js) with its origin at x, y; flip: looking the other way */
  S.put = (T, i, x, y, flip = false) => {
    const X = Math.round(x), Y = Math.round(y) + T.oy;
    if (flip) { c.save(); c.translate(X, 0); c.scale(-1, 1); c.drawImage(T.cv, i * T.w, 0, T.w, T.h, T.ox, Y, T.w, T.h); c.restore(); }
    else c.drawImage(T.cv, i * T.w, 0, T.w, T.h, X + T.ox, Y, T.w, T.h);
  };
  /** which step of it is on at t; from: where in its round it began */
  S.step = (T, t, from = 0) => (still() ? 0 : Math.floor((t / T.ms + from) % 1 * T.n));
  /** a film playing at x, y for as long as the layer is not cleared */
  S.play = (T, { x = 0, y = 0, flip = false, from = 0 } = {}) => S.add((_, t) => { S.put(T, S.step(T, t, from), x, y, flip); });

  /* ---------- snow in three depths, each flake with a sway of its own; the nearest are crystals that turn. The clock is
     the day's, not the page's, so from one page to the next it falls on where it was. thin(f, near): how many of them are
     kept at f of the width; they keep to their place then, no wind ---------- */
  S.snow = (sg, thin) => {
    const P = SNOW[sg], area = S.W * S.H, F = [], few = S.W < 420;
    const flake = document.createElement('canvas'), q = flake.getContext('2d'); flake.width = 6; flake.height = 3;
    cells(q, [[1, 0], [0, 1, 3, 1], [1, 2]], P.near); cells(q, [[3, 0, 2, 1], [3, 1, 2, 1]], P.near);
    [[3200, 8, 28, 170], [5600, 14, 16, 100], [30000, 19, few ? 3 : 5, 16]].forEach(([share, v, lo, hi], k) => {
      const R = rng(1224 + k), n = Math.round(Math.max(lo, Math.min(hi, area / share)));
      for (let i = 0; i < n; i++) { const o = { k, x: R() * S.W, y: R() * (S.H + 14), v: v * (.8 + R() * .5), a: 2 + R() * (k ? 6 : 3), w: .35 + R() * .7, p: R() * 6.3, s: R(), wind: (k * .8 + R()) * (thin ? 0 : 1) }, keep = R(); if (!thin || keep <= thin(o.x / S.W, k > 0)) F.push(o); }
    });
    let ice = null;
    strip('noel.crystal', sg, 0).then((T) => { ice = T; }, () => {});
    return S.add((c2, t, day) => {
      const T = still() ? 0 : day;
      for (const o of F) {
        const y = (o.y + o.v * T) % (S.H + 14) - 7, x = Math.round(((o.x + o.wind * T + o.a * Math.sin(T * o.w + o.p)) % (S.W + 10) + S.W + 10) % (S.W + 10) - 5), Y = Math.round(y);
        if (!o.k) { c2.fillStyle = P.far; c2.fillRect(x, Y, 1, 1); }
        else if (o.k === 1) { if (o.s < .45) c2.drawImage(flake, 0, 0, 3, 3, x, Y, 3, 3); else c2.drawImage(flake, 3, 0, 2, 2, x, Y, 2, 2); }
        else if (ice) S.put(ice, Math.floor((T / 5 * (.7 + o.s * .6) + o.p) % 1 * ice.n), x, Y, o.s > .5);
      }
    });
  };

  /* ---------- stars: most of them still, some that come and go ---------- */
  S.stars = (share = 2600, foot = 1, where = null) => {
    const n = Math.min(150, Math.round(S.W * S.H / share)), R = rng(2412), sheets = [0, 1, 2].map((k) => {
      const s = document.createElement('canvas'); s.width = S.W; s.height = Math.round(S.H * foot);
      const q = s.getContext('2d');
      for (let i = 0; i < n / (k ? 5 : 1.6); i++) { const x = Math.floor(R() * S.W), y = Math.floor(R() ** 1.4 * s.height), big = k && R() < .45; if (where && !where(x)) continue; if (big) cells(q, [[x, y - 1, 1, 3], [x - 1, y, 3, 1]], '#6f7480'); cells(q, [[x, y]], k ? '#f3ecd6' : ['#4a4e59', '#666b78', '#8a8f9c'][i % 3]); }
      return s;
    });
    return S.add((c2, t) => sheets.forEach((s, k) => { c2.globalAlpha = k && !still() ? .58 + .42 * Math.sin(t / (600 + k * 290) + k * 2) : 1; c2.drawImage(s, 0, 0); }) || true);
  };

  /* ---------- small things on their own ways, for as long as the page is open: petals down, lanterns up. way(i, R)
     gives each its drawing (cv, or T a film's strip), its path (f: 0 to 1, in cells) and its seconds ---------- */
  S.drift = (n, seed, way) => {
    const R = rng(seed), L = Array.from({ length: Math.round(n) }, (_, i) => ({ gone: .08, show: 1, ...way(i, R), first: R() }));
    return S.add((c2, t) => {
      L.forEach((q, i) => {
        const f = still() ? .12 + .76 * ((i + .5) / n) : (t / 1000 / q.s + q.first) % 1, [x, y] = q.at(f), a = Math.min(1, f / q.gone, (1 - f) / q.gone);
        c2.globalAlpha = q.show * Math.ceil(a * 5) / 5;
        if (q.T) S.put(q.T, S.step(q.T, t, q.first), x, y); else c2.drawImage(q.cv, Math.round(x), Math.round(y));
      });
    });
  };

  /* ---------- the sleigh along at(f), its drawing's upper left; each drop: { f, to: [x, y], land, open } a gift let go
     when it is f of the way along, that comes down by parachute to a place: land(k) once it stands there; pressed on
     its way (where its layer lies over the page), open(k, button) (k: which paper it has). over(cut): it is gone (cut:
     its layer was cleared under it). Behind it hangs the gold dust off its runners, a grain every so many cells of the
     way, each twinkling and sinking for a second or two where it was left, so the trail keeps the line the sleigh flew ---------- */
  S.fly = (sg, at, ms, drops = [], over = () => {}) => {
    const back = TEAM.back, R = rng(2512), grains = [], every = S.W < 420 ? 1.6 : 1.1; let t0 = 0, left = [...drops].sort((a, b) => a.f - b.f), dust = null, was = null, out = false;
    const gone = (cut = false) => { if (!out) { out = true; over(cut); } };
    const strew = (t, x, y) => {
      if (was) for (let d = was[0]; d < x; d += every) { const q = R(), s = R() + R() + R() - 1.5; grains.push({ t, x: d + back + 2 + R() * 5, y: was[1] + (y - was[1]) * (d - was[0]) / (x - was[0]) + 22.5 + s * 1.7, s, k: q < .62 ? 0 : q < .92 ? 1 : 2, life: 700 + 1500 * R() ** 1.4 }); }
      was = [x, y];
      for (let i = grains.length - 1; i >= 0; i--) { const g = grains[i], a = (t - g.t) / g.life; if (a >= 1) { grains.splice(i, 1); continue; } S.put(dust[g.k], Math.floor(a * dust[g.k].n), g.x + 5 * a * (2 - a), g.y + g.s * 5 * a + 5 * a * a); }
    };
    strip('noel.team', sg).then((T) => { if (still()) { over(); return; } [0, 1, 2].forEach((k) => strip('noel.falling', sg, k)); Promise.all([0, 1, 2].map((k) => strip('noel.dust', sg, k))).then((v) => { dust = v; }, () => {}); S.add((_, t) => {
      if (!t0) t0 = t;
      const f = (t - t0) / ms, [x, y] = at(Math.min(1, f));
      if (dust) strew(t, x, y);
      if (f >= 1) { gone(); return grains.length > 0; }   /* (the last of its dust goes out behind it) */
      S.put(T, S.step(T, t), x, y);
      while (left.length && left[0].f <= f) S.gift(sg, x + back + 4, y + 10, left.shift());
    }, { over: true, fast: true, end: () => gone(true) }); }, () => over());
  };
  S.gift = (sg, x0, y0, { to, land, open, speed = 34, glide = .35 }) => {
    const k = Math.floor(Math.random() * 3), [tx, ty] = to, fall = Math.max(1, ty - 9 - y0), s = fall / speed + .5, free = .5 / s, ease = (v) => 1 - (1 - v) ** 3;
    /* (half a second it only falls; then the parachute opens, and it comes down swaying) */
    const at = (f) => { const a = Math.max(0, (f - free) / (1 - free)); return [x0 + (tx - x0) * ease(Math.min(1, f / glide)) + 5 * Math.sin(a * s * 1.5) * (1 - a), y0 + 9 + (f < free ? 12 * (f / free) ** 2 : 12 + (fall - 12) * a)]; };
    /* (a button for the pointer alone: it is on its way, and once down it is one for the keys too: surprise.js) */
    const b = document.createElement('button'); let moved = 0, t0 = 0, T = null;
    b.type = 'button'; b.tabIndex = -1; b.style.cssText = `position:absolute;left:${-14 * S.u}px;top:${-30 * S.u}px;width:${28 * S.u}px;height:${32 * S.u}px;margin:0;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;will-change:transform;-webkit-tap-highlight-color:transparent`;
    strip('noel.falling', sg, k).then((v) => { T = v; });
    const q = S.add((_, t) => {
      if (!t0) t0 = t;
      const f = Math.min(1, (t - t0) / 1000 / s), [x, y] = at(f);
      if (f >= 1) { cut(b); if (land) land(k); return false; }
      if (T) S.put(T, S.step(T, t), x, y);
      if (open && t - moved > 90) { moved = t; b.style.transform = `translate(${Math.round(x * S.u)}px, ${Math.round((y - S.oy) * S.u)}px)`; }
    }, { over: true, fast: true });
    if (open) { b.addEventListener('click', (v) => { v.stopPropagation(); const r = b.getBoundingClientRect(); q.off = true; cut(b); open(k, { getBoundingClientRect: () => ({ left: r.left + 10 * S.u, width: 8 * S.u, bottom: r.top + 30 * S.u }) }); }); acts.append(b); }
    return q;
  };

  /* ---------- a small burst of fireworks at x, y ---------- */
  S.pop = (x, y, r, col, wait = 0) => {
    strip('fire.burst', sgOf(), r, col).then((T) => { let t0 = 0; const from = performance.now() + wait; S.add((_, t) => { if (t < from) return true; if (!t0) t0 = t; const f = (t - t0) / T.ms; if (f >= 1) return false; S.put(T, Math.floor(f * T.n), x, y); return true; }, { over: true, fast: true }); }, () => {});
  };
  const sgOf = () => document.documentElement.getAttribute('data-stage') || 'day';
  return S;
}

/** again and again while the page is looked at: first ms in, or as soon as it is seen (a tab opened behind another, a
    page the browser has fetched ahead), then every ms after; nothing under reduced motion */
export function nowAndThen(first, every, show) {
  const go = () => { if (!document.hidden && !still()) show(); }, start = () => { go(); setInterval(go, every); };
  setTimeout(() => { if (document.hidden) document.addEventListener('visibilitychange', start, { once: true }); else start(); }, first);
}
