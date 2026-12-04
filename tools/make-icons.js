// Vinyl badge v3: all text converted to Audiowide outlines, refined details, colour variants.
// usage: npm i opentype.js@1.3.4 && node tools/make-icons.js <Audiowide-Regular.ttf> <outDir>
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');
const font = opentype.loadSync(process.argv[2]);
const f = n => +n.toFixed(2);
const C = 256;

// width of a string at size with extra tracking
const width = (s, size, track) => [...s].reduce((w, ch) => w + font.charToGlyph(ch).advanceWidth / font.unitsPerEm * size + track, -track);
const glyph = (ch, size) => {
  const g = font.charToGlyph(ch), adv = g.advanceWidth / font.unitsPerEm * size;
  return { d: g.getPath(-adv / 2, 0, size).toPathData(2), adv };
};

// text centred on the top of a circle, baseline radius r, letters outward
function arcTop(s, r, size, track, fill) {
  let a = -width(s, size, track) / 2, out = '';
  for (const ch of s) {
    const { d, adv } = glyph(ch, size), mid = (a + adv / 2) / r;
    if (ch !== ' ') out += `<path transform="translate(${f(C + r * Math.sin(mid))} ${f(C - r * Math.cos(mid))}) rotate(${f(mid * 180 / Math.PI)})" d="${d}"/>`;
    a += adv + track;
  }
  return `<g fill="${fill}">${out}</g>`;
}
// text centred on the bottom, reading left to right, letters pointing inward (upright)
function arcBottom(s, r, size, track, fill) {
  let a = -width(s, size, track) / 2, out = '';
  for (const ch of s) {
    const { d, adv } = glyph(ch, size), mid = (a + adv / 2) / r;
    if (ch !== ' ') out += `<path transform="translate(${f(C + r * Math.sin(mid))} ${f(C + r * Math.cos(mid))}) rotate(${f(-mid * 180 / Math.PI)})" d="${d}"/>`;
    a += adv + track;
  }
  return `<g fill="${fill}">${out}</g>`;
}
// straight centred text
function line(s, x, y, size, track, fill) {
  const w = width(s, size, track);
  let a = x - w / 2, out = '';
  for (const ch of s) {
    const g = font.charToGlyph(ch), adv = g.advanceWidth / font.unitsPerEm * size;
    out += g.getPath(a, y, size).toPathData(2);
    a += adv + track;
  }
  return `<path fill="${fill}" d="${out}"/>`;
}

// spiral grooves (the "psycho" twist), r 74..166
let sp = '';
for (let t = 0; t <= 22 * 2 * Math.PI; t += .06) {
  const r = 74 + t * (92 / (22 * 2 * Math.PI));
  sp += `${sp ? 'L' : 'M'}${f(C + Math.cos(t) * r)} ${f(C + Math.sin(t) * r)}`;
}

function badge(p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<title>Sound-Psycho's</title>
${p.bg ? `<circle cx="256" cy="256" r="252" fill="${p.bg}"/>` : ''}
<circle cx="256" cy="256" r="${p.bg ? 238 : 248}" fill="none" stroke="${p.ring}" stroke-width="${p.bg ? 5 : 8}"/>
<circle cx="256" cy="256" r="182" fill="none" stroke="${p.ring}" stroke-width="3"/>
${arcTop("SOUND-PSYCHO'S", 199, 33, 2.4, p.text)}
${arcBottom('CAUSE WE SOUND PSYCHO', 222, 15, 4.2, p.sub)}
<circle cx="36" cy="256" r="5" fill="${p.ring}"/><circle cx="476" cy="256" r="5" fill="${p.ring}"/>
<circle cx="256" cy="256" r="174" fill="${p.disc}"/>
<path d="${sp}" fill="none" stroke="${p.groove}" stroke-width="1.3" opacity="${p.grooveOp}"/>
<circle cx="256" cy="256" r="170" fill="none" stroke="${p.groove}" stroke-width="1.5" opacity="${p.grooveOp}"/>
<path d="M148 146 A152 152 0 0 1 232 106" fill="none" stroke="${p.sheen}" stroke-width="5" opacity=".22" stroke-linecap="round"/>
<path d="M364 366 A152 152 0 0 1 280 406" fill="none" stroke="${p.sheen}" stroke-width="5" opacity=".12" stroke-linecap="round"/>
<circle cx="256" cy="256" r="68" fill="${p.label}"/>
<circle cx="256" cy="256" r="60" fill="none" stroke="${p.labelLine}" stroke-width="1.5"/>
${line('SP', 256, 274, 50, 1, p.labelText)}
<g stroke-linecap="round" stroke-linejoin="round">
  <path d="M378 168 L368 152" stroke="${p.armOutline}" stroke-width="14"/>
  <path d="M378 168 L384 268 L358 316" fill="none" stroke="${p.armOutline}" stroke-width="11"/>
  <path d="M378 168 L368 152" stroke="${p.arm}" stroke-width="8"/>
  <path d="M378 168 L384 268 L358 316" fill="none" stroke="${p.arm}" stroke-width="5"/>
  <circle cx="378" cy="168" r="17" fill="${p.pivot}" stroke="${p.arm}" stroke-width="3"/>
  <circle cx="378" cy="168" r="5" fill="${p.ring}"/>
  <rect x="345" y="309" width="24" height="15" rx="3" transform="rotate(-60 357 316)" fill="${p.arm}" stroke="${p.armOutline}" stroke-width="2"/>
</g>
</svg>
`;
}

const R = '#e5352b';
const variants = {
  'icon':            { bg: '#0b0b0b', ring: R, text: '#fff', sub: '#a9a9a9', disc: '#151515', groove: '#4a4a4a', grooveOp: 1, sheen: '#fff', label: R, labelLine: '#0b0b0b', labelText: '#fff', arm: '#fff', armOutline: '#151515', pivot: '#2a2a2a' },
  'icon-light':      { bg: '#f4f1ea', ring: R, text: '#0b0b0b', sub: '#555', disc: '#0b0b0b', groove: '#3a3a3a', grooveOp: 1, sheen: '#fff', label: R, labelLine: '#0b0b0b', labelText: '#fff', arm: '#f4f1ea', armOutline: '#0b0b0b', pivot: '#2a2a2a' },
  'icon-red':        { bg: R, ring: '#0b0b0b', text: '#fff', sub: '#0b0b0b', disc: '#0b0b0b', groove: '#3a3a3a', grooveOp: 1, sheen: '#fff', label: '#fff', labelLine: R, labelText: '#0b0b0b', arm: '#fff', armOutline: '#0b0b0b', pivot: '#0b0b0b' },
  'icon-mono-black': { bg: null, ring: '#000', text: '#000', sub: '#000', disc: '#000', groove: '#fff', grooveOp: .55, sheen: '#fff', label: '#fff', labelLine: '#000', labelText: '#000', arm: '#fff', armOutline: '#000', pivot: '#000' },
  'icon-graphite':   { bg: '#333', ring: '#000', text: '#000', sub: '#000', disc: '#000', groove: '#fff', grooveOp: .55, sheen: '#fff', label: '#fff', labelLine: '#000', labelText: '#000', arm: '#fff', armOutline: '#000', pivot: '#000' },
  'icon-mono-white': { bg: null, ring: '#fff', text: '#fff', sub: '#fff', disc: '#fff', groove: '#000', grooveOp: .55, sheen: '#000', label: '#000', labelLine: '#fff', labelText: '#fff', arm: '#000', armOutline: '#fff', pivot: '#fff' }
};
for (const [n, p] of Object.entries(variants)) fs.writeFileSync(path.join(process.argv[3], n + '.svg'), badge(p));
console.log(Object.keys(variants).join(', '));
