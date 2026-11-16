"use client";

import { useEffect, useRef } from "react";
import { onGlitch } from "@/lib/glitch";

/**
 * Distimia wordmark. Still until a glitch fires (see lib/glitch.ts): then the
 * sliced bands jump, red/cyan channels split, the letters blink out and the
 * displacement filter smears them, in step with the glitch sound. The SVG
 * filters live in <ScreenGlitch> (mounted once in the layout).
 */
export default function GlitchLogo({
  className = "",
  alt = "",
  src = "/assets/brand/distimia-logo.svg",
}: {
  className?: string;
  alt?: string;
  src?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      onGlitch(({ level }) => {
        const el = ref.current;
        if (!el) return;
        el.removeAttribute("data-fire");
        void el.offsetWidth; // restart the animations
        el.dataset.fire = String(level);
      }),
    [],
  );

  return (
    <span
      ref={ref}
      className={`glogo ${className}`}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="glogo__base" src={src} alt="" width={1675} height={592} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="glogo__ch glogo__ch--r" src={src} alt="" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="glogo__ch glogo__ch--c" src={src} alt="" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="glogo__slice glogo__slice--a" src={src} alt="" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="glogo__slice glogo__slice--b" src={src} alt="" aria-hidden="true" />
    </span>
  );
}
