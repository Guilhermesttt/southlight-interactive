"use client";

import React, { useCallback, useMemo, useRef, type CSSProperties } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";

export interface BlurTextProps {
  text: string;
  animateBy?: "words" | "letters";
  direction?: "top" | "bottom";
  delay?: number;
  stepDuration?: number;
  threshold?: number;
  triggerOnce?: boolean;
  triggerOnHover?: boolean;
  tag?: "p" | "span" | "h1" | "h2" | "h3" | "h4";
  className?: string;
  style?: CSSProperties;
}

const BlurText: React.FC<BlurTextProps> = ({
  text,
  animateBy = "words",
  direction = "bottom",
  delay = 30,
  stepDuration = 0.38,
  threshold = 0.15,
  triggerOnce = true,
  triggerOnHover = true,
  tag = "p",
  className = "",
  style,
}) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  const segments = useMemo(() => {
    if (animateBy === "letters") {
      return text.split("");
    }
    return text.split(" ");
  }, [text, animateBy]);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const units = container.querySelectorAll<HTMLElement>("[data-blur-unit]");
      if (!units.length) return;

      if (reduced) {
        gsap.set(units, { clearProps: "filter,opacity,transform" });
        return;
      }

      const startPct = Math.round((1 - threshold) * 100);
      const yOffset = direction === "top" ? -18 : 18;

      gsap.fromTo(
        units,
        {
          filter: "blur(10px)",
          opacity: 0,
          y: yOffset,
          willChange: "transform, opacity, filter",
        },
        {
          filter: "blur(0px)",
          opacity: 1,
          y: 0,
          duration: stepDuration,
          stagger: delay / 1000,
          ease: "power3.out",
          clearProps: "willChange,filter,transform",
          scrollTrigger: {
            trigger: container,
            start: `top ${startPct}%`,
            once: triggerOnce,
            toggleActions: triggerOnce
              ? "play none none none"
              : "play none none reverse",
          },
        }
      );
    },
    {
      scope: containerRef,
      dependencies: [
        text,
        animateBy,
        direction,
        delay,
        stepDuration,
        threshold,
        triggerOnce,
        reduced,
      ],
    }
  );

  const handleUnitEnter = useCallback(
    (e: React.PointerEvent<HTMLSpanElement>) => {
      if (!triggerOnHover || reduced) return;
      gsap.fromTo(
        e.currentTarget,
        { filter: "blur(4px)", y: -2 },
        {
          filter: "blur(0px)",
          y: 0,
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto",
          clearProps: "filter,transform",
        }
      );
    },
    [triggerOnHover, reduced]
  );

  const Tag = tag as React.ElementType;

  return (
    <Tag
      ref={containerRef}
      className={className}
      style={style}
      aria-label={animateBy === "letters" ? text : undefined}
    >
      {animateBy === "letters" ? (
        segments.map((char, idx) =>
          char === " " ? (
            <span key={idx}> </span>
          ) : (
            <span
              key={idx}
              aria-hidden="true"
              data-blur-unit=""
              onPointerEnter={handleUnitEnter}
              className="inline-block"
            >
              {char}
            </span>
          )
        )
      ) : (
        segments.map((word, idx) => (
          <React.Fragment key={idx}>
            <span
              data-blur-unit=""
              onPointerEnter={handleUnitEnter}
              className="inline-block"
            >
              {word}
            </span>
            {idx < segments.length - 1 ? " " : ""}
          </React.Fragment>
        ))
      )}
    </Tag>
  );
};

export default BlurText;
