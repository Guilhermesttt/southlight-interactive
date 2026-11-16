"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect } from "react";
import { useInViewOnce } from "./useInViewOnce";
import { useSfx } from "./useSfx";

export type TapeAt = "tl" | "tr" | "bl" | "br" | "top" | "bottom";
export type TapeSpec = { at: TapeAt; src?: string; tilt?: number; size?: number; x?: number };

/** One strip of clear tape holding a corner down. Lives inside <Taped>. */
export function Tape({ at, src = "t19", tilt = 0, size, x }: TapeSpec) {
  const [ref, seen] = useInViewOnce<HTMLSpanElement>("0px 0px -8% 0px");
  const play = useSfx();

  useEffect(() => {
    if (!seen) return;
    const id = window.setTimeout(() => play("stick"), 120 + Math.random() * 260);
    return () => window.clearTimeout(id);
  }, [seen, play]);

  const style = {
    "--tilt": `${tilt}deg`,
    ...(size ? { "--w": `${size}px` } : null),
    ...(x !== undefined ? { left: `${x}%` } : null),
  } as CSSProperties;

  return (
    <span ref={ref} className="fx-tape" data-at={at} data-in={seen} style={style} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/assets/fx/tape/${src}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}

/**
 * Wraps a frame (photo, video, card) so tape can overhang its edges even when
 * the frame itself clips its content. Decorative only.
 */
export default function Taped({
  tapes,
  children,
  className = "",
  style,
}: {
  tapes: TapeSpec[];
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`fx-taped ${className}`} style={style}>
      {children}
      {tapes.map((t, i) => (
        <Tape key={`${t.at}-${i}`} {...t} />
      ))}
    </div>
  );
}
