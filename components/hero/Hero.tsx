"use client";

import { useRef } from "react";
import { ease, gsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap-config";
import { onIntro } from "@/lib/intro";
import { siteConfig } from "@/lib/site-config";
import { useAudio } from "@/components/audio/AudioManager";
import { useLanguage } from "@/context/LanguageContext";
import MetallicPaint from "@/components/reactbits/MetallicPaint";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import AnimatedText from "@/components/ui/AnimatedText";
import Button from "@/components/ui/Button";
import HeroBackground from "./HeroBackground";
import ScrollIndicator from "./ScrollIndicator";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { play } = useAudio();
  const { t } = useLanguage();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const header = document.querySelector<HTMLElement>("[data-intro='header']");

        // ── Intro: a cinematic opening, never blocking navigation.
        // Built paused; plays when the preloader hands off. Strictly
        // one element at a time: chrome mark → chrome/nav → headline →
        // eyebrow → support → meta. Everything is hidden until its turn.
        const tl = gsap.timeline({ paused: true, defaults: { ease: ease.soft } });
        const titleStart = 2.15;

        tl.fromTo(".hero__bg", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: "power2.inOut" }, 0)
          // 01 — the chrome mark lands first.
          .fromTo(
            ".hero__mark-reveal",
            { autoAlpha: 0, scale: 0.9 },
            { autoAlpha: 1, scale: 1, duration: 1, ease: "power2.out", onStart: () => play("logo") },
            0.35,
          )
          // 02 — chrome/navigation follows once the mark has settled.
          .fromTo(header, { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.65 }, 1.35)
          // 03 — the headline rises line by line, only after the mark.
          .set(".hero__title", { autoAlpha: 1 }, titleStart)
          .fromTo(
            ".hero .line-inner",
            // y: 0 clears the pre-hydration CSS offset GSAP would otherwise keep.
            { y: 0, yPercent: 112 },
            { y: 0, yPercent: 0, duration: 0.9, ease: ease.reveal, stagger: 0.1 },
            titleStart,
          )
          // 04 — supporting copy, one block at a time.
          .fromTo(".hero__eyebrow", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.45 }, 3.3)
          .fromTo(
            "[data-intro='support']",
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.12 },
            3.75,
          )
          .fromTo("[data-intro='meta']", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 4.35);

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
              scale={0.92}
              mouseTilt={0.3}
              dpr={2}
              className="hero__metal"
            />
          </div>
        </div>
      </div>

      <div className="hero__dim" aria-hidden="true" />

      <div className="hero__content container">
        <p className="hero__eyebrow technical-label technical-label--bright" data-intro="eyebrow">
          <span className="dot dot--pulse" aria-hidden="true" />
          {t.hero.eyebrow}
        </p>

        <AnimatedText
          as="h1"
          id="hero-title"
          className="hero-title hero__title"
          lines={[
            t.hero.title1,
            t.hero.title2,
            <span key="f" className="serif">
              {t.hero.title3}<span className="accent">.</span>
            </span>,
          ]}
        />

        <div className="hero__support">
          <p className="body" data-intro="support">
            {t.hero.tagline}
          </p>
          <div data-intro="support">
            <Button
              arrow="down"
              cursor="EXPLORE"
              onClick={() => {
                play("gameStart");
                scrollToSection("project");
              }}
            >
              {t.hero.exploreBtn}
            </Button>
          </div>
        </div>
      </div>

      <div className="hero__meta" data-intro="meta">
        <div className="hero__meta-inner container">
          <ScrollIndicator label={t.hero.scrollHint} />
          <p className="technical-label hero__meta-right">
            Est. {siteConfig.established} / SouthLight
          </p>
        </div>
      </div>
    </section>
  );
}
