"use client";

import { useCallback, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { revealSection } from "@/lib/animations/scroll-animations";
import AnimatedText from "@/components/ui/AnimatedText";
import Button from "@/components/ui/Button";
import Media from "@/components/ui/Media";
import SectionLabel from "@/components/ui/SectionLabel";
import UnicornCanvas from "@/components/motion/UnicornCanvas";
import Dither from "@/components/reactbits/Dither";
import GlitchText from "@/components/reactbits/GlitchText";
import { siteConfig } from "@/lib/site-config";
import DirectorVideo from "./DirectorVideo";
import ProjectGallery from "./ProjectGallery";
import ProjectOverlay from "./ProjectOverlay";

export default function ProjectSection() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealSection(root.current!.querySelector(".project__intro") as HTMLElement);
        revealSection(root.current!.querySelector(".gallery") as HTMLElement, "top 80%");
        revealSection(root.current!.querySelector(".director") as HTMLElement, "top 80%");
      });

      // Cinematic expansion: the frame opens as the visitor walks into it.
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 641px)", () => {
        gsap.fromTo(
          ".project__stage",
          { clipPath: "inset(10% 14% 10% 14%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: ".project__stage",
              start: "top 85%",
              end: "top 15%",
              scrub: 0.8,
            },
          },
        );
        gsap.fromTo(
          ".project__stage .media__plate",
          { scale: 1.18 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: ".project__stage", start: "top 85%", end: "top 15%", scrub: 0.8 },
          },
        );
        gsap.fromTo(
          ".project__copy",
          { autoAlpha: 0, y: 40 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            scrollTrigger: { trigger: ".project__stage", start: "top 25%", once: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="project" className="section project" tabIndex={-1} aria-labelledby="project-title">
      <div className="container">
        <div className="project__intro">
          <SectionLabel index="02" label="Current Project" meta="Unknown transmission" />
          <div className="rule" data-reveal="rule" />
          <AnimatedText
            id="project-title"
            className="section-title"
            lines={[
              "Every story",
              <>
                has a <span className="serif">price.</span>
              </>,
            ]}
          />
        </div>
      </div>

      <div className="container">
        <div className="project__stage" data-cursor="DISCOVER">
          <Media
            className="project__media"
            plate="transmission"
            label="Guilty — environmental clue"
            reveal={false}
          >
            {siteConfig.unicornEnabled ? (
              <UnicornCanvas
                projectId={siteConfig.projectScene.projectId}
                containerId="project-unicorn-scene"
                className="media__scene"
                altText="A stack of lit voxel cubes rising in the dark"
                lazyLoad
                dpi={1}
              />
            ) : (
              <Dither
                className="project__dither"
                // Inline so the layer never depends on a stylesheet having loaded.
                style={{ position: "absolute", inset: 0, zIndex: 1 }}
                waveColor={[0.42, 0.47, 0.49]}
                backgroundColor={[0.02, 0.024, 0.027]}
                colorNum={4}
                pixelSize={3}
                waveSpeed={0.03}
                waveFrequency={2.5}
                waveAmplitude={0.35}
                ditherMode="bayer4"
                contrast={1.1}
                brightness={-0.12}
                mouseEffect="reveal"
                mouseRadius={0.6}
                clickRipple={false}
                dpr={1}
              />
            )}
          </Media>

          <div className="project__overlay">
            <div className="project__status">
              <p className="technical-label technical-label--bright">
                <span className="dot dot--pulse" aria-hidden="true" />
                Survival horror / In development
              </p>
              <p className="technical-label" aria-hidden="true">
                REC ● 00:00:00
              </p>
            </div>
            <span />
            <div className="project__copy">
              <h3 className="project__name">
                <span className="sr-only">Guilty</span>
                <span aria-hidden="true">
                  <GlitchText
                    className="project__glitch"
                    speed={0.3}
                    intensity={0.25}
                    offset={6}
                    shadowColors={["#a83c32", "#a8b9bb"]}
                    trigger="always"
                  >
                    Guilty
                  </GlitchText>
                </span>
              </h3>
              <p className="body" style={{ margin: 0 }}>
                Guilty is the first game from SouthLight Interactive — a survival horror experience
                taking shape in the dark. More will be revealed when the time is right.
              </p>
              <div className="project__actions">
                <Button
                  variant="solid"
                  arrow="right"
                  cursor="OPEN"
                  aria-haspopup="dialog"
                  aria-expanded={open}
                  onClick={() => setOpen(true)}
                >
                  Discover Guilty
                </Button>
              </div>
            </div>
          </div>
        </div>

        <ProjectGallery />
        <DirectorVideo />
      </div>

      <ProjectOverlay open={open} onClose={close} />
    </section>
  );
}
