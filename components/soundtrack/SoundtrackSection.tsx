"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ease, gsap, useGSAP } from "@/lib/animations/gsap-config";
import { revealSection } from "@/lib/animations/scroll-animations";
import { ambientVideos, soundtrack } from "@/lib/site-config";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { useAudio } from "@/components/audio/AudioManager";
import { useLanguage } from "@/context/LanguageContext";
import AmbientVideo from "@/components/motion/AmbientVideo";
import LogoMark from "@/components/brand/LogoMark";
import AnimatedText from "@/components/ui/AnimatedText";
import SectionLabel from "@/components/ui/SectionLabel";

const BARS = 120;
const SCRAMBLE = "▓▒░#/\\<>_-=+*01";

const fmt = (t: number) => {
  if (!Number.isFinite(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

/**
 * A dedicated listening room for Guilty's main theme. The first play runs
 * an opening sequence (shutter → CRT power-on → ring draw → title decode)
 * owned by GSAP; afterwards a radial frequency visualiser follows the
 * music. The track has its own audio graph; the site ambience ducks while
 * it plays.
 */
export default function SoundtrackSection() {
  const root = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const graph = useRef<{ ctx: AudioContext; analyser: AnalyserNode; gain: GainNode } | null>(null);
  const raf = useRef(0);
  const opened = useRef(false);
  const { duck } = useAudio();
  const { t } = useLanguage();

  const [primed, setPrimed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [stage, setStage] = useState<"idle" | "opening" | "open">("idle");

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        revealSection(root.current!);
      });
    },
    { scope: root },
  );

  // ── Visualiser ───────────────────────────────────────────────
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const g = graph.current;
    if (!canvas || !g) return;
    const ctx2d = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = canvas.clientWidth;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    const data = new Uint8Array(g.analyser.frequencyBinCount);

    const frame = () => {
      g.analyser.getByteFrequencyData(data);
      const w = canvas.width;
      const c = w / 2;
      const inner = w * 0.27;
      ctx2d.clearRect(0, 0, w, w);
      ctx2d.lineCap = "square";

      let energy = 0;
      for (let i = 0; i < BARS; i++) {
        // Mirror the spectrum around the circle on a curved scale, lifting
        // the quieter highs so the whole ring moves, not just the bass.
        const t = (i < BARS / 2 ? i : BARS - i) / (BARS / 2);
        const bin = Math.min(data.length - 1, Math.floor(Math.pow(t, 1.7) * data.length * 0.72));
        const v = Math.min(1, (data[bin] / 255) * (0.7 + t * 2.4));
        energy += v;
        const angle = (i / BARS) * Math.PI * 2 - Math.PI / 2;
        const len = w * 0.012 + v * w * 0.15;
        const x1 = c + Math.cos(angle) * inner;
        const y1 = c + Math.sin(angle) * inner;
        const x2 = c + Math.cos(angle) * (inner + len);
        const y2 = c + Math.sin(angle) * (inner + len);
        ctx2d.strokeStyle = v > 0.93 ? "rgba(168, 60, 50, 0.95)" : `rgba(220, 225, 226, ${0.25 + v * 0.7})`;
        ctx2d.lineWidth = Math.max(1, w * 0.0045);
        ctx2d.beginPath();
        ctx2d.moveTo(x1, y1);
        ctx2d.lineTo(x2, y2);
        ctx2d.stroke();
      }

      // Soft core glow that breathes with the overall level.
      const level = energy / BARS;
      const grad = ctx2d.createRadialGradient(c, c, 0, c, c, inner * 0.95);
      grad.addColorStop(0, `rgba(168, 185, 187, ${0.08 + level * 0.35})`);
      grad.addColorStop(1, "rgba(168, 185, 187, 0)");
      ctx2d.fillStyle = grad;
      ctx2d.beginPath();
      ctx2d.arc(c, c, inner * 0.95, 0, Math.PI * 2);
      ctx2d.fill();

      raf.current = requestAnimationFrame(frame);
    };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(frame);
  }, []);

  const stopDraw = () => cancelAnimationFrame(raf.current);

  useEffect(() => () => {
    stopDraw();
    void graph.current?.ctx.close();
  }, []);

  // Metadata can arrive before hydration attaches onLoadedMetadata.
  useEffect(() => {
    const a = audioRef.current;
    if (a && a.readyState >= 1 && Number.isFinite(a.duration)) setDuration(a.duration);
  }, []);

  // Warm the track as the section approaches the viewport so the first press
  // starts instantly instead of waiting on the network. Only once, and never
  // after playback has begun (reloading would reset the element).
  useEffect(() => {
    const el = root.current;
    const audio = audioRef.current;
    if (!el || !audio) return;

    const prime = () => {
      setPrimed(true);
      if (!opened.current) {
        audio.preload = "auto";
        audio.load();
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      prime();
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        prime();
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // ── Audio graph (created on the first press: a user gesture) ──
  const ensureGraph = () => {
    if (graph.current || !audioRef.current) return graph.current;
    const ctx = new AudioContext();
    const src = ctx.createMediaElementSource(audioRef.current);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.82;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(analyser).connect(gain).connect(ctx.destination);
    graph.current = { ctx, analyser, gain };
    return graph.current;
  };

  const fadeTo = (value: number, seconds: number) => {
    const g = graph.current;
    if (!g) return;
    const t = g.ctx.currentTime;
    g.gain.gain.cancelScheduledValues(t);
    g.gain.gain.setValueAtTime(g.gain.gain.value, t);
    g.gain.gain.linearRampToValueAtTime(value, t + seconds);
  };

  const scrambleTitle = () => {
    const el = titleRef.current;
    if (!el) return;
    const target = soundtrack.title.toUpperCase();
    const state = { p: 0 };
    gsap.to(state, {
      p: 1,
      duration: 1.1,
      ease: "power2.out",
      onUpdate: () => {
        const n = Math.floor(state.p * target.length);
        el.textContent =
          target.slice(0, n) +
          target
            .slice(n)
            .split("")
            .map((ch) => (ch === " " ? " " : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)]))
            .join("");
      },
      onComplete: () => {
        el.textContent = target;
      },
    });
  };

  const openingSequence = () =>
    new Promise<void>((resolve) => {
      const q = gsap.utils.selector(root);
      setStage("opening");
      const tl = gsap.timeline({
        onComplete: () => {
          setStage("open");
          resolve();
        },
      });
      tl.to(q(".ost__press"), { scale: 0.86, autoAlpha: 0, duration: 0.35, ease: "power2.in" })
        // 1. Shutter closes on the stage.
        .fromTo(q(".ost__shutter--top"), { yPercent: -100 }, { yPercent: 0, duration: 0.45, ease: "power3.in" }, "<")
        .fromTo(q(".ost__shutter--bottom"), { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: "power3.in" }, "<")
        // 2. CRT power-on: a hot line expands into the lit stage.
        .set(q(".ost__screen"), { autoAlpha: 1, scaleY: 0.006, scaleX: 0.2, filter: "brightness(3)" })
        .to(q(".ost__shutter"), { autoAlpha: 0, duration: 0.15 })
        .to(q(".ost__screen"), { scaleX: 1, duration: 0.3, ease: "expo.out" }, "<")
        .to(q(".ost__screen"), { scaleY: 1, duration: 0.55, ease: "expo.out" })
        .to(q(".ost__screen"), { filter: "brightness(1)", duration: 0.8, ease: ease.soft }, "<")
        // 3. Ring draws, ticks and emblem settle.
        .fromTo(q(".ost__ring-path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power3.inOut" }, "-=0.6")
        .fromTo(q(".ost__ticks"), { rotate: -30, autoAlpha: 0 }, { rotate: 0, autoAlpha: 1, duration: 1.2, ease: ease.expo }, "<")
        .fromTo(q(".ost__emblem"), { scale: 0.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9, ease: ease.soft }, "<0.2")
        // 4. Title decodes; controls arrive.
        .add(scrambleTitle, "<0.1")
        .fromTo(q(".ost__controls"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6 }, "<0.4");
    });

  const start = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    const g = ensureGraph();
    if (g?.ctx.state === "suspended") await g.ctx.resume();
    duck(true, "ost");
    if (!opened.current) {
      opened.current = true;
      if (prefersReducedMotion()) setStage("open");
      else void openingSequence();
    }
    await audio.play();
    fadeTo(1, opened.current && stage === "open" ? 0.4 : 1.6);
  };

  const pause = () => {
    fadeTo(0, 0.35);
    window.setTimeout(() => audioRef.current?.pause(), 360);
  };

  const toggle = () => (playing ? pause() : void start());

  return (
    <section ref={root} id="soundtrack" className="section ost" tabIndex={-1} aria-labelledby="ost-title">
      <div className="container">
        <SectionLabel index="04" label={t.soundtrack.label} meta={t.soundtrack.meta} />
        <div className="rule" data-reveal="rule" />

        <div className="ost__grid">
          <div className="ost__copy">
            <AnimatedText
              id="ost-title"
              className="section-title"
              lines={[
                t.soundtrack.label,
                <>
                  <span className="serif">Guilty.</span>
                </>,
              ]}
            />
            <p className="body" data-reveal="fade">
              {t.soundtrack.desc}
            </p>
            <dl className="ost__meta" data-reveal="fade">
              <div>
                <dt className="technical-label">{t.soundtrack.trackTitle}</dt>
                <dd>{soundtrack.title}</dd>
              </div>
              <div>
                <dt className="technical-label">{t.soundtrack.album}</dt>
                <dd>{soundtrack.from}</dd>
              </div>
              <div>
                <dt className="technical-label">Length</dt>
                <dd>{duration ? fmt(duration) : soundtrack.length}</dd>
              </div>
            </dl>
          </div>

          <div className="ost__stage" data-reveal="image" data-stage={stage} data-playing={playing}>
            <AmbientVideo
              src={ambientVideos.abstractBg.src}
              poster={ambientVideos.abstractBg.poster}
              className="ost__ambient-bg"
              paused={stage !== "idle"}
            />
            {/* Idle state: a single press point */}
            <button
              type="button"
              className="ost__press"
              onClick={() => void start()}
              data-cursor="LISTEN"
              aria-label={`Play ${soundtrack.title}`}
              hidden={stage !== "idle"}
            >
              <span className="ost__press-ring" aria-hidden="true" />
              <span className="ost__press-icon" aria-hidden="true">
                ▶
              </span>
              <span className="technical-label technical-label--bright">{t.soundtrack.play}</span>
            </button>

            <span className="ost__shutter ost__shutter--top" aria-hidden="true" />
            <span className="ost__shutter ost__shutter--bottom" aria-hidden="true" />

            {/* Lit state */}
            <div className="ost__screen" aria-hidden={stage === "idle"}>
              <svg className="ost__ring" viewBox="0 0 100 100" aria-hidden="true">
                <circle className="ost__ring-path" cx="50" cy="50" r="48" pathLength={1} />
                <g className="ost__ticks">
                  {Array.from({ length: 60 }, (_, i) => (
                    <line
                      key={i}
                      x1="50"
                      y1={i % 5 === 0 ? 0.5 : 1.2}
                      x2="50"
                      y2="2.6"
                      transform={`rotate(${i * 6} 50 50)`}
                    />
                  ))}
                </g>
              </svg>
              <canvas ref={canvasRef} className="ost__viz" aria-hidden="true" />
              <div className="ost__emblem">
                <LogoMark size={64} />
              </div>
              <span ref={titleRef} className="ost__track technical-label technical-label--bright">
                {soundtrack.title.toUpperCase()}
              </span>
            </div>

            <div className="ost__controls">
              <button
                type="button"
                className="icon-btn ost__toggle"
                onClick={toggle}
                aria-label={playing ? "Pause" : "Play"}
                data-cursor={playing ? "PAUSE" : "PLAY"}
              >
                {playing ? "❚❚" : "▶"}
              </button>
              <span className="technical-label">{fmt(time)}</span>
              <input
                className="range ost__seek"
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={time}
                aria-label="Seek"
                aria-valuetext={`${fmt(time)} of ${fmt(duration)}`}
                onChange={(e) => {
                  const t = Number(e.target.value);
                  if (audioRef.current) audioRef.current.currentTime = t;
                  setTime(t);
                }}
                style={{ "--fill": `${duration ? (time / duration) * 100 : 0}%` } as React.CSSProperties}
              />
              <span className="technical-label">{fmt(duration)}</span>
            </div>
          </div>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={soundtrack.src}
        preload={primed ? "auto" : "metadata"}
        loop
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onPlay={() => {
          setPlaying(true);
          if (!prefersReducedMotion()) draw();
        }}
        onPause={() => {
          setPlaying(false);
          stopDraw();
          duck(false, "ost");
        }}
      />
    </section>
  );
}
