"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { revealSection } from "@/lib/animations/scroll-animations";
import AnimatedText from "@/components/ui/AnimatedText";
import SectionLabel from "@/components/ui/SectionLabel";
import { ambientVideos } from "@/lib/site-config";
import PhilosophyItem, { type DnaItem } from "./PhilosophyItem";

const ITEMS: DnaItem[] = [
  {
    num: "01",
    title: "Atmosphere",
    quote: "We believe the environment is part of the narrative.",
    plate: "room",
    asset: "philosophy-atmosphere.webp",
    tag: "Cold directional light",
    video: ambientVideos.atmosphere,
  },
  {
    num: "02",
    title: "Story",
    quote: "Every detail should contribute to the world we create.",
    plate: "story",
    asset: "philosophy-story.webp",
    tag: "Environmental storytelling",
  },
  {
    num: "03",
    title: "Sound",
    quote: "Silence can be as powerful as the loudest moment.",
    plate: "sound",
    asset: "philosophy-sound.webp",
    tag: "Signal / Noise floor",
  },
];

export default function PhilosophySection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        revealSection(root.current!.querySelector(".philosophy__intro") as HTMLElement);

        // Columns arrive one after another.
        gsap.utils.toArray<HTMLElement>(".dna").forEach((item, i) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: ".philosophy__grid", start: "top 75%", once: true },
            delay: i * 0.18,
          });
          tl.fromTo(item.querySelector(".dna__head"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 })
            .fromTo(
              item.querySelector("[data-reveal='image']"),
              { clipPath: "inset(0% 0% 100% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.out" },
              "-=0.5",
            )
            .fromTo(item.querySelector(".dna__text"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, "-=0.9");
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="philosophy" className="section" tabIndex={-1} aria-labelledby="philosophy-title">
      <div className="container">
        <div className="philosophy__intro">
          <SectionLabel index="03" label="Creative Philosophy" meta="Our creative DNA" />
          <div className="rule" data-reveal="rule" />
          <AnimatedText
            id="philosophy-title"
            className="section-title"
            lines={[
              "What we",
              <>
                <span className="serif">refuse</span> to lose.
              </>,
            ]}
          />
        </div>

        <div className="philosophy__grid">
          {ITEMS.map((item) => (
            <PhilosophyItem key={item.num} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
