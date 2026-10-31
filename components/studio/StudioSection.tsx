"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { parallax, revealSection } from "@/lib/animations/scroll-animations";
import AnimatedText from "@/components/ui/AnimatedText";
import Media from "@/components/ui/Media";
import AmbientVideo from "@/components/motion/AmbientVideo";
import UnicornCanvas from "@/components/motion/UnicornCanvas";
import { ambientVideos, siteConfig } from "@/lib/site-config";
import SectionLabel from "@/components/ui/SectionLabel";

const PILLARS = ["Storytelling", "Atmosphere", "Sound"];

export default function StudioSection() {
  const root = useRef<HTMLElement>(null);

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
      <div className="container">
        <SectionLabel index="01" label="The Studio" meta="Behind the darkness" />
        <div className="rule" data-reveal="rule" />

        <div className="grid-12 studio__grid">
          <AnimatedText
            id="studio-title"
            className="section-title studio__title"
            lines={[
              "We believe",
              "in the power",
              <>
                of <span className="serif">immersion.</span>
              </>,
            ]}
          />

          <div className="studio__aside">
            <p className="body" data-reveal="fade" style={{ margin: 0 }}>
              SouthLight Interactive is an independent game studio focused on creating memorable
              interactive experiences through storytelling, atmosphere and sound.
            </p>
            <ul className="pillars" data-reveal="fade" aria-label="Studio focus">
              {PILLARS.map((p, i) => (
                <li key={p}>
                  <span>{p}</span>
                  <span className="technical-label">0{i + 1}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="technical-label studio__caption" data-reveal="fade">
            Light is not
            <br />
            your ally.
          </p>

          <Media
            className="studio__figure"
            plate="corridor"
            label="Environment study"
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
