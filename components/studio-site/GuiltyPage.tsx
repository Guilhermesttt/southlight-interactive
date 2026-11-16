"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { onEntryReady } from "@/lib/entry";
import { studio } from "@/lib/studio-content";
import { LanguageProvider } from "@/context/LanguageContext";
import ProjectGallery from "@/components/project/ProjectGallery";
import DirectorVideo from "@/components/project/DirectorVideo";
import CobWeb from "@/components/fx/CobWeb";
import Crack from "@/components/fx/Crack";
import FxLayer from "@/components/fx/FxLayer";
import SoundToggle from "@/components/fx/SoundToggle";
import CustomCursor from "@/components/motion/CustomCursor";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Curtain, { useCurtain } from "./Curtain";
import Magnetic from "./Magnetic";

function GameNav() {
  const { go } = useCurtain();
  const link = (href: string, label: string) => (
    <a
      className="st-link"
      href={href}
      onClick={(e) => {
        e.preventDefault();
        go(href);
      }}
    >
      {label}
    </a>
  );
  return (
    <header className="st-nav">
      <div className="st-nav__bar">
        {link("/", "← SouthLight")}
        <span className="st-nav__brand" aria-current="page">
          Guilty
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <SoundToggle />
          {link("/distimia", "Distimia")}
        </span>
      </div>
    </header>
  );
}

function Body() {
  const root = useRef<HTMLElement>(null);
  const { go } = useCurtain();

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap
        .timeline({ defaults: { ease: "expo.out" }, paused: true })
        .from(".st-guilty__h1 .st-mask > span", { yPercent: 110, duration: 1.3 })
        .from(".st-guilty [data-rise]", { y: 22, opacity: 0, duration: 1, stagger: 0.1 }, "-=0.8");
      const off = onEntryReady(() => tl.play());
      const failsafe = window.setTimeout(() => tl.play(), 9000);
      return () => {
        off();
        window.clearTimeout(failsafe);
      };
    },
    { scope: root },
  );

  return (
    <main ref={root} className="st-guilty">
      <section className="st-guilty__hero" id="top" tabIndex={-1}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="st-guilty__bg"
          src="/assets/images/devlog/the-beginning-poster.webp"
          alt=""
          aria-hidden="true"
        />
        <div className="st-dist__fade" aria-hidden="true" />
        <div className="wrap st-dist__heroInner">
          <span className="mono" data-rise>
            <i className="st-dot" data-live="false" /> Pausado · Arquivo aberto
          </span>
          <h1 className="st-guilty__h1">
            <span className="st-mask">
              <span>Guilty</span>
            </span>
          </h1>
          <p className="st-featured__tag" data-rise>
            Survival horror com gráficos de PS2.
          </p>
        </div>
      </section>

      <section className="st-section">
        <CobWeb corner="tl" src="w02" opacity={0.28} />
        <div className="wrap">
          <div className="st-head">
            <h2>Sobre o jogo</h2>
            <span className="mono">Survival horror</span>
          </div>
          <p className="st-dist__intro">
            Inspirado em The Last of Us e Resident Evil, com gráficos de PS2. Mais história do que
            terror, ambientado em um hospital abandonado.
          </p>
          <p className="st-statement__close">
            O desenvolvimento está pausado enquanto a equipe se dedica a Distimia. Abaixo, o que já foi
            gravado direto do motor.
          </p>
        </div>
      </section>

      <section className="st-section st-guilty__archive">
        <LanguageProvider>
          <div className="container">
            <ProjectGallery />
            <DirectorVideo />
          </div>
        </LanguageProvider>
      </section>

      <footer className="st-dist__foot">
        <CobWeb corner="br" src="w111" opacity={0.3} />
        <Crack side="l" top="42%" />
        <div className="wrap">
          <p className="mono" style={{ marginBottom: 20 }}>
            Jogo atual
          </p>
          <h2 className="st-footer__big">
            <Magnetic strength={0.1}>
              <a
                href="/distimia"
                data-cursor="Abrir"
                onClick={(e) => {
                  e.preventDefault();
                  go("/distimia");
                }}
              >
                Distimia <span className="st-arrow">↗</span>
              </a>
            </Magnetic>
          </h2>
          <div className="st-footer__legal mono">
            <span>
              © {studio.est} {studio.name}
            </span>
            <Link
              href="/"
              onClick={(e) => {
                e.preventDefault();
                go("/");
              }}
            >
              Voltar ao estúdio
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default function GuiltyPage() {
  return (
    <Curtain>
      <div className="st">
        <a className="skip-link" href="#top">
          Pular para o conteúdo
        </a>
        <SmoothScroll />
        <GameNav />
        <FxLayer />
        <Body />
        <CustomCursor />
      </div>
    </Curtain>
  );
}
