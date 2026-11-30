/**
 * characters.js — 9 ORIGINAL cartoon Christmas characters, drawn in SVG (viewBox 0 0 100 100).
 * Each one sits on a circle in the member's colour. Assign one to a person with
 * `character: '<key>'` in public/config.js. A photo in public/avatars/<id>.png still wins.
 */
const SKIN = '#f6c9a0';
const eyes = (y = 52, dx = 8, cx = 50) => `<ellipse cx="${cx - dx}" cy="${y}" rx="2.6" ry="3.4" fill="#2a1d16"/><ellipse cx="${cx + dx}" cy="${y}" rx="2.6" ry="3.4" fill="#2a1d16"/>
  <circle cx="${cx - dx + 1}" cy="${y - 1.2}" r=".9" fill="#fff"/><circle cx="${cx + dx + 1}" cy="${y - 1.2}" r=".9" fill="#fff"/>`;
const cheeks = (y = 60, dx = 13) => `<circle cx="${50 - dx}" cy="${y}" r="4" fill="#ff7b8a" opacity=".55"/><circle cx="${50 + dx}" cy="${y}" r="4" fill="#ff7b8a" opacity=".55"/>`;
const smile = (y = 62, w = 7) => `<path d="M${50 - w} ${y} Q50 ${y + 7} ${50 + w} ${y}" stroke="#2a1d16" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;

export const CHARACTERS = {
  /** Elfo: pointy hat with a bell, pointy ears, zig-zag collar. */
  elfo: {
    name: 'l’elfo pasticcione',
    svg: `<path d="M14 100 L20 82 Q50 72 80 82 L86 100Z" fill="#1f6b45"/>
      <path d="M24 84 l6 8 l6 -8 l6 8 l6 -8 l6 8 l6 -8 l6 8 l6 -8" stroke="#c8102e" stroke-width="3" fill="none" stroke-linejoin="round"/>
      <path d="M27 50 L16 40 L29 58Z M73 50 L84 40 L71 58Z" fill="${SKIN}"/>
      <circle cx="50" cy="56" r="22" fill="${SKIN}"/>
      ${eyes(54)}${cheeks(62)}${smile(63)}
      <path d="M27 44 Q40 10 76 12 Q66 22 74 44Z" fill="#2a8a5a"/>
      <rect x="25" y="40" width="51" height="8" rx="4" fill="#c8102e"/>
      <circle cx="77" cy="13" r="5" fill="#f2c14e"/><path d="M75 15 h4" stroke="#8a6400" stroke-width="1.2"/>`,
  },
  /** Renna: antlers, big ears, a brown nose and a red scarf. */
  renna: {
    name: 'la renna in sciarpa',
    svg: `<path d="M34 34 L28 12 M30 22 L20 16 M31 27 L22 28 M66 34 L72 12 M70 22 L80 16 M69 27 L78 28" stroke="#6b4423" stroke-width="4" stroke-linecap="round" fill="none"/>
      <ellipse cx="27" cy="44" rx="9" ry="5" transform="rotate(-25 27 44)" fill="#8b5a2b"/><ellipse cx="73" cy="44" rx="9" ry="5" transform="rotate(25 73 44)" fill="#8b5a2b"/>
      <ellipse cx="50" cy="56" rx="21" ry="24" fill="#a0673d"/>
      <ellipse cx="50" cy="69" rx="13" ry="10" fill="#e2b483"/>
      ${eyes(51, 9)}<ellipse cx="50" cy="65" rx="6" ry="4.4" fill="#4a2c1a"/><circle cx="48" cy="63.6" r="1.4" fill="#fff" opacity=".7"/>
      <path d="M45 72 Q50 76 55 72" stroke="#4a2c1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M20 100 Q22 84 50 84 Q78 84 80 100Z" fill="#c8102e"/><path d="M28 88 H72" stroke="#f4f8ff" stroke-width="3" stroke-dasharray="5 5"/>`,
  },
  /** Pupazzo di neve: top hat, carrot nose, coal smile, red scarf. */
  pupazzo: {
    name: 'il pupazzo di neve',
    svg: `<circle cx="50" cy="58" r="25" fill="#f4f8ff"/><circle cx="43" cy="50" r="10" fill="#fff" opacity=".7"/>
      <rect x="32" y="30" width="36" height="6" rx="2" fill="#222"/><rect x="38" y="8" width="24" height="24" rx="2" fill="#222"/><rect x="38" y="24" width="24" height="5" fill="#c8102e"/>
      <circle cx="42" cy="52" r="2.8" fill="#222"/><circle cx="58" cy="52" r="2.8" fill="#222"/>
      <path d="M49 58 L66 62 L49 63Z" fill="#f07b22"/>
      <g fill="#222"><circle cx="41" cy="68" r="1.6"/><circle cx="45.5" cy="71" r="1.6"/><circle cx="50.5" cy="72" r="1.6"/><circle cx="55.5" cy="71" r="1.6"/><circle cx="60" cy="68" r="1.6"/></g>
      <path d="M22 100 Q24 84 50 84 Q76 84 78 100Z" fill="#c8102e"/><rect x="58" y="84" width="9" height="16" fill="#a30f1c"/>`,
  },
  /** Pinguino: striped beanie with pompom. */
  pinguino: {
    name: 'il pinguino freddoloso',
    svg: `<ellipse cx="50" cy="66" rx="30" ry="38" fill="#1d2433"/>
      <path d="M50 46 C36 40 28 52 32 66 C36 80 64 80 68 66 C72 52 64 40 50 46Z" fill="#fff"/>
      ${eyes(56, 8)}${cheeks(64, 12)}
      <path d="M45 62 L55 62 L50 69Z" fill="#f29a1d"/>
      <path d="M24 40 Q50 6 76 40Z" fill="#c8102e"/><path d="M33 26 Q50 18 67 26 M28 33 Q50 24 72 33" stroke="#fff" stroke-width="3.5" fill="none"/>
      <rect x="22" y="37" width="56" height="8" rx="4" fill="#f4f8ff"/><circle cx="50" cy="13" r="6" fill="#f4f8ff"/>`,
  },
  /** Omino di pan di zenzero: icing smile and gumdrop buttons. */
  zenzero: {
    name: 'l’omino di pan di zenzero',
    svg: `<path d="M18 100 Q20 80 50 80 Q80 80 82 100Z" fill="#c47a3d"/>
      <path d="M44 81 l6 4 l6 -4 v8 l-6 -4 l-6 4z" fill="#1f6b45"/><circle cx="50" cy="94" r="3" fill="#c8102e"/>
      <circle cx="50" cy="50" r="27" fill="#c47a3d"/>
      <circle cx="50" cy="50" r="23" fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="4 3"/>
      <circle cx="41" cy="46" r="3.6" fill="#fff"/><circle cx="59" cy="46" r="3.6" fill="#fff"/>
      <circle cx="41" cy="46.5" r="1.8" fill="#2a1d16"/><circle cx="59" cy="46.5" r="1.8" fill="#2a1d16"/>
      ${cheeks(56, 15)}
      <path d="M40 59 Q50 69 60 59" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  },
  /** Bimbo col berretto: freckles, gap-toothed grin, snowflake jumper. */
  bimbo: {
    name: 'il bimbo col berretto',
    svg: `<path d="M16 100 Q18 80 50 80 Q82 80 84 100Z" fill="#1f6b45"/>
      <path d="M50 86 v10 M45.5 88.5 l9 5 M54.5 88.5 l-9 5" stroke="#f4f8ff" stroke-width="2" stroke-linecap="round"/>
      <circle cx="50" cy="55" r="23" fill="${SKIN}"/>
      <path d="M28 48 Q34 36 44 42 Q50 34 58 42 Q66 36 72 48 Q70 32 50 30 Q30 32 28 48Z" fill="#8a4b22"/>
      ${eyes(54, 8)}
      <g fill="#c77a4a"><circle cx="38" cy="60" r="1"/><circle cx="41" cy="62" r="1"/><circle cx="36" cy="63" r="1"/><circle cx="62" cy="60" r="1"/><circle cx="59" cy="62" r="1"/><circle cx="64" cy="63" r="1"/></g>
      <path d="M41 64 Q50 74 59 64Z" fill="#7a1f1f"/><rect x="46" y="64" width="3.6" height="3.4" fill="#fff"/><rect x="51" y="64" width="3.6" height="3.4" fill="#fff"/>
      <path d="M26 40 Q50 4 74 40Z" fill="#c8102e"/><rect x="24" y="36" width="52" height="9" rx="4.5" fill="#f4f8ff"/><circle cx="50" cy="12" r="6.5" fill="#f2c14e"/>`,
  },
  /** Nonna che sferruzza: bun, round glasses, shawl, knitting needles. */
  nonna: {
    name: 'la nonna che sferruzza',
    svg: `<path d="M14 100 Q18 78 50 78 Q82 78 86 100Z" fill="#7b4fa0"/><path d="M30 84 L50 100 L70 84" stroke="#a983c9" stroke-width="3" fill="none"/>
      <circle cx="50" cy="24" r="10" fill="#d9d9e3"/>
      <circle cx="50" cy="52" r="22" fill="${SKIN}"/>
      <path d="M28 50 Q30 28 50 28 Q70 28 72 50 Q66 36 50 36 Q34 36 28 50Z" fill="#d9d9e3"/>
      <circle cx="41" cy="52" r="6.5" fill="#fff" fill-opacity=".35" stroke="#5e4a3c" stroke-width="2"/><circle cx="59" cy="52" r="6.5" fill="#fff" fill-opacity=".35" stroke="#5e4a3c" stroke-width="2"/>
      <path d="M47.5 52 H52.5" stroke="#5e4a3c" stroke-width="2"/>
      <circle cx="41" cy="52" r="1.8" fill="#2a1d16"/><circle cx="59" cy="52" r="1.8" fill="#2a1d16"/>
      ${cheeks(62, 14)}${smile(63, 6)}
      <circle cx="68" cy="90" r="9" fill="#c8102e"/><path d="M61 87 Q68 84 75 89 M60 92 Q68 89 76 94" stroke="#a30f1c" stroke-width="1.4" fill="none"/>
      <path d="M52 98 L80 78 M58 100 L84 84" stroke="#c9a227" stroke-width="2.4" stroke-linecap="round"/>`,
  },
  /** Orso polare: round ears and fluffy earmuffs. */
  orso: {
    name: 'l’orso polare coi paraorecchie',
    svg: `<path d="M18 100 Q20 80 50 80 Q80 80 82 100Z" fill="#2b5fa8"/><path d="M18 100 Q20 80 50 80" stroke="#f2c14e" stroke-width="3" fill="none"/>
      <circle cx="31" cy="36" r="8" fill="#eef4fb"/><circle cx="69" cy="36" r="8" fill="#eef4fb"/>
      <circle cx="50" cy="54" r="25" fill="#f4f8ff"/>
      <path d="M24 52 Q24 22 50 22 Q76 22 76 52" stroke="#c8102e" stroke-width="4" fill="none"/>
      <circle cx="24" cy="54" r="9" fill="#ff8fb1"/><circle cx="76" cy="54" r="9" fill="#ff8fb1"/>
      <circle cx="22" cy="51" r="3" fill="#ffc3d6"/><circle cx="74" cy="51" r="3" fill="#ffc3d6"/>
      ${eyes(50, 8)}
      <ellipse cx="50" cy="62" rx="10" ry="7" fill="#e3ebf5"/><ellipse cx="50" cy="59" rx="4.5" ry="3.2" fill="#2a1d16"/>
      <path d="M50 62 v3 M46 66 Q50 69 54 66" stroke="#2a1d16" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  },
  /** Soldatino di legno: tall hat, moustache, blue jacket with gold buttons. */
  soldatino: {
    name: 'il soldatino di legno',
    svg: `<path d="M16 100 Q18 80 50 80 Q82 80 84 100Z" fill="#2b5fa8"/>
      <path d="M50 80 V100" stroke="#f2c14e" stroke-width="2"/><circle cx="50" cy="88" r="2.2" fill="#f2c14e"/><circle cx="50" cy="96" r="2.2" fill="#f2c14e"/>
      <rect x="22" y="80" width="12" height="5" rx="2" fill="#f2c14e"/><rect x="66" y="80" width="12" height="5" rx="2" fill="#f2c14e"/>
      <rect x="30" y="38" width="40" height="38" rx="14" fill="${SKIN}"/>
      <rect x="31" y="6" width="38" height="36" rx="5" fill="#1d2433"/><rect x="29" y="36" width="42" height="6" rx="2" fill="#f2c14e"/>
      <circle cx="50" cy="20" r="4" fill="#f2c14e"/><path d="M50 6 V0" stroke="#c8102e" stroke-width="5"/>
      ${eyes(53, 9)}
      <circle cx="37" cy="61" r="4.5" fill="#ff5c6e" opacity=".75"/><circle cx="63" cy="61" r="4.5" fill="#ff5c6e" opacity=".75"/>
      <path d="M38 64 Q44 59 50 63 Q56 59 62 64 Q56 67 50 65 Q44 67 38 64Z" fill="#fff"/>
      <rect x="43" y="69" width="14" height="4" rx="2" fill="#7a1f1f"/>`,
  },
};

/* --- added later --- */
Object.assign(CHARACTERS, {
  /** Boscaiolo: big beard, checked beanie, checked shirt. */
  boscaiolo: {
    name: 'il boscaiolo barbuto',
    svg: `<path d="M14 100 Q18 80 50 80 Q82 80 86 100Z" fill="#c8102e"/>
      <path d="M26 86 V100 M38 82 V100 M50 80 V100 M62 82 V100 M74 86 V100 M18 92 H82" stroke="#2a1d16" stroke-width="3" opacity=".55"/>
      <circle cx="50" cy="52" r="22" fill="${SKIN}"/>
      <path d="M28 54 Q28 84 50 86 Q72 84 72 54 Q66 64 58 62 Q50 66 42 62 Q34 64 28 54Z" fill="#7a4a24"/>
      <path d="M40 66 Q50 61 60 66 Q50 70 40 66Z" fill="#5c3418"/>
      <path d="M45 70 Q50 73 55 70" stroke="#2a1d16" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${eyes(50, 8)}
      <path d="M36 43 L45 41 M55 41 L64 43" stroke="#5c3418" stroke-width="3" stroke-linecap="round"/>
      <path d="M26 40 Q50 8 74 40Z" fill="#c8102e"/>
      <path d="M39 29 V40 M50 25 V40 M61 29 V40 M33 33 H67" stroke="#2a1d16" stroke-width="3" opacity=".55"/>
      <rect x="24" y="36" width="52" height="8" rx="4" fill="#2a1d16"/>`,
  },
  /** Bebè: bonnet with a pompom, one curl, pacifier, bib. */
  bebe: {
    name: 'il bebè col ciuccio',
    svg: `<path d="M18 100 Q20 82 50 82 Q80 82 82 100Z" fill="#f4f8ff"/>
      <path d="M36 84 Q50 98 64 84Z" fill="#fff" stroke="#9fd0ec" stroke-width="2"/><circle cx="50" cy="90" r="2" fill="#f2c14e"/>
      <circle cx="50" cy="56" r="24" fill="#ffd9bd"/>
      <path d="M26 56 Q24 26 50 24 Q76 26 74 56 Q72 40 50 38 Q28 40 26 56Z" fill="#f4f8ff"/>
      <path d="M26 56 Q24 26 50 24 Q76 26 74 56" stroke="#9fd0ec" stroke-width="3" fill="none"/>
      <circle cx="50" cy="22" r="6" fill="#9fd0ec"/>
      <path d="M50 38 q5 -2 3 4 q-2 3 -4 0" stroke="#c98a4a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M40 52 q3 3 6 0 M54 52 q3 3 6 0" stroke="#2a1d16" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      ${cheeks(60, 14)}
      <ellipse cx="50" cy="68" rx="9" ry="4" fill="#9fd0ec"/><circle cx="50" cy="68" r="3.2" fill="#f2c14e"/>
      <circle cx="50" cy="73.5" r="3" fill="none" stroke="#f2c14e" stroke-width="2"/>
      <path d="M30 58 a3 3 0 0 0 0 6 M70 58 a3 3 0 0 1 0 6" fill="#ffd9bd"/>`,
  },
});

/** Full SVG for one member: background circle in their colour + their character. */
export function characterSVG(key, color) {
  const ch = CHARACTERS[key];
  if (!ch) return '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <circle cx="50" cy="50" r="50" fill="${color}"/>
    <circle cx="50" cy="50" r="50" fill="url(#avShade)"/>${ch.svg}</svg>`;
}
