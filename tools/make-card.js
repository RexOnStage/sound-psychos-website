// Business card, 85x55 mm + 3 mm bleed (1 unit = 0.1 mm), all text as Audiowide outlines.
// usage: npm i opentype.js@1.3.4 && node tools/make-card.js <Audiowide-Regular.ttf> <outDir>
// Front: record sleeve – the vinyl slides out to the right. Back: contact details.
// One front/back pair per website theme: card-<theme>-front.svg / card-<theme>-back.svg
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');
const font = opentype.loadSync(process.argv[2]);
const out = process.argv[3];

// ---- edit contact details here ----
const NAME = 'Vorname Nachname';
const ROLE = 'A&R · Booking';
const LINES = [['E', 'hallo@deine-domain.de'], ['T', '+49 000 0000000'], ['W', 'www.deine-domain.de'], ['@', '@deinhandle']];
// -----------------------------------

const W = 910, H = 610, B = 30; // bleed 3 mm, trim box B..W-B
const R = '#e5352b', K = '#0b0b0b';
const f = n => +n.toFixed(2);
const adv = (ch, size) => font.charToGlyph(ch).advanceWidth / font.unitsPerEm * size;
const width = (s, size, tr = 0) => [...s].reduce((w, ch) => w + adv(ch, size) + tr, -tr);
// text as one path; align: 'l' | 'c' | 'r'
function text(s, x, y, size, tr = 0, align = 'l') {
  let a = align === 'l' ? x : align === 'c' ? x - width(s, size, tr) / 2 : x - width(s, size, tr);
  let d = '';
  for (const ch of s) { d += font.charToGlyph(ch).getPath(a, y, size).toPathData(2); a += adv(ch, size) + tr; }
  return d;
}

let seed = 5; // reset per card so every theme gets the same splatter
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function splat(x0, y0, w, h, n, r0, colA, colB, colC) {
  let a = '', b = '', c = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * w, y = y0 + rnd() * h, r = r0 * (.4 + rnd() * .6);
    let g = '';
    for (let j = 0; j < 7; j++) { const t = rnd() * 6.283; g += `<circle cx="${f(x + Math.cos(t) * r * .7)}" cy="${f(y + Math.sin(t) * r * .7)}" r="${f(r * (.3 + rnd() * .35))}"/>`; }
    a += g; (rnd() < .35 ? c += g : b += g);
  }
  const o = f(r0 * .14);
  return `<g fill="${colA}" transform="translate(${o} ${o})">${a}</g><g fill="${colB}">${b}</g><g fill="${colC}">${c}</g>`;
}
function vinyl(cx, cy, r, t) {
  let p = '';
  const r0 = r * .42, turns = 26;
  for (let a = 0; a <= turns * 2 * Math.PI; a += .05) {
    const rr = r0 + a * ((r * .96 - r0) / (turns * 2 * Math.PI));
    p += `${p ? 'L' : 'M'}${f(cx + Math.cos(a) * rr)} ${f(cy + Math.sin(a) * rr)}`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${t.disc}"/>
<path d="${p}" fill="none" stroke="${t.groove}" stroke-width="1.2"/>
<path d="M${f(cx - r * .62)} ${f(cy - r * .62)} A${r * .88} ${r * .88} 0 0 1 ${f(cx)} ${f(cy - r * .88)}" fill="none" stroke="#fff" stroke-width="5" opacity=".2" stroke-linecap="round"/>
<circle cx="${cx}" cy="${cy}" r="${f(r * .38)}" fill="${t.label}"/>
<circle cx="${cx}" cy="${cy}" r="${f(r * .34)}" fill="none" stroke="${t.labelLine}" stroke-width="1.5"/>
<path fill="${t.labelText}" d="${text('SP', cx, cy + r * .1, r * .28, 1, 'c')}"/>
<path fill="${t.labelText}" d="${text("CAUSE WE SOUND PSYCHO", cx, cy + r * .22, r * .035, 2, 'c')}" opacity=".85"/>`;
}
// logo word: offset shadow, outline, fill
const logo = (d, t, o = 7, sw = 10) => `<path d="${d}" fill="${t.shadow}" stroke="${t.shadow}" stroke-width="${sw}" stroke-linejoin="round" transform="translate(${o} ${o})"/><path d="${d}" fill="${t.logo}" stroke="${t.outline}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke fill"/>`;

const svg = (body, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="91mm" height="61mm">
<title>${title} – 85×55 mm, 3 mm Beschnitt</title>
${body}
</svg>
`;

const L = 80; // left safe edge (trim 3 mm + 5 mm)
const s1 = 92, k = Math.min(1, 470 / width("PSYCHO'S", s1, 3)), ruleW = f(width("PSYCHO'S", s1, 3) * k);
const nameK = f(Math.min(1, 560 / width(NAME, 46, 1)));

// front used for all themes: logo on two lines inside the sleeve
function front(t) {
  seed = 5;
  return svg(`
<rect width="${W}" height="${H}" fill="${t.bg}"/>
${vinyl(800, 300, 250, t)}
<rect width="585" height="${H}" fill="${t.bg}"/>
<rect x="585" width="5" height="${H}" fill="${t.edge}"/>
<path d="M575 0 V${H}" stroke="#000" stroke-width="12" opacity="${t.edgeShade}"/>
<clipPath id="sl"><rect width="585" height="${H}"/></clipPath><g clip-path="url(#sl)">${splat(-20, 505, 620, 120, 120, 30, ...t.splat)}</g>
<g transform="translate(${L} 0) scale(${f(k)}) translate(${-L} 0)">
${logo(text('SOUND-', L, 230, s1, 3), t)}
${logo(text("PSYCHO'S", L, 335, s1, 3), t)}
</g>
<rect x="${L}" y="366" width="${ruleW}" height="9" fill="${t.logo}" stroke="${t.outline}" stroke-width="2"/>
<rect x="${L + 4}" y="370" width="${ruleW}" height="9" fill="${t.shadow}" opacity=".9"/>
<path fill="${t.sub}" d="${text('CAUSE WE SOUND PSYCHO', L, 430, 22, 5.2)}"/>
<path fill="${t.kicker}" d="${text('HIPHOP LABEL', L, 120, 20, 6)}"/>`, `Sound-Psycho's Visitenkarte Vorderseite (${t.name})`);
}

// draft (only written for the light theme): logo on one line, splatter across the full width, MUSIC LABEL
const LOGO = "SOUND-PSYCHO'S";
const k2 = Math.min(1, 760 / width(LOGO, s1, 3)), ruleW2 = f(width(LOGO, s1, 3) * k2);
function frontDraft(t) {
  seed = 5;
  return svg(`
<rect width="${W}" height="${H}" fill="${t.bg}"/>
${vinyl(790, 330, 235, t)}
<rect width="585" height="${H}" fill="${t.bg}"/>
<rect x="585" width="5" height="${H}" fill="${t.edge}"/>
<path d="M575 0 V${H}" stroke="#000" stroke-width="12" opacity="${t.edgeShade}"/>
${splat(-30, 500, 970, 130, 190, 30, ...t.splat)}
<g transform="translate(${L} 250) scale(${f(k2)}) translate(${-L} -250)">
${logo(text(LOGO, L, 250, s1, 3), t)}
</g>
<rect x="${L}" y="272" width="${ruleW2}" height="9" fill="${t.logo}" stroke="${t.outline}" stroke-width="2"/>
<rect x="${L + 4}" y="276" width="${ruleW2}" height="9" fill="${t.shadow}" opacity=".9"/>
<path fill="${t.sub}" d="${text('CAUSE WE SOUND PSYCHO', L, 332, 22, 5.2)}"/>
<path fill="${t.kicker}" d="${text('MUSIC LABEL', L, 180, 20, 6)}"/>`, `Sound-Psycho's Visitenkarte Vorderseite Entwurf (${t.name})`);
}

function back(t) {
  seed = 99;
  const icon = fs.readFileSync(path.join(out, t.icon), 'utf8')
    .replace(/<svg[^>]*>/, `<svg x="690" y="70" width="160" height="160" viewBox="0 0 512 512">`).replace(/<title>.*?<\/title>/, '');
  let rows = '';
  LINES.forEach(([c, v], i) => {
    const y = 372 + i * 52;
    rows += `<circle cx="${L + 16}" cy="${y - 10}" r="17" fill="${t.dot}"/><path fill="${t.dotText}" d="${text(c, L + 16, y - 2, 20, 0, 'c')}"/><path fill="${t.text}" d="${text(v, L + 48, y, 24, 1)}"/>`;
  });
  return svg(`
<rect width="${W}" height="${H}" fill="${t.bBg}"/>
${splat(690, -20, 250, 230, 34, 22, ...t.bSplat)}
<circle cx="770" cy="150" r="96" fill="${t.bBg}"/>
${icon}
<g transform="translate(${L} 0) scale(${nameK} 1) translate(${-L} 0)"><path fill="${t.nameC}" d="${text(NAME, L, 150, 46, 1)}"/></g>
<path fill="${t.role}" d="${text(ROLE, L, 200, 24, 3)}"/>
<rect x="${L}" y="240" width="220" height="7" fill="${t.bar}"/>
<path fill="${t.text}" d="${text("SOUND-PSYCHO'S", L, 296, 22, 4)}"/>
${rows}`, `Sound-Psycho's Visitenkarte Rückseite (${t.name})`);
}

// same keys and look as the website skins
const base = { disc: '#151515', groove: '#4a4a4a', label: R, labelLine: K, labelText: '#fff', logo: '#fff', outline: '#000', shadow: R, edgeShade: .5 };
const themes = {
  dark:     { ...base, name: 'Dunkel', bg: K, edge: R, sub: '#a9a9a9', kicker: R, splat: [R, '#000', '#262626'],
              bBg: R, nameC: K, role: '#fff', text: K, bar: K, dot: K, dotText: '#fff', bSplat: ['#fff', K, '#2a2a2a'], icon: 'icon-mono-black.svg' },
  light:    { ...base, name: 'Hell', bg: '#f4f1ea', edge: R, sub: '#5a5650', kicker: R, splat: [R, K, '#3a3a3a'], edgeShade: .15,
              bBg: '#ebe5d8', nameC: K, role: R, text: K, bar: R, dot: R, dotText: '#fff', bSplat: [R, K, '#3a3a3a'], icon: 'icon-light.svg' },
  red:      { ...base, name: 'Rot', bg: R, edge: K, sub: '#ffe0db', kicker: K, shadow: K, splat: ['#fff', K, '#2a2a2a'], label: '#fff', labelLine: R, labelText: K, edgeShade: .3,
              bBg: K, nameC: '#fff', role: R, text: '#fff', bar: R, dot: R, dotText: '#fff', bSplat: [R, '#000', '#262626'], icon: 'icon-red.svg' },
  graphite: { ...base, name: 'Graphit', bg: '#333', edge: K, sub: '#bdbdbd', kicker: '#fff', shadow: K, splat: ['#6a6a6a', K, '#1c1c1c'], disc: K, groove: '#777', label: '#fff', labelLine: K, labelText: K,
              bBg: '#2b2b2b', nameC: '#fff', role: '#bdbdbd', text: '#f2f2f2', bar: '#bdbdbd', dot: K, dotText: '#fff', bSplat: ['#6a6a6a', K, '#1c1c1c'], icon: 'icon-graphite.svg' },
  mono:     { ...base, name: 'Schwarz-Weiß', bg: '#fff', edge: K, sub: '#555', kicker: K, shadow: K, splat: ['#bdbdbd', K, '#444'], disc: K, groove: '#888', label: '#fff', labelLine: K, labelText: K, edgeShade: .12,
              bBg: '#fff', nameC: K, role: '#555', text: K, bar: K, dot: K, dotText: '#fff', bSplat: ['#bdbdbd', K, '#444'], icon: 'icon-mono-black.svg' }
};
for (const [key, t] of Object.entries(themes)) {
  fs.writeFileSync(path.join(out, `card-${key}-front.svg`), front(t));
  fs.writeFileSync(path.join(out, `card-${key}-back.svg`), back(t));
}
fs.writeFileSync(path.join(out, 'card-light-front-entwurf.svg'), frontDraft(themes.light));
// draft 2: header band with one-line logo, record and red edge below the rule
// header band: MUSIC LABEL + one-line logo + rule; below it the sleeve, the record slides out under the rule,
// the red sleeve edge starts under the rule; splatter runs across the full width
function frontDraft2(t) {
  seed = 5;
  const top = 250; // sleeve area starts here
  return svg(`
<rect width="${W}" height="${H}" fill="${t.bg}"/>
<clipPath id="below"><rect y="${top}" width="${W}" height="${H - top}"/></clipPath>
<g clip-path="url(#below)">${vinyl(790, 440, 200, t)}</g>
<rect y="${top}" width="585" height="${H - top}" fill="${t.bg}"/>
<rect x="585" y="${top}" width="5" height="${H - top}" fill="${t.edge}"/>
<path d="M575 ${top} V${H}" stroke="#000" stroke-width="12" opacity="${t.edgeShade}"/>
${splat(-30, 520, 970, 120, 190, 30, ...t.splat)}
<path fill="${t.kicker}" d="${text('MUSIC LABEL', L, 120, 20, 6)}"/>
<g transform="translate(${L} 205) scale(${f(k2)}) translate(${-L} -205)">
${logo(text(LOGO, L, 205, s1, 3), t)}
</g>
<rect x="${L}" y="226" width="${ruleW2}" height="9" fill="${t.logo}" stroke="${t.outline}" stroke-width="2"/>
<rect x="${L + 4}" y="230" width="${ruleW2}" height="9" fill="${t.shadow}" opacity=".9"/>
<path fill="${t.sub}" d="${text('CAUSE WE SOUND PSYCHO', L, 320, 22, 5.2)}"/>`, `Sound-Psycho's Visitenkarte Vorderseite Entwurf 2 (${t.name})`);
}
fs.writeFileSync(path.join(out, 'card-light-front-entwurf-2.svg'), frontDraft2(themes.light));
// version 2 of the light front (saved from the working copy), with and without splatter
// changes so far: MUSIC LABEL instead of HIPHOP LABEL, logo on one line inside the sleeve
const k3 = Math.min(1, 450 / width(LOGO, s1, 3)), ruleW3 = f(width(LOGO, s1, 3) * k3);
// tagline tracked so it ends exactly where logo and rule end; block centred between top trim and splatter
const TAG = 'CAUSE WE SOUND PSYCHO', tagTr = (ruleW3 - width(TAG, 22)) / (TAG.length - 1);
// noSplat: drop the splatter and centre the text block on the full card height
function frontWork(t, noSplat = false) {
  seed = 5;
  const dy = noSplat ? 38 : 0;
  return svg(`
<rect width="${W}" height="${H}" fill="${t.bg}"/>
${vinyl(800, 300, 250, t)}
<rect width="585" height="${H}" fill="${t.bg}"/>
<rect x="585" width="5" height="${H}" fill="${t.edge}"/>
<linearGradient id="sh"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><rect x="590" width="34" height="${H}" fill="url(#sh)"/>
${noSplat ? '' : `<clipPath id="sl"><rect width="585" height="${H}"/></clipPath><g clip-path="url(#sl)">${splat(-20, 505, 620, 120, 120, 30, ...t.splat)}</g>`}
<path fill="${t.kicker}" d="${text('MUSIC LABEL', L, 213 + dy, 20, 6)}"/>
<g transform="translate(${L} ${267 + dy}) scale(${f(k3)}) translate(${-L} ${-267 - dy})">
${logo(text(LOGO, L, 267 + dy, s1, 3), t)}
</g>
<rect x="${L}" y="${283 + dy}" width="${ruleW3}" height="7" fill="${t.logo}" stroke="${t.outline}" stroke-width="2"/>
<rect x="${L + 3}" y="${286 + dy}" width="${ruleW3}" height="7" fill="${t.shadow}" opacity=".9"/>
<path fill="${t.sub}" d="${text(TAG, L, 335 + dy, 22, tagTr)}"/>`, `Sound-Psycho's Visitenkarte Vorderseite Version 2${noSplat ? ' ohne Kleckse' : ''} (${t.name})`);
}
fs.writeFileSync(path.join(out, 'card-light-front-v2.svg'), frontWork(themes.light));
fs.writeFileSync(path.join(out, 'card-light-front-v2-ohne-kleckse.svg'), frontWork(themes.light, true));
console.log('ok', Object.keys(themes).join(', '));
