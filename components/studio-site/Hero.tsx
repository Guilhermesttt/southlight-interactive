"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import ChromeMark from "@/components/brand/ChromeMark";
import { onEntryReady } from "@/lib/entry";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import { studio } from "@/lib/studio-content";
import { useCurtain } from "./Curtain";
import Magnetic from "./Magnetic";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { go } = useCurtain();

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
        })
        .to(".st-hero__video", { yPercent: 18, scale: 1.1 }, 0)
        .to(".st-hero__inner", { yPercent: -14, opacity: 0.2 }, 0);
      // Held until the company intro hands over (see lib/entry.ts).
      const tl = gsap.timeline({ defaults: { ease: "expo.out" }, paused: true });
      tl.from(".st-hero h1 .st-mask > span", { yPercent: 110, duration: 1.3, stagger: 0.12, delay: 0.1 })
        .from(".st-hero [data-rise]", { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, "-=0.8");
      const off = onEntryReady(() => tl.play());
      const failsafe = window.setTimeout(() => tl.play(), 9000);
      return () => {
        off();
        window.clearTimeout(failsafe);
      };
    },
    { scope: root },
  );

  // Cursor-following light: updates CSS vars only (no re-render).
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section id="top" ref={root} className="st-hero" onPointerMove={onMove} tabIndex={-1}>
      <video
        className="st-hero__video"
        src="/assets/video/ambient/abstract-fog.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      />
      <div className="st-hero__light" aria-hidden="true" />

      <div className="wrap st-hero__inner">
        <div className="st-hero__head">
        <div className="st-hero__brand" data-rise>
          <ChromeMark className="st-hero__mark" />
          <span className="st-hero__brandname">
            <strong>SouthLight</strong>
            <span>Interactive</span>
          </span>
        </div>
        <h1 aria-label={studio.headline.join(" ")}>
          {studio.headline.map((line) => (
            <span className="st-mask" key={line} aria-hidden="true">
              <span>{line}</span>
            </span>
          ))}
        </h1>
        </div>

        <div className="st-hero__foot">
          <div style={{ display: "grid", gap: 22 }}>
            <p className="st-hero__lede" data-rise>
              {studio.lede}
            </p>
            <div data-rise style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
              <Magnetic>
                <a
                  className="st-link"
                  href="#jogos"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("jogos");
                  }}
                >
                  Ver os jogos ↓
                </a>
              </Magnetic>
              <Magnetic>
                <a
                  className="st-link"
                  href="/distimia"
                  onClick={(e) => {
                    e.preventDefault();
                    go("/distimia");
                  }}
                >
                  Conhecer Distimia ↗
                </a>
              </Magnetic>
            </div>
          </div>
          <dl className="st-facts" data-rise>
            {studio.facts.map((f) => (
              <div key={f.label}>
                <dd>{f.value}</dd>
                <dt className="mono">{f.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
