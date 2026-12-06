// Every screen of the client on the square board, at 1512x800: ../card/built/ui-<tag>-<screen>.jpg
// Run from game/animal_kingdom/web/test: node ../../../../design/screen/square/rig/uishots.mjs <tag> [screen ...]
import { readFileSync } from 'node:fs';
const GAME = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/';
const OUT = new URL('../card/built/', import.meta.url).pathname, TAG = process.argv[2] || 'now', want = process.argv.slice(3);
const { startServer, openBrowser } = await import(GAME + 'test/harness.mjs');
const NEWEST = JSON.parse(readFileSync(GAME + 'static/patches/index.json'))[0];
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (p, fn, arg, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg)) return true; await wait(100); } return false; };
const tryClick = async (p, sel) => { for (let i = 0; i < 30; i++) { try { await p.click(sel); return true; } catch { await wait(150); } } console.log('no', sel); return false; };
setTimeout(() => { console.log('DEADLINE'); process.exit(2); }, 280000);
const server = await startServer({ AK_MAP: process.env.MAP || 'map_sq16' }), browser = await openBrowser();
try {
  const p = await browser.newPage(); await p.setViewport({ width: 1512, height: 800, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await p.evaluateOnNewDocument(() => localStorage.setItem('ak:learned', '1'));
  await p.goto(server.url + '/', { waitUntil: 'networkidle0' });
  const DECK = { wisp_1: 2, wisp_2: 2, wisp_3: 2, cantrip_2: 2, cantrip_3: 2, flight_1: 2, flight_2: 2, flight_3: 2, spikes_1: 2, spikes_3: 2, hungry_1: 2, young_albatross: 2, [process.env.LEADER || 'warlord_legend']: 1 };
  await p.evaluate(async (d, seen) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
    await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify([d]) }); await fetch('/api/me/patch', { method: 'POST', headers: h, body: JSON.stringify({ version: seen }) }); }, { id: 'w1', name: 'Cheap', cards: DECK, leader: process.env.LEADER || 'warlord_legend' }, NEWEST);
  await p.reload({ waitUntil: 'networkidle0' });
  const shot = async st => { if (want.length && !want.includes(st)) return; await p.screenshot({ path: `${OUT}ui-${TAG}-${st}.jpg`, type: 'jpeg', quality: 86 }); console.log('shot', st); };
  await wait(500); await shot('home');
  await p.click('#hchat').catch(() => {}); await wait(700); await shot('friends'); await p.keyboard.press('Escape'); await p.click('#hchat').catch(() => {}); await wait(300);
  await p.goto(server.url + '/#/account', { waitUntil: 'networkidle0' }); await wait(700); await shot('account');
  await p.goto(server.url + '/', { waitUntil: 'networkidle0' }); await wait(400);
  await p.click('#mplay'); await wait(800); await shot('play-pick'); await p.goto(server.url + '/', { waitUntil: 'networkidle0' }); await wait(400);
  await p.click('#mprac'); await p.waitForSelector('.mhome [data-deck].on'); await wait(500); await shot('practice-pick');
  for (let i = 0; i < 20 && !(await p.evaluate(() => location.hash.startsWith('#/m/'))); i++) { await p.click('#mgo').catch(() => {}); await wait(300); }
  await until(p, () => !!document.querySelector('.iside')); await wait(600); await shot('versus');
  await until(p, () => !!document.querySelector('#scr.mana #hand.mull')); await wait(3500); await shot('mulligan');
  await tryClick(p, '#skip'); await until(p, () => !document.querySelector('#hand.mull'));
  await until(p, () => { const a = window.__ak(); return a.V.game.decision === 'yours' && !a.PB.busy; }, null, 60000); await wait(800); await shot('match');
  // a hand of ten, fed
  const C = await p.evaluate(() => window.__ak.cards());
  const V = await p.evaluate(() => window.__ak().V), ids = ['flight_1', 'cantrip_2', 'hunter_4', 'young_rhino', 'wisp_5', 'warlord_legend', 'young_albatross', 'djinn_hand', 'albatross', 'mama_spore'];
  const V10 = { ...V, game: { ...V.game, hand: ids.map((id, i) => ({ iid: 900 + i, id, str: C[id].str, cost: C[id].mana })), handCount: { ...V.game.handCount, [V.you]: 10 } } };
  await p.evaluate(v => window.__ak.feed(v), V10); await wait(900); await shot('hand-10');
  const lt = await p.$('.mlead.A .ltok'); if (lt) { const b = await lt.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 3 }); await wait(500); await shot('leader-hover'); }
  await p.mouse.move(20, 400); await p.evaluate(v => window.__ak.feed(v), V); await wait(600);
  await p.click('#sndbtn').catch(() => {}); await wait(500); await shot('settings'); await p.mouse.click(20, 400); await wait(300);
  await p.click('#chatbtn').catch(() => {}); await wait(500); await shot('chat'); await p.mouse.click(20, 400); await p.keyboard.press('Escape'); await wait(300);
  const dk = await p.$('.mdeck.A'); if (dk) { await dk.click(); await wait(500); await shot('deck-panel'); await p.mouse.click(20, 400); await wait(300); }
  await p.click('#menubtn').catch(() => {}); await wait(400); await shot('concede-ask');
  await tryClick(p, '#concede'); await until(p, () => !!document.querySelector('.endov.on, .endbox:not(.ask)'), null, 15000); await wait(1500); await shot('game-end');
  await p.goto(server.url + '/', { waitUntil: 'networkidle0' }); await wait(400);
  await p.click('#mpatch'); await wait(1200); await shot('patch');
  await p.keyboard.press('Escape'); await wait(300);
  await p.goto(server.url + '/#/collection', { waitUntil: 'networkidle0' }); await wait(900); await shot('collection');
  const lv = await p.$('#dlead, .dtile'); if (lv) { await p.evaluate(() => { location.hash = '#/collection/w1'; }); await wait(900); const l = await p.$('#dlead'); if (l) { await l.click(); await wait(800); await shot('leader-pick'); } }
} finally { await browser.close(); server.stop(); }
