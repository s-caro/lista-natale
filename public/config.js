/**
 * config.js — THE single place to configure the family.
 * Shared by the browser AND the server (the server imports this same file).
 *
 * To add a person: add one line to MEMBERS (id = lowercase, no spaces/accents).
 * character: one of the 9 drawn cartoon characters in public/js/characters.js
 *   (elfo, renna, pupazzo, pinguino, zenzero, bimbo, nonna, orso, soldatino, boscaiolo, bebe) — swap them freely.
 * editors: other people who may ALSO edit this person's list (e.g. parents for a baby).
 *   Without a character, the avatar is a coloured circle with the initial and a Santa hat.
 * A photo in public/avatars/<id>.png always wins over the drawing.
 */
export const MEMBERS = [
  { id: 'giorgia',    name: 'Giorgia',    color: '#c8102e', character: 'soldatino' },
  { id: 'susanna',    name: 'Susanna',    color: '#1f7a4d', character: 'renna' },
  { id: 'stella',     name: 'Stella',     color: '#d4a017', character: 'bimbo' },
  { id: 'michele',    name: 'Michele',    color: '#2b5fa8', character: 'elfo' },
  { id: 'leonardo',   name: 'Leonardo',   color: '#8a3ab9', character: 'pupazzo' },
  { id: 'alessandra', name: 'Alessandra', color: '#e0621b', character: 'orso' },
  { id: 'stefano',    name: 'Stefano',    color: '#0e8a8a', character: 'pinguino' },
  { id: 'silvia',     name: 'Silvia',     color: '#c2185b', character: 'zenzero' },
  { id: 'ludovica',   name: 'Ludovica',   color: '#5b7d1a', character: 'nonna' },
  { id: 'marco',      name: 'Marco',      color: '#a0522d', character: 'boscaiolo' },
  // Valentino is a baby: Giorgia and Stefano can also edit his list ("editors").
  { id: 'valentino',  name: 'Valentino',  color: '#3f9fd1', character: 'bebe', editors: ['giorgia', 'stefano'] },
];

export const FEATURES = {
  /** "Lo compro io" reservations, hidden from the list owner. Set to false to turn off. */
  reservations: true,
  /** Load the first presents from server/seed.mjs the first time the site starts. */
  seedInitialItems: true,
};

export const LIMITS = {
  itemsPerList: 60,
  title: 120,
  note: 300,
  price: 40,
  url: 600,
  tagline: 80,
  imageBytes: 300 * 1024,   // max size of an uploaded (already compressed) image
  imageMaxSide: 800,        // the phone resizes pictures to this many pixels before upload
};

export const memberById = (id) => MEMBERS.find((m) => m.id === id) || null;

/** Can `who` edit the list of `owner`? The owner, or one of the owner's editors. */
export const canEditList = (who, owner) => !!who && (who === owner || (memberById(owner)?.editors || []).includes(who));
