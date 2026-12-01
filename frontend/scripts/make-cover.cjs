// Renders the hackathon cover image (1920x1080 PNG) in the app's palette. Run: node scripts/make-cover.cjs <out.png>
const sharp = require("sharp");
const { siApple, siNvidia, siTesla } = require("simple-icons");

const W = 1920, H = 1080;
const BG = "#FAF9F6", FG = "#1C1A17", MUTED = "#6B675F", TEAL = "#0F766E", GREEN = "#15803D", LINE = "#E7E4DD";

// smooth deterministic price path for the card chart
const pts = [];
for (let i = 0; i <= 60; i++) {
  const t = i / 60;
  const y = 0.55 - 0.42 * (1 - Math.exp(-t * 4)) + 0.05 * Math.sin(i * 0.9) + 0.03 * Math.sin(i * 2.3);
  pts.push([t, y]);
}
const CX = 1090, CY = 300, CW = 690, CH = 250;
const line = pts.map(([t, y], i) => `${i ? "L" : "M"}${(CX + t * CW).toFixed(1)},${(CY + y * CH).toFixed(1)}`).join(" ");
const area = `${line} L${CX + CW},${CY + CH} L${CX},${CY + CH} Z`;

const logo = (path, color, x, y, s) =>
  `<g transform="translate(${x},${y}) scale(${s / 24})"><path d="${path}" fill="${color}"/></g>`;

const chip = (x, label, path, color, active) => `
  <rect x="${x}" y="196" width="170" height="64" rx="32" fill="${active ? "#F1EFEA" : BG}" stroke="${active ? "#B9B4AA" : LINE}" stroke-width="2"/>
  <circle cx="${x + 34}" cy="228" r="22" fill="#fff" stroke="${LINE}" stroke-width="2"/>
  ${logo(path, color, x + 21, 215, 26)}
  <text x="${x + 68}" y="238" font-family="Consolas, monospace" font-size="26" fill="${FG}">${label}</text>`;

const grid = [];
for (let x = 0; x <= W; x += 64) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${LINE}" stroke-width="1"/>`);
for (let y = 0; y <= H; y += 64) grid.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${LINE}" stroke-width="1"/>`);

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="fade" cx="0.35" cy="0.45" r="0.8">
      <stop offset="0" stop-color="${BG}" stop-opacity="0"/><stop offset="1" stop-color="${BG}" stop-opacity="1"/>
    </radialGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${GREEN}" stop-opacity="0.22"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="${GREEN}" stop-opacity="0.28"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="24" stdDeviation="30" flood-color="#000" flood-opacity="0.12"/>
    </filter>
  </defs>

  <rect width="${W}" height="${H}" fill="${BG}"/>
  <g opacity="0.7">${grid.join("")}</g>
  <rect width="${W}" height="${H}" fill="url(#fade)"/>

  <!-- left copy -->
  <text x="120" y="150" font-family="Georgia, 'Times New Roman', serif" font-size="56" fill="${FG}">Qlever</text>
  <text x="300" y="150" font-family="Consolas, monospace" font-size="22" fill="${MUTED}" letter-spacing="2">PQ-SEALED</text>

  <rect x="120" y="250" width="520" height="52" rx="26" fill="#fff" stroke="${LINE}" stroke-width="2"/>
  <circle cx="148" cy="276" r="6" fill="${GREEN}"/>
  <text x="168" y="285" font-family="Consolas, monospace" font-size="22" fill="${MUTED}">Post-quantum trading on QoreChain</text>

  <text x="116" y="440" font-family="Georgia, 'Times New Roman', serif" font-size="118" fill="${FG}" letter-spacing="-3">Trade stocks,</text>
  <text x="116" y="570" font-family="Georgia, 'Times New Roman', serif" font-size="118" font-style="italic" fill="${TEAL}" letter-spacing="-3">privately.</text>

  <text x="120" y="660" font-family="Segoe UI, Arial, sans-serif" font-size="32" fill="${MUTED}">Leveraged US stocks with positions sealed by</text>
  <text x="120" y="704" font-family="Segoe UI, Arial, sans-serif" font-size="32" fill="${MUTED}">QoreSeal ML-KEM-1024. The chain sees only a hash.</text>

  <g font-family="Consolas, monospace" font-size="22" fill="${FG}">
    <rect x="120" y="770" width="236" height="48" rx="24" fill="${FG}"/><text x="146" y="802" fill="${BG}">ML-KEM-1024</text>
    <rect x="372" y="770" width="230" height="48" rx="24" fill="#fff" stroke="${LINE}" stroke-width="2"/><text x="398" y="802">ML-DSA-87</text>
    <rect x="618" y="770" width="290" height="48" rx="24" fill="#fff" stroke="${LINE}" stroke-width="2"/><text x="644" y="802">Commit · Reveal</text>
  </g>

  <text x="120" y="980" font-family="Consolas, monospace" font-size="22" fill="${MUTED}">#BuildBeforeQDay · Encrypted Apps</text>

  <!-- right: back card -->
  <ellipse cx="1440" cy="520" rx="460" ry="380" fill="url(#glow)"/>
  <g transform="rotate(4 1500 160)" filter="url(#shadow)">
    <rect x="1180" y="40" width="640" height="120" rx="24" fill="#fff" fill-opacity="0.85" stroke="${LINE}" stroke-width="2"/>
    <text x="1220" y="88" font-family="Consolas, monospace" font-size="22" fill="${MUTED}">What everyone else sees</text>
    <text x="1220" y="126" font-family="Consolas, monospace" font-size="22" fill="${FG}">commitment 0x7f3a…c91e</text>
  </g>

  <!-- right: main card -->
  <g filter="url(#shadow)">
    <rect x="1050" y="160" width="770" height="740" rx="32" fill="#fff" stroke="${LINE}" stroke-width="2"/>
  </g>
  ${chip(1090, "NVDA", siNvidia.path, "#" + siNvidia.hex, false)}
  ${chip(1276, "AAPL", siApple.path, "#111111", true)}
  ${chip(1462, "TSLA", siTesla.path, "#" + siTesla.hex, false)}

  <path d="${area}" transform="translate(0,40)" fill="url(#fill)"/>
  <path d="${line}" transform="translate(0,40)" fill="none" stroke="${GREEN}" stroke-width="5" stroke-linejoin="round"/>

  <g font-family="Consolas, monospace" font-size="22">
    <rect x="1090" y="650" width="220" height="96" rx="16" fill="#F4F2EE"/>
    <text x="1112" y="690" fill="${MUTED}">Position</text><text x="1112" y="726" fill="${FG}">Long 3x</text>
    <rect x="1325" y="650" width="220" height="96" rx="16" fill="#F4F2EE"/>
    <text x="1347" y="690" fill="${MUTED}">P&amp;L</text><text x="1347" y="726" fill="${GREEN}">sealed ✓</text>
    <rect x="1560" y="650" width="220" height="96" rx="16" fill="#F4F2EE"/>
    <text x="1582" y="690" fill="${MUTED}">Visible to</text><text x="1582" y="726" fill="${FG}">You + Keeper</text>
  </g>
  <text x="1090" y="820" font-family="Consolas, monospace" font-size="22" fill="${MUTED}">Asset · entry · leverage · direction · liq. price</text>
  <text x="1090" y="856" font-family="Consolas, monospace" font-size="22" fill="${TEAL}">encrypted in the browser, verified on reveal</text>

  <!-- badge -->
  <rect x="980" y="920" width="400" height="56" rx="28" fill="#fff" stroke="${GREEN}" stroke-opacity="0.4" stroke-width="2"/>
  <text x="1010" y="956" font-family="Consolas, monospace" font-size="22" fill="${GREEN}">🔒 Encrypted end to end</text>
</svg>`;

const out = process.argv[2] || "cover.png";
sharp(Buffer.from(svg)).png().toFile(out).then((i) => console.log(`${out} ${i.width}x${i.height} ${(i.size / 1024).toFixed(0)}KB`));
