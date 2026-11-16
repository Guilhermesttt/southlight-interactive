"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useInViewOnce } from "./useInViewOnce";

/** Every piece in /assets/fx/crack, each with its impact point near the middle. */
const POOL = ["c002", "c004", "c007", "c009", "c011", "c013", "c018", "c019", "c024", "c026", "c037", "c041"] as const;
export type CrackSrc = (typeof POOL)[number];

/** Pieces already on this page, so two cracks never repeat (reset on navigation). */
const used = new Set<string>();

function claim(want?: CrackSrc) {
  if (want) {
    used.add(want);
    return want;
  }
  const free = POOL.filter((p) => !used.has(p));
  const list = free.length ? free : POOL;
  const pick = list[Math.floor(Math.random() * list.length)];
  used.add(pick);
  return pick;
}

/**
 * Broken glass hugging a screen edge, quiet like the cobwebs: low opacity,
 * soft mask, the impact point just inside the edge and the cracks spreading
 * inward, cut off by the viewport. The piece is drawn at random from the whole
 * set (never the same twice on a page) unless `src` pins one; mirroring and
 * tilt vary too. Put it inside a `position: relative` section, and use it
 * sparingly: a couple per page.
 */
export default function Crack({
  side = "r",
  top = "50%",
  src,
  size = "min(70vw, 900px)",
  rot,
  flip,
  opacity = 0.26,
  inset = 30,
}: {
  side?: "l" | "r";
  /** Vertical position of the impact point within the section. */
  top?: string;
  /** Pin one piece; omit to draw at random. */
  src?: CrackSrc;
  size?: string;
  rot?: number;
  flip?: boolean;
  opacity?: number;
  /** How far the impact sits inside the edge, as a % of the width. */
  inset?: number;
}) {
  const [ref, seen] = useInViewOnce<HTMLSpanElement>("0px 0px -10% 0px");
  const [look, setLook] = useState<{ src: CrackSrc; rot: number; flip: boolean } | null>(null);

  // Chosen after mount so server and client markup agree.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLook({
      src: claim(src),
      rot: rot ?? Math.round((Math.random() * 2 - 1) * 12),
      flip: flip ?? Math.random() < 0.5,
    });
    return () => {
      used.clear();
    };
  }, [src, rot, flip]);

  const style = {
    top,
    "--w": size,
    "--o": opacity,
    "--rot": `${look?.rot ?? 0}deg`,
    "--shift": `${side === "l" ? -inset : inset}%`,
    "--fx": look?.flip ? -1 : 1,
  } as CSSProperties;

  return (
    <span ref={ref} className="fx-crack" data-side={side} data-in={seen && look !== null} style={style} aria-hidden="true">
      {look && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/assets/fx/crack/${look.src}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
      )}
    </span>
  );
}
