// The mockup's Leaderboard tab: its phone frames at real size (2x) and its desktop frames at 1512. node render_board.mjs <game folder> <page.html> <out folder>
import { pathToFileURL } from 'node:url';
import { join, dirname, basename } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const [game, page, out] = process.argv.slice(2);
const { openBrowser } = await import(pathToFileURL(join(game, 'animal_kingdom/web/test/harness.mjs')));
mkdirSync(out, { recursive: true });
const wrapped = join(dirname(page), '_preview_' + basename(page));
writeFileSync(wrapped, `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}img{max-width:100%}</style></head><body>${readFileSync(page, 'utf8')}</body></html>`);
const wait = ms => new Promise(r => setTimeout(r, ms));
const browser = await openBrowser(), errors = [];
for (const [tag, w, h, dpr, pick] of [['bphone', 390, 844, 2, c => !c.classList.contains('desk')], ['bdesk', 1512, 800, 1, c => c.classList.contains('desk')]]) {
  const p = await browser.newPage();
  p.on('pageerror', e => errors.push(String(e)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr });
  await p.goto(pathToFileURL(wrapped).href + '#board', { waitUntil: 'networkidle0', timeout: 30000 });
  await p.addStyleTag({ content: '.rail{display:none!important}' }); await wait(500);
  const cells = await p.$$(`.tab.on .hold`);
  let n = 0;
  for (const c of cells) {
    const desk = await c.evaluate(h => h.firstElementChild.classList.contains('desk'));
    if (desk !== (tag === 'bdesk')) continue;
    await c.evaluate(h => h.scrollIntoView({ block: 'start' })); await wait(200);
    await c.screenshot({ path: join(out, `${tag}_${++n}.png`) });
  }
  console.log(tag, n);
  await p.close();
}
console.log('errors', JSON.stringify(errors));
await browser.close();
