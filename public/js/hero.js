/**
 * hero.js — the homepage illustration, drawn in SVG (original cartoon artwork):
 * a snowy suburban house at night, warm windows, a tree inside, a blinking roof
 * garland, presents, and a few friendly "booby traps" (paint can, marbles, toy car).
 * Only transform/opacity are animated (see .bulb and .twinkle in style.css).
 */

const BULB_COLORS = ['#ff3b3b', '#ffd34d', '#3ddc84', '#4da3ff'];

/** A row of light bulbs hanging from a drooping wire between x1 and x2. */
function garland(x1, x2, y, sag, count) {
  let wire = `M${x1} ${y}`;
  let bulbs = '';
  const step = (x2 - x1) / count;
  for (let i = 0; i < count; i++) {
    const a = x1 + i * step;
    wire += ` Q${a + step / 2} ${y + sag} ${a + step} ${y}`;
    const bx = a + step / 2;
    const by = y + sag / 2 + 2;
    const col = BULB_COLORS[i % 4];
    bulbs += `<g class="bulb b${i % 3}"><rect x="${bx - 1.4}" y="${by - 3}" width="2.8" height="2.4" fill="#2b2b2b"/>`
      + `<ellipse cx="${bx}" cy="${by + 2.2}" rx="2.4" ry="3.4" fill="${col}"/>`
      + `<circle cx="${bx}" cy="${by + 2.2}" r="6" fill="${col}" opacity=".28"/></g>`;
  }
  return `<path d="${wire}" stroke="#1d2a1f" stroke-width="1" fill="none"/>${bulbs}`;
}

/** Deterministic pseudo random (so the stars are always in the same place). */
function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

function stars() {
  const r = rng(7);
  let s = '';
  for (let i = 0; i < 26; i++) {
    const x = (r() * 400).toFixed(1);
    const y = (r() * 120).toFixed(1);
    const size = (0.6 + r() * 1.1).toFixed(2);
    s += `<circle class="twinkle t${i % 3}" cx="${x}" cy="${y}" r="${size}" fill="#fff8dc"/>`;
  }
  return s;
}

/** A pine tree with snow tips; `lit` adds a few lights. */
function pine(x, base, h, lit = false) {
  const w = h * 0.62;
  let t = `<rect x="${x - 3}" y="${base - 8}" width="6" height="10" fill="#4a2f1c"/>`;
  for (let i = 0; i < 3; i++) {
    const top = base - h + i * h * 0.26;
    const bw = w * (0.55 + i * 0.22);
    const bot = top + h * 0.42;
    t += `<path d="M${x} ${top} L${x + bw / 2} ${bot} L${x - bw / 2} ${bot} Z" fill="${i % 2 ? '#14523a' : '#1a6446'}"/>`
      + `<path d="M${x - bw / 2} ${bot} Q${x} ${bot - 6} ${x + bw / 2} ${bot} Q${x} ${bot + 2} ${x - bw / 2} ${bot} Z" fill="#f4f8ff"/>`;
  }
  if (lit) {
    const r = rng(Math.round(x));
    for (let i = 0; i < 7; i++) {
      const yy = base - h * 0.15 - r() * h * 0.7;
      const half = ((base - yy) / h) * w * 0.4;
      const xx = x + (r() * 2 - 1) * half;
      t += `<circle class="bulb b${i % 3}" cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="1.8" fill="${BULB_COLORS[i % 4]}"/>`;
    }
  }
  return t;
}

/** A lit window with frame, cross bars, shutters and the glow on the snow. */
function windowAt(x, y, w, h, extra = '') {
  return `<g>
    <rect x="${x - 6}" y="${y}" width="5" height="${h}" fill="#1f5e3b"/>
    <rect x="${x + w + 1}" y="${y}" width="5" height="${h}" fill="#1f5e3b"/>
    <rect x="${x - 1.5}" y="${y - 1.5}" width="${w + 3}" height="${h + 3}" fill="#fff6e6"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#glow)"/>
    ${extra}
    <path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="#fff6e6" stroke-width="1.6"/>
    <rect x="${x - 3}" y="${y + h}" width="${w + 6}" height="3" fill="#f4f8ff"/>
  </g>`;
}

const tinyTree = (cx, y) => `<path d="M${cx} ${y} l7 12 h-4 l5 8 h-16 l5 -8 h-4 z" fill="#1a6446"/>
  <circle cx="${cx - 3}" cy="${y + 15}" r="1.2" fill="#ff3b3b"/><circle cx="${cx + 3}" cy="${y + 10}" r="1.2" fill="#4da3ff"/>
  <circle cx="${cx}" cy="${y}" r="1.6" fill="#ffd34d"/>`;

export function heroSVG(title) {
  return `<svg class="hero-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" role="img" aria-labelledby="heroArtTitle">
  <title id="heroArtTitle">${title}</title>
  <defs>
    <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset="1" stop-color="#ffb13b"/></linearGradient>
    <radialGradient id="spill" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffcf66" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf66" stop-opacity="0"/></radialGradient>
    <radialGradient id="moonGlow"><stop offset=".5" stop-color="#fff6d8" stop-opacity=".35"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
    <pattern id="brick" width="14" height="8" patternUnits="userSpaceOnUse">
      <rect width="14" height="8" fill="#a0322b"/>
      <path d="M0 0H14M0 4H14M4 0V4M11 4V8" stroke="#83251f" stroke-width=".8"/>
    </pattern>
  </defs>

  <!-- sky details (the sky colour itself is the page background) -->
  ${stars()}
  <circle cx="335" cy="48" r="44" fill="url(#moonGlow)"/>
  <circle cx="335" cy="48" r="20" fill="#fff6d8"/>
  <circle cx="328" cy="44" r="3.5" fill="#efe3b8"/><circle cx="341" cy="55" r="2.5" fill="#efe3b8"/>

  <!-- far snowy hills -->
  <path d="M0 214 Q60 190 130 206 T260 200 T400 196 V250 H0Z" fill="#c9d8ea"/>
  ${pine(22, 228, 58)}${pine(372, 226, 64, true)}${pine(60, 236, 40)}

  <!-- chimney + smoke -->
  <rect x="240" y="74" width="20" height="36" fill="url(#brick)"/>
  <rect x="237" y="70" width="26" height="7" rx="3" fill="#f4f8ff"/>
  <g class="smoke"><circle cx="252" cy="58" r="6" fill="#dfe6f0" opacity=".5"/><circle cx="258" cy="44" r="8" fill="#dfe6f0" opacity=".35"/><circle cx="262" cy="27" r="10" fill="#dfe6f0" opacity=".2"/></g>

  <!-- house -->
  <path d="M102 152 L140 98 H260 L298 152 Z" fill="#3b2c3a"/>
  <path d="M100 153 L140 96 H260 L300 153 L292 153 L288 146 L280 151 L270 140 L262 150 L250 144 L238 152 L226 142 L214 150 L200 141 L186 151 L174 143 L162 152 L150 142 L138 150 L126 144 L114 152 Z" fill="#f4f8ff"/>
  <rect x="146" y="112" width="18" height="18" rx="2" fill="#fff6e6"/><rect x="148" y="114" width="14" height="14" fill="url(#glow)"/>
  <rect x="236" y="112" width="18" height="18" rx="2" fill="#fff6e6"/><rect x="238" y="114" width="14" height="14" fill="url(#glow)"/>
  <rect x="114" y="152" width="172" height="96" fill="url(#brick)"/>
  <rect x="114" y="196" width="172" height="4" fill="#f4f8ff" opacity=".9"/>
  ${garland(102, 298, 154, 9, 16)}

  ${windowAt(128, 162, 22, 26)}${windowAt(166, 162, 22, 26)}${windowAt(212, 162, 22, 26)}${windowAt(250, 162, 22, 26)}
  ${windowAt(128, 208, 24, 30, tinyTree(140, 213))}${windowAt(248, 208, 24, 30)}

  <!-- door with wreath -->
  <rect x="184" y="204" width="32" height="46" fill="#fff6e6"/>
  <rect x="187" y="207" width="26" height="43" fill="#1f5e3b"/>
  <circle cx="200" cy="219" r="7.5" fill="none" stroke="#1a6446" stroke-width="4"/>
  <circle cx="200" cy="219" r="7.5" fill="none" stroke="#2f8a5c" stroke-width="1.5" stroke-dasharray="2 3"/>
  <path d="M196 225 l4 4 l4 -4" fill="#c8102e"/>
  <circle cx="209" cy="232" r="1.4" fill="#ffd34d"/>
  <circle cx="178" cy="214" r="3" fill="#ffe9a3"/><circle cx="178" cy="214" r="8" fill="#ffcf66" opacity=".3"/>

  <!-- snowy ground, light spilling from the windows -->
  <path d="M0 243 Q90 236 200 244 T400 243 V300 H0Z" fill="#eef4fb"/>
  <ellipse cx="140" cy="252" rx="34" ry="6" fill="url(#spill)"/>
  <ellipse cx="260" cy="252" rx="34" ry="6" fill="url(#spill)"/>
  <path d="M190 250 H210 L236 300 H164 Z" fill="#dbe5f1"/>
  <rect x="181" y="248" width="38" height="5" fill="#cfd9e6"/><rect x="177" y="253" width="46" height="5" fill="#c3cfde"/>

  <!-- presents -->
  <g><rect x="140" y="254" width="20" height="16" fill="#c8102e"/><rect x="148" y="254" width="4" height="16" fill="#f2c14e"/>
     <rect x="140" y="260" width="20" height="4" fill="#f2c14e"/><path d="M150 254 q-7 -8 -8 0 M150 254 q7 -8 8 0" stroke="#f2c14e" stroke-width="2.2" fill="none"/>
     <rect x="126" y="262" width="15" height="12" fill="#1f6b45"/><rect x="132" y="262" width="3" height="12" fill="#ff5c5c"/></g>

  <!-- friendly booby trap #1: paint can on the step -->
  <g><rect x="226" y="242" width="14" height="13" rx="1.5" fill="#b9c3cf"/><ellipse cx="233" cy="242" rx="7" ry="2" fill="#8e99a6"/>
     <path d="M226 245 q7 4 14 0 v3 q-2 5 -3 1 q-1 5 -3 0 q-3 4 -5 0 q-2 3 -3 -1z" fill="#d0312d"/>
     <path d="M226 243 q7 -12 14 0" stroke="#5d6670" stroke-width="1" fill="none"/></g>

  <!-- booby trap #2: marbles on the path -->
  <circle cx="196" cy="276" r="2.6" fill="#4da3ff"/><circle cx="205" cy="283" r="2.6" fill="#ff3b3b"/>
  <circle cx="190" cy="288" r="2.6" fill="#3ddc84"/><circle cx="212" cy="272" r="2.6" fill="#ffd34d"/>

  <!-- booby trap #3: toy car -->
  <g><rect x="258" y="276" width="30" height="9" rx="3" fill="#e63946"/><path d="M264 276 l4 -7 h12 l5 7z" fill="#e63946"/>
     <path d="M267 275 l3 -5 h4 v5z M276 275 v-5 h4 l3 5z" fill="#bfe3ff"/>
     <circle cx="265" cy="286" r="3.6" fill="#222"/><circle cx="281" cy="286" r="3.6" fill="#222"/>
     <circle cx="265" cy="286" r="1.3" fill="#bbb"/><circle cx="281" cy="286" r="1.3" fill="#bbb"/></g>

  <!-- snowman, guarding the front yard -->
  <g><circle cx="330" cy="272" r="15" fill="#f4f8ff"/><circle cx="330" cy="248" r="10" fill="#f4f8ff"/>
     <rect x="322" y="232" width="16" height="4" fill="#222"/><rect x="325" y="222" width="10" height="11" fill="#222"/>
     <path d="M330 249 l8 2 l-8 1z" fill="#f07b22"/><circle cx="326" cy="245" r="1.2" fill="#222"/><circle cx="334" cy="245" r="1.2" fill="#222"/>
     <path d="M321 256 q9 5 18 0 l2 5 h-4 v9 h-4 v-8 q-6 0 -12 -2z" fill="#c8102e"/></g>
</svg>`;
}
