"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Props = {
  src: string;
  poster: string;
  className?: string;
  /** Start playing immediately instead of waiting to scroll into view. */
  eager?: boolean;
  /** Seconds into the clip to begin from (skips a quiet intro). */
  startAt?: number;
  /** Pause the footage (it stays mounted, e.g. hidden behind a player). */
  paused?: boolean;
};

/**
 * Silent looping background footage — the studio's replacement for the
 * paid shader scenes. It only plays while on screen, and shows its poster
 * frame to visitors who prefer reduced motion.
 */
export default function AmbientVideo({ src, poster, className = "", eager = false, startAt = 0, paused = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const v = ref.current;
    if (!v || reduced) return;
    if (paused) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void v.play().catch(() => {});
        else v.pause();
      },
      { rootMargin: "120px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduced, paused]);

  return (
    <video
      ref={ref}
      className={`ambient-video ${className}`}
      src={reduced ? undefined : src}
      poster={poster}
      muted
      loop
      playsInline
      autoPlay={eager && !reduced}
      preload={eager ? "auto" : "none"}
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      onLoadedMetadata={(e) => {
        if (startAt) e.currentTarget.currentTime = startAt;
      }}
    />
  );
}
