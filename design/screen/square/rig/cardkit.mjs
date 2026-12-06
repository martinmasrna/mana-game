// The card layouts of round 2 (design/screen/square/card/layouts): one card drawn seven ways, each on the order a known
// game's players already read. Used three ways from this one file: the rig appends it to the game's mana.js (in-game
// pictures), the sheet page inlines it (cards at reading and collection size), and node imports it for the stylesheet.
// Mockup only: every surface is one of the game's existing materials or a flat stand-in; nothing here ships.
// Every length on a card is in --mw, the card's width. `env`: { base: where the game's static files are, figs: the
// figures' sizes (static/hex/figs.js) }.

const M = n => `calc(var(--mw) * ${n})`;
const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const KW = /\b(Roar|Flight|Armor|Stealth|Spikes|Poison|Hungry|Scout|Fall|Death)\b( \d+)?[:.]?/g;
const rules = t => esc(t || '').replace(KW, '<b>$&</b>');
const hexPts = (w, h) => `${w / 2},0 ${w},${h / 4} ${w},${3 * h / 4} ${w / 2},${h} 0,${3 * h / 4} 0,${h / 4}`;
const hueOf = id => { let h = 7; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 997; return [205, 28, 150, 275, 350, 95, 232, 48][h % 8]; };

// each layout: its height in widths, and how the hand holds it on the 800 px stage (card width, gap, where the cards rest,
// how wide a hovered card grows, extra room under a hovered card for a text plate)
export const LAYOUTS = {
  medallion: { ar: 1.42, hand: { cw: 104, gap: 16, top: 700, wide: 200 }, like: 'Hearthstone', what: 'An oval portrait in a stone card: cost and strength on its shoulders, the name on a ribbon across its foot, the text under it.' },
  fullart: { ar: 1.38, hand: { cw: 98, gap: 8, top: 672, wide: 196, below: .5 }, like: 'Marvel Snap', what: 'The whole card is the picture: cost and strength in its top corners, the name on its foot. No text on the face; reading it brings the text out on a plate.' },
  header: { ar: 1.46, hand: { cw: 106, gap: 16, top: 712, wide: 200 }, like: 'Slay the Spire, Magic', what: 'One bar across the top reads cost, name, strength; the picture under it, the text under that. At rest the hand shows the bars.' },
  split: { ar: 1.46, hand: { cw: 104, gap: 14, top: 700, wide: 200 }, like: 'Legends of Runeterra', what: 'The picture runs to the card\'s edges on top; the name sits on the seam and the text on parchment below.' },
  opening: { ar: 1.38, hand: { cw: 98, gap: 8, top: 672, wide: 196 }, like: 'Marvel Snap at rest, Runeterra when read', what: 'All picture at rest, as fullart. Read (hovered here, or held on a phone), it opens: the parchment rises inside the card, the name moves up onto the seam and the creature steps back to make room. A card with no text never opens.' },
};
export const NAMES = Object.keys(LAYOUTS);

export function cardHTML(layout, c, { str = c.str, cost = null, owner = 'A', w = 100, cls = '', attrs = '' } = {}, env) {
  const B = env.base;
  if (c.id === '__back') return `<div class="mcard qc qback q-${layout} ${owner}" style="--mw:${w}px" ${attrs}><div class="qface"><i class="qmark"></i></div></div>`;
  const fig = env.figs[c.id], n = str == null ? null : Math.max(0, Math.min(20, Math.round(str)));
  const figImg = k => fig ? `<img class="qfig${k}" src="${B}hex/fig/${c.id}.webp" alt="" draggable="false" style="--a:${(fig[0] / fig[1]).toFixed(4)}">` : '';
  const gem = cost == null ? '' : `<div class="qcost"><svg viewBox="0 0 100 115.56"><polygon points="${hexPts(100, 115.56)}"/><image href="${B}hex/num/${Math.max(0, Math.min(20, cost))}.svg" x="-9.7" y="22" width="119.4" height="71.6"/></svg></div>`;
  const text = c.text ? `<p>${rules(c.text)}</p>` : '';
  return `<div class="mcard qc q-${layout} ${owner} ${c.rarity || ''}${c.text ? '' : ' notext'}${cls ? ' ' + cls : ''}" style="--mw:${w}px;--hue:${hueOf(c.id)}" ${attrs}><div class="qface">`
    + `<div class="qwin"><i class="qbg"></i>${figImg('')}</div>${figImg(' out')}`
    + `<div class="qname"><b>${esc(c.name)}</b></div><div class="qtext">${text}</div>`
    + (c.rarity === 'legendary' ? `<img class="qgem" src="${B}hex/gem.webp" alt="" draggable="false">` : '') + '</div>'
    + (n != null ? `<div class="qstr"><img src="${B}hex/num/${n}.svg" alt="${n}" draggable="false"></div>` : '') + gem
    + `<div class="qplate"><b>${esc(c.name)}</b>${text}</div></div>`;
}
// A leader beside the board: its creature on one of the board's tiles.
export const pieceHTML = (id, owner, env) => { const fig = env.figs[id];
  return `<i class="sqbase ${owner}"></i>` + (fig ? `<img class="qstand" src="${env.base}hex/fig/${id}.webp" alt="" draggable="false" style="aspect-ratio:${fig[0]}/${fig[1]}">` : ''); };

// A long name sets smaller until it fits its plate (run after the cards are in the page).
export function fitNames(root) {
  for (const b of root.querySelectorAll('.qc .qname b')) {
    b.style.fontSize = '';
    const box = b.parentElement, cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), w = b.offsetWidth;
    if (room > 0 && w > room) { const mw = parseFloat(b.closest('.qc').style.getPropertyValue('--mw')); b.style.fontSize = `calc(var(--mw) * ${(parseFloat(getComputedStyle(b).fontSize) / mw * room / w * .97).toFixed(4)})`; }
  }
}

// ---- the stylesheet: what every layout shares, then each layout's own arrangement ----
const P = '.qc';   // every rule is scoped to the round's card
const stone = B => `linear-gradient(165deg, rgba(255,245,230,.12), rgba(0,0,0,.2)), #3a3632 url(${B}kit2/coll_slab.webp) center / ${M(2.4)} auto`;
const plate = 'linear-gradient(180deg, #5d5750, #3f3a35)', parch = 'linear-gradient(170deg, #ece6d8, #d6cfbe)';
const edge = `0 0 0 ${M(.014)} #14110e`, lift = `0 ${M(.03)} ${M(.06)} rgba(0,0,0,.55)`;

const shared = B => `
${P} { position: relative; width: var(--mw); height: calc(var(--mw) * var(--ar)); font-family: 'Fira Sans Condensed', sans-serif; color: #f1ede4;
  --fx: .5; --fb: calc(var(--ot) + var(--oh)); --cut: 58%; --wr: 0; }
${P} .qface { position: absolute; inset: 0; border-radius: ${M(.07)}; background: ${stone(B)}; box-shadow: inset ${edge}, inset 0 ${M(.034)} 0 ${M(-.014)} rgba(255,245,230,.28), ${lift}; }
/* the picture: a window, a backdrop that stands in for each card's own painting, the creature in it and, its upper part again, over the frame */
${P} .qwin { position: absolute; left: calc(var(--mw) * var(--ol)); top: calc(var(--mw) * var(--ot)); width: calc(var(--mw) * var(--ow)); height: calc(var(--mw) * var(--oh)); overflow: hidden; border-radius: var(--wr); }
${P} .qbg { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 34%, hsl(var(--hue) 30% 50%) 0, hsl(var(--hue) 32% 29%) 58%, hsl(var(--hue) 36% 15%) 100%); }
${P} .qfig { position: absolute; max-width: none; height: calc(var(--mw) * var(--fh)); width: calc(var(--mw) * var(--fh) * var(--a)); filter: drop-shadow(0 ${M(.012)} ${M(.018)} rgba(0,0,0,.5)); pointer-events: none; }
${P} .qwin .qfig { left: calc(var(--mw) * (var(--fx) - var(--ol) - var(--fh) * var(--a) / 2)); top: calc(var(--mw) * (var(--fb) - var(--fh) - var(--ot))); }
${P} .qfig.out { left: calc(var(--mw) * (var(--fx) - var(--fh) * var(--a) / 2)); top: calc(var(--mw) * (var(--fb) - var(--fh))); clip-path: inset(0 0 var(--cut) 0); }
${P} .qname { position: absolute; display: grid; place-items: center; background: ${plate}; box-shadow: ${edge}, inset 0 1px 0 rgba(255,245,230,.22); border-radius: ${M(.02)}; }
${P} .qname b { font-family: 'Barlow Condensed', sans-serif; font-weight: 600; font-size: ${M(.115)}; line-height: 1; letter-spacing: .01em; white-space: nowrap; color: #f1ede4; text-shadow: 0 1px 0 #000; }
${P} .qtext { position: absolute; box-sizing: border-box; padding: 0 ${M(.05)}; display: flex; align-items: center; justify-content: center; text-align: center; background: ${parch}; box-shadow: inset 1px 2px 5px rgba(0,0,0,.35), ${edge}; border-radius: ${M(.02)}; }
${P} .qtext p, ${P} .qplate p { margin: 0; font-weight: 500; font-size: ${M(.08)}; line-height: 1.2; color: #1d2126; }
${P} .qtext p b, ${P} .qplate p b { font-weight: 700; color: #0d0f12; }
${P}.notext .qtext { background: rgba(0,0,0,.2); box-shadow: inset 0 ${M(.012)} ${M(.03)} rgba(0,0,0,.5); }   /* a card with no text: a quiet recess, not a blank sheet */
/* the numbers: cost in the gold hexagon, strength in Martin's numeral on dark stone */
${P} .qcost { position: absolute; z-index: 5; pointer-events: none; filter: drop-shadow(0 ${M(.02)} ${M(.02)} rgba(0,0,0,.45)); }
${P} .qcost svg { width: 100%; height: 100%; display: block; overflow: visible; }
${P} .qcost polygon { fill: #f2c94c; stroke: #2a2006; stroke-width: 5; stroke-linejoin: round; }
${P} .qcost image { filter: brightness(0) opacity(.88); }
${P} .qstr { position: absolute; z-index: 5; display: grid; place-items: center; border-radius: 50%; aspect-ratio: 1; pointer-events: none;
  background: radial-gradient(circle at 36% 30%, #5f5850, #2b2723 72%); box-shadow: ${edge}, inset 0 ${M(.014)} 0 rgba(255,245,230,.25), 0 ${M(.02)} ${M(.03)} rgba(0,0,0,.5); }
${P} .qstr img { width: 108%; max-width: none; display: block; }
${P} .qgem { display: none; }   /* a legendary is its gold frame; the gem on the hex token's tip has no tip to sit on here */
/* the text plate of a card whose face carries none: out under the card when it is read (.qread, a hovered hand card, a hovered piece's card) */
${P} .qplate { display: none; position: absolute; left: ${M(-.04)}; right: ${M(-.04)}; top: calc(100% + ${M(.035)}); box-sizing: border-box; padding: ${M(.07)} ${M(.07)} ${M(.08)}; text-align: center; background: ${parch}; box-shadow: ${edge}, ${lift}; border-radius: ${M(.03)}; }
${P} .qplate > b { display: block; font: 600 ${M(.115)}/1.1 'Barlow Condensed', sans-serif; color: #1d2126; margin-bottom: ${M(.03)}; }
/* a card's back */
${P}.qback .qface { background: linear-gradient(rgba(10,14,22,.42), rgba(10,14,22,.42)), url(${B}sq/wood_a.webp) center / 320% auto; }
${P}.qback.B .qface { background: linear-gradient(rgba(22,10,8,.42), rgba(22,10,8,.42)), url(${B}sq/wood_b.webp) center / 320% auto; }
${P}.qback .qmark { position: absolute; inset: 9%; border-radius: ${M(.04)}; box-shadow: 0 0 0 ${M(.02)} rgba(240,232,218,.28); }
`;
const showPlate = l => `.qread .q-${l} .qplate, .hc:hover .q-${l} .qplate, .mhover .q-${l} .qplate { display: block; }`;
const vars = (l, v) => `.q-${l} { ${Object.entries(v).map(([k, x]) => `--${k}: ${x}`).join('; ')}; }`;
const ring = (colour = '#9a8f7e') => `0 0 0 ${M(.012)} #14110e, 0 0 0 ${M(.042)} ${colour}, 0 0 0 ${M(.054)} #14110e`;

const own = {
  medallion: l => vars(l, { ar: 1.42, ol: .1, ot: .11, ow: .8, oh: .68, fh: .76, wr: '50%' }) + `
    .q-${l} .qwin { box-shadow: ${ring()}; } .q-${l}.legendary .qwin { box-shadow: ${ring('#d9a53a')}; }
    .q-${l} .qcost { left: ${M(-.035)}; top: ${M(-.06)}; width: ${M(.3)}; height: ${M(.3 * 1.1556)}; }
    .q-${l} .qstr { right: ${M(-.03)}; top: ${M(-.04)}; width: ${M(.29)}; }
    .q-${l} .qname { left: ${M(-.02)}; right: ${M(-.02)}; top: ${M(.715)}; height: ${M(.15)}; z-index: 3; }
    .q-${l} .qtext { left: ${M(.07)}; right: ${M(.07)}; top: ${M(.9)}; bottom: ${M(.07)}; }
    .q-${l}.notext { --oh: 1.07; --fh: .98; } .q-${l}.notext .qtext { display: none; } .q-${l}.notext .qname { top: ${M(1.14)}; }`,
  fullart: l => vars(l, { ar: 1.38, ol: .028, ot: .028, ow: .944, oh: 1.324, fh: 1.02, fb: 1.16, cut: '70%', wr: M(.05) }) + `
    .q-${l} .qface { background: #14110e; }
    .q-${l} .qwin::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.28), rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(8,6,4,.88) 96%); box-shadow: inset 0 0 0 ${M(.012)} rgba(255,245,230,.22); border-radius: inherit; }
    .q-${l}.legendary .qface { box-shadow: inset 0 0 0 ${M(.028)} #d9a53a, inset 0 0 0 ${M(.04)} #14110e, ${lift}; }
    .q-${l} .qcost { left: ${M(.045)}; top: ${M(.045)}; width: ${M(.27)}; height: ${M(.27 * 1.1556)}; }
    .q-${l} .qstr { right: ${M(.045)}; top: ${M(.06)}; width: ${M(.27)}; }
    .q-${l} .qname { left: ${M(.06)}; right: ${M(.06)}; bottom: ${M(.07)}; height: ${M(.16)}; background: none; box-shadow: none; }
    .q-${l} .qname b { font-size: ${M(.14)}; text-shadow: 0 ${M(.012)} ${M(.02)} #000, 0 0 ${M(.05)} rgba(0,0,0,.8); }
    .q-${l} .qtext, .q-${l} .qgem, .q-${l} .qplate > b { display: none; }
    ` + showPlate(l) + ` .q-${l}.notext .qplate { display: none !important; }`,
  header: l => vars(l, { ar: 1.46, ol: .07, ot: .265, ow: .86, oh: .6, fh: .7, wr: `${M(.43)} ${M(.43)} ${M(.03)} ${M(.03)} / ${M(.2)} ${M(.2)} ${M(.03)} ${M(.03)}` }) + `
    .q-${l} .qwin { box-shadow: ${ring()}; } .q-${l}.legendary .qwin { box-shadow: ${ring('#d9a53a')}; }
    .q-${l} .qname { left: ${M(.045)}; right: ${M(.045)}; top: ${M(.045)}; height: ${M(.17)}; padding: 0 ${M(.235)}; z-index: 4; }
    .q-${l} .qname b { font-size: ${M(.105)}; }
    .q-${l} .qcost { left: ${M(-.035)}; top: ${M(-.035)}; width: ${M(.29)}; height: ${M(.29 * 1.1556)}; }
    .q-${l} .qstr { right: ${M(-.03)}; top: ${M(-.01)}; width: ${M(.28)}; }
    .q-${l} .qtext { left: ${M(.07)}; right: ${M(.07)}; top: ${M(.915)}; bottom: ${M(.07)}; }
    .q-${l}.notext { --oh: 1.09; --fh: .95; } .q-${l}.notext .qtext { display: none; }`,
  split: l => vars(l, { ar: 1.46, ol: .028, ot: .028, ow: .944, oh: .86, fh: .86, fb: .83, cut: '66%', wr: `${M(.05)} ${M(.05)} 0 0` }) + `
    .q-${l} .qface { background: #14110e; }
    /* the lower half: parchment rising in a shallow curve over the picture's foot */
    .q-${l} .qtext { left: ${M(.028)}; right: ${M(.028)}; top: ${M(.8)}; bottom: ${M(.028)}; padding: ${M(.2)} ${M(.07)} ${M(.03)}; border-radius: 50% 50% ${M(.05)} ${M(.05)} / ${M(.1)} ${M(.1)} ${M(.05)} ${M(.05)}; box-shadow: inset 0 ${M(.02)} ${M(.04)} rgba(0,0,0,.25), 0 0 0 ${M(.012)} #14110e; }
    .q-${l}.notext .qtext { background: ${parch}; box-shadow: inset 0 ${M(.02)} ${M(.04)} rgba(0,0,0,.25), 0 0 0 ${M(.012)} #14110e; }
    .q-${l} .qname { left: ${M(.1)}; right: ${M(.1)}; top: ${M(.775)}; height: ${M(.15)}; z-index: 3; }
    .q-${l}.legendary .qname { box-shadow: ${edge}, 0 0 0 ${M(.03)} #d9a53a, 0 0 0 ${M(.042)} #14110e; }
    .q-${l} .qcost { left: ${M(.045)}; top: ${M(.045)}; width: ${M(.27)}; height: ${M(.27 * 1.1556)}; }
    .q-${l} .qstr { right: ${M(.045)}; top: ${M(.06)}; width: ${M(.27)}; }
    .q-${l}.notext { --oh: 1.2; --fh: 1.02; --fb: 1.17; } .q-${l}.notext .qtext { top: ${M(1.2)}; padding: 0; } .q-${l}.notext .qname { top: ${M(1.19)}; }`,
  opening: l => { const open = sel => ['.qread', '.hc:hover', '.mhover'].map(x => `${x} .q-${l}:not(.notext) ${sel}`).concat(`.q-${l}:not(.notext):hover ${sel}`).join(', ');
    return vars(l, { ar: 1.38, ol: .028, ot: .028, ow: .944, oh: 1.324, fh: 1.02, fb: 1.16, cut: '70%', wr: M(.05) }) + `
    .q-${l} { filter: drop-shadow(0 ${M(.03)} ${M(.04)} rgba(0,0,0,.5)); }
    .q-${l} .qface { background: #14110e; box-shadow: none; clip-path: inset(-40% -20% 0 -20% round 0 0 ${M(.07)} ${M(.07)}); }   /* open above its top edge for the creature's head, closed at its foot: the parchment rises from inside */
    .q-${l} .qwin::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.28), rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(8,6,4,.88) 96%); box-shadow: inset 0 0 0 ${M(.012)} rgba(255,245,230,.22); border-radius: inherit; }
    .q-${l}.legendary .qface { box-shadow: inset 0 0 0 ${M(.028)} #d9a53a, inset 0 0 0 ${M(.04)} #14110e; }
    .q-${l} .qcost { left: ${M(.045)}; top: ${M(.045)}; width: ${M(.27)}; height: ${M(.27 * 1.1556)}; }
    .q-${l} .qstr { right: ${M(.045)}; top: ${M(.06)}; width: ${M(.27)}; }
    /* at rest: the name on the picture's foot, the parchment under the card's foot */
    .q-${l} .qname { left: ${M(.09)}; right: ${M(.09)}; bottom: ${M(.07)}; height: ${M(.15)}; z-index: 3; background: none; box-shadow: none; transition: bottom .2s cubic-bezier(.3,.7,.4,1), box-shadow .2s; }
    .q-${l} .qname::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: ${plate}; opacity: 0; transition: opacity .2s; z-index: -1; }
    .q-${l} .qname b { font-size: ${M(.14)}; text-shadow: 0 ${M(.012)} ${M(.02)} #000, 0 0 ${M(.05)} rgba(0,0,0,.8); transition: font-size .2s; }
    .q-${l} .qtext { left: ${M(.028)}; right: ${M(.028)}; bottom: ${M(.028)}; height: ${M(.6)}; padding: ${M(.2)} ${M(.07)} ${M(.03)}; border-radius: 50% 50% ${M(.05)} ${M(.05)} / ${M(.1)} ${M(.1)} ${M(.05)} ${M(.05)};
      box-shadow: inset 0 ${M(.02)} ${M(.04)} rgba(0,0,0,.25), 0 0 0 ${M(.012)} #14110e; transform: translateY(106%); transition: transform .2s cubic-bezier(.3,.7,.4,1); }
    .q-${l}.notext .qtext { display: none; }
    .q-${l} .qfig { transform-origin: 50% 100%; transition: transform .2s cubic-bezier(.3,.7,.4,1); }
    /* read: it opens */
    ${open('.qtext')} { transform: none; }
    ${open('.qname')} { bottom: ${M(.5)}; box-shadow: ${edge}, inset 0 1px 0 rgba(255,245,230,.22); }
    ${open('.qname::before')} { opacity: 1; }
    ${open('.qname b')} { font-size: ${M(.115)}; }
    ${open('.qfig')} { transform: translateY(${M(-.34)}) scale(.82); }
    @media (prefers-reduced-motion: reduce) { .q-${l} .qname, .q-${l} .qname::before, .q-${l} .qname b, .q-${l} .qtext, .q-${l} .qfig { transition: none; } }`; },
};
export const css = (base, layout) => shared(base) + (layout ? own[layout](layout) : NAMES.map(l => own[l](l)).join('\n'));

// how the hand holds a layout's cards on the stage, and the rest of the match screen in the round's stand-ins (the rig's pictures)
export function matchCSS(base, layout) { const L = LAYOUTS[layout], h = L.hand, hs = h.wide / h.cw, H = h.cw * L.ar;
  return css(base, layout) + `
html[data-sq] { --ar: ${L.ar}; }
html[data-sq] .game.mana .hc { width: ${h.cw}px; height: ${H.toFixed(1)}px; top: ${h.top}px; }
html[data-sq] .game.mana .hc:hover, html[data-sq] .game.mana .hc.shown { transform: translateY(${(784 - (h.below || 0) * h.cw * hs - (h.top + H)).toFixed(0)}px) scale(${hs.toFixed(3)}); }
html[data-sq] .game.mana .hc.sel, html[data-sq] .game.mana .hc.sel:hover { transform: translateY(-22px); }
html[data-sq] .game.mana .opphand .back { top: -38px; width: 46px; height: ${(46 * L.ar).toFixed(0)}px; clip-path: none; border-radius: 5px; background: linear-gradient(rgba(22,10,8,.42), rgba(22,10,8,.42)), url(${base}sq/wood_b.webp) center / 300% auto; box-shadow: inset 0 0 0 1.5px #14110e, 0 2px 4px rgba(0,0,0,.5); }
html[data-sq] .game.mana .opphand .back::after { inset: 5px; clip-path: none; border-radius: 3px; background: none; box-shadow: 0 0 0 1.5px rgba(240,232,218,.28); }
html[data-sq] .game.mana .mlead .sqbase { position: absolute; left: 0; top: 0; width: 100%; height: calc(100% * 311 / 300); background: url(${base}sq/tile_a.webp) 0 0 / 400% 400% no-repeat; }
html[data-sq] .game.mana .mlead .sqbase.B { background-image: url(${base}sq/tile_b.webp); }
html[data-sq] .qstand { position: absolute; left: 50%; bottom: 24%; height: 74%; width: auto; transform: translateX(-50%); filter: drop-shadow(0 2px 2px rgba(0,0,0,.45)); pointer-events: none; }
html[data-sq] .game.mana .mlead .ltok { width: 84px; height: 84px; }
html[data-sq] .game.mana .mlead .ltok.can::after { clip-path: none; inset: -4px; background: none; border-radius: 8px; box-shadow: 0 0 0 4px #f2c94c; }
html[data-sq] .game.mana .mdeck .dkn { font-size: 26px; }
html[data-sq] .game.mana .mlast { display: none; }
html[data-sq] .hc.dim .qc { filter: brightness(.45) saturate(.5); }
`; }
