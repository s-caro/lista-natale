/**
 * validate.mjs — input validation. Everything that comes from a browser passes here.
 * Rules: trim, remove control characters, limit lengths, accept only http(s) links.
 */
import { LIMITS } from '../public/config.js';

export class ValidationError extends Error {
  constructor(field, code) {
    super(`${field}: ${code}`);
    this.field = field;
    this.code = code;
  }
}

/** Trim and strip control characters (keeps normal newlines in notes). */
export function cleanText(value, max, field, { required = false, multiline = false } = {}) {
  if (value == null) value = '';
  if (typeof value !== 'string' && typeof value !== 'number') throw new ValidationError(field, 'type');
  let s = String(value).normalize('NFC');
  s = multiline ? s.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '') : s.replace(/[\u0000-\u001F\u007F]/g, ' ');
  s = s.trim();
  if (multiline) s = s.replace(/\n{3,}/g, '\n\n');
  if (required && !s) throw new ValidationError(field, 'required');
  if (s.length > max) throw new ValidationError(field, 'too_long');
  return s;
}

/** A link must be http(s), with a host, no username/password, and not too long. '' is allowed. */
export function cleanUrl(value, field = 'url', { httpsOnly = false } = {}) {
  const s = cleanText(value, LIMITS.url, field);
  if (!s) return '';
  let u;
  try { u = new URL(s); } catch { throw new ValidationError(field, 'invalid'); }
  const okProto = httpsOnly ? u.protocol === 'https:' : (u.protocol === 'https:' || u.protocol === 'http:');
  if (!okProto || !u.hostname || u.username || u.password) throw new ValidationError(field, 'invalid');
  return u.href;
}

const OWN_IMAGE = /^\/api\/images\/[a-z0-9]{6,40}$/;

/** An image is either one we stored ("/api/images/<id>") or an https image link. */
export function cleanImage(value) {
  const s = cleanText(value, LIMITS.url, 'image');
  if (!s) return '';
  if (OWN_IMAGE.test(s)) return s;
  return cleanUrl(s, 'image', { httpsOnly: true });
}

export function cleanPriority(value) {
  if (value === 'must' || value === 'nice') return value;
  if (value == null || value === '') return 'nice';
  throw new ValidationError('priority', 'invalid');
}

/** Validate a full item coming from the add/edit form. */
export function validateItem(input) {
  if (!input || typeof input !== 'object') throw new ValidationError('item', 'type');
  return {
    title: cleanText(input.title, LIMITS.title, 'title', { required: true }),
    url: cleanUrl(input.url),
    price: cleanText(input.price, LIMITS.price, 'price'),
    note: cleanText(input.note, LIMITS.note, 'note', { multiline: true }),
    priority: cleanPriority(input.priority),
    image: cleanImage(input.image),
  };
}

export function validateTagline(value) {
  return cleanText(value, LIMITS.tagline, 'tagline');
}

/** A PIN is 4 to 6 digits. */
export function validatePin(pin) {
  if (typeof pin !== 'string' || !/^\d{4,6}$/.test(pin)) throw new ValidationError('pin', 'invalid');
  return pin;
}

const MAGIC = {
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/png': [0x89, 0x50, 0x4e, 0x47],
  'image/webp': [0x52, 0x49, 0x46, 0x46], // "RIFF" (+ "WEBP" at byte 8)
};

/** Check an uploaded image: allowed type, real file signature, size limit. */
export function validateImageBytes(type, bytes) {
  const magic = MAGIC[type];
  if (!magic) throw new ValidationError('image', 'type');
  if (!bytes || bytes.length < 12) throw new ValidationError('image', 'invalid');
  if (bytes.length > LIMITS.imageBytes) throw new ValidationError('image', 'too_big');
  for (let i = 0; i < magic.length; i++) if (bytes[i] !== magic[i]) throw new ValidationError('image', 'invalid');
  if (type === 'image/webp' && String.fromCharCode(...bytes.slice(8, 12)) !== 'WEBP') throw new ValidationError('image', 'invalid');
  return true;
}
