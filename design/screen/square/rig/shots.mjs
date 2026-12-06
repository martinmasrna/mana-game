// Renders a card layout in the game: for each layout (rig/cardkit.mjs), the real client (patched in flight, rig/patches.mjs)
// on the square board at one crafted position, to ../card/layouts/shots/<layout>-<state>.jpg.   node rig/shots.mjs [direction ...]
import { readFileSync, existsSync } from 'node:fs';
import { patched, patchedWith, LINES } from './patches.mjs';
import { NAMES, LAYOUTS, matchCSS } from './cardkit.mjs';
const HERE = new URL('.', import.meta.url).pathname, GAME = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/';
const { startServer, openBrowser } = await import(GAME + 'test/harness.mjs');
const NEWEST = JSON.parse(readFileSync(GAME + 'static/patches/index.json'))[0];
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (page, fn, arg, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg)) return true; await wait(100); } return false; };
const click = async (p, sel) => { for (let i = 0; i < 40; i++) { try { await p.click(sel); return; } catch { await wait(150); } } throw new Error('no ' + sel); };
// REAL=1: the game as it is (no patches, no round stylesheet) at the same position and states, to ../real/<state>.jpg
// LINES=1: the game as it is but for the food lines (patches.mjs LINES), to ../lines/<state>.jpg; states none, mine, theirs, both
const LINEMODE = !!process.env.LINES;
const REAL = !!process.env.REAL || LINEMODE;
const want = process.argv.slice(2).filter(a => !a.startsWith('-')), dirs = REAL ? ['real'] : want.length ? want : NAMES;
const STATES = (process.env.STATES || (LINEMODE ? 'none,mine,theirs,both,loose' : 'rest,read,place,piece')).split(',');

// the position: both sides on the board, a region held by each, a hand of seven with two cards the mana can't pay for
function craft(V) {
  const u = (iid, id, owner, str, more = {}) => ({ iid, id, owner, str, ...more });
  const board = { '1,2': [u(101, 'wisp_3', 'A', 6)], '1,3': [u(102, 'hungry_3', 'A', 5)], '2,1': [u(103, 'cantrip_2', 'A', 2)], '2,2': [u(104, 'flight_3', 'A', 3)], '2,3': [u(105, 'spikes_3', 'A', 3, { spikes: true })],
    '4,2': [u(201, 'wisp_4', 'B', 8)], '4,3': [u(202, 'flight_2', 'B', 2)], '3,2': [u(203, 'wisp_2', 'B', 4)], '3,3': [u(204, 'warlord_legend', 'B', 7)], '3,4': [u(205, 'wisp_6', 'B', 12)] };
  const hand = [['flight_1', 1, 1], ['cantrip_2', 2, 2], ['hunter_4', 3, 3], ['young_rhino', 6, 4], ['wisp_5', 10, 5], ['warlord_legend', 7, 7], ['albatross', 4, 8]].map(([id, str, cost], i) => ({ iid: 300 + i, id, str, cost }));
  const empty = ['1,1', '1,4', '2,4', '3,1'], cr = l => l.map(c => ['cr', c]);
  const place = { flight_1: cr([...empty, '4,1', '4,4']), cantrip_2: cr(empty), hunter_4: cr(empty), young_rhino: cr([...empty, '3,2']), wisp_5: cr([...empty, '3,2', '3,3']) };
  const G = { ...V.game, board, hand, mana: { A: { left: 5, total: 5 }, B: { left: 4, total: 4 } }, food: { A: 17, B: 13 }, income: { A: 1, B: 1 }, handCount: { A: 7, B: 5 }, deckCount: { A: 13, B: 14 },
    legal: { place, leader: false }, current: 'A', decision: 'yours', pending: null };
  return { ...V, game: G };
}

const server = await startServer({ AK_MAP: process.env.MAP || 'map_sq16' }), browser = await openBrowser();
try {
  let first = true;
  for (const name of dirs) {
    const p = await browser.newPage(); await p.setViewport({ width: 1512, height: 800, deviceScaleFactor: 2 });
    p.on('pageerror', e => console.log(name, 'PAGE ERROR', e.message)); p.on('console', m => { if (m.type() === 'error' || process.env.DEBUG) console.log(name, 'console:', m.type(), m.text().slice(0, 300)); }); p.on('response', async r => { if (process.env.DEBUG && r.url().includes('/api/')) console.log(name, r.request().method(), r.url().replace(/^.*\/api/, '/api'), r.status(), r.status() >= 400 ? (await r.text()).slice(0, 200) : ''); }); p.on('requestfailed', r => console.log(name, 'FAILED', r.url(), r.failure()?.errorText));
    await p.evaluateOnNewDocument((sq, name, style, lmode) => { window.LMODE = lmode; if (!sq) { localStorage.setItem('ak:learned', '1'); return; } window.SQ = sq; localStorage.setItem('ak:learned', '1');
      const set = () => { document.documentElement.dataset.sq = name; if (!document.getElementById('sqcss')) { const el = document.createElement('style'); el.id = 'sqcss'; el.textContent = style; document.head.appendChild(el); } };
      document.addEventListener('DOMContentLoaded', set); }, REAL ? null : { card: 1, layout: name, cw: LAYOUTS[name].hand.cw, gap: LAYOUTS[name].hand.gap, span: 880, ar: LAYOUTS[name].ar }, name, REAL ? '' : matchCSS('/static/', name), process.env.LMODE || 'end');
    await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await p.setRequestInterception(true);
    p.on('request', req => { const path = new URL(req.url()).pathname, f = path.replace('/static/', '');
      if (LINEMODE && f === 'board.js') return req.respond({ contentType: 'text/javascript', body: patchedWith(LINES, f, readFileSync(GAME + 'static/' + f, 'utf8')) });
      if (!REAL && ['board.js', 'mana.js', 'app.js'].includes(f)) return req.respond({ contentType: 'text/javascript', body: patched(f, readFileSync(GAME + 'static/' + f, 'utf8')) });
      if (f.startsWith('sq/') && existsSync(HERE + 'assets/' + f.slice(3))) return req.respond({ contentType: 'image/webp', body: readFileSync(HERE + 'assets/' + f.slice(3)) });
      req.continue(); });
    await p.goto(server.url + '/', { waitUntil: 'networkidle0' });
    if (first) { first = false;
      const DECK = { wisp_1: 2, wisp_2: 2, wisp_3: 2, wisp_4: 2, cantrip_2: 2, flight_1: 2, flight_2: 2, flight_3: 2, spikes_1: 2, spikes_3: 2, hungry_1: 2, hungry_3: 2, warlord_legend: 1 };
      await p.evaluate(async (d, seen) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
        await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify([d]) }); await fetch('/api/me/patch', { method: 'POST', headers: h, body: JSON.stringify({ version: seen }) }); },
        { id: 'w1', name: 'Cheap', cards: DECK, leader: 'warlord_legend' }, NEWEST);
      await p.reload({ waitUntil: 'networkidle0' }); }
    await p.click('#mprac'); await p.waitForSelector('.mhome [data-deck].on'); await p.waitForSelector('.mhome [data-opp].on');
    for (let i = 0; i < 20 && !(await p.evaluate(() => location.hash.startsWith('#/m/'))); i++) { await p.click('#mgo').catch(() => {}); await wait(300); }
    const ok = await until(p, () => !!document.querySelector('#scr.mana #hand.mull')); await wait(400);
    if (!ok || !await p.$('#skip')) { await p.screenshot({ path: HERE + '../shots/_debug.png' }); console.log('state', await p.evaluate(() => ({ hash: location.hash, scr: document.getElementById('scr')?.className, hand: document.getElementById('hand')?.className, dec: window.__ak().V?.game?.decision, skip: !!document.getElementById('skip'), btns: [...document.querySelectorAll('button')].map(b => b.id + ':' + b.textContent.trim()).slice(0, 12) }))); }
    await click(p, '#skip'); await until(p, () => !document.querySelector('#hand.mull'));
    if (!await until(p, () => { const a = window.__ak(); return a.V.game.decision === 'yours' && !a.PB.busy; })) throw new Error('never my turn');
    const you = await p.evaluate(() => window.__ak().V.you); if (you !== 'A') throw new Error('seated as ' + you);
    const V = craft(await p.evaluate(() => window.__ak().V));
    // the lines' states: a piece of yours on their base row (your way in), one of theirs on yours (their way in)
    const withWays = st => { const b = { ...V.game.board }, put = (cr, iid, id, owner, str) => { b[cr] = [{ iid, id, owner, str }]; };
      if (st === 'mine' || st === 'both') { put('3,1', 401, 'wisp_1', 'A', 2); put('4,1', 402, 'flight_3', 'A', 3); }      // your chain: 2,1 - 3,1 - 4,1
      if (st === 'theirs' || st === 'both') { put('2,4', 403, 'wisp_1', 'B', 2); put('1,4', 404, 'flight_2', 'B', 2); }   // theirs: 3,4 - 2,4 - 1,4
      if (st === 'loose') { put('4,1', 402, 'flight_3', 'A', 3); put('1,4', 404, 'flight_2', 'B', 2); }                     // pieces on the far base rows, connected to nothing: no way in
      return { ...V, game: { ...V.game, board: b } }; };
    let VV = V;
    const feed = async () => { await p.keyboard.press('Escape'); await p.mouse.move(40, 420); await p.evaluate(v => window.__ak.feed(v), VV); await wait(700); };
    const mid = async sel => { const b = await (await p.$(sel)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b]; };
    const shot = st => p.screenshot({ path: `${HERE}${LINEMODE ? `../lines/${process.env.LMODE || 'end'}-` : REAL ? '../real/' : `../card/layouts/shots/${name}-`}${st}.jpg`, type: 'jpeg', quality: 88 });
    for (const st of STATES) {
      if (LINEMODE) VV = withWays(st);
      await feed();
      if (st === 'read') { const [x, , b] = await mid('#hand .hc[data-id="young_rhino"]'); await p.mouse.move(x, b.y + 30, { steps: 4 }); await wait(500); }
      if (st === 'place') { const [x, , b] = await mid('#hand .hc[data-id="wisp_5"]'); await p.mouse.click(x, b.y + 30); await wait(300);
        const [tx, ty] = await mid('#board .cr[data-cr="2,4"]'); await p.mouse.move(tx, ty, { steps: 14 }); await wait(900); }
      if (st === 'piece') { const [x, y] = await mid('#board .cr[data-cr="3,3"]'); await p.mouse.move(x, y, { steps: 4 }); await wait(700); }
      await p.evaluate(() => window.QFIT && window.QFIT(document));
      await shot(st);
    }
    console.log(name, 'done'); await p.close();
  }
} finally { await browser.close(); server.stop(); }
