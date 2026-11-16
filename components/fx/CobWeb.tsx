"use client";

import type { CSSProperties } from "react";
import { useInViewOnce } from "./useInViewOnce";

export type WebCorner = "tl" | "tr" | "bl" | "br";

/**
 * A cobweb pinned into a section corner. It fades and spreads in once the
 * corner scrolls into view. Put it inside any `position: relative` section.
 */
export default function CobWeb({
  corner = "tl",
  src = "w09",
  width,
  opacity = 0.32,
}: {
  corner?: WebCorner;
  src?: string;
  width?: string;
  opacity?: number;
}) {
  const [ref, seen] = useInViewOnce<HTMLSpanElement>("0px 0px -5% 0px");
  const style = { "--o": opacity, ...(width ? { "--w": width } : null) } as CSSProperties;
  return (
    <span ref={ref} className="fx-web" data-corner={corner} data-in={seen} style={style} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/assets/fx/web/${src}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}
