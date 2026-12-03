// Original soundtrack + UI sound design for the SmartNotch launch film.
// 120 bpm (one beat = 15 video frames). Cues are in video frames @30fps.
// Usage: node scripts/music.mjs out.wav
import {writeFileSync} from 'node:fs';

const SR = 48000, BPM = 120, FPS = 30, LEN = 39;
const N = SR * LEN, beat = 60 / BPM, bar = beat * 4;
const L = new Float32Array(N), R = new Float32Array(N);
const sendL = new Float32Array(N), sendR = new Float32Array(N); // reverb send
const duck = new Float32Array(N).fill(1);                       // kick sidechain
const fr = f => f / FPS;
const mtof = m => 440 * 2 ** ((m - 69) / 12);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// Scene starts (frames) — must match src/launch/Launch.tsx
const CUT = {intro: 0, title: 60, hover: 120, read: 240, lens: 360, cards: 420, done: 540, notes: 600, voice: 720, yours: 870, keys: 960, free: 1020, end: 1080};

const add = (t, buf, gain = 1, pan = 0, send = 0, ducked = false) => {
  const s0 = Math.round(t * SR), gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < buf.length; i++) { const j = s0 + i; if (j < 0 || j >= N) continue;
    const d = ducked ? duck[j] : 1, v = buf[i] * d;
    L[j] += v * gl; R[j] += v * gr; if (send) { sendL[j] += v * gl * send; sendR[j] += v * gr * send; } }
};
const lp = (buf, cutoffAt) => { let y = 0; for (let i = 0; i < buf.length; i++) { const a = 1 - Math.exp(-2 * Math.PI * cutoffAt(i) / SR); y += a * (buf[i] - y); buf[i] = y; } return buf; };
const hp = (buf, fc) => { let y = 0, x0 = 0; const a = 1 / (1 + 2 * Math.PI * fc / SR); for (let i = 0; i < buf.length; i++) { const x = buf[i]; y = a * (y + x - x0); x0 = x; buf[i] = y; } return buf; };

/* ── instruments ── */
const kick = () => { const n = SR * .42, b = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = 45 + 120 * Math.exp(-t * 32); ph += 2 * Math.PI * f / SR; b[i] = Math.tanh(1.6 * Math.sin(ph) * Math.exp(-t * 7.5)) + (t < .003 ? rnd() * .4 : 0); } return b; };
const clap = () => { const n = SR * .3, b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR, env = [0, .011, .022].reduce((a, o) => a + (t >= o ? Math.exp(-(t - o) * (o === .022 ? 18 : 120)) : 0), 0); b[i] = rnd() * env * .5; } return hp(lp(b, () => 5200), 900); };
const hat = (open = false) => { const n = SR * (open ? .22 : .05), b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = rnd() * Math.exp(-i / SR * (open ? 16 : 80)); return hp(b, 7500); };
const pluck = (m, dur = .32) => { const n = SR * dur, b = new Float32Array(n), f = mtof(m);
  for (let i = 0; i < n; i++) { const t = i / SR, p = (t * f) % 1; b[i] = ((p < .5 ? 4 * p - 1 : 3 - 4 * p) * .7 + Math.sin(2 * Math.PI * 2 * f * t) * .3) * Math.exp(-t * 9) * Math.min(1, t * 400); } return b; };
const saw = (f, t) => 2 * ((t * f) % 1) - 1;
const pad = (notes, dur, bright = 1) => { const n = Math.floor(SR * dur), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR, env = Math.min(1, t / .35) * Math.min(1, (dur - t) / .4); let v = 0;
    for (const m of notes) { const f = mtof(m); v += saw(f * 1.004, t) + saw(f * .996, t + .3) + .5 * saw(f * 2.001, t + .1); }
    b[i] = v * env / notes.length * .3; }
  return lp(b, i => 700 + 2400 * bright * (.5 + .5 * Math.sin(i / SR * .9))); };
const bassNote = (m, dur) => { const n = Math.floor(SR * dur), b = new Float32Array(n), f = mtof(m);
  for (let i = 0; i < n; i++) { const t = i / SR; b[i] = Math.tanh(1.8 * (Math.sin(2 * Math.PI * f * t) + .25 * saw(f, t))) * Math.min(1, t * 200) * Math.exp(-t * 3) * .9; } return lp(b, () => 900); };
const noiseSweep = (dur, f0, f1, up = true) => { const n = Math.floor(SR * dur), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / n; b[i] = rnd() * (up ? x ** 2 : (1 - x) ** 2); }
  return lp(b, i => f0 * (f1 / f0) ** (i / n)); };
const whoosh = () => { const n = SR * .5, b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / n; b[i] = rnd() * Math.sin(Math.PI * x) ** 2; } return hp(lp(b, i => 600 + 5000 * Math.sin(Math.PI * i / n)), 300); };
const impact = () => { const n = SR * 2.2, b = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (38 + 70 * Math.exp(-t * 6)) / SR; b[i] = Math.tanh(2 * Math.sin(ph) * Math.exp(-t * 2.2)) * .9 + rnd() * Math.exp(-t * 3.5) * .35; } return b; };
const blip = (f, dur = .09, g = 1) => { const n = SR * dur, b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; b[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 45) * g; } return b; };
const tick = () => { const n = SR * .025, b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = rnd() * Math.exp(-i / SR * 260); return hp(b, 2500); };
const keyThock = () => { const n = SR * .12, b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; b[i] = (Math.sin(2 * Math.PI * 180 * t) * .8 + rnd() * .5) * Math.exp(-t * 55); } return lp(b, () => 3000); };
const chime = (m) => { const n = SR * 1.2, b = new Float32Array(n), f = mtof(m);
  for (let i = 0; i < n; i++) { const t = i / SR; b[i] = (Math.sin(2 * Math.PI * f * t) + .35 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 6)) * Math.exp(-t * 3.2) * Math.min(1, t * 800); } return b; };

/* ── arrangement ── */
// Am9 · Fmaj7 · C(add9) · G — one chord per bar
const prog = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 69], [48, 55, 62, 64, 67], [55, 59, 62, 67, 69]];
const roots = [33, 29, 36, 31];
const bars = Math.ceil(LEN / bar);
const tEnd = fr(CUT.end), tFree = fr(CUT.free);
const drumsOn = t => t >= fr(CUT.hover) && !(t >= fr(CUT.lens) && t < fr(CUT.cards)) && t < tEnd;

// kicks first (they drive the sidechain)
const K = kick();
for (let t = fr(CUT.hover); t < tEnd - .01; t += beat) {
  if (!drumsOn(t)) continue;
  add(t, K, .95);
  const s0 = Math.round(t * SR); for (let i = 0; i < SR * beat && s0 + i < N; i++) duck[s0 + i] = Math.min(duck[s0 + i], .35 + .65 * Math.min(1, i / (SR * .22)));
}
for (let b = 0; b < bars; b++) {
  const t0 = b * bar, c = b % 4;
  if (t0 >= tEnd + bar) break;
  const bright = t0 < fr(CUT.hover) ? .25 : t0 >= fr(CUT.voice) && t0 < fr(CUT.free) ? 1.3 : .8;
  add(t0, pad(prog[c], bar + .3, bright), t0 >= tEnd ? .5 : .42, 0, .5, true);
  // arp from the title onwards
  if (t0 >= fr(CUT.title) - .01) for (let s = 0; s < 16; s++) { const t = t0 + s * beat / 4; if (t >= tEnd + 1) break;
    const m = prog[c][[0, 2, 4, 3, 1, 2, 4, 2][s % 8]] + 12; add(t, pluck(m), .16 * (s % 4 === 0 ? 1 : .7), s % 2 ? .45 : -.45, .35, true); }
  // bass on 8ths once the beat is in
  if (drumsOn(t0)) for (let e = 0; e < 8; e++) { const t = t0 + e * beat / 2; if (!drumsOn(t)) continue; add(t, bassNote(roots[c] + (e % 4 === 3 ? 12 : 0), beat / 2), .38, 0, 0, true); }
}
// hats + claps
const H = hat(), HO = hat(true), CL = clap();
for (let t = fr(CUT.hover); t < tEnd; t += beat / 2) {
  if (!drumsOn(t)) continue; const off = Math.round(t / (beat / 2)) % 2 === 1;
  add(t, off ? HO : H, off ? .14 : .08, .25, .05);
}
for (let t = fr(CUT.hover) + beat; t < tEnd; t += 2 * beat) if (drumsOn(t) && t >= fr(CUT.read)) add(t, CL, .5, -.1, .4);

// risers into the title and into "Free."
for (const at of [CUT.title, CUT.cards, CUT.free]) { const d = at === CUT.cards ? 2 : 1.9; add(fr(at) - d, noiseSweep(d, 300, 9000), .32, 0, .4); }
add(fr(CUT.title), impact(), .8, 0, .5);
add(fr(CUT.free), impact(), .8, 0, .5);
add(fr(CUT.end), chime(76), .25, 0, .6); add(fr(CUT.end) + .12, chime(83), .18, 0, .6);

// transitions + UI foley
for (const k of ['hover', 'read', 'lens', 'done', 'notes', 'voice', 'yours', 'keys', 'end']) add(fr(CUT[k]) - .22, whoosh(), .22, 0, .3);
add(fr(CUT.hover + 42), blip(1250, .12, .7), .5, 0, .3);  // popup opens on hover
add(fr(CUT.hover + 42) + .04, blip(1870, .1, .5), .4, 0, .3);
for (let i = 1; i < 4; i++) add(fr(CUT.cards + 10 + i * 26), blip(980, .07), .45, .2, .2); // next card
add(fr(CUT.done + 14), chime(84), .3, 0, .4); add(fr(CUT.done + 18), chime(88), .25, 0, .4); // check
for (let f = CUT.notes + 8; f < CUT.notes + 90; f += 1.6) if (rnd() > -.3) add(fr(f), tick(), .18, rnd() * .3, 0);  // typing
for (const [f, p] of [[10, -.3], [18, 0], [26, .3]]) add(fr(CUT.keys + f), keyThock(), .55, p, .15);         // ⌃ ⌥ space
for (let i = 0; i < 3; i++) add(fr(CUT.voice + [0, 12, 22][i]), blip(700 + i * 180, .06), .35, 0, .2); // mode switch

/* ── reverb (Schroeder) on send, then master ── */
const reverb = (inp, off) => { const out = new Float32Array(N);
  for (const d of [1557, 1617, 1491, 1422].map(x => x + off)) { const buf = new Float32Array(d); let k = 0;
    for (let i = 0; i < N; i++) { const y = buf[k]; buf[k] = inp[i] + y * .82; out[i] += y * .25; k = (k + 1) % d; } }
  for (const d of [225, 556].map(x => x + off)) { const buf = new Float32Array(d); let k = 0;
    for (let i = 0; i < N; i++) { const b = buf[k], y = -out[i] + b; buf[k] = out[i] + b * .5; out[i] = y; k = (k + 1) % d; } }
  return out; };
const rl = reverb(sendL, 0), rr = reverb(sendR, 23);
let peak = 0;
for (let i = 0; i < N; i++) { const t = i / SR, fade = Math.min(1, t / .05) * Math.min(1, (LEN - t) / 1.2);
  L[i] = Math.tanh((L[i] + rl[i] * .55) * 1.1) * fade; R[i] = Math.tanh((R[i] + rr[i] * .55) * 1.1) * fade; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
const g = .89 / peak, data = Buffer.alloc(44 + N * 4);
data.write('RIFF', 0); data.writeUInt32LE(36 + N * 4, 4); data.write('WAVEfmt ', 8); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22);
data.writeUInt32LE(SR, 24); data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { data.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); data.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); }
writeFileSync(process.argv[2] || 'launch-music.wav', data);
console.log(`Wrote ${LEN}s soundtrack, peak normalised.`);
