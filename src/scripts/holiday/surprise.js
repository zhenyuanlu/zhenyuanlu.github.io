// Santa's gift (home.js, inner.js): a box that has come down and waits to be opened, and what comes out of it.
//   present()    the box where it landed, or under the fir: a button, with room round it for a finger. One from the
//                sleigh, not opened, fades away before the sleigh comes again; one under the fir stays
//   under()      the gifts at the fir's foot: opened, one is there again half a minute later
//   surprise()   opened: what comes out of it (merry.js, fetched once a box is there)
import { cut, gift, layer, still } from './art.js';

const STAY = 33000, FADE = 10000;   /* (it lands some 16 s after the sleigh set out, which comes again after 60) */

/** the box at left, top in the host's px, u a cell, k its paper; open(button, all) when it is opened, all: by
    the visitor; gone() when it is not there any more; stays: under the fir; low: the room under it, in px, where the page
    ends */
export function present(host, { left, top, u, k, sg, z = 2, css = 'absolute', open, gone = () => {}, stays = false, low = 99 }) {
  const b = document.createElement('button'), cv = layer(0), pad = Math.max(4, Math.round((36 - 9 * u) / 2));
  b.type = 'button'; b.className = 'hol hol-b'; b.setAttribute('aria-label', stays ? 'a gift under the tree: open it' : 'a gift from the sleigh: open it');
  b.style.cssText = `position:${css};z-index:${z};left:${left - pad}px;top:${top - pad}px;margin:0;border:0;background:none;padding:${pad}px ${pad}px ${Math.max(0, Math.min(pad, low))}px;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent`;
  cv.width = cv.height = 9; cv.getContext('2d').drawImage(gift(sg, k), 0, 0);
  cv.style.position = 'relative'; cv.style.display = 'block'; cv.style.width = cv.style.height = 9 * u + 'px';
  b.append(cv); host.append(b);
  const end = () => { if (!b.isConnected) return; cut(b); gone(b); };
  let stir = 0;
  if (!still()) {
    /* (it settles as it lands, and stirs now and then: half a second at a time, not one long animation, which the page
       itself would have to carry: 23% of a slow phone) */
    cv.animate([{ transform: 'scale(1.15, .8)' }, { transform: 'scale(.95, 1.08)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    stir = setInterval(() => { if (!b.isConnected) clearInterval(stir); else if (!document.hidden) cv.animate([0, -1, 1, -1, 1, 0].map((v) => ({ transform: `translateX(${v * u}px)`, easing: 'steps(1, end)' })), { duration: 500 }); }, 4500);
  }
  let t = 0;
  const fade = () => {
    if (!b.isConnected) return;
    if (b.matches(':focus-visible')) t = setTimeout(fade, 2000);   /* (not from under a visitor's keys) */
    else if (still()) end(); else b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, fill: 'forwards' }).finished.then(end, end);
  };
  if (!stays) t = setTimeout(fade, STAY);
  setTimeout(() => opened().catch(() => {}), 1500);
  for (const e of ['pointerdown', 'pointerup', 'mousedown', 'touchstart']) b.addEventListener(e, (v) => v.stopPropagation(), { passive: true });
  b.addEventListener('pointerenter', () => { cv.style.translate = `0 ${-u}px`; });
  b.addEventListener('pointerleave', () => { cv.style.translate = ''; });
  b.open = (all) => { clearTimeout(t); if (b.isConnected) { open(b, all); end(); } };
  b.shake = () => { if (!still()) cv.animate([0, -1, 1, -1, 1, 0].map((v) => ({ transform: `translateX(${v * u}px) rotate(${v * 7}deg)`, easing: 'steps(1, end)' })), { duration: 300, iterations: 4 }); };
  b.addEventListener('click', (v) => { v.stopPropagation(); b.open(true); });
  return b;
}

/** places: [paper, left, top, low] in the host's px; the first can be reached with the keys. { all: those that are there, away() } */
export function under(host, places, how) {
  const L = { all: [], off: false, away() { L.off = true; L.all.forEach(cut); L.all = []; } };
  const put = ([k, left, top, low], i) => { if (L.off || !host.isConnected) return; const b = present(host, { ...how, k, left, top, low, stays: true, open: (el, all) => how.open(k, el, all), gone: () => { L.all = L.all.filter((q) => q !== b); setTimeout(() => put([k, left, top, low], i), 30000); } }); if (i) b.tabIndex = -1; L.all.push(b); };
  places.forEach(put);
  return L;
}

/** opened: at x (the box's middle), y (its foot) in the window's px; all: a visitor has pressed it (merry.js) */
export const surprise = (x, y, u, k, sg, all) => { opened().then((m) => m.merry(x, y, u, k, sg, all)).catch((e) => console.error('holiday', e)); };
const opened = () => import('./merry.js');
