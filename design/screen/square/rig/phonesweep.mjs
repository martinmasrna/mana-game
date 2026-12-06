// Every screen outside the match on a phone held upright (square board), and the same screens at 1512x800: each state
// photographed to ../phone/sweep/<OUTSUB>/<size>-<screen>-<state>.jpg, with an audit per shot (horizontal overflow, text
// under 11 CSS px, tap targets under 40 CSS px, content past the window) in audit.json beside them.
// Run from game/animal_kingdom/web/test (copy it there, run it, delete the copy):
//   OUTSUB=before node phonesweep.mjs [state ...]      SIZES=390x664,430x850,1512x800 by default
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const GAME = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/';
const OUT = '/Users/martin/Work/fun/animal-kingdom/design/screen/square/phone/sweep/' + (process.env.OUTSUB ? process.env.OUTSUB + '/' : '');
const { startServer, openBrowser } = await import(GAME + 'test/harness.mjs');
const NEWEST = JSON.parse(readFileSync(GAME + 'static/patches/index.json'))[0];
mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (p, fn, arg, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg)) return true; await wait(100); } return false; };
const SIZES = (process.env.SIZES || '390x664,430x850,1512x800').split(',').map(s => s.split('x').map(Number));
const want = process.argv.slice(2);
setTimeout(() => { console.log('DEADLINE'); process.exit(2); }, 900000).unref();

const FULL = { wisp_1: 2, wisp_2: 2, wisp_3: 2, wisp_4: 2, cantrip_2: 2, flight_1: 2, flight_2: 2, flight_3: 2, spikes_1: 2, spikes_3: 2, hungry_1: 2, young_albatross: 2, warlord_legend: 1 };
const DECKS = [{ id: 'w1', name: 'Cheap', cards: FULL, leader: 'warlord_legend' }, { id: 'w2', name: 'Spores and the Big Rhino Family', cards: { ...FULL, hungry_1: 1 }, leader: 'warlord_legend' },
  { id: 'w3', name: 'Empty', cards: {} }];

// the facts a reviewer needs, measured in the page
function audit() {
  const W = innerWidth, H = innerHeight, out = { W, H, docW: document.scrollingElement.scrollWidth, docH: document.scrollingElement.scrollHeight, small: [], taps: [], off: [] };
  const vis = e => { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return null;
    let r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null;
    let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
    for (let a = e.parentElement; a; a = a.parentElement) { const as = getComputedStyle(a); if (as.display === 'none' || as.visibility === 'hidden' || +as.opacity === 0) return null;
      if (as.overflow !== 'visible' || as.overflowX !== 'visible') { const ar = a.getBoundingClientRect(); x0 = Math.max(x0, ar.left); y0 = Math.max(y0, ar.top); x1 = Math.min(x1, ar.right); y1 = Math.min(y1, ar.bottom); } }
    if (x1 - x0 < 1 || y1 - y0 < 1) return null; return { r, c: [x0, y0, x1, y1] }; };
  const name = e => (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '') || e.tagName.toLowerCase();
  const seen = new Set();
  for (const e of document.querySelectorAll('body *')) {
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (own) { const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 11) { const v = vis(e); if (v && v.c[1] < H && v.c[3] > 0) { const k = name(e) + fs; if (!seen.has(k)) { seen.add(k); out.small.push([name(e), fs, e.textContent.trim().slice(0, 30)]); } } } }
    if (e.matches('button, a[href], input, textarea, [data-deck], [data-opp], [data-cost], .tl, .dtile, .lv, .st, .ctab, [data-chal], .grip, #dlead')) {
      const v = vis(e); if (v) { const { r } = v; if ((r.width < 40 || r.height < 40) && v.c[1] < H) out.taps.push([name(e), Math.round(r.width), Math.round(r.height), (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20)]); } }
    const v = vis(e); if (v && (v.c[0] < -1 || v.c[2] > W + 1)) { const k = name(e); if (!seen.has('o' + k)) { seen.add('o' + k); out.off.push([k, Math.round(v.c[0]), Math.round(v.c[2])]); } }
  }
  out.taps = out.taps.slice(0, 40); out.off = out.off.slice(0, 20);
  return out;
}

const server = await startServer({ AK_MAP: 'map_sq16' }), browser = await openBrowser(), AUDIT = {};
try {
  for (const [W, H] of SIZES) {
    const desk = W > 1000, tag = desk ? `${W}x${H}` : `${W}x${H}`, ctx = await browser.createBrowserContext(), p = await ctx.newPage();
    const VP = { width: W, height: H, deviceScaleFactor: desk ? 2 : 3, isMobile: !desk, hasTouch: !desk };
    await p.setViewport(VP);
    p.on('pageerror', e => console.log(tag, 'PAGE ERROR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log(tag, 'console:', m.text().slice(0, 200)); });
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('ak:learned', '1'); } catch { } });
    await p.goto(server.url + '/', { waitUntil: 'networkidle0' });
    const H_ = () => p.evaluate(() => ({ 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' }));
    await p.evaluate(async (ds, seen) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
      await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify(ds) }); await fetch('/api/me/patch', { method: 'POST', headers: h, body: JSON.stringify({ version: seen }) }); }, DECKS, NEWEST);
    await p.reload({ waitUntil: 'networkidle0' });
    const act = async sel => { for (let i = 0; i < 40; i++) { const e = await p.$(sel); if (e) { try { if (desk) await e.click(); else await e.tap(); return; } catch { } } await wait(150); } throw new Error('no ' + sel); };
    const closeModal = async () => { const m = await p.$('#cmodal.on'); if (m) { if (desk) await m.click(); else await m.tap(); await wait(200); } };
    const openSheet = async () => { if (!desk && await p.$('#grip') && !(await p.evaluate(() => document.querySelector('.side').classList.contains('up')))) { await act('#grip'); await wait(700); } };
    const shot = async (screen, state) => { const k = `${tag}-${screen}-${state}`; if (want.length && !want.some(w => k.includes(w))) return;
      await p.screenshot({ path: `${OUT}${k}.jpg`, type: 'jpeg', quality: 86 }); AUDIT[k] = await p.evaluate(audit); console.log('shot', k); };
    const go = async hash => { await p.goto('about:blank'); await p.goto(server.url + '/' + hash, { waitUntil: 'networkidle0' }); await wait(700); };
    const me = await p.evaluate(async () => (await (await fetch('/api/friends', { headers: { 'X-AK-Key': localStorage.getItem('ak:key') } })).json()).code);
    const meId = await p.evaluate(async () => (await (await fetch('/api/me', { headers: { 'X-AK-Key': localStorage.getItem('ak:key') } })).json()).id);

    // ---- home, before any friend
    await go(''); await shot('home', 'rest');
    await act('#hchat'); await wait(700); await shot('friends', 'none'); await act('#hchat'); await wait(300);
    await act('#mpatch'); await wait(1300); await shot('patch', 'top');
    await p.evaluate(() => { const s = document.querySelector('.patchpop .pscroll'); if (s) s.scrollTop = 1400; }); await wait(500); await shot('patch', 'down'); await act('.pclose'); await wait(300);
    await go('#/account'); await shot('account', 'rest');
    await go('#/play'); await shot('play', 'nofriend');
    await go('#/join/QWERTY'); await shot('play', 'join');
    await go('#/practice'); await shot('practice', 'rest');

    // ---- a friend (a second profile, online: its own page), a request from a third, a challenge from the friend
    const ctx2 = await browser.createBrowserContext(), q = await ctx2.newPage(); await q.setViewport({ width: 800, height: 600 });
    await q.goto(server.url + '/', { waitUntil: 'networkidle0' });
    const qk = () => q.evaluate(() => ({ 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' }));
    await q.evaluate(async (code, d) => { const h = { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' };
      await fetch('/api/me', { method: 'PATCH', headers: h, body: JSON.stringify({ name: 'Bartholomew' }) });
      await fetch('/api/friends', { method: 'POST', headers: h, body: JSON.stringify({ code }) });
      await fetch('/api/me/decks', { method: 'PUT', headers: h, body: JSON.stringify([d]) }); }, me, DECKS[0]);
    const qId = await q.evaluate(async () => (await (await fetch('/api/me', { headers: { 'X-AK-Key': localStorage.getItem('ak:key') } })).json()).id);
    for (const t of ['Hey, up for a game?', 'I built a Spore deck that I think is completely broken, you have to try it against your Rhinos tonight', 'ok'])
      await q.evaluate(async (id, text) => fetch(`/api/chat/${id}`, { method: 'POST', headers: { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) }), meId, t);
    await go(''); await wait(600); await shot('home', 'friend');
    await act('#hchat'); await wait(800); await shot('friends', 'list');
    const row = await p.$('#chatp [data-with]'); if (row) { if (desk) await row.click(); else await row.tap(); await wait(800); await shot('friends', 'chat'); }
    await p.evaluate(() => { const i = document.querySelector('#chatp input, #chatp textarea'); if (i) i.focus(); }); await wait(200);
    await p.evaluate(() => { const r = document.documentElement; r.classList.add('kb'); r.style.setProperty('--vvt', '0px'); r.style.setProperty('--vvh', Math.round(innerHeight * .52) + 'px'); });
    await wait(300); await shot('friends', 'chat-kb'); await p.evaluate(() => document.documentElement.classList.remove('kb'));
    await go('#/play'); await wait(600); await shot('play', 'friend');
    // the friend-link confirmation (the friend's link, opened by a third profile)
    const ctx3 = await browser.createBrowserContext(), r3 = await ctx3.newPage(); await r3.setViewport(VP);
    const qcode = await q.evaluate(async () => (await (await fetch('/api/friends', { headers: { 'X-AK-Key': localStorage.getItem('ak:key') } })).json()).code);
    await r3.goto(server.url + '/#/friend/' + qcode, { waitUntil: 'networkidle0' }); await wait(1000);
    if (!want.length || want.some(w => `${tag}-friendlink-ask`.includes(w))) { await r3.screenshot({ path: `${OUT}${tag}-friendlink-ask.jpg`, type: 'jpeg', quality: 86 }); AUDIT[`${tag}-friendlink-ask`] = await r3.evaluate(audit); }
    // a friend request from the third profile, then a challenge from the friend
    await r3.evaluate(async (to) => fetch('/api/friends/request', { method: 'POST', headers: { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' }, body: JSON.stringify({ to }) }), meId);
    await go(''); await wait(1200); await shot('home', 'friendreq'); await act('#fask [data-x="no"]').catch(() => {}); await wait(300);
    await q.evaluate((to, d) => { fetch('/api/challenge', { method: 'POST', headers: { 'X-AK-Key': localStorage.getItem('ak:key'), 'Content-Type': 'application/json' }, body: JSON.stringify({ friend: to, deck: { name: d.name, list: Object.entries(d.cards).flatMap(([id, n]) => Array(n).fill(id)), leader: d.leader } }) }); }, meId, DECKS[0]);
    await wait(1500); await shot('home', 'challenge');
    await go('#/collection'); await wait(1500); await shot('coll', 'challenge'); await act('#chal [data-x="no"]').catch(() => {}); await wait(300);
    await q.evaluate(() => fetch('/api/challenge', { method: 'DELETE', headers: { 'X-AK-Key': localStorage.getItem('ak:key') } })).catch(() => {});
    await ctx3.close();

    // ---- feedback: the box, then with the keyboard up (the part of the window still showing, as app.js sets it)
    await go('#/collection'); await wait(400);
    if (await p.$('.fbx')) { await act('.fbx'); await wait(500); await shot('feedback', 'box');
      await p.evaluate(() => { const r = document.documentElement; r.classList.add('kb'); r.style.setProperty('--vvt', '0px'); r.style.setProperty('--vvh', Math.round(innerHeight * .52) + 'px'); });
      await wait(300); await shot('feedback', 'kb'); await p.evaluate(() => { document.documentElement.classList.remove('kb'); document.querySelector('.fbov')?.remove(); }); }

    // ---- the lobby: a match made for a friend
    await go('#/play'); await act('#mgo'); await until(p, () => !!document.querySelector('.lobbyp')); await wait(600); await shot('lobby', 'waiting');
    await act('.leave'); await wait(800);

    // ---- collection, the deck list (list view)
    await go('#/collection'); await shot('coll', 'decks');
    if (!desk && await p.$('#grip')) { await act('#grip'); await wait(700); await shot('coll', 'sheet'); await act('#grip'); await wait(700); }
    const tls = await p.$$('.cgrid .tl'); if (!desk && tls[3]) { await tls[3].tap(); await wait(600); await shot('coll', 'zoom'); await closeModal(); await wait(300); }
    if (!desk) { const lg = await p.$('.cgrid .tl[data-card="warlord_legend"]'); if (lg) { await lg.tap(); await wait(600); await shot('coll', 'zoomleader'); await closeModal(); await wait(300); } }
    await act('.ctab[data-cost="3"]'); await wait(400); await shot('coll', 'cost3'); await act('.ctab[data-cost="3"]'); await wait(300);
    await act('#fheroes'); await wait(400); await shot('coll', 'heroes'); await act('#fheroes'); await wait(300);
    await act('#q'); await p.keyboard.type('wisp'); await wait(400); await shot('coll', 'search');
    await p.evaluate(() => { const r = document.documentElement; r.classList.add('kb'); r.style.setProperty('--vvt', '0px'); r.style.setProperty('--vvh', Math.round(innerHeight * .52) + 'px'); }); await wait(300); await shot('coll', 'search-kb');
    await p.evaluate(() => document.documentElement.classList.remove('kb'));
    await p.keyboard.type('zzz'); await wait(400); await shot('coll', 'nomatch'); await act('#clearf'); await wait(300);
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    // a deck open
    await go('#/collection/w1'); await wait(500); await shot('coll', 'edit');
    if (!desk && await p.$('#grip')) { const up = await p.evaluate(() => document.querySelector('.side').classList.contains('up')); if (!up) { await act('#grip'); await wait(700); } await shot('coll', 'edit-sheet');
      await p.evaluate(() => { const l = document.querySelector('.side .clist'); if (l) l.scrollTop = 9999; }); await wait(300); await shot('coll', 'edit-sheet-end'); }
    if (!desk) { const st = await p.$('.side .st[data-card="wisp_3"]'); if (st) { const b = await st.boundingBox(); await p.touchscreen.touchStart(b.x + b.width / 2, b.y + b.height / 2); await wait(700); await p.touchscreen.touchEnd(); await wait(400); await shot('coll', 'holdstrip'); await closeModal(); await wait(300); } }
    await go('#/collection/w1'); await wait(400);
    if (!desk) { const t = await p.$('.cgrid .tl[data-card="wisp_5"]'); if (t) { const b = await t.boundingBox(); await p.touchscreen.touchStart(b.x + b.width / 2, b.y + b.height / 2); await wait(700); await p.touchscreen.touchEnd(); await wait(400); await shot('coll', 'holdcard'); await closeModal(); await wait(300); } }
    if (!desk && await p.$('#grip')) { const up = await p.evaluate(() => document.querySelector('.side').classList.contains('up')); if (!up) { await act('#grip'); await wait(700); } }
    await act('#dlead'); await wait(700); await shot('coll', 'leader'); await p.evaluate(() => { const l = document.querySelector('.coll .leads'); if (l) l.scrollTop = 9999; }); await wait(300); await shot('coll', 'leader-end');
    await act('#cmodal .cancel'); await wait(300);
    await act('#ddel'); await wait(500); await shot('coll', 'delete'); await act('#cmodal .cancel'); await wait(300);
    await act('.nm-edit'); await wait(400); await shot('coll', 'rename');
    await p.evaluate(() => { const r = document.documentElement; r.classList.add('kb'); r.style.setProperty('--vvt', '0px'); r.style.setProperty('--vvh', Math.round(innerHeight * .52) + 'px'); }); await wait(300); await shot('coll', 'rename-kb');
    await p.evaluate(() => document.documentElement.classList.remove('kb')); await p.keyboard.press('Escape'); await wait(300);
    await go('#/collection/w3'); await wait(400); await shot('coll', 'empty');
    await go('#/collection'); await wait(400); await openSheet(); await act('#dnew'); await wait(600); await shot('coll', 'newleader');
    // the tray view
    // a deck link, and the deck code pasted
    const link = await p.evaluate(async () => { const { encodeDeck } = await import('/static/deckcode.js'); const P = await (await fetch('/api/pool')).json(); const C = Object.fromEntries(P.cards.map(c => [c.id, c]));
      const list = ['wisp_1', 'wisp_1', 'wisp_2', 'wisp_2', 'flight_1', 'flight_1', 'hungry_1', 'hungry_1', 'cantrip_2', 'cantrip_2', 'spikes_1', 'spikes_1', 'wisp_3', 'wisp_3', 'flight_2', 'flight_2', 'young_rhino', 'young_rhino', 'wisp_4', 'wisp_4', 'rhino', 'albatross', 'mama_spore', 'mama_spore', 'warlord_legend'];
      const code = encodeDeck('The Long Rhino Rush', list, C); return { code, part: (code.match(/AK1:([A-Za-z0-9_-]+)/) || [])[1] }; });
    await go(`#/deck/${link.part}?n=${encodeURIComponent('The Long Rhino Rush')}`); await wait(500); await shot('decklink', 'rest');
    await p.evaluate(() => { const b = document.querySelector('.hbody'); if (b) b.scrollTop = 9999; }); await wait(300); await shot('decklink', 'end');
    await go('#/collection'); await wait(400);
    await p.evaluate(code => { const dt = new DataTransfer(); dt.setData('text/plain', code); window.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true })); }, link.code); await wait(700); await shot('coll', 'pasted');

    // ---- the phone turned on its side
    if (!desk) { await p.setViewport({ ...VP, width: H, height: W }); await go(''); await wait(400); await shot('turnphone', 'home');
      await go('#/collection'); await wait(400); await shot('turnphone', 'coll'); }
    await ctx2.close(); await ctx.close();
  }
} finally { writeFileSync(OUT + 'audit.json', JSON.stringify(AUDIT, null, 1)); await browser.close(); server.stop(); }
