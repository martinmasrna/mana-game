// The match screen on a phone held upright (the real client, square board): a practice match on a phone's viewport (touch,
// 3x), driven to each state and photographed to ../phone/<size>-<state>.jpg. Run from game/animal_kingdom/web/test (copy it
// there, run it, delete the copy):   node phoneshots.mjs [state ...]      SIZES=390x664,430x850 by default.
import { readFileSync, mkdirSync } from 'node:fs';
const GAME = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/';
const OUT = '/Users/martin/Work/fun/animal-kingdom/design/screen/square/phone/';
const { startServer, openBrowser } = await import(GAME + 'test/harness.mjs');
const NEWEST = JSON.parse(readFileSync(GAME + 'static/patches/index.json'))[0];
mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (p, fn, arg, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg)) return true; await wait(100); } return false; };
const SIZES = (process.env.SIZES || '390x664,430x850').split(',').map(s => s.split('x').map(Number));
const ALL = ['intro', 'mulligan', 'rest8', 'rest9', 'pickedback', 'last', 'yourturn', 'rest', 'picked', 'held', 'read', 'readpiece', 'target', 'scout', 'theirs', 'settings', 'deck', 'end'];
const want = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
setTimeout(() => { console.log('DEADLINE'); process.exit(2); }, 600000).unref();

// the position: both sides on the board, a region held by each, a full hand of ten with three the mana can't pay for
function craft(V, more = {}) {
  const u = (iid, id, owner, str, x = {}) => ({ iid, id, owner, str, ...x });
  const me = V.you, them = me === 'A' ? 'B' : 'A';
  const board = { '1,2': [u(101, 'wisp_3', me, 6)], '1,3': [u(102, 'hungry_3', me, 5)], '2,1': [u(103, 'cantrip_2', me, 2)], '2,2': [u(104, 'flight_3', me, 3)], '2,3': [u(105, 'spikes_3', me, 3, { spikes: true })],
    '4,2': [u(201, 'wisp_4', them, 8)], '4,3': [u(202, 'flight_2', them, 2)], '3,2': [u(203, 'wisp_2', them, 4)], '3,3': [u(204, 'warlord_legend', them, 7)], '3,4': [u(205, 'wisp_6', them, 12)] };
  const hand = [['flight_1', 1, 1], ['cantrip_2', 2, 2], ['hunter_4', 3, 3], ['young_rhino', 6, 4], ['wisp_5', 10, 5], ['spikes_3', 3, 3], ['wisp_2', 4, 2], ['warlord_legend', 7, 7], ['albatross', 4, 8], ['wisp_6', 12, 6]]
    .map(([id, str, cost], i) => ({ iid: 300 + i, id, str, cost }));
  const empty = ['1,1', '1,4', '2,4', '3,1'], cr = l => l.map(c => ['cr', c]);
  const place = { flight_1: cr([...empty, '4,1', '4,4']), cantrip_2: cr(empty), hunter_4: cr(empty), young_rhino: cr([...empty, '3,2']), wisp_5: cr([...empty, '3,2', '3,3']), spikes_3: cr(empty), wisp_2: cr(empty) };
  const G = { ...V.game, board, hand, mana: { [me]: { left: 5, total: 5 }, [them]: { left: 4, total: 4 } }, food: { [me]: 17, [them]: 13 }, income: { [me]: 1, [them]: 1 }, handCount: { [me]: 10, [them]: 6 },
    deckCount: { [me]: 13, [them]: 14 }, legal: { place, leader: false }, current: me, toAct: me, decision: 'yours', pending: null,
    history: [[me, 4, 'hungry_3', '1,3'], [them, 4, 'wisp_6', '3,4'], [me, 5, 'spikes_3', '2,3'], [them, 5, 'warlord_legend', '3,3']].map(([seat, round, card, c]) => ({ seat, round, kind: 'place', card, target: ['cr', c], fx: [] })), ...more };
  return { ...V, game: G };
}

const server = await startServer({ AK_MAP: 'map_sq16' }), browser = await openBrowser();
try {
  let first = true;
  for (const [W, H] of SIZES) {
    const tag = `${W}x${H}`, ctx = await browser.createBrowserContext(), p = await ctx.newPage();
    await p.setViewport({ width: W, height: H, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    p.on('pageerror', e => console.log(tag, 'PAGE ERROR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log(tag, 'console:', m.text().slice(0, 200)); });
    await p.evaluateOnNewDocument(() => localStorage.setItem('ak:learned', '1'));
    await p.goto(server.url + '/', { waitUntil: 'networkidle0' });
    const DECK = { wisp_1: 2, wisp_2: 2, wisp_3: 2, wisp_4: 2, cantrip_2: 2, flight_1: 2, flight_2: 2, flight_3: 2, spikes_1: 2, spikes_3: 2, hungry_1: 2, hungry_3: 2, warlord_legend: 1 };
    await p.evaluate(async (d, seen) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
      await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify([d]) }); await fetch('/api/me/patch', { method: 'POST', headers: h, body: JSON.stringify({ version: seen }) }); },
      { id: 'w1', name: 'Cheap', cards: DECK, leader: 'warlord_legend' }, NEWEST);
    await p.reload({ waitUntil: 'networkidle0' });
    console.log(tag, 'hover:none', await p.evaluate(() => matchMedia('(hover: none)').matches));
    const tap = async sel => { for (let i = 0; i < 40; i++) { const e = await p.$(sel); if (e) { try { await e.tap(); return; } catch { } } await wait(150); } throw new Error('no ' + sel); };
    await tap('#mprac'); await p.waitForSelector('.mhome [data-deck].on');
    for (let i = 0; i < 20 && !(await p.evaluate(() => location.hash.startsWith('#/m/'))); i++) { await tap('#mgo').catch(() => {}); await wait(300); }
    await until(p, () => !!document.querySelector('#scr.mana #hand.mull'));
    const shot = st => p.screenshot({ path: `${OUT}${tag}-${st}.jpg`, type: 'jpeg', quality: 86 });
    // the facts a reviewer needs: the stage's scale and every tap target's size in CSS px
    const sizes = () => p.evaluate(() => { const r = q => { const e = document.querySelector(q); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
      return { port: document.getElementById('scr').classList.contains('port'), k: +getComputedStyle(document.getElementById('stage')).getPropertyValue('--k'),
        hand: [...document.querySelectorAll('#hand .hc')].map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }),
        tbtn: r('#tbtn'), menu: r('#menubtn'), set: r('#sndbtn'), leadA: r('#mplane .mlead.A .ltok'), deckA: r('#mplane .mdeck.A'), deckB: r('#mplane .mdeck.B'), tile: r('#board .cr[data-cr="1,1"]'), ballA: r('#board .mden.A .core'), ballB: r('#board .mden.B .core'), last: r('#mlast .row') }; });
    if (want.includes('intro')) { await until(p, () => !!document.querySelector('.intro'), null, 5000); await wait(900); await shot('intro'); }
    await wait(3200);   // the versus moment passes
    if (want.includes('mulligan')) { await shot('mulligan'); console.log(tag, 'mulligan', JSON.stringify(await sizes())); }
    await tap('#skip'); await until(p, () => !document.querySelector('#hand.mull'));
    if (want.includes('yourturn')) { await until(p, () => !!document.querySelector('.yourturn'), null, 8000); await wait(350); await shot('yourturn'); }
    if (!await until(p, () => { const a = window.__ak(); return a.V.game.decision === 'yours' && !a.PB.busy; }, null, 30000)) throw new Error('never my turn');
    const V0 = await p.evaluate(() => window.__ak().V);
    const feed = async (V, ms = 2000) => { await p.evaluate(() => document.querySelectorAll('.readov').forEach(o => o.remove())); await p.evaluate(v => window.__ak.feed(v), V); await wait(ms); };
    const mid = async sel => { const b = await (await p.$(sel)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b]; };
    const V = craft(V0);
    const withHand = k => ({ ...V, game: { ...V.game, hand: V.game.hand.slice(0, k), handCount: { ...V.game.handCount, [V0.you]: k } } });
    for (const k of [8, 9]) if (want.includes('rest' + k)) { await feed(withHand(k)); await shot('rest' + k); console.log(tag, 'rest' + k, JSON.stringify((await sizes()).hand)); }
    if (want.includes('pickedback')) { await feed(V); await tap('#hand .hc[data-id="hunter_4"]'); await wait(500); await shot('pickedback');
      console.log(tag, 'a back-row card picked:', await p.evaluate(() => window.__ak().ui.sel)); }
    if (want.includes('last')) { await feed(V); await tap('#lastbtn'); await wait(400); await shot('last');
      console.log(tag, 'last plays', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#lastp .row')].map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }))), 'button', JSON.stringify(await p.evaluate(() => { const b = document.getElementById('lastbtn').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.width)]; })));
      await tap('#lastp .row'); await wait(400); await shot('lastread'); await tap('.readov'); await wait(200); }
    if (want.includes('rest')) { await feed(V); await shot('rest'); console.log(tag, 'rest', JSON.stringify(await sizes())); }
    if (want.includes('picked')) { await feed(V); await tap('#hand .hc[data-id="wisp_5"]'); await wait(500); await shot('picked');
      const [tx, ty] = await mid('#board .cr[data-cr="2,4"]'); await p.touchscreen.tap(tx, ty); await wait(400);
      // the crafted position is the screen's alone, so the server refuses the play: its refusal says the play was sent
      console.log(tag, 'a tap on a ringed tile plays the picked card:', await p.evaluate(() => document.body.innerText.includes('illegal action'))); await wait(1500); }
    if (want.includes('held')) { await feed(V); const [x, y] = await mid('#hand .hc[data-id="wisp_5"]'); const [tx, ty] = await mid('#board .cr[data-cr="2,4"]');
      await p.touchscreen.touchStart(x, y); for (let i = 1; i <= 16; i++) { await p.touchscreen.touchMove(x + (tx - x) * i / 16, y + (ty + 64 - y) * i / 16); await wait(30); }
      await wait(900); await shot('held'); await p.touchscreen.touchEnd(); await wait(1500); }
    if (want.includes('read')) { await feed(V); const [x, y] = await mid('#hand .hc[data-id="young_rhino"]'); await p.touchscreen.touchStart(x, y); await wait(700); await p.touchscreen.touchEnd(); await wait(300); await shot('read'); }
    if (want.includes('readpiece')) { await feed(V); const [x, y] = await mid('#board .cr[data-cr="3,3"]');
      await p.touchscreen.touchStart(x, y); await wait(700); await p.touchscreen.touchEnd(); await wait(300); await shot('readpiece'); }
    if (want.includes('target')) { await feed(craft(V0, { pending: { mode: 'choice', kind: 'target', source: 'hunter_4', optional: true, options: ['3,2', '3,3', '3,4'].map(c => ({ kind: 'cr', cr: c, v: c })) } })); await shot('target'); }
    if (want.includes('scout')) { await feed(craft(V0, { pending: { mode: 'choice', kind: 'scout', source: 'scout_3', options: ['wisp_1', 'flight_2', 'cantrip_3'].map((id, i) => ({ kind: 'card', id, v: i })) } })); await shot('scout'); }
    if (want.includes('theirs')) { const them = V0.you === 'A' ? 'B' : 'A'; await feed(craft(V0, { current: them, toAct: them, decision: 'their', legal: { place: {}, leader: false } })); await shot('theirs'); console.log(tag, 'theirs', JSON.stringify(await sizes())); }
    if (want.includes('settings')) { await feed(V); await tap('#sndbtn'); await wait(400); await shot('settings'); await tap('#sndbtn'); await wait(200); }
    if (want.includes('deck')) { await feed(V); await tap('#mplane .mdeck.B'); await wait(400); await shot('deck'); }
    if (want.includes('end')) { await feed({ ...V, phase: 'match_over', game: { ...V.game, result: { winner: V0.you, reason: 'food' }, food: { ...V.game.food, [V0.you]: 30 } } }, 1500); await wait(3000); await shot('end'); }
    console.log(tag, 'done'); await ctx.close();
  }
} finally { await browser.close(); server.stop(); }
