/**
 * avatar.js — avatars.
 * Uses public/avatars/<id>.png when it exists; otherwise the member's cartoon character
 * (public/js/characters.js), or a coloured circle with the initial and a Santa hat.
 */
import { esc } from './util.js';
import { characterSVG } from './characters.js';

/** Inline SVG placeholder for one member. */
export function placeholderSVG(member) {
  const c = member.color;
  const initial = esc(member.name.charAt(0).toUpperCase());
  return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
  <circle cx="50" cy="55" r="42" fill="${c}"/>
  <circle cx="50" cy="55" r="42" fill="url(#avShade)"/>
  <circle cx="50" cy="55" r="36" fill="#fff8ec" opacity=".14"/>
  <text x="50" y="76" text-anchor="middle" font-family="Fredoka, system-ui, sans-serif" font-weight="700" font-size="44" fill="#fff8ec">${initial}</text>
  <path d="M18 30 C26 6 62 0 82 18 C88 24 92 34 94 44 L86 46 C82 34 74 26 66 26 Z" fill="#d91a2a"/>
  <path d="M66 26 C74 26 82 34 86 46" stroke="#a30f1c" stroke-width="3" fill="none"/>
  <rect x="12" y="25" width="62" height="14" rx="7" fill="#fff" transform="rotate(-8 43 32)"/>
  <circle cx="91" cy="48" r="8" fill="#fff"/>
</svg>`;
}

/** Shared <defs> used by every placeholder (inserted once in the page). */
export const AVATAR_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="avShade" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient>
</defs></svg>`;

const missing = new Set(); // avatars we already know are missing (no repeated 404s)

/**
 * Avatar markup: the placeholder is always drawn; the photo (if any) sits on top
 * and removes itself when the file does not exist.
 */
export function avatarHTML(member, size = 'md') {
  const photo = missing.has(member.id)
    ? ''
    : `<img src="avatars/${member.id}.png" alt="" width="96" height="96" loading="lazy" decoding="async" data-av="${member.id}">`;
  const drawing = member.character ? characterSVG(member.character, member.color) : '';
  return `<span class="av av-${size}${drawing ? ' ch' : ''}" style="--c:${member.color}">${drawing || placeholderSVG(member)}${photo}</span>`;
}

/** Call once: hides broken avatar images (missing files) and remembers them. */
export function watchAvatars(root = document) {
  root.addEventListener('error', (e) => {
    const img = e.target;
    if (img instanceof HTMLImageElement && img.dataset.av) {
      missing.add(img.dataset.av);
      img.remove();
    }
  }, true);
}
