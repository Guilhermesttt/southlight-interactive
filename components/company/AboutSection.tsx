"use client";

import { useRef } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import LogoMark from "@/components/brand/LogoMark";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import BlurText from "@/components/reactbits/BlurText";
import DecryptedText from "@/components/reactbits/DecryptedText";
import GlareHover from "@/components/reactbits/GlareHover";
import LiquidChrome from "@/components/reactbits/LiquidChrome";
import Magnet from "@/components/reactbits/Magnet";
import TiltedCard from "@/components/reactbits/TiltedCard";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { usePageTransition } from "./TransitionProvider";

const STUDIO_SPECS = [
  { label: "Fundação", value: "2026" },
  { label: "Foco Criativo", value: "Terror Psicológico" },
  { label: "Projeto Atual", value: "Distimia (Ativo)" },
  { label: "Arquivo Histórico", value: "Guilty (Em Hiato)" },
];

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { navigateWithTransition } = usePageTransition();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || reduced) return;

      const items = section.querySelectorAll<HTMLElement>("[data-about-reveal]");
      if (items.length) {
        gsap.from(items, {
          y: 28,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        });
      }

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const leftCol = section.querySelector<HTMLElement>(
          "[data-about-parallax]"
        );
        if (!leftCol) return;
        gsap.to(leftCol, {
          yPercent: -6,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reduced] }
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      tabIndex={-1}
      className="relative z-10 overflow-hidden rounded-t-[36px] bg-[#E5E4E2] text-[#0A0A0A] sm:rounded-t-[48px]"
    >
      {/* Dynamic React Bits LiquidChrome Metallic Gradient */}
      <LiquidChrome
        baseColor={[0.898, 0.894, 0.886]}
        accentColor={[0.56, 0.64, 0.7]}
        highlightColor={[0.96, 0.96, 0.955]}
        speed={0.26}
        amplitude={0.36}
        interactive={true}
        opacity={0.5}
        className="pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#E5E4E2]/45"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-24 sm:px-8 md:py-32 lg:px-12 lg:py-36">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Identity & Specs Column (Cols 1-4) */}
          <div
            data-about-parallax=""
            className="flex flex-col justify-between gap-6 lg:col-span-4"
          >
            <div data-about-reveal="">
              <TiltedCard
                rotateAmplitude={5}
                scaleOnHover={1.012}
                glareColor="rgba(83, 104, 120, 0.18)"
                className="studio-squircle rounded-[28px]"
              >
                <div className="studio-squircle rounded-[28px] border border-[#0A0A0A]/10 bg-white/70 p-7 backdrop-blur-sm">
                  <div className="mb-7 flex items-center gap-4">
                    <LogoMark size={48} className="shrink-0 text-[#0A0A0A]" />
                    <div>
                      <p
                        className="text-base font-bold tracking-tight text-[#0A0A0A]"
                        style={{ fontFamily: "var(--font-nhg)" }}
                      >
                        SouthLight
                      </p>
                      <p
                        className="text-xs uppercase tracking-[0.14em] text-[#2F3E49]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        Interactive Studio
                      </p>
                    </div>
                  </div>

                  <dl className="space-y-3.5 border-t border-[#0A0A0A]/10 pt-5">
                    {STUDIO_SPECS.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-baseline justify-between gap-4"
                      >
                        <dt
                          className="text-xs font-medium text-[#2F3E49]"
                          style={{ fontFamily: "var(--font-helvetica)" }}
                        >
                          {spec.label}
                        </dt>
                        <dd
                          className="text-sm font-semibold text-[#0A0A0A]"
                          style={{ fontFamily: "var(--font-inter)" }}
                        >
                          <DecryptedText
                            text={spec.value}
                            animateOn="both"
                            speed={32}
                            encryptedClassName="opacity-70 text-[#2F3E49]"
                          />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </TiltedCard>
            </div>

            <div data-about-reveal="" className="flex flex-col gap-3">
              <Magnet
                padding={28}
                magnetStrength={3.4}
                className="w-full"
                wrapperClassName="block w-full"
              >
                <GlareHover
                  width="100%"
                  borderRadius="18px"
                  borderColor="transparent"
                  background="#0A0A0A"
                  glareColor="#E5E4E2"
                  glareOpacity={0.22}
                  glareSize={180}
                  className="studio-squircle-md block w-full"
                >
                  <button
                    type="button"
                    data-cursor="VER UNIVERSOS"
                    onClick={() => scrollToSection("games")}
                    className="studio-squircle-md flex w-full cursor-pointer items-center justify-between rounded-[18px] bg-[#0A0A0A] px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#E5E4E2] transition-colors hover:bg-[#1a2228]"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    <span>EXPLORAR JOGOS</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                </GlareHover>
              </Magnet>

              <Magnet
                padding={28}
                magnetStrength={3.4}
                className="w-full"
                wrapperClassName="block w-full"
              >
                <GlareHover
                  width="100%"
                  borderRadius="18px"
                  borderColor="transparent"
                  background="rgba(255, 255, 255, 0.58)"
                  glareColor="#536878"
                  glareOpacity={0.18}
                  glareSize={180}
                  className="studio-squircle-md block w-full"
                >
                  <button
                    type="button"
                    data-cursor="EQUIPE"
                    onClick={() => scrollToSection("team")}
                    className="studio-squircle-md flex w-full cursor-pointer items-center justify-between rounded-[18px] border border-[#0A0A0A]/12 px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0A0A0A] transition-colors hover:bg-white/85"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    <span>CONHECER A EQUIPE</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                </GlareHover>
              </Magnet>
            </div>
          </div>

          {/* Right Editorial Narrative + Two Spaced Project Modules (Cols 5-12) */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-8">
            <div className="space-y-7">
              <BlurText
                text="Criamos jogos onde a mente do jogador é o cenário principal — e o silêncio pesa tanto quanto o que espreita no escuro."
                tag="h2"
                animateBy="words"
                direction="bottom"
                delay={26}
                threshold={0.15}
                triggerOnHover={true}
                className="font-bold text-[#0A0A0A]"
                style={{
                  fontFamily: "var(--font-nhg)",
                  fontSize: "clamp(2rem, 3.8vw, 3.45rem)",
                  lineHeight: 1.07,
                  letterSpacing: "-0.03em",
                }}
              />

              <div
                data-about-reveal=""
                className="grid grid-cols-1 gap-8 text-base leading-relaxed text-[#0A0A0A]/85 md:grid-cols-2"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                <p className="max-w-[60ch]">
                  A SouthLight Interactive nasceu como um estúdio indie de
                  horror dedicado à direção atmosférica rigorosa. Rejeitamos o
                  susto descartável para construir desconforto através de
                  iluminação fria, narrativa fragmentada e resposta sonora em
                  tempo real.
                </p>
                <p className="max-w-[60ch]">
                  Dos corredores hospitalares esquecidos em{" "}
                  <strong className="font-semibold text-[#0A0A0A]">
                    Guilty
                  </strong>{" "}
                  às fraturas de memória de{" "}
                  <strong className="font-semibold text-[#0A0A0A]">
                    Distimia
                  </strong>
                  , cada projeto carrega precisão técnica e voz autoral própria.
                </p>
              </div>
            </div>

            {/* Dual Spaced Minimalist Squircle Status Modules */}
            <div
              data-about-reveal=""
              className="grid grid-cols-1 gap-5 md:grid-cols-2"
            >
              <TiltedCard
                rotateAmplitude={5}
                scaleOnHover={1.012}
                glareColor="rgba(168, 60, 50, 0.22)"
                className="studio-squircle h-full rounded-[26px]"
              >
                <div className="studio-squircle flex h-full flex-col justify-between gap-6 rounded-[26px] bg-[#0A0A0A] p-7 text-[#E5E4E2]">
                  <div className="space-y-3">
                    <span
                      className="studio-squircle-sm inline-flex items-center gap-2 rounded-[10px] bg-emerald-500/15 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-emerald-300"
                      style={{ fontFamily: "var(--font-helvetica)" }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Em Desenvolvimento Ativo
                    </span>
                    <h3 className="m-0 pt-1">
                      <span className="sr-only">DISTIMIA</span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/assets/brand/distimia-logo.svg"
                        alt="DISTIMIA"
                        className="h-8 w-auto select-none object-contain sm:h-9"
                      />
                    </h3>
                    <p
                      className="text-sm leading-relaxed text-[#B8C4CE]"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      Terror psicológico em primeira pessoa centrado em paranoia,
                      deterioração da memória e áudio espacial.
                    </p>
                  </div>

                  <button
                    type="button"
                    data-cursor="VER DISTIMIA"
                    onClick={() => scrollToSection("games")}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E5E4E2] transition-opacity hover:opacity-75"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    <span>Explorar projeto atual</span>
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </TiltedCard>

              <TiltedCard
                rotateAmplitude={5}
                scaleOnHover={1.012}
                glareColor="rgba(83, 104, 120, 0.22)"
                className="studio-squircle h-full rounded-[26px]"
              >
                <div className="studio-squircle flex h-full flex-col justify-between gap-6 rounded-[26px] border border-[#0A0A0A]/12 bg-white/80 p-7 text-[#0A0A0A]">
                  <div className="space-y-3">
                    <span
                      className="studio-squircle-sm inline-flex items-center gap-2 rounded-[10px] bg-[#0A0A0A]/8 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#2F3E49]"
                      style={{ fontFamily: "var(--font-helvetica)" }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                      Projeto Pausado · Em Hiato
                    </span>
                    <h3
                      className="text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A]"
                      style={{ fontFamily: "var(--font-nhg)" }}
                    >
                      GUILTY
                    </h3>
                    <p
                      className="text-sm leading-relaxed text-[#2F3E49]"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      Survival horror hospitalar inspirado na estética
                      analógica de PS2, preservado em página dedicada.
                    </p>
                  </div>

                  <button
                    type="button"
                    data-cursor="ABRIR /GUILTY"
                    onClick={() =>
                      navigateWithTransition(
                        "/guilty",
                        "CARREGANDO ARQUIVO // GUILTY"
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0A0A0A] transition-opacity hover:opacity-70"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    <span>Acessar página (/guilty)</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </TiltedCard>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
