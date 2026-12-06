// The collection on the square board at 1512x800 and at phone width: a full deck, an empty one, a hover, the grid's end.
// Run from game/animal_kingdom/web/test: node ../../../../design/screen/square/rig/collshots.mjs <tag>   -> ../card/built/coll-<tag>-*.jpg
import { readFileSync } from 'node:fs';
const GAME = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/';
const OUT = new URL('../card/built/', import.meta.url).pathname, TAG = process.argv[2] || 'now';
const { startServer, openBrowser } = await import(GAME + 'test/harness.mjs');
const NEWEST = JSON.parse(readFileSync(GAME + 'static/patches/index.json'))[0];
const wait = ms => new Promise(r => setTimeout(r, ms));
const server = await startServer({ AK_MAP: process.env.MAP || 'map_sq16' }), browser = await openBrowser();
try {
  for (const [vw, vh, dev, name] of [[1512, 800, 2, 'desk'], [390, 844, 3, 'phone']]) {
    const p = await browser.newPage(); await p.setViewport({ width: vw, height: vh, deviceScaleFactor: dev, isMobile: name === 'phone', hasTouch: name === 'phone' });
    p.on('pageerror', e => console.log('PAGE ERROR', e.message));
    await p.evaluateOnNewDocument(() => { localStorage.setItem('ak:learned', '1'); });
    await p.goto(server.url + '/', { waitUntil: 'networkidle0' });
    const FULL = { wisp_1: 2, wisp_2: 2, wisp_3: 2, wisp_4: 2, cantrip_2: 2, flight_1: 2, flight_2: 2, flight_3: 2, spikes_1: 2, spikes_3: 2, hungry_1: 2, young_albatross: 2, warlord_legend: 1 };
    await p.evaluate(async (ds, seen) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
      await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify(ds) }); await fetch('/api/me/patch', { method: 'POST', headers: h, body: JSON.stringify({ version: seen }) }); },
      [{ id: 'w1', name: 'Cheap', cards: FULL, leader: 'warlord_legend' }, { id: 'w2', name: 'Empty', cards: {} }], NEWEST);
    const shot = async st => { await p.screenshot({ path: `${OUT}coll-${TAG}-${name}-${st}.jpg`, type: 'jpeg', quality: 86 }); console.log('shot', name, st); };
    await p.reload({ waitUntil: 'networkidle0' }); await p.evaluate(() => { location.hash = '#/collection/w1'; }); await wait(1500); await shot('full');
    if (name === 'desk') {
      const t = await p.$$('.cgrid .tl'); const b = await t[8].boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 3 }); await wait(600); await shot('hover');
      const st = await p.$('.side .st'); if (st) { const sb = await st.boundingBox(); await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2, { steps: 3 }); await wait(600); await shot('strip-hover'); }
      await p.mouse.move(5, 5); await p.evaluate(() => { document.querySelector('.cgrid').scrollTop = 99999; }); await wait(500); await shot('end');
    }
    await p.goto(server.url + '/#/collection/w2', { waitUntil: 'networkidle0' }); await wait(1000); await shot('empty');
    await p.goto(server.url + '/#/collection', { waitUntil: 'networkidle0' }); await wait(1000); await shot('decks');
    await p.close();
  }
} finally { await browser.close(); server.stop(); }
