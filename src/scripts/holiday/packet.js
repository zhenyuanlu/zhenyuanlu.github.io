// A red packet of the Spring Festival, a button: pressed, it opens on scrolls of good wishes, with ribbons and more red
// packets coming down through the air (luck.js, asked for only then). It is drawn in the scene's own cells, with room round it for
// a finger, and stirs now and then so it is seen to be there.
import { layer, sprite, still } from './art.js';

/** at x (its middle), y (its thread's top) in the host's px, u a cell; low: the room under it, where the page ends (its
    room for a finger is above it then); the button */
export function packet(host, { x, y, u, thread = 0, year, z = 3, sg, low = 99 }) {
  const b = document.createElement('button'), cv = layer(0), c = cv.getContext('2d'), pad = Math.max(6, (44 - 9 * u) / 2), foot = Math.max(0, Math.min(pad, low)), head = pad * 1.5 - foot;
  b.type = 'button'; b.className = 'hol hol-b'; b.setAttribute('aria-label', 'a red packet: open it for good luck');
  b.style.cssText = `position:absolute;z-index:${z};left:${x - 4.5 * u - pad}px;top:${y - head}px;margin:0;border:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;padding:${head}px ${pad}px ${foot}px`;
  cv.width = 9; cv.height = 13 + thread;
  if (thread) { c.fillStyle = '#c8352b'; c.fillRect(4, 0, 1, thread); }
  c.drawImage(sprite('packet', sg), 0, thread);
  cv.style.position = 'relative'; cv.style.display = 'block'; cv.style.width = 9 * u + 'px'; cv.style.height = cv.height * u + 'px';
  b.append(cv); host.append(b);
  const stir = [0, -1, 1, -1, 1, 0].map((v) => ({ transform: `translateX(${v * u}px)`, easing: 'steps(1, end)' }));
  const t = setInterval(() => { if (!b.isConnected) clearInterval(t); else if (!document.hidden && !still()) cv.animate(stir, { duration: 480 }); }, 6000);   /* (half a second at a time: surprise.js) */
  b.addEventListener('pointerenter', () => { cv.style.translate = `0 ${-u}px`; });
  b.addEventListener('pointerleave', () => { cv.style.translate = ''; });
  for (const e of ['pointerdown', 'pointerup', 'mousedown', 'touchstart']) b.addEventListener(e, (v) => v.stopPropagation(), { passive: true });
  b.addEventListener('click', (v) => { v.stopPropagation(); const r = cv.getBoundingClientRect(); import('./luck.js').then((m) => m.luck(year, r.left + r.width / 2, r.bottom)).catch((e) => console.error('holiday', e)); });
  return b;
}
