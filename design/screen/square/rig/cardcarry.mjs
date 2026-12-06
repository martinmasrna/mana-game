// Real practice match on map_sq16: carry a card over the board and measure what changes while the pointer moves and rests.
import { readFileSync } from 'node:fs';
const GAME = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/';
const OUT = '/Users/martin/Work/fun/animal-kingdom/design/screen/square/card/built/';
const TAG = process.env.TAG || 'before';
const { startServer, openBrowser } = await import(GAME + 'test/harness.mjs');
const NEWEST = JSON.parse(readFileSync(GAME + 'static/patches/index.json'))[0];
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (p, fn, arg, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg)) return true; await wait(100); } return false; };
const server = await startServer({ AK_MAP: 'map_sq16' }), browser = await openBrowser();
try {
  const p = await browser.newPage(); await p.setViewport({ width: 1512, height: 800, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await p.evaluateOnNewDocument(() => localStorage.setItem('ak:learned', '1'));
  await p.goto(server.url + '/', { waitUntil: 'networkidle0' });
  const DECK = { wisp_1: 2, wisp_2: 2, wisp_3: 2, cantrip_2: 2, cantrip_3: 2, flight_1: 2, flight_2: 2, flight_3: 2, spikes_1: 2, spikes_3: 2, hungry_1: 2, scout_3: 2, warlord_legend: 1 };
  await p.evaluate(async (d, seen) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
    await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify([d]) }); await fetch('/api/me/patch', { method: 'POST', headers: h, body: JSON.stringify({ version: seen }) }); }, { id: 'w1', name: 'D', cards: DECK, leader: 'warlord_legend' }, NEWEST);
  await p.reload({ waitUntil: 'networkidle0' });
  await p.click('#mprac'); await p.waitForSelector('.mhome [data-deck].on');
  for (let i = 0; i < 20 && !(await p.evaluate(() => location.hash.startsWith('#/m/'))); i++) { await p.click('#mgo').catch(() => {}); await wait(300); }
  await until(p, () => !!document.querySelector('#scr.mana #hand.mull')); await wait(3500);
  for (let i = 0; i < 40; i++) { try { await p.click('#skip'); break; } catch { await wait(200); } }
  await until(p, () => !document.querySelector('#hand.mull'));
  let pick = null;
  for (let turn = 0; turn < 6 && !pick; turn++) {
    await until(p, () => { const a = window.__ak(); return a.V.game.decision === 'yours' && !a.PB.busy; }, null, 60000); await wait(600);
    pick = await p.evaluate(() => { const a = window.__ak(), d = a.d; for (const h of a.V.game.hand) { const t = (d.places[h.id] || []).filter(x => x[0] === 'cr').map(x => x[1]); if (t.length) return { iid: h.iid, legal: t }; } return null; });
    if (!pick) { await p.click('#tbtn').catch(() => {}); await wait(800); }
  }
  console.log('pick', JSON.stringify(pick));
  const all = await p.evaluate(() => [...document.querySelectorAll('#board .cr[data-cr]')].map(e => e.dataset.cr));
  const illegal = all.filter(c => !pick.legal.includes(c));
  const ctr = async cr => { const b = await (await p.$(`#board .cr[data-cr="${cr}"]`)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const C = {}; for (const c of all) C[c] = await ctr(c);
  // watch: every mutation of #board, every class change, every animation started
  await p.evaluate(() => { window.__mut = []; const b = document.getElementById('board');
    new MutationObserver(ms => { for (const m of ms) window.__mut.push([performance.now() | 0, m.type, m.type === 'attributes' ? m.attributeName : m.addedNodes.length + '+' + m.removedNodes.length]); }).observe(b, { subtree: true, childList: true, attributes: true });
    document.addEventListener('animationstart', e => window.__mut.push([performance.now() | 0, 'anim', e.animationName + ':' + (e.target.className || '').toString().slice(0, 40)]), true); });
  const el = await p.$(`#hand .hc[data-iid="${pick.iid}"]`), hb = await el.boundingBox();
  await p.mouse.move(hb.x + hb.width / 2, hb.y + 40); await p.mouse.down(); await p.mouse.move(hb.x + hb.width / 2, hb.y - 60, { steps: 5 });
  const sample = async (label, fn) => { await p.evaluate(() => { window.__mut = []; }); const t0 = Date.now(); await fn(); const m = await p.evaluate(() => window.__mut);
    const kinds = {}; for (const x of m) { const k = x[1] + ':' + x[2]; kinds[k] = (kinds[k] || 0) + 1; }
    console.log(label, 'ms', Date.now() - t0, 'mutations', m.length, JSON.stringify(kinds).slice(0, 400)); };
  const L = pick.legal[0], I = illegal[0];
  await sample('slow across legal', async () => { await p.mouse.move(...C[L], { steps: 30 }); await wait(200); });
  await sample('rest on legal 1s', async () => { await wait(1000); });
  // a burst of frames while resting
  const frames = []; for (let i = 0; i < 6; i++) { frames.push(await p.screenshot({ encoding: 'base64', clip: { x: C[L][0] - 120, y: C[L][1] - 160, width: 240, height: 260 } })); await wait(60); }
  console.log('rest frames identical:', frames.every(f => f === frames[0]));
  const seq = []; await sample('tiny jitter on legal (1px moves x20)', async () => { for (let i = 0; i < 20; i++) { await p.mouse.move(C[L][0] + (i % 2), C[L][1] + (i % 3)); await wait(16);
    seq.push(await p.evaluate((x, y) => { const e = document.elementFromPoint(x, y); return (window.__ak().ui.hover || '-') + '|' + (e ? e.tagName + '.' + String(e.className).slice(0, 30) + (e.closest('[data-cr]') ? '@' + e.closest('[data-cr]').dataset.cr : '') : 'none'); }, C[L][0], C[L][1])); } });
  console.log('seq', [...new Set(seq)].join(' / '));
  await sample('to illegal', async () => { await p.mouse.move(...C[I], { steps: 15 }); await wait(200); });
  await sample('rest on illegal 1s', async () => { await wait(1000); });
  await sample('fast sweep over all', async () => { for (const c of all) await p.mouse.move(...C[c], { steps: 2 }); await wait(200); });
  await p.mouse.move(...C[L], { steps: 10 }); await wait(400);
  await p.screenshot({ path: `${OUT}fix-carry-${TAG}-legal.jpg`, type: 'jpeg', quality: 88 });
  await p.mouse.move(...C[I], { steps: 10 }); await wait(400);
  await p.screenshot({ path: `${OUT}fix-carry-${TAG}-illegal.jpg`, type: 'jpeg', quality: 88 });
  if (process.env.DROP) { await p.mouse.move(...C[L], { steps: 10 }); await wait(400); await p.mouse.up(); for (const t of [80, 120, 200, 500]) { await wait(t); await p.screenshot({ path: `${OUT}fix-carry-${TAG}-drop-${t}.jpg`, type: 'jpeg', quality: 88 }); } }
} finally { await browser.close(); server.stop(); }
