"use client";

import CobWeb from "@/components/fx/CobWeb";
import Crack from "@/components/fx/Crack";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { principles } from "@/lib/studio-content";

export default function Principles() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".st-principle", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".st-principles", start: "top 82%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section id="principios" ref={root} className="st-section" tabIndex={-1}>
      <CobWeb corner="tl" src="w01" opacity={0.26} width="min(38vw, 440px)" />
      <Crack side="r" top="68%" />
      <div className="wrap">
        <div className="st-head">
          <h2>Princípios</h2>
          <span className="mono">Como trabalhamos</span>
        </div>
        <div className="st-principles">
          {principles.map((p) => (
            <article className="st-principle" key={p.index}>
              <span className="mono">{p.index}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
