// The Spring Festival's small things that move, as films of the pixel engine (film.js): a lantern on its string, a petal
// on its way down.
import { TAU, clamp, hex, lerp, scale } from './pixelfx/index.js';

const ramp = (s) => s.split(' ').map((v) => hex('#' + v));
const SKIN = { day: ramp('7a1c17 a32a20 c8352b dd5540 f08a72'), dusk: ramp('8f2a1c bd3b27 dc4f33 f27b4a ffb87a'), night: ramp('a5361f d2502f f0733f ffa257 ffdc94') };
const GOLD = ramp('7f4d14 b87a22 dfa032 f5cf6b fff0b8');

/** a lantern: round and ribbed, swinging from its string, its tassel a little behind it. 0, 0: where it hangs */
export const lantern = { w: 33, h: 31, ox: -16, oy: -4, n: 24, ms: 4200, draw(p, i, sg) {
  const t = i / 24 * TAU, a = .15 * Math.sin(t) + .04 * Math.sin(t * 2 + 1), late = .15 * Math.sin(t - .75) + .04 * Math.sin(t * 2 + .2), S = SKIN[sg], sa = Math.sin(a), ca = Math.cos(a);
  const at = (d, o = 0) => [sa * d + ca * o, ca * d - sa * o], [cx, cy] = at(8);
  if (sg !== 'day') p.glow(cx, cy, sg === 'night' ? 15 : 11, hex('#ff9a3c'), sg === 'night' ? .42 : .24);
  p.line(0, 0, ...at(2.5), GOLD[1]);
  p.shade(cx - 9, cy - 8, cx + 9, cy + 8, (x, y) => {
    const dx = x - cx, dy = y - cy, u = (dx * ca - dy * sa) / 6.1, v = (dx * sa + dy * ca) / 5.1;
    if (Math.abs(v) > .93 && Math.abs(v) < 1.28 && Math.abs(u) < .47) return GOLD[clamp(Math.round(2.4 - u * 3), 0, 4)];
    const d = u * u + v * v; if (d > 1 || Math.abs(v) > .95) return 0;
    /* (its ribs run from cap to cap, closer at its edges) */
    const w = Math.asin(clamp(u / Math.sqrt(1 - v * v + .02), -1, 1)) / (Math.PI / 2), rib = Math.abs(((w * 2.5 + 10) % 1) - .5) < .16;
    const l = sg === 'day' ? 2.3 - u * 1.5 - v * 1.1 : 3.1 - d * 2 - u * .5 + (sg === 'night' ? .5 : 0);
    return S[clamp(Math.round(l - (rib ? .9 : 0)), 0, 4)];
  });
  /* the tassel: a bead, then threads that lag and bend */
  const [bx, by] = at(14.2); p.px(bx, by, GOLD[4]); p.px(bx, by + 1, GOLD[2]);
  for (let k = -1; k <= 1; k++) for (let d = 0; d < 5 - Math.abs(k); d++) p.px(bx + k * (d ? 1 : .4) + Math.sin(late * (1 + d * .12)) * d, by + 2 + d, GOLD[k < 0 ? 3 : k ? 1 : 2]);
} };

/** petals: a small cupped leaf turning over as it comes down */
export const petal = (k) => ({ w: 5, h: 5, ox: -2, oy: -2, n: 12, ms: 1500 + k * 260, draw(p, i, sg) {
  const t = i / 12 * TAU, C = (sg === 'night' ? [['f6a9a6', 'dd5a5f'], ['ef9a98', 'c9404c']] : [['ef9a98', 'dd5a5f'], ['f6b9b4', 'e27a7c']])[(k | 0) % 2].map((v) => hex('#' + v)), a = t + k, open = Math.sin(t * 2 + k), r = 1.5;
  for (let d = -r; d <= r; d += .5) { const x = Math.cos(a) * d, y = Math.sin(a) * d * .8; p.px(x + .5, y + .5, C[open > 0 ? 0 : 1]); if (Math.abs(open) > .45 && Math.abs(d) < 1) p.px(x + .5 - Math.sin(a) * .9, y + .5 + Math.cos(a) * .9, C[open > 0 ? 1 : 0]); }
} });
