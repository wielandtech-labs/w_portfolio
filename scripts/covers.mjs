// Generates the case-study cover SVGs in src/assets/covers/ (committed).
// Usage: node scripts/covers.mjs src/assets/covers
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2];
const W = 1600, H = 900;
// Same palette as the site: black, off-white, one signal orange. Flat, no gradients.
const A = '#ff4d00', A2 = '#f4f4f0', FG = '#f4f4f0', MU = '#a6a6a0';
const SANS = "'Inter Tight', Inter, 'Arial Black', Arial, sans-serif";

const frame = (title, kicker, art) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80" fill="none" stroke="#ffffff" stroke-opacity="0.07" stroke-width="1"/></pattern>
</defs>
<rect width="${W}" height="${H}" fill="#0a0a0a"/>
<rect width="${W}" height="${H}" fill="url(#grid)"/>
<rect x="0" y="0" width="${W}" height="14" fill="${A}"/>
${art}
<rect x="96" y="680" width="${W - 192}" height="6" fill="${FG}"/>
<text x="96" y="736" font-family="'JetBrains Mono', Consolas, monospace" font-size="28" font-weight="700" fill="${MU}" letter-spacing="3">${kicker}</text>
<text x="96" y="838" font-family="${SANS}" font-size="104" font-weight="900" fill="${FG}" letter-spacing="-3">${title.toUpperCase()}<tspan fill="${A}">.</tspan></text>
</svg>
`;

// Seeded PRNG so the output is stable between runs.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function bars() {
  let s = '';
  const n = 26, x0 = 760, w = 26, gap = 6, base = 600;
  for (let i = 0; i < n; i++) {
    const h = 60 + Math.round((Math.sin(i / 3) + 1.4) * 90 * rnd() + 40 * rnd());
    const spike = i === 19 ? 180 : 0;
    s += `<rect x="${x0 + i * (w + gap)}" y="${base - h - spike}" width="${w}" height="${h + spike}" fill="${i === 19 ? A : A2}" fill-opacity="${i === 19 ? 1 : 0.35}"/>`;
  }
  s += `<line x1="${x0}" y1="${base + 2}" x2="${x0 + n * (w + gap)}" y2="${base + 2}" stroke="${MU}" stroke-opacity="0.4" stroke-width="2"/>`;
  return s;
}

function qr(x0, y0, cells, size, density) {
  let s = '';
  const finder = (fx, fy) =>
    `<rect x="${fx}" y="${fy}" width="${size * 7}" height="${size * 7}" fill="none" stroke="${A}" stroke-width="${size}"/>` +
    `<rect x="${fx + size * 2}" y="${fy + size * 2}" width="${size * 3}" height="${size * 3}" fill="${A}"/>`;
  for (let r = 0; r < cells; r++)
    for (let c = 0; c < cells; c++) {
      const inFinder = (r < 8 && c < 8) || (r < 8 && c >= cells - 8) || (r >= cells - 8 && c < 8);
      if (inFinder || rnd() > density) continue;
      s += `<rect x="${x0 + c * size + size * 0.1}" y="${y0 + r * size + size * 0.1}" width="${size * 0.8}" height="${size * 0.8}" fill="${A2}" fill-opacity="0.75"/>`;
    }
  s += finder(x0 + size * 0.5, y0 + size * 0.5);
  s += finder(x0 + (cells - 7.5) * size, y0 + size * 0.5);
  s += finder(x0 + size * 0.5, y0 + (cells - 7.5) * size);
  return s;
}

function cluster() {
  const nodes = [
    [1000, 200], [1320, 330], [1180, 560], [880, 470], [1420, 120], [760, 230],
  ];
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 4], [0, 5], [3, 5]];
  let s = '';
  for (const [a, b] of edges)
    s += `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" stroke="${A2}" stroke-opacity="0.45" stroke-width="3"/>`;
  nodes.forEach(([x, y], i) => {
    const big = i < 4;
    s += `<rect x="${x - (big ? 56 : 36)}" y="${y - (big ? 40 : 26)}" width="${big ? 112 : 72}" height="${big ? 80 : 52}" fill="#0b0f14" stroke="${big ? A : A2}" stroke-width="3"/>`;
    if (big)
      for (let k = 0; k < 3; k++)
        s += `<rect x="${x - 36}" y="${y - 22 + k * 16}" width="72" height="8" fill="${A}" fill-opacity="${0.9 - k * 0.25}"/>`;
  });
  return s;
}

function split() {
  // Revenue split: one pool, proportional slices to venues.
  let s = qr(820, 150, 21, 14, 0.45);
  const shares = [0.42, 0.27, 0.19, 0.12];
  let y = 170;
  shares.forEach((p, i) => {
    s += `<rect x="1180" y="${y}" width="${Math.round(300 * p / 0.42)}" height="44" fill="${A}" fill-opacity="${1 - i * 0.2}"/>`;
    s += `<text x="1180" y="${y + 80}" font-family="'JetBrains Mono', Consolas, monospace" font-size="22" fill="${MU}">venue ${String.fromCharCode(65 + i)} · ${Math.round(p * 100)}%</text>`;
    y += 108;
  });
  return s;
}

function cameras() {
  // Own PRNG, so adding this cover doesn't shift the shared sequence above.
  let s2 = 42;
  const r = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
  const hubs = [[1000, 250, 150], [1320, 420, 120], [1140, 560, 90], [820, 470, 70]];
  let s = '';
  for (const [hx, hy, rad] of hubs)
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad;
      const x = Math.round(hx + Math.cos(a) * d), y = Math.round(hy + Math.sin(a) * d * 0.7);
      s += `<circle cx="${x}" cy="${y}" r="5" fill="${A2}" fill-opacity="0.55"/>`;
    }
  // A few cameras with their view cones, like the map at street zoom.
  const cones = [[1000, 250, 40], [1320, 420, 200], [1140, 560, 300]];
  for (const [x, y, deg] of cones)
    s += `<path d="M${x} ${y} L${x - 48} ${y - 120} A130 130 0 0 1 ${x + 48} ${y - 120} Z" transform="rotate(${deg} ${x} ${y})" fill="${A}" fill-opacity="0.35"/><circle cx="${x}" cy="${y}" r="13" fill="${A}"/>`;
  return s;
}

function proposal() {
  // An idea on the left, the eight-section draft it becomes on the right.
  // Fixed widths, no PRNG: the shared sequence above stays as it is.
  const MONO = "'JetBrains Mono', Consolas, monospace";
  let s = `<rect x="760" y="270" width="200" height="150" fill="#0b0f14" stroke="${A2}" stroke-width="3"/>`;
  [140, 120, 76].forEach((w, i) => {
    s += `<rect x="790" y="${306 + i * 34}" width="${w}" height="10" fill="${A2}" fill-opacity="0.55"/>`;
  });
  s += `<path d="M984 345H1056M1036 325L1060 345L1036 365" fill="none" stroke="${A}" stroke-width="6"/>`;
  s += `<rect x="1090" y="90" width="410" height="540" fill="#0b0f14" stroke="${A2}" stroke-width="3"/>`;
  const widths = [250, 210, 270, 230, 190, 260, 240, 150];
  widths.forEach((w, i) => {
    const y = 128 + i * 60, ask = i === 6;
    s += `<text x="1118" y="${y + 20}" font-family="${MONO}" font-size="22" font-weight="700" fill="${ask ? A : MU}">0${i + 1}</text>`;
    s += `<rect x="1172" y="${y}" width="${w}" height="22" fill="${ask ? A : A2}" fill-opacity="${ask ? 1 : 0.35}"/>`;
  });
  return s;
}

const covers = {
  'warn-index': frame('WARN Index', 'SELF-HEALING SCRAPERS · 48 JURISDICTIONS', bars()),
  r12d: frame('r12d', 'QR STICKERS · SHORT LINKS · INVENTORY', qr(900, 110, 25, 22, 0.5)),
  homelab: frame('K3s homelab', 'GITOPS · REVIEW APPS · OBSERVABILITY', cluster()),
  'restroom-qr-ads': frame('Restroom QR ads', 'VENUE AD NETWORK · TRAFFIC-SPLIT REVENUE', split()),
  // Site-wide Open Graph image (not a case study).
  default: frame('WielandTech', 'BUILT AND RUN BY RAPHAEL WIELAND', bars()),
  'flock-camera-map': frame('Flock camera map', 'LICENSE PLATE READERS · 336K DEVICES', cameras()),
  'idea-to-loan': frame('Idea to Loan', 'FREE IDEA CHECK · WEB RESEARCH · BUSINESS PROPOSAL', proposal()),
};

for (const [name, svg] of Object.entries(covers)) writeFileSync(join(out, `${name}.svg`), svg);
console.log('wrote', Object.keys(covers).length, 'covers to', out);
