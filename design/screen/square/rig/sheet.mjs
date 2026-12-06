// Writes ../card/layouts/index.html: every layout of rig/cardkit.mjs as a sheet (four cards at reading size, ten at the
// collection's size) with its in-game pictures (rig/shots.mjs) under it, and copies the game's files the cards draw from
// into ../card/layouts/assets.   node rig/sheet.mjs
// The cards come from rig/fixture.json, dumped through the game's own loader (animal_kingdom.game.load_cards).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { NAMES, LAYOUTS } from './cardkit.mjs';
const HERE = new URL('.', import.meta.url).pathname, OUT = HERE + '../card/layouts/', STATIC = '/Users/martin/Work/fun/animal-kingdom/game/animal_kingdom/web/static/';
const cards = JSON.parse(readFileSync(HERE + 'fixture.json'));
const FIGS = JSON.parse(readFileSync(STATIC + 'hex/figs.js', 'utf8').match(/export const FIGS = (\{.*?\});/s)[1]);
// reading size: the longest text, no text, a legendary, the dearest; collection size: ten across the costs
const READ = ['young_albatross', 'wisp_5', 'warlord_legend', 'djinn_burn'];
const GRID = ['bird_egg', 'duplicating_spore', 'cantrip_2', 'mana_blob', 'hunter_4', 'young_rhino', 'wisp_5', 'sage_legend', 'warlord_legend', 'albatross'];
const used = [...new Set([...READ, ...GRID])];
const copy = f => { mkdirSync(OUT + 'assets/' + f.split('/').slice(0, -1).join('/'), { recursive: true }); copyFileSync(STATIC + f, OUT + 'assets/' + f); return 'assets/' + f; };
const files = [...used.map(id => copy(`hex/fig/${id}.webp`)), ...Array.from({ length: 21 }, (_, n) => copy(`hex/num/${n}.svg`)), copy('kit2/coll_slab.webp'), copy('hex/gem.webp')];
const kit = readFileSync(HERE + 'cardkit.mjs', 'utf8').replace(/^export /gm, '');
const DATA = { cards: Object.fromEntries(used.map(id => [id, cards[id]])), figs: Object.fromEntries(used.map(id => [id, FIGS[id]])), READ, GRID,
  layouts: NAMES.map(n => ({ name: n, like: LAYOUTS[n].like, what: LAYOUTS[n].what })) };

writeFileSync(OUT + 'index.html', `<meta charset="utf-8">
<meta name="claude:viewport-fit-sides" content="cover">
<title>Card Layouts</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600&family=Fira+Sans+Condensed:wght@500;600;700&display=swap">
<style>
  /* One layout at a time: the switch on top, the layout's cards at reading size, then at the collection's size, then in the hand on the real board. */
  :root { --bg: #171513; --panel: #24211e; --line: #3a3530; --fg: #f0e8da; --mute: #a89c8a; --on: #3f7fc4; --on-fg: #f6faff; color-scheme: dark;
    --ui: 'Fira Sans Condensed', 'Avenir Next Condensed', 'Helvetica Neue', Arial, sans-serif; }
  body { background: var(--bg); color: var(--fg); font: 15px/1.3 var(--ui); padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); padding-block: 12px 28px; }
  .rail { display: flex; flex-wrap: wrap; gap: 6px; }
  button { font: 600 15px/1 var(--ui); color: var(--fg); background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 9px 12px; cursor: pointer; }
  button kbd { font: inherit; color: var(--mute); margin-right: 6px; }
  button[aria-pressed="true"] { background: var(--on); border-color: var(--on); color: var(--on-fg); } button[aria-pressed="true"] kbd { color: #cfe2f7; }
  button:focus-visible { outline: 2px solid var(--fg); outline-offset: 2px; }
  .what { color: var(--mute); margin: 10px 0 0; max-width: 78ch; } .what b { color: var(--fg); font-weight: 600; }
  .row { display: flex; flex-wrap: wrap; align-items: flex-start; }
  .read { gap: 46px 56px; padding: 34px 20px 0; min-height: 530px; }
  .grid { gap: 34px 26px; padding: 26px 20px 0; }
  .shots { display: grid; gap: 14px; padding-top: 40px; } .shots img { display: block; width: 100%; max-width: 1512px; height: auto; aspect-ratio: 1512 / 800; border-radius: 6px; background: #000; }
</style>

<div class="rail" id="rail"></div>
<p class="what" id="what"></p>
<div class="row read qread" id="read"></div>
<div class="row grid" id="grid"></div>
<div class="shots"><img id="s1" alt=""><img id="s2" alt=""></div>

<script>
${kit}
const DATA = ${JSON.stringify(DATA)};
const ENV = { base: 'assets/', figs: DATA.figs };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css('assets/') }));
let cur = 0;
const $ = id => document.getElementById(id), card = (l, id, w) => { const c = DATA.cards[id]; return cardHTML(l, c, { cost: c.cost, w }, ENV); };
function draw() {
  const L = DATA.layouts[cur], l = L.name;
  $('rail').innerHTML = DATA.layouts.map((x, i) => \`<button data-i="\${i}" aria-pressed="\${i === cur}"><kbd>\${i + 1}</kbd>\${x.name}</button>\`).join('');
  $('what').innerHTML = \`<b>\${l}</b>, after \${L.like}. \${L.what}\`;
  $('read').innerHTML = DATA.READ.map(id => card(l, id, 236)).join('');
  $('grid').innerHTML = DATA.GRID.map(id => card(l, id, 116)).join('');
  $('s1').src = \`shots/\${l}-rest.jpg\`; $('s1').alt = \`\${l}: the hand at rest on the board\`; $('s2').src = \`shots/\${l}-read.jpg\`; $('s2').alt = \`\${l}: a card in hand hovered\`;
  if (location.hash !== '#' + l) history.replaceState(null, '', '#' + l);
  fitNames(document); document.fonts.ready.then(() => fitNames(document));
}
const fromHash = () => { const i = DATA.layouts.findIndex(x => x.name === location.hash.slice(1)); if (i >= 0) cur = i; draw(); };
document.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { cur = +b.dataset.i; draw(); } });
document.addEventListener('keydown', e => { const n = +e.key, N = DATA.layouts.length; if (n >= 1 && n <= N) cur = n - 1; else if (e.key === 'ArrowRight') cur = (cur + 1) % N; else if (e.key === 'ArrowLeft') cur = (cur + N - 1) % N; else return; draw(); });
addEventListener('hashchange', fromHash); fromHash();
</script>
`);
writeFileSync(HERE + 'sheet-files.json', JSON.stringify(files));
console.log('sheet written,', files.length, 'assets');
