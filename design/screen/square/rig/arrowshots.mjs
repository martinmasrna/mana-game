// The target arrow in the real client (square board): a practice match driven to crafted positions, on the wide desktop
// (mouse) and an upright phone (touch), photographed to ../arrow/built/<size>-<state>.jpg. Run from
// game/animal_kingdom/web/test (copy it there, run it, delete the copy):   node arrowshots.mjs
import { readFileSync, mkdirSync } from 'node:fs';
const GAME = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/';
const OUT = '/Users/martin/Work/fun/animal-kingdom/design/screen/square/arrow/built/';
const { startServer, openBrowser } = await import(GAME + 'test/harness.mjs');
const NEWEST = JSON.parse(readFileSync(GAME + 'static/patches/index.json'))[0];
mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (p, fn, arg, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg)) return true; await wait(100); } return false; };
setTimeout(() => { console.log('DEADLINE'); process.exit(2); }, 600000).unref();

// both sides on the board; your Hunter (iid 106) on 2,3 with two enemies beside it
function craft(V, more = {}, board = null) {
  const u = (iid, id, owner, str, x = {}) => ({ iid, id, owner, str, ...x });
  const me = V.you, them = me === 'A' ? 'B' : 'A';
  board = board || { '1,2': [u(101, 'wisp_3', me, 6)], '1,3': [u(102, 'hungry_3', me, 5)], '2,1': [u(103, 'cantrip_2', me, 2)], '2,2': [u(104, 'flight_3', me, 3)], '2,3': [u(106, 'hunter_5', me, 4)],
    '4,2': [u(201, 'wisp_4', them, 8)], '4,3': [u(202, 'flight_2', them, 2)], '3,2': [u(206, 'hunter_5', them, 4)], '3,3': [u(204, 'warlord_legend', them, 7)], '2,4': [u(205, 'wisp_6', them, 12)] };
  const hand = [['flight_1', 1, 1], ['cantrip_2', 2, 2], ['young_rhino', 6, 4], ['wisp_5', 10, 5], ['spikes_3', 3, 3]].map(([id, str, cost], i) => ({ iid: 300 + i, id, str, cost }));
  const G = { ...V.game, board, hand, mana: { [me]: { left: 1, total: 5 }, [them]: { left: 4, total: 4 } }, food: { [me]: 17, [them]: 13 }, income: { [me]: 1, [them]: 1 }, handCount: { [me]: 5, [them]: 4 },
    deckCount: { [me]: 13, [them]: 14 }, legal: { place: {}, leader: false }, current: me, toAct: me, decision: 'your_choice', pending: null,
    history: [[me, 4, 'hungry_3', '1,3'], [them, 4, 'wisp_6', '2,4'], [them, 5, 'warlord_legend', '3,3'], [me, 5, 'hunter_5', '2,3']].map(([seat, round, card, c]) => ({ seat, round, kind: 'place', card, target: ['cr', c], fx: [] })), ...more };
  return { ...V, game: G };
}
const target = (V, x = {}) => ({ pending: { mode: 'choice', kind: 'effect', source: 'hunter_5', sourceIid: 106, optional: false, options: ['3,3', '2,4'].map(c => ({ kind: 'cr', cr: c, v: c })), ...x } });

const server = await startServer({ AK_MAP: 'map_sq16' }), browser = await openBrowser();
try {
  for (const [W, H, phone] of [[1512, 800, false], [390, 664, true]]) {
    const tag = `${W}x${H}`, ctx = await browser.createBrowserContext(), p = await ctx.newPage();
    await p.setViewport({ width: W, height: H, deviceScaleFactor: phone ? 3 : 1, isMobile: phone, hasTouch: phone });
    p.on('pageerror', e => console.log(tag, 'PAGE ERROR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log(tag, 'console:', m.text().slice(0, 200)); });
    await p.evaluateOnNewDocument(() => localStorage.setItem('ak:learned', '1'));
    await p.goto(server.url + '/', { waitUntil: 'networkidle0' });
    const DECK = { wisp_1: 2, wisp_2: 2, wisp_3: 2, wisp_4: 2, cantrip_2: 2, flight_1: 2, flight_2: 2, flight_3: 2, spikes_1: 2, spikes_3: 2, hungry_1: 2, hungry_3: 2, warlord_legend: 1 };
    await p.evaluate(async (d, seen) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
      await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify([d]) }); await fetch('/api/me/patch', { method: 'POST', headers: h, body: JSON.stringify({ version: seen }) }); },
      { id: 'w1', name: 'Cheap', cards: DECK, leader: 'warlord_legend' }, NEWEST);
    await p.reload({ waitUntil: 'networkidle0' });
    const click = async sel => { for (let i = 0; i < 40; i++) { const e = await p.$(sel); if (e) { try { phone ? await e.tap() : await e.click(); return; } catch { } } await wait(150); } throw new Error('no ' + sel); };
    await click('#mprac'); await p.waitForSelector('.mhome [data-deck].on');
    for (let i = 0; i < 20 && !(await p.evaluate(() => location.hash.startsWith('#/m/'))); i++) { await click('#mgo').catch(() => {}); await wait(300); }
    await until(p, () => !!document.querySelector('#scr.mana #hand.mull'));
    await wait(3200); await click('#skip'); await until(p, () => !document.querySelector('#hand.mull'));
    if (!await until(p, () => { const a = window.__ak(); return a.V.game.decision === 'yours' && !a.PB.busy; }, null, 30000)) throw new Error('never my turn');
    const V0 = await p.evaluate(() => window.__ak().V);
    const shot = st => p.screenshot({ path: `${OUT}${tag}-${st}.jpg`, type: 'jpeg', quality: 86 });
    // fed twice: the second time nothing on the board is new, so no piece lands (a landing's dust would hide the target rings)
    const feed = async (V, ms = 1200) => { await p.evaluate(() => document.querySelectorAll('.readov').forEach(o => o.remove())); await p.evaluate(v => window.__ak.feed(v), V); await wait(300); await p.evaluate(v => window.__ak.feed(v), V); await wait(ms); };
    const mid = async sel => { const b = await (await p.$(sel)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const arrow = () => p.evaluate(() => { const a = document.getElementById('aim'); return a ? { n: a.querySelectorAll('polygon').length, from: a.dataset.from, to: a.dataset.to, side: a.dataset.side } : null; });
    const me = V0.you, them = me === 'A' ? 'B' : 'A';
    // your Hunter's Roar asks for a target
    await feed(craft(V0, target(V0)));
    if (!phone) {
      const [tx, ty] = await mid('#board .cr[data-cr="3,3"] .mstand');
      await p.mouse.move(tx - 200, ty + 120); await p.mouse.move(tx + 10, ty + 30, { steps: 8 }); await wait(500); await shot('over-target'); console.log(tag, 'over target', JSON.stringify(await arrow()));
      await p.mouse.move(1180, 470, { steps: 8 }); await wait(300); await shot('over-nothing'); console.log(tag, 'over nothing', JSON.stringify(await arrow()));
      // a leader's power that asks for a target (no card has one yet: a crafted prompt, sourced at your leader)
      await feed(craft(V0, target(V0, { source: 'warlord_legend', sourceIid: null })));
      await p.mouse.move(tx + 10, ty + 30, { steps: 8 }); await wait(500); await shot('hero-power'); console.log(tag, 'hero', JSON.stringify(await arrow()));
      await p.mouse.move(400, 300);
    } else {
      await shot('prompt'); console.log(tag, 'prompt (no arrow on touch at rest)', JSON.stringify(await arrow()));
      // a drag from an empty spot of the board, held over a target
      const [tx, ty] = await mid('#board .cr[data-cr="3,3"] .mstand'), [sx, sy] = await mid('#board .cr[data-cr="1,4"]');
      await p.touchscreen.touchStart(sx, sy); for (let i = 1; i <= 12; i++) { await p.touchscreen.touchMove(sx + (tx - sx) * i / 12, sy + (ty - sy) * i / 12); await wait(30); }
      await wait(450); await shot('drag-target'); console.log(tag, 'drag', JSON.stringify(await arrow()));
      await p.touchscreen.touchMove(sx, sy); await wait(100); await p.touchscreen.touchEnd(); await wait(200); console.log(tag, 'drag released on nothing', JSON.stringify(await arrow()));
      // a tap on a target: the arrow for a moment, then the choice is sent (the crafted position is the screen's alone, so the server refuses it)
      await feed(craft(V0, target(V0)));
      const [ax, ay] = await mid('#board .cr[data-cr="2,4"]'); await p.touchscreen.tap(ax, ay); await wait(200); await shot('tap-confirm'); console.log(tag, 'tap', JSON.stringify(await arrow()));
      await wait(500); console.log(tag, 'after the tap', JSON.stringify(await arrow()));
      await feed(craft(V0, target(V0, { source: 'warlord_legend', sourceIid: null })));
      await p.touchscreen.touchStart(sx, sy); for (let i = 1; i <= 12; i++) { await p.touchscreen.touchMove(sx + (tx - sx) * i / 12, sy + (ty - sy) * i / 12); await wait(30); }
      await wait(450); await shot('hero-power'); console.log(tag, 'hero', JSON.stringify(await arrow())); await p.touchscreen.touchMove(sx, sy); await p.touchscreen.touchEnd();
    }
    // the opponent's Hunter aims at your Flight on 2,2: their arrow, then the removal
    const prev = craft(V0, { current: them, toAct: them, decision: 'their_choice', legal: null });
    await feed(prev, 600);
    const seq = (prev.game.events || []).reduce((m, e) => Math.max(m, e.seq || 0), 0), c = { cause: 'hunter_5', cause_iid: 206 };
    const ev = [{ e: 'aim', player: them, cr: '2,2', iid: 104, card: 'flight_3', ...c }, { e: 'strength', iid: 104, card: 'flight_3', owner: me, n: -4, ...c },
      { e: 'remove', cr: '2,2', iid: 104, card: 'flight_3', owner: me, by: null, ...c }].map((e, i) => ({ ...e, seq: seq + 1 + i }));
    const nb = { ...prev.game.board }; delete nb['2,2'];
    const next = { ...prev, game: { ...prev.game, board: nb, events: [...(prev.game.events || []), ...ev] } };
    await p.evaluate(v => window.__ak.feed(v), next); await wait(330); await shot('theirs'); console.log(tag, 'theirs', JSON.stringify(await arrow()));
    await wait(450); await shot('theirs-effect'); console.log(tag, 'theirs, the effect', JSON.stringify(await arrow()));
    await wait(1500); console.log(tag, 'theirs, done', JSON.stringify(await arrow()));
    console.log(tag, 'done'); await ctx.close();
  }
} finally { await browser.close(); server.stop(); }
