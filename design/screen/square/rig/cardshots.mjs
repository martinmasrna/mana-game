// Photographs the built card in the real client to ../card/built/ (run from game/animal_kingdom/web/test): node ../../../../design/screen/square/rig/cardshots.mjs [state ...]; MAP=map_hex19 for the hex look (prefix hex-), PRE=fix- for another prefix
import { readFileSync } from 'node:fs';
const GAME = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/';
const OUT = process.env.OUT || '/Users/martin/Work/fun/animal-kingdom/design/screen/square/card/built/';
const { startServer, openBrowser } = await import(GAME + 'test/harness.mjs');
const NEWEST = JSON.parse(readFileSync(GAME + 'static/patches/index.json'))[0];
const MAP = process.env.MAP || 'map_sq16', PRE = process.env.PRE ?? (MAP === 'map_sq16' ? '' : 'hex-');
const want = process.argv.slice(2);
const on = s => !want.length || want.includes(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (page, fn, arg, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg)) return true; await wait(100); } return false; };
const HAND = (process.env.HAND || 'flight_1,cantrip_2,hunter_4,young_rhino,wisp_5,warlord_legend,young_albatross,djinn_hand').split(',');
function craft(V, C) {
  const u = (iid, id, owner, str, more = {}) => ({ iid, id, owner, str, ...more });
  const board = { '1,2': [u(101, 'wisp_3', 'A', 6)], '1,3': [u(102, 'hungry_3', 'A', 5)], '2,1': [u(103, 'cantrip_2', 'A', 2)], '2,2': [u(104, 'flight_3', 'A', 3)], '2,3': [u(105, 'spikes_3', 'A', 3, { spikes: true })],
    '4,2': [u(201, 'wisp_4', 'B', 8)], '4,3': [u(202, 'flight_2', 'B', 2)], '3,2': [u(203, 'wisp_2', 'B', 4)], '3,3': [u(204, 'warlord_legend', 'B', 7)], '3,4': [u(205, 'wisp_6', 'B', 12)] };
  const hand = HAND.map((id, i) => ({ iid: 300 + i, id, str: C[id].str, cost: C[id].mana }));
  const empty = ['1,1', '1,4', '2,4', '3,1'], cr = l => l.map(c => ['cr', c]);
  const place = Object.fromEntries(HAND.slice(0, 5).map(id => [id, cr(empty)]));
  const G = { ...V.game, board, hand, mana: { A: { left: 5, total: 5 }, B: { left: 4, total: 4 } }, food: { A: 17, B: 13 }, income: { A: 1, B: 1 }, handCount: { A: hand.length, B: 5 }, deckCount: { A: 13, B: 14 },
    legal: { place, leader: false }, current: 'A', decision: 'yours', pending: null };
  return { ...V, game: G };
}
const server = await startServer({ AK_MAP: MAP }), browser = await openBrowser();
try {
  const p = await browser.newPage(); await p.setViewport({ width: 1512, height: 800, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)); });
  await p.evaluateOnNewDocument(() => localStorage.setItem('ak:learned', '1'));
  await p.goto(server.url + '/', { waitUntil: 'networkidle0' });
  const DECK = { wisp_1: 2, wisp_2: 2, wisp_3: 2, wisp_4: 2, cantrip_2: 2, flight_1: 2, flight_2: 2, flight_3: 2, spikes_1: 2, spikes_3: 2, hungry_1: 2, young_albatross: 2, warlord_legend: 1 };
  await p.evaluate(async (d, seen) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
    await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify([d]) }); await fetch('/api/me/patch', { method: 'POST', headers: h, body: JSON.stringify({ version: seen }) }); },
    { id: 'w1', name: 'Cheap', cards: DECK, leader: 'warlord_legend' }, NEWEST);
  await p.reload({ waitUntil: 'networkidle0' });
  const shot = async st => { await p.screenshot({ path: `${OUT}${PRE}${st}.jpg`, type: 'jpeg', quality: 88 }); console.log('shot', PRE + st); };
  if (on('patch')) { await p.click('#mpatch'); await wait(1200); await shot('patch');
    for (const [y, nm] of [[750, 'patch-cards'], [1500, 'patch-cards-2']]) { await p.evaluate(y => { document.querySelector('.pscroll').scrollTop = y; }, y); await wait(400); await shot(nm); } await p.keyboard.press('Escape'); await wait(300); }
  if (on('collection')) { await p.goto(server.url + '/#/collection/w1', { waitUntil: 'networkidle0' }); await wait(1000); await shot('collection');
    const t = await p.$('.cgrid .tl'); if (t) { const b = await t.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 3 }); await wait(600); await shot('collection-pop'); }
    await p.mouse.move(5, 5);
    await p.goto(server.url + '/', { waitUntil: 'networkidle0' }); }
  if (!want.length || want.some(s => !['patch', 'collection'].includes(s))) {
    await p.click('#mprac'); await p.waitForSelector('.mhome [data-deck].on'); await p.waitForSelector('.mhome [data-opp].on');
    for (let i = 0; i < 20 && !(await p.evaluate(() => location.hash.startsWith('#/m/'))); i++) { await p.click('#mgo').catch(() => {}); await wait(300); }
    await until(p, () => !!document.querySelector('#scr.mana #hand.mull')); await wait(900);  await wait(3500);
    if (on('mull')) { const h = await p.$('#hand .hc'); const b = await h.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await wait(400); await shot('mulligan'); await p.mouse.move(5, 400); }
    for (let i = 0; i < 40; i++) { try { await p.click('#skip'); break; } catch { await wait(150); } }
    await until(p, () => !document.querySelector('#hand.mull'));
    await until(p, () => { const a = window.__ak(); return a.V.game.decision === 'yours' && !a.PB.busy; });
    const C = await p.evaluate(() => window.__ak.cards());
    const V = craft(await p.evaluate(() => window.__ak().V), C);
    const feed = async () => { await p.keyboard.press('Escape'); await p.mouse.move(40, 420); await p.evaluate(v => window.__ak.feed(v), V); await wait(800); };
    const mid = async sel => { const b = await (await p.$(sel)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b]; };
    if (on('rest')) { await feed(); await shot('rest'); }
    if (on('read')) { await feed(); const [x, , b] = await mid('#hand .hc[data-id="young_rhino"]'); await p.mouse.move(x, b.y + 30, { steps: 4 }); await wait(500); await shot('read'); }
    if (on('notext')) { await feed(); const [x, , b] = await mid('#hand .hc[data-id="wisp_5"]'); await p.mouse.move(x, b.y + 30, { steps: 4 }); await wait(500); await shot('read-notext'); }
    if (on('legend')) { await feed(); const [x, , b] = await mid('#hand .hc[data-id="warlord_legend"]'); await p.mouse.move(x, b.y + 30, { steps: 4 }); await wait(500); await shot('read-legendary'); }
    if (on('place')) { await feed(); const [x, , b] = await mid('#hand .hc[data-id="wisp_5"]'); await p.mouse.click(x, b.y + 30); await wait(300);
      const [tx, ty] = await mid('#board .cr[data-cr="2,4"]'); await p.mouse.move(tx, ty, { steps: 14 }); await wait(900); await shot('carry'); await p.keyboard.press('Escape'); }
    if (on('flight')) { // a real legal play from the real position (the crafted one is refused by the server)
      const pick = await p.evaluate(() => { const a = window.__ak(), d = a.d; for (const h of a.V.game.hand) { const t = (d.places[h.id] || []).find(x => x[0] === 'cr'); if (t) return { iid: h.iid, cr: t[1] }; } return null; });
      console.log('flight pick', JSON.stringify(pick));
      if (pick) { const [x, , b] = await mid(`#hand .hc[data-iid="${pick.iid}"]`); await p.mouse.click(x, b.y + 30); await wait(150);
        const [tx, ty] = await mid(`#board .cr[data-cr="${pick.cr}"]`); await p.mouse.move(tx, ty, { steps: 10 }); await wait(500); await shot('flight-0-held'); await p.mouse.click(tx, ty);
        for (const [t, nm] of [[60, 'flight-1'], [90, 'flight-2'], [90, 'flight-3'], [400, 'flight-4-landed']]) { await wait(t); await shot(nm); } } }
    if (on('long')) { await feed(); const [x, , b] = await mid('#hand .hc[data-id="young_albatross"]'); await p.mouse.move(x, b.y + 30, { steps: 4 }); await wait(500); await shot('read-longest'); }
    if (on('readov')) { await feed(); const [x, , b] = await mid('#hand .hc[data-id="warlord_legend"]'); await p.mouse.click(x, b.y + 30, { button: 'right' }); await wait(600); await shot('read-overlay'); await p.mouse.click(30, 30); await wait(300); }
    if (on('reveal')) { await p.keyboard.press('Escape'); await p.evaluate(() => window.__ak.feed(window.__ak().V)); await wait(300);
      await p.click('#tbtn').catch(e => console.log('no tbtn', e.message));
      const ok = await until(p, () => !!document.querySelector('.reveal.on .mcard'), null, 20000); await wait(250); console.log('reveal', ok); await shot('opponent-plays'); }
    if (on('piece')) { await feed(); const [x, y] = await mid('#board .cr[data-cr="3,3"]'); await p.mouse.move(x, y, { steps: 4 }); await wait(700); await shot('piece'); }
    if (on('full')) { const V2 = craft(V, C); V2.game.hand = [...V.game.hand, ...['albatross', 'mama_spore'].map((id, i) => ({ iid: 400 + i, id, str: C[id].str, cost: C[id].mana }))]; V2.game.handCount = { ...V2.game.handCount, A: V2.game.hand.length };
      await p.keyboard.press('Escape'); await p.mouse.move(40, 420); await p.evaluate(v => window.__ak.feed(v), V2); await wait(800); await shot('hand-10'); }
  }
} finally { await browser.close(); server.stop(); }
