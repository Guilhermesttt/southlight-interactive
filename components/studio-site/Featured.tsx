"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { distimia } from "@/lib/studio-content";
import { useCurtain } from "./Curtain";
import Magnetic from "./Magnetic";

/** Flagship band: the current game, Rockstar-style key art + one action. */
export default function Featured() {
  const root = useRef<HTMLElement>(null);
  const { go } = useCurtain();

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 761px)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=90%",
            scrub: 0.7,
            pin: true,
            anticipatePin: 1,
          },
        });
        tl.fromTo(".st-featured__bg", { scale: 1.3, opacity: 0.15 }, { scale: 1, opacity: 0.45 }, 0)
          .fromTo(".st-featured__logo", { scale: 0.45, opacity: 0 }, { scale: 1, opacity: 1 }, 0)
          .fromTo(".st-featured__rest > *", { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.2 }, 0.45);
      });
      mm.add("(max-width: 760px)", () => {
        gsap.fromTo(
          ".st-featured__logo",
          { scale: 0.8, opacity: 0.3 },
          { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "center 55%", scrub: 0.6 } },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="st-featured" aria-label="Jogo em destaque">
      <video
        className="st-featured__bg"
        src="/assets/video/ambient/atmosphere.mp4"
        poster="/assets/images/atmosphere-poster.webp"
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
      />
      <div className="wrap st-featured__inner">
        <span className="mono">
          <i className="st-dot" data-live="true" /> Jogo atual · {distimia.status}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="st-featured__logo"
          src="/assets/brand/distimia-logo.png"
          alt={distimia.title}
          width={974}
          height={350}
        />
        <div className="st-featured__rest" style={{ display: "grid", justifyItems: "center", gap: 28 }}>
        <p className="st-featured__tag">{distimia.tagline}</p>
        <Magnetic>
          <a
            className="st-btn"
            href="/distimia"
            data-cursor="Abrir"
            onClick={(e) => {
              e.preventDefault();
              go("/distimia");
            }}
          >
            Conhecer Distimia <span className="st-arrow">↗</span>
          </a>
        </Magnetic>
        </div>
      </div>
    </section>
  );
}
