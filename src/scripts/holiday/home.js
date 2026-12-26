// The home dressed for a holiday (when.js). What stands still, or changes with a slow beat, is on one canvas of the
// road's own cells (--u) over the whole window; what moves is on a second (sky.js), painted fifteen times a second,
// thirty while something is quick. Both are under the words, the cities and the traveller, so nothing drawn ever covers
// a letter; the lion's own strip, along the road, is before the cities. What is there to be pressed (a gift, a red
// packet, the firecrackers) is a button where no word is. The home's line is what is dressed: things hang from it,
// stand beside it or land on its road.
//   christmas  a wire of very small yellow lamps wound round the line (lights.js), a fir with its own on the empty
//              ground left of the line, gifts at its foot, a snowman in the snow; snow falling, lying on the road and
//              along the window's foot. As the page opens, and every minute, Santa crosses in a sleigh with
//              four reindeer, a trail of gold dust behind it (the traveller is he: gone from the road till it is
//              over), and lets a gift or two down on the road, somewhere between the cities. Back, he goes to the fir
//              and opens one there. Pressed, or come to by him, a gift opens (surprise.js); one on the road, left
//              alone, fades before the next. By night the moon and stars
//   newyear    pennants on the line; the line is a fuse: a spark runs down it past the doors to the road's end, a
//              rocket goes up and bursts into the new year's number, again and again; by night lamps between the
//              pennants, and more fire. On the ground left of the line a box of rockets, to be let off: the same
//              number, and a second rocket writes HAPPY NEW YEAR under it. A page open as the year turns counts its last
//              ten seconds, and lets them off
//   spring     lanterns on the line; a plum branch in flower from the window's right edge, its petals falling; a lion
//              with the traveller in it dances on the cities' tops and comes to the city in hand; a string of
//              firecrackers lies on the ground left of the line, to be lit (crackers.js), with a red packet by it and
//              one on the branch, to be opened (packet.js). From dusk paper lanterns rise, by night many
// (a phone has no ground left of its line: the fir and the firecrackers stand at the window's foot, on the right)
// The name wears the holiday's hat (art.js HATS) and so does the traveller (WEAR, drawn by the home's own figure.js).
// Reduced motion: one still picture of the same. A hidden tab draws nothing. The home is measured again whenever its
// engine has laid it out ('zl:laid', fit.js).
import { SNOW, TEAM, cells, cut, drawPile, hat, layer, moon, pile, sprite, stageOf, still, tell } from './art.js';
import { pennant } from './nav.js';
import { nowAndThen, sky } from './sky.js';
import { crackerShow } from './crackers.js';
import { strip } from './film.js';
import { packet } from './packet.js';
import { present, surprise, under } from './surprise.js';
import { lights } from './lights.js';

const BEAT = { christmas: 1100, newyear: 700, spring: 800 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3;

export function dressHome(flow, home, { id, year }) {
  const cv = layer(0), c = cv.getContext('2d'), hatCv = layer(2);
  const lines = flow.querySelectorAll(':scope > svg');
  lines[lines.length - 1].after(cv);
  let G = null, sg = stageOf(), beat = 0, run = {}, opened = 0;
  const L = id === 'christmas' ? lights(cv) : null;
  const S = sky(flow, { px: () => 1 / (window.devicePixelRatio || 1), cell: () => (G ? G.u : 2), before: cv.nextSibling });
  /* (the lion's own layer, before the cities and the traveller: as tall as it leaps, no taller) */
  const LEAP = 108, A = id === 'spring' ? sky(flow, { px: () => 1 / (window.devicePixelRatio || 1), cell: () => (G ? G.u : 2), css: 'z-index:4;' }) : null;

  /* (not there until it is known where: put in first and moved after, they count as the page itself jumping: CLS .24 on a phone) */
  const sheets = [cv, S.el, ...(A ? [A.el] : [])];
  for (const e of sheets) e.style.display = 'none';

  /* ---------- the home as it stands, in cells of the canvas ---------- */
  function measure() {
    const f = flow.getBoundingClientRect(), b = document.body.getBoundingClientRect();
    if (!f.width) { G = null; return; }
    const dpr = window.devicePixelRatio || 1, u = parseFloat(getComputedStyle(flow).getPropertyValue('--u')) || 2;
    const px = (v) => Math.round(v * dpr) / dpr, road = px(flow.querySelector('.walk').getBoundingClientRect().top);
    const x0 = px(b.left), y0 = road - Math.floor((road - f.top) / u) * u;   /* (a cell's edge on the road's top) */
    const W = Math.floor((b.right - x0) / u + .01), H = Math.floor((f.bottom - y0) / u + .01);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    for (const e of sheets) { e.style.display = ''; e.style.left = x0 - f.left + 'px'; e.style.top = y0 - f.top + 'px'; e.style.right = e.style.bottom = 'auto'; e.style.width = W * u + 'px'; e.style.height = H * u + 'px'; }
    if (A) { const y = Math.max(0, Math.round((road - y0) / u) - LEAP); A.oy = y; A.el.style.top = y0 - f.top + y * u + 'px'; A.el.style.height = (LEAP + 3) * u + 'px'; }
    const X = (v) => (v - x0) / u, Y = (v) => (v - y0) / u;
    /* the line that is shown, a point a cell */
    const svg = [...lines].find((s) => s.getClientRects().length), path = svg.querySelector('.line'), vb = svg.viewBox.baseVal;
    const d0 = path.getAttribute('d'), line = [];
    if (run.d !== d0) run = { d: d0, p: pointsOf(d0) };   /* (read once for each shape of it) */
    let at = 0;
    for (const q of run.p) {
      const x = X(f.left + q.x / vb.width * f.width), y = Y(f.top + q.y / vb.height * f.height), p = line[line.length - 1];
      if (p) { const d = Math.hypot(x - p.x, y - p.y); if (d < 1) continue; at += d; }
      line.push({ x, y, s: at });
    }
    const roadY = Math.round(Y(road)), corner = line.findIndex((p) => p.y > roadY - 1.5);
    const box = (el, p = 0) => { const r = el.getBoundingClientRect(); return r.width && r.height ? { x0: X(r.left) - p, y0: Y(r.top) - p, x1: X(r.right) + p, y1: Y(r.bottom) + p } : null; };
    const words = [...flow.querySelectorAll('.hero > *:not(.hol), .door .db h2, .door .db .what, .city .c, .fader, .foot.show')].map((el) => {
      if (!/^(P|H2)$/.test(el.tagName)) return box(el, 2);
      const r = document.createRange(); r.selectNodeContents(el); return box(r, 2);
    }).filter(Boolean);
    const icons = [...flow.querySelectorAll('.city .ic')].map((el) => box(el)).filter(Boolean);
    /* the line's first upright run, past build and teach: its x, and where it turns back */
    let right = 0, foot = 0;
    for (const p of line) { if (p.x > right) right = p.x; if (p.x > right - 2) foot = p.y; if (p.x < right - 30) break; }
    const phone = svg.classList.contains('m');
    /* the empty sky: right of the line, from its first run to over the cities (a phone's: to the line's turn) */
    const open = { x0: right + 6, y0: line[0].y + 8, x1: W - 4, y1: phone ? foot + 14 : Math.min(...icons.map((i) => i.y0)) - 12 };
    G = { u, W, H, line, corner: corner < 0 ? line.length : corner, roadY, roadX0: line[corner] ? line[corner].x : 0, roadX1: line[line.length - 1].x, words, icons, sky: open, phone, end: line[line.length - 1] };
    const fd = box(flow.querySelector('.fader'));
    G.fader = fd || { x0: W, y0: 0, x1: W, y1: 0 };
    if (L) L.lay(line.slice(0, G.corner).filter((p) => p.y < roadY - 7), clear, x0 - f.left, y0 - f.top, u);
    else G.hang = hang(id === 'newyear' ? 11 : 44, id === 'newyear' ? [7, 9] : [13, 21]);
    spots();
    if (id === 'spring') branchSet();
    nameHat();
    if (A) A.fit();
    return S.fit();
  }
  const clear = (x, y, w, h) => !G.words.some((b) => x + w > b.x0 && x < b.x1 && y + h > b.y0 && y < b.y1);
  /* the places on the line, gap cells apart, where a thing of this size hangs clear of every word: under it, where it
     runs level or slants */
  function hang(gap, [w, h]) {
    const out = [];
    let next = 12, i = 0;
    for (let k = 1; k < G.corner - 1; k++) {
      const p = G.line[k];
      if (p.s < next || p.y > G.roadY - h - 6) continue;   /* (never down to the road) */
      const a = G.line[Math.max(0, k - 3)], b = G.line[Math.min(G.line.length - 1, k + 3)], dx = b.x - a.x, dy = b.y - a.y;
      const upright = Math.abs(dx) < Math.abs(dy) * .6, slope = dx ? dy / dx : 0;
      let q = null;
      if (!upright && !(id === 'newyear' && Math.abs(slope) > .85)) {
        const drop = id === 'newyear' ? 0 : Math.ceil(Math.abs(slope) * w / 2), x = Math.round(p.x) - (w >> 1), y = Math.floor(p.y);
        const side = id === 'spring' ? 4 : 0;   /* (a lantern is wide: a little air beside a word) */
        if (clear(x - side, y + 1, w + 2 * side, h + drop)) q = { x, y, drop, slope, i, k };
      }
      /* (nor where the line, turning back, would run across it) */
      if (q && G.line.some((l) => Math.abs(l.s - p.s) > w && l.x > q.x - 2 && l.x < q.x + w + 1 && l.y > q.y + 2 && l.y < q.y + q.drop + h)) q = null;
      const o = out[out.length - 1], mid = (n) => [n.x + w / 2, n.y + n.drop + h / 2];
      if (q && o && Math.hypot(mid(q)[0] - mid(o)[0], mid(q)[1] - mid(o)[1]) < gap * .7) q = null;   /* (at a bend two would touch) */
      if (q) { out.push(q); i++; }
      next = p.s + (q ? gap : 2);
    }
    return out;
  }
  /* where a tall thing may stand: the empty ground left of the line, level with its road; where that has no room (a
     phone), the window's foot, right of the footer's words. The snow along the window's foot */
  function spots() {
    const near = G.line.slice(0, G.corner).filter((p) => p.y > G.roadY - 60), x1 = Math.min(...near.map((p) => p.x), G.roadX0) - 4, x0 = Math.max(3, Math.min(...G.words.map((w) => w.x0)));
    const over = (a, b, base) => Math.max(0, ...G.words.filter((w) => w.x0 < b && w.x1 > a && w.y0 < base - 4).map((w) => w.y1));
    const low = G.words.filter((w) => w.y1 > G.H - 34), side = Math.max(0, ...low.map((w) => w.x1));
    G.pile = pile(G.W, (i) => Math.min(G.phone ? 9 : 15, ...low.map((w) => (i > w.x0 - 5 && i < w.x1 + 5 ? G.H - w.y1 : 99))), G.phone ? 6 : 8);
    G.spot = null;
    if (id === 'spring') {   /* (the string of firecrackers: as long as there is ground for it; a phone's on the window's foot) */
      const a = Math.max(11, Math.round(x0) - 14), z = Math.round(Math.min(...near.map((p) => p.x))) - 5, w = z - 16 - a;
      if (!G.phone && w > 44 && G.roadY - over(a - 12, z, G.roadY) > 24) G.spot = { x: a, y: G.roadY - 2, w, deep: 7, road: true, x0: Math.max(0, a - 12), x1: z };
      else {   /* (a phone: along the window's foot, under the cities' names) */
        const names = Math.max(...G.words.filter((q) => q.y0 < G.roadY + 12 && q.y1 > G.roadY + 4).map((q) => q.y1), G.roadY), foot = Math.min(G.H - 1, ...G.words.filter((q) => q.y0 > names).map((q) => q.y0)), h = foot - names, l = 20, r = G.W - (h > 18 ? 24 : 9);
        if (h > 12) { const deep = Math.min(7, h - 3); G.spot = { x: l, y: Math.round(foot - deep / 2 - Math.min(5, (h - deep) / 3)), w: r - l, deep, x0: l - 14, x1: h > 18 ? G.W - 4 : r }; }
      }
    } else if (id === 'newyear') {   /* (the box of rockets) */
      if (x1 - x0 >= 40 && G.roadY - over(x1 - 38, x1, G.roadY) > 46) G.spot = { x: Math.round(x1 - 20), y: G.roadY, road: true, x0: Math.round(x1 - 46), x1: Math.round(G.roadX0) + 2 };
      else for (let x = G.W - 19; x > G.W * .4 && !G.spot; x -= 6) if (G.H - 2 - over(x - 18, x + 18, G.H - 2) > 42) G.spot = { x, y: G.H - 2 };
    } else {
      for (const H of [56, 46, 36]) { const w = H * .74 + 20; if (!G.spot && x1 - x0 >= w && G.roadY - over(x1 - w, x1, G.roadY) > H + 8) G.spot = { x: Math.round(x1 - w / 2 - 2), y: G.roadY, H, road: true, x0: Math.round(x1 - w - 8), x1: Math.round(G.roadX0) + 2 }; }
      for (const H of [44, 36, 30]) { const w = H * .74 + 2, y = G.H - 5; if (!G.spot && G.W - side >= w + 2 && y - over(G.W - w, G.W, y) > H + 5) G.spot = { x: Math.round(Math.min(G.W - w / 2 - 1, (side + G.W) / 2 + 2)), y, H }; }
    }
    /* the snowman: in the snow left of the fir, or anywhere along the window's foot where 42 cells are free; a phone's, a
       small one, beside the fir there, which makes room for it */
    G.man = null;
    if (id === 'christmas') {
      const T = G.spot, X = T && T.road ? T.x0 - 12 : 0, free = (x) => x > 15 && x < G.W - 15 && clear(x - 15, G.H - 46, 30, 40) && !G.icons.some((b) => b.x1 > x - 15 && b.x0 < x + 15 && b.y1 > G.H - 46) && !(T && !T.road && Math.abs(x - T.x) < T.H * .36 + 17);
      if (X - 16 > x0 - 6 && G.roadY - over(X - 16, X + 16, G.roadY) > 44) { G.man = { x: X, y: G.roadY - 4 }; T.x0 = X - 22; }
      else for (let x = G.W - 20; x > 15 && !G.man; x -= 5) if (free(x)) G.man = { x, y: G.H - Math.max(2, G.pile[x] - 3) };
      if (T && !G.man && !T.road) { const w = T.H * .37 + 1, room = G.W - side; if (room > 2 * w + 17) { T.x = Math.round(G.W - w); G.man = { x: Math.round(G.W - 2 * w - 7), y: G.H - 3, small: true }; } }
    }
    /* the gaps between the cities, right of the line's first run: where a gift comes down clear of every word */
    G.gaps = G.icons.slice(1).map((b, i) => ({ x: (G.icons[i].x1 + b.x0) / 2, w: b.x0 - G.icons[i].x1 }));
  }
  function nameHat() {
    const lx = flow.querySelector('.say .lx'), host = flow.querySelector('.hero');
    if (!lx || !host) return;
    if (!hatCv.isConnected) host.append(hatCv);
    const dpr = window.devicePixelRatio || 1, r = lx.getBoundingClientRect(), h = host.getBoundingClientRect(), s = r.height / 18;
    const cell = Math.max(1, Math.round(s * dpr)) / dpr, at = hat(id, sg, hatCv), px = (v) => Math.round(v * dpr) / dpr;
    hatCv.style.width = hatCv.width * cell + 'px'; hatCv.style.height = hatCv.height * cell + 'px';
    hatCv.style.left = px(r.left + at.x * cell) - h.left + 'px'; hatCv.style.top = px(r.top + 4 * s + at.y * cell) - h.top + 'px';
  }

  /* ---------- christmas ---------- */
  let drift = null;
  function christmas() {
    const P = SNOW[sg], x0 = Math.round(G.roadX0), n = Math.max(0, Math.round(G.roadX1) - x0);
    if (sg === 'night') { const r = G.phone ? 12 : 20, M = moon(r); c.drawImage(M, Math.round((G.sky.x0 + G.sky.x1) / 2 - M.width / 2), Math.round(G.sky.y0 + (G.sky.y1 - G.sky.y0) * (G.phone ? .5 : .46) - M.height / 2)); }
    drawPile(c, 0, G.H, G.pile, sg);
    /* the snow on the road, deeper as the page stays open: low in the middle of its mounds' gaps */
    if (!drift || drift.length !== n) drift = Array.from({ length: n }, (_, i) => Math.round(clamp(2 + 1.7 * Math.sin(i / 13) + .9 * Math.sin(i / 5.3 + 2) + 1.1 * Math.sin(i / 31 + 1), 1, 5) * clamp(Math.min(i, n - 1 - i) / 8, 0, 1)));
    const grown = still() ? 1 : clamp(beat / 16, .5, 1), deep = (i) => Math.max(drift[i] ? 1 : 0, Math.round(drift[i] * grown));
    for (let i = 0; i < n; i++) {
      const h = deep(i), x = x0 + i;
      if (!h) continue;
      if (h > 1) { c.fillStyle = P.body; c.fillRect(x, G.roadY - h + 1, 1, h - 1); if (h > 2) { c.fillStyle = P.shade; c.fillRect(x, G.roadY - 1, 1, 1); } }
      c.fillStyle = h < 2 ? P.body : P.top; c.fillRect(x, G.roadY - h, 1, 1);
    }
    if (G.spot && G.spot.road) { const a = G.spot.x0, m = Math.round(G.roadX0) + 2 - a; drawPile(c, a, G.roadY, Array.from({ length: m }, (_, i) => Math.round(clamp(Math.min(i / 5, (m - i) / 4), 0, 1) * (5 + 1.4 * Math.sin(i / 7 + 1)))).map((v) => Math.max(0, v)), sg); }
    L.draw(sg, beat, still());
  }
  /* the fir on the empty ground, gifts at its foot */
  function tree() {
    const T = G.spot, me = scene;
    if (T) strip('noel.fir', sg, T.H).then((F) => {
      if (me !== scene) return;
      const y = T.y - (T.road ? 4 : 0), w = -F.ox - 6, f = flow.getBoundingClientRect(), o = cv.getBoundingClientRect(), at = [[2, 13, 6], [0, 6, 7], [1, -w - 1, 7]].slice(...(T.road ? [0] : [1, 2]));
      S.play(F, { x: T.x, y });
      foot = under(flow, at.map(([k, x, d]) => [k, o.left - f.left + (T.x + x) * G.u, o.top - f.top + (y - d) * G.u, (G.H - y + d - 9) * G.u - 1]), { u: G.u, sg, open: openGift });
    }, () => {});
  }
  function snowman() {
    const M = G.man, me = scene;
    if (M) strip(M.small ? 'noel.snowkid' : 'noel.snowman', sg).then((F) => { if (me === scene) S.play(F, M); }, () => {});
  }
  /* he leaves the road, or is there again (the owner, 2026-12-25: slow enough to be seen): he crouches, a whirl of snow
     and gold dust comes up round him, lifts him, and takes him from his boots to his hat; back, the same the other way
     round. He is drawn here meanwhile, from his own canvas (home/figure.js: a pixel a cell). then(): he is gone */
  let away = false, dust = null;
  const LEAVE = 2.7, GONE = 2.1, BACK = 1.6;
  const back = () => { away = false; home.within(false); }, retry = () => { clearTimeout(later); later = setTimeout(() => { if (!document.hidden && !still()) sleigh(); }, 1500); };
  function whirl(on, then = () => {}) {
    if (still() || !G) { if (!on) back(); return; }
    const el = flow.querySelector('.walker'), r = el.getBoundingClientRect(), o = cv.getBoundingClientRect(), X = Math.round((r.left - o.left) / G.u), Y = Math.round((r.top - o.top) / G.u), him = document.createElement('canvas');
    const w = him.width = el.width, h = him.height = el.height, cx = X + w / 2, foot = Y + h, x0 = home.him(), P = SNOW[sg], gold = dust, up = (v) => 1 - (1 - v) ** 2;
    him.getContext('2d').drawImage(el, 0, 0);
    away = true; stood = '';
    /* each grain climbs a helix that narrows over his hat; the last of them go on up when he is gone */
    const L = Array.from({ length: 76 }, (_, i) => ({ b: .2 + 1.55 * Math.random(), life: .6 + .35 * Math.random(), a: Math.random() * 6.3, r: 5.5 + Math.random() * 4, top: h + 3 + Math.random() * 13, k: i % 4 ? -1 : i / 4 % 3, near: Math.random() < .55 }));
    const grain = (q, g, a, x, y) => { if (g.k >= 0 && gold) S.put(gold[g.k], Math.min(gold[g.k].n - 1, Math.floor(a * gold[g.k].n)), x, y); else { q.fillStyle = g.near ? P.near : P.body; const n = g.near && a < .6 ? 2 : 1; q.fillRect(Math.round(x), Math.round(y), n, n); } };
    let t0 = 0, went = false;
    S.add((q, t) => {
      if (!t0) { t0 = t; home.within(true); }   /* (he goes from the page in the frame that has him here) */
      const run = (t - t0) / 1000, s = on ? run : LEAVE * (1 - run / BACK);
      if (on ? run >= LEAVE : run >= BACK) { if (!on) { back(); home.greet(); } return false; }
      /* (the visitor asks for him at a city: he is there for that) */
      if (!went && (home.hand() >= 0 || Math.abs(home.him() - x0) > 1)) { back(); if (on) retry(); return false; }
      const lift = Math.round(6 * up(clamp((s - .45) / (GONE - .45), 0, 1))), m = clamp((s - .85) / (GONE - .85), 0, 1), low = s > .12 && s < .45 ? 1 : 0;
      const ring = (front) => { for (const g of L) { const a = (s - g.b) / g.life; if (a < 0 || a >= 1) continue; const e = g.a + a * 7; if (Math.sin(e) > 0 === front) grain(q, g, a, cx + Math.cos(e) * g.r * (1 - .55 * a * a), foot - 1 - g.top * a - lift * .5 + Math.sin(e) * 1.4); } };
      ring(false);
      for (let j = 0; j < h; j++) {
        const f = m * 1.35 - (h - 1 - j) / (h - 1), y = Y + j - lift + (low && j < h - 1 ? 1 : 0);   /* (f: how far this row of him is taken, 0 to .35; crouching, all but his boots a cell lower) */
        if (low && j === h - 2) continue;
        if (f <= 0) q.drawImage(him, 0, j, w, 1, X, y, w, 1);
        else if (f < .35) for (let i = 0; i < w; i++) if ((i * 5 + j * 3) % 8 / 8 > f / .35) q.drawImage(him, i, j, 1, 1, X + i, y, 1, 1);
      }
      ring(true);
      if (on && !went && s >= GONE) { went = true; then(); }
      return true;
    }, { over: true, fast: true, end: () => { if (!went) back(); if (on && !went) retry(); } });
  }
  /* now and then he goes to the fir, crouches by one of the gifts, shakes it, opens it, and goes back to his place; a
     city taken in hand has him at once */
  let foot = null, busy = null;
  function unwrap() {
    const T = G && G.spot, L = T && T.road && foot ? foot.all : [];
    if (!L.length || away || still() || document.hidden || (busy && !busy.off) || !home.free()) return;
    const b = L[Math.floor(Math.random() * L.length)], u = G.u, base = flow.getBoundingClientRect().left, box = b.firstElementChild.getBoundingClientRect(), to = box.right - base + 5 * u, LEGS = ['a', 'a2', 'b', 'b2'];
    let step = 0, t0 = 0, x0 = home.him(), last = x0;
    const walk = (t, x1) => { const k = clamp((t - t0) / Math.max(1, Math.abs(x1 - x0) / u * 17), 0, 1); last = x0 + (x1 - x0) * k; home.him(last, k < 1 ? LEGS[Math.floor(Math.abs(last - x0) / u / 2.5) % 4] : 'idle'); return k >= 1; }, on = (t) => { step++; t0 = t; x0 = last; };
    busy = S.add((_, t) => {
      if (!t0) t0 = t;
      if (!home.free() && step !== 4 || home.hand() >= 0 || Math.abs(home.him() - last) > 1) { if (home.free()) home.him(home.him(), 'idle'); return false; }
      const s = (t - t0) / 1000;
      if (step === 0) { if (walk(t, to)) on(t); }
      else if (step === 1) { if (s > .35) { home.him(last - .01, 'crouch'); last -= .01; b.shake(); on(t); } }   /* (a hair to the left: he faces it) */
      else if (step === 2) { home.him(last, s % .5 < .3 ? 'crouch' : 'idle'); if (s > 1.3) { b.open(false); home.him(last, 'idle'); on(t); } }
      else if (step === 3) { if (s > .5) { home.greet(); on(t); } }
      else if (step === 4) { if (s > 2.6) on(t); }
      else if (walk(t, home.corner())) return false;
      return true;
    }, { over: true, fast: true, end: () => { if (home.free()) home.him(home.him(), 'idle'); } });
  }
  /* the sleigh: over the name, then down through the open sky under the light and out at the right; where that way is
     not clear (a phone), along the top, and up and away before it comes to the light. First the traveller goes from the
     road (whirl); as he is gone the first reindeer comes in at the window's edge, a little faster than its pace, to
     which it slows by his name */
  let later = 0;
  function sleigh() {
    clearTimeout(later);
    if (!G || away) return;
    if (!home.free() || (busy && !busy.off)) { retry(); return; }   /* (he is at a city with the visitor, or at the fir: it waits for him) */
    /* (he goes only once there is a sleigh to come) */
    strip('noel.team', sg).then(() => { if (!G || away || still()) return; if (home.free()) whirl(true, fly); else retry(); }, () => {});
  }
  function fly() {
    if (!G) { whirl(false); return; }
    const F = G.fader, name = Math.min(...G.words.filter((w) => w.x0 < G.W * .4).map((w) => w.y0)), w = TEAM.w, L = G.line[0].y, clearX = F.x0 - w - 4, yf = F.y1 + 1;
    /* (in a tall window no word stands as high as the light: 0, for no number at all is no place to draw at) */
    const heroX = Math.max(0, ...G.words.filter((q) => q.y0 < yf + TEAM.h && q.x1 < F.x0).map((q) => q.x1)), top = Math.round(clamp(name - TEAM.h - 4, G.phone ? -5 : -2, 20));
    const under = !G.phone && yf + TEAM.h < L - 2 && heroX < clearX - 20 && name > 18;
    const x0 = -w, x1 = under ? G.W + 6 : F.x0 - 14, wave = (f) => Math.sin(f * 11) * 1.6, sm = (v) => { const q = clamp(v, 0, 1); return q * q * (3 - 2 * q); };
    /* gone(s): the cells behind it after s seconds, the first ones at v0 a second, slowing to its pace v; when(d): the
       seconds to d cells */
    const v0 = 70, v = G.phone ? 40 : 50, far = x1 - x0, fast = Math.min(far * .6, Math.max(w, Math.min(...G.words.map((q) => q.x0)) - 12 - TEAM.seat - x0)), T = fast / ((v0 + v) / 2), brake = (v0 - v) / T;
    const gone = (s) => (s < T ? v0 * s - brake * s * s / 2 : fast + v * (s - T)), when = (d) => (d < fast ? (v0 - Math.sqrt(Math.max(0, v0 * v0 - 2 * brake * d))) / brake : T + (d - fast) / v), total = when(far);
    const at = (f) => { const x = x0 + gone(f * total); return [x, under ? top + (yf - top) * sm((x - heroX + 10) / (clearX - heroX + 10)) + 26 * sm((x - clearX) / (G.W - clearX)) + wave(f) : top + wave(f) - (TEAM.h + top + 6) * sm((x + w + 26 - F.x0) / 40) ** 2]; };
    /* one gift, or two, each let go anywhere on the way and down in one of the gaps between the cities */
    const free = G.gaps.filter((g) => g.w > 11 && !gifts.some((q) => Math.abs(q.at - g.x) < g.w / 2)).sort(() => Math.random() - .5).slice(0, Math.random() < .35 ? 2 : 1);
    S.fly(sg, at, total * 1000, free.map((g) => {
      const x = Math.round(g.x + (Math.random() - .5) * Math.max(0, g.w - 13)), from = clamp(x - 20 - Math.random() * 70, 4, x1 - w);
      return { f: when(clamp(from - TEAM.back - x0, .12 * far, (under ? .9 : .7) * far)) / total, to: [x, G.roadY - 1], open: (n, el) => openGift(n, el, true), land: (k) => {
        const f = flow.getBoundingClientRect(), o = cv.getBoundingClientRect(), q = present(flow, { left: o.left - f.left + (x - 4) * G.u, top: o.top - f.top + (G.roadY - 10) * G.u, u: G.u, k, sg, open: (el, all) => openGift(k, el, all), gone: () => { gifts = gifts.filter((p) => p !== q); } });
        q.at = x; gifts.push(q); watch();
      } };
    }), (cut) => { if (cut) back(); else whirl(false); setTimeout(unwrap, 6000); });
  }
  function openGift(k, el, all) { const r = ((el.firstElementChild) || el).getBoundingClientRect(); surprise(r.left + r.width / 2, r.bottom, G.u, k, sg, all); }
  /* the traveller picks up what he comes to: measured only while a gift lies on the road and he
     has moved (his own place, read from the style, asks nothing of the page) */
  let gifts = [], eyes = 0, stood = '';
  function watch() {
    stood = '';
    if (eyes) return;
    const him = flow.querySelector('.walker');
    eyes = setInterval(() => {
      if (!gifts.length || !him) { clearInterval(eyes); eyes = 0; return; }
      if (away || him.style.transform === stood) return;
      stood = him.style.transform;
      const h = him.getBoundingClientRect(), x = h.left + h.width / 2;
      for (const b of [...gifts]) { const r = b.firstElementChild.getBoundingClientRect(); if (h.width && Math.abs(r.left + r.width / 2 - x) < 6 * G.u) b.open(false); }
    }, 90);
  }

  /* ---------- new year ---------- */
  const D5 = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '001', '001'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
  /* a number as points, four dots a digit's bar, centred on 0, 0 */
  const dotsOf = (s) => [...s].flatMap((ch, n) => D5[ch].flatMap((row, y) => [...row].flatMap((b, x) => (b === '1' ? [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, e]) => [(n * 4 + x - (s.length * 4 - 1) / 2) * 2 + a, (y - 2.5) * 2 + e]) : []))));
  const dots = dotsOf(String(year));
  /* the wish's letters, a dot a cell, five high */
  const ABC = { H: ['1001', '1001', '1111', '1001', '1001'], A: ['0110', '1001', '1111', '1001', '1001'], P: ['1110', '1001', '1110', '1000', '1000'], Y: ['10001', '01010', '00100', '00100', '00100'], N: ['10001', '11001', '10101', '10011', '10001'], E: ['1111', '1000', '1110', '1000', '1111'], W: ['10001', '10001', '10101', '10101', '01010'], R: ['1110', '1001', '1110', '1010', '1001'] };
  const lettersOf = (s, down = 0) => { let x = 0; const P = []; for (const ch of s) { if (ch === ' ') { x += 2; continue; } ABC[ch].forEach((row, y) => [...row].forEach((b, i) => { if (b === '1') P.push([x + i, y + down]); })); x += ABC[ch][0].length + 1; } return P.map(([a, b]) => [a - (x - 2) / 2, b]); };
  /* in one line under the year where the sky is wide enough, else in two; { dots, z, w, h (with the gap over it), gap } */
  function wish(zy) {
    const room = G.sky.x1 - G.sky.x0, long = room >= 205, z = room >= 119 ? 3 : 2, gap = zy > 2 ? 10 : 7;
    return { dots: long ? lettersOf('HAPPY NEW YEAR') : [...lettersOf('HAPPY'), ...lettersOf('NEW YEAR', 7)], z, w: (long ? 67 : 39) * z, h: gap + (long ? 5 : 12) * z, gap };
  }
  const YEAR = { day: ['#dfa032', '#c47f1e'], dusk: ['#dfa032', '#c47f1e'], night: ['#f9d988', '#f5cf6b'] }, WISH = { day: ['#d8402f', '#b32a24'], dusk: ['#d8402f', '#b32a24'], night: ['#ff9478', '#ff7a5c'] }, GOLD = ['#f5cf6b', '#dfa032', '#f0b93e', '#dfa032', '#e2623c'];
  function newyear() {
    if (still()) { const [x, y, z] = where(), W = said && wish(z); sparks(c, dots, x, y, z, 3, 7, YEAR[sg]); if (W) sparks(c, W.dots, x, y + 5 * z + W.gap, W.z, 3, 7, WISH[sg]); }   /* (no rocket then: the year stands in the sky) */
    const at = (x) => (k) => { const p = G.line; let j = x.k; const want = x.x + k; const dir = x.slope && p[j + 1] && p[j + 1].x < p[j].x ? -1 : 1; for (let n = 0; n < 12 && p[j]; n++) { const d = (want - p[j].x) * dir; if (Math.abs(d) < .75) break; j += d > 0 ? 1 : -1; } return Math.floor((p[j] || p[x.k]).y) + 1; };
    for (const q of G.hang) {
      if (!q.top) { const f = at(q); q.top = Array.from({ length: 7 }, (_, k) => f(k)); }
      pennant(c, q.x, q.y, sg, q.i, (x) => q.top[x - q.x], still() ? 0 : [0, 1, 0, -1][(beat + q.i) % 4]);
      if (sg !== 'day' && q.i % 2) { const on = still() || (q.i + beat) % 3, x = q.x - 2, y = q.top[0] + 1; if (on) { c.globalAlpha = sg === 'night' ? .26 : .2; cells(c, [[x - 2, y - 1, 6, 4], [x - 1, y - 2, 4, 6]], '#ffdf8a'); c.globalAlpha = .1; cells(c, [[x - 4, y - 2, 10, 6], [x - 2, y - 4, 6, 10]], '#ffdf8a'); c.globalAlpha = 1; } cells(c, [[x, y, 2, 2]], on ? '#fff3cf' : '#a8691c'); }
    }
  }
  function where() { const S2 = G.sky; return [Math.round(clamp((S2.x0 + S2.x1) / 2, S2.x0 + 34, Math.max(S2.x0 + 34, G.end.x + (G.phone ? -26 : 8)))), Math.round(S2.y0 + (S2.y1 - S2.y0) * (G.phone ? .5 : .42)), G.phone && S2.x1 - S2.x0 < 92 ? 2 : 3]; }
  /* One show: the spark down the line as down a fuse, the rocket, the burst (fire.js), the year out of its sparks. The box's
     is the same picture with one thing more: a second rocket writes the wish under the year, and gold paper comes down.
     A show begins once its first films are painted, the later shells' while it runs; the next follows soon after it */
  const PLACES = [[1.3, -30, -38, 1], [2.3, 40, -48, 2], [3.6, 32, 46, 1], [4.8, -34, 42, 3]], MORE = [[1.9, 6, -62, 3], [3, -52, 4, 0], [4.2, 56, 2, 4], [5.6, 4, 56, 0], [6.6, -40, -44, 2], [7.4, 38, -40, 1]];
  const REST = 3000, LIT = .6;   /* (between two shows; the box's own fuse) */
  let going = null, soon = 0, counting = false;
  const again = (ms) => { clearTimeout(soon); soon = setTimeout(() => { if (document.hidden || still() || !G || counting) again(2000); else round(); }, ms); };
  async function round(boxed = false, lit = LIT) {
    if (!G || (!boxed && going && !going.off)) return;
    clearTimeout(soon);
    const S0 = sg, big = G.phone ? 34 : 46, small = G.phone ? 20 : sg === 'night' ? 30 : 24, night = sg === 'night', shells = boxed || night ? PLACES.concat(MORE) : PLACES, of = new Map();
    const [fizz, tail, first] = await Promise.all([strip('fire.fizz', sg), strip('fire.tail', sg), strip('fire.burst', sg, big, 0)]).catch(() => []);
    if (!first || !G || (counting && !boxed)) { if (boxed) spent = false; again(2000); return; }
    if (S0 !== sg) { round(boxed, lit); return; }
    if (going && !going.off) { if (!boxed) return; going.off = true; }
    for (const k of new Set(shells.map((q) => q[3]))) strip('fire.burst', sg, small, k).then((T) => of.set(k, T), () => {});
    const L = G.end.s, v = clamp(L / 2.2, 140, 520), t1 = boxed ? lit : L / v, t2 = boxed ? 1.2 : 1, hold = boxed ? 8.6 : 7, total = t1 + t2 + hold + 2.9, S2 = G.sky, ash = [], T = boxed && G.spot, [cx, y0, z] = where(), W = boxed ? wish(z) : null;
    const cy = W ? Math.round(Math.max(S2.y0 + 5 * z, Math.min(y0, S2.y1 - 5 * z - W.h))) : y0, from = T ? [T.x + 3, T.y - 24] : [G.end.x, G.roadY - 8];
    const paper = boxed ? Array.from({ length: G.phone ? 46 : 90 }, () => ({ x: Math.random() * G.W, t: Math.random() * 3, v: G.H / (4.6 + Math.random() * 2), a: 3 + Math.random() * 6, s: 2 + Math.random() * 4, p: Math.random() * 6.3, c: GOLD[Math.floor(Math.random() * GOLD.length)] })) : [];
    let t0 = 0, i = 0;
    const once = (F, k, x, y) => { const f = k * 1000 / F.ms; if (f >= 0 && f < 1) S.put(F, Math.floor(f * F.n), x, y); };
    const rise = (now, b, x, y) => { const e = 1 - (1 - b) ** 2; S.put(tail, S.step(tail, now), from[0] + (x - from[0]) * e * e + 1.4 * Math.sin(now / 111), from[1] + (y - from[1]) * e); };
    const over = (ms) => { going = null; if (boxed) spent = false; again(ms); };
    going = S.add((c2, now) => {
      if (!t0) t0 = now;
      const k = (now - t0) / 1000, a = k - t1 - t2;
      if (k > total || !G) { over(REST); return false; }
      if (k < t1 && boxed) { if (T) S.put(fizz, S.step(fizz, now), T.x + 13 - k * 10, T.y - 7 - k * 6); }
      else if (k < t1) {
        const s = k * v; while (i < G.line.length - 1 && G.line[i].s < s) i++;
        const q = G.line[i];
        for (let j = 1; j < 46; j++) { const e = G.line[i - j]; if (e && ((i - j) * 7) % 46 > j) { c2.fillStyle = ['#f5cf6b', '#dfa032', '#e2623c', '#a8452a'][j >> 3 > 3 ? 3 : j >> 3]; c2.fillRect(Math.round(e.x), Math.round(e.y), 1, 1); } }
        if (Math.random() < .3) ash.push([q.x, q.y, now, (Math.random() - .5) * 9]);
        for (const [x, y, b, d] of ash) { const e = (now - b) / 1000; if (e < 1.1 && (e < .7 || Math.floor(e * 14) % 2)) { c2.fillStyle = e < .3 ? '#f5cf6b' : e < .7 ? '#dfa032' : '#b3482a'; c2.fillRect(Math.round(x + d * e), Math.round(y + 26 * e * e + 3 * e), 1, 1); } }
        S.put(fizz, S.step(fizz, now), q.x, q.y);
      } else if (a < 0) { up = boxed; rise(now, (k - t1) / t2, cx, cy); }
      else {
        for (const q of paper) { const s = a - q.t, y = q.v * s - 4; if (s < 0 || y > G.H) continue; const f = Math.sin(s * q.s * 2 + q.p) > 0; c2.fillStyle = q.c; c2.fillRect(Math.round(q.x + q.a * Math.sin(s * q.s + q.p)), Math.round(y), f ? 2 : 1, f ? 1 : 2); }
        once(first, a, cx, cy);
        /* (with the wish there: none in front of its letters, but under them or up beside the year) */
        for (const [d, x, y, col] of shells) if (of.has(col)) once(of.get(col), a - d, clamp(cx + x * (W && y > -20 ? 1.6 : 1), S2.x0 + 14, S2.x1 - 14), W && y > 20 ? Math.min(cy + 5 * z + W.h + small * .8, S2.y1) : cy + (W && y > -20 ? -16 : y) * (G.phone ? .9 : 1));
        sparks(c2, dots, cx, cy, z, a, hold, YEAR[sg]);
        if (W) {
          const w = a - 1.9, x = clamp(cx, S2.x0 + W.w / 2, Math.max(S2.x0 + W.w / 2, S2.x1 - W.w / 2)), y = cy + 5 * z + W.gap;
          if (w < 0 && w > -1.2) rise(now, 1 + w / 1.2, x, y); else if (w >= 0) { if (of.has(1)) once(of.get(1), w, x, y); sparks(c2, W.dots, x, y, W.z, w, hold - 1.9, WISH[sg]); }
        }
      }
      return true;
    }, { over: true, fast: true, end: () => over(1200) });
  }
  /* the box of rockets: pressed, its fuse burns and they go up; it is full again when their show is over */
  let chest = null, spent = false, up = false, said = false;
  async function rockets() {
    const T = G.spot, me = scene;
    if (chest) { cut(chest); chest = null; }
    if (!T) return;
    const [full, empty] = await Promise.all([strip('fire.box', sg, true), strip('fire.box', sg, false)]);
    if (me !== scene) return;
    S.add((_, t) => { if (!spent) up = false; S.put(up ? empty : full, S.step(full, t), T.x, T.y); });
    const f = flow.getBoundingClientRect(), o = cv.getBoundingClientRect(), b = chest = document.createElement('button');
    b.type = 'button'; b.className = 'hol hol-b'; b.setAttribute('aria-label', 'a box of fireworks: light it');
    b.style.cssText = `position:absolute;z-index:2;left:${o.left - f.left + (T.x - 17) * G.u}px;top:${o.top - f.top + (T.y - 34) * G.u}px;width:${34 * G.u}px;height:${35 * G.u}px;margin:0;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent`;
    for (const e of ['pointerdown', 'pointerup', 'mousedown', 'touchstart']) b.addEventListener(e, (v) => v.stopPropagation(), { passive: true });
    b.addEventListener('click', (v) => { v.stopPropagation(); press(); });
    flow.append(b);
  }
  function press(lit = LIT) {
    if (!G || spent || counting) return;
    spent = true; home.greet(); tell('happy new year');
    if (!still()) { round(true, lit); return; }
    said = true; paint(); setTimeout(() => { said = spent = false; paint(); }, 8000);   /* (nothing moves: the wish stands under the year for a while) */
  }
  /* a page open as the year turns: its last ten seconds, large in the sky, then everything at once */
  function midnight() {
    const ms = new Date(year, 0, 1).getTime() - Date.now() - 10000;
    if (ms > 0 && ms < 864e5) setTimeout(() => {
      if (still() || !G) return;
      if (going) { going.off = true; going = null; }
      counting = true; spent = false;
      const end = new Date(year, 0, 1).getTime(), D = new Map();
      const count = () => S.add((q) => {
        const left = (end - Date.now()) / 1000, n = Math.ceil(left);
        if (left <= 0 || !G) { counting = false; press(0); return false; }
        if (!D.has(n)) D.set(n, dotsOf(String(n)));
        const [x, y, z] = where(), f = n - left, k = z * 1.5 * (.4 + .6 * ease(f / .22)), w = Math.ceil(k), fall = Math.max(0, f - .78);
        q.fillStyle = n < 4 ? '#e2623c' : sg === 'night' ? '#f9d988' : '#dfa032';
        for (const [dx, dy] of D.get(n)) if (!fall || (dx * 7 + dy * 13 & 7) / 8 > fall * 4.5) q.fillRect(Math.round(x + dx * k), Math.round(y + dy * k + fall * fall * 200), w, w);
        return true;
      }, { over: true, fast: true, end: () => setTimeout(() => { if (still()) counting = false; else count(); }, 0) });   /* (a window resized just then does not cost the midnight) */
      count();
    }, ms);
  }
  /* what the sparks write, the year or the wish: its dots fly out of the burst, slow in the air and settle, glint now and
     then, and after hold seconds fall one by one */
  function sparks(c, D, x, y, z, a, hold, deep) {
    if (a < .1) return;
    const w = z > 2 ? 2 : 1;
    D.forEach(([dx, dy], i) => {
      const s = ((i * 37) % 23) / 23, e = ease((a - .1 - s * .18) / (.75 + s * .3)), go = a - hold - s * 1.5;
      if (go > 1.4 || e <= 0) return;
      const far = 1 + .32 * Math.sin(Math.PI * e), px = Math.round(x + dx * z * e * far), py = Math.round(y + dy * z * e * far - 5 * Math.sin(Math.PI * e) + (go > 0 ? 24 * go * go : 0));
      if (go > .6 && (i + Math.floor(go * 14)) % 2) return;
      const glint = e >= 1 && Math.sin(a * 5 + i * 2.4) > .93;
      if (e > .2 && e < .96) { c.globalAlpha = .5; c.fillStyle = '#e2623c'; c.fillRect(Math.round(px - dx * z * .07), Math.round(py - dy * z * .07 + 1), 1, 1); c.globalAlpha = 1; }
      c.fillStyle = go > 0 ? '#e2623c' : e < 1 ? '#f5cf6b' : glint ? (sg === 'night' ? '#ffffff' : '#f9d988') : deep[(i >> 2) % 2]; c.fillRect(px, py, w, w);
      if (glint && sg === 'night') { c.fillStyle = '#fff3cf'; c.fillRect(px - 1, py, 1, 1); c.fillRect(px + w, py, 1, 1); c.fillRect(px, py - 1, 1, 1); c.fillRect(px, py + w, 1, 1); }
    });
  }

  /* ---------- the spring festival ---------- */
  /* the branch from the window's edge, in cells left of and under its root: each limb its points and its thickness */
  const LIMBS = [
    { p: [[0, 34], [-20, 27], [-37, 30], [-58, 17], [-80, 20], [-104, 7]], w: [5, 1.4] },
    { p: [[-20, 27], [-31, 9], [-28, -9], [-37, -22]], w: [2.6, 1] },
    { p: [[-37, 30], [-50, 44], [-66, 48], [-76, 57]], w: [2.4, 1] },
    { p: [[-58, 17], [-66, 0], [-80, -9]], w: [2, 1] },
    { p: [[-80, 20], [-90, 32]], w: [1.6, 1] },
    { p: [[-31, 9], [-45, 0], [-50, -10]], w: [1.6, 1] },
  ];
  const FLOWERS = [['blossom', -23, 20], ['blossom', -39, 31], ['blossom', -60, 12], ['blossom', -31, -7], ['blossom', -81, 16], ['blossom', -52, 45], ['floret', -36, -22], ['floret', -68, -1], ['floret', -97, 11], ['floret', -45, 0], ['floret', -69, 48], ['floret', -12, 31], ['floret', -90, 30],
    ['bud', -79, -10], ['bud', -104, 6], ['bud', -50, -11], ['bud', -76, 57], ['bud', -28, 4], ['bud', -71, 14], ['bud', -46, 38], ['bud', -88, 12], ['bud', -61, 49]];
  let branch = null;
  function branchSet() {
    const S = G.sky, room = S.x1 + 4 - S.x0, B = sg === 'night' ? ['#a48d80', '#7d685e', '#574640'] : ['#8a7063', '#5d483f', '#3a2b26'];
    const W = 112, H = 88, oy = 26, cvs = document.createElement('canvas'), q = cvs.getContext('2d');
    cvs.width = W; cvs.height = H;
    /* (it comes out of the paper: its last cells at the window's edge thin away, for the scrollbar's own room is there) */
    const set = new Uint8Array(W * H), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const cut = W - Math.floor(room);   /* (a narrow window's branch ends where the line's room does) */
    for (const l of LIMBS) {
      const n = l.p.length - 1;
      for (let i = 0; i < n; i++) {
        const [ax, ay] = l.p[i], [bx, by] = l.p[i + 1], st = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5);
        for (let k = 0; k <= st; k++) {
          const f = (i + k / st) / n, w = Math.max(1, Math.round(l.w[0] + (l.w[1] - l.w[0]) * f)), x = Math.round(W - 1 + ax + (bx - ax) * k / st), y = Math.round(oy + ay + (by - ay) * k / st - w / 2);
          if (x < cut) continue;
          for (let j = 0; j < w; j++) {
            const at = (y + j) * W + x;
            if ((w > 1 && j && set[at]) || (BAY[((y + j) & 3) * 4 + (x & 3)] + .5) / 16 < (x - W + 18) / 18) continue;
            set[at] = 1; q.fillStyle = w < 2 ? B[1] : B[j === 0 ? 0 : j >= w - (w > 3 ? 2 : 1) ? 2 : 1]; q.fillRect(x, y + j, 1, 1);
          }
        }
      }
    }
    branch = { cv: cvs, x: G.W - W, y: Math.round(clamp((S.y0 + S.y1) / 2 - H / 2 - (G.phone ? 0 : 10), 6, G.H - H)), oy, cut, W };
    branch.f = FLOWERS.map(([n, x, y]) => ({ n, x: W - 1 + x, y: oy + y })).filter((o) => o.x - 5 > cut);
  }
  /* what is loose: petals from the branch, turning over as they rock down; from dusk paper lanterns too, by night a sky
     of them */
  function loose() {
    const petals = Math.round((G.phone ? 9 : 17) * (sg === 'night' ? .5 : 1)), up = sg === 'day' ? 0 : (sg === 'night' ? 1 : .4) * (G.phone ? 6 : 13), me = scene;
    Promise.all([0, 1].map((k) => strip('spring.petal', sg, k))).then((T) => {
      if (me !== scene || !G) return;
      S.drift(petals, 26, (i, R) => {
        const x = R() * -96, y = branch.y + branch.oy + R() * 50, v = 6 + R() * 4, d = 7 + R() * 9, a = 5 + R() * 6, w = 1.1 + R() * .8, p = R() * 6, s = (G.H - y) / v;
        /* (it rocks: quick through the middle of a swing, hanging at its ends) */
        return { T: T[i % 2], s: s + 3, at: (f) => { const t = f * s; return [G.W + x - d * t + a * Math.sin(t * w + p), y + v * t - a * .28 * Math.cos(2 * (t * w + p))]; } };
      });
    }, () => {});
    S.drift(up, 88, (i, R) => {
      const left = G.words[0] ? Math.min(...G.words.map((w) => w.x0)) : 0, far = i % 3 !== 0, aside = i % 4 === 3 && left > 50, x = aside ? 6 + R() * (left - 20) : G.sky.x0 + 6 + R() * (G.W - G.sky.x0 - 18), v = far ? 6 + R() * 2 : 9 + R() * 3, w = 2 + R() * 4, k = 2 + R() * 2;
      return { cv: sprite(far ? 'skyfar' : 'sky', sg), s: (G.H + 24) / v, gone: .04, at: (f) => [x + 14 * f + w * Math.sin(f * k * 6), G.H + 8 - (G.H + 22) * f] };
    });
  }
  let show = null, packets = [];
  function spring() {
    c.drawImage(branch.cv, branch.x, branch.y);
    const t = still() ? 99 : (performance.now() - opened) / 1000;
    if (G.spot) {   /* (the ground the firecrackers lie on: the road's own line, gone on; it thins away at its ends) */
      const T = G.spot, y = T.road ? G.roadY : T.y + 3;
      c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--line').trim() || '#6b6b6b';
      for (let x = T.x0; x < T.x1; x++) { const e = Math.min(x - T.x0, T.x1 - 1 - x); if (e > 9 || (e > 4 ? e % 3 : e % 2)) c.fillRect(x, y, 1, 1); }
    }
    branch.f.forEach((o, i) => {   /* (in flower one after another as the page opens) */
      const s = t * 5 - i * .55;
      if (s < 0) return;
      const d = sprite(s < 1.2 ? 'bud' : o.n, sg);
      c.drawImage(d, branch.x + o.x - (d.width >> 1), branch.y + o.y - (d.height >> 1));
    });
  }
  /* the red packets: one on the branch, one on the ground by the firecrackers */
  function hangPackets() {
    packets.forEach(cut); packets = [];
    const f = flow.getBoundingClientRect(), o = cv.getBoundingClientRect(), dx = o.left - f.left, dy = o.top - f.top, put = (x, y, thread) => packets.push(packet(flow, { x: dx + x * G.u, y: dy + y * G.u, u: G.u, thread, year, z: 3, sg, low: (G.H - y - 13 - thread) * G.u - 1 }));
    const tip = [[-66, 48], [-50, 44], [-37, 30], [-20, 27]].find(([x]) => 111 + x - 6 > branch.cut) || [-12, 30];
    put(branch.x + 111 + tip[0], branch.y + branch.oy + tip[1] + 1, 6);
    if (G.spot && G.spot.x1 - G.spot.x - G.spot.w > 12) put(G.spot.x1 - 8, (G.spot.road ? G.roadY : G.spot.y + 3) - 13, 0);
  }
  /* the lion (lion.js), on the cities' tops as on the high posts of its dance: it stands on one, rears, bows, or the
     traveller looks out from under its head and waves; then it leaps to the next, or down into the gap, along the road
     and up again. He is the one in front in it: as the page opens it waits on the road, he walks up, it lifts its head,
     and he is in; from then on he is not seen outside. So a city taken in hand is where the lion goes, to the road beside
     it, and he looks out there. While the firecrackers go off it rears and leaps all the time */
  let beast = null, dance = 0, glad = 0, post = 0, inside = false;   /* (post: where it stands, kept when the light or the window changes) */
  const perches = () => {
    const tops = home.tops();
    return G.icons.map((b, n) => {
      const rows = tops[n], mid = (b.x0 + b.x1) / 2, w = rows[0].length, top = (x) => { for (let y = 0; y < rows.length; y++) if (rows[y][x] && rows[y][x] !== '.') return y; return rows.length; };
      /* (where both pairs of its feet find a hold at one height, as high as there is; seen from the city's middle) */
      let best = null;
      for (let x = 9; x <= w - 9; x++) { const hold = (a, z) => { let h = 99; for (let k = a; k <= z; k++) if (k >= 0 && k < w) h = Math.min(h, top(k)); return h; }, l = hold(x - 9, x - 4), r = hold(x + 3, x + 8), y = Math.min(l, r), bad = y + Math.abs(l - r) * 2.5 + Math.abs(x - w / 2) * .3; if (!best || bad < best.bad) best = { x, y, bad }; }
      return { x: Math.round(mid - w / 2 + best.x), y: Math.round(b.y1 - rows.length + best.y) };
    });
  };
  async function lion() {
    const me = ++dance, all = ['stand', 'peek', 'leap', 'rear', 'walk', 'bow'].map((k) => strip('lion.' + k, sg)), [stand, peek] = await Promise.all(all.slice(0, 2));
    if (me !== dance) return;
    if (beast) beast.off = true;   /* (the one of the light before stays until this one is painted) */
    if (!G || !G.icons.length) return;
    const posts = perches(), n = posts.length, plan = [], gap = (k) => { const g = G.gaps[k]; return g && g.w > 40 ? { x: Math.round(g.x), y: G.roadY } : null; };
    let leap, rear, walk, bow, ready = false;   /* (until its other steps are painted it stands, and lets him in) */
    Promise.all(all).then((T) => { [, , leap, rear, walk, bow] = T; ready = true; });
    let i = Math.min(post, n - 1), { x, y } = inside || still() ? posts[i] : gap(0) || posts[i], flip = !inside, act = null, t0 = 0, turn = 0, way = 1, met = -1, merry = false, come = null;
    const stay = (T, times = 1, look = flip) => plan.push({ T, ms: T.ms * times, times, look });
    const jump = (X, Y, high = 0, ms = 1150) => plan.push({ T: leap, times: 1, fast: true, to: [X, Y], go: (a, f) => { const k = clamp((f - .17) / .61, 0, 1), up = high || 12 + Math.abs(X - a[0]) * .13; return [a[0] + (X - a[0]) * k, a[1] + (Y - a[1]) * k - up * 4 * k * (1 - k)]; }, ms });
    const trot = (X) => ({ T: walk, fast: true, to: [X, G.roadY], go: (a, f) => [a[0] + (X - a[0]) * f, G.roadY], ms: Math.max(300, Math.abs(X - x) * 46), times: 0 });
    /* (to the post beside: over the gap; or, going left, down into it and up again where it is wide enough) */
    const hop = (j) => { const d = Math.sign(j - i), g = gap(Math.min(i, j)), b = posts[j]; if (d < 0 && g) { jump(g.x - d * 5, G.roadY); plan.push({ trot: g.x + d * 5 }); } jump(b.x, b.y); post = i = j; };
    /* (to the city in hand, quickly: over the tops between, and down on the road beside it; where there is no room, on the top next to it) */
    const visit = (h) => {
      const left = h > 0 && (h === n - 1 || x <= posts[h].x), near = left ? h - 1 : h + 1, g = gap(left ? h - 1 : h), to = g || posts[near];
      if (!to) return;
      for (let j = i; j !== near && j !== h;) { j += Math.sign(near - j); if (j !== near) jump(posts[j].x, posts[j].y, 0, 760); }
      if (to.x !== x || to.y !== y) jump(to.x, to.y, 0, 860);
      post = i = near; stay(peek, 1, !left);
    };
    const enter = () => { come = null; inside = true; home.within(true); };
    /* he walks to it, under its head; where it has no room on the road he hops, and is in */
    const welcome = (t) => {
      const u = G.u, o = cv.getBoundingClientRect().left - flow.getBoundingClientRect().left, from = home.him(), to = o + (x - 7) * u, far = y === G.roadY && to > from;
      if (!far) home.greet();
      come = { t, from, to: far ? to : from, ms: far ? (to - from) / u * 15 : 330, far };
      return { T: stand, ms: Math.max(300, come.ms - 260), times: 0 };
    };
    const next = (t) => {
      if (!inside) return come ? { T: peek, ms: peek.ms, times: 1, fast: true } : welcome(t);
      if (!ready) return { T: stand, ms: 400, times: 0 };
      const h = home.hand(), now = glad > performance.now();
      /* (news: what was planned is dropped, and from the road it goes up to the nearest post) */
      if (h !== met || now !== merry) {
        plan.length = 0;
        if (h >= 0 && h !== met) visit(h);
        else if (h < 0 && (x !== posts[i].x || y !== posts[i].y)) { post = i = posts.reduce((a, q, k) => (Math.abs(q.x - x) < Math.abs(posts[a].x - x) ? k : a), 0); jump(posts[i].x, posts[i].y); }
        met = h; merry = now;
      }
      if (!plan.length) {
        turn++;
        if (now) { if (turn % 2) jump(x, y, 15); else stay(rear); }
        else if (h >= 0) { stay(stand); stay(turn % 2 ? rear : peek); }
        else {
          stay(stand); stay([rear, peek, bow, rear, peek][turn % 5]); if (turn % 2) stay(stand);
          if (n > 1) { if (i + way < 0 || i + way >= n) way = -way; hop(i + way); }
        }
      }
      let q = plan.shift();
      if (q.trot !== undefined) q = trot(q.trot);
      if (q.to && Math.abs(q.to[0] - x) > 1) flip = q.to[0] < x; else if (q.look !== undefined) flip = q.look;
      q.from = [x, y];
      return q;
    };
    /* (what it can break off at news: it goes on from where that act ends) */
    const ends = () => (act.T === stand ? 1 : act.T === rear || act.T === bow ? .78 : act.T === peek ? .84 : 0);
    beast = A.add((_, t) => {
      if (still()) { if (!inside) enter(); A.put(peek, peek.n >> 1, x, y, flip); return true; }
      if (inside && ready && act && (home.hand() !== met || glad > performance.now() !== merry)) { const e = ends(), f = (t - t0) / act.ms; if (f < e && (e === 1 || f > .22)) t0 = t - e * act.ms; }
      while (!act || t - t0 >= act.ms) { if (act && act.to) [x, y] = act.to; t0 = act && t - t0 < act.ms + 200 ? t0 + act.ms : t; act = next(t); beast.fast = !!act.fast; }
      const f = (t - t0) / act.ms, T = act.T, [X, Y] = act.go ? act.go(act.from, f) : [x, y];
      if (come) {
        const k = clamp((t - come.t) / come.ms, 0, 1);
        if (home.hand() >= 0 || (T === peek && f > .12)) enter();
        else if (come.far) home.him(come.from + (come.to - come.from) * k, k < 1 ? ['a', 'a2', 'b', 'b2'][Math.floor((come.to - come.from) * k / G.u / 2.5) % 4] : 'idle');
      }
      A.put(T, act.times ? Math.min(T.n - 1, Math.floor((f * act.times) % 1 * T.n)) : A.step(T, t - t0), X, Y, flip);
      return true;
    }, { over: true, fast: true });
  }
  /* the lanterns on the line, each swaying in its own time */
  async function lanterns() {
    const me = scene, T = await strip('spring.lantern', sg);
    if (me !== scene || !G) return;
    for (const q of G.hang) { const x = q.x + 5.5, y = q.y + 1; if (q.drop) S.add((c2) => { c2.fillStyle = '#a8691c'; c2.fillRect(Math.round(x - .5), y, 1, q.drop); }); S.play(T, { x, y: y + q.drop, from: (q.i * .37) % 1 }); }
  }

  /* ---------- the picture, and what moves in it ---------- */
  const draw = { christmas, newyear, spring }[id];
  function paint() { if (!G) return; c.clearRect(0, 0, cv.width, cv.height); draw(); }
  let scene = 0;   /* (which one stands: what is painted for one that has gone is not drawn, nor drawn twice) */
  function set() {
    if (!G) return;
    was = places(); scene++;
    S.clear();
    if (foot) { foot.away(); foot = null; }
    if (sg === 'night') S.stars();
    if (id === 'christmas') { strip('noel.team', sg).catch(() => {}); Promise.all([0, 1, 2].map((k) => strip('noel.dust', sg, k))).then((T) => { dust = T; }, () => {}); S.snow(sg); tree(); snowman(); }   /* (the sleigh painted first: it is the first to come) */
    if (id === 'newyear') rockets();
    if (id === 'spring') { lanterns(); loose(); lion(); hangPackets(); const had = show && show.stop(); show = G.spot ? crackerShow(flow, cv, G, sg, S, year, () => { glad = performance.now() + 6500; }) : null; if (had && show) show.el.focus({ preventScroll: true }); }
    paint();
  }
  /* (laid out again: all of it anew only where its size or its places have changed) */
  let was = '';
  const places = () => (G ? [...(branch ? [branch.x, branch.y] : []), ...(G.spot ? [G.spot.x, G.spot.y, G.spot.w] : []), ...(G.man ? [G.man.x, G.man.y] : [])].join() : '');
  const lay = (all) => { const sized = measure(); if (!G) return; if (sized) { gifts.forEach(cut); gifts = []; } if (all === true || sized || places() !== was) set(); else paint(); };
  home.wear(WEAR[id]);
  /* (in tasks of their own: a slow phone has the taps between) */
  requestAnimationFrame(() => setTimeout(() => {
    opened = performance.now(); measure(); paint();
    setTimeout(() => {
      set();
      if (id === 'christmas') nowAndThen(400, 60000, sleigh);
      if (id === 'newyear') { again(300); midnight(); }
      if (id === 'spring') { const bloom = setInterval(() => { paint(); if (performance.now() - opened > 5200) clearInterval(bloom); }, 160); }
    }, 30);
    flow.addEventListener('zl:laid', lay);
  }, 0));
  setInterval(() => { if (document.hidden || still()) return; beat++; paint(); }, BEAT[id]);
  document.addEventListener('zl:stage', () => { if (stageOf() === sg) return; sg = stageOf(); if (id === 'spring' && G) branchSet(); nameHat(); set(); });
  if (window.matchMedia) matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { S.rest(); if (A) A.rest(); lay(true); });
}

/* the line's points, about a unit apart, from its own words (M, H, V and C, absolute, all the home's line has): the
   browser's getPointAtLength takes a slow phone a third of a second for as many */
function pointsOf(d) {
  const out = [];
  let x = 0, y = 0;
  const line = (a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(a - x, b - y))); for (let i = 1; i <= n; i++) out.push({ x: x + (a - x) * i / n, y: y + (b - y) * i / n }); x = a; y = b; };
  for (const [, k, rest] of d.matchAll(/([MHVC])([^MHVC]*)/g)) {
    const v = (rest.match(/-?[\d.]+/g) || []).map(Number);
    if (k === 'M') { [x, y] = v; out.push({ x, y }); }
    else if (k === 'H') line(v[0], y);
    else if (k === 'V') line(x, v[0]);
    else for (let j = 0; j + 5 < v.length; j += 6) {
      const [x1, y1, x2, y2, x3, y3] = v.slice(j, j + 6), n = Math.ceil(Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2));
      for (let i = 1; i <= n; i++) { const t = i / n, m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, e = t * t * t; out.push({ x: a * x + b * x1 + c * x2 + e * x3, y: a * y + b * y1 + c * y2 + e * y3 }); }
      x = x3; y = y3;
    }
  }
  return out;
}

/* ---------- the traveller's hat ----------
   His own hat is the ink over his face (three rows: the brim, the crown's two), in every drawing of him. Dressed, those
   cells take the holiday's colours, some go and some rows are added over them; a drawing without his face (inside
   Boston's house, seen from behind) stays as it is. brim, low, top: a row's cells from its middle outward (x: -4..4),
   a letter a cell, '.' gone, ' ' as it was; over: the rows added over the crown, the lowest first */
const WEAR = {
  christmas: { pal: { '!': '#ea7a68', '"': '#c8352b', '#': '#8c211b', '$': '#dbe5ed', '%': '#a7bac9' },
    brim: '$$$$$$$$%', low: '.!"""""#.', top: '..!""""#.', over: ['...!"""$$', '......"$%'] },
  newyear: { pal: { '!': '#6c8cc4', '"': '#35568f', '#': '#223a66', '$': '#dfa032', '%': '#f5cf6b' },
    brim: '.%$$$$$$.', low: '..!"$"#..', top: '..!$""#..', over: ['...!"#...', '....$....', '...%%$...'] },
  spring: { pal: { '!': '#ea7a68', '"': '#c8352b', '#': '#8c211b', '$': '#dfa032', '%': '#f5cf6b' },
    brim: '%$$$$$$$%', low: '.!""%""#.', top: '..!"%"#..', over: ['...!"#...', '....%....'] },
};
for (const W of Object.values(WEAR)) {
  const kept = new Map();
  for (const k in W.pal) W.pal[k] = [1, 3, 5].map((i) => parseInt(W.pal[k].substr(i, 2), 16));
  W.rows = (rows) => {
    let out = kept.get(rows);
    if (out) return out;
    out = rows;
    const ey = rows.findIndex((r) => r.includes('e'));
    let b = ey, mid = -1;
    if (ey > 0) {
      const ex = rows[ey].indexOf('e');
      while (b >= 0 && /[.e]/.test(rows[b][ex])) b--;   /* (the brim: the first ink over his eyes) */
      const crown = b >= 2 ? rows[b - 2] : '', k = crown.slice(Math.max(0, ex - 4)).search(/k{5}/);
      if (k >= 0) mid = Math.max(0, ex - 4) + k + 2;
    }
    if (mid < 0) {   /* (his eyes shut, or his side to us: the hat by its shape, five cells over seven over eight or nine) */
      const at = (y, n0, n1) => [...(rows[y] || '').matchAll(/k+/g)].filter((m) => m[0].length >= n0 && m[0].length <= n1).map((m) => [m.index, m.index + m[0].length]);
      for (let y = 0; y + 2 < rows.length && mid < 0; y++) for (const [a, z] of at(y, 5, 5)) if (at(y + 1, 7, 7).some((q) => q[0] === a - 1) && at(y + 2, 8, 9).some((q) => q[0] <= a - 1 && q[1] >= z + 1)) { mid = a + 2; b = y + 2; }
      /* (one hop on the river is drawn without the hat's top row: given it back, then dressed) */
      const cut = mid < 0 && at(0, 7, 7)[0];
      if (cut && at(1, 8, 9).length) { out = W.rows(['.'.repeat(cut[0] + 1) + 'kkkkk' + '.'.repeat(rows[0].length - cut[0] - 6), ...rows]); kept.set(rows, out); return out; }
    }
    if (mid >= 0) {
      const w = rows[0].length, put = (row, over, own) => [...row].map((ch, x) => { const o = over[x - mid + 4]; return o === undefined || o === ' ' ? ch : own ? (ch === 'k' ? o : ch) : o === '.' ? ch : o; }).join('');
      const add = Math.max(0, W.over.length - (b - 2)), R = [...Array(add).fill('.'.repeat(w)), ...rows], at = b + add;
      R[at] = put(R[at], W.brim, true); R[at - 1] = put(R[at - 1], W.low, true); R[at - 2] = put(R[at - 2], W.top, true);
      W.over.forEach((o, i) => { R[at - 3 - i] = put(R[at - 3 - i], o, false); });
      out = R;
    }
    kept.set(rows, out); kept.set(out, out);
    return out;
  };
}
