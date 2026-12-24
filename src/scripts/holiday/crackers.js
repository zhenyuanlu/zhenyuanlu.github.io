// The Spring Festival's firecrackers, as they are let off in the street: one long string of them laid out along the
// ground (string.js). A button: pressed, the spark runs up the fuse and the fire goes along the string, cracker by
// cracker, with flashes, smoke and red paper that rocks down and stays lying there; some are thrown off and burst in
// the air. Before the fire is at its end the good wishes come with their ribbons and red packets (luck.js) and a
// dragon (dragon.js), both asked for only then. A while later a new string lies on the paper of the last. On a canvas
// of its own, painted only while it burns, but for a spark at its fuse now and then, so it is seen to be there.
import { cut, layer, stageOf, still } from './art.js';
import { stage } from './paint.js';
import { burn, drawString, lay } from './string.js';
import { rand, scale } from './pixelfx/index.js';

const WAIT = 9000, OVER = 58, UNDER = 7, SIDE = 20, MOST = 520;   /* (cells over it, under it and at its sides; the flakes that stay) */

/** spot: { x (its left), y (the middle of the ground it lies on), w, deep } in cells (u px each) of the canvas under,
    which this one lies over; S: the layer the dragon flies in (sky.js); year: whose festival it is; lit(): it is lit.
    { el, cv, stop }: stopped as it burns (the light changed, the page laid out again), what the press had asked for
    still comes; stop() says whether the keys were on it */
export function crackerShow(host, under, { u, W, spot }, sg, S, year, lit = () => {}) {
  const L = lay(spot.w, spot.deep, 3), half = Math.ceil(spot.deep / 2), x0 = Math.max(0, spot.x - SIDE), x1 = Math.min(W, spot.x + spot.w + SIDE), w = x1 - x0, h = Math.min(OVER + half * 2 + UNDER, under.height - 1 - (spot.y - OVER - half));
  const cv = layer(0), b = document.createElement('button'), px = (v, by) => `calc(${v} + ${by * u}px)`, tall = Math.max(spot.deep + 8, 40 / u), top = Math.min(spot.y - tall / 2, under.height - 1 - tall);   /* (room for a finger, above it where the page ends) */
  const st = stage(cv, w, h, x0 - spot.x, -OVER - half, sg === 'day' ? .55 : 1);
  cv.style.left = px(under.style.left, x0); cv.style.top = px(under.style.top, spot.y - OVER - half); cv.style.width = w * u + 'px'; cv.style.height = h * u + 'px';
  b.type = 'button'; b.className = 'hol hol-b'; b.setAttribute('aria-label', 'a string of firecrackers: light it');
  b.style.cssText = `position:absolute;z-index:2;left:${px(under.style.left, spot.x - 12)};top:${px(under.style.top, top)};width:${(spot.w + 12) * u}px;height:${tall * u}px;margin:0;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent`;
  under.after(cv); host.append(b);
  let raf = 0, back = 0, lying = [], over = false, owed = null, seed = Math.floor(Math.random() * 1e6);
  const paper = (p) => { for (const q of lying) { p.px(q.x, q.y, q.c); if (q.w > 1.6) p.px(q.x + 1, q.y, scale(q.c, .86)); } };
  /* (as it lies; the spark at its fuse: k, a step of it) */
  const glint = (p, k) => { const [x, y] = L.tail[L.tail.length - 1]; for (let j = 0; j < 5; j++) { const a = rand(k, j) * 6.3, d = 1 + rand(j, k) * 2.6; p.px(x + Math.cos(a) * d, y - 1 + Math.sin(a) * d, [0xff6bcff5, 0xffffffff, 0xff4a7aef][j % 3]); } p.px(x, y, 0xffffffff); p.glow(x, y, 6, 0xff4ab2ff, .5); };
  const rest = (k = 0) => st.paint((p) => { paper(p); drawString(p, L, sg); if (k) glint(p, k); });
  const ash = () => st.paint(paper);
  let glows = false;   /* (one glint at a time, however long the pointer stays) */
  const spark = setInterval(() => { if (raf || back || glows || document.hidden || still()) return; let i = 0; glows = true; const go = () => { if (raf || back || !cv.isConnected) { glows = false; return; } glows = ++i < 9 || over; rest(glows ? i : 0); if (glows) setTimeout(go, 70); }; go(); }, 4200);
  rest();
  b.addEventListener('pointerenter', () => { over = true; if (!raf && !back) rest(1); });
  b.addEventListener('pointerleave', () => { over = false; if (!raf && !back) rest(); });
  for (const e of ['pointerdown', 'pointerup', 'mousedown', 'touchstart']) b.addEventListener(e, (v) => v.stopPropagation(), { passive: true });
  const end = () => { raf = 0; back = setTimeout(() => { back = 0; b.style.cursor = 'pointer'; b.removeAttribute('aria-disabled'); rest(); if (!still()) cv.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 400, easing: 'steps(4, end)' }); }, WAIT); };
  b.addEventListener('click', (v) => {
    v.stopPropagation();
    if (raf || back) return;
    b.style.cursor = 'default'; b.setAttribute('aria-disabled', 'true'); lit();
    const more = Promise.all([import('./luck.js'), import('./dragon.js')]);
    owed = () => {
      owed = null;
      const r = cv.getBoundingClientRect(), X = r.left + (spot.x - x0 + spot.w * .72) / w * r.width, Y = r.top + (OVER + half - 6) / h * r.height;
      more.then(([l, d]) => { l.luck(year, X, Y); d.dragon(S, ...S.from(X, Y), stageOf()); }).catch((e) => console.error('holiday', e));
    };
    const B = burn(L, sg, ++seed);
    if (still()) { for (let i = 0; i < 900 && !B.done; i++) B.update(1 / 60); lying = [...lying, ...B.lying].slice(-MOST); ash(); owed(); end(); return; }
    let last = 0, due = 0;
    raf = requestAnimationFrame(function step(now) {
      const dt = last ? Math.min(.2, (now - last) / 1000) : 0; last = now;
      for (let i = Math.max(1, Math.ceil(dt * 90)), n = i; i > 0; i--) B.update(dt / n);
      /* (thirty pictures a second: it is drawn as pixel art is, and a phone has time over) */
      if (now >= due) { due = now + 30; st.paint((p) => { paper(p); B.draw(p); }); }
      if (owed && B.paid) owed();
      if (B.done) { lying = [...lying, ...B.lying].slice(-MOST); ash(); end(); return; }
      raf = requestAnimationFrame(step);
    });
  });
  return { el: b, cv, stop: () => { const had = document.activeElement === b; cancelAnimationFrame(raf); clearTimeout(back); clearInterval(spark); if (owed) owed(); cut(cv); cut(b); return had; } };
}
