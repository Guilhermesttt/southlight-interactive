"use client";

import { useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import LogoMark from "@/components/brand/LogoMark";
import BlurText from "@/components/reactbits/BlurText";
import ColorBends from "@/components/reactbits/ColorBends";
import DecryptedText from "@/components/reactbits/DecryptedText";
import GlareHover from "@/components/reactbits/GlareHover";
import GlitchText from "@/components/reactbits/GlitchText";
import Shuffle from "@/components/reactbits/Shuffle";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import TiltedCard from "@/components/reactbits/TiltedCard";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";

interface TeamMember {
  code: string;
  name: string;
  role: string;
  discipline: string;
  focus: string;
  specialties: string[];
  productionNote: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    code: "01",
    name: "Dev Hito",
    role: "Diretor Principal do Jogo & Programador",
    discipline: "Direção & Programação",
    focus:
      "Direção principal dos jogos ao lado de Migz e programação de sistemas, gameplay e arquitetura técnica de Distimia e Guilty.",
    specialties: ["Direção Principal", "Programação", "Arquitetura de Jogo"],
    productionNote: "Direção geral & programação em Distimia",
  },
  {
    code: "02",
    name: "Migz",
    role: "Diretor Principal do Jogo",
    discipline: "Direção Principal",
    focus:
      "Direção principal dos jogos ao lado de Dev Hito, conduzindo a visão criativa, ritmo de terror psicológico e experiência central.",
    specialties: ["Direção Principal", "Visão Criativa", "Direção de Gameplay"],
    productionNote: "Direção principal de Distimia",
  },
  {
    code: "03",
    name: "Legba",
    role: "Roteiro",
    discipline: "Roteiro",
    focus:
      "Escrita de roteiro, construção psicológica dos personagens, diálogos, documentos diegéticos e mitologia narrativa do estúdio.",
    specialties: ["Roteiro", "Narrativa Psicológica", "Documentos Diegéticos"],
    productionNote: "Roteiro & estrutura narrativa de Distimia",
  },
  {
    code: "04",
    name: "Java",
    role: "Composição Musical",
    discipline: "Composição Musical",
    focus:
      "Composição da trilha sonora original, identidade acústica sombria e temas musicais que sustentam a tensão de Distimia e Guilty.",
    specialties: ["Composição Musical", "Trilha Sonora Original", "Identidade Sonora"],
    productionNote: "Trilha sonora & atmosfera musical",
  },
  {
    code: "05",
    name: "Bruno",
    role: "Programador",
    discipline: "Programação",
    focus:
      "Programação de sistemas de jogo, mecânicas interativas, lógica de eventos e implementação técnica ao lado de Dev Hito.",
    specialties: ["Programação", "Sistemas de Jogo", "Implementação Técnica"],
    productionNote: "Programação de sistemas em Distimia",
  },
  {
    code: "06",
    name: "Audrey",
    role: "Modeladora 3D",
    discipline: "Modelagem 3D",
    focus:
      "Modelagem 3D de cenários, objetos diegéticos e ativos tridimensionais que dão forma física aos mundos da SouthLight Interactive.",
    specialties: ["Modelagem 3D", "Assets & Cenários", "Objetos Diegéticos"],
    productionNote: "Modelagem 3D para Distimia",
  },
];

const DOSSIER_CARD_STYLE = {
  "--spotlight-card-surface": "rgba(10, 10, 10, 0.9)",
  "--spotlight-card-border": "rgba(255, 255, 255, 0.1)",
  borderRadius: "28px",
} as CSSProperties;

export default function TeamSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const dossierRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const activeMember = TEAM_MEMBERS[activeIndex];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || reduced) return;

      const rows = section.querySelectorAll<HTMLElement>("[data-team-row]");
      if (rows.length) {
        gsap.from(rows, {
          x: 32,
          opacity: 0,
          duration: 0.65,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        });
      }
    },
    { scope: sectionRef, dependencies: [reduced] }
  );

  useGSAP(
    () => {
      const container = dossierRef.current;
      if (!container || reduced) return;

      const body = container.querySelector<HTMLElement>("[data-dossier-body]");
      if (!body) return;

      gsap.fromTo(
        body,
        { y: 10, opacity: 0.35 },
        {
          y: 0,
          opacity: 1,
          duration: 0.32,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { scope: dossierRef, dependencies: [activeIndex, reduced] }
  );

  return (
    <section
      ref={sectionRef}
      id="team"
      tabIndex={-1}
      className="relative overflow-hidden bg-[#0A0A0A] px-4 py-24 text-[#E5E4E2] sm:px-6 md:py-36 lg:px-10"
    >
      {/* Dynamic React Bits ColorBends Gradient Background */}
      <ColorBends
        colors={["#0A0A0A", "#536878", "#162029", "#E5E4E2"]}
        speed={0.32}
        scale={1.15}
        warpStrength={1.2}
        mouseInfluence={0.35}
        opacity={0.4}
        className="pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-transparent to-[#0A0A0A]"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Section Header */}
        <div className="mb-14 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2
              className="font-bold text-[#E5E4E2]"
              style={{
                fontFamily: "var(--font-nhg)",
                fontSize: "clamp(2.3rem, 4.8vw, 4.3rem)",
                lineHeight: 0.98,
                letterSpacing: "-0.035em",
              }}
            >
              <Shuffle
                text="Quem constrói as"
                tag="span"
                textAlign="left"
                rootMargin="-20px"
                triggerOnce={true}
                triggerOnHover={true}
                hoverRadius={85}
                motionBlur={true}
                color="#E5E4E2"
                accentColor="#536878"
                className="shuffle-label inline text-left"
                style={{
                  fontFamily: "var(--font-nhg)",
                  fontSize: "inherit",
                  fontWeight: "inherit",
                  textTransform: "none",
                  lineHeight: "inherit",
                  letterSpacing: "inherit",
                }}
              />{" "}
              <em
                className="font-normal text-[#E5E4E2]"
                style={{
                  fontFamily: "var(--font-instrument)",
                  fontStyle: "italic",
                  fontSize: "1.06em",
                }}
              >
                sombras
              </em>{" "}
              <Shuffle
                text="da SouthLight"
                tag="span"
                textAlign="left"
                rootMargin="-20px"
                triggerOnce={true}
                triggerOnHover={true}
                hoverRadius={85}
                motionBlur={true}
                color="#E5E4E2"
                accentColor="#536878"
                className="shuffle-label inline text-left"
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
          </div>

          <div className="lg:col-span-5">
            <p
              className="max-w-[54ch] text-sm leading-relaxed text-[#B8C4CE] md:text-base"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              Um núcleo independente multidisciplinar unido para desenvolver{" "}
              <strong className="font-semibold text-[#E5E4E2]">Distimia</strong>{" "}
              e preservar o padrão técnico inaugurado em{" "}
              <strong className="font-semibold text-[#E5E4E2]">Guilty</strong>.
            </p>
          </div>
        </div>

        {/* 12-Column Interactive Squircle Roster Split */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Sticky Active Member Dossier (Cols 1-5) */}
          <div
            ref={dossierRef}
            className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start"
          >
            <TiltedCard
              rotateAmplitude={5.5}
              scaleOnHover={1.012}
              glareColor="rgba(83, 104, 120, 0.2)"
              className="studio-squircle rounded-[28px]"
            >
              <GlareHover
                width="100%"
                borderRadius="28px"
                borderColor="transparent"
                background="transparent"
                glareColor="#E5E4E2"
                glareOpacity={0.14}
                glareAngle={-32}
                glareSize={220}
                mode="hover"
                className="studio-squircle block w-full"
              >
                <SpotlightCard
                  spotlightColor="#536878"
                  intensity={0.28}
                  borderGlow={0.85}
                  grain={0.14}
                  className="studio-squircle relative flex min-h-[380px] w-full flex-col justify-between p-7 text-left sm:p-9"
                  style={DOSSIER_CARD_STYLE}
                >
                  <div data-dossier-body="" className="space-y-6">
                    <div className="flex items-center justify-between">
                      <span
                        className="studio-tabular text-xs font-medium uppercase tracking-[0.18em] text-[#A6B7C5]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        <DecryptedText
                          text={`Membro ${activeMember.code} / 06`}
                          animateOn="both"
                          speed={28}
                        />
                      </span>
                      <LogoMark
                        size={22}
                        className="text-[#E5E4E2]"
                        title="SouthLight Interactive"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center">
                        <GlitchText
                          key={activeMember.name}
                          trigger="hover"
                          mode="rgb"
                          offset={3}
                          speed={0.45}
                          intensity={0.85}
                          shadowColors={["#536878", "#E5E4E2"]}
                          fontSize="2.35rem"
                          fontWeight={700}
                          color="#E5E4E2"
                          className="!m-0 tracking-tight"
                        >
                          {activeMember.name}
                        </GlitchText>
                      </div>
                      <p
                        className="text-xs font-medium uppercase tracking-[0.12em] text-[#B8C4CE]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        <DecryptedText
                          text={activeMember.role}
                          animateOn="both"
                          speed={26}
                        />
                      </p>
                    </div>

                    <BlurText
                      key={activeMember.code}
                      text={activeMember.focus}
                      tag="p"
                      animateBy="words"
                      delay={16}
                      threshold={0.05}
                      triggerOnHover={true}
                      className="max-w-[52ch] text-sm leading-relaxed text-[#E5E4E2]/85 sm:text-base"
                      style={{ fontFamily: "var(--font-inter)" }}
                    />
                  </div>

                  <div className="mt-8 space-y-4 border-t border-white/10 pt-5">
                    <div className="flex flex-wrap gap-2">
                      {activeMember.specialties.map((spec) => (
                        <span
                          key={spec}
                          className="studio-squircle-sm rounded-[12px] border border-white/10 bg-[#536878]/18 px-3 py-1.5 text-[11px] font-medium text-[#E5E4E2]"
                          style={{ fontFamily: "var(--font-helvetica)" }}
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                    <p
                      className="text-xs text-[#A6B7C5]"
                      style={{ fontFamily: "var(--font-helvetica)" }}
                    >
                      <DecryptedText
                        text={activeMember.productionNote}
                        animateOn="both"
                        speed={26}
                      />
                    </p>
                  </div>
                </SpotlightCard>
              </GlareHover>
            </TiltedCard>
          </div>

          {/* Right Spaced Interactive Squircle Roster List (Cols 6-12) */}
          <div className="lg:col-span-7">
            <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
              {TEAM_MEMBERS.map((member, index) => {
                const isActive = index === activeIndex;
                return (
                  <li key={member.code} data-team-row="">
                    <GlareHover
                      width="100%"
                      borderRadius="22px"
                      borderColor="transparent"
                      background="transparent"
                      glareColor="#536878"
                      glareOpacity={0.16}
                      glareSize={200}
                      className="studio-squircle-md block w-full"
                    >
                      <button
                        type="button"
                        data-cursor={member.name.toUpperCase()}
                        onPointerEnter={() => setActiveIndex(index)}
                        onFocus={() => setActiveIndex(index)}
                        onClick={() => setActiveIndex(index)}
                        aria-current={isActive ? "true" : undefined}
                        className={`studio-squircle-md group flex w-full cursor-pointer flex-col gap-2 rounded-[22px] border px-6 py-5 text-left transition-all duration-300 ${
                          isActive
                            ? "border-[#536878]/60 bg-[#536878]/20 shadow-[0_14px_34px_rgba(0,0,0,0.35)]"
                            : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-4">
                          <div className="flex items-baseline gap-4 sm:gap-6">
                            <span
                              className="studio-tabular text-xs uppercase tracking-[0.18em] text-[#A6B7C5]"
                              style={{ fontFamily: "var(--font-helvetica)" }}
                            >
                              {member.code}
                            </span>
                            <span
                              className="text-2xl font-bold tracking-[-0.02em] text-[#E5E4E2] sm:text-3xl"
                              style={{ fontFamily: "var(--font-nhg)" }}
                            >
                              {member.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className="hidden text-xs uppercase tracking-[0.12em] text-[#B8C4CE] sm:inline"
                              style={{ fontFamily: "var(--font-helvetica)" }}
                            >
                              <DecryptedText
                                text={member.discipline}
                                animateOn="hover"
                                speed={26}
                              />
                            </span>
                            <ArrowUpRight
                              className={`h-4 w-4 transition-transform duration-300 ${
                                isActive
                                  ? "translate-x-0.5 -translate-y-0.5 text-[#E5E4E2]"
                                  : "text-[#A6B7C5] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              }`}
                            />
                          </div>
                        </div>

                        <p
                          className="text-xs text-[#B8C4CE] sm:pl-9"
                          style={{ fontFamily: "var(--font-inter)" }}
                        >
                          {member.role}
                        </p>
                      </button>
                    </GlareHover>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
