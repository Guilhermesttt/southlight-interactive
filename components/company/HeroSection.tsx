"use client";

import { useRef, type CSSProperties } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import Aurora from "@/components/reactbits/Aurora";
import BlurText from "@/components/reactbits/BlurText";
import DecryptedText from "@/components/reactbits/DecryptedText";
import GlareHover from "@/components/reactbits/GlareHover";
import GlitchText from "@/components/reactbits/GlitchText";
import LightRays from "@/components/reactbits/LightRays";
import Magnet from "@/components/reactbits/Magnet";
import MetallicPaint from "@/components/reactbits/MetallicPaint";
import Shuffle from "@/components/reactbits/Shuffle";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { usePageTransition } from "./TransitionProvider";

const HERO_SPOTLIGHT_STYLE = {
  "--spotlight-card-surface": "rgba(10, 10, 10, 0.76)",
  "--spotlight-card-border": "rgba(255, 255, 255, 0.1)",
  borderRadius: "26px",
} as CSSProperties;

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const totemRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { navigateWithTransition } = usePageTransition();

  useGSAP(
    () => {
      if (reduced || !sectionRef.current) return;

      const headline =
        sectionRef.current.querySelector<HTMLElement>("[data-hero-headline]");
      const modules =
        sectionRef.current.querySelectorAll<HTMLElement>("[data-hero-module]");

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (headline) {
        tl.from(
          headline,
          { y: 26, opacity: 0, duration: 0.72, clearProps: "transform,opacity" },
          0
        );
      }
      if (totemRef.current) {
        tl.from(
          totemRef.current,
          {
            scale: 0.9,
            opacity: 0,
            duration: 0.85,
            clearProps: "opacity",
          },
          0.08
        );
      }
      if (modules.length) {
        tl.from(
          modules,
          {
            y: 26,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.16
        );
      }

      if (totemRef.current) {
        gsap.to(totemRef.current, {
          yPercent: -16,
          rotation: 5,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (bgLayerRef.current) {
        gsap.to(bgLayerRef.current, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (modules.length) {
        gsap.to(modules, {
          y: -18,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    },
    { scope: sectionRef, dependencies: [reduced] }
  );

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#0A0A0A] px-4 pb-10 pt-28 text-[#E5E4E2] sm:px-6 lg:px-10 lg:pb-14 lg:pt-32"
    >
      {/* Parallax Background Layers */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        {/* Layer 1: Obsidian Chrome Atmospheric Base Gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 72% 55% at 74% 30%, rgba(83, 104, 120, 0.28) 0%, rgba(10, 10, 10, 0.94) 68%), linear-gradient(180deg, #0A0A0A 0%, #12181d 55%, #0A0A0A 100%)",
          }}
        />

        {/* Layer 2: React Bits Interactive Aurora Gradient */}
        <Aurora
          colorStops={["#0A0A0A", "#536878", "#E5E4E2"]}
          amplitude={1.15}
          blend={0.6}
          speed={0.6}
          mouseReact={true}
          mouseInfluence={0.28}
          opacity={0.65}
          className="pointer-events-none absolute inset-0"
        />

        {/* Layer 3: Studio Ambient Footage */}
        <video
          src="/assets/video/ambient/hero-video.mp4"
          poster="/assets/images/noise-poster.webp"
          autoPlay
          muted
          loop
          playsInline
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-screen"
        />

        {/* Layer 4: React Bits LightRays */}
        <LightRays
          raysOrigin="top-center"
          raysColor="#536878"
          raysSpeed={0.5}
          lightSpread={0.85}
          rayLength={1.85}
          rayDensity={1.0}
          glow={0.58}
          haze={0.42}
          intensity={1.05}
          followMouse={true}
          mouseInfluence={0.12}
          noiseAmount={0.07}
          className="pointer-events-none absolute inset-0"
        />
      </div>

      {/* Bottom Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/40"
      />

      {/* Main Stage Composition */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-10 py-8 lg:grid-cols-12 lg:gap-12">
        {/* Monumental Display Headline (Columns 1-7) */}
        <div
          data-hero-headline=""
          className="flex flex-col justify-center lg:col-span-7"
        >
          <h1
            className="text-balance font-bold uppercase text-[#E5E4E2]"
            style={{
              fontFamily: "var(--font-nhg)",
              fontSize: "clamp(2.85rem, 6.6vw, 5.65rem)",
              lineHeight: 0.96,
              letterSpacing: "-0.035em",
            }}
          >
            <Shuffle
              text="ARQUITETURA DO"
              tag="span"
              textAlign="left"
              rootMargin="0px"
              threshold={0.05}
              effect="slide"
              motionBlur={true}
              triggerOnce={true}
              triggerOnHover={true}
              hoverRadius={90}
              color="#E5E4E2"
              accentColor="#536878"
              className="shuffle-label block text-left"
              style={{
                fontFamily: "var(--font-nhg)",
                fontSize: "inherit",
                fontWeight: "inherit",
                textTransform: "inherit",
                lineHeight: "inherit",
                letterSpacing: "inherit",
              }}
            />
            <span className="inline-flex flex-wrap items-baseline gap-x-[0.28em]">
              <GlitchText
                as="span"
                speed={0.35}
                intensity={0.42}
                offset={3}
                shadowColors={["#536878", "#a83c32"]}
                trigger="hover"
                mode="rgb"
                fontSize="1.08em"
                fontWeight={400}
                color="#E5E4E2"
                className="!m-0 inline-block lowercase align-baseline"
                style={{
                  fontFamily: "var(--font-instrument)",
                  fontStyle: "italic",
                  letterSpacing: "-0.02em",
                }}
              >
                pesadelo
              </GlitchText>
              <Shuffle
                text="AUTORAL."
                tag="span"
                textAlign="left"
                rootMargin="0px"
                threshold={0.05}
                effect="slide"
                motionBlur={true}
                triggerOnce={true}
                triggerOnHover={true}
                hoverRadius={90}
                color="#E5E4E2"
                accentColor="#536878"
                className="shuffle-label inline-block text-left"
                style={{
                  fontFamily: "var(--font-nhg)",
                  fontSize: "inherit",
                  fontWeight: "inherit",
                  textTransform: "inherit",
                  lineHeight: "inherit",
                  letterSpacing: "inherit",
                }}
              />
            </span>
          </h1>
        </div>

        {/* Pure Floating MetallicPaint Emblem (No background, no border, no text box) */}
        <div className="flex items-center justify-center lg:col-span-5 lg:justify-end">
          <Magnet padding={80} magnetStrength={2.4}>
            <div
              ref={totemRef}
              data-cursor="SOUTHLIGHT"
              className="relative flex aspect-square w-[240px] items-center justify-center sm:w-[300px] lg:w-[380px]"
            >
              <MetallicPaint
                imageSrc="/assets/brand/southlight-mark-white.svg"
                color="#E5E4E2"
                density={2.2}
                softness={0.14}
                dispersion={0.12}
                distortion={0.05}
                edgeBend={0.62}
                angle={68}
                speed={0.48}
                scale={0.86}
                mouseTilt={0.35}
                dpr={2}
              />
            </div>
          </Magnet>
        </div>
      </div>

      {/* Lower Spaced Minimalist Squircle Modules */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Module 1: Studio Statement */}
        <div data-hero-module="" className="lg:col-span-5">
          <SpotlightCard
            spotlightColor="#536878"
            intensity={0.24}
            borderGlow={0.75}
            grain={0.1}
            className="studio-squircle flex h-full items-center p-6 backdrop-blur-xl"
            style={HERO_SPOTLIGHT_STYLE}
          >
            <p
              className="max-w-[56ch] text-sm leading-relaxed text-[#E5E4E2]/85 sm:text-base"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              A{" "}
              <strong className="font-semibold text-[#E5E4E2]">
                SouthLight Interactive
              </strong>{" "}
              é um estúdio independente de terror psicológico e sobrevivência.{" "}
              <BlurText
                text="Som diegético, luz fria e silêncio construídos para permanecer sob a pele."
                tag="span"
                animateBy="words"
                delay={28}
                threshold={0.05}
                triggerOnHover={true}
              />
            </p>
          </SpotlightCard>
        </div>

        {/* Module 2: Minimalist Status Indicators */}
        <div data-hero-module="" className="lg:col-span-3">
          <SpotlightCard
            spotlightColor="#536878"
            intensity={0.24}
            borderGlow={0.75}
            grain={0.1}
            className="studio-squircle flex h-full flex-col justify-between gap-4 p-6 backdrop-blur-xl sm:flex-row sm:items-center lg:flex-col lg:items-start"
            style={HERO_SPOTLIGHT_STYLE}
          >
            <div className="space-y-1">
              <span
                className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B7C5]"
                style={{ fontFamily: "var(--font-helvetica)" }}
              >
                <DecryptedText text="DISTIMIA" animateOn="both" speed={34} />
              </span>
              <span
                className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300"
                style={{ fontFamily: "var(--font-helvetica)" }}
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
                <DecryptedText
                  text="Em Produção Ativa"
                  animateOn="hover"
                  speed={30}
                />
              </span>
            </div>

            <div className="space-y-1">
              <span
                className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B7C5]"
                style={{ fontFamily: "var(--font-helvetica)" }}
              >
                <DecryptedText text="GUILTY" animateOn="both" speed={34} />
              </span>
              <span
                className="inline-flex items-center gap-2 text-xs font-medium text-[#E5E4E2]"
                style={{ fontFamily: "var(--font-helvetica)" }}
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                <DecryptedText
                  text="Pausado · Arquivo Oficial"
                  animateOn="hover"
                  speed={30}
                />
              </span>
            </div>
          </SpotlightCard>
        </div>

        {/* Module 3: Dual Independent Squircle Action Buttons */}
        <div
          data-hero-module=""
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-4"
        >
          <Magnet
            padding={28}
            magnetStrength={3.5}
            className="h-full w-full"
            wrapperClassName="block h-full w-full"
          >
            <GlareHover
              width="100%"
              height="100%"
              borderRadius="20px"
              borderColor="transparent"
              background="#E5E4E2"
              glareColor="#536878"
              glareOpacity={0.26}
              glareSize={160}
              className="studio-squircle-md block h-full w-full"
            >
              <button
                type="button"
                data-cursor="VER UNIVERSOS"
                onClick={() => scrollToSection("games")}
                className="studio-squircle-md flex h-full min-h-[72px] w-full cursor-pointer items-center justify-between gap-3 rounded-[20px] bg-[#E5E4E2] px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-[#0A0A0A] transition-colors hover:bg-white"
                style={{ fontFamily: "var(--font-helvetica)" }}
              >
                <span>EXPLORAR UNIVERSOS</span>
                <ArrowDownRight className="h-4 w-4 shrink-0" />
              </button>
            </GlareHover>
          </Magnet>

          <Magnet
            padding={28}
            magnetStrength={3.5}
            className="h-full w-full"
            wrapperClassName="block h-full w-full"
          >
            <GlareHover
              width="100%"
              height="100%"
              borderRadius="20px"
              borderColor="rgba(83, 104, 120, 0.38)"
              background="rgba(83, 104, 120, 0.22)"
              glareColor="#E5E4E2"
              glareOpacity={0.22}
              glareSize={160}
              className="studio-squircle-md block h-full w-full"
            >
              <button
                type="button"
                data-cursor="ENTRAR EM /GUILTY"
                onClick={() =>
                  navigateWithTransition(
                    "/guilty",
                    "CARREGANDO ARQUIVO // GUILTY"
                  )
                }
                className="studio-squircle-md flex h-full min-h-[72px] w-full cursor-pointer items-center justify-between gap-3 rounded-[20px] px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-[#E5E4E2] transition-colors hover:bg-[#536878]/35"
                style={{ fontFamily: "var(--font-helvetica)" }}
              >
                <span>ACESSAR GUILTY</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </button>
            </GlareHover>
          </Magnet>
        </div>
      </div>
    </section>
  );
}
