"use client";

import CobWeb from "@/components/fx/CobWeb";
import Crack from "@/components/fx/Crack";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { parallax, revealSection } from "@/lib/animations/scroll-animations";
import AnimatedText from "@/components/ui/AnimatedText";
import Media from "@/components/ui/Media";
import AmbientVideo from "@/components/motion/AmbientVideo";
import UnicornCanvas from "@/components/motion/UnicornCanvas";
import { ambientVideos, siteConfig } from "@/lib/site-config";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";

export default function StudioSection() {
  const root = useRef<HTMLElement>(null);
  const { t } = useLanguage();

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current!;
        revealSection(el);
        const plate = el.querySelector("[data-parallax]");
        if (plate) parallax(plate, el, 8);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="studio" className="section" tabIndex={-1} aria-labelledby="studio-title">
      <CobWeb corner="tr" src="w07" opacity={0.28} />
      <Crack side="l" top="55%" />
      <div className="container">
        <SectionLabel index="01" label={t.studio.label} meta={t.studio.meta} />
        <div className="rule" data-reveal="rule" />

        <div className="grid-12 studio__grid">
          <AnimatedText
            id="studio-title"
            className="section-title studio__title"
            lines={[
              t.studio.title1,
              t.studio.title2,
              <>
                <span className="serif">{t.studio.title3}</span>
              </>,
            ]}
          />

          <div className="studio__aside">
            <p className="body" data-reveal="fade" style={{ margin: 0 }}>
              {t.studio.body}
            </p>
            <ul className="pillars" data-reveal="fade" aria-label="Studio focus">
              {t.studio.pillars.map((p, i) => (
                <li key={p}>
                  <span>{p}</span>
                  <span className="technical-label">0{i + 1}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="technical-label studio__caption" data-reveal="fade">
            {t.studio.caption1}
            <br />
            {t.studio.caption2}
          </p>

          <Media
            className="studio__figure"
            plate="corridor"
            label={t.studio.figureLabel}
          >
            {siteConfig.unicornEnabled ? (
              <UnicornCanvas
                projectId={siteConfig.studioScene.projectId}
                containerId="studio-unicorn-scene"
                className="media__scene"
                altText="Glowing light ribbons rising over a dark ridge"
                lazyLoad
                dpi={1}
              />
            ) : (
              <AmbientVideo {...ambientVideos.environment} className="media__video" />
            )}
          </Media>
        </div>
      </div>
    </section>
  );
}
