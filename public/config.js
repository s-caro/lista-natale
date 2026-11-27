/**
 * config.js — THE single place to configure the family.
 * Shared by the browser AND the server (the server imports this same file).
 *
 * To add a person: add one line to MEMBERS (id = lowercase, no spaces/accents).
 * Optional avatar: public/avatars/<id>.png (falls back to a drawn placeholder).
 */
export const MEMBERS = [
  { id: 'giorgia',    name: 'Giorgia',    color: '#c8102e' },
  { id: 'susanna',    name: 'Susanna',    color: '#1f7a4d' },
  { id: 'stella',     name: 'Stella',     color: '#d4a017' },
  { id: 'michele',    name: 'Michele',    color: '#2b5fa8' },
  { id: 'leonardo',   name: 'Leonardo',   color: '#8a3ab9' },
  { id: 'alessandra', name: 'Alessandra', color: '#e0621b' },
  { id: 'stefano',    name: 'Stefano',    color: '#0e8a8a' },
  { id: 'silvia',     name: 'Silvia',     color: '#c2185b' },
  { id: 'ludovica',   name: 'Ludovica',   color: '#5b7d1a' },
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

/** The admin (can reset PINs and remove any item). Her admin PIN is an environment variable. */
export const ADMIN_MEMBER = 'susanna';

export const memberById = (id) => MEMBERS.find((m) => m.id === id) || null;
