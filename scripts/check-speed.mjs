#!/usr/bin/env node
/**
 * Speed check: loads pages in headless Chrome over the DevTools protocol and
 * compares the medians with limits. Run by hand; it is not part of
 * `npm run check` and not part of the deploy.
 *
 *   npm run build && npm run preview          (serves http://localhost:4321)
 *   node scripts/check-speed.mjs              (or: npm run speed)
 *   node scripts/check-speed.mjs --base https://zhenyuanlu.com
 *   node scripts/check-speed.mjs --runs 3 --profiles phone --pages /,/race/ --json speed.json
 *   compare a new build with live, loaded in turns so both see the same machine state:
 *     npm run preview -- --port 4500
 *     node scripts/check-speed.mjs --base https://zhenyuanlu.com --compare http://localhost:4500
 *   On this PC Windows reserves ports 4308-4407, so the default preview port 4321 does not start:
 *   use `npm run preview -- --port 4500` and `--base http://localhost:4500` (or `--compare`).
 *
 * Options: --base <url>  --compare <url>  --runs <n, default 5>  --profiles phone,desk
 *          --pages <paths, comma separated>  --json <file>
 * Exit: 0 all limits pass, 1 a limit fails or a page logs an error, 2 a base does not answer.
 *
 * ABSOLUTE NUMBERS DEPEND ON THE MACHINE. The A1 build measured /race/ phone TBT 113 ms on
 * 2026-12-08 and about 340 ms on 2026-12-11, on the same PC and the same Chrome 158. A limit
 * failure is a prompt to rerun with --compare against live or the previous build, not proof
 * of a regression. Judge a change by the difference of two builds loaded in the same run.
 *
 * Measures, per page and profile, the median of --runs cold loads (cache cleared and
 * disabled before each; runs interleave across the pages):
 *   FCP, LCP   first and largest contentful paint (ms)
 *   TBT        total blocking time: each long task's time over 50 ms, counted after FCP (ms)
 *   Long       longest single task (ms)
 *   CLS        cumulative layout shift
 *   KB, ImgKB  KB transferred in all, and in images (compressed bytes on the wire) over the
 *              whole load and settle
 *   ImgLoad    KB of images finished before the `load` event: the pictures of the first view
 *   Live       home only: ms until the engine takes over (`.flow[data-live]`)
 * Any page error, console error or console warning, and any HTTP status of 400 or more
 * on the page itself, fails the page.
 *
 * Profiles (the ones every number in docs/plans/2026-12-08-speed-and-pixel-detail.md used):
 *   phone  390 x 844 at 3x, mobile, CPU 4x slower, slow 4G (1.6 Mbps down, 750 kbps up, 150 ms)
 *   desk   1463 x 914 at 1.75x, no throttling
 * Google Analytics and Tag Manager URLs are blocked (gtag.js alone is about 172 KB).
 * Each load settles 4 s after the load event, then waits for an idle moment, so late long
 * tasks count.
 *
 * Limits are in LIMITS below. A `max` fails the row. A `goal` is the plan's target where
 * today's median misses it: a miss is shown as a note, not a failure. A limit set from
 * a median is that median plus 25 % (timing) or 10 % (bytes), rounded up; it guards against going backwards.
 *
 * Numbers move with the load of the machine and the network. Compare runs taken the same
 * way (same host, nothing else heavy running), and run again before you believe a fail
 * that sits within 25 % of its limit.
 *
 * Chrome: set CHROME to a chrome executable, else the usual install paths are tried.
 * The profile lives in a fresh folder under HEADLESS_TMP (else the OS temp folder) with an
 * owner file, and is removed at the end; Chrome is closed gracefully, then only the process
 * this script started is killed (by PID). Folders left by a dead run are swept at launch.
 * This follows rules 1 to 4 of overview/docs/machine-storage.md; rule 5 (the shared launcher)
 * cannot apply to a standalone file in the production repo.
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/* ---- limits --------------------------------------------------------------------------
 * LIMITS[page][profile][metric] = { max, goal?, src }. Rows not listed are not checked
 * (their medians still print). Source comments say how each value was chosen. */
/* How the numbers were chosen (medians of 5 cold runs, 2026-12-11; "live" = https://zhenyuanlu.com,
 * "prev" = a local `astro preview` of the same code):
 *   - Timing rows (FCP, LCP, TBT, longest task): the worse of the live and prev medians plus 25 %,
 *     rounded up. Medians of whole runs swing about +-20 % on one PC in a day, so a tighter limit
 *     fails by chance. Floors: TBT 50 ms, longest task 200 ms (see longFloor), so a page that measures 0 is not
 *     held to 0.
 *   - Byte rows (imgload, imgkb): plus 10 %, rounded up; bytes do not move with machine load.
 *   - Where a plan target is missed today, the row also carries it as `goal` (a note, not a fail).
 *   - Every page: CLS at most 0.1 on both profiles.
 * They are absolute numbers: see the note in the header about machine load. */
const PLAN = 'docs/plans/2026-12-08-speed-and-pixel-detail.md';
const cls = { max: 0.1, src: 'CLS rule for every page' };
const tbtFloor = { max: 50, src: 'floor: both medians 0 to 3 ms' };
/* A single task under 200 ms keeps a tap's response in the "good" band (INP 200 ms). On pages with no plan
 * target the longest task comes and goes (0 on one load, 100-160 ms on the next, live and local differ), so
 * a limit from its median fails by chance; 200 ms is the floor for those rows (2026-12-11, coordinator). */
const longFloor = { max: 200, src: 'floor: one task under 200 ms (INP good); medians 0 to 160 ms move by chance' };
const LIMITS = {
  '/': {
    phone: {
      fcp: { max: 1055, goal: 800, src: `live 844 ms, prev 764 ms; +25 %; goal: ${PLAN} A2` },
      tbt: { max: 248, goal: 100, src: `prev 198 ms (live 16); +25 %; goal: ${PLAN} A2` },
      long: { max: 483, src: 'live 386 ms (prev 241); +25 %' },
      cls,
    },
    desk: { cls },
  },
  '/race/': {
    phone: {
      tbt: { max: 459, goal: 200, src: `live 367 ms (prev 336); +25 %; goal: ${PLAN} A1` },
      long: { max: 323, goal: 150, src: `live 258 ms (prev 249); +25 %; goal: ${PLAN} A1` },
      cls,
    },
    desk: { cls },
  },
  '/see/': {
    phone: {
      lcp: { max: 1710, goal: 1500, src: `prev 1300-1368 ms after A10 (2026-12-11; live then 1696-1756); +25 %; goal: ${PLAN} A3, met by A10` },
      imgload: { max: 491, goal: 400, src: `446 KB on live and prev in every run; +10 %; goal: ${PLAN} A3 (pictures before the load event)` },
      imgkb: { max: 822, src: '746 KB on both; +10 %; guard on the whole load and settle' },
      tbt: tbtFloor, long: longFloor, cls,
    },
    desk: { cls },
  },
  '/build/': {
    phone: { tbt: { max: 77, src: 'prev 61 ms (live 9); +25 %' }, long: longFloor, cls },
    desk: { cls },
  },
  '/teach/': { phone: { tbt: tbtFloor, long: longFloor, cls }, desk: { cls } },
  '/blog/': { phone: { tbt: tbtFloor, long: longFloor, cls }, desk: { cls } },
  '/blog/lfia/': {
    phone: { tbt: { max: 72, src: 'prev 57 ms (live 0); +25 %' }, long: { max: 267, src: 'live 213 ms (prev 107); +25 %' }, cls },
    desk: { cls },
  },
  '/see/focus/': { phone: { tbt: tbtFloor, long: longFloor, cls }, desk: { cls } },
};

const PAGES = ['/', '/race/', '/see/', '/build/', '/teach/', '/blog/', '/blog/lfia/', '/see/focus/'];
const PROFILES = {
  phone: { w: 390, h: 844, dpr: 3, mobile: true, cpu: 4, net: { latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 } },
  desk: { w: 1463, h: 914, dpr: 1.75, mobile: false, cpu: 1, net: null },
};
const METRICS = [
  { key: 'fcp', label: 'FCP' }, { key: 'lcp', label: 'LCP' }, { key: 'tbt', label: 'TBT' },
  { key: 'long', label: 'Long' }, { key: 'cls', label: 'CLS' }, { key: 'kb', label: 'KB' },
  { key: 'imgkb', label: 'ImgKB' }, { key: 'imgload', label: 'ImgLoad' }, { key: 'live', label: 'Live', only: '/' },
];
const SETTLE_MS = 4000;
const LOAD_TIMEOUT_MS = 60000;

/* ---- options ---------------------------------------------------------------------- */
function parseArgs(argv) {
  const o = { base: 'http://localhost:4321', compare: '', runs: 5, profiles: Object.keys(PROFILES), pages: PAGES, json: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], v = argv[i + 1];
    if (a === '--base') { o.base = v.replace(/\/+$/, ''); i++; }
    else if (a === '--compare') { o.compare = v.replace(/\/+$/, ''); i++; }
    else if (a === '--runs') { o.runs = Math.max(1, parseInt(v, 10) || 5); i++; }
    else if (a === '--profiles') { o.profiles = v.split(',').filter(Boolean); i++; }
    else if (a === '--pages') { o.pages = v.split(',').filter(Boolean).map((p) => (p.startsWith('/') ? p : `/${p}`)); i++; }
    else if (a === '--json') { o.json = v; i++; }
    else { console.error(`Unknown option: ${a}`); process.exit(2); }
  }
  for (const p of o.profiles) if (!PROFILES[p]) { console.error(`Unknown profile: ${p} (phone, desk)`); process.exit(2); }
  return o;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };

/* ---- Chrome ----------------------------------------------------------------------- */
function findChrome() {
  const env = process.env;
  const candidates = [
    env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    env.LOCALAPPDATA && `${env.LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find((c) => fs.existsSync(c));
  if (!found) { console.error('Chrome not found. Set CHROME to the path of chrome.exe (or chrome).'); process.exit(2); }
  return found;
}

let chrome = null, runDir = '';
function stopChrome() {
  if (chrome && chrome.pid && chrome.exitCode === null) {
    if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
    else { try { process.kill(chrome.pid, 'SIGKILL'); } catch { /* already gone */ } }
  }
  chrome = null;
}
function removeRunDir(dir = runDir) {
  if (!dir) return;
  for (let i = 0; i < 10; i++) {
    try {
      for (const sub of ['profile', 'tmp']) fs.rmSync(path.join(dir, sub), { recursive: true, force: true });
      fs.rmSync(path.join(dir, 'owner.json'), { force: true }); /* the owner file goes last */
      fs.rmdirSync(dir);
      break;
    } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300); }
  }
  if (dir === runDir) runDir = '';
}
function cleanup() { stopChrome(); removeRunDir(); }
process.on('exit', cleanup);
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { cleanup(); process.exit(130); });

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
/* Remove run folders of dead runs: this host, and both the node and the chrome PID gone. */
function sweepStale(base) {
  for (const name of fs.readdirSync(base)) {
    if (!name.startsWith('check-speed-')) continue;
    const dir = path.join(base, name);
    try {
      const own = JSON.parse(fs.readFileSync(path.join(dir, 'owner.json'), 'utf8'));
      if (own.host === os.hostname() && !alive(own.node) && !alive(own.chrome)) removeRunDir(dir);
    } catch { /* no owner file: not ours to judge */ }
  }
}

/* Ask Chrome to close, wait a moment, then kill the tree by PID and remove the run folder. */
async function closeChrome(c) {
  try { await Promise.race([c.send('Browser.close'), sleep(1500)]); } catch { /* socket closed already */ }
  for (let i = 0; i < 10 && chrome && chrome.exitCode === null; i++) await sleep(200);
  c.close();
  cleanup();
}

async function launchChrome() {
  const base = process.env.HEADLESS_TMP || os.tmpdir();
  fs.mkdirSync(base, { recursive: true });
  sweepStale(base);
  runDir = fs.mkdtempSync(path.join(base, 'check-speed-'));
  const profile = path.join(runDir, 'profile'), tmp = path.join(runDir, 'tmp');
  fs.mkdirSync(tmp, { recursive: true });
  chrome = spawn(findChrome(), [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--mute-audio', 'about:blank',
  ], { stdio: 'ignore', env: { ...process.env, TEMP: tmp, TMP: tmp } });
  fs.writeFileSync(path.join(runDir, 'owner.json'), JSON.stringify({ host: os.hostname(), node: process.pid, chrome: chrome.pid }));
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100; i++) {
    try { const port = fs.readFileSync(portFile, 'utf8').split('\n')[0]; if (port) return Number(port); } catch { /* not written yet, or Chrome still holds it */ }
    await sleep(200);
  }
  throw new Error('Chrome did not open its DevTools port');
}

async function connect(port) {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    try { target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(); } catch { await sleep(200); }
  }
  if (!target) throw new Error('No DevTools target');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j); });
  let id = 0;
  const pending = new Map(), listeners = new Set();
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
    else if (m.method) for (const l of [...listeners]) l(m);
  });
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  return { send, on: (l) => listeners.add(l), off: (l) => listeners.delete(l), close: () => ws.close() };
}

/* Observers installed before any page script runs. */
const OBSERVERS = `(() => { const p = window.__p = { lcp: 0, fcp: 0, lt: [], cls: 0, live: 0 };
  const obs = (type, fn) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true }); } catch (e) {} };
  obs('layout-shift', (e) => { if (!e.hadRecentInput) p.cls += e.value; });
  obs('largest-contentful-paint', (e) => { p.lcp = e.startTime; });
  obs('longtask', (e) => { p.lt.push([e.startTime, e.duration]); });
  obs('paint', (e) => { if (e.name === 'first-contentful-paint') p.fcp = e.startTime; });
  new MutationObserver((ms, o) => { if (document.querySelector('.flow[data-live]')) { p.live = performance.now(); o.disconnect(); } })
    .observe(document, { subtree: true, attributes: true, attributeFilter: ['data-live'] });
})();`;

/* One cold load of `url`; returns its raw metrics and records any errors. */
async function loadOnce(c, url, errors) {
  await c.send('Network.clearBrowserCache');
  const reqs = new Map();
  let bytes = 0, img = 0, imgLoad = 0, mainStatus = 0, loadFired = false;
  const onNet = (m) => {
    const p = m.params;
    if (m.method === 'Network.requestWillBeSent') reqs.set(p.requestId, { url: p.request.url });
    else if (m.method === 'Network.responseReceived') {
      const r = reqs.get(p.requestId); if (r) r.type = p.type;
      if (p.type === 'Document' && !mainStatus) mainStatus = p.response.status;
    } else if (m.method === 'Network.loadingFinished') {
      bytes += p.encodedDataLength;
      if (reqs.get(p.requestId)?.type === 'Image') { img += p.encodedDataLength; if (!loadFired) imgLoad += p.encodedDataLength; }
    }
  };
  const onErr = (m) => {
    const p = m.params;
    if (m.method === 'Runtime.exceptionThrown') errors.add(`exception: ${(p.exceptionDetails.exception?.description || p.exceptionDetails.text || '').slice(0, 160)}`);
    else if (m.method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'warning')) errors.add(`console.${p.type}: ${p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 160)}`);
  };
  c.on(onNet); c.on(onErr);
  const loaded = new Promise((res) => { const l = (m) => { if (m.method === 'Page.loadEventFired') { loadFired = true; c.off(l); res(); } }; c.on(l); });
  await c.send('Page.navigate', { url });
  await Promise.race([loaded, sleep(LOAD_TIMEOUT_MS)]);
  loadFired = true;
  await sleep(SETTLE_MS);
  await c.send('Runtime.evaluate', { expression: 'new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(1), { timeout: 3000 }) : setTimeout(r, 500)))', awaitPromise: true });
  const res = await c.send('Runtime.evaluate', { expression: 'JSON.stringify(window.__p || null)', returnByValue: true });
  c.off(onNet); c.off(onErr);
  const p = JSON.parse(res.result.value || 'null');
  if (!p) throw new Error(`No metrics from ${url}`);
  if (mainStatus >= 400) errors.add(`HTTP ${mainStatus} for the page`);
  const tbt = p.lt.filter(([s]) => s >= p.fcp).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
  return {
    fcp: Math.round(p.fcp), lcp: Math.round(p.lcp), tbt: Math.round(tbt), long: Math.round(Math.max(0, ...p.lt.map(([, d]) => d))),
    cls: Math.round(p.cls * 1000) / 1000, kb: Math.round(bytes / 1000), imgkb: Math.round(img / 1000),
    imgload: Math.round(imgLoad / 1000), live: Math.round(p.live),
  };
}

/* ---- run -------------------------------------------------------------------------- */
async function main() {
  const o = parseArgs(process.argv.slice(2));
  const bases = o.compare ? [o.base, o.compare] : [o.base];
  for (const b of bases) {
    try { await fetch(b + '/', { signal: AbortSignal.timeout(8000) }); }
    catch {
      console.error(`No answer from ${b}. Run \`npm run build\` then \`npm run preview\`, or pass --base <url>. On this PC Windows reserves ports 4308-4407 (so 4321 fails): use \`npm run preview -- --port 4500\` and \`--base http://localhost:4500\` (or \`--compare\`).`);
      process.exit(2);
    }
  }

  const started = Date.now();
  const port = await launchChrome();
  const c = await connect(port);
  await c.send('Page.enable'); await c.send('Network.enable'); await c.send('Runtime.enable');
  await c.send('Network.setCacheDisabled', { cacheDisabled: true });
  await c.send('Network.setBlockedURLs', { urls: ['*googletagmanager.com*', '*google-analytics.com*'] });
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: OBSERVERS });

  const runs = {}, errs = {}; /* runs[base][profile][page] = [metrics...]; errs likewise = Set */
  for (const b of bases) { runs[b] = {}; errs[b] = {}; }
  for (const pn of o.profiles) {
    const P = PROFILES[pn];
    await c.send('Emulation.setDeviceMetricsOverride', { width: P.w, height: P.h, deviceScaleFactor: P.dpr, mobile: P.mobile });
    await c.send('Emulation.setTouchEmulationEnabled', { enabled: P.mobile });
    await c.send('Emulation.setCPUThrottlingRate', { rate: P.cpu });
    await c.send('Network.emulateNetworkConditions', P.net ? { offline: false, ...P.net } : { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    for (const b of bases) { runs[b][pn] = {}; errs[b][pn] = {}; for (const pg of o.pages) { runs[b][pn][pg] = []; errs[b][pn][pg] = new Set(); } }
    for (let r = 0; r < o.runs; r++) {
      for (const pg of (r % 2 ? [...o.pages].reverse() : o.pages)) {
        /* both bases load one after the other, the first one alternating, so they see the same machine state */
        for (const b of (r % 2 ? [...bases].reverse() : bases)) {
          process.stderr.write(`\r${pn} run ${r + 1}/${o.runs} ${pg}          `);
          runs[b][pn][pg].push(await loadOnce(c, b + pg, errs[b][pn][pg]));
        }
      }
    }
  }
  process.stderr.write('\r' + ' '.repeat(50) + '\r');
  await closeChrome(c);

  /* ---- report ---- */
  let fails = 0;
  const notes = [], medians = {};
  const cols = (pg) => METRICS.filter((x) => !x.only || x.only === pg);
  console.log(`Speed check  runs=${o.runs}  Google Analytics and Tag Manager blocked  cache off, ${SETTLE_MS / 1000} s settle`);
  for (const b of bases) medians[b] = {};
  for (const pn of o.profiles) {
    const P = PROFILES[pn];
    console.log(`\n${pn}: ${P.w}x${P.h} @${P.dpr}x${P.mobile ? ', mobile' : ''}, CPU ${P.cpu}x${P.net ? ', slow 4G' : ', no throttle'}`);
    for (const b of bases) {
      medians[b][pn] = {};
      if (o.compare) console.log(`  [${b === o.base ? 'base' : 'compare'}] ${b}`);
      const rows = [];
      for (const pg of o.pages) {
        const m = Object.fromEntries(METRICS.map(({ key }) => [key, median(runs[b][pn][pg].map((r) => r[key]))]));
        medians[b][pn][pg] = m;
        const lim = LIMITS[pg]?.[pn] || {};
        const bad = [];
        const cells = cols(pg).map(({ key, label }) => {
          const l = lim[key];
          let cell = `${label} ${m[key]}`;
          if (l) {
            cell += `/${l.max}`;
            if (m[key] > l.max) bad.push(`${label} ${m[key]} is over its limit ${l.max}`);
            if (l.goal !== undefined && m[key] > l.goal) notes.push(`${pn} ${pg} ${label}: ${m[key]}, goal ${l.goal}${o.compare ? ` (${b === o.base ? 'base' : 'compare'})` : ''}`);
          }
          return cell;
        });
        for (const e of errs[b][pn][pg]) bad.push(`error ${e}`);
        if (bad.length) fails++;
        rows.push({ page: pg, status: bad.length ? 'FAIL' : 'PASS', cells, bad });
      }
      const w = Math.max(...rows.map((r) => r.page.length));
      for (const r of rows) {
        console.log(`${r.status}  ${r.page.padEnd(w)}  ${r.cells.join('  ')}`);
        for (const x of r.bad) console.log(`      ! ${x}`);
      }
    }
    if (o.compare) {
      console.log(`  difference (compare minus base, ms or KB; % of base)`);
      const w = Math.max(...o.pages.map((p) => p.length));
      for (const pg of o.pages) {
        const a = medians[o.base][pn][pg], d = medians[o.compare][pn][pg];
        const cells = cols(pg).map(({ key, label }) => {
          const diff = Math.round((d[key] - a[key]) * 1000) / 1000;
          const pct = a[key] ? ` ${diff >= 0 ? '+' : ''}${Math.round((diff / a[key]) * 100)}%` : '';
          return `${label} ${diff >= 0 ? '+' : ''}${diff}${pct}`;
        });
        console.log(`diff  ${pg.padEnd(w)}  ${cells.join('  ')}`);
      }
    }
  }
  console.log('\n(each cell: median/limit; no limit means not checked)');
  if (notes.length) { console.log('\nGoals not met yet (note only):'); for (const n of notes) console.log(`  ${n}`); }
  const secs = Math.round((Date.now() - started) / 1000);
  console.log(`\n${fails ? 'FAIL' : 'PASS'}: ${fails} failing of ${bases.length * o.profiles.length * o.pages.length} page rows, ${secs} s`);

  if (o.json) {
    const errors = Object.fromEntries(Object.entries(errs).map(([b, bv]) => [b, Object.fromEntries(Object.entries(bv).map(([pn, v]) => [pn, Object.fromEntries(Object.entries(v).map(([pg, s]) => [pg, [...s]]))]))]));
    fs.writeFileSync(o.json, JSON.stringify({ bases, runs: o.runs, date: new Date().toISOString(), medians, all: runs, errors }, null, 1));
  }
  process.exit(fails ? 1 : 0);
}

main().catch((e) => { console.error(e.stack || String(e)); cleanup(); process.exit(1); });
