"use client";

import { useRef } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import LogoMark, { Wordmark } from "@/components/brand/LogoMark";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import Aurora from "@/components/reactbits/Aurora";
import DecryptedText from "@/components/reactbits/DecryptedText";
import GlareHover from "@/components/reactbits/GlareHover";
import GlitchText from "@/components/reactbits/GlitchText";
import LightRays from "@/components/reactbits/LightRays";
import Magnet from "@/components/reactbits/Magnet";
import Shuffle from "@/components/reactbits/Shuffle";
import TiltedCard from "@/components/reactbits/TiltedCard";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { usePageTransition } from "./TransitionProvider";

const NAV_LINKS = [
  { label: "O Estúdio", target: "about" },
  { label: "Jogos & Universos", target: "games" },
  { label: "Manifesto", target: "philosophy" },
  { label: "Equipe", target: "team" },
  { label: "Contato", target: "contact" },
];

const FOOTER_TEAM = [
  { name: "Dev Hito", role: "Diretor Principal & Programador" },
  { name: "Migz", role: "Diretor Principal" },
  { name: "Legba", role: "Roteiro" },
  { name: "Java", role: "Composição Musical" },
  { name: "Bruno", role: "Programador" },
  { name: "Audrey", role: "Modeladora 3D" },
];

export default function FooterSection() {
  const footerRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { navigateWithTransition } = usePageTransition();

  useGSAP(
    () => {
      const footer = footerRef.current;
      if (!footer || reduced) return;

      const portals = footer.querySelectorAll<HTMLElement>("[data-contact-portal]");
      if (portals.length) {
        gsap.from(portals, {
          y: 34,
          opacity: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: portals[0],
            start: "top 86%",
            once: true,
          },
        });
      }

      const watermark = footer.querySelector<HTMLElement>(
        "[data-footer-watermark]"
      );
      if (watermark) {
        gsap.fromTo(
          watermark,
          { yPercent: 26, scale: 0.94, opacity: 0.35 },
          {
            yPercent: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: watermark,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }
    },
    { scope: footerRef, dependencies: [reduced] }
  );

  return (
    <footer ref={footerRef} className="relative bg-[#0A0A0A] text-[#E5E4E2]">
      {/* PRE-FOOTER CURTAIN CALL */}
      <section
        id="contact"
        tabIndex={-1}
        className="relative overflow-hidden px-4 py-24 sm:px-6 md:py-32 lg:px-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <Aurora
            colorStops={["#0A0A0A", "#536878", "#E5E4E2"]}
            amplitude={1.05}
            blend={0.58}
            speed={0.5}
            mouseReact={true}
            opacity={0.55}
            className="pointer-events-none absolute inset-0"
          />
          <LightRays
            raysOrigin="bottom-center"
            raysColor="#536878"
            raysSpeed={0.75}
            lightSpread={1.1}
            rayLength={1.8}
            rayDensity={1.0}
            glow={0.35}
            haze={0.25}
            intensity={0.78}
            followMouse={true}
            mouseInfluence={0.12}
            noiseAmount={0.04}
            className="pointer-events-none absolute inset-0 opacity-85"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 100%, rgba(83, 104, 120, 0.22) 0%, rgba(10, 10, 10, 0.88) 75%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="mb-14 flex flex-col items-center text-center">
            <h2
              className="text-balance font-bold text-[#E5E4E2]"
              style={{
                fontFamily: "var(--font-nhg)",
                fontSize: "clamp(2.6rem, 6.2vw, 5.4rem)",
                lineHeight: 0.98,
                letterSpacing: "-0.035em",
              }}
            >
              <Shuffle
                text="Vamos criar"
                tag="span"
                textAlign="center"
                rootMargin="-20px"
                triggerOnce={true}
                triggerOnHover={true}
                hoverRadius={85}
                motionBlur={true}
                color="#E5E4E2"
                accentColor="#536878"
                className="shuffle-label inline text-center"
                style={{
                  fontFamily: "var(--font-nhg)",
                  fontSize: "inherit",
                  fontWeight: "inherit",
                  textTransform: "none",
                  lineHeight: "inherit",
                  letterSpacing: "inherit",
                }}
              />{" "}
              <GlitchText
                as="span"
                speed={0.35}
                intensity={0.4}
                offset={3}
                shadowColors={["#536878", "#a83c32"]}
                trigger="hover"
                mode="rgb"
                fontSize="1.06em"
                fontWeight={400}
                color="#E5E4E2"
                className="!m-0 inline-block lowercase align-baseline"
                style={{
                  fontFamily: "var(--font-instrument)",
                  fontStyle: "italic",
                }}
              >
                pesadelos
              </GlitchText>{" "}
              <Shuffle
                text="juntos."
                tag="span"
                textAlign="center"
                rootMargin="-20px"
                triggerOnce={true}
                triggerOnHover={true}
                hoverRadius={85}
                motionBlur={true}
                color="#E5E4E2"
                accentColor="#536878"
                className="shuffle-label inline text-center"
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

            <p
              className="mt-6 max-w-[60ch] text-sm leading-relaxed text-[#B8C4CE] md:text-base"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              Acompanhe a produção ativa de{" "}
              <strong className="font-semibold text-[#E5E4E2]">Distimia</strong>{" "}
              ou mergulhe diretamente no arquivo completo de{" "}
              <strong className="font-semibold text-[#E5E4E2]">Guilty</strong>.
              Sem fórmulas descartáveis — nossas obras respondem pelo estúdio.
            </p>
          </div>

          {/* Spaced Dual Minimalist Squircle Portals */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div data-contact-portal="">
              <TiltedCard
                rotateAmplitude={5}
                scaleOnHover={1.015}
                glareColor="rgba(168, 60, 50, 0.2)"
                className="studio-squircle h-full rounded-[28px]"
              >
                <GlareHover
                  width="100%"
                  height="100%"
                  borderRadius="28px"
                  borderColor="transparent"
                  background="transparent"
                  glareColor="#E5E4E2"
                  glareOpacity={0.14}
                  glareSize={220}
                  className="studio-squircle block h-full w-full"
                >
                  <button
                    type="button"
                    data-cursor="VER DISTIMIA"
                    onClick={() => scrollToSection("games")}
                    className="studio-squircle group flex h-full w-full cursor-pointer items-center justify-between gap-6 rounded-[28px] border border-white/10 bg-[#0A0A0A]/80 p-8 text-left backdrop-blur-xl transition-all hover:border-[#536878]/50 hover:bg-[#536878]/15 sm:p-10"
                  >
                    <div className="space-y-2">
                      <span
                        className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-300"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <DecryptedText
                          text="Em Desenvolvimento Ativo"
                          animateOn="hover"
                          speed={28}
                        />
                      </span>
                      <p
                        className="text-2xl font-bold tracking-[-0.02em] text-[#E5E4E2] sm:text-3xl"
                        style={{ fontFamily: "var(--font-nhg)" }}
                      >
                        EXPLORAR DISTIMIA
                      </p>
                      <p
                        className="text-sm text-[#B8C4CE]"
                        style={{ fontFamily: "var(--font-inter)" }}
                      >
                        Terror psicológico narrativo · Projeto atual da equipe
                      </p>
                    </div>
                    <ArrowDownRight className="h-6 w-6 shrink-0 text-[#E5E4E2] transition-transform duration-300 group-hover:translate-x-1 group-hover:translate-y-1" />
                  </button>
                </GlareHover>
              </TiltedCard>
            </div>

            <div data-contact-portal="">
              <TiltedCard
                rotateAmplitude={5}
                scaleOnHover={1.015}
                glareColor="rgba(83, 104, 120, 0.22)"
                className="studio-squircle h-full rounded-[28px]"
              >
                <GlareHover
                  width="100%"
                  height="100%"
                  borderRadius="28px"
                  borderColor="transparent"
                  background="transparent"
                  glareColor="#536878"
                  glareOpacity={0.18}
                  glareSize={220}
                  className="studio-squircle block h-full w-full"
                >
                  <button
                    type="button"
                    data-cursor="ABRIR /GUILTY"
                    onClick={() =>
                      navigateWithTransition(
                        "/guilty",
                        "CARREGANDO ARQUIVO // GUILTY"
                      )
                    }
                    className="studio-squircle group flex h-full w-full cursor-pointer items-center justify-between gap-6 rounded-[28px] border border-white/10 bg-[#0A0A0A]/80 p-8 text-left backdrop-blur-xl transition-all hover:border-[#536878]/50 hover:bg-[#536878]/20 sm:p-10"
                  >
                    <div className="space-y-2">
                      <span
                        className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-amber-300"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        <DecryptedText
                          text="Arquivo Oficial Completo · Hiato"
                          animateOn="hover"
                          speed={28}
                        />
                      </span>
                      <p
                        className="text-2xl font-bold tracking-[-0.02em] text-[#E5E4E2] sm:text-3xl"
                        style={{ fontFamily: "var(--font-nhg)" }}
                      >
                        ACESSAR GUILTY
                      </p>
                      <p
                        className="text-sm text-[#B8C4CE]"
                        style={{ fontFamily: "var(--font-inter)" }}
                      >
                        Abrir página dedicada em /guilty com devlogs e trilha
                        original
                      </p>
                    </div>
                    <ArrowUpRight className="h-6 w-6 shrink-0 text-[#E5E4E2] transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </button>
                </GlareHover>
              </TiltedCard>
            </div>
          </div>
        </div>
      </section>

      {/* STUDIO FOOTER GRID + EDGE-TO-EDGE WATERMARK */}
      <div className="border-t border-white/10 bg-[#070708] px-4 pt-16 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 pb-16 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <LogoMark size={38} title="SouthLight Interactive" />
              <Wordmark />
            </div>
            <p
              className="max-w-xs text-sm leading-relaxed text-[#B8C4CE]"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              Estúdio independente de terror focado em experiências psicológicas
              e de sobrevivência em primeira pessoa, construindo tensão através
              de som, atmosfera e presença tátil.
            </p>
            <p
              className="text-[11px] uppercase tracking-[0.16em] text-[#A6B7C5]"
              style={{ fontFamily: "var(--font-helvetica)" }}
            >
              <DecryptedText
                text="EST. 2026 · ESTÚDIO INDEPENDENTE"
                animateOn="hover"
                speed={28}
              />
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h3
              className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#A6B7C5]"
              style={{ fontFamily: "var(--font-helvetica)" }}
            >
              Navegação
            </h3>
            <ul className="m-0 list-none space-y-2.5 p-0 text-sm text-[#E5E4E2]/85">
              {NAV_LINKS.map((item) => (
                <li key={item.target}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.target)}
                    className="cursor-pointer transition-colors hover:text-white"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    <DecryptedText
                      text={item.label}
                      animateOn="hover"
                      speed={28}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Games */}
          <div>
            <h3
              className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#A6B7C5]"
              style={{ fontFamily: "var(--font-helvetica)" }}
            >
              Jogos
            </h3>
            <ul className="m-0 list-none space-y-4 p-0">
              <li>
                <Magnet
                  padding={20}
                  magnetStrength={2.5}
                  className="w-full"
                  wrapperClassName="block w-full"
                >
                  <button
                    type="button"
                    onClick={() => scrollToSection("games")}
                    className="group block w-full cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-base font-bold text-[#E5E4E2] group-hover:text-white"
                        style={{ fontFamily: "var(--font-nhg)" }}
                      >
                        Distimia
                      </span>
                      <span
                        className="studio-squircle-sm rounded-[10px] border border-[#536878]/45 bg-[#536878]/20 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#E5E4E2]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        Em Desenvolvimento
                      </span>
                    </div>
                    <p
                      className="mt-1 text-xs text-[#B8C4CE]"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      Terror psicológico · Produção principal em andamento.
                    </p>
                  </button>
                </Magnet>
              </li>

              <li>
                <Magnet
                  padding={20}
                  magnetStrength={2.5}
                  className="w-full"
                  wrapperClassName="block w-full"
                >
                  <button
                    type="button"
                    onClick={() =>
                      navigateWithTransition(
                        "/guilty",
                        "CARREGANDO ARQUIVO // GUILTY"
                      )
                    }
                    className="group block w-full cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 text-base font-bold text-[#E5E4E2] group-hover:text-white"
                        style={{ fontFamily: "var(--font-nhg)" }}
                      >
                        Guilty
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#A6B7C5] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                      <span
                        className="studio-squircle-sm rounded-[10px] border border-white/15 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#E5E4E2]"
                        style={{ fontFamily: "var(--font-helvetica)" }}
                      >
                        Pausado · Ver Página
                      </span>
                    </div>
                    <p
                      className="mt-1 text-xs text-[#B8C4CE]"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      Survival horror hospitalar em primeira pessoa.
                    </p>
                  </button>
                </Magnet>
              </li>
            </ul>
          </div>

          {/* Column 4: Team */}
          <div>
            <h3
              className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#A6B7C5]"
              style={{ fontFamily: "var(--font-helvetica)" }}
            >
              Equipe
            </h3>
            <ul className="m-0 list-none space-y-2 p-0">
              {FOOTER_TEAM.map((member) => (
                <li
                  key={member.name}
                  className="flex items-center justify-between text-sm"
                >
                  <span
                    className="font-medium text-[#E5E4E2]"
                    style={{ fontFamily: "var(--font-nhg)" }}
                  >
                    {member.name}
                  </span>
                  <span
                    className="text-xs text-[#B8C4CE]"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    {member.role}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-xs text-[#B8C4CE] sm:flex-row">
          <p style={{ fontFamily: "var(--font-inter)" }}>
            © 2026 SouthLight Interactive · Todos os direitos reservados
          </p>
          <p
            className="uppercase tracking-[0.14em] text-[#A6B7C5]"
            style={{ fontFamily: "var(--font-helvetica)" }}
          >
            Horror Autoral Independente · Obsidian Chrome
          </p>
        </div>

        {/* Edge-to-Edge Monumental Watermark */}
        <div
          data-footer-watermark=""
          aria-hidden="true"
          className="mx-auto max-w-[1600px] overflow-hidden pt-2"
        >
          <svg
            viewBox="0 0 1200 170"
            className="block h-auto w-full select-none"
            role="presentation"
          >
            <text
              x="50%"
              y="148"
              textAnchor="middle"
              fill="rgba(83, 104, 120, 0.22)"
              style={{
                fontFamily: "var(--font-nhg)",
                fontWeight: 700,
                fontSize: "162px",
                letterSpacing: "-0.04em",
              }}
            >
              SOUTHLIGHT
            </text>
          </svg>
        </div>
      </div>
    </footer>
  );
}
