// An inner page dressed for a holiday (when.js): its header (nav.js), the window behind its words, and its foot.
//   christmas  snow behind the words (its nearer flakes only beside the column), lying along the page's foot; a fir
//              with gifts to be opened at the foot's right, a snowman across from it; as the page opens, and every minute, the sleigh with its four reindeer comes through
//              the header and lets a gift down beside the column, on to the snow where the foot is in sight, or to the
//              window's foot (a phone's, with no room beside it: on top of a word or a picture, where it covers
//              none); pressed, it opens (surprise.js); left alone it fades before the next
//   newyear    now and then a few small bursts in the header and beside the column; by night more of them, and larger
//   spring     petals beside the column, from dusk paper lanterns rising; a string of firecrackers lying at the
//              foot, to be lit (crackers.js); a red packet hung in the header (a phone's: beside the page's word)
// The window's layer lies under everything the page has (z-index -1: the paper is the root's, so the body's own is
// taken off) and stays as the page scrolls; what stands at the foot is the page's. A page without the header (a
// photograph alone) is not dressed. Only the packet, the firecrackers and a gift take a pointer: a gift lying there, and
// beside the column one on its way.
import { TEAM, cut, drawPile, layer, pile, screenRatio, sprite, stageOf, still } from './art.js';
import { strip } from './film.js';
import { dressNav } from './nav.js';
import { nowAndThen, sky } from './sky.js';
import { crackerShow } from './crackers.js';
import { packet } from './packet.js';
import { present, surprise, under } from './surprise.js';

const PHONE = 1000;

export function dressInner({ id, year }) {
  const nav = dressNav(id), root = document.documentElement;
  if (!nav) return;
  const { hd } = nav, foot = document.querySelector('.if'), main = document.querySelector('.ip');
  const narrow = () => root.clientWidth < PHONE, ratio = () => window.devicePixelRatio || 1;
  let sg = stageOf(), packets = [], show = null, F = null;
  document.body.style.background = 'none';
  root.classList.add('hol-on');   /* (the header's own paper is off too until the page has gone under it: tokens.css) */
  const S = sky(document.body, { px: () => 1 / ratio(), cell: () => Math.max(1, Math.round((narrow() ? 1.6 : 2) * ratio())) / ratio(), before: document.body.firstChild, css: 'position:fixed;z-index:-1;height:100lvh;' });   /* (lvh: a phone's bars, coming and going, change nothing) */
  const N = sky(hd, { px: () => 1 / screenRatio(), cell: () => Math.max(1, Math.round(2 * screenRatio())) / screenRatio(), before: nav.under.nextSibling });

  /* (the snow again, in the header alone: scrolled, the header has its paper back, and without this the snow would stop
     round his name in a block. The same drawing on the same clock, so no seam is seen, and none before that either. Not hidden till then: what is
     hidden is moved by the page itself, frame by frame) */
  const slot = document.createElement('div');
  slot.className = 'hol'; slot.style.cssText = 'position:absolute;inset:0;clip-path:inset(0);pointer-events:none';
  if (id === 'christmas') hd.insertBefore(slot, hd.firstChild);
  const O = id === 'christmas' ? sky(slot, { px: () => 1 / ratio(), cell: () => S.u, css: 'position:fixed;height:100lvh;' }) : null;

  /* (a gift's own layer, over the page, so it can be pressed on its way: beside the column, where no word is. A
     phone's comes down behind the words, in the window's layer) */
  const A = sky(document.body, { px: () => 1 / ratio(), cell: () => S.u, before: S.el.nextSibling, css: 'position:fixed;z-index:5;height:100lvh;' });

  /* the column's edges in the window's cells, and the room beside it */
  function column() {
    const r = main.getBoundingClientRect(), k = S.el.offsetWidth / (S.el.getBoundingClientRect().width || 1);
    return [r.left * k / S.u, r.right * k / S.u];
  }
  let sown = 0;   /* (the light may change again before the petals are painted) */
  function weather() {
    S.clear();
    const [a, b] = column(), beside = a > 24, out = (x) => x < a - 6 || x > b + 6, side = (i, R, w = 0) => (i % 3 ? b + 6 + R() * Math.max(4, S.W - b - 12 - w) : 4 + R() * Math.max(4, a - 14 - w));
    if (sg === 'night' && beside) S.stars(3200, .9, (x) => out(x));
    if (id === 'christmas') {
      const thin = (f, near) => (out(f * S.W) ? 1 : near ? (beside ? 0 : .3) : beside ? .4 : .75);
      O.clear(); S.snow(sg, thin); O.snow(sg, thin);
    }
    if (id === 'spring') {
      const me = ++sown;
      Promise.all([0, 1].map((k) => strip('spring.petal', sg, k))).then((T) => { if (me === sown) S.drift(beside ? (sg === 'night' ? 6 : 13) : 6, 26, (i, R) => { const x = beside ? side(i, R, 10) : R() * S.W, v = 7 + R() * 4, a = 4 + R() * 4, w = 1.1 + R() * .8, p = R() * 6, s = (S.H + 8) / v; return { T: T[i % 2], s, at: (f) => { const q = f * s * w + p; return [x - 6 * f + a * Math.sin(q), -4 + (S.H + 8) * f - a * .28 * Math.cos(2 * q)]; } }; }); });
      if (sg !== 'day') S.drift((sg === 'night' ? 1 : .4) * (beside ? 11 : 5), 88, (i, R) => { const far = i % 3 !== 0, x = beside ? side(i, R, 14) : S.W * (.55 + .4 * R()), v = far ? 6 + R() * 2 : 9 + R() * 3, w = 1 + R() * 3; return { cv: sprite(far ? 'skyfar' : 'sky', sg), s: (S.H + 24) / v, gone: .04, show: beside ? 1 : .8, at: (f) => [x + w * Math.sin(f * 9), S.H + 8 - (S.H + 22) * f] }; });
    }
  }

  /* ---------- the page's foot: a canvas as wide as the window, on the page's last line ---------- */
  const slip = document.createElement('div'), fc = layer(-1), c = fc.getContext('2d');
  slip.className = 'hol'; slip.style.cssText = 'position:relative;height:0;pointer-events:none';
  function feet() {
    if (!foot || id === 'newyear') return;
    if (!slip.isConnected) { slip.append(fc); foot.append(slip); }
    const dpr = screenRatio(), u = Math.max(1, Math.round((narrow() ? 1.6 : 2) * dpr)) / dpr, r = slip.getBoundingClientRect(), k = r.width ? slip.offsetWidth / r.width : 1, body = document.getElementById('inner').getBoundingClientRect();
    const W = Math.floor(body.width * k / u), H = 84, bottom = (body.bottom - r.top) * k, px = (v) => Math.round(v * dpr) / dpr, left = px((body.left - r.left) * k), top = px(bottom - H * u);
    fc.width = W; fc.height = H; fc.style.left = left + 'px'; fc.style.top = top + 'px'; fc.style.width = W * u + 'px'; fc.style.height = H * u + 'px';
    const ox = body.left * k + left - (body.left * k), at = (q) => ({ x0: ((q.left - r.left) * k - ox) / u, x1: ((q.right - r.left) * k - ox) / u, y0: ((q.top - r.top) * k - top) / u, y1: ((q.bottom - r.top) * k - top) / u });
    const words = [...foot.querySelectorAll('.f0, .f1 > span')].concat([...document.querySelectorAll('.ring a')]).map((el) => { const q = document.createRange(); q.selectNodeContents(el); return at(q.getBoundingClientRect()); }).filter((w) => w.x1 > w.x0 && w.y1 > 0);
    const col = at(foot.getBoundingClientRect()), low = words.filter((w) => w.y1 > H - 40);
    F = { u, W, H, k, dpr, words, col, pile: pile(W, (i) => Math.min(narrow() ? 13 : 17, ...low.map((w) => (i > w.x0 - 6 && i < w.x1 + 6 ? H - w.y1 - 3 : 99))), narrow() ? 7 : 9, 2), spot: null };
    /* the fir or the firecrackers: beside the column, or right of the footer's words where they leave it room */
    if (id === 'spring') {
      /* (beside the column where there is ground for it; else along the page's last line, right of the footer's words) */
      const aside = W - col.x1 > 74, y = H - 5, from = aside ? Math.round(col.x1) + 16 : Math.round(Math.max(0, ...words.filter((q) => q.y1 > y - 9).map((q) => q.x1))) + 14, w = Math.min(130, W - from - (aside ? 14 : 8));
      if (w > 34) F.spot = { x: from, y: y - 2, w, deep: 7, x0: from - 12, x1: Math.min(W, from + w + 8) };
    }
    else for (const h of [56, 44, 36]) {
      const w = Math.round(h * .72) + 4, base = H - 5, aside = W - col.x1;
      if (F.spot) break;
      if (aside >= w + 6) F.spot = { x: Math.round(col.x1 + aside / 2), y: base, H: h };
      else { const x1 = W - 2, x0 = x1 - w; if (h < 50 && !words.some((q) => q.x1 > x0 - 2 && q.x0 < x1 && q.y1 > base - h - 4)) F.spot = { x: Math.round(x1 - w / 2), y: base, H: h }; }
    }
    draw(); tree(); snowman();
    if (id === 'spring') { const had = show && show.stop(); show = F.spot ? crackerShow(slip, fc, F, sg, S, year) : null; if (show) show.cv.style.zIndex = -1; if (had && show) show.el.focus({ preventScroll: true }); }
  }
  function draw() {
    if (!F) return;
    c.clearRect(0, 0, F.W, F.H);
    if (id === 'christmas') {
      drawPile(c, 0, F.H, F.pile, sg);
    } else if (F.spot) {   /* (the ground the string lies on: a line that thins away at its ends) */
      const T = F.spot; c.fillStyle = getComputedStyle(root).getPropertyValue('--line').trim() || '#6b6b6b';
      for (let x = T.x0; x < T.x1; x++) { const e = Math.min(x - T.x0, T.x1 - 1 - x); if (e > 9 || (e > 4 ? e % 3 : e % 2)) c.fillRect(x, T.y + 3, 1, 1); }
    }
  }
  /* the fir at the foot, a canvas of its own size: its lamps come and go while it is in sight, eight pictures a second */
  const fir = layer(-1), fq = fir.getContext('2d'); let T = null, at = -1, foots = null;
  async function tree() {
    if (foots) { foots.away(); foots = null; }
    if (id !== 'christmas' || !F || !F.spot) { T = null; fir.remove(); return; }
    const { x, y, H } = F.spot, S0 = sg, F0 = F, film = await strip('noel.fir', sg, H);
    if (S0 !== sg || F0 !== F) return;
    T = film; at = -1; fir.width = T.w; fir.height = T.h; fc.after(fir);
    fir.style.left = parseFloat(fc.style.left) + (x + T.ox) * F.u + 'px'; fir.style.top = parseFloat(fc.style.top) + (y + T.oy) * F.u + 'px'; fir.style.width = T.w * F.u + 'px'; fir.style.height = T.h * F.u + 'px';
    const X = parseFloat(fc.style.left), Y = parseFloat(fc.style.top) + (y - 7) * F.u, low = (F.H - y - 2) * F.u - 1;
    if (foots) foots.away();
    foots = under(slip, [[1, X + (x + T.ox + 4) * F.u, Y, low], ...(H > 40 ? [[0, X + (x + 6) * F.u, Y, low]] : [])], { u: F.u, sg, z: 2, open: openGift });
    glow();
  }
  function glow() {
    if (!T) return;
    const i = still() ? 0 : Math.floor(performance.now() / T.ms % 1 * T.n);
    if (i === at) return;
    at = i; fq.clearRect(0, 0, T.w, T.h); fq.drawImage(T.cv, i * T.w, 0, T.w, T.h, 0, 0, T.w, T.h);
  }
  /* a snowman in the snow on the other side of the column, or between it and the fir */
  const man = layer(-1), mq = man.getContext('2d'); let M = null, mt = -1;
  async function snowman() {
    M = null; man.remove();
    if (id !== 'christmas' || !F) return;
    const S0 = sg, F0 = F, words = F.words, free = (x) => x > 15 && x < F.W - 15 && (!F.spot || Math.abs(x - F.spot.x) > F.spot.H * .36 + 16) && !words.some((q) => q.x1 > x - 14 && q.x0 < x + 14 && q.y1 > F.H - 44);
    const x = [Math.round(F.col.x0 / 2), Math.round(F.col.x1 + 20), ...Array.from({ length: 30 }, (_, i) => F.W - 17 - i * 6)].find((v, i) => (i || F.col.x0 > 34) && free(v));
    if (x === undefined) return;
    const film = await strip('noel.snowman', sg);
    if (S0 !== sg || F0 !== F) return;
    M = film; mt = -1; man.width = M.w; man.height = M.h; fc.before(man);   /* (behind the snow's edge: it stands in it) */
    man.style.left = parseFloat(fc.style.left) + (x + M.ox) * F.u + 'px'; man.style.top = parseFloat(fc.style.top) + (F.H - Math.max(2, F.pile[x] - 3) + M.oy) * F.u + 'px'; man.style.width = M.w * F.u + 'px'; man.style.height = M.h * F.u + 'px';
    wave();
  }
  function wave() { if (!M) return; const i = still() ? 0 : Math.floor(performance.now() / M.ms % 1 * M.n); if (i !== mt) { mt = i; mq.clearRect(0, 0, M.w, M.h); mq.drawImage(M.cv, i * M.w, 0, M.w, M.h, 0, 0, M.w, M.h); } }
  let near = false;
  if (foot && window.IntersectionObserver) new IntersectionObserver((l) => { near = l[l.length - 1].isIntersecting; }).observe(foot);
  if (id === 'christmas') setInterval(() => { if (near && !document.hidden && !still()) { glow(); wave(); } }, 125);

  /* ---------- the sleigh: down into the header between his name and the light, and up out of it; a phone's header
     has no such room, so there it goes under the header, behind the page's words ---------- */
  function sleigh() {
    const [a0, b0] = nav.room(), a = a0 / N.u + 8, b = b0 / N.u - 8, w = TEAM.w, sm = (v) => { const q = Math.max(0, Math.min(1, v)); return q * q * (3 - 2 * q); }, [ca, cb] = column();
    const head = hd.offsetHeight * (S.el.getBoundingClientRect().width ? hd.getBoundingClientRect().height / hd.offsetHeight * (S.el.offsetWidth / S.el.getBoundingClientRect().width) : 1) / S.u;
    const beside = ca > 26, place = (left) => Math.round(left ? 10 + Math.random() * (ca - 28) : cb + 8 + Math.random() * (S.W - cb - 34));
    let tx = beside ? place(Math.random() < .3) : 0;
    const down = beside && landing(tx); if (down && F.spot && Math.abs(down.x - F.spot.x) < F.spot.H * .36 + 12) tx = place(true);   /* (not on to the fir) */
    const drop = () => {
      const open = (k, el) => openGift(k, el, true), glide = .3;
      if (!beside) {
        const T = stand(), y0 = scrollY;
        if (!T) return { to: [Math.round(S.W * (.6 + .3 * Math.random())), S.H + 24], glide, open };
        return { to: [Math.round(T.x / S.u), Math.round(T.y / S.u)], glide, open, land: (k) => {
          const P = Math.abs(scrollY - y0) < 3 ? T : stand(T);   /* (the page has gone on under it: the next place) */
          if (P) { lies({ host: document.body, left: P.x - 4.5 * S.u, top: P.y + scrollY - 9 * S.u, u: S.u, k, sg, z: 4, open: (el, all) => openGift(k, el, all) }); }
        } };
      }
      const L = landing(tx), y1 = L ? L.y : S.H - 1;
      return { to: [tx, y1], glide, open, land: (k) => {
        const put = L ? { host: slip, left: parseFloat(fc.style.left) + (L.x - 4) * F.u, top: parseFloat(fc.style.top) + (F.H - F.pile[L.x] - 7) * F.u, u: F.u, low: (F.pile[L.x] - 2) * F.u - 1 } : { host: document.body, left: (tx - 4) * S.u, top: S.el.offsetHeight - 9 * S.u - 1, u: S.u, css: 'fixed' }; lies({ ...put, k, sg, z: 5, open: (el, all) => openGift(k, el, all) });
      } };
    };
    if (b - a > w + 30) {
      const x0 = a - 30, x1 = b - w + 34, h = TEAM.h, y = (f) => { const x = x0 + (x1 - x0) * f; return 4 - (h + 6) * (1 - sm((x - x0) / 34)) - (h + 6) * sm((x - (b - w)) / 32) + 1.4 * Math.sin(f * 12); };
      const ms = Math.max(3200, (x1 - x0) / 38 * 1000);
      /* (let go in the header's layer, it falls in the window's) */
      N.fly(sg, (f) => [x0 + (x1 - x0) * f, y(f)], ms, [{ f: .3 + Math.random() * .5, go: (x) => { const r = hd.getBoundingClientRect(), k = S.el.offsetWidth / (S.el.getBoundingClientRect().width || 1); A.gift(sg, (r.left * k) / S.u + x * N.u / S.u, head - 6, drop()); } }]);
    } else { const y0 = lane(head); S.fly(sg, (f) => [-w + (S.W + w) * f, y0 + 1.5 * Math.sin(f * 9)], (S.W + w) / 44 * 1000, [{ ...drop(), f: .3 + Math.random() * .45 }]); }
  }
  function openGift(k, el, all) { const r = (el.firstElementChild || el).getBoundingClientRect(); surprise(r.left + r.width / 2, r.bottom, S.u, k, sg, all); }
  /* where a phone's sleigh goes: the first height under the header, in the window's upper half, where no word stands;
     where none is high enough, the highest there is */
  function lane(head) {
    const k = S.el.offsetWidth / (S.el.getBoundingClientRect().width || 1), need = TEAM.h - 3, T = words(120).map((q) => [q.t * k / S.u, q.b * k / S.u]).filter((q) => q[1] > head).sort((p, q) => p[0] - q[0]);
    let y = head, best = [0, head];
    for (const [t, b] of T) { if (y > S.H * .5) break; if (t - y > best[0]) best = [t - y, y]; if (t - y >= need) break; y = Math.max(y, b); }
    return Math.round(best[1] + (Math.min(best[0], need + 12) - TEAM.h) / 2);
  }
  /* the gifts that lie there, taken away when the page's own places have changed */
  let gifts = [];
  function lies(how) { const q = present(how.host, { ...how, gone: () => { gifts = gifts.filter((p) => p !== q); } }); gifts.push(q); return q; }
  /* on a phone: a word or a picture in sight with room over it for a gift and a finger, no link of its own: its middle
     and its foot there, in the window's px; any of them, or the one nearest to a place */
  function stand(near) {
    const all = words(900), w = 18, h = 9 * S.u + 14, top = hd.getBoundingClientRect().bottom + 40, T = [];
    for (const q of all) {
      if (q.link || q.t < top || q.t > innerHeight - 12 || q.r - q.l < 24) continue;
      for (let i = 0; i < 6; i++) { const x = q.l + 10 + Math.random() * (q.r - q.l - 20), y = q.t - 1; if (x > w && x < root.clientWidth - w && !all.some((p) => p !== q && p.r > x - w && p.l < x + w && p.b > y - h && p.t < y + (p.link ? 12 : 0))) { T.push({ x, y }); break; } }
    }
    if (!T.length) return null;
    return near ? T.sort((p, q) => Math.hypot(p.x - near.x, p.y - near.y) - Math.hypot(q.x - near.x, q.y - near.y))[0] : T[Math.floor(Math.random() * T.length)];
  }
  /* the first words and pictures of the page, in the window's px */
  function words(most) {
    const out = [], all = [main, ...document.querySelectorAll('.ring, .if')].flatMap((el) => [...el.querySelectorAll('*:not(.hol, .hol *)')]);
    for (const n of all.slice(0, most)) {
      if (n.childElementCount && !/^(P|H1|H2|A|BUTTON|SVG)$/i.test(n.tagName) || n.closest('.sr') || n.querySelector(':scope > .sr')) continue;   /* (.sr: words for the ear alone) */
      const q = document.createRange(); if (n.childNodes.length) q.selectNodeContents(n);
      const r = (n.childNodes.length ? q : n).getBoundingClientRect();
      if (r.width && r.height) out.push({ l: r.left, r: r.right, t: r.top, b: r.bottom, link: !!n.closest('a, button, input, label, summary') });
    }
    return out;
  }
  /* the snow at the foot, where it is in sight, under a place in the window */
  function landing(tx) {
    if (!F) return null;
    const r = fc.getBoundingClientRect(), o = S.el.getBoundingClientRect(), k = S.el.offsetWidth / (o.width || 1), x = Math.round((tx * S.u / k + o.left - r.left) / (r.width / F.W));
    if (r.bottom > o.bottom + 4 || !(x > 5 && x < F.W - 5)) return null;
    return { x, y: ((r.bottom - o.top) * k - (F.pile[x] - 2) * r.height / F.H * k) / S.u };
  }

  /* ---------- the red packet: in the header where there is room, or beside the page's word ---------- */
  function hangPacket() {
    packets.forEach(cut); packets = [];
    const [a, b] = nav.room(), dpr = screenRatio(), u = Math.max(1, Math.round(2 * dpr)) / dpr;
    if (b - a > 110) { const x = Math.round(a + (b - a) * .62); nav.keep(x - 12 * u, x + 12 * u); packets.push(packet(hd, { x, y: 4, u, thread: 7, year, z: 4, sg })); return; }
    nav.keep();
    const m = main.getBoundingClientRect(), y = hd.getBoundingClientRect().height + 12, x = m.right - 24;
    if (!words(500).some((r) => r.r > x - 20 && r.l < x + 24 && r.b + scrollY > y - 2 && r.t + scrollY < y + 40)) packets.push(packet(document.body, { x, y, u, thread: 3, year, z: 4, sg }));
  }

  function fires() {
    const [a0, b0] = nav.room(), [a, b] = column(), night = sg === 'night', col = () => Math.floor(Math.random() * 4);
    if (b0 - a0 > 90) for (let i = 0; i < (night ? 4 : 3); i++) N.pop((a0 + (b0 - a0) * (.2 + .2 * i + .06 * Math.random())) / N.u, 14, 12, [0, 2, 1, 3][i], i * 650);
    const beside = a > 40, k = night ? 7 : 4;
    for (let i = 0; i < k; i++) { const r = Math.min(night ? 26 : 20, beside ? a / 2 - 4 : 18), x = beside ? (i % 2 ? b + (S.W - b) * (.4 + .3 * Math.random()) : a * (.3 + .3 * Math.random())) : S.W * (.72 + .14 * Math.random()); S.pop(x, S.H * (.18 + .1 * i * Math.random() + .06 * i), r < 20 ? 16 : r < 26 ? 20 : 26, i ? col() : 0, 500 + i * 700); }
  }

  function all() { sg = stageOf(); weather(); feet(); if (id === 'spring') hangPacket(); }
  const size = () => { const new2 = S.fit(); N.fit(); A.fit(); if (O) O.fit(); return new2; };
  requestAnimationFrame(() => setTimeout(() => {
    size(); all();
    if (id === 'christmas') nowAndThen(900, 60000, sleigh);
    if (id === 'newyear') nowAndThen(900, 45000, fires);
  }, 0));
  /* (again when the window's size or the page's own height has changed: a list opened, pictures come in) */
  let t = 0, tall = 0;
  const later = () => { clearTimeout(t); t = setTimeout(() => { const h = main.offsetHeight; if (!size() && Math.abs(h - tall) < 2) return; tall = h; gifts.forEach(cut); gifts = []; all(); }, 180); };
  addEventListener('resize', later);
  if (window.ResizeObserver) new ResizeObserver(() => { if (!tall) tall = main.offsetHeight; else if (Math.abs(main.offsetHeight - tall) > 1) later(); }).observe(main);
  document.addEventListener('zl:stage', () => { if (stageOf() !== sg) all(); });
  if (window.matchMedia) matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { S.rest(); N.rest(); A.rest(); all(); });
}
