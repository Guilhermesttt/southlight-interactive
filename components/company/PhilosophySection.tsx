"use client";

import { useRef, type CSSProperties } from "react";
import LogoMark from "@/components/brand/LogoMark";
import BlurText from "@/components/reactbits/BlurText";
import DecryptedText from "@/components/reactbits/DecryptedText";
import LiquidChrome from "@/components/reactbits/LiquidChrome";
import Shuffle from "@/components/reactbits/Shuffle";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import TiltedCard from "@/components/reactbits/TiltedCard";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";

interface ManifestoChapter {
  roman: string;
  tag: string;
  title: string;
  description: string;
}

const CHAPTERS: ManifestoChapter[] = [
  {
    roman: "I",
    tag: "Tensão Sustentada",
    title: "Atmosfera Antes de Jumpscares",
    description:
      "Recusamos sustos descartáveis e previsíveis. Preferimos a asfixia gradual: corredores onde o silêncio pesa, luzes frias que falham no limite da visão e a certeza incômoda de que a sala mudou fora do enquadramento.",
  },
  {
    roman: "II",
    tag: "Imersão Sem Ruído",
    title: "Interfaces Táteis & Diegéticas",
    description:
      "Documentos, pistas e equipamentos pertencem às mãos do protagonista, nunca a menus invasivos. Cada papel amassado, lanterna ou registro em cena sustenta a presença contínua dentro do pesadelo.",
  },
  {
    roman: "III",
    tag: "Arquitetura Sonora",
    title: "O Som Como Entidade Viva",
    description:
      "A paisagem acústica antecipa o perigo antes dos olhos. Ressonâncias metálicas, ruídos analógicos e o peso da respiração conduzem o ritmo emocional de cada ambiente em Distimia e Guilty.",
  },
];

const CHAPTER_CARD_STYLE = {
  "--spotlight-card-surface": "rgba(10, 10, 10, 0.88)",
  "--spotlight-card-border": "rgba(255, 255, 255, 0.1)",
  borderRadius: "28px",
} as CSSProperties;

export default function PhilosophySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || reduced) return;

      const line = section.querySelector<HTMLElement>("[data-manifesto-line]");
      const chaptersCol = section.querySelector<HTMLElement>(
        "[data-manifesto-chapters]"
      );

      if (line && chaptersCol) {
        gsap.fromTo(
          line,
          { scaleY: 0, transformOrigin: "top center" },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: chaptersCol,
              start: "top 75%",
              end: "bottom 75%",
              scrub: true,
            },
          }
        );
      }

      const cards = section.querySelectorAll<HTMLElement>("[data-manifesto-card]");
      cards.forEach((card) => {
        gsap.from(card, {
          y: 36,
          opacity: 0,
          duration: 0.72,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: card,
            start: "top 86%",
            once: true,
          },
        });

        const roman = card.querySelector<HTMLElement>("[data-manifesto-roman]");
        if (roman) {
          gsap.to(roman, {
            y: -14,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          });
        }
      });
    },
    { scope: sectionRef, dependencies: [reduced] }
  );

  return (
    <section
      ref={sectionRef}
      id="philosophy"
      tabIndex={-1}
      className="relative overflow-hidden bg-[#0A0A0A] px-4 py-24 text-[#E5E4E2] sm:px-6 md:py-36 lg:px-10"
    >
      {/* Dynamic React Bits LiquidChrome Dark Metallic Shader */}
      <LiquidChrome
        baseColor={[0.039, 0.039, 0.043]}
        accentColor={[0.325, 0.408, 0.471]}
        highlightColor={[0.75, 0.8, 0.84]}
        speed={0.22}
        amplitude={0.42}
        interactive={true}
        opacity={0.32}
        className="pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 50% at 15% 25%, rgba(83, 104, 120, 0.14) 0%, rgba(10, 10, 10, 0.85) 75%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Manifesto Column (Cols 1-5) */}
          <div className="flex flex-col justify-between gap-10 lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <div className="space-y-6">
              <h2
                className="font-bold text-[#E5E4E2]"
                style={{
                  fontFamily: "var(--font-nhg)",
                  fontSize: "clamp(2.3rem, 4.4vw, 4rem)",
                  lineHeight: 0.98,
                  letterSpacing: "-0.03em",
                }}
              >
                <Shuffle
                  text="Princípios forjados no desconhecido"
                  tag="span"
                  textAlign="left"
                  rootMargin="-20px"
                  triggerOnce={true}
                  triggerOnHover={true}
                  hoverRadius={85}
                  motionBlur={true}
                  color="#E5E4E2"
                  accentColor="#536878"
                  className="shuffle-label block text-left"
                  style={{
                    fontFamily: "var(--font-nhg)",
                    fontSize: "inherit",
                    fontWeight: "inherit",
                    textTransform: "none",
                    lineHeight: "inherit",
                    letterSpacing: "inherit",
                  }}
                />
              </h2>

              <BlurText
                text="Cada projeto da SouthLight Interactive nasce de uma mesma disciplina: transformar dúvida psicológica e arquitetura sonora em desconforto duradouro."
                tag="p"
                animateBy="words"
                delay={22}
                threshold={0.12}
                triggerOnHover={true}
                className="max-w-[50ch] text-base leading-relaxed text-[#B8C4CE]"
                style={{ fontFamily: "var(--font-inter)" }}
              />
            </div>

            <div className="studio-squircle-md flex items-center gap-4 rounded-[22px] border border-white/10 bg-[#0A0A0A]/60 p-5 backdrop-blur-md">
              <LogoMark size={34} className="shrink-0 text-[#E5E4E2]" />
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5E4E2]"
                  style={{ fontFamily: "var(--font-helvetica)" }}
                >
                  SouthLight Interactive
                </p>
                <p
                  className="mt-0.5 text-xs text-[#A6B7C5]"
                  style={{ fontFamily: "var(--font-inter)" }}
                >
                  Manifesto de Design & Horror Psicológico
                </p>
              </div>
            </div>
          </div>

          {/* Right Spaced Squircle Chapters with GSAP Progress Track (Cols 6-12) */}
          <div
            data-manifesto-chapters=""
            className="relative flex flex-col gap-6 sm:pl-7 lg:col-span-7"
          >
            {/* Vertical GSAP ScrollTrigger Progress Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-0 top-4 hidden w-[2px] overflow-hidden rounded-full bg-white/10 sm:block"
            >
              <div
                data-manifesto-line=""
                className="h-full w-full origin-top bg-gradient-to-b from-[#536878] via-[#E5E4E2] to-[#536878]"
              />
            </div>

            {CHAPTERS.map((chapter) => (
              <div key={chapter.roman} data-manifesto-card="">
                <TiltedCard
                  rotateAmplitude={4.5}
                  scaleOnHover={1.01}
                  glareColor="rgba(83, 104, 120, 0.2)"
                  className="studio-squircle rounded-[28px]"
                >
                  <SpotlightCard
                    spotlightColor="#536878"
                    intensity={0.26}
                    borderGlow={0.8}
                    grain={0.12}
                    className="studio-squircle relative p-7 sm:p-10"
                    style={CHAPTER_CARD_STYLE}
                  >
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-start">
                      <div className="flex items-baseline justify-between sm:col-span-3 sm:block">
                        <span
                          data-manifesto-roman=""
                          className="block italic text-[#E5E4E2]"
                          style={{
                            fontFamily: "var(--font-instrument)",
                            fontStyle: "italic",
                            fontSize: "clamp(2.8rem, 4.5vw, 4rem)",
                            lineHeight: 0.88,
                          }}
                        >
                          {chapter.roman}
                        </span>
                        <span
                          className="mt-2 block text-[11px] uppercase tracking-[0.14em] text-[#A6B7C5]"
                          style={{ fontFamily: "var(--font-helvetica)" }}
                        >
                          <DecryptedText
                            text={chapter.tag}
                            animateOn="both"
                            speed={34}
                          />
                        </span>
                      </div>

                      <div className="space-y-4 sm:col-span-9">
                        <BlurText
                          text={chapter.title}
                          tag="h3"
                          animateBy="words"
                          delay={24}
                          triggerOnHover={true}
                          className="text-xl font-bold tracking-[-0.02em] text-[#E5E4E2] sm:text-2xl"
                          style={{ fontFamily: "var(--font-nhg)" }}
                        />

                        <p
                          className="max-w-[60ch] text-sm leading-relaxed text-[#B8C4CE] sm:text-base"
                          style={{ fontFamily: "var(--font-inter)" }}
                        >
                          {chapter.description}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                </TiltedCard>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
