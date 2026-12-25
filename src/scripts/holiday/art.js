// The holidays' pixel art and what draws it: small drawings as rows of letters, each letter a colour of its palette
// (by day; dusk and night name only what differs), lit from the upper left in three or four flat shades, as the
// home's own (DESIGN.md, "Pixel art"). A drawing is painted once a stage of the light onto a canvas of one pixel a
// cell, and laid down whole cells at a time.
const RED = { h: '#ea7a68', r: '#c8352b', d: '#8c211b' };
const FUR = { w: '#e6eef4', W: '#a7bac9' }, FURN = { w: '#e8edf2', W: '#9fb0c0' };
const GOLD = { y: '#f5cf6b', g: '#dfa032', G: '#a8691c' };

export const ART = {
  /* Christmas */
  santa: { rows: [
    '.....rrrr...',
    '...hrrrrrr..',
    '..hhrrrrrrd.',
    '.hh.hrrrrrd.',
    'ww..hrrrrrdd',
    'wwW.hrrrrrdd',
    '.WWwwwwwwwwW',
    '...wwwwwwwWW'], pal: { ...RED, ...FUR }, night: FURN },
  gift: { rows: [
    '..yy.yy..',
    '..y.y.y..',
    '...yGy...',
    'hhhhyrrrd',
    'hrrryrrdd',
    '.hrryrrd.',
    '.hrryrrd.',
    '.hrryrrd.',
    '.rrrGrdd.'], pal: { ...RED, ...GOLD } },
  /* (what a gift may hold: surprise.js) */
  cane: { rows: [
    '..rwwr..',
    '.rrwwrr.',
    '.wr..rw.',
    '.ww..ww.',
    '.....wr.',
    '.....rr.',
    '.....rw.',
    '.....ww.',
    '.....wr.',
    '.....rr.',
    '.....rw.',
    '.....ww.'], pal: { r: '#c8352b', w: '#f3dcd8' } },
  ginger: { rows: [
    '...bbbbb...',
    '..bbbbbbo..',
    '..bkbbkbo..',
    '..bbbbbbo..',
    '...bwwbo...',
    '.bbbbbbbbb.',
    'bbbbbrbbbbo',
    'wb.bbbbo.bw',
    '...bbrbo...',
    '..bbbbbbo..',
    '..bbo.bbo..',
    '..www.www..'], pal: { b: '#b9763f', o: '#8a522a', k: '#3a2214', w: '#f6ead8', r: '#c8352b' } },
  snowman: { rows: [
    '...kkkkk...',
    '...krrrk...',
    '..kkkkkkk..',
    '...wwwwW...',
    '..wwkwkwW..',
    '..wwwoowW..',
    '...rrrrr...',
    '..wwwwrrW..',
    '.wwwwkwrWW.',
    '.wwwwwwwWW.',
    '.wwwwkwwWW.',
    '..wwwwwWW..'], pal: { k: '#2e3440', r: '#c8352b', w: '#e9f1f6', W: '#a9bccb', o: '#e88a3c' } },
  bell: { rows: [
    '..rr...rr..',
    '..rrr.rrr..',
    '....rrr....',
    '....hyg....',
    '...hyygg...',
    '..hyyyygg..',
    '..hyyyygg..',
    '..hyyyygg..',
    '.hyyyyyggG.',
    'ggggggggggG',
    '....kkk....'], pal: { ...GOLD, h: '#fff3cf', r: '#c8352b', k: '#7a4a18' } },
  bear: { rows: [
    '.bb.....bo.',
    'blbbbbbbblo',
    '.bbbbbbbbo.',
    '.bkbbbbkbo.',
    '.bbllkllbo.',
    '..bbllllo..',
    '...rrrrr...',
    '.bbbrbrbbo.',
    'bbbbbbbbbbo',
    'bo.bllllo.o',
    '..bbbbbbo..',
    '.lloo..lloo'], pal: { b: '#b9804c', o: '#85562f', l: '#ecd0a8', k: '#2e1c12', r: '#c8352b' } },
  goldstar: { rows: [
    '.....h.....',
    '.....h.....',
    '....hyg....',
    '....hyg....',
    'hhhhyyyyyyg',
    '.hhyyyyygg.',
    '..hyyyygg..',
    '..hyyyyyg..',
    '.hyyyggyyg.',
    '.hyg...ggG.',
    '.g.......G.'], pal: { ...GOLD, h: '#fff0b8' } },
  /* New Year */
  party: { rows: [
    '...yyg...',
    '...ygG...',
    '....b....',
    '...hbB...',
    '...gbB...',
    '..hbgbB..',
    '..bbbgB..',
    '.hgbbbgB.',
    '.bbgbbbB.',
    'yyggggggG'], pal: { ...GOLD, h: '#6c8cc4', b: '#35568f', B: '#223a66' }, night: { h: '#8fb0e6', b: '#4d74b8', B: '#34548c' } },
  /* the Spring Festival */
  lantern: { rows: [
    '....yyg....',
    '..hrrrrrd..',
    '.hrhrrdrrd.',
    'hrhrrrrdrrd',
    'hrhrrrrdrrd',
    'hrhrrrrdrrd',
    'hrhrrrrdrrd',
    '.hrhrrdrrd.',
    '..rrrrrdd..',
    '....ygg....',
    '.....g.....',
    '....ygG....',
    '....g.G....',
    '....g.G....'], pal: { ...RED, ...GOLD }, dusk: { h: '#ffb27a', r: '#d8402f', d: '#982a1e' }, night: { h: '#ffd08a', r: '#ee6a3e', d: '#b23a26' } },
  /* (the small one: a phone's header has no room for the other over his name) */
  lamp: { rows: [
    '..yyg..',
    '.hrrrd.',
    'hrhrrdd',
    'hrhrrdd',
    '.hrrrd.',
    '..ygg..',
    '...g...'], pal: { ...RED, ...GOLD }, dusk: { h: '#ffb27a', r: '#d8402f', d: '#982a1e' }, night: { h: '#ffd08a', r: '#ee6a3e', d: '#b23a26' } },
  /* (the god of wealth's hat: two gold wings, a gold bead at its brow) */
  caishen: { rows: [
    '......y......',
    '.....ygy.....',
    '....hrrrd....',
    '...hrrgrrd...',
    '.y.hrgygrd.y.',
    'yyghrrgrrdgyy',
    '.gyyyrrrdyyg.',
    '...gygygyg...'], pal: { ...RED, ...GOLD } },
  packet: { rows: [
    'hhrrrrrrd',
    'hrrrrrrrd',
    'yrrrrrrry',
    'ryyrrryyr',
    'hrryyyrrd',
    'hrrygyrrd',
    'hrryyyrrd',
    'hrrrrrrrd',
    'hrrrgrrrd',
    'hrrgygrrd',
    'hrrrgrrrd',
    'hrrrrrrrd',
    'ddddddddd'], pal: { ...RED, ...GOLD }, night: { h: '#ff9a7e', r: '#dd4334', d: '#a32c22' } },
  /* (a paper lantern let go into the night, its flame at its foot) */
  sky: { rows: [
    '..looo..',
    '.lloood.',
    'lllooodd',
    'lllooodd',
    'llfooodd',
    '.lfffod.',
    '.lfffod.',
    '..bffb..'], pal: { l: '#ffd58a', o: '#f7a24b', d: '#d56f33', f: '#fff3cf', b: '#8c4a22' }, day: { l: '#ffe2ad', o: '#f5b160', d: '#dd8a45' } },
  skyfar: { rows: ['.lo.', 'lood', 'lffd', '.fb.'], pal: { l: '#e8b46c', o: '#d98c44', d: '#a9592b', f: '#ffe2a0', b: '#7a4322' }, day: { l: '#ffe2ad', o: '#f5b160', d: '#dd8a45' } },
  blossom: { rows: [
    '..hhp..',
    '..hpp..',
    'hhpppmm',
    'hppyppm',
    '.ppypm.',
    '.hp.pm.',
    '.pp.mm.'], pal: { h: '#f6a9a6', p: '#dd5a5f', m: '#ab2f3d', y: '#f5cf6b' } },
  floret: { rows: ['.hp..', 'hpp.p', '.pypm', '.pmm.', 'pp.m.'], pal: { h: '#f6a9a6', p: '#dd5a5f', m: '#ab2f3d', y: '#f5cf6b' } },
  bud: { rows: ['.h.', 'hpm', '.mk'], pal: { h: '#f6a9a6', p: '#c9404c', m: '#97263a', k: '#4a372f' }, night: { k: '#8a7468' } },
};

/** the New Year's pennants (light, middle, dark) */
export const FLAGS = [['#f5cf6b', '#dfa032', '#a8691c'], ['#6c8cc4', '#35568f', '#223a66'], ['#ef9c86', '#d4593f', '#97392a']];
export const FLAGSN = [['#f9d988', '#e2a93b', '#a8691c'], ['#8fb0e6', '#4d74b8', '#34548c'], ['#f3a893', '#dd6b52', '#9f4334']];
/** snow by the light: the drift's top edge, its body and shade, and the flakes near and far */
export const SNOW = {
  day: { top: '#a9bfce', body: '#dbe7ef', shade: '#c4d5e1', near: '#94aec3', far: '#c3d3df' },
  dusk: { top: '#ffffff', body: '#fffaf2', shade: '#cdbfae', near: '#ffffff', far: '#cfc0ac' },
  night: { top: '#f3f6f9', body: '#c9d5e0', shade: '#8a9bad', near: '#dfe7ee', far: '#6c7a8a' },
};

export const stageOf = () => document.documentElement.getAttribute('data-stage') || 'day';
/** the screen's own ratio (the big-screen mode zooms the page: scripts/early.js keeps the browser's) */
export const screenRatio = () => (window.__wide && window.__wide.dpr ? window.__wide.dpr() : window.devicePixelRatio || 1);
const calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
export const still = () => calm.matches;

const made = new Map();
/** a drawing on its own canvas, a pixel a cell: name, the stage, colours over its own (kept by key), mirrored */
export function sprite(name, sg, over, key = '', flip = false) {
  const id = `${name}|${sg}|${key}|${flip ? 1 : 0}`;
  let cv = made.get(id);
  if (cv) return cv;
  const A = ART[name], P = { ...A.pal, ...(A[sg] || {}), ...(over || {}) };
  cv = document.createElement('canvas');
  cv.width = Math.max(...A.rows.map((r) => r.length)); cv.height = A.rows.length;
  const c = cv.getContext('2d');
  A.rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (P[row[x]]) { c.fillStyle = P[row[x]]; c.fillRect(flip ? cv.width - 1 - x : x, y, 1, 1); } });
  made.set(id, cv);
  return cv;
}
/** take an element away with its animations: one left running on an element that is gone keeps the whole page at work,
    frame by frame (measured: 3% of a desk's main thread, 15% and more of a phone's) */
export function cut(el) {
  if (!el) return;
  if (el.getAnimations) el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  el.remove();
}
/** said for a screen reader by a line that is always there: one that comes with its words is often not read; ok: still so */
let ear = null;
export function tell(words, ok = () => true) {
  if (!ear) { ear = document.createElement('div'); ear.setAttribute('role', 'status'); ear.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'; document.body.append(ear); }
  ear.textContent = ''; if (words) setTimeout(() => { if (ok()) ear.textContent = words; }, 150);
}
export const empty = (el) => [...el.children].forEach(cut);
export function cells(c, list, colour) { c.fillStyle = colour; for (const [x, y, w = 1, h = 1] of list) c.fillRect(x, y, w, h); }
/** seeded, so a drawing is the same on every visit */
export function rng(a) {
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
/** a canvas of the holiday's: out of the way of every pointer and reader, cells kept square */
export function layer(z = 0) {
  const cv = document.createElement('canvas');
  cv.className = 'hol';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = `position:absolute;pointer-events:none;image-rendering:pixelated;z-index:${z}`;
  return cv;
}
/** what the name wears, by the holiday: its drawing, and its place in the name's cells from the z's upper left */
export const HATS = {
  christmas: { art: 'santa', x: -3, y: -7 },
  newyear: { art: 'party', x: -1, y: -9 },
  spring: { art: 'caishen', x: -3, y: -7 },
};
/** the hat, on a canvas of the name's cells (u: a cell in the name's px): { cv, x, y } in cells from the z's corner */
export function hat(id, sg, cv) {
  const H = HATS[id], S = [[H.art, H.x, H.y], ...(H.more || [])].map(([n, x, y]) => ({ s: sprite(n, sg), x, y }));
  const x0 = Math.min(...S.map((q) => q.x)), y0 = Math.min(...S.map((q) => q.y));
  cv.width = Math.max(...S.map((q) => q.x + q.s.width)) - x0; cv.height = Math.max(...S.map((q) => q.y + q.s.height)) - y0;
  const c = cv.getContext('2d');
  S.forEach((q) => c.drawImage(q.s, q.x - x0, q.y - y0));
  return { x: x0, y: y0 };
}

/* ---------- drawings made by rule ---------- */
/** a gift's paper: red, green, blue */
export const PAPER = [{}, { h: '#8fcf8a', r: '#3f8a4f', d: '#275c39' }, { h: '#9dbde8', r: '#44709f', d: '#2c4a72' }];
export const gift = (sg, k) => sprite('gift', sg, PAPER[k % 3], `p${k % 3}`);

/** the sleigh's drawing (noel.js team): its size, where in it the sleigh begins, and where Santa sits */
export const TEAM = { w: 111, h: 28, back: 18, seat: 33 };

/** the full moon, r cells across its half, with its ring of light */
export function moon(r) {
  const id = 'moon|' + r, kept = made.get(id);
  if (kept) return kept;
  const pad = 12, d = 2 * (r + pad) + 1, cv = document.createElement('canvas'), o = r + pad, c = cv.getContext('2d'), PIT = [[-.35, -.3, .22], [.3, -.1, .28], [-.1, .4, .25], [.45, .45, .14], [-.6, .2, .12], [.1, -.6, .13]];
  cv.width = cv.height = d;
  for (let y = -o; y <= o; y++) for (let x = -o; x <= o; x++) {
    const q = Math.hypot(x, y);
    if (q > r + .3) { const a = 1 - (q - r) / pad; if (a > 0) { c.globalAlpha = Math.ceil(a * 3) * .035; c.fillStyle = '#ffeec2'; c.fillRect(o + x, o + y, 1, 1); c.globalAlpha = 1; } continue; }
    const pit = PIT.some(([a, b, s]) => Math.hypot(x / r - a, y / r - b) < s), shade = (x + y * .7) / r > .82 + ((x + y) % 2 ? .08 : 0);
    c.fillStyle = pit ? (shade ? '#c5b78f' : '#ddd0a9') : shade ? '#ddd0a9' : '#f6ecce'; c.fillRect(o + x, o + y, 1, 1);
  }
  made.set(id, cv);
  return cv;
}

/** the snow lying along n cells: its height at each, no higher than cap(i) leaves it, thin at both ends (the window
    keeps a scrollbar's room there) */
export function pile(n, cap, base = 6, seed = 0) {
  const h = Array.from({ length: n }, (_, i) => Math.round(Math.max(1, Math.min(cap(i), 1 + Math.min(i, n - 1 - i) * .7, base + 3.4 * Math.sin(i / 37 + 1 + seed) + 2 * Math.sin(i / 13.7 + seed * 2) + 1.2 * Math.sin(i / 5.9 + 4)))));
  for (let i = 1; i < n; i++) if (i % 2 || h[i - 1] > 6) h[i] = Math.min(h[i], h[i - 1] + 1); else h[i] = Math.min(h[i], h[i - 1]);
  for (let i = n - 2; i >= 0; i--) h[i] = Math.min(h[i], h[i + 1] + 1);
  return h;
}
export function drawPile(c, x0, y, h, sg) {
  const S = SNOW[sg];
  c.fillStyle = S.body; h.forEach((v, i) => c.fillRect(x0 + i, y - v, 1, v));
  c.fillStyle = S.shade; h.forEach((v, i) => { const d = Math.floor(v * .3 + ((i * 5) % 3) * .2); if (d > 0) c.fillRect(x0 + i, y - d, 1, d); if (v > 7 && (i * 7) % 23 === 0) c.fillRect(x0 + i, y - v + 3, 2, 1); });
  c.fillStyle = S.top; h.forEach((v, i) => c.fillRect(x0 + i, y - v, 1, 1));
}

/** a burst of fireworks at x, y, a seconds after it opened, r cells wide in a direction; col: gold, red, blue, green */
export const FIRE = [['#fff3cf', '#f5cf6b', '#dfa032'], ['#ffd9cf', '#ef7a62', '#c8452f'], ['#dbeaff', '#7fa9de', '#44709f'], ['#dcf3d6', '#74b36c', '#3f8a4f']];
export function burst(c, x, y, a, col, r) {
  if (a <= 0 || a > 2.1) return;
  const C = FIRE[col], n = 18, e = 1 - (1 - Math.min(1, a / .9)) ** 3;
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) {
    const g = (i + ring * .5) / n * 6.283, d = r * (ring ? .55 : 1) * e;
    for (let tail = 0; tail < 3; tail++) {
      const f = d - tail * 2.4 * Math.max(0, Math.min(1, 1.4 - a));
      if (f < 1 || (a > .9 && (i * 5 + ring * 3 + tail + Math.floor(a * 14)) % 7 < (a - .9) * 6)) continue;
      cells(c, [[Math.round(x + Math.cos(g) * f), Math.round(y + Math.sin(g) * f * .92 + 5 * a * a)]], C[Math.min(2, tail + (a > 1.1 ? 1 : 0))]);
    }
  }
}

