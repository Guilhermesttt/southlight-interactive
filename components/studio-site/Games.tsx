"use client";

import { useEffect, useState } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";
import { useRef } from "react";
import { animated, useSpring, useTransition } from "@react-spring/web";
import { games } from "@/lib/studio-content";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Tape } from "@/components/fx/Tape";
import CobWeb from "@/components/fx/CobWeb";
import { useCurtain } from "./Curtain";

export default function Games() {
  const rootRef = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.utils.toArray<HTMLElement>(".st-game").forEach((el) => {
        gsap.from(el.querySelector(".st-game__title"), {
          yPercent: 40,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });
    },
    { scope: rootRef },
  );
  const { go } = useCurtain();
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const [pos, api] = useSpring(() => ({ x: 0, y: 0, config: { tension: 170, friction: 22 } }));

  const preview = useTransition(hover, {
    from: { opacity: 0, scale: 0.92 },
    enter: { opacity: 1, scale: 1 },
    leave: { opacity: 0, scale: 0.96 },
    config: { tension: 260, friction: 24 },
  });

  const showPreview = fine && !reduced;

  useEffect(() => {
    const clear = () => setHover(null);
    window.addEventListener("scroll", clear, { passive: true });
    return () => window.removeEventListener("scroll", clear);
  }, []);

  return (
    <section id="jogos" ref={rootRef} className="st-section" tabIndex={-1}>
      <CobWeb corner="tr" src="w09" opacity={0.3} />
      <div className="wrap">
        <div className="st-head">
          <h2>Jogos</h2>
          <span className="mono">{String(games.length).padStart(2, "0")} projetos</span>
        </div>

        <ul
          className="st-games"
          onPointerMove={
            showPreview
              ? (e) => api.start({ x: e.clientX + 28, y: e.clientY - 120 })
              : undefined
          }
          onPointerLeave={() => setHover(null)}
        >
          {games.map((g, i) => {
            const inner = (
              <div className="st-game__row">
                <span className="mono">{g.index}</span>
                <span className="st-game__title">{g.title}</span>
                <div className="st-game__meta">
                  <span className="mono st-game__status">
                    <i className="st-dot" data-live={g.live} />
                    {g.status} · {g.genre}
                  </span>
                  <p>{g.text}</p>
                </div>
                <span className="st-arrow" aria-hidden="true">
                  {g.href ? "↗" : ""}
                </span>
              </div>
            );
            return (
              <li
                key={g.title}
                className="st-game"
                onPointerEnter={() => setHover(i)}
              >
                {g.href ? (
                  <a
                    href={g.href}
                    data-cursor="Abrir"
                    onClick={(e) => {
                      e.preventDefault();
                      go(g.href!);
                    }}
                  >
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {showPreview &&
        preview((s, idx) =>
          idx === null ? null : (
            <animated.div
              className="st-preview"
              aria-hidden="true"
              style={{ x: pos.x, y: pos.y, opacity: s.opacity, scale: s.scale }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={games[idx].preview} alt="" data-fit={games[idx].previewFit} />
              <Tape at="tl" src="t19" tilt={-6} />
              <Tape at="br" src="t05" tilt={4} />
            </animated.div>
          ),
        )}
    </section>
  );
}
