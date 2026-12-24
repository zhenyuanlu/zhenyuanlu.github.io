// The header of an inner page dressed for a holiday (when.js): a garland hung from the window's top edge over the way
// home and the light (pennants at New Year, lanterns at the Spring Festival; none at Christmas, by his word: the hat
// and Santa are enough), and the holiday's hat on the z of his name. It takes no room and no pointer; whatever would come over the words or the
// light is left off the string (a phone's lanterns are small ones, to hang over his name). What hangs sways
// a cell, for some twenty seconds as a page opens; reduced motion holds it still. The home's garland is its own line (home.js).
import { FLAGS, FLAGSN, cells, hat, layer, screenRatio, sprite, stageOf, still } from './art.js';

const STEP = { newyear: 700, spring: 800 }, LIVELY = 24;
const PITCH = { newyear: 12, spring: 58 }, SMALL = 600;   /* (under 600 cells, a phone's: the small lanterns) */

export function dressNav(id) {
  const hd = document.querySelector('.ih');
  if (!hd) return null;
  const cv = layer(0), c = cv.getContext('2d');
  hd.prepend(cv);
  let beat = 0, items = [], string = [], u = 1, hatCv = null, lamp = 'lantern', hole = null;

  /* the header's own px (the big-screen mode zooms its box back to the window's: styles/wide.css) */
  const own = () => { const r = hd.getBoundingClientRect(); return { r, k: r.width ? hd.offsetWidth / r.width : 1 }; };
  function measure() {
    if (id === 'christmas') { cv.width = cv.height = 0; return; }
    const { r, k } = own(), dpr = screenRatio(), W = hd.offsetWidth;
    if (!W) return;
    u = Math.max(1, Math.round(dpr)) / dpr;
    const box = (el, p) => { const q = el.getBoundingClientRect(); return q.width ? [((q.left - r.left) * k - p) / u, ((q.top - r.top) * k - p) / u, ((q.right - r.left) * k + p) / u, ((q.bottom - r.top) * k + p) / u] : null; };
    const words = [...hd.querySelectorAll('.ih-nm, .ih-sl, .ih-ar, .fader canvas'), ...(hatCv ? [hatCv] : [])].map((el) => box(el, 3)).filter(Boolean);
    const cols = Math.floor(W / u), rows = Math.floor(hd.offsetHeight / u);
    cv.width = cols; cv.height = rows;
    cv.style.left = '0'; cv.style.top = '0'; cv.style.width = cols * u + 'px'; cv.style.height = rows * u + 'px';
    /* swags of about 160 cells, their pins at the window's edge; the string's height at each cell */
    const n = Math.max(2, Math.round(cols / 160)), span = (cols - 1) / n, sag = cols < SMALL ? 2 : 6;
    string = Array.from({ length: cols }, (_, x) => { const t = (x % span) / span; return Math.round(4 * sag * t * (1 - t)); });
    items = [];
    lamp = cols < SMALL ? 'lamp' : 'lantern';
    const size = id === 'spring' ? (cols < SMALL ? [7, 7] : [11, 14]) : [7, 7];
    const m = Math.max(1, Math.floor((cols - 8) / (id === 'spring' && cols < SMALL ? 26 : PITCH[id]))), gap = (cols - 8) / m;
    for (let i = 0; i < m; i++) {
      const x = Math.round(4 + (i + .5) * gap), y = string[x] + 1, x0 = x - (size[0] >> 1);
      if (words.some((w) => x0 + size[0] > w[0] && x0 < w[2] && y + size[1] > w[1] + 2 && y < w[3])) continue;
      if (hole && (x0 + size[0]) * u > hole[0] && x0 * u < hole[1]) continue;   /* (a red packet hangs there: inner.js) */
      items.push({ x: x0, y, i });
    }
  }
  function draw() {
    if (id === 'christmas') return;
    const sg = stageOf(), T = getComputedStyle(document.documentElement);
    c.clearRect(0, 0, cv.width, cv.height);
    c.fillStyle = T.getPropertyValue('--line').trim() || '#6b6b6b';
    c.globalAlpha = .7;
    string.forEach((y, x) => c.fillRect(x, y, 1, 1));
    c.globalAlpha = 1;
    for (const q of items) {
      const sway = still() ? 0 : [0, 1, 0, -1][(beat + q.i) % 4];
      if (sg !== 'day' && (id !== 'newyear' || q.i % 2)) halo(sg, q, id === 'spring' ? '#ffb45e' : '#ffdf8a', sway);
      if (id === 'spring') c.drawImage(sprite(lamp, sg), q.x + sway, q.y);
      else pennant(c, q.x, q.y, sg, q.i, (x) => string[Math.min(string.length - 1, Math.max(0, x))] + 1, sway);
    }
  }
  /* (the light round a lit thing, wider by night) */
  function halo(sg, q, colour, sway) {
    const big = id === 'spring' && lamp === 'lantern', x = Math.round(q.x + (big ? 5 : 2)) + (id === 'newyear' ? -5 : 0) + (id === 'spring' ? sway : 0), y = q.y + (big ? 5 : id === 'newyear' ? 1 : 3), r = big ? 7 : id === 'newyear' ? 3 : 4;
    if (sg === 'night') { c.globalAlpha = .1; cells(c, [[x - r - 3, y - r, 2 * r + 7, 2 * r + 1], [x - r, y - r - 3, 2 * r + 1, 2 * r + 7]], colour); }
    c.globalAlpha = .22; cells(c, [[x - r, y - r + 2, 2 * r + 1, 2 * r - 3], [x - r + 2, y - r, 2 * r - 3, 2 * r + 1]], colour); c.globalAlpha = 1;
    if (id === 'newyear') cells(c, [[x, y - 1, 2, 2]], '#fff3cf');
  }
  function dressName() {
    const nm = hd.querySelector('.ih-name canvas.ih-nm'), host = nm && nm.parentElement;
    if (!nm || !nm.offsetWidth) { if (hatCv) hatCv.remove(); hatCv = null; return; }
    if (!hatCv) { hatCv = layer(1); host.append(hatCv); }
    const dpr = screenRatio(), at = hat(id, stageOf(), hatCv), cell = Math.max(1, Math.round(nm.offsetHeight / 18 * dpr)) / dpr;
    hatCv.style.width = hatCv.width * cell + 'px'; hatCv.style.height = hatCv.height * cell + 'px';
    /* (offsets from the link's own box; the z's top is the fifth of the letters' eighteen rows) */
    const hr = host.getBoundingClientRect(), nr = nm.getBoundingClientRect(), k = hr.width ? host.offsetWidth / hr.width : 1, s = nr.height * k / 18;
    const snap = (v, o) => Math.round((v + o * k) * dpr) / dpr - o * k;
    hatCv.style.left = snap((nr.left - hr.left) * k + at.x * cell, hr.left) + 'px';
    hatCv.style.top = snap((nr.top - hr.top) * k + 4 * s + (at.y) * cell, hr.top) + 'px';
  }
  function all() { dressName(); measure(); draw(); }
  all();
  let raf = 0;
  const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => requestAnimationFrame(all)); };
  addEventListener('resize', again);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
  document.addEventListener('zl:stage', () => { dressName(); draw(); setTimeout(draw, 260); });   /* (again once the line's colour has changed over) */
  /* (it moves for a while as the page opens, then rests, not to pull at a reader's eye; the pointer over it wakes it) */
  let left = LIVELY;
  hd.addEventListener('pointerenter', () => { left = LIVELY; });
  if (id !== 'christmas') setInterval(() => { if (!left || document.hidden || still()) return; left--; beat++; draw(); }, STEP[id]);
  /* the room between his name and the light, in the header's own px */
  return { hd, under: cv, keep: (a, b) => { hole = a === undefined ? null : [a, b]; measure(); draw(); }, room: () => {
    const { r, k } = own(), seen = (s) => [...hd.querySelectorAll(s)].map((el) => el.getBoundingClientRect()).filter((q) => q.width), a = seen('.ih-nm, .ih-sl'), b = seen('.fader');
    return a.length && b.length ? [(Math.max(...a.map((q) => q.right)) - r.left) * k, (Math.min(...b.map((q) => q.left)) - r.left) * k] : [0, 0];
  } };
}

/** a pennant 7 cells wide hung at x, each column from the string's own height there (top(x)), its foot swaying */
export function pennant(c, x, y, sg, i, top, sway = 0) {
  const F = (sg === 'night' ? FLAGSN : FLAGS)[i % 3], LEN = [2, 4, 6, 8, 6, 4, 2];
  for (let k = 0; k < 7; k++) {
    const y0 = top ? top(x + k) : y;
    c.fillStyle = F[k < 2 ? 0 : k < 5 ? 1 : 2];
    c.fillRect(x + k, y0, 1, LEN[k]);
  }
  if (sway) { c.fillStyle = F[1]; const y0 = top ? top(x + 3) : y; c.clearRect(x + 3, y0 + 7, 1, 1); c.fillRect(x + 3 + sway, y0 + 6, 1, 1); }
}
