// A dragon of the Spring Festival, out of the smoke of the firecrackers (crackers.js): it rises from where they burst,
// winds once round the wishes (luck.js) after its burning pearl, lets a few red packets fall and is gone over the top.
// Asked for only then. Its body is drawn anew for each frame along the way it flies, section by section from the tail
// to the neck, on one canvas of the scene's own cells in the layer behind the words (sky.js).
//   dragon(S, x, y, sg)   from x, y in the layer's cells
import { cells, cut, sprite, still } from './art.js';

const GOLD = { l: '#ffe08a', y: '#f6c645', m: '#e3a02a', o: '#c4771d', b: '#7d3f12', c: '#fff1c9', C: '#efc98a', r: '#d8402f', R: '#92241b', f: '#f58a3c', w: '#ffffff', k: '#24140d', h: '#f2a08f', a: '#cf9a48', A: '#8a5a24' };
const HEAD = [
  '...aa........aa.....................',
  '....aa......aA......................',
  '.....aa....aaA..aa..................',
  '..aa..aaA.aaA..aaA..................',
  '...aaaaaAaaA..aaA...................',
  '....AaaaaaA..aaA....................',
  '.......aaaaAaaA.....................',
  '........aaaaaA......................',
  '.......bbaaaabbb..........bbb.......',
  '....rrbbyyyybrrrbb......bbllybb.....',
  '..rrrbyyyyybrfffrrbb...bblyyyyyb....',
  '.rrrbbyyyybrwwwwfrmybbbbyyyybbyb....',
  'rrrrbyyyymbwwwkkwrmyylllyyyybbyyb...',
  '.rrrbyyymmbwwkkkwbmyyyllyyyyyyyyb...',
  'rrrrbyymmmmbwwwwbmmyyyyyyyyyyyymb...',
  '.rrrbommmmmmbbbbmmmmmmmmmmmmmmmb....',
  'rrrrbbooommmmmmmbbbbbbbbbbbbbbb.....',
  '.rr.bboooommmbbbwwRRwRRRwRRwwb......',
  'rrrr.bbooooobRRRwRRRRRRRRRRRw.......',
  '.rr...bbooobRRRRRhhhhhRRRR..........',
  'rrr..rrbbcccbRRhhhrrhhhhRRw.........',
  '.rr.rrr.bbcccbbwRwRRwRRwRwb.........',
  '..rrr.rr.bbcccccbbbbbbbbbb..........',
  '...rr..rr.rbbcccccccccccb...........',
  '.....rr..rr.rbbbbbbbbbbb............',
  '......rr..rr.rr..rr.rrr.............',
  '...........rr.rr..rr.rr.............',
  '..............r....r..r.............'];
const NECK = [9, 15];   /* (where the head sits on the body) */

/** a smooth way through these points, a point a cell */
function way(P) {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 1.6);
    for (let k = 0; k < n; k++) {
      const t = k / n, q = [0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)), l = out[out.length - 1];
      if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) >= 1) out.push(q);
    }
  }
  return out;
}

/** one drawing of it: its head s cells along the way, t seconds on; size 1 on a desk */
export function drawDragon(c, P, s, t, sg, size, len) {
  const G = GOLD, claw = sg === 'night' ? '#fff1c9' : '#6b3510', at = (v) => { const i = Math.max(0, Math.min(P.length - 1.001, v)), k = Math.floor(i), f = i - k; return [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f]; };
  /* where the body is, j cells behind the head: the way, and its own winding across it */
  const mid = (j) => {
    const v = s - j, [x, y] = at(v), [ax, ay] = at(v - 2), [bx, by] = at(v + 2), n = Math.hypot(bx - ax, by - ay) || 1, w = Math.sin(v / 11 - t * 1.2) * 6.5 * size * Math.min(1, (j + 8) / 34);
    return [x - (by - ay) / n * w, y + (bx - ax) / n * w];
  };
  const dot = (x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const wide = (j) => size * (j < 30 ? 4.4 + 1.6 * j / 30 : 6 - 4.9 * ((j - 30) / (len - 30)) ** 1.25);
  const out = Math.min(len, s);   /* (as much of it as has come out of the smoke) */
  const leg = (j, k) => {
    if (j > out) return;
    const [x, y] = mid(j), [ax] = mid(j + 2), d = x >= ax ? 1 : -1, r = wide(j), g = Math.round(Math.sin(t * 5 + k * 2) * 1.5);
    const L = [[0, 0, 4, 3, G.m], [0, 3, 3, 3, G.m], [-2, 5, 3, 3, G.o], [-3 + g, 8, 3, 2, G.o], [-1 + g, 9, 6, 2, G.m], [4 + g, 10, 2, 1, claw], [2 + g, 11, 1, 2, claw], [0 + g, 11, 1, 2, claw], [-3 + g, 10, 1, 2, claw]];
    for (const [px, py, w, h, col] of L) dot(x + (d > 0 ? px : -px - w) * 1, y + r * .5 + py, col, w, h);
  };
  leg(len * .72 + 5, 1); leg(len * .3 + 5, 0);
  for (let j = out; j >= 0; j -= .5) {
    const [x, y] = mid(j), [ax, ay] = mid(j + 1.5), [bx, by] = mid(j - 1.5), n = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / n, ty = (by - ay) / n, r = wide(j), up = Math.max(-1, Math.min(1, tx * 2.2)), J = Math.floor(j);
    /* the fin along its back, and the flame its tail ends in */
    if (j > 8 && j < len - 6 && Math.abs(up) > .3) { const h = [4, 3, 2, 1, 0, 0][J % 6] * size * Math.abs(up); for (let q = 0; q < h; q += .8) dot(x + ty * Math.sign(up) * (r + q) - tx * q * .7, y - tx * Math.sign(up) * (r + q) - ty * q * .7, q > h * .5 ? G.f : G.r); }
if (j > len - 20) {
      /* (strands that part, each a little shorter than the one inside it) */
      const e = (j - len + 20) / 20;
      for (const [o, col, end] of [[-1, G.R, .62], [1, G.R, .7], [-.55, G.r, .84], [.55, G.r, .9], [0, G.f, 1]]) if (e < end) { const q = o * (1.5 + 9 * e * e) * size + Math.sin(t * 7 + j * .35) * 1.4 * e; dot(x + ty * q, y - tx * q, col, 2, 2); if (e < end - .25) dot(x + ty * q, y - tx * q, o ? G.f : G.y); }
      if (e > .3) continue;
    }
    for (let q = -r; q <= r; q += .7) {
      const v = q / r * up, edge = r - Math.abs(q) < .9;
      const col = edge ? G.b : v < -.35 ? (J % 4 ? G.c : G.C) : v > .5 ? ((J + Math.floor(q)) % 3 ? G.o : G.m) : (J + 2 * Math.floor(q + 20)) % 6 < 2 ? G.o : v > .1 ? G.m : G.y;
      dot(x + ty * q, y - tx * q, col);
    }
  }
  leg(len * .72, 0); leg(len * .3, 1);
  /* the mane, streaming back from the head */
  const [hx, hy] = mid(0), [nx, ny] = mid(7), a = Math.atan2(hy - ny, hx - nx), back = Math.cos(a) < 0;
  for (let i = 0; i < 9; i++) for (let k = 0; k < 22 - Math.abs(i - 4) * 2.5; k += .7) {
    if (k + 2 > out) break;
    const [x, y] = mid(k + 1), o = (i - 4) * (1.7 + k * .1) * size + Math.sin(t * 8 + k * .5 + i) * .9; dot(x - Math.sin(a) * o, y + Math.cos(a) * o, [G.r, G.f, G.R][(i + (k >> 2)) % 3], 2, 1);
  }
  /* the head, turned a tenth of a half circle at a time; two long whiskers */
  const K = head(), turn = Math.round((back ? Math.PI - a : a) / .2) * .2;
  c.save(); c.translate(Math.round(hx), Math.round(hy)); if (back) c.scale(-1, 1); c.rotate(turn); c.scale(size, size); c.imageSmoothingEnabled = false; c.drawImage(K, -NECK[0], -NECK[1]); c.restore();
  const face = (px, py) => { const X = px * size, Y = py * size, q = turn; const rx = X * Math.cos(q) - Y * Math.sin(q), ry = X * Math.sin(q) + Y * Math.cos(q); return [hx + (back ? -rx : rx), hy + ry]; };
  for (const [o, l] of [[-1, 46], [1, 34]]) for (let k = 0; k < l; k += .45) { const e = k / l, [x, y] = face(20 + 9 * Math.sin(e * 3) - (o < 0 ? 44 : 34) * e * e, -4 + o * (o < 0 ? 17 : 21) * (1 - (1 - e) ** 2) + (o > 0 ? 3 : 0) + Math.sin(t * 5 - e * 9) * 2.4 * e); dot(x, y, o < 0 ? G.r : G.R, e < .3 ? 2 : 1); }
  return { hx, hy, a };
}
let kept = null;
function head() {
  if (kept) return kept;
  kept = document.createElement('canvas'); kept.width = 36; kept.height = HEAD.length;
  const c = kept.getContext('2d');
  HEAD.forEach((row, y) => [...row].forEach((ch, x) => { if (GOLD[ch]) cells(c, [[x, y]], GOLD[ch]); }));
  return kept;
}
/** its pearl, on fire: the flames blown back from where it goes (dx, dy) */
function pearl(c, x, y, t, sg, dx, dy) {
  const X = Math.round(x), Y = Math.round(y), ball = (r, col, ox = 0, oy = 0) => { c.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt((r + .4) ** 2 - j * j)); c.fillRect(X + ox - w, Y + oy + j, 2 * w + 1, 1); } };
  if (sg !== 'day') { c.globalAlpha = .1; ball(12, '#ffd98a'); ball(9, '#ffd98a'); c.globalAlpha = 1; }
  for (let i = -3; i <= 3; i++) { const l = 11 - Math.abs(i) * 2 + 3 * Math.sin(t * 14 + i * 2); for (let k = 2; k < l; k++) { const w = i * 1.3 * (1 - k / 16); cells(c, [[Math.round(X - dx * k - dy * w), Math.round(Y - dy * k + dx * w), 2, 2]], k > l * .7 ? '#d8402f' : k > l * .45 ? '#f58a3c' : '#ffd35c'); } }
  ball(4, '#e39a2c'); ball(4, '#fff0c4', 0, -1); ball(3, '#fffaf0', 0, -1); cells(c, [[X - 2, Y - 3, 2, 2]], '#ffffff'); cells(c, [[X + 1, Y + 1, 2, 1]], '#f5cf6b');
}

let flying = null;
export function dragon(S, x, y, sg) {
  if (flying) return;
  const { W, H, u } = S, small = W < 420, size = small ? .8 : 1, len = small ? 104 : 168, cv = document.createElement('canvas'), c = cv.getContext('2d'), right = x > W * .6;
  cv.width = W; cv.height = H; cv.style.cssText = `position:absolute;left:0;top:0;width:${W * u}px;height:${H * u}px;image-rendering:pixelated`;
  S.el.lastChild.append(cv);
  /* (up one side, over the wishes in the middle of the window, down the other side, under them and out over the top) */
  const X = (f) => W * (right ? 1 - f : f), P = way(small
    ? [[x, y], [X(.12), H * .8], [X(.5), H * .68], [X(.92), H * .56], [X(.9), H * .26], [X(.5), H * .13], [X(.12), H * .2], [X(.1), H * .44], [X(.34), H * .62], [X(.74), H * .66], [X(.94), H * .44], [X(.84), H * .1], [X(.8), -30], [X(.8), -60 - len]]
    : [[x, y], [X(.2), H * .66], [X(.19), H * .34], [X(.32), H * .12], [X(.52), H * .1], [X(.71), H * .18], [X(.77), H * .44], [X(.68), H * .68], [X(.5), H * .73], [X(.32), H * .64], [X(.24), H * .36], [X(.32), -30], [X(.34), -60 - len]]);
  const speed = P.length / (small ? 9 : 10.5), gifts = [];
  const draw = (t) => {
    const s = t * speed; c.clearRect(0, 0, W, H);
    const D = drawDragon(c, P, s, t, sg, size, len), at = Math.min(P.length - 1, Math.round(s + 40 * size)), lead = P[at], from = P[Math.max(0, at - 6)], l = Math.hypot(lead[0] - from[0], lead[1] - from[1]) || 1;
    pearl(c, lead[0], lead[1] - 3 + 2 * Math.sin(t * 5), t, sg, (lead[0] - from[0]) / l, (lead[1] - from[1]) / l);
    return D;
  };
  if (still()) { draw(4.2); setTimeout(() => cut(cv), 3500); return; }
  flying = cv;
  let t0 = 0, n = 0, last = 0;
  requestAnimationFrame(function step(now) {
    if (now - last < 27) { requestAnimationFrame(step); return; }   /* (thirty pictures a second) */
    last = now; if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    if (!cv.isConnected || t > (P.length + 10) / speed + 1) { if (flying === cv) flying = null; cut(cv); return; }
    const D = draw(t);
    /* a red packet now and then, let go under it */
    if (n < (small ? 5 : 8) && t > 1.6 + n * .75) { n++; gifts.push({ x: D.hx - 14, y: D.hy + 14, t, p: n }); }
    for (const g of gifts) { const a = t - g.t, w = Math.abs(Math.cos(a * 2.6 + g.p)), k = sprite('packet', sg), ww = Math.max(2, Math.round(9 * w)); c.drawImage(k, Math.round(g.x + 9 * Math.sin(a * 1.7 + g.p) - ww / 2), Math.round(g.y + 34 * a), ww, 13); }
    requestAnimationFrame(step);
  });
}
