"use client";

import { animated, useSpring } from "@react-spring/web";
import { useEffect, useId } from "react";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { MARK_PATH, MARK_VIEWBOX } from "./mark-path";

/**
 * Premium chrome treatment of the mark. The reflective band drifts slightly
 * with the pointer (React Spring owns the gradient); any reveal motion must
 * be applied by GSAP to a wrapper element, never to this SVG.
 */
export default function ChromeMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const [{ shift }, api] = useSpring(() => ({
    shift: 0,
    config: { mass: 2, tension: 60, friction: 26 },
  }));

  useEffect(() => {
    if (!fine || reduced) return;
    const onMove = (e: PointerEvent) => {
      api.start({ shift: (e.clientX / window.innerWidth - 0.5) * 2 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [api, fine, reduced]);

  const band = shift.to((s) => `rotate(${28 + s * 10} 0.5 0.5) translate(${s * 0.14} 0)`);

  return (
    <svg viewBox={MARK_VIEWBOX} className={className} role="img" aria-label="SouthLight emblem">
      <defs>
        <linearGradient id={`${id}-base`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F5F6F4" />
          <stop offset="0.42" stopColor="#A8B9BB" />
          <stop offset="0.58" stopColor="#3a4245" />
          <stop offset="0.74" stopColor="#c9d4d6" />
          <stop offset="1" stopColor="#70777A" />
        </linearGradient>
        <animated.linearGradient
          id={`${id}-band`}
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientUnits="objectBoundingBox"
          gradientTransform={band}
        >
          <stop offset="0.3" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.47" stopColor="#dff3f6" stopOpacity="0.75" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#bfe3ea" stopOpacity="0.4" />
          <stop offset="0.7" stopColor="#ffffff" stopOpacity="0" />
        </animated.linearGradient>
      </defs>
      <path d={MARK_PATH} fill={`url(#${id}-base)`} fillRule="evenodd" />
      <path d={MARK_PATH} fill={`url(#${id}-band)`} fillRule="evenodd" style={{ mixBlendMode: "screen" }} />
    </svg>
  );
}
