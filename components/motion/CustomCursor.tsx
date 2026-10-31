"use client";

import { animated, useSpring } from "@react-spring/web";
import { useEffect, useState } from "react";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Understated desktop-only follower. The native cursor stays visible;
 * this ring only adds context (a label) over interactive elements.
 */
export default function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const [label, setLabel] = useState<string | null>(null);
  const [style, api] = useSpring(() => ({
    x: -100,
    y: -100,
    scale: 0.6,
    opacity: 0,
    config: { tension: 380, friction: 34 },
  }));

  useEffect(() => {
    if (!fine || reduced) return;

    const onMove = (e: PointerEvent) => {
      api.start({ x: e.clientX, y: e.clientY, opacity: 1 });
    };
    const onOver = (e: PointerEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button");
      const text = target?.dataset.cursor ?? null;
      setLabel(text);
      api.start({ scale: target ? 1.5 : 0.6 });
    };
    const onLeave = () => api.start({ opacity: 0 });

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [api, fine, reduced]);

  if (!fine || reduced) return null;

  return (
    <animated.div className="cursor" aria-hidden="true" style={{ x: style.x, y: style.y, opacity: style.opacity }}>
      <animated.span className="cursor__dot" style={{ scale: style.scale }} />
      {label && <span className="cursor__label">{label}</span>}
    </animated.div>
  );
}
