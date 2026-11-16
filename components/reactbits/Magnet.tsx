"use client";

import React, { useRef, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";

export interface MagnetProps {
  children: ReactNode;
  padding?: number;
  disabled?: boolean;
  magnetStrength?: number;
  className?: string;
  wrapperClassName?: string;
  style?: CSSProperties;
}

const Magnet: React.FC<MagnetProps> = ({
  children,
  padding = 48,
  disabled = false,
  magnetStrength = 3.2,
  className = "",
  wrapperClassName = "",
  style,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const inner = innerRef.current;
      if (!wrapper || !inner || disabled || reduced) return;

      const xTo = gsap.quickTo(inner, "x", {
        duration: 0.38,
        ease: "power3.out",
      });
      const yTo = gsap.quickTo(inner, "y", {
        duration: 0.38,
        ease: "power3.out",
      });

      const reset = () => {
        xTo(0);
        yTo(0);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        const rect = wrapper.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const inside =
          e.clientX >= rect.left - padding &&
          e.clientX <= rect.right + padding &&
          e.clientY >= rect.top - padding &&
          e.clientY <= rect.bottom + padding;

        if (!inside) {
          reset();
          return;
        }

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const strength = Math.max(1, magnetStrength);
        xTo((e.clientX - centerX) / strength);
        yTo((e.clientY - centerY) / strength);
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", reset);

      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", reset);
        gsap.set(inner, { x: 0, y: 0 });
      };
    },
    { scope: wrapperRef, dependencies: [padding, disabled, magnetStrength, reduced] }
  );

  return (
    <div
      ref={wrapperRef}
      className={`inline-block ${wrapperClassName}`}
      style={style}
    >
      <div
        ref={innerRef}
        className={className}
        style={{ willChange: disabled || reduced ? undefined : "transform" }}
      >
        {children}
      </div>
    </div>
  );
};

export default Magnet;
