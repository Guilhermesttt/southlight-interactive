"use client";

import { useEffect, useRef } from "react";
import { useAudioOptional } from "@/components/audio/AudioManager";
import { holdScroll } from "@/components/motion/SmoothScroll";
import { gsap } from "@/lib/animations/gsap-config";
import { onGlitch, type GlitchLevel } from "@/lib/glitch";

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const rand = (min: number, max: number) => min + Math.random() * (max - min);

const DURATION: Record<GlitchLevel, number> = { 1: 420, 2: 900, 3: 1500 };
const BARS = 5;

/**
 * Performs glitches for the whole document. The page itself is run through an
 * SVG displacement + RGB-split filter in stepped frames (about 16fps), thin
 * difference-blended bars invert slices of whatever is beneath, static
 * flickers, and for level 2+ everything freezes: GSAP, CSS animation, video
 * and scrolling hold while the picture tears. Bars stay thin and static stays
 * dim on purpose: a hard, scary break, never a full-screen flash.
 *
 * Also owns the shared SVG filter defs (wordmark channels and the screen).
 */
export default function ScreenGlitch() {
  const root = useRef<HTMLDivElement>(null);
  const audio = useAudioOptional();
  const playRef = useRef(audio?.play);
  useEffect(() => {
    playRef.current = audio?.play;
  }, [audio]);

  useEffect(() => {
    const html = document.documentElement;
    const layer = root.current;
    if (!layer) return;
    const bars = Array.from(layer.querySelectorAll<HTMLElement>(".sl-glitch__bar"));
    const noise = layer.querySelector<HTMLElement>(".sl-glitch__noise");
    const vignette = layer.querySelector<HTMLElement>(".sl-glitch__vig");
    const crack = layer.querySelector<HTMLElement>(".sl-glitch__crack");

    let running = false;
    let timer = 0;
    let pausedVideos: HTMLVideoElement[] = [];

    const el = (id: string) => document.getElementById(id);

    const freeze = (on: boolean) => {
      if (on) {
        gsap.globalTimeline.pause();
        pausedVideos = Array.from(document.querySelectorAll("video")).filter((v) => !v.paused);
        pausedVideos.forEach((v) => v.pause());
        holdScroll(true);
      } else {
        gsap.globalTimeline.resume();
        pausedVideos.forEach((v) => void v.play().catch(() => {}));
        pausedVideos = [];
        holdScroll(false);
      }
    };

    const reset = () => {
      el("sl-disp")?.setAttribute("scale", "0");
      el("sl-offr")?.setAttribute("dx", "0");
      el("sl-offb")?.setAttribute("dx", "0");
      el("glogo-disp")?.setAttribute("scale", "0");
      bars.forEach((b) => (b.style.opacity = "0"));
      if (noise) noise.style.opacity = "0";
      if (vignette) vignette.style.opacity = "0";
      if (crack) crack.style.opacity = "0";
    };

    const run = (level: GlitchLevel) => {
      if (running) return;
      running = true;
      const heavy = level >= 2;
      const duration = DURATION[level];
      const barCount = level === 1 ? 1 : level === 2 ? 3 : BARS;
      const start = performance.now();
      let frame = 0;

      html.classList.add("sl-glitching");
      if (heavy) {
        html.classList.add("sl-freeze");
        freeze(true);
      }
      if (crack && level === 3) crack.dataset.pick = String(Math.floor(Math.random() * 4));

      const step = () => {
        if (performance.now() - start >= duration) {
          html.classList.remove("sl-glitching", "sl-freeze");
          reset();
          if (heavy) freeze(false);
          running = false;
          return;
        }
        // Frames 3-5 of a heavy glitch hold the last image: the "stuck" feel.
        const stuck = heavy && frame >= 3 && frame <= 5;
        if (!stuck) {
          const clean = Math.random() < 0.18;
          const scale = clean
            ? 0
            : level === 1
              ? rand(6, 20)
              : level === 2
                ? rand(22, 90)
                : rand(70, 240);
          el("sl-turb")?.setAttribute(
            "baseFrequency",
            `${rand(0.0004, 0.0035).toFixed(4)} ${pick([0.012, 0.03, 0.07, 0.16, 0.3])}`,
          );
          el("sl-turb")?.setAttribute("seed", String(Math.floor(rand(1, 999))));
          el("sl-disp")?.setAttribute("scale", scale.toFixed(1));
          const shift = (level === 1 ? 3 : level === 2 ? 9 : 16) * (Math.random() * 2 - 1);
          el("sl-offr")?.setAttribute("dx", shift.toFixed(1));
          el("sl-offb")?.setAttribute("dx", (-shift * rand(0.5, 1.1)).toFixed(1));
          el("glogo-disp")?.setAttribute("scale", (Math.random() < 0.3 ? 0 : rand(20, 70)).toFixed(0));

          bars.forEach((b, i) => {
            if (i >= barCount || Math.random() < 0.25) {
              b.style.opacity = "0";
              return;
            }
            b.style.top = `${rand(0, 96).toFixed(1)}%`;
            b.style.height = `${rand(0.4, level === 3 ? 7 : 3.2).toFixed(2)}%`;
            b.style.transform = `translateX(${rand(-4, 4) * level}%)`;
            b.style.opacity = rand(0.5, 0.95).toFixed(2);
          });
          if (noise) noise.style.opacity = (Math.random() < 0.5 ? 0 : rand(0.05, 0.2)).toFixed(2);
          if (vignette && level === 3) vignette.style.opacity = frame < 3 ? "0.35" : rand(0.08, 0.2).toFixed(2);
          if (crack && level === 3) crack.style.opacity = frame >= 2 && frame <= 15 ? rand(0.35, 0.7).toFixed(2) : "0";
        }
        frame++;
        timer = window.setTimeout(step, 62);
      };
      step();
    };

    const off = onGlitch(({ level, silent }) => {
      if (running) return;
      if (!silent) playRef.current?.(level === 1 ? "glitch" : "glitchBig");
      run(level);
    });

    return () => {
      off();
      window.clearTimeout(timer);
      if (running) {
        html.classList.remove("sl-glitching", "sl-freeze");
        reset();
        freeze(false);
        running = false;
      }
    };
  }, []);

  return (
    <>
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
        <defs>
          {/* Wordmark: tear + channel isolates. Scale is driven by ScreenGlitch. */}
          <filter id="glogo-tear" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.002 0.35" numOctaves="1" seed="4" result="n" />
            <feDisplacementMap id="glogo-disp" in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="glogo-r" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
          </filter>
          <filter id="glogo-c" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
          </filter>
          {/* Screen: horizontal tear + red/blue split. Applied to <html> only while glitching. */}
          <filter id="sl-screen" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence id="sl-turb" type="fractalNoise" baseFrequency="0.001 0.05" numOctaves="1" seed="2" result="n" />
            <feDisplacementMap id="sl-disp" in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r0" />
            <feOffset id="sl-offr" in="r0" dx="0" dy="0" result="r" />
            <feColorMatrix in="d" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feColorMatrix in="d" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b0" />
            <feOffset id="sl-offb" in="b0" dx="0" dy="0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
          </filter>
        </defs>
      </svg>
      <div ref={root} className="sl-glitch" aria-hidden="true">
        <div className="sl-glitch__noise" />
        <div className="sl-glitch__crack" data-pick="" />
        <div className="sl-glitch__vig" />
        {Array.from({ length: BARS }, (_, i) => (
          <i key={i} className="sl-glitch__bar" />
        ))}
      </div>
    </>
  );
}
