// Render the mockup page as the publish skeleton would and screenshot it: node render.mjs <game folder> <page.html> <out folder> [frames]
// Always: each tab as a whole at 1512 wide. With "frames": every phone frame alone at its real size (2x), and the desktop frames at 1512.
import { pathToFileURL } from 'node:url';
import { join, dirname, basename } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const [game, page, out, frames] = process.argv.slice(2);
const { openBrowser } = await import(pathToFileURL(join(game, 'animal_kingdom/web/test/harness.mjs')));
mkdirSync(out, { recursive: true });
const wrapped = join(dirname(page), '_preview_' + basename(page));
writeFileSync(wrapped, `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}img{max-width:100%}</style></head><body>${readFileSync(page, 'utf8')}</body></html>`);
const wait = ms => new Promise(r => setTimeout(r, ms));
const browser = await openBrowser();
const errors = [];
async function open(w, h, dpr, tab) {
  const p = await browser.newPage();
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr });
  await p.goto(pathToFileURL(wrapped).href + '#' + tab, { waitUntil: 'networkidle0', timeout: 30000 });
  await wait(3200);   // the landings have played
  return p;
}
for (const tab of ['phone', 'desktop', 'states']) {
  const p = await open(1512, 5200, 1, tab);   // tall from the start: a resize rebuilds the page and restarts the landings
  const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, h: document.querySelector('.page').offsetHeight }));
  console.log(tab, JSON.stringify(m));
  await p.screenshot({ path: join(out, `tab_${tab}.png`), clip: { x: 0, y: 0, width: 1512, height: m.h } });
  if (frames && tab === 'desktop') { await p.addStyleTag({ content: '.rail{display:none!important}' }); const cells = await p.$$('.tab.on .hold'); for (let i = 0; i < cells.length; i++) await cells[i].screenshot({ path: join(out, `desk_${i + 1}.png`) }); }
  await p.close();
}
if (frames) for (const tab of ['phone', 'states']) {
  const p = await open(390, 844, 2, tab);
  await p.addStyleTag({ content: '.rail{display:none!important}' });
  const cells = await p.$$('.tab.on .hold');
  for (let i = 0; i < cells.length; i++) {   // a landing plays when its frame comes into view: bring it there and let it finish
    const plays = await cells[i].evaluate(h => { h.scrollIntoView({ block: 'start' }); return !!h.parentElement.querySelector('.cap button'); });
    await wait(plays ? 3200 : 150);
    await cells[i].screenshot({ path: join(out, `${tab}_${String(i + 1).padStart(2, '0')}.png`) });
  }
  await p.close();
}
console.log('errors', JSON.stringify(errors));
await browser.close();
