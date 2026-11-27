/**
 * music.js — background music, synthesized in the browser (no audio file to download).
 * A cosy music-box medley of two PUBLIC-DOMAIN carols:
 *   - "Carol of the Bells" (melody: M. Leontovych, 1916, "Shchedryk")
 *   - "Jingle Bells" (J. L. Pierpont, 1857)
 * Bell-like tones made with Web Audio oscillators. Loaded only when the music starts.
 */
let ctx = null;
let master = null;
let timer = null;
let nextTime = 0;
let step = 0;
let song = [];

const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
/** 'Bb4' -> frequency in Hz; '-' = rest */
function freq(n) {
  const m = n.match(/^([A-G][b#]?)(\d)$/);
  const midi = 12 * (Number(m[2]) + 1) + NOTE[m[1]];
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Build the medley as [note, beats, bassNote?] steps. */
function buildSong() {
  const s = [];
  const motif = (a, b, c, d, bass) => { s.push([a, 1, bass], [b, 0.5], [c, 0.5], [d, 1]); };
  // Carol of the Bells (3/4, G minor) — the famous four-note bell motif over a falling bass
  for (const bass of ['G2', 'F2', 'Eb2', 'D2']) motif('Bb4', 'A4', 'Bb4', 'G4', bass);
  for (const bass of ['G2', 'F2', 'Eb2', 'D2']) motif('D5', 'C5', 'D5', 'Bb4', bass);
  const run = (notes, bass) => notes.forEach((n, i) => s.push([n, 0.5, i === 0 ? bass : undefined]));
  run(['G5', 'G5', 'G5', 'F5', 'Eb5', 'D5'], 'Eb2');
  run(['C5', 'C5', 'C5', 'Bb4', 'A4', 'G4'], 'C2');
  run(['A4', 'A4', 'A4', 'Bb4', 'C5', 'A4'], 'D2');
  s.push(['Bb4', 1, 'G2'], ['G4', 1], ['G4', 1]);
  for (const bass of ['G2', 'D2']) motif('Bb4', 'A4', 'Bb4', 'G4', bass);
  s.push(['G4', 3, 'G2'], ['-', 3]);
  // Jingle Bells (chorus, C major)
  const jb = [
    ['E5', 1, 'C3'], ['E5', 1], ['E5', 2], ['E5', 1, 'C3'], ['E5', 1], ['E5', 2],
    ['E5', 1, 'C3'], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4, 'C3'],
    ['F5', 1, 'F2'], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1, 'C3'], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
    ['E5', 1, 'G2'], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2, 'G2'], ['G5', 2],
    ['E5', 1, 'C3'], ['E5', 1], ['E5', 2], ['E5', 1, 'C3'], ['E5', 1], ['E5', 2],
    ['E5', 1, 'C3'], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4, 'C3'],
    ['F5', 1, 'F2'], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1, 'C3'], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
    ['G5', 1, 'G2'], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4, 'C3'], ['-', 4],
  ];
  return s.map(([n, b, bass]) => [n, b * 0.36, bass]).concat(jb.map(([n, b, bass]) => [n, b * 0.3, bass]));
}

/** A soft bell: fundamental + bright partials, quick attack, long decay. */
function bell(f, t, vol = 0.22) {
  for (const [mult, amp, decay] of [[1, 1, 1.6], [2, 0.35, 0.9], [3.01, 0.18, 0.5], [4.2, 0.08, 0.3]]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = f * mult;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol * amp, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + decay + 0.05);
  }
}

/** A warm low note (like a soft organ pedal). */
function bass(f, t, dur) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, 0.8));
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + Math.max(dur, 0.8) + 0.05);
}

/** Schedules notes a little ahead of time (smooth playback even on slow phones). */
function schedule() {
  while (nextTime < ctx.currentTime + 0.6) {
    const [n, dur, b] = song[step];
    if (n !== '-') bell(freq(n), nextTime);
    if (b) bass(freq(b), nextTime, dur * 2);
    nextTime += dur;
    step = (step + 1) % song.length;
  }
}

/** A silent WAV played through an <audio> element: on iPhone this switches the page to the
 *  "media playback" audio category, so the music is heard even with the silent switch on. */
let silentEl = null;
function silentWav() {
  const n = 800; // 0.1 s at 8 kHz, 8-bit mono, all silence
  const b = new Uint8Array(44 + n);
  const v = new DataView(b.buffer);
  const str = (o, t) => [...t].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
  b.fill(128, 44);
  let bin = '';
  b.forEach((x) => { bin += String.fromCharCode(x); });
  return `data:audio/wav;base64,${btoa(bin)}`;
}

/**
 * Start (or resume) the music. MUST be called directly inside a tap/click handler,
 * with nothing awaited before it: iPhones only allow sound that starts within the tap.
 */
export function play() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* iOS 17+ only */ }
  if (!silentEl) {
    silentEl = new Audio(silentWav());
    silentEl.loop = true;
    silentEl.setAttribute('playsinline', '');
  }
  silentEl.play().catch(() => {});
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    // a touch of "room": a short feedback echo
    const delay = ctx.createDelay();
    const fb = ctx.createGain();
    delay.delayTime.value = 0.23;
    fb.gain.value = 0.22;
    master.connect(ctx.destination);
    master.connect(delay);
    delay.connect(fb).connect(delay);
    delay.connect(ctx.destination);
    song = buildSong();
  }
  // iOS "unlock": play one silent sample inside the tap, then resume.
  const buf = ctx.createBuffer(1, 1, 22050);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start(0);
  const resumed = ctx.resume();
  const go = () => {
    nextTime = Math.max(nextTime, ctx.currentTime + 0.05);
    clearInterval(timer);
    timer = setInterval(schedule, 150);
    schedule();
  };
  (resumed && resumed.then ? resumed : Promise.resolve()).then(go, go);
  return true;
}

/** Inside a tap: if the phone suspended the audio (screen locked, other app), start it again. */
export function ensureRunning() {
  if (ctx && ctx.state !== 'running') play();
}

export function pause() {
  clearInterval(timer);
  timer = null;
  silentEl?.pause();
  ctx?.suspend();
}
