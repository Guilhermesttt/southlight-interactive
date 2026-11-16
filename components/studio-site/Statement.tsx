"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap-config";
import { studio } from "@/lib/studio-content";

/** Words light up as the paragraph passes through the viewport (scrubbed, no pinning). */
export default function Statement() {
  const root = useRef<HTMLElement>(null);
  const words = studio.statement.split(" ");

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const targets = gsap.utils.toArray<HTMLElement>(".st-word");
      gsap.to(targets, {
        opacity: 1,
        ease: "none",
        stagger: 0.5,
        scrollTrigger: {
          trigger: ".st-statement p",
          start: "top 80%",
          end: "bottom 45%",
          scrub: 0.6,
        },
      });
      ScrollTrigger.refresh();
    },
    { scope: root },
  );

  return (
    <section id="estudio" ref={root} className="st-section st-statement" tabIndex={-1}>
      <div className="wrap">
        <div className="st-head">
          <h2>Estúdio</h2>
          <span className="mono">Est. {studio.est}</span>
        </div>
        <p aria-label={studio.statement}>
          {words.map((w, i) => (
            <span key={i} aria-hidden="true">
              <span className="st-word">{w}</span>{" "}
            </span>
          ))}
        </p>
        <p className="st-statement__close">{studio.closing}</p>
      </div>
    </section>
  );
}
