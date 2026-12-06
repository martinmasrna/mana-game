// A real practice match on map_sq16 until Scout 2 is played; photographs its choice, Hide cards, Show cards.
import { readFileSync } from 'node:fs';
const GAME = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/';
const OUT = '/Users/martin/Work/fun/animal-kingdom/design/screen/square/card/built/';
const { startServer, openBrowser } = await import(GAME + 'test/harness.mjs');
const NEWEST = JSON.parse(readFileSync(GAME + 'static/patches/index.json'))[0];
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (p, fn, arg, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg)) return true; await wait(100); } return false; };
setTimeout(() => { console.log('DEADLINE'); process.exit(2); }, 240000);
const server = await startServer({ AK_MAP: process.env.MAP || 'map_sq16' }), browser = await openBrowser();
try {
  const p = await browser.newPage(); await p.setViewport({ width: 1512, height: 800, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await p.evaluateOnNewDocument(() => localStorage.setItem('ak:learned', '1'));
  await p.goto(server.url + '/', { waitUntil: 'networkidle0' });
  const DECK = { wisp_1: 2, wisp_2: 2, wisp_3: 2, cantrip_2: 2, cantrip_3: 2, flight_1: 2, flight_2: 2, flight_3: 2, spikes_1: 2, spikes_3: 2, hungry_1: 2, scout_3: 2, warlord_legend: 1 };
  await p.evaluate(async (d, seen) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
    const r = await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify([d]) }); if (!r.ok) throw new Error(await r.text());
    await fetch('/api/me/patch', { method: 'POST', headers: h, body: JSON.stringify({ version: seen }) }); }, { id: 'w1', name: 'Scouts', cards: DECK, leader: 'warlord_legend' }, NEWEST);
  await p.reload({ waitUntil: 'networkidle0' });
  await p.click('#mprac'); await p.waitForSelector('.mhome [data-deck].on');
  for (let i = 0; i < 20 && !(await p.evaluate(() => location.hash.startsWith('#/m/'))); i++) { await p.click('#mgo').catch(() => {}); await wait(300); }
  await until(p, () => !!document.querySelector('#scr.mana #hand.mull')); await wait(3500);
  // swap every card that is not a Scout
  for (let k = 0; k < 3; k++) { const iid = await p.evaluate(() => { const h = window.__ak().V.game.hand.find(h => h.id !== 'scout_3'); return h ? h.iid : null; });
    if (iid == null) break; await p.click(`#hand .hc[data-iid="${iid}"]`).catch(() => {}); await wait(700); }
  for (let i = 0; i < 40; i++) { try { await p.click('#skip'); break; } catch { await wait(200); } }
  await until(p, () => !document.querySelector('#hand.mull'));
  for (let turn = 0; turn < 12; turn++) {
    await until(p, () => { const a = window.__ak(); return a.V.game.decision === 'yours' && !a.PB.busy; }, null, 60000); await wait(500);
    const pick = await p.evaluate(() => { const a = window.__ak(), d = a.d, h = a.V.game.hand.find(h => h.id === 'scout_3'); if (!h) return null; const t = (d.places[h.id] || []).find(x => x[0] === 'cr'); return t ? { iid: h.iid, cr: t[1] } : null; });
    console.log('turn', turn, JSON.stringify(pick), await p.evaluate(() => { const a = window.__ak(); return a.V.game.decision + ' hand ' + a.V.game.hand.map(h => h.id).join(',') + ' mana ' + JSON.stringify(a.V.game.mana); }));
    if (pick) {
      const el = await p.$(`#hand .hc[data-iid="${pick.iid}"]`); const b = await el.boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + 30); await wait(200);
      const t = await (await p.$(`#board .cr[data-cr="${pick.cr}"]`)).boundingBox(); await p.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 8 }); await wait(300); await p.mouse.click(t.x + t.width / 2, t.y + t.height / 2);
      const ok = await until(p, () => !!document.querySelector('#opts.on .hc'), null, 8000); await wait(700);
      console.log('choice', ok, await p.evaluate(() => [...document.querySelectorAll('#opts .hc')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.o, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; })));
      await p.mouse.move(20, 400); await wait(300);
      await p.screenshot({ path: OUT + 'fix-scout-choice.jpg', type: 'jpeg', quality: 88 });
      const o = await p.$('#opts .hc'); if (o) { const ob = await o.boundingBox(); await p.mouse.move(ob.x + ob.width / 2, ob.y + ob.height / 2); await wait(400); await p.screenshot({ path: OUT + 'fix-scout-hover.jpg', type: 'jpeg', quality: 88 }); }
      await p.click('#optpeek'); await wait(500); await p.mouse.move(20, 400); await wait(200); await p.screenshot({ path: OUT + 'fix-scout-hidden.jpg', type: 'jpeg', quality: 88 });
      await p.click('#optpeek'); await wait(500); await p.screenshot({ path: OUT + 'fix-scout-shown-again.jpg', type: 'jpeg', quality: 88 });
      const o2 = await p.$('#opts .hc'); await o2.click(); await wait(1500); await p.screenshot({ path: OUT + 'fix-scout-picked.jpg', type: 'jpeg', quality: 88 });
      break;
    }
    await p.click('#tbtn').catch(() => {}); await wait(800);
  }
} finally { await browser.close(); server.stop(); }
