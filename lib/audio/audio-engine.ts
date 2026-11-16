/**
 * SIGNAL — SouthLight's procedural audio identity.
 *
 * The studio's "Dark Horror Ambience" track is the music bed; the
 * synthesised layers below sit under it as texture. Studio-supplied
 * recordings (logged in docs/ASSET_LICENSES.md) are decoded lazily on
 * first enable. Cue map:
 *   appear  → a modal opens        denied → a modal closes
 *   sting   → a link is followed   tape   → loading screen only
 *   devlogOpen/Close → devlog clips play and close
 *   gameStart → enter/explore      homeEnter → enter-with-sound transition
 *
 * Graph:
 *   drone ─┐
 *   env   ─┤
 *   metal ─┼─► ambientBus ─► tone (lowpass) ─┐
 *   hiss  ─┤                                ├─► master ─► destination
 *   music ─┘          ui sounds ─► uiBus ───┤
 *   score ─► scoreBus (ambience, unfiltered) ─┘   master ─► limiter ─► output (volume)
 *                      reverb send ─────────┘
 */

import type { SectionId } from "@/lib/site-config";

export type UiSound =
  | "enable"
  | "hover"
  | "nav"
  | "press"
  | "menu"
  | "transition"
  | "logo"
  | "appear"
  | "sting"
  | "denied"
  | "shutter"
  | "camNoise"
  | "modalOpen"
  | "modalClose"
  | "devlogOpen"
  | "devlogClose"
  | "gameStart"
  | "homeEnter"
  | "stick"
  | "glitch"
  | "glitchBig";

const SAMPLES = {
  appear: "/assets/audio/interactions/appearance.mp3",
  sting: "/assets/audio/interactions/horror-sting.mp3",
  denied: "/assets/audio/interactions/denied.mp3",
  tape: "/assets/audio/menu/sfx_menu_10_795b9ca1.wav",
  /** "Dark Horror Ambience" — the site's music bed. */
  score: "/assets/audio/music/dark-horror-ambience.mp3",
  modalOpen: "/assets/audio/menu/sfx_granu_1.wav",
  modalClose: "/assets/audio/menu/sfx_granu_2.wav",
  /** Devlog clip opens: the camera winding forward. */
  devlogOpen: "/assets/audio/camera/camera-selfwinding-rvrs_01-04.wav",
  /** Devlog clip closes: the camera winding back. */
  devlogClose: "/assets/audio/camera/camera-selfwinding-03.wav",
  gameStart: "/assets/audio/menu/start-game.wav",
  /** Entering the site with sound, layered over the start cue. */
  homeEnter: "/assets/audio/camera/sfx_cam_noise_high_1.wav",
} as const;
type SampleName = keyof typeof SAMPLES;

const SHUTTER_PATHS = Array.from({ length: 12 }, (_, i) => `/assets/audio/camera/cam_noise_${i + 1}.wav`);

const SCARE_PATHS = [
  "/assets/audio/camera/sfx_cam_noise_high_1.wav",
  "/assets/audio/camera/sfx_cam_noise_high_2.wav",
  "/assets/audio/camera/sfx_cam_noise_high_3.wav",
  "/assets/audio/camera/sfx_cam_noise_high_4.wav",
  "/assets/audio/camera/sfx_cam_noise_high_5.wav",
  "/assets/audio/camera/sfx_cam_noise_low_1.wav",
  "/assets/audio/camera/sfx_cam_noise_low_2.wav",
  "/assets/audio/camera/sfx_cam_noise_low_3.wav",
  "/assets/audio/camera/sfx_cam_noise_low_4.wav",
  "/assets/audio/camera/sfx_cam_noise_low_5.wav",
  "/assets/audio/camera/sfx_cam_noise_low_6.wav",
  "/assets/audio/menu/sfx_granu_1.wav",
  "/assets/audio/menu/sfx_granu_3.wav",
  "/assets/audio/menu/sfx_granu_5.wav",
  "/assets/audio/menu/sfx_granu_7.wav",
  "/assets/audio/menu/sfx_granu_9.wav",
  "/assets/audio/menu/sfx_granu_11.wav",
  "/assets/audio/menu/sfx_granu_13.wav",
  "/assets/audio/menu/sfx_granu_15.wav",
];

type SectionMix = {
  drone: number;
  env: number;
  hiss: number;
  metal: number;
  music: number;
  score: number;
  tone: number; // lowpass cutoff, Hz
};

const SECTION_MIX: Record<SectionId, SectionMix> = {
  top: { drone: 0.14, env: 0.08, hiss: 0.02, metal: 0.14, music: 0.02, score: 1, tone: 9000 },
  studio: { drone: 0.1, env: 0.06, hiss: 0.02, metal: 0.07, music: 0.03, score: 1, tone: 9000 },
  project: { drone: 0.2, env: 0.12, hiss: 0.04, metal: 0.24, music: 0, score: 0.95, tone: 7000 },
  philosophy: { drone: 0.08, env: 0.05, hiss: 0.02, metal: 0.05, music: 0.03, score: 1, tone: 9000 },
  contact: { drone: 0.07, env: 0.04, hiss: 0.02, metal: 0.03, music: 0.01, score: 0.85, tone: 5000 },
};

const MAX_VOICES = 6;
/** Makeup gain on the ambience bus so the track sits forward in the mix. */
const SCORE_GAIN = 1.6;
/** Level of the synthesised texture layers (drone, wind, metal, static, bells). */
const TEXTURE_GAIN = 0.35;
/** Level of the one-shot UI/SFX bus (clicks, camera, modal cues, stingers). */
const UI_GAIN = 0.5;
/** How far the bed and SFX fall while another source (video, OST) owns the mix. */
const BED_DUCK = 0.12;
const SFX_DUCK = 0.3;

const UI_MIN_INTERVAL: Partial<Record<UiSound, number>> = { hover: 90, nav: 70, stick: 140, glitch: 700, glitchBig: 3500 };

// Sparse, slightly dissonant pitch set (Hz) for the musical bed.
const BED_NOTES = [110, 130.81, 146.83, 155.56, 196, 207.65, 233.08];

export class AudioEngine {
  private ctx: AudioContext;
  private master: GainNode;
  private ambientBus: GainNode;
  private scoreBus: GainNode;
  private output: GainNode;
  private tone: BiquadFilterNode;
  private uiBus: GainNode;
  private reverbSend: GainNode;
  private layers: Record<"drone" | "env" | "hiss" | "metal" | "music" | "score", GainNode>;
  private tapeVoice: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private wantLoaderTape = false;
  private samples = new Map<SampleName, AudioBuffer>();
  private samplesLoading: Promise<void> | null = null;
  private samplesReady = false;
  private shutterBuffers: AudioBuffer[] = [];
  private scareBuffers: AudioBuffer[] = [];
  private scareTimer: number | null = null;
  private duckSources = new Set<string>();
  private ducked = false;
  private noise: AudioBuffer;
  private volume = 0.6;
  private enabled = false;
  private lastUi = new Map<UiSound, number>();
  private timers: number[] = [];
  private section: SectionId = "top";
  /** One-shot voices currently sounding; capped to keep the graph light. */
  private voices = 0;

  constructor() {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    // "playback" trades a few ms of latency for larger audio buffers, which
    // prevents dropouts when the main thread is busy with WebGL and GSAP.
    this.ctx = new Ctx({ latencyHint: "playback" });
    const c = this.ctx;

    // Soft limiter so stacked layers never clip (clipping reads as crackle).
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 8;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;

    // Volume and on/off fades live AFTER the limiter. Applied before it, the
    // 12:1 compression flattened most slider moves into near-silence changes.
    this.output = c.createGain();
    this.output.gain.value = 0;
    limiter.connect(this.output).connect(c.destination);

    this.master = c.createGain();
    this.master.gain.value = 1;
    this.master.connect(limiter);

    const reverb = c.createConvolver();
    reverb.buffer = this.makeImpulse(2.8, 2.8);
    this.reverbSend = c.createGain();
    this.reverbSend.gain.value = 0.3;
    this.reverbSend.connect(reverb).connect(this.master);

    this.tone = c.createBiquadFilter();
    this.tone.type = "lowpass";
    this.tone.frequency.value = 2400;
    this.tone.Q.value = 0.3;
    this.tone.connect(this.master);

    this.ambientBus = c.createGain();
    // Synth textures sit well under the ambience track.
    this.ambientBus.gain.value = TEXTURE_GAIN;
    this.ambientBus.connect(this.tone);

    // The ambience track leads: its own bus, unfiltered, with makeup gain.
    this.scoreBus = c.createGain();
    this.scoreBus.gain.value = SCORE_GAIN;
    this.scoreBus.connect(this.master);

    this.uiBus = c.createGain();
    this.uiBus.gain.value = UI_GAIN;
    this.uiBus.connect(this.master);

    this.noise = this.makeNoise(4);

    const layer = () => {
      const g = c.createGain();
      g.gain.value = 0;
      g.connect(this.ambientBus);
      return g;
    };
    this.layers = { drone: layer(), env: layer(), hiss: layer(), metal: layer(), music: layer(), score: layer() };
    this.layers.score.disconnect();
    this.layers.score.connect(this.scoreBus);
    this.layers.music.connect(this.reverbSend);
    this.layers.metal.connect(this.reverbSend);

    this.buildDrone();
    this.buildEnvironment();
    this.buildHiss();
  }

  // ───────────── public API ─────────────

  /** True when the browser let the context start without a user gesture. */
  get canAutoplay() {
    return this.ctx.state === "running";
  }

  async enable() {
    if (this.ctx.state === "suspended") await this.ctx.resume();
    this.enabled = true;
    void this.loadSamples();
    this.ramp(this.output.gain, this.volume, 1.4);
    this.applySection(this.section, 2.5);
    this.scheduleMetal();
    this.scheduleMusic();
    this.scheduleRandomScare();
    this.play("enable", true);
  }

  /**
   * Warms the sample cache before the first gesture. Decoding works while the
   * context is still suspended, so the first cue plays instantly instead of
   * waiting on a network round-trip and decode.
   */
  preload() {
    void this.loadSamples();
  }

  disable() {
    this.enabled = false;
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
    if (this.scareTimer) {
      window.clearTimeout(this.scareTimer);
      this.scareTimer = null;
    }
    this.ramp(this.output.gain, 0, 0.9);
    const ctx = this.ctx;
    window.setTimeout(() => {
      if (!this.enabled && ctx.state === "running") void ctx.suspend();
    }, 1600);
  }

  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v));
    if (this.enabled) this.ramp(this.output.gain, this.volume, 0.12);
  }

  setSection(id: SectionId) {
    if (id === this.section) return;
    const prev = this.section;
    this.section = id;
    if (!this.enabled) return;
    this.applySection(id, 3);
    if (id === "project" || prev === "project") this.play("transition", true);
  }

  play(sound: UiSound, force = false) {
    if (!this.enabled && !force) return;
    if (this.voices >= MAX_VOICES && sound !== "enable") return;
    const now = performance.now();
    const gap = UI_MIN_INTERVAL[sound] ?? 40;
    if (now - (this.lastUi.get(sound) ?? 0) < gap) return;
    this.lastUi.set(sound, now);

    switch (sound) {
      case "hover":
        return this.click(3200, 0.03, 0.05);
      case "nav":
        return this.click(5200, 0.02, 0.06);
      case "press":
        return this.impact(0.14);
      case "menu":
        return this.click(900, 0.08, 0.12);
      case "enable":
        return this.pulse();
      case "transition":
        return this.swell();
      case "logo":
        return this.metalHit(0.25);
      case "appear":
        return this.playSample("appear", 0.55);
      case "sting":
        return this.playSample("sting", 0.45);
      case "denied":
        return this.playSample("denied", 0.35);
      case "shutter":
      case "camNoise":
        return this.playShutter();
      case "modalOpen":
        return this.playSample("modalOpen", 0.55);
      case "modalClose":
        return this.playSample("modalClose", 0.45);
      case "devlogOpen":
        return this.playSample("devlogOpen", 0.55);
      case "devlogClose":
        return this.playSample("devlogClose", 0.5);
      case "gameStart":
        return this.playSample("gameStart", 0.65);
      case "homeEnter":
        return this.playSample("homeEnter", 0.45);
      case "stick":
        return this.stick();
      case "glitch":
        return this.glitchSound(false);
      case "glitchBig":
        return this.glitchSound(true);
    }
  }

  /** Lowers the site ambience and SFX while another source owns the mix.
   *  Callers pass a source id so overlapping audio (OST + devlog) releases
   *  the duck only when the last one stops. */
  duck(on: boolean, source = "default") {
    if (on) this.duckSources.add(source);
    else this.duckSources.delete(source);
    const ducked = this.duckSources.size > 0;
    if (ducked === this.ducked) return;
    this.ducked = ducked;
    this.ramp(this.ambientBus.gain, ducked ? TEXTURE_GAIN * BED_DUCK : TEXTURE_GAIN, ducked ? 0.4 : 1.2);
    this.ramp(this.scoreBus.gain, ducked ? SCORE_GAIN * BED_DUCK : SCORE_GAIN, ducked ? 0.4 : 1.2);
    this.ramp(this.uiBus.gain, ducked ? UI_GAIN * SFX_DUCK : UI_GAIN, ducked ? 0.4 : 1.1);
  }

  destroy() {
    this.disable();
    void this.ctx.close();
  }

  // ───────────── samples ─────────────

  private loadSamples() {
    this.samplesLoading ??= (async () => {
      // Essential cues first (interactions, devlog camera, start/home).
      const names = Object.keys(SAMPLES) as SampleName[];
      const buffers = await this.fetchBuffers(names.map((name) => SAMPLES[name]));
      names.forEach((name, i) => {
        const buf = buffers[i];
        if (buf) this.samples.set(name, buf);
      });

      this.startScore();
      this.samplesReady = true;
      if (this.wantLoaderTape) this.startLoaderTape();

      // Camera variants and scare cues are optional. Loading them after the
      // essentials keeps the first interaction immediate.
      window.setTimeout(() => void this.loadExtras(), 1200);
    })();
    return this.samplesLoading;
  }

  private async loadExtras() {
    const [shutters, scares] = await Promise.all([
      this.fetchBuffers(SHUTTER_PATHS, 4),
      this.fetchBuffers(SCARE_PATHS, 4),
    ]);
    this.shutterBuffers = shutters.filter((b): b is AudioBuffer => b !== null);
    this.scareBuffers = scares.filter((b): b is AudioBuffer => b !== null);
  }

  /** Fetch + decode in small batches so the main thread never stalls. */
  private async fetchBuffers(paths: string[], concurrency = 4) {
    const out: (AudioBuffer | null)[] = new Array(paths.length).fill(null);
    let next = 0;
    const worker = async () => {
      while (next < paths.length) {
        const i = next++;
        try {
          const res = await fetch(paths[i]);
          out[i] = await this.ctx.decodeAudioData(await res.arrayBuffer());
        } catch {
          // A missing sample only silences that cue.
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, paths.length) }, () => worker()));
    return out;
  }

  private playShutter() {
    if (this.shutterBuffers.length === 0) {
      return this.click(4200, 0.02, 0.08);
    }
    const buf = this.shutterBuffers[Math.floor(Math.random() * this.shutterBuffers.length)];
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = 0.5;
    src.connect(g).connect(this.uiBus);
    this.track(src);
    src.start();
  }

  private scheduleRandomScare() {
    if (!this.enabled) return;
    if (this.scareTimer) window.clearTimeout(this.scareTimer);
    // Interval between 22s and 50s
    const delay = 22000 + Math.random() * 28000;
    this.scareTimer = window.setTimeout(() => {
      if (!this.enabled) return;
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        this.playRandomScare();
      }
      this.scheduleRandomScare();
    }, delay);
  }

  private playRandomScare() {
    if (this.scareBuffers.length === 0) return;
    const buf = this.scareBuffers[Math.floor(Math.random() * this.scareBuffers.length)];
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = 0.22 + Math.random() * 0.08;
    src.connect(g).connect(this.ambientBus);
    this.track(src);
    src.start();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("ambient-scare", { detail: { duration: buf.duration } }));
    }
  }

  private loopSource(name: SampleName) {
    const buf = this.samples.get(name);
    if (!buf) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    // Skip MP3 encoder padding so the loop point doesn't click.
    src.loopStart = Math.min(0.05, buf.duration / 10);
    src.loopEnd = Math.max(src.loopStart, buf.duration - 0.05);
    return src;
  }

  /** The ambience runs continuously once loaded; the section mix sets its level. */
  private startScore() {
    const src = this.loopSource("score");
    if (!src) return;
    src.connect(this.layers.score);
    src.start(0, src.loopStart);
  }

  /** 8-bit loop for the loading screen's scrolling code, and nowhere else. */
  loaderTape(on: boolean) {
    this.wantLoaderTape = on;
    if (on) this.startLoaderTape();
    else this.stopLoaderTape();
  }

  private startLoaderTape() {
    if (this.tapeVoice || !this.enabled) return;
    const src = this.loopSource("tape");
    if (!src) return;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    src.connect(gain).connect(this.master);
    src.start(0, src.loopStart);
    this.ramp(gain.gain, 0.35, 0.6);
    this.tapeVoice = { src, gain };
  }

  private stopLoaderTape() {
    const tape = this.tapeVoice;
    if (!tape) return;
    this.tapeVoice = null;
    this.ramp(tape.gain.gain, 0, 0.8);
    tape.src.stop(this.ctx.currentTime + 1.2);
    tape.src.onended = () => tape.src.disconnect();
  }

  private playSample(name: SampleName, gain: number) {
    const buf = this.samples.get(name);
    if (!buf) {
      // The first interaction can fire before the buffers finish decoding
      // (enable() does not block on them), so hold the cue until they land.
      if (!this.samplesReady && this.samplesLoading) {
        void this.samplesLoading.then(() => {
          if (this.enabled) this.playSample(name, gain);
        });
      }
      return;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(this.uiBus);
    this.track(src);
    src.start();
  }

  // ───────────── layers ─────────────

  /** Layer A: low drone, two detuned sines + a filtered triangle. */
  private buildDrone() {
    const c = this.ctx;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 220;
    lp.connect(this.layers.drone);

    [
      { f: 55, type: "sine" as const, g: 0.5 },
      { f: 55.35, type: "sine" as const, g: 0.45 },
      { f: 82.41, type: "triangle" as const, g: 0.12 },
    ].forEach(({ f, type, g }) => {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.value = f;
      const gain = c.createGain();
      gain.gain.value = g;
      o.connect(gain).connect(lp);
      o.start();
    });

    // Slow breathing on the filter.
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.045;
    const depth = c.createGain();
    depth.gain.value = 90;
    lfo.connect(depth).connect(lp.frequency);
    lfo.start();
  }

  /** Layer B: wind / ventilation / distant rain from shaped brown noise. */
  private buildEnvironment() {
    const c = this.ctx;
    const src = c.createBufferSource();
    src.buffer = this.makeNoise(6, true);
    src.loop = true;

    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 420;
    bp.Q.value = 0.6;

    const gust = c.createOscillator();
    gust.frequency.value = 0.07;
    const gustDepth = c.createGain();
    gustDepth.gain.value = 260;
    gust.connect(gustDepth).connect(bp.frequency);
    gust.start();

    src.connect(bp).connect(this.layers.env);
    src.start();
  }

  /** Layer D: analog hiss and interference. */
  private buildHiss() {
    const c = this.ctx;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 5200;
    const flutter = c.createGain();
    flutter.gain.value = 0.6;
    const lfo = c.createOscillator();
    lfo.type = "square";
    lfo.frequency.value = 0.31;
    const lfoDepth = c.createGain();
    lfoDepth.gain.value = 0.25;
    lfo.connect(lfoDepth).connect(flutter.gain);
    lfo.start();
    src.connect(hp).connect(flutter).connect(this.layers.hiss);
    src.start();
  }

  /** Layer C: occasional distant metallic resonance. */
  private scheduleMetal() {
    const next = () => {
      if (!this.enabled) return;
      this.metalHit(0.5 + Math.random() * 0.4, this.layers.metal);
      this.timers.push(window.setTimeout(next, 9000 + Math.random() * 14000));
    };
    this.timers.push(window.setTimeout(next, 4000 + Math.random() * 4000));
  }

  /** Layer E: sparse prepared-piano-like tones into a long reverb. */
  private scheduleMusic() {
    const next = () => {
      if (!this.enabled) return;
      const f = BED_NOTES[Math.floor(Math.random() * BED_NOTES.length)];
      this.bell(f * (Math.random() < 0.3 ? 2 : 1));
      this.timers.push(window.setTimeout(next, 5500 + Math.random() * 9000));
    };
    this.timers.push(window.setTimeout(next, 2500));
  }

  private applySection(id: SectionId, seconds: number) {
    const mix = SECTION_MIX[id];
    (Object.keys(this.layers) as (keyof typeof this.layers)[]).forEach((k) =>
      this.ramp(this.layers[k].gain, mix[k], seconds),
    );
    this.ramp(this.tone.frequency, mix.tone, seconds);
  }

  // ───────────── voices ─────────────

  private click(freq: number, length: number, gain: number) {
    const c = this.ctx;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq;
    bp.Q.value = 8;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    src.connect(bp).connect(g).connect(this.uiBus);
    this.track(src);
    src.start(t, Math.random() * 2, length + 0.02);
  }

  private impact(gain: number) {
    const c = this.ctx;
    const t = c.currentTime;
    const o = c.createOscillator();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(g).connect(this.uiBus);
    this.track(o);
    o.start(t);
    o.stop(t + 0.3);
    this.click(1800, 0.04, 0.06);
  }

  private pulse() {
    const c = this.ctx;
    const t = c.currentTime;
    const o = c.createOscillator();
    o.frequency.setValueAtTime(92, t);
    o.frequency.exponentialRampToValueAtTime(41, t + 1.6);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    o.connect(g);
    g.connect(this.uiBus);
    g.connect(this.reverbSend);
    this.track(o);
    o.start(t);
    o.stop(t + 1.9);
  }

  private swell() {
    const c = this.ctx;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(200, t);
    lp.frequency.exponentialRampToValueAtTime(1800, t + 1.4);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 1.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    src.connect(lp).connect(g).connect(this.reverbSend);
    this.track(src);
    src.start(t, 0, 1.7);
  }

  /**
   * Screen glitch: the studio's own camera-noise recordings (the Outlast-style
   * UI set) cut hard, under a gated static stutter. The big one adds a sub drop.
   */
  private glitchSound(big: boolean) {
    const c = this.ctx;
    const t = c.currentTime;
    const pool = big
      ? this.scareBuffers.length
        ? this.scareBuffers
        : this.shutterBuffers
      : this.shutterBuffers.length
        ? this.shutterBuffers
        : this.scareBuffers;
    if (pool.length) {
      const buf = pool[Math.floor(Math.random() * pool.length)];
      const src = c.createBufferSource();
      src.buffer = buf;
      const g = c.createGain();
      const len = Math.min(buf.duration, big ? 1.2 : 0.55);
      g.gain.setValueAtTime(big ? 0.6 : 0.34, t);
      g.gain.setValueAtTime(big ? 0.6 : 0.34, t + len - 0.08);
      g.gain.linearRampToValueAtTime(0.0001, t + len);
      src.connect(g).connect(this.uiBus);
      if (big) g.connect(this.reverbSend);
      this.track(src);
      src.start(t, Math.random() * Math.max(0, buf.duration - len), len);
    }
    this.stutter(big ? 0.5 : 0.26, big ? 0.2 : 0.12);
    if (big) {
      const o = c.createOscillator();
      o.frequency.setValueAtTime(96, t);
      o.frequency.exponentialRampToValueAtTime(26, t + 0.7);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.4, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      o.connect(g).connect(this.uiBus);
      this.track(o);
      o.start(t);
      o.stop(t + 0.9);
    }
  }

  /** Static chopped on and off like a failing signal. */
  private stutter(seconds: number, gain: number) {
    const c = this.ctx;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1400;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    let at = 0;
    let on = true;
    while (at < seconds) {
      g.gain.setValueAtTime(on ? gain * (0.5 + Math.random() * 0.5) : 0, t + at);
      at += 0.02 + Math.random() * 0.045;
      on = !on;
    }
    g.gain.setValueAtTime(0, t + seconds);
    src.connect(hp).connect(g).connect(this.uiBus);
    this.track(src);
    src.start(t, Math.random() * 2, seconds + 0.02);
  }

  /** A strip of tape pressed down: a dry tick and a soft thud. */
  private stick() {
    this.click(2600, 0.045, 0.06);
    this.click(850, 0.09, 0.05);
  }

  private metalHit(gain: number, out: AudioNode = this.uiBus) {
    const c = this.ctx;
    const t = c.currentTime;
    const base = 180 + Math.random() * 140;
    [1, 2.76, 5.4, 8.93].forEach((ratio, i) => {
      const o = c.createOscillator();
      o.frequency.value = base * ratio;
      const g = c.createGain();
      const peak = (gain * 0.08) / (i + 1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.4 + i * 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 4 + Math.random() * 2);
      o.connect(g).connect(out);
      if (out !== this.uiBus) g.connect(this.reverbSend);
      if (i === 0) this.track(o);
      else o.onended = () => o.disconnect();
      o.start(t);
      o.stop(t + 6.5);
    });
  }

  private bell(freq: number) {
    const c = this.ctx;
    const t = c.currentTime;
    [1, 2.01, 3.98].forEach((ratio, i) => {
      const o = c.createOscillator();
      o.type = i === 0 ? "triangle" : "sine";
      o.frequency.value = freq * ratio;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05 / (i + 1), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 5 - i);
      o.connect(g).connect(this.layers.music);
      if (i === 0) this.track(o);
      else o.onended = () => o.disconnect();
      o.start(t);
      o.stop(t + 5.2);
    });
  }

  // ───────────── helpers ─────────────

  /** Counts a one-shot voice until it ends, then frees its nodes. */
  private track(node: AudioScheduledSourceNode) {
    this.voices++;
    node.onended = () => {
      this.voices = Math.max(0, this.voices - 1);
      node.disconnect();
    };
  }

  private ramp(param: AudioParam, value: number, seconds: number) {
    const t = this.ctx.currentTime;
    // cancelAndHoldAtTime keeps the in-flight value, avoiding the jump (and
    // audible click) that reading param.value mid-automation can cause.
    if (typeof param.cancelAndHoldAtTime === "function") param.cancelAndHoldAtTime(t);
    else {
      param.cancelScheduledValues(t);
      param.setValueAtTime(param.value, t);
    }
    param.setTargetAtTime(value, t, Math.max(0.01, seconds / 4));
  }

  private makeNoise(seconds: number, brown = false) {
    const c = this.ctx;
    const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 2.2;
      } else {
        data[i] = white;
      }
    }
    return buf;
  }

  private makeImpulse(seconds: number, decay: number) {
    const c = this.ctx;
    const len = c.sampleRate * seconds;
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }
}
