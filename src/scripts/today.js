// The site's today: Boston's calendar day, for every page that says what is now, next or running ("now", "next",
// "in N days" on race, the home's race door, every page's footer, "teaching now" on teach). He lives there: a race is
// under way on its day in Boston, wherever the visitor is (by the visitor's own day a race was "now" in China from
// noon the day before, Boston's time). The build takes the same day (pages/index.astro, race/[...season].astro,
// components/Footer.astro). One override for checks: ?today=YYYY-MM-DD, strictly so (a day in the calendar, nothing
// after it); any other ?today= is not heard. Pure and small: every page's footer reads it.
//   bostonDay(d)        a moment's calendar day in Boston, 'YYYY-MM-DD' (the build runs in UTC: at 1am UTC on January
//                       1st Boston is still in the old year)
//   dayOf(s)            'YYYY-MM-DD' as a Date at local noon (a calendar day, as every race date is taken), or null
//                       where it is no day in the calendar
//   todayOf(search, now) the day a page is shown for, a Date at local noon: the ?today= of the address (search,
//                       location.search) where it names a day, else Boston's day at now (the moment it is)
// Boston is always 4 or 5 hours behind UTC (summer and winter time). Most of the day both give the same calendar day,
// read from the clock with no Intl; only in the hour they differ (Boston's 11pm-midnight in winter, midnight-1am in
// summer) does Intl say which. The first Intl.DateTimeFormat of a page costs about 40-65 ms at 4x CPU (any locale, zone
// or none), on every page's first screen (A8, 2026-12-09); so it is made on that need only. A moment before 1900
// (Boston kept its own sun time until 1883), after the year 9999, or no number at all (an Invalid Date, undefined)
// goes to Intl too, which answers as before.
var FMT, H = 36e5;
function ymd(t) { var u = new Date(t), m = u.getUTCMonth() + 1, d = u.getUTCDate(); return u.getUTCFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d; }
export function bostonDay(d) {
  var t = Math.trunc(+d), a = ymd(t - 4 * H);
  if (t >= -22089888e5 && a.length === 10 && a === ymd(t - 5 * H)) return a;
  FMT = FMT || new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
  var p = FMT.formatToParts(d), v = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
  return v('year') + '-' + v('month') + '-' + v('day');
}
export function dayOf(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  var d = new Date(+m[1], m[2] - 1, +m[3], 12);
  return d.getFullYear() === +m[1] && d.getMonth() === m[2] - 1 && d.getDate() === +m[3] ? d : null;
}
export function todayOf(search, now) {
  var asked = dayOf(new URLSearchParams(search || '').get('today') || '');
  return asked || dayOf(bostonDay(now || new Date()));
}
