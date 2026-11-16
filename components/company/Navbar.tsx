"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import LogoMark from "@/components/brand/LogoMark";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import Aurora from "@/components/reactbits/Aurora";
import DecryptedText from "@/components/reactbits/DecryptedText";
import Magnet from "@/components/reactbits/Magnet";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap-config";
import { usePageTransition } from "./TransitionProvider";

const MENU_ITEMS = [
  {
    index: "I",
    label: "O Estúdio",
    target: "about",
    summary: "Manifesto, origem e direção independente",
  },
  {
    index: "II",
    label: "Universos",
    target: "games",
    summary: "Distimia em desenvolvimento e Arquivo Guilty",
  },
  {
    index: "III",
    label: "Manifesto",
    target: "philosophy",
    summary: "Atmosfera, interface diegética e arquitetura sonora",
  },
  {
    index: "IV",
    label: "Equipe",
    target: "team",
    summary: "Os seis criadores por trás da SouthLight",
  },
  {
    index: "V",
    label: "Contato",
    target: "contact",
    summary: "Conexão direta com o estúdio e projetos",
  },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { navigateWithTransition } = usePageTransition();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useGSAP(
    () => {
      const header = headerRef.current;
      if (!header) return;

      const bar = header.querySelector<HTMLElement>("[data-scroll-bar]");
      if (bar) {
        gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
        if (!reduced) {
          gsap.to(bar, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              start: 0,
              end: "max",
              scrub: true,
            },
          });
        }
      }

      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const pct = Math.round(self.progress * 100);
          if (pctRef.current) {
            pctRef.current.textContent = `${String(pct).padStart(2, "0")}%`;
          }
          if (bar && reduced) {
            bar.style.transform = `scaleX(${self.progress})`;
          }
        },
      });
    },
    { scope: headerRef, dependencies: [reduced] }
  );

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      if (!overlay || !open || reduced) return;

      const items = overlay.querySelectorAll<HTMLElement>("[data-menu-item]");
      const preview = overlay.querySelector<HTMLElement>("[data-menu-preview]");

      if (items.length) {
        gsap.fromTo(
          items,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.045,
            delay: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      }

      if (preview) {
        gsap.fromTo(
          preview,
          { y: 28, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.55,
            delay: 0.16,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      }
    },
    { scope: overlayRef, dependencies: [open, reduced] }
  );

  const handleNavigateSection = (target: string) => {
    setOpen(false);
    scrollToSection(target);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="pointer-events-none fixed inset-x-0 top-5 z-50 px-4 sm:px-6 lg:px-10"
      >
        <div className="studio-squircle-md pointer-events-auto relative mx-auto flex max-w-[1280px] items-center justify-between gap-4 overflow-hidden rounded-[22px] border border-white/10 bg-[#0A0A0A]/75 px-5 py-3 text-[#E5E4E2] shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
          {/* Left: Clean Brand Identity */}
          <Link
            href="/"
            data-cursor="INÍCIO"
            className="flex items-center gap-2.5 text-sm font-bold tracking-[0.04em] text-[#E5E4E2] transition-opacity hover:opacity-80 sm:text-base"
            style={{ fontFamily: "var(--font-nhg)" }}
          >
            <LogoMark size={22} className="shrink-0 text-[#E5E4E2]" />
            <span>SouthLight.</span>
          </Link>

          {/* Center: Spaced Minimalist Squircle Nav Links */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1.5 lg:flex"
          >
            {MENU_ITEMS.map((item) => (
              <Magnet key={item.target} padding={24} magnetStrength={3.8}>
                <button
                  type="button"
                  data-cursor={item.label.toUpperCase()}
                  onClick={() => handleNavigateSection(item.target)}
                  className="studio-squircle-sm cursor-pointer rounded-[12px] px-3.5 py-2 text-xs font-medium tracking-[0.06em] text-[#B8C4CE] transition-colors hover:bg-white/[0.07] hover:text-[#E5E4E2]"
                  style={{ fontFamily: "var(--font-helvetica)" }}
                >
                  <DecryptedText
                    text={item.label}
                    animateOn="hover"
                    speed={26}
                  />
                </button>
              </Magnet>
            ))}
          </nav>

          {/* Right: Scroll Telemetry + Spaced Squircle Action Buttons */}
          <div className="flex items-center gap-2.5">
            <span
              ref={pctRef}
              aria-hidden="true"
              className="studio-tabular hidden rounded-[10px] border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#A6B7C5] md:inline-block"
              style={{ fontFamily: "var(--font-helvetica)" }}
            >
              00%
            </span>

            <Magnet padding={24} magnetStrength={3.8}>
              <button
                type="button"
                data-cursor="ENTRAR EM /GUILTY"
                onClick={() => {
                  setOpen(false);
                  navigateWithTransition(
                    "/guilty",
                    "CARREGANDO ARQUIVO // GUILTY"
                  );
                }}
                className="studio-squircle-sm hidden cursor-pointer items-center gap-1.5 rounded-[14px] border border-[#536878]/40 bg-[#536878]/20 px-4 py-2 text-xs font-medium tracking-[0.06em] text-[#E5E4E2] transition-colors hover:bg-[#536878]/35 sm:inline-flex"
                style={{ fontFamily: "var(--font-helvetica)" }}
              >
                <DecryptedText text="Guilty" animateOn="hover" speed={28} />
                <ArrowUpRight className="h-3.5 w-3.5 text-[#A6B7C5]" />
              </button>
            </Magnet>

            <Magnet padding={24} magnetStrength={3.8}>
              <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-label={
                  open
                    ? "Fechar menu em tela cheia"
                    : "Abrir menu em tela cheia"
                }
                data-cursor={open ? "FECHAR" : "MENU"}
                className="studio-squircle-sm flex cursor-pointer items-center gap-2.5 rounded-[14px] border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-semibold tracking-[0.08em] text-[#E5E4E2] transition-colors hover:bg-white/[0.12]"
                style={{ fontFamily: "var(--font-helvetica)" }}
              >
                <span>{open ? "Fechar" : "Menu"}</span>
                <span className="flex h-3.5 w-4 flex-col items-center justify-center gap-[4px]">
                  <span
                    className={`block h-[1.5px] w-4 bg-[#E5E4E2] transition-transform duration-300 ${
                      open ? "translate-y-[2.75px] rotate-45" : ""
                    }`}
                    style={{
                      transitionTimingFunction: "cubic-bezier(0.77, 0, 0.175, 1)",
                    }}
                  />
                  <span
                    className={`block h-[1.5px] w-4 bg-[#E5E4E2] transition-transform duration-300 ${
                      open ? "-translate-y-[2.75px] -rotate-45" : ""
                    }`}
                    style={{
                      transitionTimingFunction: "cubic-bezier(0.77, 0, 0.175, 1)",
                    }}
                  />
                </span>
              </button>
            </Magnet>
          </div>

          {/* GSAP Scrubbed Scroll Progress Bar */}
          <div
            data-scroll-bar=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#536878] via-[#E5E4E2] to-[#536878]"
          />
        </div>
      </header>

      {/* Fullscreen Curtain Menu Overlay */}
      <div
        ref={overlayRef}
        aria-hidden={!open}
        className={`fixed inset-0 z-[80] bg-[#0A0A0A]/95 text-[#E5E4E2] backdrop-blur-2xl transition-all duration-500 ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        style={{
          clipPath: open ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
          transitionTimingFunction: "cubic-bezier(0.77, 0, 0.175, 1)",
        }}
      >
        <Aurora
          colorStops={["#0A0A0A", "#536878", "#1b2630"]}
          amplitude={0.95}
          blend={0.6}
          speed={0.45}
          opacity={0.5}
          className="pointer-events-none absolute inset-0"
        />

        <div className="relative z-10 flex h-full flex-col justify-between px-6 pb-8 pt-24 sm:px-10 lg:px-16">
          <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Spaced Minimalist Squircle Nav Index */}
            <div className="lg:col-span-7">
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {MENU_ITEMS.map((item) => (
                  <li key={item.target} data-menu-item="">
                    <button
                      type="button"
                      tabIndex={open ? 0 : -1}
                      onClick={() => handleNavigateSection(item.target)}
                      data-cursor="IR PARA SEÇÃO"
                      className="studio-squircle-md group flex w-full cursor-pointer items-baseline justify-between gap-6 rounded-[20px] border border-transparent px-5 py-4 text-left transition-all hover:border-white/10 hover:bg-white/[0.04]"
                    >
                      <div className="flex items-baseline gap-5">
                        <span
                          className="text-lg italic text-[#A6B7C5] transition-colors group-hover:text-[#E5E4E2]"
                          style={{ fontFamily: "var(--font-instrument)" }}
                        >
                          {item.index}
                        </span>
                        <span
                          className="font-bold tracking-[-0.03em] text-[#E5E4E2] transition-colors group-hover:text-white"
                          style={{
                            fontFamily: "var(--font-nhg)",
                            fontSize: "clamp(1.9rem, 4vw, 3.4rem)",
                            lineHeight: 1.04,
                          }}
                        >
                          <DecryptedText
                            text={item.label}
                            animateOn="hover"
                            speed={24}
                          />
                        </span>
                      </div>
                      <span
                        className="hidden text-xs text-[#B8C4CE] md:block"
                        style={{ fontFamily: "var(--font-inter)" }}
                      >
                        {item.summary}
                      </span>
                    </button>
                  </li>
                ))}

                <li data-menu-item="">
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => {
                      setOpen(false);
                      navigateWithTransition(
                        "/guilty",
                        "CARREGANDO ARQUIVO // GUILTY"
                      );
                    }}
                    data-cursor="ENTRAR EM /GUILTY"
                    className="studio-squircle-md group flex w-full cursor-pointer items-center justify-between gap-6 rounded-[20px] border border-[#536878]/35 bg-[#536878]/15 px-5 py-4 text-left transition-colors hover:bg-[#536878]/28"
                  >
                    <div className="flex items-baseline gap-5">
                      <span
                        className="text-lg italic text-[#A6B7C5]"
                        style={{ fontFamily: "var(--font-instrument)" }}
                      >
                        VI
                      </span>
                      <span
                        className="font-bold tracking-[-0.03em] text-[#E5E4E2]"
                        style={{
                          fontFamily: "var(--font-nhg)",
                          fontSize: "clamp(1.9rem, 4vw, 3.4rem)",
                          lineHeight: 1.04,
                        }}
                      >
                        Arquivo: Guilty
                      </span>
                    </div>
                    <span
                      className="studio-squircle-sm inline-flex items-center gap-2 rounded-[12px] border border-white/15 bg-[#0A0A0A]/50 px-3.5 py-2 text-xs uppercase tracking-[0.12em] text-[#E5E4E2]"
                      style={{ fontFamily: "var(--font-helvetica)" }}
                    >
                      Acessar /guilty
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Right Studio Preview Card (Squircle) */}
            <div
              data-menu-preview=""
              className="studio-squircle hidden flex-col justify-between gap-5 overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03] p-5 lg:col-span-5 lg:flex"
            >
              <div className="studio-squircle-md relative aspect-video overflow-hidden rounded-[20px] bg-black">
                <video
                  src="/assets/video/ambient/abstract-fog.mp4"
                  poster="/assets/images/atmosphere-poster.webp"
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-hidden="true"
                  className="h-full w-full object-cover opacity-85"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/80 via-transparent to-transparent"
                />
              </div>
              <div className="grid grid-cols-2 items-center gap-4 px-1">
                <div>
                  <span className="sr-only">DISTIMIA</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/brand/distimia-logo.svg"
                    alt="DISTIMIA"
                    className="h-6 w-auto select-none object-contain"
                  />
                  <p
                    className="mt-1.5 text-xs text-emerald-300"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    Terror Psicológico · Em Produção
                  </p>
                </div>
                <div>
                  <p
                    className="text-sm font-semibold text-[#E5E4E2]"
                    style={{ fontFamily: "var(--font-nhg)" }}
                  >
                    GUILTY
                  </p>
                  <p
                    className="mt-1 text-xs text-[#B8C4CE]"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    Survival Horror · Hiato Oficial
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div
            className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-[#B8C4CE]"
            style={{ fontFamily: "var(--font-helvetica)" }}
          >
            <span>SouthLight Interactive · Est. 2026</span>
            <span>ESC para fechar · /guilty preservado</span>
          </div>
        </div>
      </div>
    </>
  );
}
