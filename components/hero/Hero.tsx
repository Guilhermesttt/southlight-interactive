"use client";

import { useRef } from "react";
import { ease, gsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap-config";
import { onIntro } from "@/lib/intro";
import { siteConfig } from "@/lib/site-config";
import { useAudio } from "@/components/audio/AudioManager";
import MetallicPaint from "@/components/reactbits/MetallicPaint";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import AnimatedText from "@/components/ui/AnimatedText";
import Button from "@/components/ui/Button";
import HeroBackground from "./HeroBackground";
import ScrollIndicator from "./ScrollIndicator";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { play } = useAudio();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const header = document.querySelector<HTMLElement>("[data-intro='header']");

        // ── Intro: a cinematic opening, never blocking navigation.
        // Built paused; plays when the preloader hands off.
        const tl = gsap.timeline({ paused: true, defaults: { ease: ease.soft } });
        tl.fromTo(".hero__bg", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2, ease: "power2.inOut" }, 0)
          .fromTo(
            ".hero__mark-reveal",
            { autoAlpha: 0, scale: 0.92 },
            { autoAlpha: 1, scale: 1, duration: 1.1, onStart: () => play("logo") },
            0.5,
          )
          .fromTo(header, { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.9)
          .set(".hero__title", { autoAlpha: 1 }, 1.2)
          .fromTo(
            ".hero .line-inner",
            // y: 0 clears the pre-hydration CSS offset GSAP would otherwise keep.
            { y: 0, yPercent: 112 },
            { y: 0, yPercent: 0, duration: 1.1, ease: ease.reveal, stagger: 0.11 },
            1.2,
          )
          .fromTo(".hero__eyebrow", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 1.5)
          .fromTo(
            "[data-intro='support']",
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12 },
            2.0,
          )
          .fromTo("[data-intro='meta']", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, 2.4);

        // ── Scroll-out: the environment recedes as the next section emerges.
        const out = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
        out
          .to(".hero__bg", { scale: 1.08, ease: "none" }, 0)
          .to(".hero__content", { yPercent: -18, ease: "none" }, 0)
          .to(".hero__parallax", { yPercent: -36, ease: "none" }, 0)
          .to("[data-intro='support'], [data-intro='meta']", { autoAlpha: 0, ease: "none", duration: 0.45 }, 0)
          .to(".hero__dim", { opacity: 0.85, ease: "none" }, 0);

        const stop = onIntro(() => {
          ScrollTrigger.refresh();
          tl.play();
        });
        return stop;
      });

      // Reduced motion: content is shown immediately, no timelines.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-intro]", { autoAlpha: 1 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="hero" tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero__bg" data-intro="bg">
        <HeroBackground />
        <div className="hero__vignette" />
      </div>

      <div className="hero__parallax" aria-hidden="true">
        <div className="hero__mark">
          <div className="hero__mark-reveal" data-intro="mark">
            <MetallicPaint
              imageSrc="/assets/brand/southlight-mark-white.svg"
              color="#dfe6e8"
              density={2}
              softness={0.12}
              dispersion={0.08}
              distortion={0.06}
              edgeBend={0.6}
              angle={70}
              speed={0.5}
              scale={0.9}
              mouseTilt={0.3}
              dpr={1.5}
              className="hero__metal"
            />
          </div>
        </div>
      </div>

      <div className="hero__dim" aria-hidden="true" />

      <div className="hero__content container">
        <p className="hero__eyebrow technical-label technical-label--bright" data-intro="eyebrow">
          <span className="dot dot--pulse" aria-hidden="true" />
          SouthLight Interactive / Independent Game Studio
        </p>

        <AnimatedText
          as="h1"
          id="hero-title"
          className="hero-title hero__title"
          lines={[
            "We create",
            "Worlds worth",
            <span key="f" className="serif">
              fearing<span className="accent">.</span>
            </span>,
          ]}
        />

        <div className="hero__support">
          <p className="body" data-intro="support">
            Independent game studio. Stories driven by atmosphere, emotion and survival.
          </p>
          <div data-intro="support">
            <Button arrow="down" cursor="EXPLORE" onClick={() => scrollToSection("studio")}>
              Explore our world
            </Button>
          </div>
        </div>
      </div>

      <div className="hero__meta" data-intro="meta">
        <div className="hero__meta-inner container">
          <ScrollIndicator />
          <p className="technical-label hero__meta-right">
            Est. {siteConfig.established} / Independent Game Studio
          </p>
        </div>
      </div>
    </section>
  );
}
