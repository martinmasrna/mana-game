// The card rounds' changes to the game's client, as text patches applied to the real files while they are served to the
// mockup browser (rig/shots.mjs). Nothing here touches the game's repo. Each patch must match exactly once, or the rig stops.
import { readFileSync } from 'node:fs';
const HERE = new URL('.', import.meta.url).pathname;
const SQ = `((typeof window !== 'undefined' && window.SQ) || {})`;

export const PATCHES = {
  'mana.js': [
    ["import { KEYWORDS } from './card.js';", "import { KEYWORDS } from './card.js';\nimport { FIGS } from './hex/figs.js';"],
    ['export const flightGeo = () => { const w = tokenWidth(); return {',
     `export const flightGeo = () => { const w = tokenWidth(); if (${SQ}.card) return { end: w * .62, up: .22, rear: w * 1.14, hit: w * .96 }; return {`],
    ['export function manaCard(c, {', `export function manaCard(c, o = {}) { return ${SQ}.card ? sqCard(c, o) : manaCard0(c, o); }\nfunction manaCard0(c, {`],
    ['export function leaderToken(id, owner, cards, w) {', `export function leaderToken(id, owner, cards, w) {\n  if (${SQ}.card) return sqPiece(id, owner);`],
  ],
  'app.js': [
    // the hand: each direction's card width and spacing, and each card's place in the row (for a fanned hand)
    ['cw = (mull ? 176 : 100), gap = (mull ? 64 : n > 1 ? Math.min(12, (760 - n * cw) / (n - 1)) : 0)',
     `cw = (mull ? 176 : (${SQ}.cw || 100)), gap = (mull ? 64 : n > 1 ? Math.min(${SQ}.gap ?? 12, ((${SQ}.span || 760) - n * cw) / (n - 1)) : 0)`],
    ['style="left:${x0 + i * (cw + gap)}px;z-index:${i + 1};${from}">${html}</div>`;', 'style="left:${x0 + i * (cw + gap)}px;z-index:${i + 1};--k:${(i - (n - 1) / 2).toFixed(2)};${from}">${html}</div>`;'],
    ['DECK_H = DECK_W * 2.127', `DECK_H = DECK_W * (${SQ}.ar || 2.127)`],
    ['LEAD_W = 84, LEAD_H = 97', `LEAD_W = 84, LEAD_H = (${SQ}.card ? 84 : 97)`],
    // a board piece hovered: its card left of the board, level with the piece, the board in sight
    ["  const top = st[st.length - 1], under = st.slice(0, -1).reverse(), [x, y] = crossroadAt(cr), w = Math.round(Math.min(tokenWidth(), 120) * 1.3), ph = w * 624 / 540;",
     `  if (${SQ}.card) { const top = st[st.length - 1], [x, y] = crossroadAt(cr), W = 190, H = W * ${SQ}.ar, tw = tokenWidth();
    const lx = RAIL.flat.L - tw * .95 - W, ty = Math.max(24, Math.min(y - H * .5, 660 - H));
    el.innerHTML = \`<div class="abs" style="left:\${lx}px;top:\${ty}px">\${manaCard(CARDS[top.id], { str: top.str, cost: CARDS[top.id].mana ?? null, owner: top.owner, w: W })}</div>\`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); fitPlaques(el); return; }
  const top = st[st.length - 1], under = st.slice(0, -1).reverse(), [x, y] = crossroadAt(cr), w = Math.round(Math.min(tokenWidth(), 120) * 1.3), ph = w * 624 / 540;`],
  ],
};

// The food lines round (../lines): no line at rest. A way into a den is the engine's own rule (effects.rs reach_den: one of
// the raider's pieces stands on the den's base tile, connected to the raider's base through the raider's own pieces).
// window.LMODE picks what is drawn: 'end' (one line from that tile into the den, raider's colour to the den's), 'circuit'
// (Martin's: while a way in is open, the raider's ball to the base tiles its chain starts from and the far tile into the den,
// all in the raider's colour), 'roots' (his alternative: every base tile a side holds joined to its ball at all times, and
// the far tile into the den when its chain arrives).
export const LINES = {
  'board.js': [
    ["    const ps = [...bases[side]].map(cr => at(...cr.split(',').map(Number)));",
     "    const pcr = [...bases[side]], ps = pcr.map(cr => at(...cr.split(',').map(Number)));"],
    ["    s += `<svg class=\"mtrails ${side}\">${ps.map(([px, py]) => { const ty = py + d * (squareLook() ? G.w : G.h) / 2;\n      return `<path d=\"M ${px} ${ty} C ${px} ${ty + (ey - ty) * .45}, ${x + (px - x) * .35} ${ey + (ty - ey) * .35}, ${x} ${ey}\"/>`; }).join('')}</svg>`;",
     `    { const mode = window.LMODE || 'end', other = side === 'A' ? 'B' : 'A', top = cr => { const st = g.board[cr] || []; return st.length ? st[st.length - 1].owner : null; };
      const conn = who => { const c = new Set([...bases[who]].filter(cr => top(cr) === who));
        for (let grew = true; grew;) { grew = false; for (const [a, b] of M.edges) for (const [u, v] of [[a, b], [b, a]]) if (c.has(u) && !c.has(v) && top(v) === who) { c.add(v); grew = true; } } return c; };
      const mine = conn(side), theirs = conn(other), arrives = [...bases[other]].some(cr => mine.has(cr));
      const path = (i, style = '') => { const [px, py] = ps[i], ty = py + d * (squareLook() ? G.w : G.h) / 2; return \`<path style="stroke-width:4;\${style}" d="M \${px} \${ty} C \${px} \${ty + (ey - ty) * .45}, \${x + (px - x) * .35} \${ey + (ty - ey) * .35}, \${x} \${ey}"/>\`; };
      const idx = set => pcr.map((cr, i) => set.has(cr) ? i : -1).filter(i => i >= 0);
      const LIT = { A: '#6fb4ff', B: '#ff7d68' };
      if (mode === 'end') s += \`<svg class="mtrails \${side}">\${idx(theirs).map(i => { const [px, py] = ps[i], ty = py + d * (squareLook() ? G.w : G.h) / 2, id = 'ml' + side + i;
        return \`<defs><linearGradient id="\${id}" gradientUnits="userSpaceOnUse" x1="\${px}" y1="\${ty}" x2="\${x}" y2="\${ey}"><stop offset=".1" stop-color="\${LIT[other]}"/><stop offset=".9" stop-color="\${LIT[side]}"/></linearGradient></defs>\` + path(i, \`stroke:url(#\${id})\`); }).join('')}</svg>\`;
      else { s += \`<svg class="mtrails \${other}">\${idx(theirs).map(i => path(i)).join('')}</svg>\`;   // the other side's way into this den, in its colour
        if (mode === 'roots' || arrives) s += \`<svg class="mtrails \${side}">\${idx(mine).map(i => path(i)).join('')}</svg>\`; } }`],
  ],
};
export function patchedWith(table, file, src) {
  for (const [from, to] of table[file] || []) { const n = src.split(from).length - 1; if (n !== 1) throw new Error(`${file}: a patch matches ${n} times: ${from.slice(0, 70)}`); src = src.replace(from, () => to); }
  return src;
}
export function patched(file, src) {
  for (const [from, to] of PATCHES[file] || []) {
    const n = src.split(from).length - 1;
    if (n !== 1) throw new Error(`${file}: a patch matches ${n} times: ${from.slice(0, 70)}`);
    src = src.replace(from, () => to);
  }
  // the card kit (rig/cardkit.mjs), wrapped so its names stay its own, and the two functions the patches above call
  if (file === 'mana.js') src += `\nconst QKIT = (() => { ${readFileSync(HERE + 'cardkit.mjs', 'utf8').replace(/^export /gm, '')}\n return { cardHTML, pieceHTML, fitNames }; })();
window.QFIT = QKIT.fitNames;
const QENV = { base: '/static/', figs: FIGS };
function sqCard(c, o) { return QKIT.cardHTML(window.SQ.layout, c, o, QENV); }
function sqPiece(id, owner) { return QKIT.pieceHTML(id, owner, QENV); }\n`;
  return src;
}
