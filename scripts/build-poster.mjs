import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = 'https://szae444.github.io/namamasko-po/';

const INK = '#1a1916';
const PAPER = '#f5f0e1';
const OFFWHITE = '#fbf8f1';
const SOFT = '#4a473f';
const MOSS = '#6e7f34';
const CRIMSON = '#d93025';
const MUSTARD = '#e5a93b';
const MUSTARD_LIGHT = '#f7d289';
const PINE = '#257f5c';
const COBALT = '#2b4ee0';

function fontData(rel) {
  const file = path.join(root, 'node_modules', rel);
  if (!existsSync(file)) throw new Error(`Missing font file: ${rel}`);
  return `data:font/woff2;base64,${readFileSync(file).toString('base64')}`;
}

function imgData(rel, mime) {
  const file = path.join(root, rel);
  if (!existsSync(file)) throw new Error(`Missing image file: ${rel}`);
  return `data:${mime};base64,${readFileSync(file).toString('base64')}`;
}

const fontsCss = `
@font-face{font-family:'Poster Fraunces';src:url(${fontData('@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2')}) format('woff2');font-weight:100 900;font-style:normal;}
@font-face{font-family:'Poster Fraunces';src:url(${fontData('@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2')}) format('woff2');font-weight:100 900;font-style:italic;}
@font-face{font-family:'Poster Archivo';src:url(${fontData('@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2')}) format('woff2');font-weight:100 900;}
@font-face{font-family:'Poster Caveat';src:url(${fontData('@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2')}) format('woff2');font-weight:400 700;}
@font-face{font-family:'Poster Pinyon';src:url(${fontData('@fontsource/pinyon-script/files/pinyon-script-latin-400-normal.woff2')}) format('woff2');font-weight:400;}
@font-face{font-family:'Poster Courier';src:url(${fontData('@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2')}) format('woff2');font-weight:400;}
@font-face{font-family:'Poster Courier';src:url(${fontData('@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff2')}) format('woff2');font-weight:700;}
`;

const carolers = imgData('public/art/carolers-print.svg', 'image/svg+xml');
const bell = imgData('public/art/bell-print.svg', 'image/svg+xml');
const silent = imgData('public/art/silent-night-print.svg', 'image/svg+xml');
const qrGcash = imgData('public/art/qr-gcash-clean.png', 'image/png');
const qrGotyme = imgData('public/art/qr-gotyme-clean.png', 'image/png');
const siteQr = await QRCode.toDataURL(SITE_URL, {
  errorCorrectionLevel: 'M',
  margin: 1,
  width: 512,
  type: 'image/png',
  color: { dark: '#1a1916', light: '#ffffff' },
});

function star(cx, cy, r, fill, rotate = 0) {
  const pts = [];
  for (let i = 0; i < 8; i += 1) {
    const rad = (i % 2 === 0 ? r : r * 0.22) * (Math.PI / 180) * (i * 45 - 90 + 90);
    const angle = ((i * 45 - 90) * Math.PI) / 180;
    void rad;
    pts.push(`${(cx + Math.cos(angle) * (i % 2 === 0 ? r : r * 0.22)).toFixed(1)},${(cy + Math.sin(angle) * (i % 2 === 0 ? r : r * 0.22)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" transform="rotate(${rotate} ${cx} ${cy})"/>`;
}

function ticket({ x, color, serial, name, qr, captionLines, numberLabel, number, note }) {
  return `
  <g>
    <rect x="${x + 6}" y="684" width="352" height="296" fill="${INK}"/>
    <rect x="${x}" y="678" width="352" height="296" fill="${OFFWHITE}" stroke="${INK}" stroke-width="2.5"/>
    <rect x="${x}" y="678" width="352" height="56" fill="${color}"/>
    <text x="${x + 16}" y="700" font-family="'Poster Archivo',sans-serif" font-size="10" letter-spacing="2.5" fill="${OFFWHITE}">E-AGUINALDO</text>
    <text x="${x + 16}" y="725" font-family="'Poster Fraunces',serif" font-weight="800" font-size="27" fill="${OFFWHITE}">${name}</text>
    <text x="${x + 336}" y="700" text-anchor="end" font-family="'Poster Courier',monospace" font-size="12" fill="${OFFWHITE}">${serial}</text>
    <rect x="${x + 16}" y="750" width="168" height="168" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
    <image href="${qr}" x="${x + 22}" y="756" width="156" height="156" preserveAspectRatio="xMidYMid meet"/>
    <text x="${x + 200}" y="770" font-family="'Poster Archivo',sans-serif" font-weight="800" font-size="12.5" letter-spacing="1.5" fill="${INK}">OFFICIAL QR</text>
    ${captionLines.map((line, i) => `<text x="${x + 200}" y="${790 + i * 18}" font-family="'Poster Archivo',sans-serif" font-size="11.5" fill="${SOFT}">${line}</text>`).join('')}
    <line x1="${x + 200}" y1="838" x2="${x + 336}" y2="838" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3" opacity="0.5"/>
    <text x="${x + 200}" y="858" font-family="'Poster Archivo',sans-serif" font-size="9.5" letter-spacing="2" fill="${SOFT}">ACCOUNT NAME</text>
    <text x="${x + 200}" y="880" font-family="'Poster Fraunces',serif" font-weight="600" font-size="15.5" fill="${INK}">Sebastian Lazarte</text>
    <text x="${x + 200}" y="908" font-family="'Poster Archivo',sans-serif" font-size="9.5" letter-spacing="2" fill="${SOFT}">${numberLabel}</text>
    <text x="${x + 200}" y="930" font-family="'Poster Courier',monospace" font-weight="700" font-size="16.5" fill="${INK}">${number}</text>
    <text x="${x + 16}" y="948" font-family="'Poster Caveat',cursive" font-size="18" fill="${INK}">${note}</text>
    <text x="${x + 16}" y="966" font-family="'Poster Archivo',sans-serif" font-size="10.5" fill="${SOFT}">Official payment QR — double-check the account name.</text>
  </g>`;
}

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="840" height="1188" viewBox="0 0 840 1188" role="img" aria-label="Namamasko Po! poster">
<title>Namamasko Po! — Pasko 2026 poster</title>
<style>${fontsCss}</style>
<defs>
<clipPath id="pageClip"><rect x="26" y="26" width="788" height="1136"/></clipPath>
<radialGradient id="washWarm" cx="0.15" cy="0.08" r="0.95">
<stop offset="0" stop-color="#fff6df" stop-opacity="0.7"/>
<stop offset="1" stop-color="#fff6df" stop-opacity="0"/>
</radialGradient>
<radialGradient id="washCool" cx="0.9" cy="1" r="0.95">
<stop offset="0" stop-color="#8fb2d1" stop-opacity="0.16"/>
<stop offset="1" stop-color="#8fb2d1" stop-opacity="0"/>
</radialGradient>
</defs>
<rect x="0" y="0" width="840" height="1188" fill="${MOSS}"/>
<rect x="26" y="26" width="788" height="1136" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>
<rect x="38" y="38" width="764" height="1112" fill="none" stroke="${INK}" stroke-width="1" opacity="0.25"/>
<rect x="26" y="26" width="788" height="1136" fill="url(#washWarm)" clip-path="url(#pageClip)"/>
<rect x="26" y="26" width="788" height="1136" fill="url(#washCool)" clip-path="url(#pageClip)"/>

<text x="62" y="88" font-family="'Poster Archivo',sans-serif" font-size="11" letter-spacing="2" fill="${INK}">A FILIPINO CHRISTMAS SCRAPBOOK</text>
<text x="778" y="88" text-anchor="end" font-family="'Poster Archivo',sans-serif" font-size="11" letter-spacing="2" fill="${INK}">EST. EVERY DECEMBER</text>
<line x1="62" y1="106" x2="778" y2="106" stroke="${INK}" stroke-width="1.5"/>

${star(196, 146, 11, CRIMSON)}
${star(632, 138, 11, MUSTARD)}
<text x="420" y="172" text-anchor="middle" font-family="'Poster Pinyon',cursive" font-size="68" fill="${INK}">Namamasko Po!</text>

<text x="62" y="252" font-family="'Poster Fraunces',serif" font-weight="800" font-size="60" fill="${INK}">Knock, knock.</text>
<text x="62" y="320" font-family="'Poster Fraunces',serif" font-weight="800" font-size="60" fill="${INK}">A carol &amp;</text>
<text x="66" y="372" font-family="'Poster Fraunces',serif" font-weight="600" font-style="italic" font-size="44" fill="${CRIMSON}">a little</text>
<text x="62" y="432" font-family="'Poster Fraunces',serif" font-weight="800" font-size="60" fill="${INK}">aguinaldo</text>

<text x="62" y="482" font-family="'Poster Fraunces',serif" font-style="italic" font-size="20" fill="${SOFT}">Maligayang Pasko! Play the carols,</text>
<text x="62" y="510" font-family="'Poster Fraunces',serif" font-style="italic" font-size="20" fill="${SOFT}">sing along, and send a little</text>
<text x="62" y="538" font-family="'Poster Fraunces',serif" font-style="italic" font-size="20" fill="${SOFT}">aguinaldo to my e-wallet —</text>
<text x="62" y="566" font-family="'Poster Fraunces',serif" font-style="italic" font-size="20" fill="${SOFT}">no envelope required.</text>
<text x="62" y="606" font-family="'Poster Caveat',cursive" font-size="23" fill="${INK}">kumanta nang mula sa puso!</text>

<g transform="rotate(-2 649 348)">
<rect x="524" y="186" width="266" height="340" fill="${INK}"/>
<rect x="516" y="178" width="266" height="340" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
<image href="${carolers}" x="528" y="190" width="242" height="302" preserveAspectRatio="xMidYMid meet"/>
<rect x="650" y="168" width="100" height="26" fill="${MUSTARD}" opacity="0.55" transform="rotate(-10 700 181)"/>
</g>

<g transform="rotate(-3 523 533)">
<rect x="458" y="468" width="142" height="142" fill="${INK}"/>
<image href="${silent}" x="452" y="462" width="142" height="142" preserveAspectRatio="xMidYMid meet"/>
</g>

<g transform="rotate(4 627 517)">
<rect x="554" y="444" width="158" height="158" fill="${INK}"/>
<image href="${bell}" x="548" y="438" width="158" height="158" preserveAspectRatio="xMidYMid meet"/>
<rect x="592" y="424" width="72" height="20" fill="${MUSTARD}" opacity="0.55" transform="rotate(-14 628 434)"/>
</g>

${star(496, 200, 9, MUSTARD)}

<text x="62" y="648" font-family="'Poster Archivo',sans-serif" font-size="13" letter-spacing="3" fill="${INK}">E-AGUINALDO · SCAN, SEND, SALAMAT</text>
<text x="778" y="648" text-anchor="end" font-family="'Poster Archivo',sans-serif" font-size="13" letter-spacing="3" fill="${INK}">PASKO 2026</text>

${ticket({ x: 62, color: PINE, serial: 'QR 01', name: 'GCash', qr: qrGcash, captionLines: ['GCash QR', 'P100 preset'], numberLabel: 'GCASH NUMBER', number: '0908 101 ••••', note: 'Scan to send aguinaldo. Salamat po!' })}
${ticket({ x: 426, color: COBALT, serial: 'QR 02', name: 'GoTyme Bank', qr: qrGotyme, captionLines: ['GoTyme Bank', 'QR'], numberLabel: 'ACCOUNT NUMBER', number: '•••••••• 3926', note: 'Via InstaPay from most bank apps.' })}

<rect x="62" y="1006" width="716" height="118" fill="${INK}"/>
<text x="84" y="1058" font-family="'Poster Pinyon',cursive" font-size="34" fill="${OFFWHITE}">Maligayang Pasko!</text>
<text x="84" y="1084" font-family="'Poster Archivo',sans-serif" font-size="10.5" letter-spacing="2.5" fill="${MUSTARD_LIGHT}">AT MANIGONG BAGONG TAON</text>
<text x="522" y="1042" text-anchor="middle" font-family="'Poster Archivo',sans-serif" font-size="11" letter-spacing="1.5" fill="${OFFWHITE}">4 CAROLS · WORKS OFFLINE</text>
<text x="522" y="1066" text-anchor="middle" font-family="'Poster Archivo',sans-serif" font-size="11" letter-spacing="1.5" fill="${OFFWHITE}">QR READY · NO ENVELOPE REQUIRED</text>
<text x="522" y="1094" text-anchor="middle" font-family="'Poster Courier',monospace" font-size="12.5" fill="${MUSTARD}">szae444.github.io/namamasko-po</text>
<text x="712" y="1032" text-anchor="middle" font-family="'Poster Archivo',sans-serif" font-size="10" letter-spacing="2" fill="${MUSTARD_LIGHT}">SCAN TO OPEN</text>
<rect x="674" y="1042" width="76" height="76" fill="#ffffff"/>
<image href="${siteQr}" x="679" y="1047" width="66" height="66" preserveAspectRatio="xMidYMid meet"/>

</svg>
`;

const outDir = path.join(root, 'public', 'poster');
mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'namamasko-po-poster.svg');
writeFileSync(outFile, svg, 'utf8');
console.log(`Wrote ${outFile} (${(svg.length / 1024).toFixed(0)} KB)`);
