// The pixel engine (pixelfx/) put to paper: steps() paints a film (film.js), stage() is a canvas painted anew for each
// frame, for what no two times is the same.
import { clearFrame, composite, createFrame, painterFor } from './pixelfx/index.js';

/** a film's steps, each painted as it is asked for: an ImageData, the same one every time */
export function* steps(film, sg) {
  const { w, h, ox, oy, n } = film, f = createFrame(w, h, ox, oy), out = new ImageData(w, h);
  for (let i = 0; i < n; i++) { clearFrame(f); film.draw(painterFor(f), i, sg); composite(f, out.data, null, (film.light && (film.light[sg] || film.light)) || 1); yield out; }
}

/** a frame to paint on again and again: { paint(draw), wipe() }; glow: how strongly its light shows (paper is bright
    already) */
export function stage(cv, w, h, ox, oy, glow = 1) {
  const c = cv.getContext('2d'), f = createFrame(w, h, ox, oy), out = new ImageData(w, h);
  cv.width = w; cv.height = h;
  return { f, paint(draw) { clearFrame(f); draw(painterFor(f)); composite(f, out.data, null, glow); c.putImageData(out, 0, 0); }, wipe() { c.clearRect(0, 0, w, h); } };
}

/** what is white on white paper: its outermost cells a shade darker, c on the lit side, d on the other; blue: how much
    of it a cell must have to count as white (pale gold has little) */
export function rim({ w, color: C }, c, d, blue = 0) {
  const edge = [];
  for (let i = 0; i < C.length; i++) if (C[i] && (C[i] & 255) > 236 && ((C[i] >> 8) & 255) > 215 && ((C[i] >> 16) & 255) >= blue) { const x = i % w; if (!x || x === w - 1 || !C[i - 1] || !C[i + 1] || !C[i - w] || !C[i + w]) edge.push(i); }
  for (const i of edge) C[i] = !C[i + 1] || !C[i + w] ? d : c;
}
