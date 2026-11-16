"use client";

import React, { useRef, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/animations/gsap-config";

export interface TiltedCardProps {
  children: ReactNode;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  glareColor?: string;
  enableGlare?: boolean;
  className?: string;
  style?: CSSProperties;
}

const TiltedCard: React.FC<TiltedCardProps> = ({
  children,
  rotateAmplitude = 6,
  scaleOnHover = 1.015,
  glareColor = "rgba(229, 228, 226, 0.14)",
  enableGlare = true,
  className = "",
  style,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const card = cardRef.current;
      const glare = glareRef.current;
      if (!card || reduced) return;

      gsap.set(card, {
        transformPerspective: 950,
        transformOrigin: "center center",
      });

      const rxTo = gsap.quickTo(card, "rotationX", {
        duration: 0.4,
        ease: "power3.out",
      });
      const ryTo = gsap.quickTo(card, "rotationY", {
        duration: 0.4,
        ease: "power3.out",
      });
      const scaleTo = gsap.quickTo(card, "scale", {
        duration: 0.38,
        ease: "power3.out",
      });

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const nx = (px - 0.5) * 2;
        const ny = (py - 0.5) * 2;

        rxTo(-ny * rotateAmplitude);
        ryTo(nx * rotateAmplitude);
        scaleTo(scaleOnHover);

        if (glare && enableGlare) {
          glare.style.opacity = "1";
          glare.style.background = `radial-gradient(circle 280px at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, ${glareColor}, transparent 72%)`;
        }
      };

      const onPointerLeave = () => {
        rxTo(0);
        ryTo(0);
        scaleTo(1);
        if (glare) {
          glare.style.opacity = "0";
        }
      };

      card.addEventListener("pointermove", onPointerMove, { passive: true });
      card.addEventListener("pointerleave", onPointerLeave);

      return () => {
        card.removeEventListener("pointermove", onPointerMove);
        card.removeEventListener("pointerleave", onPointerLeave);
        gsap.set(card, { clearProps: "transform" });
      };
    },
    {
      scope: cardRef,
      dependencies: [rotateAmplitude, scaleOnHover, glareColor, enableGlare, reduced],
    }
  );

  return (
    <div
      ref={cardRef}
      className={`relative transform-gpu ${className}`}
      style={{
        transformStyle: "preserve-3d",
        ...style,
      }}
    >
      {children}
      {enableGlare && !reduced && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-300"
        />
      )}
    </div>
  );
};

export default TiltedCard;
