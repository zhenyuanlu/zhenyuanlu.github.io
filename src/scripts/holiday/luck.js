// The Spring Festival's good wishes, out of a red packet (packet.js) or the smoke of the firecrackers (crackers.js):
// small scrolls of red paper unroll side by side in the middle of the window, five of them, three on a phone, each with
// four characters and their meaning; paper streamers burst from where it was pressed, and more of them come down through
// the air with red packets. Six seconds and the scrolls are gone, or at a key, a press or a tap; it takes no pointer,
// so the page under it stays in use. Under reduced motion the scrolls alone.
// The characters are 24 x 24 bits each, drawn from Noto Serif SC (SIL Open Font License), so they are the same on
// every device, one without a Chinese font too.
import { cells, cut, rng, sprite, stageOf, still, tell } from './art.js';

const FIRST = ['恭贺新禧', 'happy new year'], GOAT = ['三阳开泰', 'a bright new year'];
const WORDS = [['心想事成', 'wishes come true'], ['恭喜发财', 'may you prosper'], ['万事如意', 'all as you wish'], ['大吉大利', 'great good luck'], ['年年有余', 'plenty, every year'],
  ['五福临门', 'five blessings'], ['步步高升', 'higher each step'], ['龙马精神', 'a dragon\'s vigour']];
const CHARS = '恭贺新禧喜发财心想事成万如意大吉利三阳开泰年有余五福临门步高升龙马精神';
const BITS = 'AePAAcOAAcOIAcOcP//+AcOAAcOEAcOOf///A+GAA8DAB+DwD3B/DnA/GHBeYnJ0BnM4DnO8HnOcHnOcDfMMAPAAAPAAAEAADwAADgQMf/cff/8eDnceDnceHHceHPf+G+ceMecAbIBwD//4DwBwDx5wDzxwDzxwDzxwDzhwDnhwAPfwA8D8DwA+OAAcAAAAAAAABwAcBwB+B2f4f/8Af/8AEOcAGMcAHOcOGf/////+Bwc4B2c4f/84Jw84P884P284N344d344Z3w4Rxw4nxg4DzA4DiA4AAEAHAHEDgHODn//DAHAA4HOf7/+B9gIB5/8Bx/+DxwcD5/8H9w4H844PsY2Lv//Tn//Dj/8Dj/+DjgeDjgeDjgeDj/+DjgcAAAAAB4IABwcP//+ABwgABxwD//8BABAB//gB//4BwDwBwDwB//wB8PAAOOIAOMef///BAAgB//wB//4BwB4BwB4B//4BwBwAHgADnnAD3jgDnjwHnhwHnh8PHAPP///CPAAAOAwAP/4Af/8AcB4AeDwA7DwA5ngBx/ADg+ADA/AGB/4MHn/QOD8B4A8GAAAAAA8MHA4P/g4OHA4OHA6O/A/O3//O3D4O3D4O3D4P3H4P3H4P3H4P3O4P3O4Nwc4B4Y4Buw4DvA4DHA4GHH4MHB4YABwAAAAAAAAABwAAA8AAAcAAceAAcOAAcOAAcEACcAQCcAYGcAMGcAOHcAPOcAHecAHecAHecA3ccA3AeBwAf/4Af/4AP/wAAAAAAAAAAAAB4AABwf8B2f/B/cef/8eDwf+D4ceH+ceH3f+H3cePzceNwceZwf+BwceBwwIAc4QC88cG8cuO8cve8Bvef/3cf/yAP/gABwEABwOf///ABwADBwwD//4D//8Dhw4D//4Dhw4ABwwH//4D//8ABw7f///ABw4ABw4H//4ABw4ABwgAfwAAHwAAHgAAAAAAAewAAc8AAccAAcOH///H///HgeAHgeAHieYH/OeH/u8HnO8HnP4HHH4HHHwHHHwHPHxHfHxOOP7OMd/MA4/IBgfYGAPAAAAAAAAAAAMAAAef///APAAAPAAAPAAAPAAAP/wAP/4AOB4AOBwAeBwAeBwAcDwAcDwA4DwA4DwBwDgDj/gHA/gMAfAYAeAAAAADwAADgAADgAEHgf+Hmf//+cPf/cOHPcOPOcOOOcOOOcOOecOcecOcccOcccOH4cOD4cOB+cOB+f+DvcOHPcOMCcMYAQAAAAAADgAADwQABwYH//8AcHgAOHEAOOOf///P///B//wB//4BwBwB//wBwBwBwBwB//wBxBwD44ACc4cGcZOOcBHef/ncf/iAP+AADwAADwAADwAADwAADwAADwMADwef///ADwAADwAAHgAAHoAAHoAAHMAAPGAAOHAAeHgAcDwA4D8BwB/DgA+GAAcYAAMAAAAAAAAAB4AABwAABwMABwOf///ABwAABwAABwIABwcP//+AAAAAAAAAAAgD//4D//8DwB4DwB4DwB4DwB4DwB4D//4DwB4DgB4AAAAAGAOAfAOB/vOP8OOA4OOA4OOA5OOA7uOf/+OB4OOB8OOD+OOD/OOH7uOH7uOO5uOM4OOY4IOg4AOA4D+A4A+A4A8A4AYAAAAAAAAAAAYAAA8P//+AAAAAAAAAAAAAAAAAAAAAABgAADwD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAff///AAAAAAAAAAAAe9gee//+e/wee5wee5weexweehweehweehweexweeZ/+edweedweedwef9wee9wee9weexweeBweeB/+eBweeBwcAAAAAAAIAAAcP//+AePAAePAAePAAePAAePAAePEAePOf///AcPAAcPAAcPAAcPAA8PAA8PAA4PABwPADgPADAPAOAPAYAPAAAAAAD4AADwIADweP//+AHgAAHg4H//8APAAAOAEAeAOf///A5xABxxwDhy/H5z/Md3uQd+AAP/AA93wD5z4Hxx4DHw4ADwAADAAAAAAA4AAA+AAA8AMB4AeB//+Dw8ADg8AHA8APA84N//+R//8B48AB48AB48AB48MB48ef///AA8AAA8AAA8AAA8AAA8AAA8AAAAAAHAAAHgAAHgMAPAef///AeAAAcAAA8AgA//wB//4D8BwD8BwG//wI8BwA8BwA8BwA//wA8BwA8BwA8PwA8HwA8DwA4DgADgAAH4AAH4AAPMAAfHAAcHwA4D/BwN/DgP+G//MYDwAADwYADw8P//+ADwABjyAB7zwDzx4Djw8HDw8OPweYHwcAHgAACAAAAAAAAAYAAA8H//+ADgAAHgAAHgAAHgAAHAAAHBAD//gD//wAPDgAODgAODgAeDgAeDgAeDgAcDgAcDmA8Dvf///AAAAAAAAAAAAHAAEDgAODz//DwAAB5gcf9weP9weA5wcA5wcBx/8DhwYDzAEH7/+P///b/nODjnODj/+DjnODjnODjnODj/+DjgODjgOAAAAB4wABw8ABx4Mfx4edx//dx0AdznAdzHgd2Dgd0DgdyAIdz/+dznedznedznedznedznedznedznedzneBz/+BzgeBjgcAAAAA4AEA8/+Ee//HuAOHMAOHAAOHAAOHAAOHAAOHAAOHAAOHAAOHAAOHAAOHAAOHAAOHAAOHAAOHAD+HAB+HAA+HAAYAAAAAB4AABwABxwwBxx4Bx/8BxwABxwABxwMBx4ff///AB4AAxwgB9x4B5x8DxzwDh3wHB/gMB/AAA+AAD4AAHgAA+AAHwAAAAAAADgAADwMABwef//+AACAA//AA//gA4HgA4HgA//gA4HgMgAMP//+P//+Of8eOf/eOeOeOeOeOf+eOeOeOcB8OAAcOAAYAAAAAAAAADngAP3AB/HAH8HAAcHAAcHAAcHAAcHAAcHEAcHOf///AcHAAcHAAcHAA8HAA4HAA4HABwHABwHADgHADAHAGAHAIAHAAPsAAPPAAPHgAPDgAPDsAPAef///APcAAPc4APc8APd4AOf4AOfwAefgAcfgAcfAA4eAA48CBx8CDj8CHGf/GYf/YAP+AAAAAAAAH//gD//wAADwA8DwA8DwA8DgA4DgA4HgA4HgB4HkB//+B///AQAPAAGOAAPOf//uAAAeAAAeAAA+AAD8AAB8AAB4AAAAHgPAnYPM3f/+/cPI/YPMfz/+/wPAXoPGH////8AAHj/8Pz/+P7gcP/gcff/8ffgcfDgc3D/8nDgcHDgcHDh8HDg8HDg4AAAAAAAAHgHADgHADgHABSHGf7nPf/nPA7nPB7nPBz//DznPD/nPH/nPPvnPbj//TjnPDjHEDgHADgHADgHADgHADgHADgHAAAAA';
const RIBBON = [['#d8402f', '#8c211b'], ['#f5cf6b', '#c98722'], ['#ef7a62', '#b8392c'], ['#e9a23b', '#a8691c'], ['#f4a7a0', '#d0605a'], ['#fbe3a4', '#dfa032']];
const W0 = 36, H0 = 126;   /* (a scroll, in cells) */
let bytes = null, order = null, end = null;

/** a scroll's paper with its four characters, and its rod */
function paper(words) {
  bytes = bytes || Uint8Array.from(atob(BITS), (q) => q.charCodeAt(0));
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), w = W0 - 4;
  cv.width = W0; cv.height = H0;
  cells(c, [[2, 0, w, H0]], '#c8352b'); cells(c, [[2, 0, 1, H0]], '#ea7a68'); cells(c, [[W0 - 3, 0, 1, H0]], '#8c211b');
  cells(c, [[4, 6, w - 4, 1], [4, H0 - 7, w - 4, 1], [4, 6, 1, H0 - 12], [W0 - 5, 6, 1, H0 - 12]], '#dfa032');
  for (const [x, y] of [[4, 6], [W0 - 7, 6], [4, H0 - 9], [W0 - 7, H0 - 9]]) cells(c, [[x, y, 3, 3]], '#f5cf6b');
  [...words].forEach((ch, i) => {
    const at = CHARS.indexOf(ch) * 72, on = (x, y) => bytes[at + y * 3 + (x >> 3)] >> (7 - (x & 7)) & 1;
    for (const [d, col] of [[1, '#8c211b'], [0, '#fbe3a4']]) for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (on(x, y)) cells(c, [[6 + x + d, 11 + i * 27 + y + d]], col);
  });
  return cv;
}
function rod() {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W0; cv.height = 5;
  cells(c, [[0, 0, W0, 5]], '#8a4f1c'); cells(c, [[0, 1, W0, 1]], '#d99a45'); cells(c, [[0, 2, W0, 1]], '#b9742c'); cells(c, [[0, 0, 3, 5], [W0 - 3, 0, 3, 5]], '#dfa032'); cells(c, [[0, 1, 3, 1], [W0 - 3, 1, 3, 1]], '#fff0c0');
  return cv;
}

/** year: whose festival it is; x, y: where it was pressed, in the window's px */
export function luck(year, x = innerWidth / 2, y = innerHeight) {
  if (end) end();
  const calm = still(), dpr = window.devicePixelRatio || 1, box = document.createElement('div'), cv = document.createElement('canvas'), row = document.createElement('div');
  box.className = 'hol'; box.style.cssText = 'position:fixed;inset:0;z-index:90;pointer-events:none;overflow:hidden';
  cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;left:0;top:0;image-rendering:pixelated';
  row.style.cssText = 'position:absolute;inset:0 0 9%;display:flex;align-items:center;justify-content:center'; row.setAttribute('aria-hidden', 'true');
  box.append(cv, row); document.body.append(box);
  const w = box.offsetWidth, h = box.offsetHeight, n = w > 700 ? 5 : 3, k = Math.max(1, Math.floor(Math.min(w * .92 / (n * W0 + (n - 1) * 12), h * .4 / H0, 2.25) * dpr)) / dpr;
  /* the new year's own wish in the middle, the others about it, each seen before one comes again (the year of the goat
     has one of its own) */
  if (!order) order = (year - 2027) % 12 ? [...WORDS] : [...WORDS.slice(0, 2), GOAT, ...WORDS.slice(2)];
  const some = order.splice(0, n - 1); order.push(...some); some.splice(n >> 1, 0, FIRST);
  row.style.gap = 12 * k + 'px';
  some.forEach(([words, sense], i) => {
    const one = document.createElement('div'), sheet = paper(words), top = rod(), low = rod(), say = document.createElement('p'), px = (q, t) => { q.style.cssText = `position:absolute;left:0;top:${t * k}px;width:${q.width * k}px;height:${q.height * k}px;image-rendering:pixelated`; return q; };
    one.style.cssText = `position:relative;flex:none;width:${W0 * k}px;height:${(H0 + 10) * k}px;margin:${i % 2 ? 22 : 0}px 0 ${i % 2 ? 0 : 22}px`;
    px(sheet, 4); px(top, 0); px(low, H0 + 3);
    say.style.cssText = `position:absolute;left:50%;top:100%;translate:-50% 6px;width:max-content;max-width:${Math.max(84, (W0 + 8) * k)}px;margin:0;padding:3px 7px;background:var(--bg);color:var(--ink);font:500 14px/18px var(--f-text);text-align:center`;
    say.textContent = sense; one.append(sheet, top, low, say); row.append(one);
    if (calm) return;
    /* (they pop out rolled up, all but at once, and fall open) */
    const wait = Math.abs(i - (n >> 1)) * 90, T = { duration: 620, delay: wait + 200, fill: 'backwards', easing: 'cubic-bezier(.3, 1.25, .5, 1)' };
    one.animate([{ transform: `translateY(${H0 * k * .3}px) scale(.2)`, opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 300, delay: wait, fill: 'backwards' });
    sheet.animate([{ clipPath: 'inset(0 0 98% 0)' }, { clipPath: 'inset(0)' }], T); low.animate([{ transform: `translateY(${-(H0 - 2) * k}px)` }, { transform: 'none' }], T);
    say.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: wait + 760, fill: 'backwards' });
  });
  tell(some.map((q) => q.join(', ')).join('. '), () => end === off);
  let raf = 0, timer = 0;
  const off = () => { cancelAnimationFrame(raf); clearTimeout(timer); cut(box); tell(''); removeEventListener('pointerdown', off, true); removeEventListener('keydown', key, true); if (end === off) end = null; };
  const key = (e) => { if (e.key !== 'Tab' && e.key !== 'Shift') off(); };
  end = off;
  timer = setTimeout(() => { if (calm) off(); else row.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(() => cut(row), () => {}); }, 6000);
  setTimeout(() => { if (end !== off) return; addEventListener('pointerdown', off, true); addEventListener('keydown', key, true); }, 350);
  if (!calm) rain(cv, w, h, dpr, x, y, (q) => { raf = q; }, off);
}

/* what comes down, in cells near the page's own, thirty pictures a second: streamers that curl, red packets that turn as they sway, small paper */
function rain(cv, w, h, dpr, px, py, keep, done) {
  const u = Math.max(1, Math.round((w > 700 ? 2.2 : 1.6) * dpr)) / dpr, g = (w > 700 ? 3 : 2.4) / u, W = Math.ceil(w / u), H = Math.ceil(h / u), c = cv.getContext('2d'), R = rng(Math.floor(Math.random() * 1e6)), many = Math.max(.55, Math.min(1.5, w / 1260)), X = px / u, Y = py / u;
  cv.width = W; cv.height = H; cv.style.width = W * u + 'px'; cv.style.height = H * u + 'px';
  const red = sprite('packet', stageOf()), list = (n, make) => Array.from({ length: Math.round(n * many) }, (_, i) => make(i));
  /* (thrown up from x, y against the air; or let go over the window) */
  const up = (v0, v1) => { const a = -Math.PI / 2 + (R() - .5) * 1.5 + (X < W * .3 ? .35 : X > W * .7 ? -.35 : 0), v = (v0 + R() * v1) * g; return { x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: R() * .15 }; };
  const over = (i, of, len) => ({ x: ((i + R()) / of) * W, y: -16, vx: 0, vy: 0, t: R() * len });
  const P = { v: () => ({ v: (26 + R() * 16) * g, p: R() * 6.3, s: 1.4 + R() * 1.4, a: (4 + R() * 7) * g, c: RIBBON[Math.floor(R() * RIBBON.length)] }) };
  const curls = [...list(16, () => ({ ...P.v(), ...up(120, 150), l: 15 + Math.floor(R() * 10) })), ...list(26, (i) => ({ ...P.v(), ...over(i, 26 * many, 3.4), l: 18 + Math.floor(R() * 18) }))];
  const packets = [...list(5, () => ({ ...P.v(), ...up(110, 110) })), ...list(17, (i) => ({ ...P.v(), ...over((i * 7) % 17, 17 * many, 3.6) }))];
  const bits = [...list(50, () => ({ ...P.v(), ...up(70, 210) })), ...list(46, (i) => ({ ...P.v(), ...over(i, 46 * many, 4) }))];
  const DRAG = 1.9, at = (q, t) => { const e = (1 - Math.exp(-DRAG * t)) / DRAG; return [q.x + q.vx * e + q.a * Math.sin(t * q.s + q.p) * Math.min(1, t), q.y + (q.vy - q.v) * e + q.v * t]; };
  let t0 = 0, last = 0;
  const step = (now) => {
    if (now - last < 27) return keep(requestAnimationFrame(step));
    last = now; if (!t0) t0 = now;
    const t = (now - t0) / 1000; let left = 0;
    c.clearRect(0, 0, W, H);
    for (const q of bits) { const s = t - q.t; if (s < 0) { left++; continue; } const [x, y] = at(q, s); if (y > H) continue; left++; const f = Math.sin(s * q.s * 5 + q.p) > 0; c.fillStyle = q.c[f ? 0 : 1]; c.fillRect(Math.round(x), Math.round(y), f ? 2 : 1, f ? 1 : 2); }
    for (const q of curls) {
      const s = t - q.t; if (s < 0) { left++; continue; }
      const [x, y] = at(q, s); if (y - q.l > H) continue; left++;
      const long = Math.min(q.l, s * 40);
      for (let j = 0; j < long; j++) { const f = j * .42 - s * 5 + q.p, turn = Math.cos(f), wide = Math.max(1, Math.round(Math.abs(turn) * 3)); c.fillStyle = q.c[turn > 0 ? 0 : 1]; c.fillRect(Math.round(x + 3.4 * Math.sin(f) - wide / 2), Math.round(y - j * 1.15), wide, 2); }
    }
    for (const q of packets) { const s = t - q.t; if (s < 0) { left++; continue; } const [x, y] = at(q, s); if (y > H) continue; left++; const wide = Math.max(2, Math.round(9 * Math.abs(Math.cos(s * q.s * 1.3 + q.p)))); c.drawImage(red, Math.round(x - wide / 2), Math.round(y), wide, 13); }
    if (left && t < 14) keep(requestAnimationFrame(step)); else done();
  };
  keep(requestAnimationFrame(step));
}
