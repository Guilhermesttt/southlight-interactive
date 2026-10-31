#!/usr/bin/env node
/**
 * SouthLight Interactive — original sound-effect generator.
 *
 * Every sample the site plays besides the studio's own music is synthesised
 * here from noise, oscillators and filters. Nothing is sampled from another
 * product, so the output is original work with no third-party license.
 *
 *   node scripts/audio/generate-sfx.mjs <outDir> [--mp3 <ffmpegPath>]
 *
 * Writes mono 16-bit WAVs to <outDir>. With --mp3 it also encodes each one to
 * MP3 (public/assets/audio/sfx) using the given ffmpeg binary.
 *
 * Runs are deterministic (seeded), so the same script always yields the same
 * files. Change a seed or a parameter and re-run to taste.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const TAU = Math.PI * 2;

// ───────────────────────────── helpers ─────────────────────────────

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const N = (sec) => Math.max(1, Math.round(sec * SR));
const zeros = (sec) => new Float32Array(N(sec));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function white(r, n) {
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = r() * 2 - 1;
  return x;
}

function pink(r, n) {
  const x = new Float32Array(n);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < n; i++) {
    const w = r() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    x[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return x;
}

function brown(r, n) {
  const x = new Float32Array(n);
  let last = 0;
  for (let i = 0; i < n; i++) {
    last = (last + 0.02 * (r() * 2 - 1)) / 1.02;
    x[i] = last * 3.5;
  }
  return x;
}

/** RBJ biquad. `fq` is a frequency in Hz or a function of the sample index. */
function filt(type, fq, q, x) {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  let b0 = 0, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
  for (let i = 0; i < x.length; i++) {
    if (i % 16 === 0) {
      const f = clamp(typeof fq === "function" ? fq(i) : fq, 20, SR * 0.45);
      const w0 = (TAU * f) / SR;
      const cos = Math.cos(w0);
      const alpha = Math.sin(w0) / (2 * q);
      let a0 = 1 + alpha;
      if (type === "lp") {
        b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2;
      } else if (type === "hp") {
        b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2;
      } else {
        b0 = alpha; b1 = 0; b2 = -alpha; // band-pass, 0 dB peak
      }
      a1 = (-2 * cos) / a0;
      a2 = (1 - alpha) / a0;
      b0 /= a0; b1 /= a0; b2 /= a0;
    }
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v;
    y[i] = v;
  }
  return y;
}

/** Oscillator with a constant or per-sample frequency (Hz). */
function osc(type, freq, n, phase = 0) {
  const y = new Float32Array(n);
  let ph = phase;
  for (let i = 0; i < n; i++) {
    ph += (typeof freq === "function" ? freq(i) : freq) / SR;
    const p = ph - Math.floor(ph);
    y[i] =
      type === "sine" ? Math.sin(TAU * p)
      : type === "saw" ? 2 * p - 1
      : type === "tri" ? 4 * Math.abs(p - 0.5) - 1
      : p < 0.5 ? 1 : -1;
  }
  return y;
}

/** Multiply by an envelope function of time in seconds. */
function shape(x, fn) {
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = x[i] * fn(i / SR);
  return y;
}

function mix(length, layers) {
  const out = zeros(length);
  for (const { x, gain = 1, at = 0 } of layers) {
    const o = Math.round(at * SR);
    for (let i = 0; i < x.length; i++) {
      const j = i + o;
      if (j >= 0 && j < out.length) out[j] += x[i] * gain;
    }
  }
  return out;
}

function fade(x, inS, outS) {
  const y = Float32Array.from(x);
  const a = N(inS), b = N(outS);
  for (let i = 0; i < a && i < y.length; i++) y[i] *= i / a;
  for (let i = 0; i < b && i < y.length; i++) y[y.length - 1 - i] *= i / b;
  return y;
}

const hold = (x, k) => {
  const y = new Float32Array(x.length);
  let v = 0;
  for (let i = 0; i < x.length; i++) {
    if (i % k === 0) v = x[i];
    y[i] = v;
  }
  return y;
};

const crush = (x, bits) => x.map((v) => Math.round(v * 2 ** bits) / 2 ** bits);
const reverse = (x) => Float32Array.from(x).reverse();
const peakOf = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9);

/** Small Schroeder reverb. `wet` is the tail's peak relative to the dry peak. */
function reverb(x, { room = 0.84, damp = 0.3, wet = 0.3, tail = 1.2 } = {}) {
  const outLen = x.length + N(tail);
  const input = new Float32Array(outLen);
  input.set(x);
  const w = new Float32Array(outLen);
  for (const T of [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) {
    const b = new Float32Array(T);
    let idx = 0, lp = 0;
    for (let i = 0; i < outLen; i++) {
      const y = b[idx];
      lp = y * (1 - damp) + lp * damp;
      b[idx] = input[i] * 0.015 + lp * room;
      w[i] += y;
      idx = (idx + 1) % T;
    }
  }
  for (const T of [556, 441, 341, 225]) {
    const b = new Float32Array(T);
    let idx = 0;
    for (let i = 0; i < outLen; i++) {
      const bo = b[idx], inp = w[i];
      w[i] = -inp + bo;
      b[idx] = inp + bo * 0.5;
      idx = (idx + 1) % T;
    }
  }
  const scale = (peakOf(x) * wet) / peakOf(w);
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) out[i] = (i < x.length ? x[i] : 0) + w[i] * scale;
  return out;
}

/** Scale to a target mean (RMS) level, never exceeding the peak ceiling. */
function level(x, { mean, peak }) {
  let ss = 0;
  for (const v of x) ss += v * v;
  const rms = Math.sqrt(ss / x.length) || 1e-9;
  const gMean = mean === undefined ? Infinity : 10 ** (mean / 20) / rms;
  const gPeak = 10 ** (peak / 20) / peakOf(x);
  const g = Math.min(gMean, gPeak);
  return x.map((v) => v * g);
}

function writeWav(file, x) {
  const n = x.length;
  const b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + n * 2, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(clamp(Math.round(x[i] * 32767), -32768, 32767), 44 + i * 2);
  fs.writeFileSync(file, b);
}

// ───────────────────────────── building blocks ─────────────────────────────

/** A single mechanical click: a short band-passed noise burst. */
function click(seed, { f = 2400, q = 3, tau = 0.006, len = 0.05, gain = 1 } = {}) {
  const x = filt("bp", f, q, white(rng(seed), N(len)));
  return shape(x, (t) => Math.exp(-t / tau) * gain);
}

/** Sine with an exponential pitch drop, for thumps and booms. */
function thump(f0, f1, dur, tau) {
  const n = N(dur);
  const y = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (TAU * (f1 + (f0 - f1) * Math.exp(-t / (tau * 0.35)))) / SR;
    y[i] = Math.sin(ph) * Math.exp(-t / tau);
  }
  return y;
}

/** Sum of damped sines — a struck-metal tone. */
function ring(freqs, amps, taus, dur) {
  const out = zeros(dur);
  freqs.forEach((f, k) => {
    const s = shape(osc("sine", f, out.length), (t) => Math.exp(-t / taus[k]) * amps[k]);
    for (let i = 0; i < out.length; i++) out[i] += s[i];
  });
  return out;
}

const sweep = (f0, f1, dur, curve = 1) => (i) => f0 + (f1 - f0) * Math.pow(clamp(i / SR / dur, 0, 1), curve);

// ───────────────────────────── the sounds ─────────────────────────────

/** 12 short bursts for random UI accents: shutters, static puffs, glitches, squelches. */
function shutter(i) {
  const seed = 1000 + i * 7;
  const r = rng(seed);
  if (i < 4) {
    // Mechanical double click.
    const a = click(seed, { f: 2200 + r() * 900, q: 3, tau: 0.005, len: 0.06 });
    const b = click(seed + 50, { f: 1500 + r() * 600, q: 2.5, tau: 0.007, len: 0.08, gain: 0.8 });
    const body = thump(190, 110, 0.09, 0.02);
    const gap = 0.045 + r() * 0.05;
    const x = mix(0.26, [
      { x: a }, { x: body, gain: 0.5 },
      { x: b, at: gap }, { x: body, gain: 0.35, at: gap },
    ]);
    return fade(reverb(x, { wet: 0.12, tail: 0.12, room: 0.6 }), 0.001, 0.02);
  }
  if (i < 7) {
    // Static puff with random gating.
    let x = filt("hp", 1200 + r() * 800, 0.7, white(r, N(0.22 + r() * 0.2)));
    const step = N(0.004);
    let g = 1;
    for (let k = 0; k < x.length; k++) {
      if (k % step === 0) g = r() < 0.7 ? 1 : 0.2;
      x[k] *= g;
    }
    return fade(shape(x, (t) => Math.exp(-t / 0.08)), 0.002, 0.03);
  }
  if (i < 10) {
    // Digital crunch: sample-and-hold noise, stuttered.
    let x = hold(white(r, N(0.3)), 8 + Math.floor(r() * 30));
    x = filt("bp", 900 + r() * 2500, 1.2, x);
    x = crush(x, 4);
    const rate = 25 + r() * 30;
    return fade(shape(x, (t) => Math.exp(-t / 0.12) * (Math.sin(TAU * rate * t) > -0.2 ? 1 : 0.1)), 0.002, 0.04);
  }
  // Tape squelch: a swept band of noise.
  const x = filt("bp", sweep(700, 3200, 0.3), 3, white(r, N(0.36)));
  return fade(shape(x, (t) => Math.min(1, t / 0.01) * Math.exp(-t / 0.12)), 0.002, 0.04);
}

/** Film winding. 'open' accelerates and rises; 'close' slows and falls. */
function winding(dir) {
  const open = dir === "open";
  const out = zeros(0.62);
  const n = 8;
  let t = 0.005;
  let interval = open ? 0.08 : 0.022;
  const factor = open ? 0.8 : 1.25;
  for (let k = 0; k < n; k++) {
    const prog = k / (n - 1);
    const f = open ? 1500 + prog * 1800 : 3300 - prog * 1800;
    const gain = 0.7 + 0.3 * (open ? prog : 1 - prog);
    const c = click(2000 + k + (open ? 0 : 100), { f, q: 3.5, tau: 0.004, len: 0.04, gain });
    const th = thump(160, 110, 0.05, 0.012);
    const o = Math.round(t * SR);
    for (let i = 0; i < c.length; i++) out[o + i] += c[i];
    for (let i = 0; i < th.length; i++) out[o + i] += th[i] * 0.25;
    t += interval;
    interval *= factor;
  }
  // A faint spring "zing" over the run.
  const zing = shape(osc("sine", sweep(open ? 2200 : 3400, open ? 3400 : 2200, 0.4), N(0.4)), (t2) =>
    Math.sin((Math.PI * t2) / 0.4) * 0.06,
  );
  for (let i = 0; i < zing.length; i++) out[i] += zing[i];
  return fade(reverb(out, { wet: 0.1, tail: 0.1, room: 0.55 }), 0.001, 0.03);
}

/** Modal opening: a soft swell that peaks with a low thump. */
function modalOpen() {
  const r = rng(31);
  const d = 1.9;
  const n = N(d);
  let noise = filt("bp", (i) => 180 + Math.pow(Math.min(1, i / SR / 0.95), 2) * 2600, 1.4, pink(r, n));
  noise = shape(noise, (t) => (t < 0.95 ? Math.pow(t / 0.95, 2.2) : Math.exp(-(t - 0.95) / 0.28)));
  const tones = [[196, 0.5], [207.65, 0.35], [392, 0.18]].map(([f, a]) =>
    shape(osc("sine", f, n), (t) => a * (t < 0.95 ? Math.pow(t / 0.95, 1.6) : Math.exp(-(t - 0.95) / 0.5))),
  );
  const x = mix(d, [
    { x: noise, gain: 1 },
    ...tones.map((tone) => ({ x: tone, gain: 0.5 })),
    { x: thump(95, 45, 0.6, 0.18), gain: 0.8, at: 0.95 },
  ]);
  return fade(reverb(x, { wet: 0.35, tail: 1.0 }), 0.01, 0.3);
}

/** Modal closing: the same swell falling away. */
function modalClose() {
  const r = rng(32);
  const d = 1.5;
  const n = N(d);
  let noise = filt("bp", (i) => 2400 * Math.exp(-(i / SR) * 3) + 140, 1.4, pink(r, n));
  noise = shape(noise, (t) => Math.min(1, t / 0.005) * Math.exp(-t / 0.45));
  const tones = [[196, 0.4], [207.65, 0.3]].map(([f, a]) => shape(osc("sine", f, n), (t) => a * Math.exp(-t / 0.4)));
  const x = mix(d, [
    { x: noise },
    ...tones.map((tone) => ({ x: tone, gain: 0.5 })),
    { x: thump(70, 38, 0.7, 0.22), gain: 0.8 },
  ]);
  return fade(reverb(x, { wet: 0.3, tail: 0.8 }), 0.003, 0.3);
}

/** Enter / start: a deep boom with a long metallic ring. */
function gameStart() {
  const r = rng(61);
  const d = 4.5;
  const boom = thump(78, 31, 2.2, 0.7);
  const hit = shape(filt("lp", 380, 0.8, brown(r, N(1.6))), (t) => Math.exp(-t / 0.35));
  const metal = ring([138.6, 321.6, 536.4, 777.7, 1025.6], [0.5, 0.4, 0.28, 0.18, 0.1], [2.2, 1.6, 1.1, 0.8, 0.5], 4.4);
  const air = shape(filt("hp", 3000, 0.7, pink(r, N(3.2))), (t) => Math.exp(-t / 0.6) * 0.12);
  // Everything is allowed to die away before the reverb, so nothing is cut off.
  const dry = fade(mix(d, [{ x: boom }, { x: hit, gain: 0.7 }, { x: metal, gain: 0.45, at: 0.04 }, { x: air, at: 0.1 }]), 0.002, 1.4);
  return fade(reverb(dry, { room: 0.88, wet: 0.4, tail: 2.0 }), 0, 0.8);
}

/** Enter with sound: static surges up, cuts, and a signal-lock tone rings. */
function homeEnter() {
  const r = rng(81);
  const d = 1.7;
  const n = N(d);
  let surge = filt("bp", (i) => 250 + Math.pow(Math.min(1, i / SR / 0.9), 1.6) * 5000, 2, white(r, n));
  surge = shape(surge, (t) => (t < 0.9 ? Math.pow(t / 0.9, 1.5) : 0));
  const lock = [[1318.5, 0.35], [659.3, 0.25]].map(([f, a]) =>
    shape(osc("sine", f, N(0.8)), (t) => a * Math.min(1, t / 0.004) * Math.exp(-t / 0.18)),
  );
  const x = mix(d, [{ x: surge }, ...lock.map((l) => ({ x: l, at: 0.9 }))]);
  return fade(reverb(x, { wet: 0.3, tail: 0.9 }), 0.01, 0.4);
}

/**
 * Loader loop. All periodic parts have a whole number of cycles in L seconds
 * and the noise is cross-faded onto itself, so the loop region is exactly
 * seamless. The file carries 50 ms of the cycle on each side (the engine
 * loops the 8.0 s between them).
 */
const LOOP_LEN = 8;
function loaderLoop() {
  const L = LOOP_LEN, XF = 0.6, W = 0.5, LEAD = 0.05;
  const r = rng(77);
  const nCyc = N(L);

  // Periodic drone (frequencies are multiples of 1/L).
  const droneAt = (t) => {
    const trem = 1 + 0.25 * Math.sin(TAU * 0.25 * t);
    return (
      (0.5 * Math.sin(TAU * 55 * t) + 0.45 * Math.sin(TAU * 55.5 * t) + 0.15 * Math.sin(TAU * 82.5 * t)) * trem
    );
  };
  const droneRaw = new Float32Array(nCyc + N(W));
  for (let i = 0; i < droneRaw.length; i++) droneRaw[i] = Math.tanh(droneAt(i / SR - W) * 1.5);
  const drone = filt("lp", 400, 0.7, droneRaw).slice(N(W), N(W) + nCyc);

  // Cyclic grain flutter: small noise ticks wrapped around the loop.
  const flutter = zeros(L);
  const grains = Math.round(14 * L);
  for (let g = 0; g < grains; g++) {
    const at = Math.floor(r() * nCyc);
    const grain = shape(filt("bp", 1000 + r() * 4000, 4, white(r, N(0.004))), (t) => Math.exp(-t / 0.0012) * (0.1 + r() * 0.12));
    for (let i = 0; i < grain.length; i++) flutter[(at + i) % nCyc] += grain[i];
  }

  // Noise beds: generated longer, then cross-faded tail-into-head.
  const bedLen = nCyc + N(XF) + N(W);
  const air = filt("bp", 1800, 1, pink(r, bedLen));
  const rumble = filt("lp", 120, 0.7, brown(r, bedLen));
  const bedsRaw = new Float32Array(bedLen);
  for (let i = 0; i < bedLen; i++) {
    const t = i / SR - W;
    bedsRaw[i] = air[i] * 0.05 * (1 + 0.5 * Math.sin(TAU * 0.375 * t)) + rumble[i] * 0.5;
  }
  const beds = new Float32Array(nCyc);
  const xf = N(XF);
  for (let i = 0; i < nCyc; i++) {
    const src = i + N(W);
    if (i < xf) {
      const a = Math.sin((i / xf) * Math.PI * 0.5);
      const b = Math.cos((i / xf) * Math.PI * 0.5);
      beds[i] = bedsRaw[src] * a + bedsRaw[src + nCyc] * b;
    } else beds[i] = bedsRaw[src];
  }

  const cyc = new Float32Array(nCyc);
  for (let i = 0; i < nCyc; i++) cyc[i] = drone[i] * 0.6 + flutter[i] + beds[i];

  const lead = N(LEAD);
  const out = new Float32Array(nCyc + lead * 2);
  for (let k = 0; k < out.length; k++) out[k] = cyc[(((k - lead) % nCyc) + nCyc) % nCyc];
  return out;
}

// Random "scare" accents, played now and then in the background.
const scares = [
  // Short stingers
  (r) => {
    const x = shape(filt("bp", (i) => 400 + Math.pow(i / SR / 1.4, 2) * 5200, 2.5, white(r, N(1.5))), (t) =>
      Math.pow(Math.min(1, t / 1.2), 1.6) * (t < 1.2 ? 1 : Math.exp(-(t - 1.2) / 0.08)) * (Math.sin(TAU * (8 + t * 20) * t) > -0.3 ? 1 : 0.15),
    );
    return reverb(x, { wet: 0.25, tail: 0.5 });
  },
  (r) => {
    const x = shape(filt("bp", (i) => 5200 * Math.exp(-(i / SR) * 2.2) + 350, 3, hold(white(r, N(1.4)), 5)), (t) => Math.exp(-t / 0.55) * Math.min(1, t / 0.004));
    return reverb(x, { wet: 0.2, tail: 0.6 });
  },
  (r) => {
    let fc = 1800;
    const walk = new Float32Array(N(1.6));
    for (let i = 0; i < walk.length; i++) { fc = clamp(fc + (r() - 0.5) * 60, 500, 5000); walk[i] = fc; }
    const x = shape(filt("bp", (i) => walk[i], 8, white(r, walk.length)), (t) => Math.min(1, t / 0.1) * Math.exp(-t / 0.9) * (0.7 + 0.3 * Math.sin(TAU * 3 * t)));
    return reverb(x, { wet: 0.2, tail: 0.5 });
  },
  (r) => {
    const n = N(1.5);
    const s = filt("bp", (i) => 600 + 900 * Math.sin((Math.PI * i) / n), 6, osc("saw", (i) => 170 + 8 * Math.sin((TAU * 7 * i) / SR) + 60 * (i / n), n));
    const nz = filt("bp", 1800, 2, white(r, n));
    const x = shape(mix(1.5, [{ x: s }, { x: nz, gain: 0.3 }]), (t) => Math.min(1, t / 0.1) * Math.exp(-t / 0.6));
    return reverb(x, { wet: 0.3, tail: 0.5 });
  },
  (r) => {
    const burst = shape(filt("bp", 3000, 1.5, white(r, N(0.06))), (t) => Math.exp(-t / 0.02));
    return reverse(reverb(burst, { room: 0.9, wet: 1.2, tail: 1.3 }));
  },
  // Low drones
  (r) => {
    const d = 5.5, n = N(d);
    const subs = mix(d, [
      { x: osc("sine", 41, n), gain: 0.6 },
      { x: osc("sine", 42.3, n), gain: 0.5 },
      { x: filt("lp", 90, 0.7, brown(r, n)), gain: 0.7 },
      { x: filt("bp", 300, 1, pink(r, n)), gain: 0.15 },
    ]);
    const x = shape(subs, (t) => Math.pow(Math.sin((Math.PI * t) / d), 2));
    return fade(reverb(x, { wet: 0.2, tail: 0.5 }), 0.1, 0.5);
  },
  () => {
    const d = 6, n = N(d);
    const notes = [[110, 0.4], [116.54, 0.35], [123.47, 0.3], [164.81, 0.2], [174.61, 0.15]];
    const x = mix(d, notes.map(([f, a], k) => ({
      x: shape(osc("sine", f, n), (t) => a * (1 + 0.3 * Math.sin(TAU * (0.2 + k * 0.07) * t)) * Math.min(1, t / 1.5) * Math.exp(-Math.max(0, t - 2.5) / 1.8)),
    })));
    return fade(reverb(filt("lp", 1800, 0.7, x), { wet: 0.45, tail: 1.5 }), 0.1, 0.8);
  },
  (r) => {
    const d = 5, n = N(d);
    const exc = mix(d, [
      { x: osc("saw", (i) => 98 + 4 * Math.sin((TAU * 0.4 * i) / SR), n), gain: 0.5 },
      { x: white(r, n), gain: 0.12 },
    ]);
    let res = mix(d, [220, 587, 1240].map((f, k) => ({ x: filt("bp", f, 25, exc), gain: [1, 0.7, 0.4][k] })));
    res = shape(res, (t) => Math.min(1, t / 1.6) * Math.exp(-Math.max(0, t - 2) / 1.2));
    return fade(reverb(res, { wet: 0.4, tail: 1.2 }), 0.05, 0.6);
  },
  () => {
    const d = 5, P = 1.154;
    const beat = zeros(d);
    for (let k = 0; k < 4; k++) {
      const lub = thump(62, 42, 0.5, 0.12);
      const dub = thump(55, 40, 0.5, 0.1);
      const a = Math.round(k * P * SR), b = Math.round((k * P + 0.28) * SR);
      for (let i = 0; i < lub.length; i++) if (a + i < beat.length) beat[a + i] += lub[i];
      for (let i = 0; i < dub.length; i++) if (b + i < beat.length) beat[b + i] += dub[i] * 0.65;
    }
    return fade(reverb(filt("lp", 200, 0.7, beat), { wet: 0.35, tail: 1.8 }), 0.01, 0.8);
  },
  // Textures
  (r) => {
    const d = 4, n = N(d);
    const src = pink(r, n);
    const voiced = mix(d, [[500, 4, 1], [1500, 5, 0.7], [2800, 6, 0.4]].map(([f, q, g]) => ({ x: filt("bp", f, q, src), gain: g })));
    const starts = [0.2, 1.0, 1.9, 2.8].map((s) => s + (r() - 0.5) * 0.1);
    const x = shape(voiced, (t) => starts.reduce((m, s) => Math.max(m, t > s && t < s + 0.55 ? Math.pow(Math.sin((Math.PI * (t - s)) / 0.55), 2) : 0), 0));
    return fade(reverb(x, { wet: 0.35, tail: 1.2 }), 0.02, 0.5);
  },
  (r) => {
    const d = 3.6, n = N(d);
    const jitter = new Float32Array(n);
    let j = 0;
    for (let i = 0; i < n; i++) { j = clamp(j + (r() - 0.5) * 0.6, -8, 8); jitter[i] = j; }
    const s = filt("bp", (i) => 350 + 600 * Math.sin((Math.PI * i) / n), 4, osc("saw", (i) => 75 + 25 * Math.sin((TAU * 0.7 * i) / SR) + jitter[i], n));
    let g = 0.5;
    const slip = Math.round(SR / 14);
    const x = shape(s, (t) => { const i = Math.floor(t * SR); if (i % slip === 0) g = 0.3 + r() * 0.7; return g * Math.sin((Math.PI * t) / d); });
    return fade(reverb(x, { wet: 0.25, tail: 0.8 }), 0.05, 0.4);
  },
  (r) => {
    const d = 5;
    const srcLen = N(2);
    const source = mix(2, [[110, 1], [116.54, 0.8], [164.81, 0.5], [233.08, 0.4]].map(([f, a]) => ({ x: osc("sine", f, srcLen), gain: a })));
    const out = zeros(d);
    let t = 0.05;
    while (t < d - 0.2) {
      const density = 5 + 35 * Math.sin((Math.PI * t) / d);
      t += 1 / density * (0.5 + r());
      const rate = [0.5, 0.75, 1, 1.5][Math.floor(r() * 4)];
      const start = Math.floor(r() * (srcLen - N(0.2)));
      const len = N(0.06);
      const o = Math.round(t * SR);
      for (let i = 0; i < len && o + i < out.length; i++) {
        const w = 0.5 - 0.5 * Math.cos((TAU * i) / len);
        out[o + i] += source[(start + Math.floor(i * rate)) % srcLen] * w * 0.5;
      }
    }
    return fade(reverb(out, { wet: 0.4, tail: 1.2 }), 0.05, 0.6);
  },
  (r) => {
    const d = 5, n = N(d);
    const wow = (i) => 196 * (1 + 0.015 * Math.sin((TAU * 0.8 * i) / SR) + 0.004 * Math.sin((TAU * 9 * i) / SR));
    const tone = mix(d, [{ x: osc("sine", wow, n) }, { x: osc("sine", (i) => wow(i) * 2, n), gain: 0.3 }, { x: filt("hp", 4000, 0.7, pink(r, n)), gain: 0.05 }]);
    const x = shape(filt("lp", 2500, 0.7, tone), (t) => Math.min(1, t / 1) * Math.exp(-Math.max(0, t - 1.5) / 1.4));
    return fade(reverb(x, { wet: 0.3, tail: 1 }), 0.05, 0.6);
  },
  (r) => {
    const d = 4.5;
    const layers = [];
    for (let k = 0; k < 24; k++) {
      const f = 1800 + r() * 4200, start = r() * 2.5, len = 0.8 + r() * 1.6;
      layers.push({ x: shape(osc("sine", f, N(len)), (t) => Math.pow(Math.sin((Math.PI * t) / len), 2) * 0.12), at: start });
    }
    return fade(reverb(filt("lp", 7000, 0.7, mix(d, layers)), { wet: 0.5, tail: 1.5 }), 0.05, 0.8);
  },
];

// ───────────────────────────── render ─────────────────────────────

const LEVELS = {
  loop: { mean: -21, peak: -2 },
  modalOpen: { mean: -28, peak: -10 },
  modalClose: { mean: -28, peak: -10 },
  winding: { peak: -14 },
  start: { mean: -23, peak: -3 },
  enter: { mean: -22, peak: -6 },
  shutter: { peak: -3 },
  scareHigh: { mean: -21, peak: -8 },
  scareLow: { mean: -22, peak: -10 },
  scareTex: { mean: -26, peak: -9 },
};

/** 1 ms in / 20 ms out so no sample can start or end on a click. */
const finish = (x) => fade(x, 0.001, 0.02);

function build() {
  const files = {};
  files["loader-loop"] = level(loaderLoop(), LEVELS.loop);
  files["modal-open"] = level(modalOpen(), LEVELS.modalOpen);
  files["modal-close"] = level(modalClose(), LEVELS.modalClose);
  files["devlog-open"] = level(winding("open"), LEVELS.winding);
  files["devlog-close"] = level(winding("close"), LEVELS.winding);
  files["game-start"] = level(gameStart(), LEVELS.start);
  files["home-enter"] = level(homeEnter(), LEVELS.enter);
  for (let i = 0; i < 12; i++) files[`shutter-${String(i + 1).padStart(2, "0")}`] = level(shutter(i), LEVELS.shutter);
  scares.forEach((fn, i) => {
    const cls = i < 5 ? LEVELS.scareHigh : i < 9 ? LEVELS.scareLow : LEVELS.scareTex;
    files[`scare-${String(i + 1).padStart(2, "0")}`] = level(fn(rng(5000 + i * 13)), cls);
  });
  for (const k of Object.keys(files)) if (k !== "loader-loop") files[k] = finish(files[k]);
  return files;
}

const [outDir, flag, ffmpeg] = process.argv.slice(2);
if (!outDir) {
  console.error("usage: node generate-sfx.mjs <outDir> [--mp3 <ffmpegPath>]");
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

for (const [name, x] of Object.entries(build())) {
  const wav = path.join(outDir, `${name}.wav`);
  writeWav(wav, x);
  const ss = x.reduce((a, v) => a + v * v, 0);
  console.log(
    `${name.padEnd(14)} ${(x.length / SR).toFixed(2).padStart(5)}s  mean ${(20 * Math.log10(Math.sqrt(ss / x.length) || 1e-9)).toFixed(1)} dB  peak ${(20 * Math.log10(peakOf(x))).toFixed(1)} dB`,
  );
  if (flag === "--mp3" && ffmpeg) {
    const mp3Dir = path.join(outDir, "mp3");
    fs.mkdirSync(mp3Dir, { recursive: true });
    const r = spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-q:a", "3", path.join(mp3Dir, `${name}.mp3`)]);
    if (r.status !== 0) console.error(`  ffmpeg failed for ${name}: ${r.stderr}`);
  }
}
