// The home's pixel art in two modules (the speed plan's A2, 2026-12-09), made at build time from the one file the
// artist's tools write, src/scripts/home/art.json, which stays the source:
//   virtual:zl-home-art         what the home draws before anything is in hand: the five cities' icons (line art
//                               and colour), the four marks, the weather's box and dither, which scene a city
//                               shows per stage, and each scene icon's size (a city's frame is the largest of
//                               them). In the engine's own module: the home waits for it
//   virtual:zl-home-art-scenes  the rest, shown only in hand: the scene icons, the traveller's things, the weather
//                               and the stage palettes redone for them. Imported as the engine's mount begins
//                               (scripts/home/art.js loadScenes); a city in hand waits for it
// Both with their grids packed (lib/pixel-pack.mjs), as JSON.parse of one string, which a browser reads faster
// than the same object written as code. On 2026-12-08 the art was 291 of the engine's 353 KB.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pack } from '../lib/pixel-pack.mjs';

const ART = fileURLToPath(new URL('../scripts/home/art.json', import.meta.url));
const IDS = { 'virtual:zl-home-art': 'core', 'virtual:zl-home-art-scenes': 'scenes' };

/** the art split in its two parts (exported for a check) */
export function splitArt(a) {
  const sizes = {};
  for (const [k, v] of Object.entries(a.altIcons || {})) if (v.w || v.h) sizes[k] = { w: v.w, h: v.h };
  const core = { icons: a.icons, social: a.social, weather: { box: a.weather.box, bayer: a.weather.bayer }, scenes: a.scenes, sizes };
  const { icons, social, weather, scenes, ...later } = a;
  const { box, bayer, ...wrest } = weather;
  return { core, scenes: { ...later, weather: wrest } };
}

export function homeArt() {
  return {
    name: 'zl-home-art',
    resolveId(id) {
      return IDS[id] ? `\0${id}` : undefined;
    },
    load(id) {
      const part = id[0] === '\0' ? IDS[id.slice(1)] : undefined;
      if (!part) return undefined;
      this.addWatchFile(ART);
      const parts = splitArt(JSON.parse(fs.readFileSync(ART, 'utf8')));
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(pack(parts[part])))});\n`;
    },
  };
}
