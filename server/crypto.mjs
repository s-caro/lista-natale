/**
 * crypto.mjs — signed session tokens and PIN hashing.
 * Uses only the standard Web Crypto API, so the same code runs on Netlify,
 * in Node (local dev, tests) and in the browser preview.
 */
const subtle = globalThis.crypto.subtle;
const enc = new TextEncoder();
const dec = new TextDecoder();

export function b64urlFromBytes(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function bytesFromB64(str) {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

/** Constant-time comparison of two strings (avoids timing leaks). */
export function safeEqual(a, b) {
  const x = enc.encode(String(a));
  const y = enc.encode(String(b));
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

async function hmacKey(secret) {
  return subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

/** Create a signed token: base64url(json).base64url(hmac). */
export async function signToken(payload, secret) {
  const body = b64urlFromBytes(enc.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await subtle.sign('HMAC', await hmacKey(secret), enc.encode(body)));
  return `${body}.${b64urlFromBytes(sig)}`;
}

/** Verify a token; returns the payload or null (bad signature, expired, malformed). */
export async function verifyToken(token, secret, now = Date.now()) {
  if (typeof token !== 'string' || token.length > 2000 || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = new Uint8Array(await subtle.sign('HMAC', await hmacKey(secret), enc.encode(body)));
  if (!safeEqual(b64urlFromBytes(expected), sig)) return null;
  try {
    const payload = JSON.parse(dec.decode(bytesFromB64(body)));
    if (!payload || typeof payload !== 'object' || !(payload.exp > now)) return null;
    return payload;
  } catch {
    return null;
  }
}

const PIN_ITER = 120000;

/** Hash a PIN with a random salt (PBKDF2-SHA256). Only the hash is stored, never the PIN. */
export async function hashPin(pin, salt = globalThis.crypto.getRandomValues(new Uint8Array(16)), iter = PIN_ITER) {
  const key = await subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256);
  return { hash: b64urlFromBytes(new Uint8Array(bits)), salt: b64urlFromBytes(salt), iter };
}

export async function verifyPin(pin, stored) {
  if (!stored || !stored.hash) return false;
  const again = await hashPin(String(pin), bytesFromB64(stored.salt), stored.iter);
  return safeEqual(again.hash, stored.hash);
}

export function randomId(bytes = 9) {
  return b64urlFromBytes(globalThis.crypto.getRandomValues(new Uint8Array(bytes))).replace(/[-_]/g, 'x').toLowerCase();
}
