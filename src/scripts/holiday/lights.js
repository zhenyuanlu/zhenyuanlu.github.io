// The home's Christmas lights (home.js): a thin copper wire wound round the page's line, with very small warm yellow
// lamps on it, one at each turn (his word, 2026-12-23: small, yellow alone, wound round the line). On a canvas of its
// own, of cells half the size of the road's, no larger than the line's own box.
//   lights(after)   { lay(points, clear, ox, oy, u), draw(sg, beat, calm) }: points of the line in the road's cells,
//                   clear(x, y, w, h) where no word is, the road's canvas's place and cell in the host's px
import { layer } from './art.js';

const TURN = 34, OUT = 4.2;   /* (px along the line for a whole turn; how far out the wire goes, either side) */
const LAMP = { h: '#fff6d8', l: '#ffdc7a', m: '#f2b632', d: '#c98a1e' }, WIRE = { day: '#b08d57', dusk: '#a37a42', night: '#8f7445' };
const GLOW = { day: 0, dusk: .3, night: .3 };

export function lights(after) {
  const cv = layer(0), c = cv.getContext('2d'), wire = document.createElement('canvas');
  cv.style.display = 'none';   /* (till it has its place: home.js, sheets) */
  after.after(cv);
  let lamps = [], path = [], drawn = '';

  function lay(points, clear, ox, oy, u) {
    const dpr = window.devicePixelRatio || 1, e = Math.max(1, Math.round(u * dpr / 2)) / dpr, pad = 14, P = points.map((p) => ({ x: p.x * u, y: p.y * u }));
    const xs = P.map((p) => p.x), ys = P.map((p) => p.y), snap = (v) => Math.round(v * dpr) / dpr;
    const left = snap(ox + Math.min(...xs) - pad), top = snap(oy + Math.min(...ys) - pad), W = Math.ceil((Math.max(...xs) - Math.min(...xs) + 2 * pad) / e), H = Math.ceil((Math.max(...ys) - Math.min(...ys) + 2 * pad) / e);
    cv.width = wire.width = W; cv.height = wire.height = H;
    cv.style.display = ''; cv.style.left = left + 'px'; cv.style.top = top + 'px'; cv.style.width = W * e + 'px'; cv.style.height = H * e + 'px';
    /* the wire, step by step along the line: out to one side and back over it, out to the other and back behind it */
    path = []; lamps = []; drawn = '';
    let s = 0, turn = 0, last = '';
    for (let k = 1; k < P.length; k++) {
      const a = P[k - 1], b = P[k], d = Math.hypot(b.x - a.x, b.y - a.y), q = P[Math.max(0, k - 4)], r = P[Math.min(P.length - 1, k + 4)], n = Math.hypot(r.x - q.x, r.y - q.y) || 1, nx = -(r.y - q.y) / n, ny = (r.x - q.x) / n;
      for (let j = 0; j < d; j += e / 2) {
        const at = s + j, w = at / TURN * 2 * Math.PI, o = Math.sin(w) * OUT, x = a.x + (b.x - a.x) * j / d + nx * o, y = a.y + (b.y - a.y) * j / d + ny * o, X = Math.round((x + ox - left) / e - .5), Y = Math.round((y + oy - top) / e - .5), side = Math.floor(at / TURN * 2 + .5);
        if (at < 14 || !clear(x / u - 1, y / u - 1, 3, 3)) { turn = side; continue; }
        const behind = Math.abs(o) < 1.1 && Math.cos(w) > 0;
        if (!behind && last !== X + ',' + Y) path.push([X, Y]);
        last = X + ',' + Y;
        if (side !== turn && Math.abs(o) > OUT * .97) { turn = side; lamps.push({ x: X, y: Y, i: lamps.length }); }
      }
      s += d;
    }
    /* (a speck left alone where the wire gives way to a word) */
    const all = new Set(path.map(([x, y]) => x + ',' + y)), near = [-3, -2, -1, 0, 1, 2, 3];
    path = path.filter(([x, y]) => near.reduce((n, i) => n + near.filter((j) => all.has((x + i) + ',' + (y + j))).length, 0) > 3);
  }
  function draw(sg, beat, calm) {
    const w = wire.getContext('2d');
    if (drawn !== sg) { drawn = sg; w.clearRect(0, 0, wire.width, wire.height); w.fillStyle = WIRE[sg]; for (const [x, y] of path) w.fillRect(x, y, 1, 1); }
    c.clearRect(0, 0, cv.width, cv.height); c.drawImage(wire, 0, 0);
    for (const { x, y, i } of lamps) {
      const on = calm || (i * 5 + beat) % 7 > 1;
      if (on && GLOW[sg]) {
        c.fillStyle = '#ffcf5e';
        c.globalAlpha = GLOW[sg] * .3; c.fillRect(x - 5, y - 3, 11, 7); c.fillRect(x - 3, y - 5, 7, 11);
        c.globalAlpha = GLOW[sg]; c.fillRect(x - 3, y - 1, 7, 3); c.fillRect(x - 1, y - 3, 3, 7); c.fillRect(x - 2, y - 2, 5, 5); c.globalAlpha = 1;
      }
      c.fillStyle = on ? LAMP.m : LAMP.d; c.fillRect(x - 1, y - 1, 3, 3);
      c.fillStyle = on ? LAMP.l : LAMP.m; c.fillRect(x - 1, y - 1, 2, 2);
      if (on) { c.fillStyle = LAMP.h; c.fillRect(x - (sg === 'day' ? 1 : 0), y - (sg === 'day' ? 1 : 0), 1, 1); }
    }
  }
  return { lay, draw };
}
