// Films: drawings in steps made with the pixel engine (pixelfx/), { w, h, ox, oy (its origin in the frame), n, ms,
// draw(p, i, sg) }. Each is painted once, its steps side by side on one canvas, and then played by the page's beat
// (sky.js). They are painted one after another in the time the page has over, so nothing on it waits for them, and a
// holiday's drawings are fetched only when one of them is asked for.
import { steps } from './paint.js';

const FROM = { lion: () => import('./lion.js'), spring: () => import('./spring.js'), noel: () => import('./noel.js'), fire: () => import('./fire.js') };
const kept = new Map();
const spare = (go) => (window.requestIdleCallback ? requestIdleCallback((q) => go(Math.min(9, Math.max(5, q.timeRemaining() - 1))), { timeout: 120 }) : setTimeout(() => go(5), 12));
let line = Promise.resolve();

/** a film's strip, by its module and name ('noel.team') and the light; how: what the film is made with, where it is made
    to measure. { cv, n, ms, w, h, ox, oy } */
export function strip(name, sg = 'day', ...how) {
  const key = [name, sg, ...how].join('|');
  if (!kept.has(key)) {
    const [from, what] = name.split('.'), got = FROM[from]();
    kept.set(key, line = Promise.all([got, line.catch(() => {})]).then(([M]) => paint(how.length ? M[what](...how) : M[what], sg)));
    line.catch((e) => { kept.delete(key); console.error('holiday', e); });   /* (asked for again, it is fetched again) */
  }
  return kept.get(key);
}
function paint(film, sg) {
  const { w, h, ox, oy, n, ms } = film, cv = document.createElement('canvas'), c = cv.getContext('2d'), go = steps(film, sg);
  cv.width = w * n; cv.height = h;
  return new Promise((done, no) => {
    let i = 0;
    const some = (room) => {
      try { for (const t = performance.now(); i < n && performance.now() - t < room;) c.putImageData(go.next().value, i++ * w, 0); } catch (e) { no(e); return; }
      if (i < n) spare(some); else done({ cv, n, ms, w, h, ox, oy });
    };
    spare(some);
  });
}
