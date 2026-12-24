// The holiday the site is dressed for on a day, or none (the owner, 2026-12-23: Christmas, New Year and the Spring
// Festival, each its own look, about a week either side of the day, on their own). Pure and small: every page reads
// it with its today (scripts/today.js: Boston's day, or the address's ?today=YYYY-MM-DD), and only on such a day is
// the rest asked for (nav.js, home.js, art.js), so on any other day a page costs this file alone.
//   christmas  December 14 to 28
//   newyear    December 29 to January 8 (Christmas and New Year are a week apart: they share the days between them,
//              the 28th Christmas's last); year: the year that begins
//   spring     the Spring Festival, seven days before its day to seven after
// The Spring Festival's days are the Hong Kong Observatory's (its Gregorian-Lunar calendar tables), written out: a
// browser's own Chinese calendar is a day off where the new moon falls near midnight in China (2027 and 2030 are).
// After the last of them the Spring Festival is not dressed: add the next years' here.
const FIRST = 2027, SPRING = [206, 126, 213, 203, 123, 211, 131, 219, 208, 128, 215, 204, 124, 212];   /* (month and day, a year each from 2027 to 2040) */
const SIDE = 7;

/** the holiday of a day (a Date at local noon, as today.js gives it): { id, year } or null */
export function holidayOf(d) {
  const y = d.getFullYear(), md = (d.getMonth() + 1) * 100 + d.getDate();
  if (md >= 1214 && md <= 1228) return { id: 'christmas', year: y };
  if (md >= 1229) return { id: 'newyear', year: y + 1 };
  if (md <= 108) return { id: 'newyear', year: y };
  const day = SPRING[y - FIRST];
  if (!day) return null;
  const off = Math.round((Date.UTC(y, d.getMonth(), d.getDate()) - Date.UTC(y, Math.floor(day / 100) - 1, day % 100)) / 864e5);
  return Math.abs(off) <= SIDE ? { id: 'spring', year: y } : null;
}

/** on a holiday, dress (a function given it, which loads what it needs) once the page has loaded, or two seconds in
    where its photographs are slow, so nothing of the holiday's is asked for before the page's own; a dressing that
    fails leaves the page as it is on any day */
export function onHoliday(d, dress) {
  const h = holidayOf(d);
  if (!h) return;
  let on = false;
  const go = () => { if (on) return; on = true; dress(h).catch((e) => console.error('holiday', e)); };
  if (document.readyState === 'complete') go(); else { addEventListener('load', go, { once: true }); setTimeout(go, 2000); }
}
