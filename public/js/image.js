/**
 * image.js — shrink a photo ON THE PHONE before uploading it
 * (max 800 px per side, JPEG ~75%), so uploads are small and fast on 4G.
 */
import { LIMITS } from '../config.js';

const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export async function compressImage(file) {
  if (!OK_TYPES.includes(file.type) && file.type !== '') throw new Error('type');
  if (file.size > 25 * 1024 * 1024) throw new Error('too_big');
  const bitmap = await loadBitmap(file);
  const scale = Math.min(1, LIMITS.imageMaxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  for (const q of [0.78, 0.65, 0.5, 0.38]) {
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', q));
    if (blob && blob.size <= LIMITS.imageBytes) return { type: 'image/jpeg', data: await toBase64(blob), preview: URL.createObjectURL(blob) };
  }
  throw new Error('too_big');
}

async function loadBitmap(file) {
  if ('createImageBitmap' in window) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { /* fall back */ }
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('type'));
    img.src = URL.createObjectURL(file);
  });
}

function toBase64(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.readAsDataURL(blob);
  });
}
