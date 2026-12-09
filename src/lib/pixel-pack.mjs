// Pixel grids packed as short strings (the speed plan's A2, 2026-12-09). A grid in the home's art is an array of
// rows of one length, a cell a character ('.' empty, else a key of its palette: util.js KEYS). Packed, it is one
// string: '~', its width, '~', then its rows run together, each run of three or more of one cell written as that
// cell and its length in the digits below (no cell is one of them, and none needs escaping in JSON or in a
// template literal). What it saves is the bytes a phone reads and parses before the home shows; gzip took most of
// the repeats already.
//   pack(value)    the value with every grid in it packed (build time: src/integrations/home-art.mjs); throws where
//                  the packed value would not unpack to the same, so nothing reaches a page that draws other cells
//   unpack(value)  the value with every packed grid made rows again, in place (the browser: scripts/home/art.js)

const DIG = '!#%&()*+,-';   /* 0-9 */
const CELL = /^[.0-9A-Za-z]+$/;

function isGrid(v) {
  if (!Array.isArray(v) || !v.length) return false;
  const w = typeof v[0] === 'string' ? v[0].length : 0;
  return w > 0 && v.every((r) => typeof r === 'string' && r.length === w && CELL.test(r));
}
function packGrid(rows) {
  const s = rows.join('');
  let out = `~${rows[0].length}~`;
  for (let i = 0; i < s.length;) {
    let j = i + 1;
    while (j < s.length && s[j] === s[i]) j++;
    const n = j - i;
    out += n >= 3 ? s[i] + String(n).replace(/\d/g, (d) => DIG[d]) : s.slice(i, j);
    i = j;
  }
  return out;
}
function unpackGrid(p) {
  const k = p.indexOf('~', 1), w = +p.slice(1, k);
  let s = '', last = '';
  for (let i = k + 1; i < p.length;) {
    const d = DIG.indexOf(p[i]);
    if (d < 0) { last = p[i++]; s += last; continue; }
    let n = 0;
    while (i < p.length && DIG.indexOf(p[i]) >= 0) n = n * 10 + DIG.indexOf(p[i++]);
    s += last.repeat(n - 1);
  }
  const rows = [];
  for (let r = 0; r < s.length; r += w) rows.push(s.slice(r, r + w));
  return rows;
}

function walkPack(v) {
  if (isGrid(v)) return packGrid(v);
  if (typeof v === 'string' && v[0] === '~') throw new Error(`pixel-pack: a string begins with "~" and would read as a grid: ${v.slice(0, 40)}`);
  if (Array.isArray(v)) return v.map(walkPack);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walkPack(x)]));
  return v;
}

export function pack(value) {
  const packed = walkPack(value);
  if (JSON.stringify(unpack(JSON.parse(JSON.stringify(packed)))) !== JSON.stringify(value)) throw new Error('pixel-pack: the packed art does not unpack to the same');
  return packed;
}

export function unpack(v) {
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) v[i] = typeof v[i] === 'string' && v[i][0] === '~' ? unpackGrid(v[i]) : unpack(v[i]); return v; }
  if (v && typeof v === 'object') { for (const k in v) v[k] = typeof v[k] === 'string' && v[k][0] === '~' ? unpackGrid(v[k]) : unpack(v[k]); return v; }
  return v;
}
