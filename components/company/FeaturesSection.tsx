"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, FileText, PauseCircle, X } from "lucide-react";
import LogoMark from "@/components/brand/LogoMark";
import Aurora from "@/components/reactbits/Aurora";
import BlurText from "@/components/reactbits/BlurText";
import DecryptedText from "@/components/reactbits/DecryptedText";
import Dither from "@/components/reactbits/Dither";
import GlareHover from "@/components/reactbits/GlareHover";
import GlitchText from "@/components/reactbits/GlitchText";
import Magnet from "@/components/reactbits/Magnet";
import Shuffle from "@/components/reactbits/Shuffle";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import TiltedCard from "@/components/reactbits/TiltedCard";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap-config";
import { usePageTransition } from "./TransitionProvider";

const STAGES = [
  { id: "distimia", code: "I", label: "DISTIMIA", status: "Em Produção" },
  { id: "guilty", code: "II", label: "GUILTY", status: "Pausado" },
  { id: "engineering", code: "III", label: "ENGENHARIA", status: "Arquivo" },
];

const STAGE_AURORA_STOPS: Record<number, [string, string, string]> = {
  0: ["#0A0A0A", "#6e1d24", "#536878"],
  1: ["#0A0A0A", "#536878", "#24333d"],
  2: ["#0A0A0A", "#3c5060", "#E5E4E2"],
};

const DISTIMIA_PILLARS = [
  { code: "01", label: "Distorção de Realidade" },
  { code: "02", label: "Terror Psicológico" },
  { code: "03", label: "Espaços Liminares" },
  { code: "04", label: "Áudio Binaural" },
];

const GUILTY_MECHANICS = [
  {
    code: "MEC_01",
    title: "Sanidade Psicológica",
    desc: "Alucinações visuais e auditivas se mesclam à realidade conforme a tensão aumenta.",
  },
  {
    code: "MEC_02",
    title: "Recursos Escassos",
    desc: "Cada bateria para a lanterna, curativo ou munição carrega o peso de uma escolha de vida ou morte.",
  },
  {
    code: "MEC_03",
    title: "Áudio Diegético Espacial",
    desc: "O som é sua melhor ferramenta de detecção e, simultaneamente, seu maior perigo.",
  },
];

const GUILTY_THUMBS = [
  {
    src: "/assets/images/devlog/character-study-01.webp",
    label: "Estudo de Personagem 01",
  },
  {
    src: "/assets/images/devlog/weapon-pickup-poster.webp",
    label: "Sistema de Coleta",
  },
  {
    src: "/assets/images/devlog/note-system-poster.webp",
    label: "Sistema de Notas",
  },
];

const PILLAR_CARD_STYLE = {
  "--spotlight-card-surface": "rgba(255, 255, 255, 0.03)",
  "--spotlight-card-border": "rgba(255, 255, 255, 0.1)",
  borderRadius: "16px",
} as CSSProperties;

const MECH_CARD_STYLE = {
  "--spotlight-card-surface": "rgba(255, 255, 255, 0.03)",
  "--spotlight-card-border": "rgba(255, 255, 255, 0.1)",
  borderRadius: "18px",
} as CSSProperties;

const PROTO_CARD_STYLE = {
  "--spotlight-card-surface": "rgba(255, 255, 255, 0.025)",
  "--spotlight-card-border": "rgba(255, 255, 255, 0.1)",
  borderRadius: "22px",
} as CSSProperties;

export default function FeaturesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [distimiaModalOpen, setDistimiaModalOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useReducedMotion();
  const { navigateWithTransition } = usePageTransition();

  const activeAuroraStops = useMemo(
    () => STAGE_AURORA_STOPS[activeIndex] ?? STAGE_AURORA_STOPS[0],
    [activeIndex]
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      stageRefs.current.forEach((stageEl, idx) => {
        if (!stageEl) return;

        ScrollTrigger.create({
          trigger: stageEl,
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });

        if (!reduced) {
          gsap.fromTo(
            stageEl,
            { y: 44, scale: 0.975, opacity: 0.25 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.78,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: stageEl,
                start: "top 86%",
                once: true,
              },
            }
          );

          const items = stageEl.querySelectorAll<HTMLElement>("[data-stage-item]");
          if (items.length) {
            gsap.from(items, {
              y: 22,
              opacity: 0,
              duration: 0.56,
              stagger: 0.06,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: stageEl,
                start: "top 82%",
                once: true,
              },
            });
          }
        }
      });
    },
    { scope: sectionRef, dependencies: [reduced] }
  );

  useEffect(() => {
    if (!distimiaModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDistimiaModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [distimiaModalOpen]);

  const scrollToStage = (index: number) => {
    stageRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="games"
      tabIndex={-1}
      className="relative bg-[#0A0A0A] px-4 py-24 text-[#E5E4E2] sm:px-6 md:py-36 lg:px-10"
    >
      {/* Sticky React Bits Aurora + Dither Shaders Scoped to Games Section */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <Aurora
            colorStops={activeAuroraStops}
            amplitude={1.1}
            blend={0.6}
            speed={0.55}
            mouseReact={true}
            mouseInfluence={0.25}
            opacity={0.55}
            className="pointer-events-none absolute inset-0"
          />
          <Dither
            waveColor={[0.325, 0.408, 0.471]}
            backgroundColor={[0.039, 0.039, 0.039]}
            colorNum={4}
            pixelSize={3}
            waveSpeed={0.024}
            waveFrequency={2.5}
            waveAmplitude={0.3}
            ditherMode="bayer4"
            enableMouseInteraction={true}
            mouseEffect="reveal"
            mouseRadius={0.45}
            clickRipple={true}
            dpr={1}
            className="h-full w-full opacity-55 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/90 via-[#0A0A0A]/52 to-[#0A0A0A]/95" />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Section Header + Minimalist Squircle Stage Selector */}
        <div className="mb-14 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2
              className="font-bold text-[#E5E4E2]"
              style={{
                fontFamily: "var(--font-nhg)",
                fontSize: "clamp(2.4rem, 5vw, 4.4rem)",
                lineHeight: 0.98,
                letterSpacing: "-0.035em",
              }}
            >
              <Shuffle
                text="Dois universos forjados na sombra"
                tag="span"
                textAlign="left"
                rootMargin="-20px"
                triggerOnce={true}
                triggerOnHover={true}
                hoverRadius={95}
                effect="slide"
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
          </div>

          <div className="lg:col-span-5">
            <div
              role="tablist"
              aria-label="Seleção de universos da SouthLight"
              className="studio-squircle-md grid grid-cols-3 gap-2 rounded-[20px] border border-white/10 bg-[#0A0A0A]/80 p-1.5 backdrop-blur-xl"
            >
              {STAGES.map((stage, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-cursor={stage.label}
                    onClick={() => scrollToStage(idx)}
                    className={`studio-squircle-sm flex cursor-pointer flex-col items-start gap-0.5 rounded-[14px] px-3.5 py-2.5 text-left transition-colors ${
                      isActive
                        ? "bg-[#536878]/35 text-[#E5E4E2]"
                        : "bg-transparent text-[#B8C4CE] hover:bg-white/[0.06] hover:text-[#E5E4E2]"
                    }`}
                  >
                    <span
                      className="text-[10px] uppercase tracking-[0.14em] text-[#A6B7C5]"
                      style={{ fontFamily: "var(--font-helvetica)" }}
                    >
                      <DecryptedText
                        text={`${stage.code} · ${stage.status}`}
                        animateOn="hover"
                        speed={28}
                      />
                    </span>
                    <span
                      className="text-xs font-bold tracking-tight sm:text-sm"
                      style={{ fontFamily: "var(--font-nhg)" }}
                    >
                      {stage.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-12 md:gap-16">
          {/* STAGE 01: DISTIMIA (Spaced Squircle Stage) */}
          <div
            ref={(el) => {
              stageRefs.current[0] = el;
            }}
            data-stage={0}
            className="studio-squircle-lg rounded-[32px] border border-white/10 bg-[#0A0A0A]/85 p-6 backdrop-blur-2xl sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Cols 1-7: Cinema Viewport */}
              <div data-stage-item="" className="lg:col-span-7">
                <TiltedCard
                  rotateAmplitude={4.5}
                  scaleOnHover={1.01}
                  glareColor="rgba(168, 60, 50, 0.22)"
                  className="studio-squircle-md rounded-[22px]"
                >
                  <button
                    type="button"
                    data-cursor="ABRIR DOSSIÊ"
                    onClick={() => setDistimiaModalOpen(true)}
                    aria-label="Abrir dossiê de Distimia"
                    className="studio-squircle-md group relative aspect-video w-full cursor-pointer overflow-hidden rounded-[22px] border border-white/10 bg-[#0A0A0A] text-left lg:min-h-[430px]"
                  >
                    <video
                      src="/assets/video/ambient/atmosphere.mp4"
                      poster="/assets/images/atmosphere-poster.webp"
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover brightness-90 contrast-110 transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "repeating-linear-gradient(0deg, rgba(10,10,10,0.22) 0 1px, transparent 1px 3px), linear-gradient(180deg, rgba(10,10,10,0.4) 0%, transparent 45%, rgba(10,10,10,0.88) 100%)",
                      }}
                    />

                    <div className="absolute left-5 right-5 top-5 flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="studio-squircle-sm studio-tabular rounded-[10px] bg-[#0A0A0A]/75 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-[#E5E4E2] backdrop-blur-md"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        <DecryptedText
                          text="CAM_01 // DISTIMIA"
                          animateOn="both"
                          speed={34}
                        />
                      </span>
                      <span
                        className="studio-squircle-sm inline-flex items-center gap-2 rounded-[10px] bg-[#0A0A0A]/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-emerald-300 backdrop-blur-md"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        Em Desenvolvimento Ativo
                      </span>
                    </div>

                    <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/assets/brand/distimia-logo.png"
                          alt="Distimia"
                          className="h-6 w-auto object-contain opacity-90 drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]"
                        />
                        <span
                          className="hidden text-xs font-medium uppercase tracking-[0.14em] text-[#E5E4E2]/90 sm:inline"
                          style={{ fontFamily: "var(--font-helvetica)" }}
                        >
                          · Abrir Dossiê de Produção
                        </span>
                      </div>
                      <LogoMark size={24} className="text-[#E5E4E2]" />
                    </div>
                  </button>
                </TiltedCard>
              </div>

              {/* Cols 8-12: Lore, Spec Pills & CTA */}
              <div className="flex flex-col justify-between gap-7 lg:col-span-5">
                <div data-stage-item="" className="space-y-4">
                  <h3 className="m-0">
                    <span className="sr-only">DISTIMIA</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/brand/distimia-logo.png"
                      alt="DISTIMIA"
                      className="h-12 w-auto select-none object-contain transition-all duration-500 hover:scale-[1.02] hover:drop-shadow-[0_0_24px_rgba(220,38,38,0.28)] sm:h-14 md:h-16"
                    />
                  </h3>

                  <p
                    className="text-xs font-medium uppercase tracking-[0.14em] text-[#A6B7C5]"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    <DecryptedText
                      text="Terror Psicológico Autoral · Foco Principal"
                      animateOn="both"
                      speed={28}
                    />
                  </p>

                  <p
                    className="max-w-[58ch] text-sm leading-relaxed text-[#E5E4E2]/85 sm:text-base"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    Nosso projeto principal em produção ativa. Distimia mergulha
                    no terror psicológico puro: deterioração da memória, espaços
                    liminares que mudam silenciosamente no escuro e uma
                    narrativa onde a percepção do jogador nunca é confiável.
                  </p>
                </div>

                {/* Spaced Squircle Pillars Grid */}
                <div data-stage-item="" className="grid grid-cols-2 gap-3">
                  {DISTIMIA_PILLARS.map((pillar) => (
                    <SpotlightCard
                      key={pillar.code}
                      spotlightColor="#a83c32"
                      intensity={0.22}
                      borderGlow={0.75}
                      className="studio-squircle-sm p-4"
                      style={PILLAR_CARD_STYLE}
                    >
                      <span
                        className="studio-tabular block text-[10px] uppercase tracking-[0.14em] text-[#A6B7C5]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        <DecryptedText
                          text={pillar.code}
                          animateOn="both"
                          speed={35}
                        />
                      </span>
                      <span
                        className="mt-1 block text-xs font-medium text-[#E5E4E2]"
                        style={{ fontFamily: "var(--font-inter)" }}
                      >
                        {pillar.label}
                      </span>
                    </SpotlightCard>
                  ))}
                </div>

                <div data-stage-item="">
                  <Magnet
                    padding={28}
                    magnetStrength={3.2}
                    className="w-full"
                    wrapperClassName="block w-full"
                  >
                    <GlareHover
                      width="100%"
                      borderRadius="18px"
                      borderColor="transparent"
                      background="#E5E4E2"
                      glareColor="#536878"
                      glareOpacity={0.25}
                      glareSize={180}
                      className="studio-squircle-md block w-full"
                    >
                      <button
                        type="button"
                        data-cursor="ABRIR DOSSIÊ"
                        onClick={() => setDistimiaModalOpen(true)}
                        className="studio-squircle-md flex w-full cursor-pointer items-center justify-between rounded-[18px] bg-[#E5E4E2] px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#0A0A0A] transition-colors hover:bg-white"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <FileText className="h-4 w-4" />
                          <span>Abrir Dossiê de Distimia</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </GlareHover>
                  </Magnet>
                </div>
              </div>
            </div>
          </div>

          {/* STAGE 02: GUILTY (Spaced Squircle Portal + Mechanics + Filmstrip) */}
          <div
            ref={(el) => {
              stageRefs.current[1] = el;
            }}
            data-stage={1}
            className="studio-squircle-lg rounded-[32px] border border-white/10 bg-[#0A0A0A]/85 p-6 backdrop-blur-2xl sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Cols 1-5: Spec & Spaced Guilty Mechanics */}
              <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                <div data-stage-item="" className="space-y-4">
                  <h3 className="m-0">
                    <GlitchText
                      speed={0.3}
                      intensity={0.24}
                      offset={5}
                      shadowColors={["#a83c32", "#536878"]}
                      trigger="hover"
                      fontSize="clamp(2.1rem, 3.6vw, 3rem)"
                      fontWeight={700}
                      color="#E5E4E2"
                      className="!m-0"
                    >
                      GUILTY
                    </GlitchText>
                  </h3>

                  <span
                    className="studio-squircle-sm inline-flex items-center gap-1.5 rounded-[12px] bg-amber-500/15 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-amber-300"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    <PauseCircle className="h-3.5 w-3.5" />
                    Pausado · Página Oficial Disponível
                  </span>

                  <p
                    className="max-w-[58ch] text-sm leading-relaxed text-[#E5E4E2]/85 sm:text-base"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    Survival horror em primeira pessoa ambientado em um
                    hospital abandonado com estética analógica de PS2. O
                    desenvolvimento encontra-se pausado enquanto concentramos
                    forças em Distimia, mas toda a experiência oficial permanece
                    acessível em{" "}
                    <strong className="font-semibold text-[#E5E4E2]">
                      /guilty
                    </strong>
                    .
                  </p>
                </div>

                {/* Spaced Squircle Mechanics */}
                <div data-stage-item="" className="flex flex-col gap-3">
                  {GUILTY_MECHANICS.map((mech) => (
                    <SpotlightCard
                      key={mech.code}
                      spotlightColor="#536878"
                      intensity={0.22}
                      borderGlow={0.75}
                      className="studio-squircle-md p-4"
                      style={MECH_CARD_STYLE}
                    >
                      <h4
                        className="text-xs font-bold uppercase tracking-[0.12em] text-[#E5E4E2]"
                        style={{ fontFamily: "var(--font-nhg)" }}
                      >
                        {mech.title}
                      </h4>
                      <p
                        className="mt-1 text-xs leading-relaxed text-[#B8C4CE]"
                        style={{ fontFamily: "var(--font-inter)" }}
                      >
                        {mech.desc}
                      </p>
                    </SpotlightCard>
                  ))}
                </div>

                <div data-stage-item="">
                  <Magnet
                    padding={28}
                    magnetStrength={3.2}
                    className="w-full"
                    wrapperClassName="block w-full"
                  >
                    <GlareHover
                      width="100%"
                      borderRadius="18px"
                      borderColor="transparent"
                      background="#536878"
                      glareColor="#E5E4E2"
                      glareOpacity={0.25}
                      glareSize={180}
                      className="studio-squircle-md block w-full"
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
                        className="studio-squircle-md flex w-full cursor-pointer items-center justify-between rounded-[18px] bg-[#536878] px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#E5E4E2] transition-colors hover:bg-[#465967]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        <span>Acessar Página de Guilty (/guilty)</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </GlareHover>
                  </Magnet>
                </div>
              </div>

              {/* Cols 6-12: Spaced Interactive Video Portal + Devlog Filmstrip */}
              <div
                data-stage-item=""
                className="flex flex-col gap-4 lg:col-span-7"
              >
                <TiltedCard
                  rotateAmplitude={4.5}
                  scaleOnHover={1.01}
                  glareColor="rgba(83, 104, 120, 0.22)"
                  className="studio-squircle-md rounded-[22px]"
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
                    aria-label="Acessar página oficial do jogo Guilty"
                    className="studio-squircle-md group relative aspect-video w-full cursor-pointer overflow-hidden rounded-[22px] border border-white/10 bg-[#0A0A0A] text-left"
                  >
                    <video
                      src="/assets/video/devlog/the-beginning-preview.mp4"
                      poster="/assets/images/devlog/the-beginning-poster.webp"
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-transparent to-[#0A0A0A]/30"
                    />
                    <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3">
                      <span
                        className="text-xs font-medium uppercase tracking-[0.14em] text-[#E5E4E2]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        Hospital Abandonado · Registro In-Engine
                      </span>
                      <span
                        className="studio-squircle-sm inline-flex items-center gap-1.5 rounded-[10px] border border-white/25 bg-[#0A0A0A]/80 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#E5E4E2]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        Entrar em /guilty
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                </TiltedCard>

                {/* Spaced Squircle Devlog Filmstrip */}
                <div className="grid grid-cols-3 gap-3.5">
                  {GUILTY_THUMBS.map((thumb) => (
                    <button
                      key={thumb.src}
                      type="button"
                      data-cursor="VER DEVLOG"
                      onClick={() =>
                        navigateWithTransition(
                          "/guilty",
                          "CARREGANDO ARQUIVO // GUILTY"
                        )
                      }
                      className="studio-squircle-sm group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-[16px] border border-white/10 bg-[#0A0A0A] text-left"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb.src}
                        alt={thumb.label}
                        className="h-full w-full object-cover opacity-85 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
                      <span
                        className="absolute bottom-2.5 left-3 right-3 truncate text-[11px] font-medium text-[#E5E4E2]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        {thumb.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* STAGE 03: ENGINE LAB & TACTILE ARCHITECTURE */}
          <div
            ref={(el) => {
              stageRefs.current[2] = el;
            }}
            data-stage={2}
            className="studio-squircle-lg rounded-[32px] border border-white/10 bg-[#0A0A0A]/85 p-6 backdrop-blur-2xl sm:p-8 lg:p-10"
          >
            <div
              data-stage-item=""
              className="mb-8 flex flex-wrap items-center justify-between gap-6"
            >
              <div className="space-y-2">
                <BlurText
                  text="Laboratório de Engenharia & Interfaces Diegéticas"
                  tag="h3"
                  animateBy="words"
                  delay={24}
                  triggerOnHover={true}
                  className="text-2xl font-bold tracking-[-0.02em] text-[#E5E4E2] md:text-3xl"
                  style={{ fontFamily: "var(--font-nhg)" }}
                />
                <p
                  className="max-w-[65ch] text-sm leading-relaxed text-[#B8C4CE]"
                  style={{ fontFamily: "var(--font-inter)" }}
                >
                  Capturas diretas do motor. A base tátil construída em Guilty
                  sustenta os sistemas sensoriais de Distimia — sem HUD
                  invasivo, apenas presença física no ambiente.
                </p>
              </div>

              <Magnet padding={24} magnetStrength={3.5}>
                <button
                  type="button"
                  data-cursor="ABRIR /GUILTY"
                  onClick={() =>
                    navigateWithTransition(
                      "/guilty",
                      "CARREGANDO ARQUIVO // GUILTY"
                    )
                  }
                  className="studio-squircle-sm inline-flex cursor-pointer items-center gap-2 rounded-[14px] border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#E5E4E2] transition-colors hover:bg-white/[0.1]"
                  style={{ fontFamily: "var(--font-helvetica)" }}
                >
                  <span>Ver Registros em /guilty</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </Magnet>
            </div>

            <div
              data-stage-item=""
              className="grid grid-cols-1 gap-6 md:grid-cols-2"
            >
              <TiltedCard
                rotateAmplitude={4}
                scaleOnHover={1.01}
                glareColor="rgba(83, 104, 120, 0.18)"
                className="studio-squircle-md rounded-[22px]"
              >
                <SpotlightCard
                  spotlightColor="#536878"
                  intensity={0.2}
                  borderGlow={0.7}
                  className="studio-squircle-md p-4"
                  style={PROTO_CARD_STYLE}
                >
                  <div className="studio-squircle-sm aspect-video overflow-hidden rounded-[16px] bg-black">
                    <video
                      src="/assets/video/devlog/weapon-pickup-preview.mp4"
                      poster="/assets/images/devlog/weapon-pickup-poster.webp"
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-4 px-1">
                    <span
                      className="text-sm font-semibold text-[#E5E4E2]"
                      style={{ fontFamily: "var(--font-nhg)" }}
                    >
                      Coleta de Armas · Sistema Tátil
                    </span>
                    <span
                      className="studio-tabular text-xs uppercase tracking-[0.12em] text-[#A6B7C5]"
                      style={{ fontFamily: "var(--font-helvetica)" }}
                    >
                      <DecryptedText
                        text="PROTÓTIPO 01"
                        animateOn="both"
                        speed={34}
                      />
                    </span>
                  </div>
                </SpotlightCard>
              </TiltedCard>

              <TiltedCard
                rotateAmplitude={4}
                scaleOnHover={1.01}
                glareColor="rgba(83, 104, 120, 0.18)"
                className="studio-squircle-md rounded-[22px]"
              >
                <SpotlightCard
                  spotlightColor="#536878"
                  intensity={0.2}
                  borderGlow={0.7}
                  className="studio-squircle-md p-4"
                  style={PROTO_CARD_STYLE}
                >
                  <div className="studio-squircle-sm aspect-video overflow-hidden rounded-[16px] bg-black">
                    <video
                      src="/assets/video/devlog/note-system-preview.mp4"
                      poster="/assets/images/devlog/note-system-poster.webp"
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-4 px-1">
                    <span
                      className="text-sm font-semibold text-[#E5E4E2]"
                      style={{ fontFamily: "var(--font-nhg)" }}
                    >
                      Sistema de Notas · Narrativa Diegética
                    </span>
                    <span
                      className="studio-tabular text-xs uppercase tracking-[0.12em] text-[#A6B7C5]"
                      style={{ fontFamily: "var(--font-helvetica)" }}
                    >
                      <DecryptedText
                        text="PROTÓTIPO 02"
                        animateOn="both"
                        speed={34}
                      />
                    </span>
                  </div>
                </SpotlightCard>
              </TiltedCard>
            </div>
          </div>
        </div>
      </div>

      {/* Minimalist Squircle Dossier Dialog for Distimia */}
      {distimiaModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="distimia-dossier-title"
        >
          <button
            type="button"
            aria-label="Fechar dossiê"
            onClick={() => setDistimiaModalOpen(false)}
            className="absolute inset-0 cursor-pointer bg-[#0A0A0A]/85 backdrop-blur-md"
          />
          <div className="studio-squircle-lg relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[32px] border border-white/15 bg-[#0A0A0A] text-[#E5E4E2] shadow-2xl animate-fade-in-down">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span
                  className="text-xs uppercase tracking-[0.16em] text-[#E5E4E2]"
                  style={{ fontFamily: "var(--font-helvetica)" }}
                >
                  Dossiê Oficial // Em Desenvolvimento
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDistimiaModalOpen(false)}
                aria-label="Fechar"
                className="studio-squircle-sm flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] border border-white/15 text-[#E5E4E2] transition-colors hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-6 p-6 sm:p-8">
              <div className="space-y-2">
                <h3 id="distimia-dossier-title" className="m-0">
                  <span className="sr-only">DISTIMIA</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/brand/distimia-logo.png"
                    alt="DISTIMIA"
                    className="h-10 w-auto select-none object-contain sm:h-12"
                  />
                </h3>
                <p
                  className="text-xs uppercase tracking-[0.14em] text-[#A6B7C5]"
                  style={{ fontFamily: "var(--font-helvetica)" }}
                >
                  Terror Psicológico · SouthLight Interactive
                </p>
              </div>

              <div className="studio-squircle-md aspect-video overflow-hidden rounded-[20px] border border-white/10 bg-black">
                <video
                  src="/assets/video/ambient/abstract-fog.mp4"
                  poster="/assets/images/atmosphere-poster.webp"
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              </div>

              <p
                className="max-w-[60ch] text-sm leading-relaxed text-[#E5E4E2]/85 sm:text-base"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                Distimia é o próximo capítulo da SouthLight Interactive. Em vez
                de monstros previsíveis, o antagonista é a própria fratura entre
                memória, culpa e percepção. Ambientes mudam silenciosamente fora
                do campo de visão e o áudio binaural transforma cada silêncio em
                suspeita.
              </p>

              <dl className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
                <div>
                  <dt
                    className="text-[11px] uppercase tracking-[0.14em] text-[#A6B7C5]"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    Gênero
                  </dt>
                  <dd
                    className="mt-1 text-sm font-medium text-[#E5E4E2]"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    Terror Psicológico Narrativo
                  </dd>
                </div>
                <div>
                  <dt
                    className="text-[11px] uppercase tracking-[0.14em] text-[#A6B7C5]"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    Status de Produção
                  </dt>
                  <dd
                    className="mt-1 text-sm font-medium text-emerald-300"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    Em Desenvolvimento Ativo
                  </dd>
                </div>
                <div>
                  <dt
                    className="text-[11px] uppercase tracking-[0.14em] text-[#A6B7C5]"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    Pilares
                  </dt>
                  <dd
                    className="mt-1 text-sm font-medium text-[#E5E4E2]"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    Paranoia, Espaços Liminares, Áudio Espacial
                  </dd>
                </div>
                <div>
                  <dt
                    className="text-[11px] uppercase tracking-[0.14em] text-[#A6B7C5]"
                    style={{ fontFamily: "var(--font-helvetica)" }}
                  >
                    Estúdio
                  </dt>
                  <dd
                    className="mt-1 text-sm font-medium text-[#E5E4E2]"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    SouthLight Interactive
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
